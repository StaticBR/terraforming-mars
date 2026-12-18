import {Resource} from '@/common/Resource';
import {SelectSpace} from '@/server/inputs/SelectSpace';
import {message} from '@/server/logs/MessageBuilder';
import {PlayerInput} from '@/server/PlayerInput';
import {IRaidHandler, RaidPlaces} from './IRaidHandler';
import {RaidRequest} from './Raid';

/** A raid that puts the attacker's marker on a city and moves M€ production to them. */
export class OccupyRaid implements IRaidHandler {
  public readonly label = 'Occupy';

  public readonly places: RaidPlaces = {
    getRaids: (request) => {
      const {target} = request;
      return target.game.board.getCitiesOnMars(target)
        .filter((space) => space.occupier === undefined)
        .map((space) => ({...request, space}));
    },
    select: (request, raids, cb) => {
      const spaces = raids.flatMap((raid) => raid.space ?? []);
      return new SelectSpace(message('Select city of ${0} to occupy', (b) => b.player(request.target)), spaces)
        .andThen((space) => cb({...request, space}));
    },
  };

  public canAffect({attacker, target}: RaidRequest): boolean {
    return target.canHaveProductionReduced(Resource.MEGACREDITS, 1, attacker);
  }

  public applyEffect({attacker, target, space}: RaidRequest): PlayerInput | undefined {
    if (space === undefined) {
      throw new Error('No city to occupy');
    }
    space.occupier = attacker;
    attacker.game.log('${0} occupied the city of ${1} at ${2}', (b) => b.player(attacker).player(target).space(space));
    target.production.add(Resource.MEGACREDITS, -1, {log: true, from: {player: attacker}});
    attacker.production.add(Resource.MEGACREDITS, 1, {log: true});
    return undefined;
  }
}
