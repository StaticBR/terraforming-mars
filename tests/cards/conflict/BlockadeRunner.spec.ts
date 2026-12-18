import {expect} from 'chai';
import {ColonyName} from '@/common/colonies/ColonyName';
import {cast} from '@/common/utils/utils';
import {BlockadeRunner} from '@/server/cards/conflict/BlockadeRunner';
import {PrivateerFleet} from '@/server/cards/conflict/PrivateerFleet';
import {BlockadeRaid} from '@/server/conflict/BlockadeRaid';
import {OrOptions} from '@/server/inputs/OrOptions';
import {testGame} from '../../TestGame';
import {runAllActions} from '../../TestingUtils';

describe('BlockadeRunner', () => {
  function setup() {
    const [game, player, player2, player3] = testGame(3, {
      expansions: {colonies: true, conflict: true},
      customColoniesList: [ColonyName.LUNA, ColonyName.PLUTO, ColonyName.MERCURY, ColonyName.IO, ColonyName.EUROPA],
    });
    const luna = game.colonies.find((colony) => colony.name === ColonyName.LUNA)!;
    const pluto = game.colonies.find((colony) => colony.name === ColonyName.PLUTO)!;
    luna.colonies = [player.id, player2.id, player3.id];
    pluto.colonies = [player.id, player2.id];
    return {game, player, player2, player3, luna, pluto};
  }

  it('Gives a trade fleet', () => {
    const {player} = setup();
    const fleetSize = player.colonies.getFleetSize();

    new BlockadeRunner().play(player);

    expect(player.colonies.getFleetSize()).eq(fleetSize + 1);
  });

  it('Removes only the blockades against its owner', () => {
    const {player, player2, player3, luna, pluto} = setup();
    luna.blockades.push(
      {attacker: player2.id, target: player.id},
      {attacker: player.id, target: player3.id},
      {attacker: player3.id, target: player2.id});
    pluto.blockades.push({attacker: player3.id, target: player.id});

    new BlockadeRunner().play(player);

    expect(luna.blockades).deep.eq([
      {attacker: player.id, target: player3.id},
      {attacker: player3.id, target: player2.id},
    ]);
    expect(pluto.blockades).is.empty;
  });

  it('Can not be blockaded by a raid, but others still can', () => {
    const {player, player2, luna} = setup();
    player.playedCards.push(new BlockadeRunner());

    expect(BlockadeRaid.canBlockade(luna, player)).is.false;
    expect(BlockadeRaid.canBlockade(luna, player2)).is.true;
  });

  it('Is not offered as a target of Privateer Fleet', () => {
    const {game, player, player2, player3, luna} = setup();
    player2.playedCards.push(new BlockadeRunner());
    player.playedCards.push(new PrivateerFleet());

    luna.trade(player);
    runAllActions(game);

    const options = cast(player.popWaitingFor(), OrOptions).options;
    expect(options).has.length(2);
    options[0].cb();
    expect(luna.blockades[0]).deep.include({attacker: player.id, target: player3.id});
  });
});
