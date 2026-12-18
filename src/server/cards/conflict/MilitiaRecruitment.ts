import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class MilitiaRecruitment extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.AUTOMATED,
      name: CardName.MILITIA_RECRUITMENT,
      tags: [Tag.MILITARY, Tag.BUILDING],
      cost: 6,

      behavior: {
        conflict: {troopProduction: 1},
      },

      metadata: {
        description: 'Increase your troop production 1 step.',
        cardNumber: 'RPC01',
        renderData: CardRenderer.builder((b) => {
          b.production((pb) => pb.troops(1));
        }),
      },
    });
  }
}
