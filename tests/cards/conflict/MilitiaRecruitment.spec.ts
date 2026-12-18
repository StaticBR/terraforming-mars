import {expect} from 'chai';
import {MilitiaRecruitment} from '@/server/cards/conflict/MilitiaRecruitment';
import {testGame} from '../../TestGame';

describe('MilitiaRecruitment', () => {
  it('Costs 6 M€', () => {
    expect(new MilitiaRecruitment().cost).eq(6);
  });

  it('Should play', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new MilitiaRecruitment();

    card.play(player);

    expect(player.conflictData.troopProduction).eq(1);
  });
});
