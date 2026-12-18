import {expect} from 'chai';
import {cast} from '@/common/utils/utils';
import {CardName} from '@/common/cards/CardName';
import {CommandeerShipment} from '@/server/cards/conflict/CommandeerShipment';
import {newCard} from '@/server/createCard';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectOption} from '@/server/inputs/SelectOption';
import {testGame} from '../../TestGame';
import {runAllActions} from '../../TestingUtils';

describe('CommandeerShipment', () => {
  it('Steals titanium only, up to 4', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    const card = new CommandeerShipment();
    player.megaCredits = 5;
    player2.stock.override({megacredits: 10, steel: 10, titanium: 6});

    expect(card.canPlay(player)).is.true;
    cast(cast(card.play(player), OrOptions).options[0], SelectOption).cb(undefined);
    runAllActions(game);
    const selectAmount = cast(player.popWaitingFor(), SelectAmount);
    expect(selectAmount.min).eq(0);
    selectAmount.cb(0);
    runAllActions(game);


    expect(player.titanium).eq(4);
    expect(player2.titanium).eq(2);
    expect(player.conflictData.hostility).eq(1);
  });

  it('Steals what the target has', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    player.megaCredits = 5;
    player2.titanium = 2;

    const card = new CommandeerShipment();
    expect(card.canPlay(player)).is.true;
    cast(cast(card.play(player), OrOptions).options[0], SelectOption).cb(undefined);
    runAllActions(game);
    cast(player.popWaitingFor(), SelectAmount).cb(0);
    runAllActions(game);

    expect(player.titanium).eq(2);
    expect(player2.titanium).eq(0);
  });

  it('Cannot play when the target has no titanium', () => {
    const [/* game */, player, player2] = testGame(2, {expansions: {conflict: true}});
    player.megaCredits = 5;
    player2.stock.override({megacredits: 10, steel: 10});

    expect(new CommandeerShipment().canPlay(player)).is.false;
  });

  it('Cannot play against Lunar Security Stations', () => {
    const [/* game */, player, player2] = testGame(2, {expansions: {conflict: true}});
    player2.playedCards.push(newCard(CardName.LUNAR_SECURITY_STATIONS));
    player.megaCredits = 5;
    player2.titanium = 5;

    expect(new CommandeerShipment().canPlay(player)).is.false;
  });
});
