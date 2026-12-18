import {expect} from 'chai';
import {DeimosGarrison} from '@/server/colonies/DeimosGarrison';
import {IGame} from '@/server/IGame';
import {TestPlayer} from '../TestPlayer';
import {runAllActions} from '../TestingUtils';
import {testGame} from '../TestGame';

describe('DeimosGarrison', () => {
  let colony: DeimosGarrison;
  let player: TestPlayer;
  let player2: TestPlayer;
  let game: IGame;

  beforeEach(() => {
    colony = new DeimosGarrison();
    [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    game.colonies.push(colony);
  });

  it('Should build', () => {
    colony.addColony(player);
    expect(player.conflictData.troopProduction).to.eq(1);
    expect(player.conflictData.troops).to.eq(0);
    expect(player2.conflictData.troopProduction).to.eq(0);
  });

  for (const run of [
    {trackPosition: 0, expected: 0},
    {trackPosition: 1, expected: 1},
    {trackPosition: 2, expected: 1},
    {trackPosition: 3, expected: 2},
    {trackPosition: 4, expected: 2},
    {trackPosition: 5, expected: 3},
    {trackPosition: 6, expected: 4},
  ] as const) {
    it('Should trade ' + JSON.stringify(run), () => {
      colony.trackPosition = run.trackPosition;
      colony.trade(player);
      expect(player.conflictData.troops).to.eq(run.expected);
      expect(player2.conflictData.troops).to.eq(0);
    });
  }

  it('Should give colony bonus', () => {
    colony.addColony(player);

    colony.trade(player2);
    runAllActions(game);

    expect(player.conflictData.troops).to.eq(1);
    expect(player2.conflictData.troops).to.eq(1);
  });
});
