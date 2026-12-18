import {expect} from 'chai';
import {BastionHoldings} from '@/server/cards/conflict/BastionHoldings';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectOption} from '@/server/inputs/SelectOption';
import {cast} from '@/common/utils/utils';
import {testGame} from '../../TestGame';
import {runAllActions} from '../../TestingUtils';

describe('BastionHoldings', () => {
  it('starts with Defense, steel production and M€', () => {
    const [/* game */, player] = testGame(2, {expansions: {conflict: true}});

    player.playCorporationCard(new BastionHoldings());

    expect(player.conflictData.defense).eq(3);
    expect(player.production.steel).eq(1);
    expect(player.megaCredits).eq(45);
  });

  it('gains 3 M€ when a raid fails', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    player2.playCorporationCard(new BastionHoldings());
    player.conflictData.troops = 10;
    player2.conflictData.troops = 1;

    const selectRaid = cast(RaidDeferred.selectRaid(player), OrOptions);
    cast(selectRaid.options[0], SelectOption).cb(undefined);
    runAllActions(game);
    cast(player.popWaitingFor(), SelectAmount).cb(4);
    runAllActions(game);
    cast(player2.popWaitingFor(), SelectAmount).cb(1);
    runAllActions(game);

    expect(player2.megaCredits).eq(48);
  });

  it('gains nothing when a raid succeeds', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    player2.playCorporationCard(new BastionHoldings());
    player.conflictData.troops = 10;

    const selectRaid = cast(RaidDeferred.selectRaid(player), OrOptions);
    cast(selectRaid.options[0], SelectOption).cb(undefined);
    runAllActions(game);
    cast(player.popWaitingFor(), SelectAmount).cb(4);
    runAllActions(game);

    // Plunder takes 5 M€; the hook adds nothing.
    expect(player2.megaCredits).eq(40);
  });
});
