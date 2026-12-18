import {IProjectCard} from '@/server/cards/IProjectCard';
import {Tag} from '@/common/cards/Tag';
import {Card} from '@/server/cards/Card';
import {CardType} from '@/common/cards/CardType';
import {CardName} from '@/common/cards/CardName';
import {CardRenderer} from '@/server/cards/render/CardRenderer';
import {IActionCard, ICard, IHasCheckLoops} from '@/server/cards/ICard';
import {IPlayer} from '@/server/IPlayer';
import {SelectCard} from '@/server/inputs/SelectCard';
import {ForeignActions} from '@/server/conflict/ForeignActions';
import {Resource} from '@/common/Resource';
import {all} from '@/server/cards/Options';

export class SpySatellite extends Card implements IProjectCard, IActionCard, IHasCheckLoops {
  constructor() {
    super({
      type: CardType.ACTIVE,
      name: CardName.SPY_SATELLITE,
      tags: [Tag.SPACE],
      cost: 13,

      metadata: {
        cardNumber: 'RPC14',
        renderData: CardRenderer.builder((b) => {
          b.action('Use an opponent\'s blue card action. That opponent gains 2 M€.', (ab) => {
            ab.empty().startAction.text('opponent').asterix().nbsp.megacredits(2, {all});
          });
        }),
      },
    });
  }

  /** Counts nested calls to `canAct`, for cards that replay actions. */
  private checkLoops = 0;

  public getCheckLoops(): number {
    return this.checkLoops;
  }

  private getActionCards(player: IPlayer): Array<ICard & IActionCard> {
    this.checkLoops++;
    try {
      return player.opponents.flatMap((opponent) => ForeignActions.getCards(player, opponent));
    } finally {
      this.checkLoops--;
    }
  }

  public canAct(player: IPlayer): boolean {
    return this.getActionCards(player).length > 0;
  }

  public action(player: IPlayer) {
    return new SelectCard(
      'Select action of an opponent to use',
      'Use action',
      this.getActionCards(player),
      {showOwner: true})
      .andThen(([card]) => {
        const owner = player.opponents.find((opponent) => opponent.playedCards.has(card.name));
        ForeignActions.use(player, card);
        owner?.stock.add(Resource.MEGACREDITS, 2, {log: true});
        return undefined;
      });
  }
}
