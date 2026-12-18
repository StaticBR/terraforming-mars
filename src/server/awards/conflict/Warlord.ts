import {IAward} from '@/server/awards/IAward';
import {IPlayer} from '@/server/IPlayer';

export class Warlord implements IAward {
  public readonly name = 'Warlord';
  public readonly description = 'Have the highest troop production plus Defense track';
  public getScore(player: IPlayer): number {
    return player.conflictData.troopProduction + player.conflictData.defense;
  }
}
