import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {EXPANSIONS, Expansion} from '@/common/cards/GameModule';
import {ColonyName} from '@/common/colonies/ColonyName';
import {InputResponse} from '@/common/inputs/InputResponse';
import {Payment} from '@/common/inputs/Payment';
import {Phase} from '@/common/Phase';
import {SpaceId} from '@/common/Types';
import {cast, toName} from '@/common/utils/utils';
import {CONFLICT_CARD_MANIFEST} from '@/server/cards/conflict/ConflictCardManifest';
import {CardManifest} from '@/server/cards/ModuleManifest';
import {newCard} from '@/server/createCard';
import {Game} from '@/server/Game';
import {DEFAULT_GAME_OPTIONS} from '@/server/game/GameOptions';
import {IGame} from '@/server/IGame';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectCard} from '@/server/inputs/SelectCard';
import {IPlayer} from '@/server/IPlayer';
import {InMemoryDatabase} from '../testing/InMemoryDatabase';
import {restoreTestDatabase, setTestDatabase} from '../testing/setup';
import {TestPlayer} from '../TestPlayer';
import {TestGameOptions, testGame} from '../TestGame';
import {forceGenerationEnd, formatMessage} from '../TestingUtils';

const OPTION: InputResponse = {type: 'option'};
const CORPORATIONS = CardManifest.keys(CONFLICT_CARD_MANIFEST.corporationCards);
const PROJECT_CARDS = CardManifest.keys(CONFLICT_CARD_MANIFEST.projectCards);

describe('Red Planet Conflict full game', () => {
  let saved: string;
  let game: IGame;

  beforeEach(() => {
    const database = new InMemoryDatabase();
    // `InMemoryDatabase` shares objects with the running game.
    database.saveGame = (game) => {
      saved = JSON.stringify(game.serialize());
      return Promise.resolve();
    };
    setTestDatabase(database);
  });

  afterEach(() => {
    restoreTestDatabase();
  });

  function startGame(count: number, options: Partial<TestGameOptions>): void {
    [game] = testGame(count, {skipInitialCardSelection: false, startingCorporations: 1, ...options});
    for (const player of game.players) {
      player.process({type: 'initialCards', responses: [
        {type: 'card', cards: [player.dealtCorporationCards[0].name]},
        {type: 'card', cards: []},
      ]});
    }
    expect(game.phase).eq(Phase.ACTION);
  }

  /** Chooses the option of `player` whose title contains `title`. */
  function choose(player: IPlayer, title: string, response: InputResponse = OPTION): void {
    const options = cast(player.getWaitingFor(), OrOptions).options;
    const index = options.findIndex((option) => formatMessage(option.title).includes(title));
    expect(index, `"${title}" in ${options.map((option) => formatMessage(option.title))}`).is.not.eq(-1);
    player.process({type: 'or', index, response});
  }

  /** Passes every player before `player` in this generation. */
  function passUntil(player: IPlayer): void {
    while (game.activePlayer !== player) {
      choose(game.activePlayer, 'Pass for this generation');
    }
  }

  function finishGeneration(): void {
    const generation = game.generation;
    while (game.phase === Phase.ACTION) {
      choose(game.activePlayer, 'Pass for this generation');
    }
    expect(game.phase).eq(Phase.RESEARCH);
    for (const player of game.players) {
      player.process({type: 'card', cards: []});
    }
    expect(game.generation).eq(generation + 1);
  }

  /** Starts the raid on `target` labeled `label`. */
  function startRaid(attacker: IPlayer, target: IPlayer, label: string): void {
    const menu = cast(attacker.getWaitingFor(), OrOptions).options.find((option) => option.title === 'Raid an opponent');
    const index = cast(menu, OrOptions).options.findIndex((raid) => formatMessage(raid.title).startsWith(`${label}: ${target.color} `));
    expect(index, label).is.not.eq(-1);
    choose(attacker, 'Raid an opponent', {type: 'or', index, response: OPTION});
  }

  function commit(player: IPlayer, amount: number): void {
    cast(player.getWaitingFor(), SelectAmount);
    player.process({type: 'amount', amount});
  }

  function reload(): void {
    game = Game.deserialize(JSON.parse(saved));
  }

  it('plays every type of raid, with reloads', () => {
    const city: SpaceId = '35';
    startGame(3, {
      expansions: {corpera: true, venus: true, colonies: true, conflict: true},
      customCorporationsList: CORPORATIONS,
      customColoniesList: [ColonyName.DEIMOS_GARRISON, ColonyName.LUNA, ColonyName.EUROPA, ColonyName.IO, ColonyName.CERES],
    });
    const byCorporation = (name: CardName) => game.players.find((player) => player.tableau.has(name))!;
    const getAttacker = () => byCorporation(CardName.VALKYRIE_SECURITY);
    const getTarget = () => byCorporation(CardName.CORSAIR_LOGISTICS);
    const getBlockades = () => game.colonies.flatMap((colony) => colony.blockades);

    expect(getAttacker().conflictData).deep.include({troops: 2, troopProduction: 1});
    expect(byCorporation(CardName.BASTION_HOLDINGS).conflictData.defense).eq(3);

    // Plunder. The game restarts while the defender decides, which returns it to the attacker's turn.
    passUntil(getAttacker());
    getTarget().conflictData.troops = 3;
    game.save();
    startRaid(getAttacker(), getTarget(), 'Plunder');
    commit(getAttacker(), 2);
    cast(getTarget().getWaitingFor(), OrOptions);
    reload();
    expect(getAttacker().conflictData).deep.include({troops: 2, hostility: 0});
    expect(getTarget().conflictData).deep.include({troops: 3, raided: false});
    const megacredits = getTarget().megaCredits;
    startRaid(getAttacker(), getTarget(), 'Plunder');
    commit(getAttacker(), 2);
    choose(getTarget(), 'Let it happen');
    expect(getTarget().megaCredits).eq(megacredits - 7);
    expect(getAttacker().conflictData).deep.include({troops: 0, hostility: 1});
    getAttacker().conflictData.troops = 20;
    getTarget().conflictData.troops = 0;
    getAttacker().playedCards.push(newCard(CardName.DRONE_CARRIER)!);
    const dirigibles = newCard(CardName.DIRIGIBLES)!;
    dirigibles.resourceCount = 3;
    getTarget().playedCards.push(dirigibles);
    finishGeneration();
    expect(getAttacker().conflictData.troops).eq(21);
    expect(getTarget().conflictData).deep.include({raided: false, temporaryDefense: 0});

    // Seize.
    passUntil(getAttacker());
    startRaid(getAttacker(), getTarget(), 'Seize');
    commit(getAttacker(), 1);
    expect(dirigibles.resourceCount).eq(1);
    expect(getAttacker().tableau.get(CardName.DRONE_CARRIER)?.resourceCount).eq(2);
    getTarget().production.override({steel: 1});
    finishGeneration();

    // Sabotage.
    passUntil(getAttacker());
    startRaid(getAttacker(), getTarget(), 'Sabotage production');
    commit(getAttacker(), 2);
    expect(getTarget().production.steel).eq(0);
    getTarget().cardsInHand = game.projectDeck.drawN(game, 2);
    const [kept, stolen] = getTarget().cardsInHand.map(toName);
    finishGeneration();

    // Espionage. The game restarts while the attacker looks at the cards, which returns it to the start of their turn.
    passUntil(getAttacker());
    game.save();
    startRaid(getAttacker(), getTarget(), 'Espionage');
    commit(getAttacker(), 2);
    cast(getAttacker().getWaitingFor(), SelectCard);
    reload();
    expect(getTarget().cardsInHand.map(toName)).deep.eq([kept, stolen]);
    expect(getTarget().conflictData.raided).is.false;
    startRaid(getAttacker(), getTarget(), 'Espionage');
    commit(getAttacker(), 2);
    getAttacker().process({type: 'card', cards: [stolen]});
    expect(getTarget().cardsInHand.map(toName)).deep.eq([kept]);
    expect(getAttacker().cardsInHand.map(toName)).deep.eq([stolen]);
    const luna = game.colonies.find((colony) => colony.name === ColonyName.LUNA)!;
    luna.addColony(getTarget());
    finishGeneration();

    // Blockade.
    passUntil(getAttacker());
    startRaid(getAttacker(), getTarget(), 'Blockade');
    getAttacker().process({type: 'colony', colonyName: ColonyName.LUNA});
    commit(getAttacker(), 2);
    expect(luna.blockades).deep.eq([{attacker: getAttacker().id, target: getTarget().id, lastGeneration: game.generation + 1}]);
    game.addCity(getTarget(), game.board.getSpaceOrThrow(city));
    finishGeneration();
    expect(luna.blockades).has.length(1);

    // Occupy, then the owner buys the city back.
    passUntil(getAttacker());
    startRaid(getAttacker(), getTarget(), 'Occupy');
    getAttacker().process({type: 'space', spaceId: city});
    commit(getAttacker(), 4);
    game.save();
    reload();
    expect(game.board.getSpaceOrThrow(city).occupier).eq(getAttacker());
    expect(getAttacker().production.megacredits).eq(1);
    expect(getBlockades()).has.length(1);
    expect(getAttacker().getVictoryPoints().victoryPoints).eq(2 - Math.floor(getAttacker().conflictData.hostility / 2));
    finishGeneration();
    expect(getBlockades()).is.empty;
    passUntil(getTarget());
    choose(getTarget(), 'Standard projects', {type: 'projectCard', card: CardName.LIBERATE_STANDARD_PROJECT, payment: Payment.of({megacredits: 12})});
    expect(game.board.getSpaceOrThrow(city).occupier).is.undefined;
    finishGeneration();

    // Occupy again, then the owner raids it free.
    passUntil(getAttacker());
    startRaid(getAttacker(), getTarget(), 'Occupy');
    getAttacker().process({type: 'space', spaceId: city});
    commit(getAttacker(), 4);
    getTarget().conflictData.troops = 20;
    finishGeneration();
    passUntil(getTarget());
    startRaid(getTarget(), getAttacker(), 'Liberate');
    getTarget().process({type: 'space', spaceId: city});
    commit(getTarget(), 5);
    choose(getAttacker(), 'Let it happen');
    expect(game.board.getSpaceOrThrow(city).occupier).is.undefined;
    expect(getTarget().conflictData.hostility).eq(0);
    expect(getAttacker().production.megacredits).eq(0);
    finishGeneration();

    // Retaliation.
    passUntil(getTarget());
    getAttacker().conflictData.troops = 0;
    startRaid(getTarget(), getAttacker(), 'Plunder');
    commit(getTarget(), 5);
    expect(getAttacker().conflictData.raided).is.true;
    expect(getTarget().conflictData.hostility).eq(0);
  });

  const combinations: ReadonlyArray<ReadonlyArray<Expansion>> = [
    [],
    ['venus'],
    ['colonies'],
    ['turmoil'],
    ['ares'],
    ['underworld'],
    ['moon'],
    ['pathfinders', 'venus'],
    ['ceo'],
    EXPANSIONS,
  ];
  for (const expansions of combinations) {
    it('starts and produces with every conflict card and ' + JSON.stringify(expansions), () => {
      [game] = testGame(3, {
        expansions: {...Object.fromEntries(expansions.map((expansion) => [expansion, true])), conflict: true},
        customCorporationsList: CORPORATIONS,
        startingCorporations: 1,
        includedCards: PROJECT_CARDS,
      });
      const dealt = game.players.flatMap((player) => player.dealtProjectCards);
      expect([...game.projectDeck.drawPile, ...dealt].map(toName)).includes.members(PROJECT_CARDS);
      for (const [idx, player] of game.players.entries()) {
        player.playCorporationCard(player.dealtCorporationCards[0]);
        player.conflictData.troopProduction = idx;
        player.conflictData.troops = 0;
      }
      forceGenerationEnd(game);

      expect(game.players.map((player) => player.conflictData.troops)).deep.eq([0, 1, 2]);
    });
  }

  it('adds nothing without the expansion', () => {
    const others = Object.fromEntries(EXPANSIONS.map((expansion) => [expansion, expansion !== 'conflict']));
    [game] = testGame(2, {expansions: others});
    const names = [
      ...[game.projectDeck, game.corporationDeck].flatMap((deck) => [...deck.drawPile, ...deck.discardPile]),
      ...game.players.flatMap((player) => [...player.dealtProjectCards, ...player.dealtCorporationCards]),
    ].map(toName);

    for (const name of [...PROJECT_CARDS, ...CORPORATIONS]) {
      expect(names).does.not.include(name);
    }
    expect([...game.colonies, ...game.discardedColonies].map(toName)).does.not.include(ColonyName.DEIMOS_GARRISON);
    expect(game.tags).does.not.include('military');
  });

  it('deals corporations to beginners', () => {
    const beginner = TestPlayer.BLUE.newPlayer({beginner: true});
    Game.newInstance('gameid', [beginner], beginner.id, 'spectatorid', {expansions: {...DEFAULT_GAME_OPTIONS.expansions, corpera: true, conflict: true}});

    expect(beginner.dealtCorporationCards).is.not.empty;
  });
});
