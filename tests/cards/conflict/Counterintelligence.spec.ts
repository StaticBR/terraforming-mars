import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {Counterintelligence} from '@/server/cards/conflict/Counterintelligence';
import {EspionageRaid} from '@/server/conflict/EspionageRaid';
import {testGame} from '../../TestGame';
import {fakeCard} from '../../TestingUtils';

describe('Counterintelligence', () => {
  it('Makes its owner an illegal target of Espionage, but not other players', () => {
    const [/* game */, player, player2, player3] = testGame(3, {expansions: {conflict: true}});
    player2.cardsInHand.push(fakeCard({name: CardName.ANTS}));
    player3.cardsInHand.push(fakeCard({name: CardName.BIRDS}));
    player2.playedCards.push(new Counterintelligence());
    const raid = new EspionageRaid();

    expect(raid.canAffect({attacker: player, target: player2, type: 'espionage'})).is.false;
    expect(raid.canAffect({attacker: player, target: player3, type: 'espionage'})).is.true;
  });
});
