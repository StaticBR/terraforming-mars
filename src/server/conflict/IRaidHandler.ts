import {PlayerInput} from '@/server/PlayerInput';
import {RaidRequest} from './Raid';

/** The choice of where to raid, for raids against a city or colony. */
export type RaidPlaces = {
  /** Returns `request` once for each place it could affect, whether or not the attacker could win there. */
  getRaids(request: RaidRequest): ReadonlyArray<RaidRequest>;

  /** Asks the attacker to pick one of `raids`, all of them from `getRaids(request)`, and calls `cb` with it. */
  select(
    request: RaidRequest,
    raids: ReadonlyArray<RaidRequest>,
    cb: (raid: RaidRequest) => PlayerInput | undefined,
  ): PlayerInput;
}

/** What one type of raid does to its target. */
export interface IRaidHandler {
  /** The name of the raid type, shown to players. */
  readonly label: string;

  /**
   * True if a successful raid of this type only applies its effect.
   *
   * It then neither gives Hostility, nor marks the target as raided, nor gives it temporary Defense.
   */
  readonly skipsRaidConsequences?: boolean;

  /** Set when the attacker must choose a place before committing troops. */
  readonly places?: RaidPlaces;

  /**
   * Returns true if the effect could do anything to the target.
   *
   * `places` is considered separately, so `request` may come without a place.
   */
  canAffect(request: RaidRequest): boolean;

  /**
   * Applies the effect of a successful raid, or returns the choice the attacker must make for it.
   *
   * The target has already had the chance to block the attack.
   */
  applyEffect(request: RaidRequest): PlayerInput | undefined;
}
