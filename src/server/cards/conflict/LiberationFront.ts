import {IProjectCard} from '@/server/cards/IProjectCard';
import {IPlayer} from '@/server/IPlayer';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';

export class LiberationFront extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.EVENT,
      name: CardName.LIBERATION_FRONT,
      tags: [Tag.MILITARY],
      cost: 7,

      behavior: {
        conflict: {troops: 2},
      },

      metadata: {
        description: 'Remove an occupation marker from one of your cities and gain 2 troops.',
        cardNumber: 'RPC10',
        renderData: CardRenderer.builder((b) => {
          b.text('Liberate').br;
          b.troops(2);
        }),
      },
    });
  }

  public override bespokeCanPlay(player: IPlayer): boolean {
    return ConflictExpansion.getOccupiedCities(player).length > 0;
  }

  public override bespokePlay(player: IPlayer) {
    ConflictExpansion.selectCityToLiberate(player);
    return undefined;
  }
}
