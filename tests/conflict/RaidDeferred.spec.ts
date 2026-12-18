import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {Units} from '@/common/Units';
import {cast} from '@/common/utils/utils';
import {Game} from '@/server/Game';
import {IGame} from '@/server/IGame';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectOption} from '@/server/inputs/SelectOption';
import {newCard} from '@/server/createCard';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {formatMessage, runAllActions} from '../TestingUtils';

describe('RaidDeferred', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;

  beforeEach(() => {
    [game, player, player2] = testGame(2, {expansions: {conflict: true, underworld: true}});
    player.conflictData.troops = 5;
  });

  /** Chooses the first raid on offer and returns the prompt for troops. */
  function startRaid(): SelectAmount {
    const selectRaid = cast(RaidDeferred.selectRaid(player), OrOptions);
    cast(selectRaid.options[0], SelectOption).cb(undefined);
    runAllActions(game);
    return cast(player.popWaitingFor(), SelectAmount);
  }

  function raidAction() {
    return player.getActions().options.find((option) => option.title === 'Raid an opponent');
  }

  it('is an action when there is a legal raid', () => {
    expect(raidAction()).is.undefined;

    player2.steel = 1;
    expect(raidAction()).instanceOf(OrOptions);

    player.conflictData.troops = 0;
    expect(raidAction()).is.undefined;
  });

  it('is not an action without the expansion', () => {
    [game, player, player2] = testGame(2);
    player.conflictData.troops = 5;
    player2.steel = 1;

    expect(raidAction()).is.undefined;
  });

  it('limits raids to the requested types', () => {
    player2.steel = 1;

    expect(RaidDeferred.getRaids(player, {types: ['plunder']})).has.length(1);
    expect(RaidDeferred.getRaids(player, {types: ['seize']})).is.empty;
  });

  for (const run of [
    {target: 2, expected: 1},
    {target: 1, expected: 2},
    {target: 0, expected: 2},
  ] as const) {
    it('retaliation ' + JSON.stringify(run), () => {
      player.conflictData.hostility = 1;
      player2.conflictData.hostility = run.target;
      player2.steel = 1;

      startRaid().cb(1);
      runAllActions(game);

      expect(player.conflictData.hostility).eq(run.expected);
    });
  }

  it('success', () => {
    player2.stock.override({megacredits: 10, steel: 10, titanium: 10, plants: 10, energy: 10, heat: 10});
    player2.conflictData.defense = 1;
    player.conflictData.nextRaidAttack = 1;

    const selectAmount = startRaid();
    expect(selectAmount.min).eq(1);
    expect(selectAmount.max).eq(5);
    selectAmount.cb(2);
    runAllActions(game);

    expect(player.conflictData).deep.include({troops: 3, hostility: 1, nextRaidAttack: 0});
    expect(player2.conflictData).deep.include({raided: true, defense: 1, temporaryDefense: 2});

    const loot = cast(player.popWaitingFor(), OrOptions);
    expect(loot.options.map((option) => formatMessage(option.title))).deep.eq([
      'Steal 5 megacredits from red',
      'Steal 3 steel from red',
      'Steal 2 titanium from red',
      'Steal 3 plants from red',
      'Steal 4 heat from red',
    ]);
    loot.options[2].cb();
    runAllActions(game);

    expect(player.stock.asUnits()).deep.eq(Units.of({titanium: 2}));
    expect(player2.stock.titanium).eq(8);
    expect(RaidDeferred.getRaids(player)).is.empty;
  });

  it('failure', () => {
    player2.steel = 3;
    player.conflictData.nextRaidAttack = 1;

    const selectAmount = startRaid();
    player2.conflictData.temporaryDefense = 3;
    selectAmount.cb(2);
    runAllActions(game);

    expect(player.popWaitingFor()).is.undefined;
    expect(player.conflictData).deep.include({troops: 3, hostility: 0, nextRaidAttack: 0});
    expect(player2.conflictData).deep.include({raided: false, temporaryDefense: 3});
    expect(player2.steel).eq(3);
  });

  it('steals less when the target has less', () => {
    player2.steel = 1;

    startRaid().cb(1);
    runAllActions(game);

    expect(player.popWaitingFor()).is.undefined;
    expect(player.steel).eq(1);
    expect(player2.steel).eq(0);
  });

  for (const run of [
    {cardName: CardName.PROTECTED_HABITATS, stock: {plants: 5}, expected: undefined},
    {cardName: CardName.LUNAR_SECURITY_STATIONS, stock: {steel: 5, titanium: 5}, expected: undefined},
    {cardName: CardName.BOTANICAL_EXPERIENCE, stock: {plants: 1}, expected: undefined},
    {cardName: CardName.BOTANICAL_EXPERIENCE, stock: {plants: 5}, expected: {plants: 2}},
  ] as const) {
    it('protection ' + JSON.stringify(run), () => {
      player2.playedCards.push(newCard(run.cardName));
      player2.stock.override(run.stock);

      if (run.expected === undefined) {
        expect(RaidDeferred.selectRaid(player)).is.undefined;
      } else {
        startRaid().cb(1);
        runAllActions(game);
        expect(player.stock.asUnits()).deep.eq(Units.of(run.expected));
      }
    });
  }

  for (const run of [
    {block: true, expected: {steel: 0, corruption: 0, hostility: 0, raided: false}},
    {block: false, expected: {steel: 3, corruption: 1, hostility: 1, raided: true}},
  ] as const) {
    it('Underworld block ' + JSON.stringify(run), () => {
      player2.steel = 3;
      player2.underworldData.corruption = 1;

      startRaid().cb(1);
      runAllActions(game);
      expect(player.conflictData.hostility).eq(0);
      cast(player2.popWaitingFor(), OrOptions).options[run.block ? 0 : 1].cb();
      runAllActions(game);

      expect(player2.popWaitingFor()).is.undefined;
      expect(player.conflictData.troops).eq(4);
      expect({
        steel: player.steel,
        corruption: player2.underworldData.corruption,
        hostility: player.conflictData.hostility,
        raided: player2.conflictData.raided,
      }).deep.eq(run.expected);
    });
  }

  describe('defender response', () => {
    beforeEach(() => {
      player2.steel = 3;
      player2.conflictData.troops = 3;
    });

    function defenderPrompt(troops: number) {
      startRaid().cb(troops);
      runAllActions(game);
      return cast(player2.popWaitingFor(), SelectAmount);
    }

    for (const run of [
      {committed: 2, expected: {steel: 0, hostility: 0, raided: false, defenderTroops: 1}},
      {committed: 1, expected: {steel: 3, hostility: 1, raided: true, defenderTroops: 2}},
      {committed: 0, expected: {steel: 3, hostility: 1, raided: true, defenderTroops: 3}},
    ] as const) {
      it('commit ' + JSON.stringify(run), () => {
        const prompt = defenderPrompt(2);
        expect(prompt.min).eq(0);
        expect(prompt.max).eq(3);
        expect(formatMessage(prompt.title)).contains('Troops needed to stop it: 2');
        prompt.cb(run.committed);
        runAllActions(game);
        player.popWaitingFor();

        expect(player.conflictData.troops).eq(3);
        expect({
          steel: player.steel,
          hostility: player.conflictData.hostility,
          raided: player2.conflictData.raided,
          defenderTroops: player2.conflictData.troops,
        }).deep.eq(run.expected);
      });
    }

    it('logs the final attack and defense', () => {
      defenderPrompt(2).cb(1);
      runAllActions(game);

      const entry = game.gameLog.map((log) => formatMessage(log)).find((text) => text.includes(' raided '));
      expect(entry).contains('Attack 2, Defense 1');
    });

    it('is not asked when the raid already fails', () => {
      const selectAmount = startRaid();
      player2.conflictData.defense = 4;
      selectAmount.cb(1);
      runAllActions(game);
      expect(player2.popWaitingFor()).is.undefined;
    });

    it('is not asked without troops', () => {
      player2.conflictData.troops = 0;
      startRaid().cb(1);
      runAllActions(game);
      expect(player2.popWaitingFor()).is.undefined;
      expect(player.conflictData.hostility).eq(1);
    });

    it('is mentioned in the attacker prompt', () => {
      expect(formatMessage(startRaid().title)).contains('has 3 troops');
    });

    it('reloads to the state before the raid', () => {
      player.conflictData.nextRaidAttack = 1;
      const before = JSON.stringify(game.serialize());

      defenderPrompt(2);

      expect(JSON.stringify(game.serialize())).eq(before);
      const loaded = Game.deserialize(JSON.parse(before));
      const [attacker, defender] = loaded.players;
      expect(attacker.conflictData).deep.include({troops: 5, nextRaidAttack: 1, hostility: 0});
      expect(defender.conflictData).deep.include({troops: 3, raided: false});
      expect(RaidDeferred.getRaids(attacker)).has.length(1);
    });
  });
});
