import {expect} from 'chai';
import {FortifyStandardProject} from '@/server/cards/conflict/FortifyStandardProject';
import {CardName} from '@/common/cards/CardName';
import {Payment} from '@/common/inputs/Payment';
import {testGame} from '../../TestGame';

describe('FortifyStandardProject', () => {
  it('costs 10 M€', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new FortifyStandardProject();

    player.megaCredits = 9;
    expect(card.canAct(player)).is.false;
    player.megaCredits = 10;
    expect(card.canAct(player)).is.true;
  });

  it('adds 1 Defense', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new FortifyStandardProject();
    player.megaCredits = 10;

    card.payAndExecute(player, Payment.of({megacredits: 10}));

    expect(player.conflictData.defense).eq(1);
    expect(player.megaCredits).eq(0);
  });

  it('is unavailable at Defense 10', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new FortifyStandardProject();
    player.megaCredits = 10;

    player.conflictData.defense = 9;
    expect(card.canAct(player)).is.true;
    player.conflictData.defense = 10;
    expect(card.canAct(player)).is.false;
  });

  it('is only in games with the expansion', () => {
    const [withConflict] = testGame(1, {expansions: {conflict: true}});
    const [without] = testGame(1);

    expect(withConflict.standardProjects.map((card) => card.name)).includes(CardName.FORTIFY_STANDARD_PROJECT);
    expect(without.standardProjects.map((card) => card.name)).does.not.include(CardName.FORTIFY_STANDARD_PROJECT);
  });
});
