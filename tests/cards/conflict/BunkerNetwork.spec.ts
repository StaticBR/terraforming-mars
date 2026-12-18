import {expect} from 'chai';
import {BunkerNetwork} from '@/server/cards/conflict/BunkerNetwork';
import {addCity} from '../../TestingUtils';
import {testGame} from '../../TestGame';

describe('BunkerNetwork', () => {
  it('Requires a city', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new BunkerNetwork();
    expect(card.canPlay(player)).is.false;

    addCity(player);

    expect(card.canPlay(player)).is.true;
  });

  it('Should play', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new BunkerNetwork();

    card.play(player);

    expect(player.conflictData.defense).eq(2);
  });
});
