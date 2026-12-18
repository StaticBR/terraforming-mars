import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {Units} from '@/common/Units';
import {cast} from '@/common/utils/utils';
import {Game} from '@/server/Game';
import {IGame} from '@/server/IGame';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {Priority} from '@/server/deferredActions/Priority';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectCard} from '@/server/inputs/SelectCard';
import {SelectOption} from '@/server/inputs/SelectOption';
import {newCard} from '@/server/createCard';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {fakeCard, formatMessage, runAllActions} from '../TestingUtils';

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
    expect(player2.conflictData).deep.include({raided: true, defense: 1, temporaryDefense: 0});

    const loot = cast(player.popWaitingFor(), OrOptions);
    expect(loot.options.map((option) => formatMessage(option.title))).deep.eq([
      'Steal 7 megacredits from red',
      'Steal 3 steel from red',
      'Steal 2 titanium from red',
      'Steal 3 plants from red',
      'Steal 6 heat from red',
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

  it('runs `onRaided` after everything the effect queues', () => {
    const events: Array<string> = [];
    const [ants, tardigrades] = [newCard(CardName.ANTS), newCard(CardName.TARDIGRADES)];
    ants.resourceCount = 2;
    tardigrades.resourceCount = 2;
    player2.playedCards.push(fakeCard({onRaided: () => events.push('onRaided')}), ants);
    player.playedCards.push(tardigrades, newCard(CardName.EXTREMOPHILES));
    player2.playedCards.push(Object.assign(newCard(CardName.NITRITE_REDUCING_BACTERIA), {resourceCount: 2}));

    startRaid().cb(1);
    runAllActions(game);
    cast(player.popWaitingFor(), SelectCard).cb([ants]);
    for (const priority of [Priority.BACK_OF_THE_LINE, Priority.DEFAULT]) {
      player.defer(() => {
        events.push('first ' + Priority[priority]);
        player2.defer(() => {
          events.push('second ' + Priority[priority]);
          return undefined;
        }, Priority.BACK_OF_THE_LINE);
        return undefined;
      }, priority);
    }
    runAllActions(game);
    cast(player.popWaitingFor(), SelectCard).cb([tardigrades]);
    expect(events).does.not.include('onRaided');
    runAllActions(game);

    expect(tardigrades.resourceCount).eq(4);
    expect(events).deep.eq(['first DEFAULT', 'first BACK_OF_THE_LINE', 'second DEFAULT', 'second BACK_OF_THE_LINE', 'onRaided']);
  });

  describe('defender response', () => {
    beforeEach(() => {
      player2.steel = 3;
      player2.conflictData.troops = 3;
    });

    function defenderPrompt(troops: number) {
      startRaid().cb(troops);
      runAllActions(game);
      return cast(player2.popWaitingFor(), OrOptions);
    }

    for (const run of [
      {option: 0, expected: {steel: 0, hostility: 0, raided: false, defenderTroops: 1}},
      {option: 1, expected: {steel: 3, hostility: 1, raided: true, defenderTroops: 3}},
    ] as const) {
      it('choose ' + JSON.stringify(run), () => {
        const prompt = defenderPrompt(2);
        expect(formatMessage(prompt.title)).eq('blue raids you: Plunder (Attack 2, Defense 0)');
        expect(prompt.options.map((option) => formatMessage(option.title))).deep.eq(['Stop the raid (2 troops)', 'Let it happen']);
        prompt.options[run.option].cb();
        runAllActions(game);

        expect(player.conflictData.troops).eq(3);
        expect({
          steel: player.steel,
          hostility: player.conflictData.hostility,
          raided: player2.conflictData.raided,
          defenderTroops: player2.conflictData.troops,
        }).deep.eq(run.expected);
      });
    }

    it('subtracts the margin from the troops needed', () => {
      player2.production.override({steel: 1});
      const selectRaid = cast(RaidDeferred.selectRaid(player, {types: ['sabotage']}), OrOptions);
      selectRaid.options[0].cb();
      runAllActions(game);
      cast(player.popWaitingFor(), SelectAmount).cb(4);
      runAllActions(game);

      const prompt = cast(player2.popWaitingFor(), OrOptions);
      expect(formatMessage(prompt.options[0].title)).eq('Stop the raid (3 troops)');
      prompt.options[0].cb();
      runAllActions(game);

      expect(player2.conflictData.troops).eq(0);
      expect(player2.production.steel).eq(1);
    });

    it('names a single troop in the singular', () => {
      expect(defenderPrompt(1).options[0].title).eq('Stop the raid (1 troop)');
    });

    it('leaves the Underworld block for afterwards', () => {
      player2.underworldData.corruption = 1;

      defenderPrompt(1).options[1].cb();
      runAllActions(game);

      expect(formatMessage(cast(player2.popWaitingFor(), OrOptions).title)).contains('Spend 1 corruption');
    });

    it('logs the final attack and defense', () => {
      defenderPrompt(2).options[0].cb();
      runAllActions(game);

      const entry = game.gameLog.map((log) => formatMessage(log)).find((text) => text.includes(' raided '));
      expect(entry).contains('Attack 2, Defense 2');
    });

    it('is not asked when the raid already fails', () => {
      const selectAmount = startRaid();
      player2.conflictData.defense = 4;
      selectAmount.cb(1);
      runAllActions(game);
      expect(player2.popWaitingFor()).is.undefined;
    });

    it('is not asked with too few troops', () => {
      player2.conflictData.troops = 1;
      startRaid().cb(2);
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
