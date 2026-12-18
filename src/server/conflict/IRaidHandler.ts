import {PlayerInput} from '../PlayerInput';
import {RaidRequest} from './Raid';

/** What one type of raid does to its target. */
export interface IRaidHandler {
  /** The name of the raid type, shown to players. */
  readonly label: string;

  /** Returns true if the effect could do anything to the target. */
  canAffect(request: RaidRequest): boolean;

  /**
   * Applies the effect of a successful raid, or returns the choice the attacker must make for it.
   *
   * The target has already had the chance to block the attack.
   */
  applyEffect(request: RaidRequest): PlayerInput | undefined;
}
