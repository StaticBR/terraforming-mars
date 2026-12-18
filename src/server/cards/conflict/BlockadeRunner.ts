import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {Size} from '@/common/cards/render/Size';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {IPlayer} from '@/server/IPlayer';

export class BlockadeRunner extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.ACTIVE,
      name: CardName.BLOCKADE_RUNNER,
      tags: [Tag.SPACE],
      cost: 12,

      behavior: {
        colonies: {addTradeFleet: 1},
      },

      metadata: {
        cardNumber: 'RPC21',
        // The effect is implemented in `ConflictExpansion.isBlockadeTarget`.
        renderData: CardRenderer.builder((b) => {
          b.effect('Opponents can\'t blockade you.', (eb) => {
            eb.text('Blockade', {size: Size.SMALL}).startEffect.text('Immune', {size: Size.SMALL});
          }).br;
          b.tradeFleet();
        }),
        description: 'Gain 1 trade fleet. Remove all blockades against you.',
      },
    });
  }

  public override bespokePlay(player: IPlayer) {
    for (const colony of player.game.colonies) {
      colony.blockades = colony.blockades.filter((blockade) => blockade.target !== player.id);
    }
    return undefined;
  }
}
