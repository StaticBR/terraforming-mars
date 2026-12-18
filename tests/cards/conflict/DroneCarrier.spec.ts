import {expect} from 'chai';
import {cast} from '@/common/utils/utils';
import {IGame} from '@/server/IGame';
import {DroneCarrier} from '@/server/cards/conflict/DroneCarrier';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';
import {Raid} from '@/server/conflict/Raid';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {TestPlayer} from '../../TestPlayer';
import {testGame} from '../../TestGame';
import {runAllActions} from '../../TestingUtils';

describe('DroneCarrier', () => {
  let card: DroneCarrier;
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;

  beforeEach(() => {
    [game, player, player2] = testGame(2, {expansions: {venus: true, conflict: true}});
    card = new DroneCarrier();
    player.playedCards.push(card);
  });

  it('Each floater gives 1 Defense', () => {
    player.conflictData.defense = 2;
    card.resourceCount = 3;

    expect(Raid.getDefense(player)).eq(5);
  });

  it('Action adds a floater when there are fewer than 2', () => {
    card.resourceCount = 1;

    card.action(player);

    expect(card.resourceCount).eq(2);
  });

  it('Action can add a floater', () => {
    card.resourceCount = 2;

    cast(card.action(player), OrOptions).options[0].cb();

    expect(card.resourceCount).eq(3);
    expect(player.conflictData.nextRaidAttack).eq(0);
  });

  it('Action can remove 2 floaters for +2 Attack, which add up', () => {
    card.resourceCount = 4;

    cast(card.action(player), OrOptions).options[1].cb();
    cast(card.action(player), OrOptions).options[1].cb();

    expect(card.resourceCount).eq(0);
    expect(player.conflictData.nextRaidAttack).eq(4);
  });

  it('The bonus is used up by a failed raid', () => {
    player.conflictData.troops = 5;
    player.conflictData.nextRaidAttack = 2;
    player2.conflictData.defense = 6;
    player2.steel = 1;

    cast(RaidDeferred.selectRaid(player), OrOptions).options[0].cb();
    runAllActions(game);
    cast(player.popWaitingFor(), SelectAmount).cb(1);
    runAllActions(game);

    expect(player.conflictData).deep.include({troops: 4, nextRaidAttack: 0, hostility: 0});
  });

  it('The bonus is kept across generations', () => {
    player.conflictData.nextRaidAttack = 2;

    ConflictExpansion.endGeneration(game);

    expect(player.conflictData.nextRaidAttack).eq(2);
  });
});
