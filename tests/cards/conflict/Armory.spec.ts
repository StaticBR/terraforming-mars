import {expect} from 'chai';
import {Armory} from '@/server/cards/conflict/Armory';
import {testGame} from '../../TestGame';

describe('Armory', () => {
  it('Should play', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new Armory();

    card.play(player);

    expect(player.conflictData.troopProduction).eq(1);
    expect(player.production.steel).eq(1);
  });
});
