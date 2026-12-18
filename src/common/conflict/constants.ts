import {Resource} from '@/common/Resource';
import {RaidType} from './RaidType';

/** The top of the Defense track. Gains above it are lost. */
export const MAX_DEFENSE = 10;

/** Victory points for each Hostility marker at game end. */
export const HOSTILITY_VP = -1;

/** Victory points the occupier scores for each occupied city at game end. */
export const OCCUPIED_CITY_VP = 1;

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

/** Hostility the attacker gains from a successful raid. */
export const RAID_HOSTILITY = 1;

/** Temporary defense the target gains from a successful raid. */
export const RAIDED_TEMPORARY_DEFENSE = 2;

/** What Plunder may steal. The attacker takes one of these. */
export const PLUNDER_LOOT: ReadonlyArray<{resource: Resource, amount: number}> = [
  {resource: Resource.MEGACREDITS, amount: 5},
  {resource: Resource.STEEL, amount: 3},
  {resource: Resource.TITANIUM, amount: 2},
  {resource: Resource.PLANTS, amount: 3},
  {resource: Resource.HEAT, amount: 4},
];

/** The most resources a Seize raid moves. */
export const SEIZE_LIMIT = 2;
