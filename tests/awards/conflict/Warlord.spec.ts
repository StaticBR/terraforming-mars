import {expect} from 'chai';
import {testGame} from '../../TestGame';
import {Warlord} from '../../../src/server/awards/conflict/Warlord';
import {TestPlayer} from '../../TestPlayer';

describe('Warlord', () => {
  let award: Warlord;
  let player: TestPlayer;

  beforeEach(() => {
    award = new Warlord();
    [/* game */, player] = testGame(2, {expansions: {conflict: true}});
  });

  it('Adds troop production and Defense track', () => {
    expect(award.getScore(player)).eq(0);

    player.conflictData.troopProduction = 3;
    expect(award.getScore(player)).eq(3);

    player.conflictData.defense = 4;
    expect(award.getScore(player)).eq(7);

    player.conflictData.temporaryDefense = 2;
    player.conflictData.troops = 5;
    expect(award.getScore(player)).eq(7);
  });
});
