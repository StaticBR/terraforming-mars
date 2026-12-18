import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {EXPANSIONS} from '@/common/cards/GameModule';
import {Tag} from '@/common/cards/Tag';
import {InputResponse} from '@/common/inputs/InputResponse';
import {Payment} from '@/common/inputs/Payment';
import {ALL_MODULE_MANIFESTS} from '@/server/cards/AllManifests';
import {IActionCard, ICard, isIActionCard} from '@/server/cards/ICard';
import {CardManifest} from '@/server/cards/ModuleManifest';
import {ForeignActions} from '@/server/conflict/ForeignActions';
import {newCard} from '@/server/createCard';
import {IGame} from '@/server/IGame';
import {AndOptions} from '@/server/inputs/AndOptions';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectCard} from '@/server/inputs/SelectCard';
import {SelectCardToPlay} from '@/server/inputs/SelectCardToPlay';
import {SelectClaimedUndergroundToken} from '@/server/inputs/SelectClaimedUndergroundToken';
import {SelectColony} from '@/server/inputs/SelectColony';
import {SelectOption} from '@/server/inputs/SelectOption';
import {SelectParty} from '@/server/inputs/SelectParty';
import {SelectPayment} from '@/server/inputs/SelectPayment';
import {SelectResource} from '@/server/inputs/SelectResource';
import {SelectSpace} from '@/server/inputs/SelectSpace';
import {PlayerInput} from '@/server/PlayerInput';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {addCity, addOcean, fakeCard, runAllActions} from '../TestingUtils';

/** Picks an index below `count`. */
type Chooser = (count: number) => number;

/** Copies everything the game saves about `player`, except the clock. */
function snapshot(player: TestPlayer): unknown {
  return JSON.parse(JSON.stringify({...player.serialize(), timer: undefined}));
}

/** Answers `input`, asking `choose` wherever different answers lead to different effects. */
function respond(input: PlayerInput, choose: Chooser): InputResponse {
  if (input instanceof OrOptions) {
    const index = choose(input.options.length);
    return {type: 'or', index, response: respond(input.options[index], choose)};
  }
  if (input instanceof AndOptions) {
    return {type: 'and', responses: input.options.map((option) => respond(option, choose))};
  }
  if (input instanceof SelectOption) {
    return {type: 'option'};
  }
  if (input instanceof SelectAmount) {
    return {type: 'amount', amount: [input.min, input.max][choose(input.min === input.max ? 1 : 2)]};
  }
  if (input instanceof SelectCard) {
    const {min, max} = input.config;
    const count = [min, max][choose(min === max ? 1 : 2)];
    return {type: 'card', cards: input.cards.slice(0, count).map((card: ICard) => card.name)};
  }
  if (input instanceof SelectCardToPlay) {
    const card = input.cards[choose(input.cards.length)];
    return {type: 'projectCard', card: card.name, payment: Payment.of({megacredits: card.cost})};
  }
  if (input instanceof SelectPayment) {
    return {type: 'payment', payment: Payment.of({megacredits: input.amount})};
  }
  if (input instanceof SelectSpace) {
    return {type: 'space', spaceId: input.spaces[0].id};
  }
  if (input instanceof SelectColony) {
    return {type: 'colony', colonyName: input.colonies[choose(input.colonies.length)].name};
  }
  if (input instanceof SelectResource) {
    return {type: 'resource', resource: input.include[choose(input.include.length)]};
  }
  if (input instanceof SelectParty) {
    return {type: 'party', partyName: input.parties[0]};
  }
  if (input instanceof SelectClaimedUndergroundToken) {
    return {type: 'claimedUndergroundToken', selected: [0]};
  }
  throw new Error('No response for input type ' + input.type);
}

/** Cards whose purpose is to take something from opponents, which includes the owner. */
const TAKES_FROM_OWNER: ReadonlyArray<CardName> = [CardName.CORPORATE_THEFT];

const SHAREABLE_CARDS: ReadonlyArray<CardName> = ALL_MODULE_MANIFESTS
  .flatMap((manifest) => [
    ...CardManifest.keys(manifest.projectCards),
    ...CardManifest.keys(manifest.corporationCards),
    ...CardManifest.keys(manifest.preludeCards),
    ...CardManifest.keys(manifest.ceoCards),
  ])
  .filter((cardName) => {
    const card = newCard(cardName);
    return isIActionCard(card) && ForeignActions.isShareable(card);
  });

describe('ForeignActions', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;

  /* `player` has what any action could need, and `player2` has something to lose. */
  beforeEach(setup);

  function setup() {
    [game, player, player2] = testGame(2, {
      expansions: Object.fromEntries(EXPANSIONS.map((expansion) => [expansion, true])),
      aresHazards: false,
      skipInitialShuffling: true,
    });
    for (const p of [player, player2]) {
      p.stock.override({megacredits: 100, steel: 20, titanium: 20, plants: 20, energy: 20, heat: 20});
      p.production.override({megacredits: 5, steel: 5, titanium: 5, plants: 5, energy: 5, heat: 5});
      p.underworldData.corruption = 3;
      p.underworldData.tokens = [{token: 'plant2', shelter: false, active: false}];
      addCity(p);
      addOcean(p);
    }
    for (const cardName of [
      CardName.POWER_PLANT,
      CardName.TARDIGRADES,
      CardName.BIRDS,
      CardName.DIRIGIBLES,
      CardName.LUNAR_OBSERVATION_POST,
      CardName.OLYMPUS_CONFERENCE,
    ]) {
      player.playedCards.push(newCard(cardName)!);
    }
    for (const cardName of [CardName.ANTS, CardName.FISH]) {
      const card = newCard(cardName)!;
      card.resourceCount = 3;
      player2.playedCards.push(card);
    }
    player.cardsInHand = [fakeCard({tags: [Tag.BUILDING]}), fakeCard()];
    player.standardProjectsThisGeneration.add(CardName.POWER_PLANT_STANDARD_PROJECT);
    game.nomadSpace = game.board.getNonReservedLandSpaces()[0].id;
    runAllActions(game);
    player.popWaitingFor();
  }

  function giveToOwner(card: ICard | undefined): ICard & IActionCard {
    if (!isIActionCard(card)) {
      throw new Error('Not an action card');
    }
    player2.playedCards.push(card);
    return card;
  }

  function getWaitingPlayer(): TestPlayer | undefined {
    return [player, player2].find((p) => p.getWaitingFor() !== undefined);
  }

  function answerAll(choose: Chooser) {
    runAllActions(game);
    for (let p = getWaitingPlayer(); p !== undefined; p = getWaitingPlayer()) {
      const input = p.getWaitingFor()!;
      input.toModel(p);
      p.process(respond(input, choose));
      runAllActions(game);
    }
  }

  for (const cardName of SHAREABLE_CARDS) {
    it('Every choice works without touching the owner: ' + cardName, () => {
      // The choices made in the current game. Each combination of choices gets its own game.
      const path: Array<{index: number, count: number}> = [];
      do {
        setup();
        const card = giveToOwner(newCard(cardName));
        player2.actionsThisGeneration.add(cardName);
        expect(ForeignActions.getCards(player, player2)).deep.eq([card]);

        const before = snapshot(player2);
        let depth = 0;
        ForeignActions.use(player, card);
        answerAll((count) => {
          if (depth === path.length) {
            path.push({index: 0, count});
          }
          return path[depth++].index;
        });

        if (!TAKES_FROM_OWNER.includes(cardName)) {
          expect(snapshot(player2)).deep.eq(before);
        }

        // Move on to the next combination of choices.
        let last = path.pop();
        while (last !== undefined && last.index === last.count - 1) {
          last = path.pop();
        }
        if (last !== undefined) {
          path.push({...last, index: last.index + 1});
        }
      } while (path.length > 0);
    });
  }

  for (const run of [
    {rule: 'corporation', cardName: CardName.ROBINSON_INDUSTRIES},
    {rule: 'CEO', cardName: CardName.CLARKE},
    {rule: 'holds resources', cardName: CardName.REGOLITH_EATERS},
    {rule: 'named card', cardName: CardName.DELTA_PROJECT},
    {rule: 'named card', cardName: CardName.SELF_REPLICATING_ROBOTS},
    {rule: 'named card', cardName: CardName.ST_JOSEPH_OF_CUPERTINO_MISSION},
    {rule: 'named card', cardName: CardName.STANDARD_TECHNOLOGY_UNDERWORLD},
    {rule: 'named card', cardName: CardName.UNDERGROUND_SHELTERS},
  ] as const) {
    it('Excluded: ' + JSON.stringify(run), () => {
      const card = giveToOwner(newCard(run.cardName));

      expect(card.canAct(player)).is.true;
      expect(ForeignActions.getCards(player, player2)).is.empty;
    });
  }

  it('Excluded: cards that check for loops', () => {
    const action = {canAct: () => true, action: () => undefined};
    const card = giveToOwner(Object.assign(fakeCard(), action));
    giveToOwner(Object.assign(fakeCard(), action, {getCheckLoops: () => 0}));

    expect(ForeignActions.getCards(player, player2)).deep.eq([card]);
  });

  it('Only offers actions that the acting player can use', () => {
    const card = giveToOwner(newCard(CardName.DEVELOPMENT_CENTER));
    player.energy = 0;

    expect(card.canAct(player2)).is.true;
    expect(ForeignActions.getCards(player, player2)).is.empty;
  });

  it('The acting player pays the costs and gets the effects', () => {
    ForeignActions.use(player, giveToOwner(newCard(CardName.SPACE_MIRRORS)));
    runAllActions(game);

    expect(player.megaCredits).eq(93);
    expect(player.production.energy).eq(6);
  });
});
