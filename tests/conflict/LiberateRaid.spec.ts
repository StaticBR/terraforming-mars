import {expect} from 'chai';
import {cast, toID} from '@/common/utils/utils';
import {Space} from '@/server/boards/Space';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {IGame} from '@/server/IGame';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectSpace} from '@/server/inputs/SelectSpace';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {addCity, runAllActions} from '../TestingUtils';

describe('LiberateRaid', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;
  let city: Space;

  beforeEach(() => {
    [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    city = addCity(player);
    city.occupier = player2;
    player.conflictData.troops = 3;
    player.production.override({megacredits: 0});
    player2.production.override({megacredits: 1});
  });

  function selectRaid() {
    return RaidDeferred.selectRaid(player, {types: ['liberate']});
  }

  function liberate(troops: number) {
    selectRaid()?.options[0].cb();
    runAllActions(game);
    const selectSpace = cast(player.popWaitingFor(), SelectSpace);
    cast(selectSpace.cb(city), SelectAmount).cb(troops);
    runAllActions(game);
  }

  it('liberates the city without Hostility', () => {
    liberate(1);

    expect(city.occupier).is.undefined;
    expect(player.production.megacredits).eq(1);
    expect(player2.production.megacredits).eq(0);
    expect(player.conflictData).deep.include({troops: 2, hostility: 0});
    expect(player2.conflictData).deep.include({raided: false, temporaryDefense: 0});
  });

  it('works against an occupier that was already raided', () => {
    player2.conflictData.raided = true;

    liberate(1);

    expect(city.occupier).is.undefined;
    expect(player2.conflictData.raided).is.true;
    expect(player2.conflictData.temporaryDefense).eq(0);
  });

  it('uses the occupier defense, with adjacency', () => {
    player2.conflictData.defense = 2;
    const adjacent = game.board.getAdjacentSpaces(city)[0];
    addCity(player2, adjacent.id);

    player.conflictData.troops = 3;
    expect(selectRaid()).is.undefined;
    player.conflictData.troops = 4;
    expect(selectRaid()).is.not.undefined;
  });

  it('lists only cities occupied by the target', () => {
    const other = addCity(player, game.board.getAvailableSpacesForCity(player).at(-1)?.id);
    selectRaid()?.options[0].cb();
    runAllActions(game);

    expect(cast(player.popWaitingFor(), SelectSpace).spaces.map(toID)).deep.eq([city.id]);
    expect(other.occupier).is.undefined;
  });

  it('leaves the occupier at the minimum production', () => {
    player2.production.override({megacredits: -5});

    liberate(1);

    expect(city.occupier).is.undefined;
    expect(player.production.megacredits).eq(1);
    expect(player2.production.megacredits).eq(-5);
  });
});
