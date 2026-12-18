import {CardResource} from '@/common/CardResource';
import {SEIZE_LIMIT} from '@/common/conflict/constants';
import {ICard} from '../cards/ICard';
import {AddResourcesToCard} from '../deferredActions/AddResourcesToCard';
import {RemoveResourcesFromCard} from '../deferredActions/RemoveResourcesFromCard';
import {SelectCard} from '../inputs/SelectCard';
import {message} from '../logs/MessageBuilder';
import {PlayerInput} from '../PlayerInput';
import {IRaidHandler} from './IRaidHandler';
import {RaidRequest} from './Raid';

const SEIZABLE: ReadonlyArray<CardResource> = [CardResource.ANIMAL, CardResource.MICROBE, CardResource.FLOATER];

/** A raid that moves animals, microbes or floaters to a card of the attacker. */
export class SeizeRaid implements IRaidHandler {
  public readonly label = 'Seize';

  public canAffect(request: RaidRequest): boolean {
    return this.getCards(request).length > 0;
  }

  public applyEffect(request: RaidRequest): PlayerInput | undefined {
    const cards = this.getCards(request);
    if (cards.length === 1) {
      this.seize(request, cards[0]);
      return undefined;
    }
    return new SelectCard(
      message('Select card to seize from ${0}', (b) => b.player(request.target)),
      'Seize',
      cards,
      {showOwner: true})
      .andThen(([card]) => {
        this.seize(request, card);
        return undefined;
      });
  }

  private getCards({attacker, target}: RaidRequest): Array<ICard> {
    return SEIZABLE.flatMap((resource) => {
      return attacker.getResourceCards(resource).length === 0 ? [] : RemoveResourcesFromCard.getOpponentTargetCards(target, resource);
    });
  }

  private seize({attacker, target}: RaidRequest, card: ICard): void {
    const amount = Math.min(SEIZE_LIMIT, card.resourceCount);
    target.removeResourceFrom(card, amount, {removingPlayer: attacker});
    attacker.game.defer(new AddResourcesToCard(attacker, card.resourceType, {count: amount}));
  }
}
