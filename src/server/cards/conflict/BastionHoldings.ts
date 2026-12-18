import {CorporationCard} from '@/server/cards/corporation/CorporationCard';
import {ICorporationCard} from '@/server/cards/corporation/ICorporationCard';
import {Tag} from '@/common/cards/Tag';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {IPlayer} from '@/server/IPlayer';
import {Resource} from '@/common/Resource';

export class BastionHoldings extends CorporationCard implements ICorporationCard {
  constructor() {
    super({
      name: CardName.BASTION_HOLDINGS,
      tags: [Tag.BUILDING],
      startingMegaCredits: 45,

      behavior: {
        production: {steel: 1},
        conflict: {defense: 3},
      },

      metadata: {
        cardNumber: 'RPC19',
        description: 'You start with Defense 3, 1 steel production and 45 M€.',
        renderData: CardRenderer.builder((b) => {
          b.br.br;
          b.production((pb) => pb.steel(1)).nbsp.defense(3).nbsp.megacredits(45);
          b.corpBox('effect', (ce) => {
            ce.effect('After each raid against you, successful or not, gain 3 M€.', (eb) => {
              eb.raid().startEffect.megacredits(3);
            });
          });
        }),
      },
    });
  }

  public onRaided(player: IPlayer): void {
    player.stock.add(Resource.MEGACREDITS, 3, {log: true});
  }
}
