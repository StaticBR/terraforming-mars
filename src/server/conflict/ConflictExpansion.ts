import {ConflictPlayerData} from '@/common/conflict/ConflictPlayerData';
import {HOSTILITY_PER_VP, MAX_DEFENSE, OCCUPIED_CITY_VP, RAID_HOSTILITY} from '@/common/conflict/constants';
import {IGame} from '@/server/IGame';
import {PRODUCTION_MINIMUMS} from '@/common/constants';
import {ColonyBenefit} from '@/common/colonies/ColonyBenefit';
import {CardName} from '@/common/cards/CardName';
import {Resource} from '@/common/Resource';
import {PlayerId} from '@/common/Types';
import {Space} from '@/server/boards/Space';
import {SelectSpace} from '@/server/inputs/SelectSpace';
import {IPlayer} from '@/server/IPlayer';
import {IColony} from '@/server/colonies/IColony';
import {VictoryPointsBreakdownBuilder} from '@/server/game/VictoryPointsBreakdownBuilder';

type Track = 'troops' | 'troopProduction' | 'defense' | 'temporaryDefense' | 'hostility';

type Options = {log?: boolean};

const LOG_MESSAGES: Record<Track, {gained: string, lost: string}> = {
  troops: {
    gained: '${0} gained ${1}:r:troop:',
    lost: '${0} lost ${1}:r:troop:',
  },
  troopProduction: {
    gained: '${0} gained ${1}:r:troop: production',
    lost: '${0} lost ${1}:r:troop: production',
  },
  defense: {
    gained: '${0} gained ${1}:r:defense:',
    lost: '${0} lost ${1}:r:defense:',
  },
  temporaryDefense: {
    gained: '${0} gained ${1} temporary :r:defense:',
    lost: '${0} lost ${1} temporary :r:defense:',
  },
  hostility: {
    gained: '${0} gained ${1}:r:hostility:',
    lost: '${0} lost ${1}:r:hostility:',
  },
};

export class ConflictExpansion {
  private constructor() {}

  public static initializePlayer(): ConflictPlayerData {
    return {
      troops: 0,
      troopProduction: 0,
      defense: 0,
      temporaryDefense: 0,
      hostility: 0,
      raided: false,
      nextRaidAttack: 0,
      blockades: 0,
    };
  }

  /** Adds `amount` troops, or removes them if negative, down to a stock of 0. */
  public static addTroops(player: IPlayer, amount: number, options?: Options): void {
    this.adjust(player, 'troops', amount, options);
  }

  /** Raises troop production by `amount`, or lowers it if negative, down to 0. */
  public static addTroopProduction(player: IPlayer, amount: number, options?: Options): void {
    this.adjust(player, 'troopProduction', amount, options);
  }

  /** Moves the Defense track by `amount`, staying within 0 and `MAX_DEFENSE`. */
  public static addDefense(player: IPlayer, amount: number, options?: Options): void {
    this.adjust(player, 'defense', amount, options, MAX_DEFENSE);
  }

  /** Adds `amount` Defense that lasts until the end of the generation. */
  public static addTemporaryDefense(player: IPlayer, amount: number, options?: Options): void {
    this.adjust(player, 'temporaryDefense', amount, options);
  }

  /** Adds `amount` Hostility. */
  public static addHostility(player: IPlayer, amount: number, options?: Options): void {
    this.adjust(player, 'hostility', amount, options);
  }

  /**
   * Adds the Hostility `attacker` gets for a successful attack on `target`.
   *
   * It is skipped, and logged, as retaliation if `target` has more Hostility than `attacker`.
   */
  public static addAggressionHostility(attacker: IPlayer, target: IPlayer): void {
    if (target.conflictData.hostility > attacker.conflictData.hostility) {
      attacker.game.log('${0} retaliates against ${1} and gains no Hostility', (b) => b.player(attacker).player(target));
      return;
    }
    this.addHostility(attacker, RAID_HOSTILITY, {log: true});
  }

  private static adjust(player: IPlayer, track: Track, amount: number, options?: Options, max: number = Infinity): void {
    const data = player.conflictData;
    const previous = data[track];
    data[track] = Math.min(Math.max(previous + amount, 0), max);

    const delta = data[track] - previous;
    if (options?.log === true && delta !== 0) {
      const messages = LOG_MESSAGES[track];
      player.game.log(delta > 0 ? messages.gained : messages.lost, (b) => b.player(player).number(Math.abs(delta)));
    }
  }

  /** The cities of `player` on Mars that another player occupies. */
  public static getOccupiedCities(player: IPlayer): ReadonlyArray<Space> {
    return player.game.board.getCitiesOnMars(player).filter((space) => space.occupier !== undefined);
  }

  /** Liberates one of the occupied cities of `player`, who chooses if there are several. */
  public static selectCityToLiberate(player: IPlayer): void {
    const cities = this.getOccupiedCities(player);
    if (cities.length === 1) {
      this.liberate(cities[0]);
      return;
    }
    player.defer(new SelectSpace('Select occupied city to liberate', cities).andThen((space) => {
      this.liberate(space);
      return undefined;
    }));
  }

  /**
   * Removes the occupation marker from `space`.
   *
   * The occupier loses 1 M€ production if they can, and the owner gains 1 regardless.
   */
  public static liberate(space: Space): void {
    const {occupier, player: owner} = space;
    if (occupier === undefined || owner === undefined) {
      throw new Error('No occupied city to liberate');
    }
    space.occupier = undefined;
    owner.game.log('${0} liberated their city at ${1} from ${2}', (b) => b.player(owner).space(space).player(occupier));
    if (occupier.production.megacredits > PRODUCTION_MINIMUMS.megacredits) {
      // Not an attack: the production goes back, so protections, insurance and lawsuits don't apply.
      occupier.production.add(Resource.MEGACREDITS, -1, {log: true});
    }
    owner.production.add(Resource.MEGACREDITS, 1, {log: true});
  }

  /**
   * True if `target` has a colony on `colony`, is not yet blockaded there and doesn't have Blockade Runner.
   *
   * Colonies that cost their owners something, like Titania, can't be blockaded.
   */
  public static isBlockadeTarget(target: IPlayer, colony: IColony): boolean {
    return !target.tableau.has(CardName.BLOCKADE_RUNNER) &&
      colony.metadata.colony.type !== ColonyBenefit.LOSE_RESOURCES &&
      colony.colonies.includes(target.id) &&
      colony.blockades.every((blockade) => blockade.target !== target.id);
  }

  /** The player who receives a bonus `owner` would get for a colony on `colony`: a blockader, or else `owner`. */
  public static getColonyBonusRecipient(colony: IColony, owner: PlayerId): PlayerId {
    return colony.blockades.find((blockade) => blockade.target === owner)?.attacker ?? owner;
  }

  /**
   * Redirects the colony bonuses of `target` on `colony` to `attacker` until the end of the next generation.
   *
   * Counts as one more blockade by `attacker` this generation, and gives them its Hostility,
   * except for the first one of the generation if they are Corsair Logistics.
   */
  public static blockade(attacker: IPlayer, target: IPlayer, colony: IColony): void {
    colony.blockades.push({attacker: attacker.id, target: target.id, lastGeneration: attacker.game.generation + 1});
    attacker.conflictData.blockades++;
    attacker.game.log('${0} blockaded ${1} at ${2}', (b) => b.player(attacker).player(target).colony(colony));
    const free = attacker.tableau.has(CardName.CORSAIR_LOGISTICS) && attacker.conflictData.blockades === 1;
    if (!free) {
      this.addAggressionHostility(attacker, target);
    }
  }

  /** Adds the victory points from occupied cities and the points lost to Hostility. */
  public static calculateVictoryPoints(player: IPlayer, builder: VictoryPointsBreakdownBuilder): void {
    const occupied = player.game.board.spaces.filter((space) => space.occupier === player).length;
    if (occupied > 0) {
      builder.setVictoryPoints('victoryPoints', occupied * OCCUPIED_CITY_VP, 'Occupied cities');
    }
    const hostilityLoss = Math.floor(player.conflictData.hostility / HOSTILITY_PER_VP);
    if (hostilityLoss > 0) {
      builder.setVictoryPoints('victoryPoints', -hostilityLoss, 'Hostility', undefined, /* bribable= */ false);
    }
  }

  /** Clears the state that only lasts for one generation. */
  public static endGeneration(game: IGame): void {
    for (const player of game.players) {
      player.conflictData.temporaryDefense = 0;
      player.conflictData.raided = false;
      player.conflictData.blockades = 0;
    }
  }
}
