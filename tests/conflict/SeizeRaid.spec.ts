import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {cast} from '@/common/utils/utils';
import {SeizeRaid} from '@/server/conflict/SeizeRaid';
import {SelectCard} from '@/server/inputs/SelectCard';
import {newCard} from '@/server/createCard';
import {IGame} from '@/server/IGame';
import {ICard} from '@/server/cards/ICard';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {runAllActions} from '../TestingUtils';

describe('SeizeRaid', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;
  let raid: SeizeRaid;

  function addCard(owner: TestPlayer, cardName: CardName, resourceCount: number = 0): ICard {
    const card = newCard(cardName);
    if (card === undefined) {
      throw new Error('Unknown card ' + cardName);
    }
    card.resourceCount = resourceCount;
    owner.playedCards.push(card);
    return card;
  }

  function request() {
    return {attacker: player, target: player2, type: 'seize'} as const;
  }

  beforeEach(() => {
    [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    raid = new SeizeRaid();
  });

  it('moves two resources', () => {
    const tardigrades = addCard(player, CardName.TARDIGRADES);
    const ants = addCard(player2, CardName.ANTS, 3);

    expect(raid.canAffect(request())).is.true;
    raid.applyEffect(request());
    runAllActions(game);

    expect(ants.resourceCount).eq(1);
    expect(tardigrades.resourceCount).eq(2);
  });

  it('moves one animal', () => {
    const birds = addCard(player, CardName.BIRDS);
    const fish = addCard(player2, CardName.FISH, 2);

    raid.applyEffect(request());
    runAllActions(game);

    expect(fish.resourceCount).eq(1);
    expect(birds.resourceCount).eq(1);
  });

  it('moves two floaters', () => {
    const dirigibles = addCard(player, CardName.DIRIGIBLES);
    const floatingHabs = addCard(player2, CardName.FLOATING_HABS, 3);

    raid.applyEffect(request());
    runAllActions(game);

    expect(floatingHabs.resourceCount).eq(1);
    expect(dirigibles.resourceCount).eq(2);
  });

  it('moves only what is available', () => {
    const tardigrades = addCard(player, CardName.TARDIGRADES);
    const ants = addCard(player2, CardName.ANTS, 1);

    raid.applyEffect(request());
    runAllActions(game);

    expect(ants.resourceCount).eq(0);
    expect(tardigrades.resourceCount).eq(1);
  });

  it('lets the attacker choose the card', () => {
    const birds = addCard(player, CardName.BIRDS);
    addCard(player, CardName.TARDIGRADES);
    const ants = addCard(player2, CardName.ANTS, 3);
    const fish = addCard(player2, CardName.FISH, 2);

    const select = cast(raid.applyEffect(request()), SelectCard);
    expect(select.cards).deep.eq([fish, ants]);
    select.cb([fish]);
    runAllActions(game);

    expect(fish.resourceCount).eq(1);
    expect(birds.resourceCount).eq(1);
  });

  it('asks where to put the resources', () => {
    const tardigrades = addCard(player, CardName.TARDIGRADES);
    const extremophiles = addCard(player, CardName.EXTREMOPHILES);
    addCard(player2, CardName.ANTS, 3);

    raid.applyEffect(request());
    runAllActions(game);
    cast(player.popWaitingFor(), SelectCard).cb([extremophiles]);

    expect(extremophiles.resourceCount).eq(2);
    expect(tardigrades.resourceCount).eq(0);
  });

  it('is not offered without a matching card', () => {
    addCard(player, CardName.DIRIGIBLES);
    addCard(player2, CardName.ANTS, 3);

    expect(raid.canAffect(request())).is.false;
  });

  it('is not offered when the target has nothing', () => {
    addCard(player, CardName.TARDIGRADES);
    addCard(player2, CardName.ANTS, 0);

    expect(raid.canAffect(request())).is.false;
  });

  it('accepts a card that holds any resource', () => {
    addCard(player, CardName.MARTIAN_EXPRESS);
    addCard(player2, CardName.ANTS, 3);

    expect(raid.canAffect(request())).is.true;
  });

  for (const run of [
    {protection: CardName.TARDIGRADES, held: CardName.PETS, expected: false},
    {protection: CardName.PROTECTED_HABITATS, held: CardName.BIRDS, expected: false},
    {protection: CardName.PROTECTED_HABITATS, held: CardName.ANTS, expected: false},
    {protection: CardName.PROTECTED_HABITATS, held: CardName.DIRIGIBLES, expected: true},
  ] as const) {
    it('protection ' + JSON.stringify(run), () => {
      addCard(player, CardName.BIRDS);
      addCard(player, CardName.TARDIGRADES);
      addCard(player, CardName.FLOATING_HABS);
      addCard(player2, run.protection);
      addCard(player2, run.held, 2);

      expect(raid.canAffect(request())).eq(run.expected);
    });
  }
});
