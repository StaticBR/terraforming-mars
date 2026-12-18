import {CardName} from '@/common/cards/CardName';
import {CardType} from '@/common/cards/CardType';
import {IActionCard, ICard, isIActionCard, isIHasCheckLoops} from '@/server/cards/ICard';
import {IPlayer} from '@/server/IPlayer';

const EXCLUDED_TYPES: ReadonlySet<CardType> = new Set([CardType.CORPORATION, CardType.CEO]);

/** Cards whose action only makes sense for their owner. */
const EXCLUDED_CARDS: ReadonlySet<CardName> = new Set([
  // Every player has their own copy.
  CardName.DELTA_PROJECT,
  // Links cards from the acting player's hand to the owner's robots.
  CardName.SELF_REPLICATING_ROBOTS,
  // Only the owner scores the cathedrals.
  CardName.ST_JOSEPH_OF_CUPERTINO_MISSION,
  // Finds its discount on the acting player's own cards.
  CardName.STANDARD_TECHNOLOGY_UNDERWORLD,
  // Only the owner scores the sheltered tokens.
  CardName.UNDERGROUND_SHELTERS,
]);

/** The use of blue card actions that belong to another player. */
export class ForeignActions {
  private constructor() {}

  /** The cards of `target` whose action `player` can use now, even if `target` already used it this generation. */
  public static getCards(player: IPlayer, target: IPlayer): Array<ICard & IActionCard> {
    const result: Array<ICard & IActionCard> = [];
    for (const card of target.playedCards) {
      if (isIActionCard(card) && ForeignActions.isShareable(card) && card.canAct(player)) {
        result.push(card);
      }
    }
    return result;
  }

  /**
   * Uses the action of `card` as `player`, who pays its costs and gets its effects.
   *
   * The action isn't marked as used for anybody.
   */
  public static use(player: IPlayer, card: ICard & IActionCard): void {
    player.game.log('${0} used ${1} action', (b) => b.player(player).card(card));
    player.defer(card.action(player));
  }

  /** True if somebody other than its owner may use the action of `card`. */
  public static isShareable(card: ICard): boolean {
    return !EXCLUDED_TYPES.has(card.type) &&
      card.resourceType === undefined &&
      !isIHasCheckLoops(card) &&
      !EXCLUDED_CARDS.has(card.name);
  }
}
