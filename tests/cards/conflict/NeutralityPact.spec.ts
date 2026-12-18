import {expect} from 'chai';
import {NeutralityPact} from '@/server/cards/conflict/NeutralityPact';
import {SurgicalStrike} from '@/server/cards/conflict/SurgicalStrike';
import {Raid} from '@/server/conflict/Raid';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {testGame} from '../../TestGame';

describe('NeutralityPact', () => {
  it('Doubles the Defense track only', () => {
    const [/* game */, player] = testGame(2, {expansions: {conflict: true}});
    player.playedCards.push(new NeutralityPact());
    player.conflictData.defense = 4;
    player.conflictData.temporaryDefense = 3;

    expect(Raid.getDefense(player)).eq(11);
  });

  it('The result may exceed 10', () => {
    const [/* game */, player] = testGame(2, {expansions: {conflict: true}});
    player.playedCards.push(new NeutralityPact());
    player.conflictData.defense = 10;

    expect(Raid.getDefense(player)).eq(20);
  });

  it('Forbids raiding and unplays raid events', () => {
    const [/* game */, player, player2] = testGame(2, {expansions: {conflict: true}});
    player.megaCredits = 6;
    player2.steel = 3;
    const strike = new SurgicalStrike();
    expect(strike.canPlay(player)).is.true;

    player.playedCards.push(new NeutralityPact());

    expect(RaidDeferred.getRaids(player)).is.empty;
    expect(strike.canPlay(player)).is.false;
  });

  it('Is worth 2 VP', () => {
    const [/* game */, player] = testGame(2, {expansions: {conflict: true}});

    expect(new NeutralityPact().getVictoryPoints(player)).eq(2);
  });
});
