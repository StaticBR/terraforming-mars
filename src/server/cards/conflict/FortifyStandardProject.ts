import {CardName} from '@/common/cards/CardName';
import {MAX_DEFENSE} from '@/common/conflict/constants';
import {IPlayer} from '@/server/IPlayer';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {StandardProjectCard} from '@/server/cards/StandardProjectCard';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';

export class FortifyStandardProject extends StandardProjectCard {
  constructor() {
    super({
      name: CardName.FORTIFY_STANDARD_PROJECT,
      cost: 10,
      metadata: {
        cardNumber: '',
        renderData: CardRenderer.builder((b) =>
          b.standardProject('Spend 10 M€ to increase your Defense 1 step.', (eb) => {
            eb.megacredits(10).startAction.defense(1);
          }),
        ),
      },
    });
  }

  protected override bespokeCanAct(player: IPlayer): boolean {
    return player.conflictData.defense < MAX_DEFENSE;
  }

  actionEssence(player: IPlayer): void {
    ConflictExpansion.addDefense(player, 1, {log: true});
  }
}
