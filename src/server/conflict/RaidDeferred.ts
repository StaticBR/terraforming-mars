import {RAID_MARGINS} from '@/common/conflict/constants';
import {RaidType} from '@/common/conflict/RaidType';
import {DeferredAction} from '@/server/deferredActions/DeferredAction';
import {Priority} from '@/server/deferredActions/Priority';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectOption} from '@/server/inputs/SelectOption';
import {IPlayer} from '@/server/IPlayer';
import {message} from '@/server/logs/MessageBuilder';
import {PlayerInput} from '@/server/PlayerInput';
import {ConflictExpansion} from './ConflictExpansion';
import {IRaidHandler} from './IRaidHandler';
import {BlockadeRaid} from './BlockadeRaid';
import {EspionageRaid} from './EspionageRaid';
import {LiberateRaid} from './LiberateRaid';
import {OccupyRaid} from './OccupyRaid';
import {PlunderRaid} from './PlunderRaid';
import {SabotageRaid} from './SabotageRaid';
import {Raid, RaidRequest} from './Raid';
import {SeizeRaid} from './SeizeRaid';

const HANDLERS: ReadonlyMap<RaidType, IRaidHandler> = new Map<RaidType, IRaidHandler>([
  ['plunder', new PlunderRaid()],
  ['seize', new SeizeRaid()],
  ['sabotage', new SabotageRaid()],
  ['espionage', new EspionageRaid()],
  ['blockade', new BlockadeRaid()],
  ['occupy', new OccupyRaid()],
  ['liberate', new LiberateRaid()],
]);

type RaidOptions = Pick<RaidRequest, 'attackBonus' | 'minTroops' | 'loot'> & {
  /**
   * The types of raid to offer.
   *
   * Default is all of them.
   */
  types?: ReadonlyArray<RaidType>;
};

/** Runs one raid, from committing troops to applying its effect. */
export class RaidDeferred extends DeferredAction {
  private readonly handler: IRaidHandler;

  constructor(private request: RaidRequest) {
    super(request.attacker, Priority.ATTACK_OPPONENT);
    const handler = HANDLERS.get(request.type);
    if (handler === undefined) {
      throw new Error('Unsupported raid type ' + request.type);
    }
    this.handler = handler;
  }

  /**
   * The raids `attacker` could win that would do something to their target.
   *
   * A raid that needs a place is returned once per target, without the place.
   */
  public static getRaids(attacker: IPlayer, options: RaidOptions = {}): ReadonlyArray<RaidRequest> {
    const {types, ...rest} = options;
    const raids: Array<RaidRequest> = [];
    for (const [type, handler] of HANDLERS) {
      if (types?.includes(type) === false) {
        continue;
      }
      for (const target of Raid.getLegalTargets({attacker, type, ...rest})) {
        const request = {attacker, target, type, ...rest};
        if (handler.canAffect(request) && this.getWinnableRaids(handler, request).length > 0) {
          raids.push(request);
        }
      }
    }
    return raids;
  }

  /** Returns `request` for each place where the attacker could win, or just `request` if it needs no place. */
  private static getWinnableRaids(handler: IRaidHandler, request: RaidRequest): ReadonlyArray<RaidRequest> {
    const raids = handler.places?.getRaids(request) ?? [request];
    return raids.filter((raid) => Raid.isLegal(raid));
  }

  /** The choice between the raids in `getRaids`, or `undefined` if there are none. */
  public static selectRaid(attacker: IPlayer, options?: RaidOptions): OrOptions | undefined {
    const raids = this.getRaids(attacker, options).map((request) => {
      const raid = new RaidDeferred(request);
      const defense = Math.min(...this.getWinnableRaids(raid.handler, request).map(({target, space}) => Raid.getDefense(target, space)));
      const title = message('${0}: ${1} (Defense ${2})', (b) =>
        b.string(raid.handler.label).player(request.target).number(defense));
      return new SelectOption(title, 'Raid').andThen(() => {
        attacker.game.defer(raid);
        return undefined;
      });
    });
    if (raids.length === 0) {
      return undefined;
    }
    return new OrOptions(...raids).setTitle('Raid an opponent').setButtonLabel('Raid');
  }

  public execute(): PlayerInput {
    const places = this.handler.places;
    if (places === undefined) {
      return this.commitTroops();
    }
    const raids = RaidDeferred.getWinnableRaids(this.handler, this.request);
    return places.select(this.request, raids, (raid) => {
      this.request = raid;
      return this.commitTroops();
    });
  }

  private commitTroops(): PlayerInput {
    const {attacker, target, space} = this.request;
    const title = message('${0}: Commit troops against ${1} (Defense ${2}, ${1} has ${3} troops)', (b) =>
      b.string(this.handler.label).player(target).number(Raid.getDefense(target, space)).number(target.conflictData.troops));
    return new SelectAmount(title, 'Commit troops', Raid.getTroopsNeeded(this.request), attacker.conflictData.troops)
      .andThen((troops) => {
        this.resolve(troops);
        return undefined;
      });
  }

  private resolve(troops: number): void {
    const {attacker, target, type, space} = this.request;
    const attack = troops + Raid.getAttackBonus(this.request);
    const defense = Raid.getDefense(target, space);

    const troopsToStop = attack - defense - RAID_MARGINS[type] + 1;
    if (troopsToStop <= 0 || target.conflictData.troops < troopsToStop) {
      this.conclude(troops, attack, defense);
      return;
    }
    const title = message('${0} raids you: ${1} (Attack ${2}, Defense ${3})', (b) =>
      b.player(attacker).string(this.handler.label).number(attack).number(defense));
    const stopTitle = troopsToStop === 1 ? 'Stop the raid (1 troop)' : message('Stop the raid (${0} troops)', (b) => b.number(troopsToStop));
    target.defer(() => {
      return new OrOptions(
        new SelectOption(stopTitle, 'Stop the raid').andThen(() => {
          ConflictExpansion.addTroops(target, -troopsToStop, {log: true});
          this.conclude(troops, attack, defense + troopsToStop);
          return undefined;
        }),
        new SelectOption('Let it happen', 'Let it happen').andThen(() => {
          this.conclude(troops, attack, defense);
          return undefined;
        }),
      ).setTitle(title);
    }, Priority.MAYBE_BLOCK_ATTACK);
  }

  private conclude(troops: number, attack: number, defense: number): void {
    const {attacker, target, type} = this.request;
    ConflictExpansion.addTroops(attacker, -troops, {log: true});
    attacker.conflictData.nextRaidAttack = 0;
    attacker.game.log('${0} raided ${1} (${2}): Attack ${3}, Defense ${4}', (b) =>
      b.player(attacker).player(target).string(this.handler.label).number(attack).number(defense));
    target.defer(() => {
      for (const card of target.tableau.asArray()) {
        card.onRaided?.(target, attacker);
      }
      return undefined;
    }, Priority.AFTER_RAID);

    if (attack - defense < RAID_MARGINS[type]) {
      this.fail();
      return;
    }
    target.maybeBlockAttack(attacker, this.handler.label, (proceed) => {
      if (proceed) {
        this.succeed();
      } else {
        this.fail();
      }
      return undefined;
    });
  }

  private succeed(): void {
    const {attacker, target, type} = this.request;
    attacker.game.log('The raid by ${0} on ${1} succeeded', (b) => b.player(attacker).player(target));
    if (this.handler.skipsRaidConsequences !== true) {
      // `ConflictExpansion.blockade` gives the Hostility for blockades.
      if (type !== 'blockade') {
        ConflictExpansion.addAggressionHostility(attacker, target);
      }
      target.conflictData.raided = true;
    }
    attacker.defer(() => this.handler.applyEffect(this.request));
  }

  private fail(): void {
    const {attacker, target} = this.request;
    attacker.game.log('The raid by ${0} on ${1} failed', (b) => b.player(attacker).player(target));
  }
}
