import {CardName} from '@/common/cards/CardName';
import {IPlayer} from '@/server/IPlayer';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {StandardProjectCard} from '@/server/cards/StandardProjectCard';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';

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

  protected override bespokeCanAct(player: IPlayer): boolean {
    return ConflictExpansion.getOccupiedCities(player).length > 0;
  }

  actionEssence(player: IPlayer): void {
    ConflictExpansion.selectCityToLiberate(player);
  }
}
