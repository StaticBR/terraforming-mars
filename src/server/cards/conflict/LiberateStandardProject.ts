import {CardName} from '@/common/cards/CardName';
import {IPlayer} from '@/server/IPlayer';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {StandardProjectCard} from '@/server/cards/StandardProjectCard';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';
import {SelectSpace} from '@/server/inputs/SelectSpace';

export class LiberateStandardProject extends StandardProjectCard {
  constructor() {
    super({
      name: CardName.LIBERATE_STANDARD_PROJECT,
      cost: 12,
      metadata: {
        cardNumber: '',
        renderData: CardRenderer.builder((b) =>
          b.standardProject('Spend 12 M€ to liberate one of your occupied cities.', (eb) => {
            eb.megacredits(12).startAction.text('Liberate');
          }),
        ),
      },
    });
  }

  private getOccupiedCities(player: IPlayer) {
    return player.game.board.getCitiesOnMars(player).filter((space) => space.occupier !== undefined);
  }

  protected override bespokeCanAct(player: IPlayer): boolean {
    return this.getOccupiedCities(player).length > 0;
  }

  actionEssence(player: IPlayer): void {
    const cities = this.getOccupiedCities(player);
    if (cities.length === 1) {
      ConflictExpansion.liberate(cities[0]);
      return;
    }
    player.defer(new SelectSpace('Select occupied city to liberate', cities).andThen((space) => {
      ConflictExpansion.liberate(space);
      return undefined;
    }));
  }
}
