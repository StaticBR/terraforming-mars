import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {IPlayer} from '@/server/IPlayer';
import {ICard} from '@/server/cards/ICard';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';

export class MilitaryAcademy extends Card implements IProjectCard {
  constructor() {
    super({
      type: CardType.ACTIVE,
      name: CardName.MILITARY_ACADEMY,
      tags: [Tag.SCIENCE, Tag.MILITARY],
      cost: 9,

      metadata: {
        cardNumber: 'RPC13',
        renderData: CardRenderer.builder((b) => {
          b.effect('When you play a Military tag, including this, gain 1 troop.', (eb) => {
            eb.tag(Tag.MILITARY).startEffect.troops(1);
          });
        }),
      },
    });
  }

  public onCardPlayed(player: IPlayer, card: ICard): void {
    const count = player.tags.cardTagCount(card, Tag.MILITARY);
    if (count > 0) {
      ConflictExpansion.addTroops(player, count, {log: true});
    }
  }
}
