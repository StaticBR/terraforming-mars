import {expect} from 'chai';
import {MercenaryContract} from '@/server/cards/conflict/MercenaryContract';
import {testGame} from '../../TestGame';
import {Resource} from '@/common/Resource';

describe('MercenaryContract', () => {
  it('Should play', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new MercenaryContract();
    player.production.add(Resource.MEGACREDITS, 3);

    card.play(player);

    expect(player.conflictData.troopProduction).eq(2);
    expect(player.production.megacredits).eq(2);
  });
});
