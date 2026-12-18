import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {Size} from '@/common/cards/render/Size';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class PrivateerFleet extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.ACTIVE,
      name: CardName.PRIVATEER_FLEET,
      tags: [Tag.SPACE, Tag.MILITARY],
      cost: 16,

      behavior: {
        colonies: {addTradeFleet: 1},
      },

      metadata: {
        cardNumber: 'RPC16',
        // The effect is implemented in `Colony.handleTrade`.
        renderData: CardRenderer.builder((b) => {
          b.effect('When you trade, you may blockade an opponent there without a raid: get their colony bonuses from that tile until the end of the next generation. If you do, gain 1 Hostility.', (eb) => {
            eb.trade().startEffect.text('Blockade', {size: Size.SMALL}).hostility(1);
          }).br;
          b.tradeFleet();
        }),
        description: 'Gain 1 trade fleet.',
      },
    });
  }
}
