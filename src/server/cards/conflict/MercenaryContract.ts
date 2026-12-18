import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class MercenaryContract extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.AUTOMATED,
      name: CardName.MERCENARY_CONTRACT,
      tags: [Tag.MILITARY, Tag.EARTH],
      cost: 12,

      behavior: {
        conflict: {troopProduction: 2},
        production: {megacredits: -1},
      },

      metadata: {
        description: 'Increase your troop production 2 steps and decrease your M€ production 1 step.',
        cardNumber: 'RPC02',
        renderData: CardRenderer.builder((b) => {
          b.production((pb) => pb.troops(2).br.minus().megacredits(1));
        }),
      },
    });
  }
}
