import {CardName} from '@/common/cards/CardName';
import {ESPIONAGE_CARDS} from '@/common/conflict/constants';
import {inplaceRemove} from '@/common/utils/utils';
import {IProjectCard} from '@/server/cards/IProjectCard';
import {SelectCard} from '@/server/inputs/SelectCard';
import {message} from '@/server/logs/MessageBuilder';
import {PlayerInput} from '@/server/PlayerInput';
import {inplaceShuffle} from '@/server/utils/shuffle';
import {IRaidHandler} from './IRaidHandler';
import {RaidRequest} from './Raid';

/** A raid that looks at random cards in the target's hand and takes one of them. */
export class EspionageRaid implements IRaidHandler {
  public readonly label = 'Espionage';

  public canAffect({target}: RaidRequest): boolean {
    return target.cardsInHand.length > 0 && !target.tableau.has(CardName.COUNTERINTELLIGENCE);
  }

  public applyEffect(request: RaidRequest): PlayerInput | undefined {
    const {attacker, target} = request;
    const game = attacker.game;
    const hand = [...target.cardsInHand];
    inplaceShuffle(hand, game.rng);
    const cards = hand.slice(0, ESPIONAGE_CARDS);
    if (cards.length === 0) {
      return undefined;
    }
    if (cards.length === 1) {
      this.takeCard(request, cards[0]);
      return undefined;
    }
    for (const player of [attacker, target]) {
      game.log('${0} looked at ${1} in the hand of ${2}', (b) => b.player(attacker).cards(cards).player(target), {reservedFor: player});
    }
    return new SelectCard(
      message('Select card to take from the hand of ${0}', (b) => b.player(target)),
      'Take card',
      cards,
      {played: false})
      .andThen(([card]) => {
        this.takeCard(request, card);
        return undefined;
      });
  }

  private takeCard({attacker, target}: RaidRequest, card: IProjectCard): void {
    const game = attacker.game;
    inplaceRemove(target.cardsInHand, card);
    attacker.cardsInHand.push(card);
    game.log('${0} took a card from the hand of ${1}', (b) => b.player(attacker).player(target));
    for (const player of [attacker, target]) {
      game.log('${0} took ${1} from the hand of ${2}', (b) => b.player(attacker).card(card).player(target), {reservedFor: player});
    }
  }
}
