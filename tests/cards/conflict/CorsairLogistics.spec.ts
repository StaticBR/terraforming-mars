import {expect} from 'chai';
import {ColonyName} from '@/common/colonies/ColonyName';
import {cast} from '@/common/utils/utils';
import {CorsairLogistics} from '@/server/cards/conflict/CorsairLogistics';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectColony} from '@/server/inputs/SelectColony';
import {testGame} from '../../TestGame';
import {runAllActions} from '../../TestingUtils';

describe('CorsairLogistics', () => {
  function setup() {
    const [game, player, player2, player3] = testGame(3, {
      expansions: {colonies: true, conflict: true},
      customColoniesList: [ColonyName.LUNA, ColonyName.PLUTO, ColonyName.MERCURY, ColonyName.IO, ColonyName.EUROPA, ColonyName.TRITON],
    });
    const luna = game.colonies.find((c) => c.name === ColonyName.LUNA)!;
    const pluto = game.colonies.find((c) => c.name === ColonyName.PLUTO)!;
    luna.addColony(player2);
    pluto.addColony(player2);
    player.playCorporationCard(new CorsairLogistics());
    return {game, player, player2, player3, luna, pluto};
  }

  it('starts with a trade fleet and M€', () => {
    const [/* game */, player] = testGame(2, {expansions: {colonies: true, conflict: true}});
    const fleet = player.colonies.getFleetSize();

    player.playCorporationCard(new CorsairLogistics());

    expect(player.colonies.getFleetSize()).eq(fleet + 1);
    expect(player.megaCredits).eq(40);
  });

  it('first blockade of a generation gives no Hostility, the second does, and it resets', () => {
    const {game, player, player2, luna, pluto} = setup();

    ConflictExpansion.blockade(player, player2, luna);
    expect(player.conflictData.hostility).eq(0);

    ConflictExpansion.blockade(player, player2, pluto);
    expect(player.conflictData.hostility).eq(1);

    ConflictExpansion.endGeneration(game);
    luna.blockades = [];
    ConflictExpansion.blockade(player, player2, luna);
    expect(player.conflictData.hostility).eq(1);
  });

  it('a blockade that was free as retaliation uses up the free blockade', () => {
    const {player, player2, luna, pluto} = setup();
    player2.conflictData.hostility = 2;

    ConflictExpansion.blockade(player, player2, luna);
    expect(player.conflictData.hostility).eq(0);

    player2.conflictData.hostility = 0;
    ConflictExpansion.blockade(player, player2, pluto);
    expect(player.conflictData.hostility).eq(1);
  });

  it('counts a Privateer Fleet blockade and a raid blockade together', () => {
    const {game, player, player2, luna, pluto} = setup();
    ConflictExpansion.blockade(player, player2, luna);
    player.conflictData.troops = 2;

    cast(RaidDeferred.selectRaid(player, {types: ['blockade']}), OrOptions).options[0].cb();
    runAllActions(game);
    const selectColony = cast(player.popWaitingFor(), SelectColony);
    cast(selectColony.cb(pluto), SelectAmount).cb(2);
    runAllActions(game);

    expect(pluto.blockades).has.length(1);
    expect(player.conflictData.hostility).eq(1);
  });

  it('other raid types still give Hostility', () => {
    const {game, player, player2} = setup();
    player.conflictData.troops = 3;
    player2.stock.megacredits = 5;

    cast(RaidDeferred.selectRaid(player, {types: ['plunder']}), OrOptions).options[0].cb();
    runAllActions(game);
    cast(player.popWaitingFor(), SelectAmount).cb(1);
    runAllActions(game);

    expect(player.conflictData.hostility).eq(1);
  });
});
