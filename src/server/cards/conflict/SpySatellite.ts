import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {ActionCard} from '@/server/cards/ActionCard';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {Size} from '@/common/cards/render/Size';
import {SPY_SATELLITE_ATTACK} from '@/common/conflict/constants';
import {RaidType} from '@/common/conflict/RaidType';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {uppercase} from '@/server/cards/Options';
import {IPlayer} from '@/server/IPlayer';

export class SpySatellite extends ActionCard implements IProjectCard {
  constructor() {
    super({
      type: CardType.ACTIVE,
      name: CardName.SPY_SATELLITE,
      tags: [Tag.SPACE],
      cost: 13,

      action: {
        drawCard: {count: 1, pay: true},
      },

      metadata: {
        cardNumber: 'RPC14',
        renderData: CardRenderer.builder((b) => {
          b.action(undefined, (eb) => eb.empty().startAction.empty()).text('Action: Look at the top card and either buy it or discard it', {size: Size.SMALL, uppercase}).br;
          b.effect('Your Espionage raids have +2 Attack.', (eb) => {
            eb.raid().text('Espionage', {size: Size.SMALL}).startEffect.text('+2 attack', {size: Size.SMALL});
          });
        }),
      },
    });
  }

  public getRaidAttackBonus(_player: IPlayer, type: RaidType): number {
    return type === 'espionage' ? SPY_SATELLITE_ATTACK : 0;
  }
}
