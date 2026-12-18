import {expect} from 'chai';
import {MilitaryAcademy} from '@/server/cards/conflict/MilitaryAcademy';
import {Tag} from '@/common/cards/Tag';
import {CardType} from '@/common/cards/CardType';
import {testGame} from '../../TestGame';
import {fakeCard} from '../../TestingUtils';

describe('MilitaryAcademy', () => {
  for (const run of [
    {name: 'itself', type: CardType.ACTIVE, tags: [Tag.SCIENCE, Tag.MILITARY], expected: 1},
    {name: 'event', type: CardType.EVENT, tags: [Tag.MILITARY], expected: 1},
    {name: 'two tags', type: CardType.AUTOMATED, tags: [Tag.MILITARY, Tag.MILITARY], expected: 2},
    {name: 'no tag', type: CardType.AUTOMATED, tags: [Tag.SPACE], expected: 0},
  ] as const) {
    it('onCardPlayed ' + run.name, () => {
      const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
      const card = new MilitaryAcademy();
      player.playedCards.push(card);

      card.onCardPlayed(player, fakeCard({type: run.type, tags: [...run.tags]}));

      expect(player.conflictData.troops).eq(run.expected);
    });
  }

  it('Triggers when played', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new MilitaryAcademy();

    player.playCard(card);

    expect(player.conflictData.troops).eq(1);
  });
});
