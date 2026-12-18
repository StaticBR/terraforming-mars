import {expect} from 'chai';
import {EmergencyMobilization} from '@/server/cards/conflict/EmergencyMobilization';
import {testGame} from '../../TestGame';

describe('EmergencyMobilization', () => {
  it('Should play', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new EmergencyMobilization();

    card.play(player);

    expect(player.conflictData.temporaryDefense).eq(3);
    expect(player.conflictData.troops).eq(2);
    expect(player.conflictData.defense).eq(0);
  });
});
