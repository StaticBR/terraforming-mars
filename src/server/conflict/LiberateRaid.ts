import {SelectSpace} from '@/server/inputs/SelectSpace';
import {message} from '@/server/logs/MessageBuilder';
import {PlayerInput} from '@/server/PlayerInput';
import {ConflictExpansion} from './ConflictExpansion';
import {IRaidHandler, RaidPlaces} from './IRaidHandler';
import {RaidRequest} from './Raid';

/** A raid that removes the target's occupation marker from a city of the attacker. */
export class LiberateRaid implements IRaidHandler {
  public readonly label = 'Liberate';

  public readonly skipsRaidConsequences = true;

  public readonly places: RaidPlaces = {
    getRaids: (request) => {
      const {attacker, target} = request;
      return attacker.game.board.getCitiesOnMars(attacker)
        .filter((space) => space.occupier === target)
        .map((space) => ({...request, space}));
    },
    select: (request, raids, cb) => {
      const spaces = raids.flatMap((raid) => raid.space ?? []);
      return new SelectSpace(message('Select city to liberate from ${0}', (b) => b.player(request.target)), spaces)
        .andThen((space) => cb({...request, space}));
    },
  };

  public canAffect(_request: RaidRequest): boolean {
    return true;
  }

  public applyEffect({space}: RaidRequest): PlayerInput | undefined {
    if (space === undefined) {
      throw new Error('No city to liberate');
    }
    ConflictExpansion.liberate(space);
    return undefined;
  }
}
