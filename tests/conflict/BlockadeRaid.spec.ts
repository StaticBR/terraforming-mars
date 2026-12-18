import {expect} from 'chai';
import {ColonyName} from '@/common/colonies/ColonyName';
import {cast} from '@/common/utils/utils';
import {Titania} from '@/server/cards/community/Titania';
import {IColony} from '@/server/colonies/IColony';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {IGame} from '@/server/IGame';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectColony} from '@/server/inputs/SelectColony';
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
    selectRaid()?.options[0].cb();
    runAllActions(game);
    const selectColony = cast(player.popWaitingFor(), SelectColony);
    expect(selectColony.colonies).deep.eq([luna]);
    const selectAmount = cast(selectColony.cb(luna), SelectAmount);
    expect(selectAmount.min).eq(2);
    selectAmount.cb(2);
    runAllActions(game);

    expect(luna.blockades).deep.eq([{attacker: player.id, target: player2.id}]);
    expect(player.conflictData).deep.include({troops: 0, hostility: 1, blockades: 1});
    expect(player2.conflictData.raided).is.true;

    player.stock.megacredits = 0;
    player2.stock.megacredits = 0;
    luna.trade(player3);
    runAllActions(game);

    expect(player.stock.megacredits).eq(2);
    expect(player2.stock.megacredits).eq(0);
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
