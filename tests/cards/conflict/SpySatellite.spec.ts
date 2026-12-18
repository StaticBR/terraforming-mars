import {expect} from 'chai';
import {cast} from '@/common/utils/utils';
import {SpySatellite} from '@/server/cards/conflict/SpySatellite';
import {Raid} from '@/server/conflict/Raid';
import {IGame} from '@/server/IGame';
import {SelectCard} from '@/server/inputs/SelectCard';
import {TestPlayer} from '../../TestPlayer';
import {testGame} from '../../TestGame';
import {churn, runAllActions} from '../../TestingUtils';

describe('SpySatellite', () => {
  let card: SpySatellite;
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;

  beforeEach(() => {
    [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    card = new SpySatellite();
    player.playedCards.push(card);
  });

  for (const run of [
    {type: 'espionage', expected: 2},
    {type: 'plunder', expected: 0},
  ] as const) {
    it('Attack bonus ' + JSON.stringify(run), () => {
      expect(Raid.getAttackBonus({attacker: player, target: player2, type: run.type})).eq(run.expected);
    });
  }

  for (const run of [
    {megacredits: 3, buy: true, expected: {megacredits: 0, hand: 1, discarded: 0}},
    {megacredits: 3, buy: false, expected: {megacredits: 3, hand: 0, discarded: 1}},
    {megacredits: 2, buy: false, expected: {megacredits: 2, hand: 0, discarded: 1}},
  ] as const) {
    it('Action ' + JSON.stringify(run), () => {
      player.megaCredits = run.megacredits;

      expect(card.canAct(player)).is.true;
      const selectCard = cast(churn(card.action(player), player), SelectCard);
      expect(selectCard.config.max).eq(run.megacredits >= 3 ? 1 : 0);
      selectCard.cb(run.buy ? [selectCard.cards[0]] : []);
      runAllActions(game);

      expect(player.megaCredits).eq(run.expected.megacredits);
      expect(player.cardsInHand).has.length(run.expected.hand);
      expect(game.projectDeck.discardPile).has.length(run.expected.discarded);
    });
  }
});
