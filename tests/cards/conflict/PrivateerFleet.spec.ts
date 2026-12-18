import {expect} from 'chai';
import {ColonyName} from '@/common/colonies/ColonyName';
import {cast} from '@/common/utils/utils';
import {NeutralityPact} from '@/server/cards/conflict/NeutralityPact';
import {PrivateerFleet} from '@/server/cards/conflict/PrivateerFleet';
import {IColony} from '@/server/colonies/IColony';
import {IGame} from '@/server/IGame';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectColony} from '@/server/inputs/SelectColony';
import {TestPlayer} from '../../TestPlayer';
import {testGame} from '../../TestGame';
import {runAllActions} from '../../TestingUtils';

describe('PrivateerFleet', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;
  let player3: TestPlayer;
  let luna: IColony;
  let card: PrivateerFleet;

  beforeEach(() => {
    [game, player, player2, player3] = testGame(3, {
      expansions: {colonies: true, conflict: true},
      customColoniesList: [ColonyName.LUNA, ColonyName.PLUTO, ColonyName.MERCURY, ColonyName.IO, ColonyName.EUROPA, ColonyName.TRITON],
    });
    luna = getColony(ColonyName.LUNA);
    luna.colonies = [player2.id, player3.id];
    luna.trackPosition = 2;
    card = new PrivateerFleet();
    player.playedCards.push(card);
  });

  function getColony(name: ColonyName): IColony {
    return game.colonies.find((c) => c.name === name)!;
  }

  it('Gives a trade fleet', () => {
    const fleetSize = player.colonies.getFleetSize();

    card.play(player);

    expect(player.colonies.getFleetSize()).eq(fleetSize + 1);
  });

  it('Redirects the bonus of the same trade', () => {
    luna.trade(player);
    const income = player.megaCredits;
    runAllActions(game);
    const orOptions = cast(player.popWaitingFor(), OrOptions);
    expect(orOptions.options).has.length(3);
    expect(player3.megaCredits).eq(0);

    orOptions.options[0].cb();
    runAllActions(game);

    expect(luna.blockades).deep.eq([{attacker: player.id, target: player2.id, lastGeneration: game.generation + 1}]);
    expect(player.megaCredits).eq(income + 2);
    expect(player2.megaCredits).eq(0);
    expect(player3.megaCredits).eq(2);
    expect(player.conflictData).deep.include({hostility: 1, blockades: 1});
    expect(player2.conflictData).deep.include({raided: false, temporaryDefense: 0});
  });

  it('Ignores that the target was raided', () => {
    player2.conflictData.raided = true;
    player3.conflictData.raided = true;

    luna.trade(player);
    runAllActions(game);

    expect(cast(player.popWaitingFor(), OrOptions).options).has.length(3);
  });

  it('Can be declined', () => {
    luna.trade(player);
    runAllActions(game);
    cast(player.popWaitingFor(), OrOptions).options[2].cb();
    runAllActions(game);

    expect(luna.blockades).is.empty;
    expect(player2.megaCredits).eq(2);
    expect(player3.megaCredits).eq(2);
    expect(player.conflictData.hostility).eq(0);
  });

  it('Does not offer opponents already blockaded there', () => {
    luna.blockades.push({attacker: player3.id, target: player2.id});

    luna.trade(player);
    runAllActions(game);

    const options = cast(player.popWaitingFor(), OrOptions).options;
    expect(options).has.length(2);
    options[0].cb();
    expect(luna.blockades[1]).deep.include({attacker: player.id, target: player3.id});
  });

  it('Does not ask when no opponent has a colony there', () => {
    luna.colonies = [player.id];

    luna.trade(player);
    const income = player.megaCredits;
    runAllActions(game);

    expect(player.popWaitingFor()).is.undefined;
    expect(player.megaCredits).eq(income + 2);
  });

  it('Does not ask when an opponent trades', () => {
    luna.trade(player2);
    runAllActions(game);

    expect(player.popWaitingFor()).is.undefined;
    expect(player3.megaCredits).eq(2);
  });

  it('Is blocked by Neutrality Pact', () => {
    player.playedCards.push(new NeutralityPact());

    luna.trade(player);
    runAllActions(game);

    expect(player.popWaitingFor()).is.undefined;
    expect(player2.megaCredits).eq(2);
  });

  it('Does not apply to the trade copied by building on Mercury', () => {
    getColony(ColonyName.MERCURY).addColony(player);
    runAllActions(game);
    cast(player.popWaitingFor(), SelectColony).cb(luna);
    runAllActions(game);

    expect(player.popWaitingFor()).is.undefined;
    expect(luna.blockades).is.empty;
  });

  for (const options of [
    {giveColonyBonuses: false},
    {selfishTrade: true},
  ]) {
    it('Does not apply to a trade with ' + JSON.stringify(options), () => {
      luna.trade(player, options);
      runAllActions(game);

      expect(player.popWaitingFor()).is.undefined;
    });
  }
});
