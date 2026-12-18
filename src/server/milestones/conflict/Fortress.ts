import {BaseMilestone} from '@/server/milestones/IMilestone';
import {IPlayer} from '@/server/IPlayer';

export class Fortress extends BaseMilestone {
  constructor() {
    super(
      'Fortress',
      'Have your Defense track at 6 or more. (Card bonuses don\'t count.)',
      6);
  }

  public getScore(player: IPlayer): number {
    return player.conflictData.defense;
  }
}
