import {IProjectCard} from '@/server/cards/IProjectCard';
import {IPlayer} from '@/server/IPlayer';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {COMMANDEER_LOOT} from '@/common/conflict/constants';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';

const OPTIONS = {types: ['plunder'], attackBonus: 1, minTroops: 0, loot: COMMANDEER_LOOT} as const;

export class CommandeerShipment extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.EVENT,
      name: CardName.COMMANDEER_SHIPMENT,
      tags: [Tag.MILITARY],
      cost: 5,

      metadata: {
        description: 'Plunder an opponent with +1 Attack, stealing up to 4 titanium instead of the usual loot. You don\'t need to commit troops.',
        cardNumber: 'RPC08',
        renderData: CardRenderer.builder((b) => {
          b.raid().text('+1 attack').br;
          b.text('steal').titanium(4);
        }),
      },
    });
  }

  public override bespokeCanPlay(player: IPlayer): boolean {
    return RaidDeferred.getRaids(player, OPTIONS).length > 0;
  }

  public override bespokePlay(player: IPlayer) {
    return RaidDeferred.selectRaid(player, {...OPTIONS, source: this});
  }
}
