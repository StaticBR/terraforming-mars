import {expect} from 'chai';
import {PlanetaryShieldGenerator} from '@/server/cards/conflict/PlanetaryShieldGenerator';
import {Resource} from '@/common/Resource';
import {setOxygenLevel} from '../../TestingUtils';
import {testGame} from '../../TestGame';

describe('PlanetaryShieldGenerator', () => {
  it('Requires 6% oxygen', () => {
    const [game, player] = testGame(1, {expansions: {conflict: true}});
    const card = new PlanetaryShieldGenerator();
    player.production.add(Resource.ENERGY, 1);
    expect(card.canPlay(player)).is.false;

    setOxygenLevel(game, 6);

    expect(card.canPlay(player)).is.true;
  });

  it('Should play', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new PlanetaryShieldGenerator();
    player.production.add(Resource.ENERGY, 2);

    card.play(player);

    expect(player.conflictData.defense).eq(4);
    expect(player.production.energy).eq(1);
  });
});
