import {RaidType} from './RaidType';

/** The top of the Defense track. Gains above it are lost. */
export const MAX_DEFENSE = 10;

/** Victory points for each Hostility marker at game end. */
export const HOSTILITY_VP = -1;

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
