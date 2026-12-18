import {IProjectCard} from '@/server/cards/IProjectCard';
import {IPlayer} from '@/server/IPlayer';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';
import {SelectSpace} from '@/server/inputs/SelectSpace';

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

  private getOccupiedCities(player: IPlayer) {
    return player.game.board.getCitiesOnMars(player).filter((space) => space.occupier !== undefined);
  }

  public override bespokeCanPlay(player: IPlayer): boolean {
    return this.getOccupiedCities(player).length > 0;
  }

  public override bespokePlay(player: IPlayer) {
    const cities = this.getOccupiedCities(player);
    if (cities.length === 1) {
      ConflictExpansion.liberate(cities[0]);
      return undefined;
    }
    player.defer(new SelectSpace('Select occupied city to liberate', cities).andThen((space) => {
      ConflictExpansion.liberate(space);
      return undefined;
    }));
    return undefined;
  }
}
