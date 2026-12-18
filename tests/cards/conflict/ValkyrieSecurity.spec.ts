import {expect} from 'chai';
import {ValkyrieSecurity} from '@/server/cards/conflict/ValkyrieSecurity';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectOption} from '@/server/inputs/SelectOption';
import {cast} from '@/common/utils/utils';
import {testGame} from '../../TestGame';
import {runAllActions} from '../../TestingUtils';

describe('ValkyrieSecurity', () => {
  it('starts with troops, troop production and M€', () => {
    const [/* game */, player] = testGame(2, {expansions: {conflict: true}});

    player.playCorporationCard(new ValkyrieSecurity());

    expect(player.conflictData).deep.include({troops: 2, troopProduction: 1});
    expect(player.megaCredits).eq(42);
  });

  it('adds 1 Attack to raids', () => {
    const [/* game */, player] = testGame(2, {expansions: {conflict: true}});

    expect(new ValkyrieSecurity().getRaidAttackBonus(player)).eq(1);
  });

  it('1 troop beats Defense 1', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    player.playCorporationCard(new ValkyrieSecurity());
    player2.conflictData.defense = 1;
    player2.steel = 1;

    const selectRaid = cast(RaidDeferred.selectRaid(player), OrOptions);
    cast(selectRaid.options[0], SelectOption).cb(undefined);
    runAllActions(game);
    cast(player.popWaitingFor(), SelectAmount).cb(1);
    runAllActions(game);

    expect(player.conflictData).deep.include({troops: 1, hostility: 1});
    expect(player2.conflictData).deep.include({raided: true, temporaryDefense: 2});
  });
});
