import {CardName} from '@/common/cards/CardName';
import {IPlayer} from '@/server/IPlayer';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {StandardProjectCard} from '@/server/cards/StandardProjectCard';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';

export class RecruitStandardProject extends StandardProjectCard {
  constructor() {
    super({
      name: CardName.RECRUIT_STANDARD_PROJECT,
      cost: 8,
      metadata: {
        cardNumber: '',
        renderData: CardRenderer.builder((b) =>
          b.standardProject('Spend 8 M€ to increase your troop production 1 step.', (eb) => {
            eb.megacredits(8).startAction.production((pb) => pb.troops(1));
          }),
        ),
      },
    });
  }

  actionEssence(player: IPlayer): void {
    ConflictExpansion.addTroopProduction(player, 1, {log: true});
  }
}
