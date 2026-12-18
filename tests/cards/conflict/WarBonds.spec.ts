import {expect} from 'chai';
import {WarBonds} from '@/server/cards/conflict/WarBonds';
import {Tag} from '@/common/cards/Tag';
import {testGame} from '../../TestGame';
import {fakeCard} from '../../TestingUtils';

describe('WarBonds', () => {
  for (const run of [
    {tags: [], expected: 0},
    {tags: [Tag.MILITARY, Tag.MILITARY, Tag.MILITARY], expected: 6},
    {tags: [Tag.MILITARY, Tag.MILITARY, Tag.MILITARY, Tag.WILD], expected: 8},
  ] as const) {
    it('play ' + JSON.stringify(run), () => {
      const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
      const card = new WarBonds();
      player.playedCards.push(fakeCard({tags: [...run.tags]}));

      card.play(player);

      expect(player.megaCredits).eq(run.expected);
    });
  }
});
