import {CorporationCard} from '@/server/cards/corporation/CorporationCard';
import {ICorporationCard} from '@/server/cards/corporation/ICorporationCard';
import {Tag} from '@/common/cards/Tag';
import {CardName} from '@/common/cards/CardName';
import {Size} from '@/common/cards/render/Size';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class CorsairLogistics extends CorporationCard implements ICorporationCard {
  constructor() {
    super({
      name: CardName.CORSAIR_LOGISTICS,
      tags: [Tag.SPACE],
      startingMegaCredits: 40,

      behavior: {
        colonies: {addTradeFleet: 1},
      },

      metadata: {
        cardNumber: 'RPC20',
        // The effect is implemented in `ConflictExpansion.blockade`.
        description: 'You start with 1 extra trade fleet and 40 M€.',
        renderData: CardRenderer.builder((b) => {
          b.br.br;
          b.tradeFleet().nbsp.megacredits(40);
          b.corpBox('effect', (ce) => {
            ce.effect('Your first blockade each generation gives no Hostility.', (eb) => {
              eb.text('1st').nbsp.text('Blockade', {size: Size.SMALL}).startEffect.text('0').hostility(1);
            });
          });
        }),
      },
    });
  }
}
