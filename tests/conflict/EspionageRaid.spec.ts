import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {PlayerId} from '@/common/Types';
import {cast} from '@/common/utils/utils';
import {IProjectCard} from '@/server/cards/IProjectCard';
import {EspionageRaid} from '@/server/conflict/EspionageRaid';
import {IGame} from '@/server/IGame';
import {SelectCard} from '@/server/inputs/SelectCard';
import {Server} from '@/server/models/ServerModel';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {fakeCard, formatMessage, runAllActions} from '../TestingUtils';

describe('EspionageRaid', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;
  let player3: TestPlayer;
  let raid: EspionageRaid;

  function request() {
    return {attacker: player, target: player2, type: 'espionage'} as const;
  }

  beforeEach(() => {
    [game, player, player2, player3] = testGame(3, {expansions: {conflict: true}});
    raid = new EspionageRaid();
  });

  function giveHand(count: number) {
    const hand = [CardName.ANTS, CardName.BIRDS, CardName.FISH, CardName.COMET, CardName.TREES]
      .slice(0, count)
      .map((name) => fakeCard({name}));
    player2.cardsInHand.push(...hand);
    return hand;
  }

  it('is not offered against an empty hand', () => {
    player2.playedCards.push(fakeCard({name: CardName.ANTS}));

    expect(raid.canAffect(request())).is.false;
  });

  it('is offered for a card in hand', () => {
    giveHand(1);

    expect(raid.canAffect(request())).is.true;
  });

  it('takes the only card in hand without asking', () => {
    const hand = giveHand(1);

    expect(raid.applyEffect(request())).is.undefined;

    expect(player2.cardsInHand).is.empty;
    expect(player.cardsInHand).deep.eq(hand);
  });

  for (const handSize of [2, 5]) {
    it('keeps 1 of 2 cards from a hand of ' + handSize, () => {
      const hand = giveHand(handSize);
      player.megaCredits = 0;

      const selectCard = cast(raid.applyEffect(request()), SelectCard<IProjectCard>);
      expect(new Set(selectCard.cards)).has.length(2);
      expect(hand).to.include.members([...selectCard.cards]);
      const [returned, kept] = selectCard.cards;
      selectCard.cb([kept]);

      expect(player.cardsInHand).deep.eq([kept]);
      expect(player2.cardsInHand).to.have.members(hand.filter((card) => card !== kept));
      expect(player2.cardsInHand).includes(returned);
    });
  }

  it('draws the cards with the game rng', () => {
    const hand = giveHand(5);
    game.rng.next = () => 0;

    const selectCard = cast(raid.applyEffect(request()), SelectCard);

    expect(selectCard.cards).deep.eq([hand[1], hand[2]]);
  });

  it('shows the cards only to the two players involved', () => {
    const hand = giveHand(2);
    const before = game.gameLog.length;

    player.defer(raid.applyEffect(request()));
    runAllActions(game);
    for (const model of [Server.getPlayerModel(player3), Server.getSpectatorModel(game)]) {
      for (const card of hand) {
        expect(JSON.stringify(model)).not.contain(`"${card.name}"`);
      }
    }
    cast(player.popWaitingFor(), SelectCard).cb([hand[0]]);

    const entries = game.gameLog.slice(before);
    const textFor = (id: PlayerId | undefined) => entries.filter((entry) => entry.playerId === id).map(formatMessage);
    expect(textFor(undefined)).deep.eq(['blue took a card from the hand of red']);
    for (const id of [player.id, player2.id]) {
      expect(textFor(id)).has.length(2);
      expect(textFor(id)[0]).contains('Ants').and.contains('Birds');
      expect(textFor(id)[1]).contains('blue took Ants from the hand of red');
    }
    expect(textFor(player3.id)).is.empty;
  });
});
