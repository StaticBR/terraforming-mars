import {RAID_MARGINS, RaidLoot} from '@/common/conflict/constants';
import {RaidType} from '@/common/conflict/RaidType';
import {sum} from '@/common/utils/utils';
import {Board} from '@/server/boards/Board';
import {Space} from '@/server/boards/Space';
import {ICard} from '@/server/cards/ICard';
import {IColony} from '@/server/colonies/IColony';
import {IPlayer} from '@/server/IPlayer';

/** A raid that `attacker` could make, before any troops are committed. */
export type RaidRequest = {
  attacker: IPlayer;
  target: IPlayer;
  type: RaidType;
  /** The city to occupy or liberate. */
  space?: Space;
  /** The colony tile to blockade. */
  colony?: IColony;
  /** The card that started this raid. */
  source?: ICard;
  /**
   * Attack for this raid only.
   *
   * Default is 0.
   */
  attackBonus?: number;
  /**
   * The fewest troops the attacker may commit.
   *
   * Default is 1.
   */
  minTroops?: number;
  /** What a Plunder raid may steal, instead of the usual loot. */
  loot?: ReadonlyArray<RaidLoot>;
  /** M€ the attacker still has to pay for `source` before the raid. */
  unpaidCost?: number;
}

/** The strength and legality of raids. */
export class Raid {
  private constructor() {}

  /** The Attack the attacker has before committing troops. */
  public static getAttackBonus(request: RaidRequest): number {
    const attacker = request.attacker;
    return (request.attackBonus ?? 0) +
      attacker.conflictData.nextRaidAttack +
      sum(attacker.tableau.asArray().map((card) => card.getRaidAttackBonus?.(attacker) ?? 0));
  }

  /**
   * The Defense of `player` before they respond to a raid.
   *
   * Supply `city` only when the raid is to occupy or liberate it.
   */
  public static getDefense(player: IPlayer, city?: Space): number {
    const {defense, temporaryDefense} = player.conflictData;
    const adjacencyBonus = city !== undefined && player.game.board.getAdjacentSpaces(city)
      .some((space) => Board.hasRealTile(space) && Board.spaceOwnedBy(space, player)) ? 1 : 0;
    return defense + temporaryDefense + adjacencyBonus +
      sum(player.tableau.asArray().map((card) => card.getRaidDefenseBonus?.(player) ?? 0));
  }

  /** The fewest troops the attacker must commit to succeed if the target doesn't stop the raid. */
  public static getTroopsNeeded(request: RaidRequest): number {
    const needed = RAID_MARGINS[request.type] + this.getDefense(request.target, request.space) - this.getAttackBonus(request);
    return Math.max(needed, request.minTroops ?? 1);
  }

  /** Returns false if one of the cards `player` has forbids raiding. */
  public static canRaid(player: IPlayer): boolean {
    return player.tableau.asArray().every((card) => card.canRaid?.(player) ?? true);
  }

  /**
   * Returns true if the attacker may raid the target and has the troops to succeed.
   *
   * Does not consider whether the raid's effect could do anything to the target.
   */
  public static isLegal(request: RaidRequest): boolean {
    const {attacker, target, type} = request;
    return target !== attacker &&
      !target.isMarsBot &&
      (type === 'liberate' || !target.conflictData.raided) &&
      this.canRaid(attacker) &&
      attacker.conflictData.troops >= this.getTroopsNeeded(request);
  }

  /** Returns the opponents for which `isLegal` is true. */
  public static getLegalTargets(request: Omit<RaidRequest, 'target'>): ReadonlyArray<IPlayer> {
    return request.attacker.opponents.filter((target) => this.isLegal({...request, target}));
  }
}
