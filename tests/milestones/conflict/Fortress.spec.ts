import {expect} from 'chai';
import {testGame} from '../../TestGame';
import {Fortress} from '../../../src/server/milestones/conflict/Fortress';
import {TestPlayer} from '../../TestPlayer';
import {NeutralityPact} from '../../../src/server/cards/conflict/NeutralityPact';

describe('Fortress', () => {
  let milestone: Fortress;
  let player: TestPlayer;

  beforeEach(() => {
    milestone = new Fortress();
    [/* game */, player] = testGame(2, {expansions: {conflict: true}});
  });

  for (const run of [
    {defense: 5, expected: false},
    {defense: 6, expected: true},
  ] as const) {
    it('Can claim ' + JSON.stringify(run), () => {
      player.conflictData.defense = run.defense;
      expect(milestone.canClaim(player)).eq(run.expected);
    });
  }

  it('Ignores card bonuses', () => {
    player.conflictData.defense = 3;
    player.playedCards.push(new NeutralityPact());
    expect(milestone.getScore(player)).eq(3);
    expect(milestone.canClaim(player)).is.false;
  });
});
