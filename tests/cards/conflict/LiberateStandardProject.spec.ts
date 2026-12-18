import {expect} from 'chai';
import {LiberateStandardProject} from '@/server/cards/conflict/LiberateStandardProject';
import {CardName} from '@/common/cards/CardName';
import {Payment} from '@/common/inputs/Payment';
import {cast, toID} from '@/common/utils/utils';
import {SelectSpace} from '@/server/inputs/SelectSpace';
import {testGame} from '../../TestGame';
import {addCity, runAllActions} from '../../TestingUtils';

describe('LiberateStandardProject', () => {
  it('needs an occupied city and 12 M€', () => {
    const [/* game */, player, player2] = testGame(2, {expansions: {conflict: true}});
    const card = new LiberateStandardProject();
    player.megaCredits = 12;

    expect(card.canAct(player)).is.false;
    const city = addCity(player);
    expect(card.canAct(player)).is.false;
    city.occupier = player2;
    expect(card.canAct(player)).is.true;
    player.megaCredits = 11;
    expect(card.canAct(player)).is.false;
  });

  it('liberates the only occupied city', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    const card = new LiberateStandardProject();
    const city = addCity(player);
    city.occupier = player2;
    player.megaCredits = 12;
    player.production.override({megacredits: 0});
    player2.production.override({megacredits: 0});

    card.payAndExecute(player, Payment.of({megacredits: 12}));
    runAllActions(game);

    expect(city.occupier).is.undefined;
    expect(player.megaCredits).eq(0);
    expect(player.production.megacredits).eq(1);
    expect(player2.production.megacredits).eq(-1);
    expect(player.conflictData.hostility).eq(0);
    expect(player2.conflictData.raided).is.false;
  });

  it('asks which city when several are occupied', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    const card = new LiberateStandardProject();
    const city = addCity(player);
    const city2 = addCity(player, game.board.getAvailableSpacesForCity(player).at(-1)?.id);
    city.occupier = player2;
    city2.occupier = player2;
    player.megaCredits = 12;

    card.payAndExecute(player, Payment.of({megacredits: 12}));
    runAllActions(game);
    const selectSpace = cast(player.popWaitingFor(), SelectSpace);
    expect(selectSpace.spaces.map(toID)).to.have.members([city.id, city2.id]);
    selectSpace.cb(city2);

    expect(city.occupier).eq(player2);
    expect(city2.occupier).is.undefined;
  });

  it('is only in games with the expansion', () => {
    const [withConflict] = testGame(1, {expansions: {conflict: true}});
    const [without] = testGame(1);

    expect(withConflict.standardProjects.map((card) => card.name)).includes(CardName.LIBERATE_STANDARD_PROJECT);
    expect(without.standardProjects.map((card) => card.name)).does.not.include(CardName.LIBERATE_STANDARD_PROJECT);
  });
});
