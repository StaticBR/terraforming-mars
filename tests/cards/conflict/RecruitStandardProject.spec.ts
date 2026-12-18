import {expect} from 'chai';
import {RecruitStandardProject} from '@/server/cards/conflict/RecruitStandardProject';
import {CardName} from '@/common/cards/CardName';
import {Payment} from '@/common/inputs/Payment';
import {testGame} from '../../TestGame';

describe('RecruitStandardProject', () => {
  it('costs 8 M€', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new RecruitStandardProject();

    player.megaCredits = 7;
    expect(card.canAct(player)).is.false;
    player.megaCredits = 8;
    expect(card.canAct(player)).is.true;
  });

  it('adds 1 troop production', () => {
    const [/* game */, player] = testGame(1, {expansions: {conflict: true}});
    const card = new RecruitStandardProject();
    player.megaCredits = 8;

    card.payAndExecute(player, Payment.of({megacredits: 8}));

    expect(player.conflictData.troopProduction).eq(1);
    expect(player.megaCredits).eq(0);
  });

  it('is only in games with the expansion', () => {
    const [withConflict] = testGame(1, {expansions: {conflict: true}});
    const [without] = testGame(1);

    expect(withConflict.standardProjects.map((card) => card.name)).includes(CardName.RECRUIT_STANDARD_PROJECT);
    expect(without.standardProjects.map((card) => card.name)).does.not.include(CardName.RECRUIT_STANDARD_PROJECT);
  });
});
