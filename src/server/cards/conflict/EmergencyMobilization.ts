import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class EmergencyMobilization extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.EVENT,
      name: CardName.EMERGENCY_MOBILIZATION,
      tags: [Tag.MILITARY],
      cost: 4,

      behavior: {
        conflict: {temporaryDefense: 3, troops: 2},
      },

      metadata: {
        description: 'Gain 3 temporary Defense for this generation and 2 troops.',
        cardNumber: 'RPC09',
        renderData: CardRenderer.builder((b) => {
          b.defense(3).text('temp.').br;
          b.troops(2);
        }),
      },
    });
  }
}
