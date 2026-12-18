import {CorporationCard} from '@/server/cards/corporation/CorporationCard';
import {ICorporationCard} from '@/server/cards/corporation/ICorporationCard';
import {Tag} from '@/common/cards/Tag';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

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
            ce.effect('Your raids have +1 Attack.', (eb) => {
              eb.raid().startEffect.text('+1 attack');
            });
          });
        }),
      },
    });
  }

  public getRaidAttackBonus(): number {
    return 1;
  }
}
