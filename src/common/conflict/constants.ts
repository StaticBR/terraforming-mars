import {Resource} from '@/common/Resource';
import {RaidType} from './RaidType';

/**
 * The top of the Defense track.
 *
 * Gains above it are lost.
 */
export const MAX_DEFENSE = 10;

/** Hostility that costs 1 victory point at game end. An odd one over costs nothing. */
export const HOSTILITY_PER_VP = 2;

/** Victory points the occupier scores for each occupied city at game end. */
export const OCCUPIED_CITY_VP = 2;

/** How far Attack must exceed Defense for each type of raid to succeed. */
export const RAID_MARGINS: Readonly<Record<RaidType, number>> = {
  plunder: 1,
  seize: 1,
  sabotage: 2,
  espionage: 2,
  blockade: 2,
  occupy: 3,
  liberate: 1,
};

/** Hostility the attacker gains from a successful raid, or from a blockade without one. */
export const RAID_HOSTILITY = 1;

/** Temporary defense the target gains from a successful raid. */
export const RAIDED_TEMPORARY_DEFENSE = 2;

/** Up to `amount` of `resource`, which a Plunder raid may steal. */
export type RaidLoot = {resource: Resource, amount: number};

/**
 * What Plunder may steal.
 *
 * The attacker takes one of these.
 */
export const PLUNDER_LOOT: ReadonlyArray<RaidLoot> = [
  {resource: Resource.MEGACREDITS, amount: 5},
  {resource: Resource.STEEL, amount: 3},
  {resource: Resource.TITANIUM, amount: 2},
  {resource: Resource.PLANTS, amount: 3},
  {resource: Resource.HEAT, amount: 4},
];

/** What Commandeer Shipment steals instead of the usual Plunder loot. */
export const COMMANDEER_LOOT: ReadonlyArray<RaidLoot> = [{resource: Resource.TITANIUM, amount: 4}];

/** The most resources a Seize raid moves. */
export const SEIZE_LIMIT = 2;

/** Floaters Drone Carrier removes to give Attack on the next raid. */
export const DRONE_CARRIER_FLOATER_COST = 2;

/** Attack Drone Carrier adds to the next raid. */
export const DRONE_CARRIER_ATTACK = 2;
