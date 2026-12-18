import {expect} from 'chai';
import {ColonyName} from '@/common/colonies/ColonyName';
import {cast} from '@/common/utils/utils';
import {Dirigibles} from '@/server/cards/venusNext/Dirigibles';
import {AerialMappers} from '@/server/cards/venusNext/AerialMappers';
import {Mercury} from '@/server/cards/community/Mercury';
import {Titania} from '@/server/cards/community/Titania';
import {VenusTradeHub} from '@/server/cards/prelude2/VenusTradeHub';
import {Pluto} from '@/server/colonies/Pluto';
import {Titan} from '@/server/colonies/Titan';
import {IColony} from '@/server/colonies/IColony';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {IGame} from '@/server/IGame';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectColony} from '@/server/inputs/SelectColony';
import {SelectCard} from '@/server/inputs/SelectCard';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {runAllActions} from '../TestingUtils';

describe('BlockadeRaid', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;
  let player3: TestPlayer;
  let luna: IColony;
  let pluto: IColony;

  beforeEach(() => {
    [game, player, player2, player3] = testGame(3, {
      expansions: {colonies: true, conflict: true},
      customColoniesList: [ColonyName.LUNA, ColonyName.PLUTO, ColonyName.IAPETUS, ColonyName.IO, ColonyName.EUROPA],
    });
    luna = game.colonies.find((c) => c.name === ColonyName.LUNA)!;
    pluto = game.colonies.find((c) => c.name === ColonyName.PLUTO)!;
    luna.addColony(player2);
    player.conflictData.troops = 2;
  });

  function selectRaid() {
    return RaidDeferred.selectRaid(player, {types: ['blockade']});
  }

  it('blockades the colony and redirects the bonus on the next trade', () => {
    luna.trackPosition = 4;
    selectRaid()?.options[0].cb();
    runAllActions(game);
    const selectColony = cast(player.popWaitingFor(), SelectColony);
    expect(selectColony.colonies).deep.eq([luna]);
    const selectAmount = cast(selectColony.cb(luna), SelectAmount);
    expect(selectAmount.min).eq(2);
    selectAmount.cb(2);
    runAllActions(game);

    expect(luna.blockades).deep.eq([{attacker: player.id, target: player2.id, lastGeneration: game.generation + 1}]);
    expect(player.conflictData).deep.include({troops: 0, hostility: 1, blockades: 1});
    expect(player2.conflictData.raided).is.true;

    player.stock.megacredits = 0;
    player2.stock.megacredits = 0;
    luna.trade(player3);
    runAllActions(game);

    expect(player.stock.megacredits).eq(2);
    expect(player2.stock.megacredits).eq(0);
  });

  function blockade(colony: IColony) {
    game.colonies = [colony];
    selectRaid()?.options[0].cb();
    runAllActions(game);
    cast(cast(player.popWaitingFor(), SelectColony).cb(colony), SelectAmount).cb(2);
    runAllActions(game);
  }

  for (const run of [
    {colonies: 1, expected: {megacredits: 10 + 2, track: 2}},
    {colonies: 2, expected: {megacredits: 10 + 4, track: 3}},
  ] as const) {
    it('gives income and bonuses at once ' + JSON.stringify(run), () => {
      luna.colonies = [...Array(run.colonies).fill(player2.id), player3.id];
      luna.blockades.push({attacker: player2.id, target: player3.id, lastGeneration: game.generation});
      luna.trackPosition = 4;
      player.colonies.tradeOffset = 1;
      player.playedCards.push(new VenusTradeHub());
      player2.stock.megacredits = 0;

      blockade(luna);

      expect(player.megaCredits).eq(run.expected.megacredits);
      expect(player2.megaCredits).eq(0);
      expect(player3.megaCredits).eq(0);
      expect(luna.trackPosition).eq(run.expected.track);
      expect(luna.visitors).is.empty;
      expect(luna.blockades).has.length(2);
      expect(player.colonies.usedTradeFleets).eq(0);
    });
  }

  it('asks for the income, then for each bonus, then drops the track', () => {
    const titan = new Titan();
    titan.isActive = true;
    titan.colonies = [player2.id, player2.id];
    titan.trackPosition = 6;
    const dirigibles = new Dirigibles();
    const aerialMappers = new AerialMappers();
    player.playedCards.push(dirigibles, aerialMappers);

    blockade(titan);

    for (const expected of [4, 5, 6]) {
      expect(titan.trackPosition).eq(6);
      cast(player.popWaitingFor(), SelectCard).cb([dirigibles]);
      expect(dirigibles.resourceCount).eq(expected);
      runAllActions(game);
    }
    expect(player.popWaitingFor()).is.undefined;
    expect(titan.trackPosition).eq(2);
  });

  it('draws the income before the draw and discard of each bonus', () => {
    const colony = new Pluto();
    colony.colonies = [player2.id, player2.id];
    colony.trackPosition = 6;

    blockade(colony);

    for (const expected of [4 + 1, 4 + 1]) {
      expect(player.cardsInHand).has.length(expected);
      cast(player.popWaitingFor(), SelectCard).cb([player.cardsInHand[0]]);
      runAllActions(game);
    }
    expect(player.popWaitingFor()).is.undefined;
    expect(player.cardsInHand).has.length(4);
    expect(colony.trackPosition).eq(2);
  });

  it('gives the production at the track position before the drop', () => {
    const mercury = new Mercury();
    mercury.colonies = [player2.id];
    mercury.trackPosition = 5;

    blockade(mercury);

    expect(player.production.titanium).eq(1);
    expect(player.megaCredits).eq(2);
    expect(mercury.trackPosition).eq(1);
  });

  for (const run of [
    {target: 2, expected: 1},
    {target: 1, expected: 2},
    {target: 0, expected: 2},
  ] as const) {
    it('retaliation ' + JSON.stringify(run), () => {
      player.conflictData.hostility = 1;
      player2.conflictData.hostility = run.target;

      selectRaid()?.options[0].cb();
      runAllActions(game);
      const selectAmount = cast(cast(player.popWaitingFor(), SelectColony).cb(luna), SelectAmount);
      selectAmount.cb(2);
      runAllActions(game);

      expect(player.conflictData.hostility).eq(run.expected);
    });
  }

  it('excludes tiles with a trade fleet, inactive tiles and tiles already blockaded', () => {
    pluto.addColony(player2);
    expect(selectRaid()?.options).has.length(1);

    luna.visitors.push(player3.id);
    pluto.isActive = false;
    expect(selectRaid()).is.undefined;

    luna.visitors = [];
    luna.blockades.push({attacker: player3.id, target: player2.id});
    expect(selectRaid()).is.undefined;
  });

  it('excludes Titania, whose colony bonus is a fee', () => {
    const titania = new Titania();
    titania.addColony(player2);
    game.colonies = [titania];

    expect(selectRaid()).is.undefined;
  });

  it('is not offered without the Colonies expansion', () => {
    [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    player.conflictData.troops = 5;

    expect(RaidDeferred.selectRaid(player, {types: ['blockade']})).is.undefined;
  });
});
