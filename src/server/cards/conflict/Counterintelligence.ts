import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {Size} from '@/common/cards/render/Size';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class Counterintelligence extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.ACTIVE,
      name: CardName.COUNTERINTELLIGENCE,
      tags: [Tag.SCIENCE],
      cost: 7,
      victoryPoints: 1,

      metadata: {
        cardNumber: 'RPC22',
        // The effect is implemented in `EspionageRaid.canAffect`.
        renderData: CardRenderer.builder((b) => {
          b.effect('Opponents can\'t take cards from your hand with raids.', (eb) => {
            eb.raid().text('Espionage', {size: Size.SMALL}).startEffect.text('Immune', {size: Size.SMALL});
          });
        }),
      },
    });
  }
}
