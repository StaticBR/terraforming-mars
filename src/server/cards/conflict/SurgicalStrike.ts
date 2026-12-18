import {IProjectCard} from '@/server/cards/IProjectCard';
import {CanAffordOptions, IPlayer} from '@/server/IPlayer';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';

const OPTIONS = {attackBonus: 3, minTroops: 0};

export class SurgicalStrike extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.EVENT,
      name: CardName.SURGICAL_STRIKE,
      tags: [Tag.MILITARY],
      cost: 6,

      metadata: {
        description: 'Raid an opponent with +3 Attack. You don\'t need to commit troops.',
        cardNumber: 'RPC07',
        renderData: CardRenderer.builder((b) => {
          b.raid().text('+3 attack');
        }),
      },
    });
  }

  public override bespokeCanPlay(player: IPlayer, canAffordOptions: CanAffordOptions): boolean {
    return RaidDeferred.getRaids(player, {...OPTIONS, source: this, unpaidCost: canAffordOptions.cost}).length > 0;
  }

  public override bespokePlay(player: IPlayer) {
    return RaidDeferred.selectRaid(player, {...OPTIONS, source: this});
  }
}
