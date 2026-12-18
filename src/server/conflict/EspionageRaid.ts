import {inplaceRemove} from '@/common/utils/utils';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectCard} from '@/server/inputs/SelectCard';
import {SelectOption} from '@/server/inputs/SelectOption';
import {message} from '@/server/logs/MessageBuilder';
import {PlayerInput} from '@/server/PlayerInput';
import {ForeignActions} from './ForeignActions';
import {IRaidHandler} from './IRaidHandler';
import {RaidRequest} from './Raid';

/** A raid that uses a blue card action of the target, or takes a random card from the target's hand. */
export class EspionageRaid implements IRaidHandler {
  public readonly label = 'Espionage';

  public canAffect(request: RaidRequest): boolean {
    return this.canTakeCard(request) || this.getActionCards(request).length > 0;
  }

  public applyEffect(request: RaidRequest): PlayerInput | undefined {
    const {attacker, target} = request;
    const options: Array<SelectOption> = [];
    const actionCards = this.getActionCards(request);
    if (actionCards.length > 0) {
      options.push(new SelectOption(message('Use an action of ${0}', (b) => b.player(target)), 'Use action')
        .andThen(() => new SelectCard(
          message('Select action of ${0} to use', (b) => b.player(target)),
          'Use action',
          actionCards,
          {showOwner: true})
          .andThen(([card]) => {
            ForeignActions.use(attacker, card);
            return undefined;
          })));
    }
    if (this.canTakeCard(request)) {
      options.push(new SelectOption(
        message('Take a random card from the hand of ${0}', (b) => b.player(target)),
        'Take card')
        .andThen(() => {
          this.takeCard(request);
          return undefined;
        }));
    }
    return new OrOptions(...options)
      .setTitle(message('Select espionage against ${0}', (b) => b.player(target)))
      .reduce();
  }

  /** The actions the attacker could use once `source` is paid for and has left their hand. */
  private getActionCards({attacker, target, source, unpaidCost = 0}: RaidRequest) {
    const {cardsInHand, stock} = attacker;
    const {megacredits, steel} = stock;
    const missing = Math.max(unpaidCost - megacredits, 0);
    attacker.cardsInHand = cardsInHand.filter((card) => card !== source);
    stock.megacredits = Math.max(megacredits - unpaidCost, 0);
    stock.steel = Math.max(steel - Math.ceil(missing / attacker.getSteelValue()), 0);
    try {
      return ForeignActions.getCards(attacker, target);
    } finally {
      attacker.cardsInHand = cardsInHand;
      stock.megacredits = megacredits;
      stock.steel = steel;
    }
  }

  private canTakeCard({target}: RaidRequest): boolean {
    return target.cardsInHand.length > 0;
  }

  private takeCard({attacker, target}: RaidRequest): void {
    const game = attacker.game;
    const card = target.cardsInHand[game.rng.nextInt(target.cardsInHand.length)];
    inplaceRemove(target.cardsInHand, card);
    attacker.cardsInHand.push(card);
    game.log('${0} took a card from the hand of ${1}', (b) => b.player(attacker).player(target));
    for (const player of [attacker, target]) {
      game.log('${0} took ${1} from the hand of ${2}', (b) => b.player(attacker).card(card).player(target), {reservedFor: player});
    }
  }
}
