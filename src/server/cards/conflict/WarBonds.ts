import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {IPlayer} from '@/server/IPlayer';
import {Resource} from '@/common/Resource';
import {CardRenderer} from '@/server/cards/render/CardRenderer';

export class WarBonds extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.EVENT,
      name: CardName.WAR_BONDS,
      tags: [Tag.MILITARY],
      cost: 4,

      metadata: {
        description: 'Gain 2 M€ for each Military tag you have, not counting this card.',
        cardNumber: 'RPC11',
        renderData: CardRenderer.builder((b) => {
          b.megacredits(2).slash().tag(Tag.MILITARY);
        }),
      },
    });
  }

  public override bespokePlay(player: IPlayer) {
    player.stock.add(Resource.MEGACREDITS, 2 * player.tags.count(Tag.MILITARY), {log: true, from: {card: this}});
    return undefined;
  }
}
