import {expect} from 'chai';
import {cast} from '@/common/utils/utils';
import {SpySatellite} from '@/server/cards/conflict/SpySatellite';
import {SpaceMirrors} from '@/server/cards/base/SpaceMirrors';
import {SelectCard} from '@/server/inputs/SelectCard';
import {ForeignActions} from '@/server/conflict/ForeignActions';
import {TestPlayer} from '../../TestPlayer';
import {testGame} from '../../TestGame';
import {fakeCard, runAllActions} from '../../TestingUtils';

describe('SpySatellite', () => {
  let card: SpySatellite;
  let player: TestPlayer;
  let player2: TestPlayer;
  let player3: TestPlayer;

  beforeEach(() => {
    [/* game */, player, player2, player3] = testGame(3, {expansions: {conflict: true}});
    card = new SpySatellite();
    player.playedCards.push(card);
    player.megaCredits = 10;
  });

  it('Cannot act without opponent actions', () => {
    player.playedCards.push(new SpaceMirrors());

    expect(card.canAct(player)).is.false;
  });

  it('Uses an action of an opponent, who gains 2 M€', () => {
    const mirrors = new SpaceMirrors();
    player2.playedCards.push(mirrors);
    player.megaCredits = 10;
    player.production.override({energy: 0});
    player2.megaCredits = 0;

    expect(card.canAct(player)).is.true;
    const selectCard = cast(card.action(player), SelectCard);
    expect(selectCard.cards).deep.eq([mirrors]);
    selectCard.cb([mirrors]);
    runAllActions(player.game);

    expect(player.megaCredits).eq(3);
    expect(player.production.energy).eq(1);
    expect(player2.megaCredits).eq(2);
    expect(player2.actionsThisGeneration.has(mirrors.name)).is.false;
  });

  it('Opponents can still use the action themselves', () => {
    const mirrors = new SpaceMirrors();
    player2.playedCards.push(mirrors);
    player.megaCredits = 10;
    player2.megaCredits = 10;

    cast(card.action(player), SelectCard).cb([mirrors]);
    runAllActions(player.game);

    expect(mirrors.canAct(player2)).is.true;
  });

  it('Also works on opponents that were raided', () => {
    player3.playedCards.push(new SpaceMirrors());
    player3.conflictData.raided = true;

    expect(card.canAct(player)).is.true;
  });

  it('Offers the actions of all opponents', () => {
    const mirrors = new SpaceMirrors();
    const mirrors3 = new SpaceMirrors();
    player2.playedCards.push(mirrors);
    player3.playedCards.push(mirrors3);

    const selectCard = cast(card.action(player), SelectCard);

    expect(selectCard.cards).deep.eq([mirrors, mirrors3]);
    expect(selectCard.config.showOwner).is.true;
  });

  it('Cannot be used through another Spy Satellite', () => {
    player2.playedCards.push(new SpySatellite());

    expect(ForeignActions.getCards(player, player2)).is.empty;
    expect(card.canAct(player)).is.false;
  });

  it('Does not recurse through a card that replays actions', () => {
    const replayer = Object.assign(fakeCard(), {
      canAct: (p: TestPlayer) => card.getCheckLoops() < 2 && card.canAct(p),
      action: () => undefined,
    });
    player2.playedCards.push(replayer);

    expect(card.canAct(player)).is.false;
    expect(card.getCheckLoops()).eq(0);
  });
});
