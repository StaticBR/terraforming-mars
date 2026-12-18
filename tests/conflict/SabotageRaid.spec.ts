import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {Resource} from '@/common/Resource';
import {cast} from '@/common/utils/utils';
import {SabotageRaid} from '@/server/conflict/SabotageRaid';
import {OrOptions} from '@/server/inputs/OrOptions';
import {newCard} from '@/server/createCard';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {formatMessage} from '../TestingUtils';

describe('SabotageRaid', () => {
  let player: TestPlayer;
  let player2: TestPlayer;
  let raid: SabotageRaid;

  function request() {
    return {attacker: player, target: player2, type: 'sabotage'} as const;
  }

  beforeEach(() => {
    [, player, player2] = testGame(2, {expansions: {conflict: true}});
    raid = new SabotageRaid();
  });

  it('is not offered without production to lose', () => {
    expect(raid.canAffect(request())).is.false;
  });

  it('is not offered for M€ production alone', () => {
    player2.production.add(Resource.MEGACREDITS, 5);

    expect(raid.canAffect(request())).is.false;
  });

  it('is offered when a type can drop', () => {
    player2.production.add(Resource.STEEL, 1);

    expect(raid.canAffect(request())).is.true;
  });

  it('offers only the types that can drop', () => {
    player2.production.add(Resource.STEEL, 1);
    player2.production.add(Resource.HEAT, 1);

    const select = cast(raid.applyEffect(request()), OrOptions);
    expect(select.options.map((option) => formatMessage(option.title))).deep.eq([
      'Reduce steel production of red, gain 2 steel',
      'Reduce heat production of red, gain 2 heat',
    ]);
  });

  it('reduces the chosen production by one', () => {
    player2.production.add(Resource.STEEL, 1);
    player2.production.add(Resource.HEAT, 2);

    const select = cast(raid.applyEffect(request()), OrOptions);
    select.options[1].cb();

    expect(player2.production.heat).eq(1);
    expect(player2.production.steel).eq(1);
    expect(player.production.heat).eq(0);
  });

  it('gives the attacker the resource although the target has none', () => {
    player2.production.add(Resource.HEAT, 1);

    raid.applyEffect(request());

    expect(player2.stock.heat).eq(0);
    expect(player.stock.heat).eq(2);
  });

  it('reduces a single option without asking', () => {
    player2.production.add(Resource.PLANTS, 1);

    expect(raid.applyEffect(request())).is.undefined;
    expect(player2.production.plants).eq(0);
  });

  for (const run of [
    {cardName: CardName.PRIVATE_SECURITY, resource: Resource.HEAT, expected: false},
    {cardName: CardName.LUNAR_SECURITY_STATIONS, resource: Resource.STEEL, expected: false},
    {cardName: CardName.LUNAR_SECURITY_STATIONS, resource: Resource.HEAT, expected: true},
  ] as const) {
    it('protection ' + JSON.stringify(run), () => {
      player2.playedCards.push(newCard(run.cardName));
      player2.production.add(run.resource, 1);

      expect(raid.canAffect(request())).eq(run.expected);
    });
  }
});
