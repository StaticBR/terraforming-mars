import {SEIZE_LIMITS} from '@/common/conflict/constants';
import {ICard} from '@/server/cards/ICard';
import {AddResourcesToCard} from '@/server/deferredActions/AddResourcesToCard';
import {RemoveResourcesFromCard} from '@/server/deferredActions/RemoveResourcesFromCard';
import {SelectCard} from '@/server/inputs/SelectCard';
import {message} from '@/server/logs/MessageBuilder';
import {PlayerInput} from '@/server/PlayerInput';
import {IRaidHandler} from './IRaidHandler';
import {RaidRequest} from './Raid';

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
    return Array.from(SEIZE_LIMITS.keys()).flatMap((resource) => {
      return attacker.getResourceCards(resource).length === 0 ? [] : RemoveResourcesFromCard.getOpponentTargetCards(target, resource);
    });
  }

  private seize({attacker, target}: RaidRequest, card: ICard): void {
    if (card.resourceType === undefined) {
      return;
    }
    const amount = Math.min(SEIZE_LIMITS.get(card.resourceType) ?? 0, card.resourceCount);
    target.removeResourceFrom(card, amount, {removingPlayer: attacker});
    attacker.game.defer(new AddResourcesToCard(attacker, card.resourceType, {count: amount}));
  }
}
