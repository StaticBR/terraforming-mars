import {IAward} from '../IAward';
import {IPlayer} from '../../IPlayer';

export class Warlord implements IAward {
  public readonly name = 'Warlord';
  public readonly description = 'Have the most troops in stock plus Defense track';
  public getScore(player: IPlayer): number {
    return player.conflictData.troops + player.conflictData.defense;
  }
}
