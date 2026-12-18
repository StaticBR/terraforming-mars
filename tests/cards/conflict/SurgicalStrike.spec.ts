import {expect} from 'chai';
import {cast} from '@/common/utils/utils';
import {SurgicalStrike} from '@/server/cards/conflict/SurgicalStrike';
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
});
