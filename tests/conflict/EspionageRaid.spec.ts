import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {cast} from '@/common/utils/utils';
import {EspionageRaid} from '@/server/conflict/EspionageRaid';
import {IGame} from '@/server/IGame';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectCard} from '@/server/inputs/SelectCard';
import {newCard} from '@/server/createCard';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {fakeCard, formatMessage, runAllActions} from '../TestingUtils';

describe('EspionageRaid', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;
  let raid: EspionageRaid;

  function request() {
    return {attacker: player, target: player2, type: 'espionage'} as const;
  }

  beforeEach(() => {
    [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    raid = new EspionageRaid();
  });

  it('is not offered without a card or an action', () => {
    expect(raid.canAffect(request())).is.false;
  });

  it('is offered for a card in hand', () => {
    player2.cardsInHand.push(fakeCard({name: CardName.ANTS}));

    expect(raid.canAffect(request())).is.true;
  });

  it('is offered for a usable action', () => {
    player2.playedCards.push(newCard(CardName.ELECTRO_CATAPULT)!);
    expect(raid.canAffect(request())).is.false;

    player.steel = 1;
    expect(raid.canAffect(request())).is.true;
  });

  it('takes the only card in hand without asking', () => {
    const card = fakeCard({name: CardName.ANTS});
    player2.cardsInHand.push(card);

    expect(raid.applyEffect(request())).is.undefined;

    expect(player2.cardsInHand).is.empty;
    expect(player.cardsInHand).deep.eq([card]);
  });

  it('takes a card chosen by the game rng', () => {
    const [first, second] = [fakeCard({name: CardName.ANTS}), fakeCard({name: CardName.BIRDS})];
    player2.cardsInHand.push(first, second);
    game.rng.next = () => 0.9;

    raid.applyEffect(request());

    expect(player.cardsInHand).deep.eq([second]);
    expect(player2.cardsInHand).deep.eq([first]);
  });

  it('uses an action of the target', () => {
    player2.playedCards.push(newCard(CardName.ELECTRO_CATAPULT)!);
    player.steel = 1;
    player2.cardsInHand.push(fakeCard({name: CardName.ANTS}));

    const choice = cast(raid.applyEffect(request()), OrOptions);
    expect(choice.options).has.length(2);
    const select = cast(choice.options[0].cb(), SelectCard);
    expect(select.cards.map((card) => card.name)).deep.eq([CardName.ELECTRO_CATAPULT]);
    select.cb([select.cards[0]]);
    runAllActions(game);

    expect(player.megaCredits).eq(7);
    expect(player2.cardsInHand).has.length(1);
  });

  it('logs the card only to the two players involved', () => {
    const card = fakeCard({name: CardName.ANTS});
    player2.cardsInHand.push(card);
    const before = game.gameLog.length;

    raid.applyEffect(request());

    const entries = game.gameLog.slice(before);
    const text = (entry: typeof entries[number]) => formatMessage(entry);
    const publicEntries = entries.filter((entry) => entry.playerId === undefined);
    expect(publicEntries).has.length(1);
    expect(text(publicEntries[0])).not.contain('Ants');
    expect(entries.filter((entry) => entry.playerId !== undefined).map((entry) => entry.playerId)).to.have.members([player.id, player2.id]);
  });
});
