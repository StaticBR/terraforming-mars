import {IPlayer} from '../IPlayer';
import {PlayerInput} from '../PlayerInput';
import {PlayerId} from '../../common/Types';
import {IGame} from '../IGame';
import {SerializedColony} from '../SerializedColony';
import {ColonyMetadata} from '../../common/colonies/ColonyMetadata';
import {ColonyName} from '../../common/colonies/ColonyName';

export type TradeOptions = {
  usesTradeFleet?: boolean;
  decreaseTrackAfterTrade?: boolean;
  giveColonyBonuses?: boolean;
  giveTradeIncome?: boolean;
  selfishTrade?: boolean;
};

export type Blockade = {
  attacker: PlayerId;
  target: PlayerId;
  /**
   * The blockade ends with this generation.
   *
   * Older saves lack it. Those blockades end with the current generation.
   */
  lastGeneration?: number;
};

export interface IColony {
  readonly name: ColonyName;
  readonly metadata: ColonyMetadata;

  isActive: boolean;
  colonies: Array<PlayerId>;
  trackPosition: number;
  /**
   * Players whose trade fleets are on this tile, one entry per fleet.
   *
   * Multiple visitors is a special case for Coordinated Raid.
   */
  visitors: Array<PlayerId>;
  /** Blockades in effect: `attacker` receives the colony bonuses `target` would get. */
  blockades: Array<Blockade>;

  endGeneration(game: IGame): void;
  increaseTrack(steps?: number): void;
  decreaseTrack(steps?: number): void;
  isFull(): boolean;
  addColony(player: IPlayer, options?: {giveBonusTwice: boolean}): void;
  trade(player: IPlayer, tradeOptions?: TradeOptions, bonusTradeOffset?: number): void;
  /** Gives `player` the trade income at the current track position, without trading. */
  giveTradeIncome(player: IPlayer): void;
  /** Queues the drop of the track to the number of colonies, after the income and bonuses `player` still has to resolve. */
  resetTrack(player: IPlayer): void;
  giveColonyBonus(player: IPlayer, isGiveColonyBonus?: boolean): undefined | PlayerInput;
  serialize(): SerializedColony;
}
