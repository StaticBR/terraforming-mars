import {expect} from 'chai';
import {OrbitalDefenseGrid} from '@/server/cards/conflict/OrbitalDefenseGrid';
import {testGame} from '../../TestGame';

describe('OrbitalDefenseGrid', () => {
  it('Should play', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new OrbitalDefenseGrid();

    card.play(player);

    expect(player.conflictData.defense).eq(3);
    expect(card.getVictoryPoints(player)).eq(1);
  });
});
