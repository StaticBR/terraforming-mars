import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {cast} from '@/common/utils/utils';
import {SurgicalStrike} from '@/server/cards/conflict/SurgicalStrike';
import {newCard} from '@/server/createCard';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectOption} from '@/server/inputs/SelectOption';
import {testGame} from '../../TestGame';
import {runAllActions} from '../../TestingUtils';

describe('SurgicalStrike', () => {
  it('Cannot play without a legal raid', () => {
    const [/* game */, player] = testGame(2, {expansions: {conflict: true}});
    const card = new SurgicalStrike();

    expect(card.canPlay(player)).is.false;
  });

  it('Wins with no troops', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    const card = new SurgicalStrike();
    player.megaCredits = 6;
    player2.steel = 3;
    player2.conflictData.defense = 2;

    expect(card.canPlay(player)).is.true;
    cast(cast(card.play(player), OrOptions).options[0], SelectOption).cb(undefined);
    runAllActions(game);
    const selectAmount = cast(player.popWaitingFor(), SelectAmount);
    expect(selectAmount.min).eq(0);
    selectAmount.cb(0);
    runAllActions(game);

    expect(player.steel).eq(3);
    expect(player2.conflictData.raided).is.true;
  });

  it('Cannot play if the target is too well defended', () => {
    const [/* game */, player, player2] = testGame(2, {expansions: {conflict: true}});
    player.megaCredits = 6;
    player2.steel = 3;
    player2.conflictData.defense = 3;

    expect(new SurgicalStrike().canPlay(player)).is.false;
  });

  for (const run of [
    {actionCard: CardName.SPACE_MIRRORS, megacredits: 10, steel: 0, expected: false}, // 4 M€ left for a 7 M€ action
    {actionCard: CardName.SPACE_MIRRORS, megacredits: 13, steel: 0, expected: true},
    {actionCard: CardName.ELECTRO_CATAPULT, megacredits: 0, steel: 3, expected: false}, // All steel pays for the card
    {actionCard: CardName.ELECTRO_CATAPULT, megacredits: 0, steel: 4, expected: true},
    {actionCard: CardName.CERES_TECH_MARKET, megacredits: 10, steel: 0, expected: false}, // Needs another card in hand
  ] as const) {
    it('Considers what is left for an Espionage action ' + JSON.stringify(run), () => {
      const [/* game */, player, player2] = testGame(2, {expansions: {conflict: true, colonies: true}});
      const card = new SurgicalStrike();
      player.cardsInHand = [card];
      player.stock.override({megacredits: run.megacredits, steel: run.steel});
      player2.playedCards.push(newCard(run.actionCard)!);

      expect(player.canPlay(card)).eq(run.expected);
      expect(player.cardsInHand).deep.eq([card]);
      expect(player.stock.megacredits).eq(run.megacredits);
      expect(player.stock.steel).eq(run.steel);
    });
  }
});
