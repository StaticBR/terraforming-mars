import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class OrbitalDefenseGrid extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.AUTOMATED,
      name: CardName.ORBITAL_DEFENSE_GRID,
      tags: [Tag.SPACE, Tag.MILITARY],
      cost: 18,
      victoryPoints: 1,

      behavior: {
        conflict: {defense: 3},
      },

      metadata: {
        description: 'Increase your Defense 3 steps.',
        cardNumber: 'RPC05',
        renderData: CardRenderer.builder((b) => {
          b.defense(3);
        }),
      },
    });
  }
}
