import {expect} from 'chai';
import {Barracks} from '@/server/cards/conflict/Barracks';
import {testGame} from '../../TestGame';

describe('Barracks', () => {
  it('Can not act without steel', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new Barracks();

    expect(card.canAct(player)).is.false;
  });

  it('Should act', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new Barracks();
    player.steel = 2;

    expect(card.canAct(player)).is.true;
    card.action(player);

    expect(player.steel).eq(1);
    expect(player.conflictData.troops).eq(2);
  });
});
