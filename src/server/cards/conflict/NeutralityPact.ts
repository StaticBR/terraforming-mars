import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {Size} from '@/common/cards/render/Size';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {IPlayer} from '@/server/IPlayer';

export class NeutralityPact extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.ACTIVE,
      name: CardName.NEUTRALITY_PACT,
      tags: [Tag.EARTH],
      cost: 10,
      victoryPoints: 2,

      metadata: {
        cardNumber: 'RPC17',
        renderData: CardRenderer.builder((b) => {
          b.effect('Your Defense counts double.', (eb) => {
            eb.defense(1).startEffect.text('x2', {size: Size.LARGE});
          }).br;
          b.text('You may not raid.', {size: Size.SMALL});
        }),
      },
    });
  }

  public getRaidDefenseBonus(player: IPlayer): number {
    return player.conflictData.defense;
  }

  public canRaid(): boolean {
    return false;
  }
}
