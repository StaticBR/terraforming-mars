import {CorporationCard} from '@/server/cards/corporation/CorporationCard';
import {ICorporationCard} from '@/server/cards/corporation/ICorporationCard';
import {Tag} from '@/common/cards/Tag';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {Size} from '@/common/cards/render/Size';
import {uppercase} from '@/server/cards/Options';
import {IPlayer} from '@/server/IPlayer';

export class ValkyrieSecurity extends CorporationCard implements ICorporationCard {
  constructor() {
    super({
      name: CardName.VALKYRIE_SECURITY,
      tags: [Tag.MILITARY],
      startingMegaCredits: 42,

      behavior: {
        conflict: {troops: 2, troopProduction: 1},
      },

      metadata: {
        cardNumber: 'RPC18',
        description: 'You start with 2 troops, 1 troop production and 42 M€.',
        renderData: CardRenderer.builder((b) => {
          b.br.br;
          b.production((pb) => pb.troops(1)).nbsp.troops(2).nbsp.megacredits(42);
          b.corpBox('effect', (ce) => {
            ce.text('Effect: +1 Attack on your raids.', {size: Size.SMALL, uppercase});
          });
        }),
      },
    });
  }

  public getRaidAttackBonus(_player: IPlayer): number {
    return 1;
  }
}
