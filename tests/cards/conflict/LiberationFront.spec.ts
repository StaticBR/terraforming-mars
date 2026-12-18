import {expect} from 'chai';
import {cast, toID} from '@/common/utils/utils';
import {LiberationFront} from '@/server/cards/conflict/LiberationFront';
import {SelectSpace} from '@/server/inputs/SelectSpace';
import {testGame} from '../../TestGame';
import {addCity, runAllActions} from '../../TestingUtils';

describe('LiberationFront', () => {
  it('Cannot play without an occupied city', () => {
    const [/* game */, player, player2] = testGame(2, {expansions: {conflict: true}});
    const card = new LiberationFront();
    addCity(player);

    expect(card.canPlay(player)).is.false;
    addCity(player).occupier = player2;
    expect(card.canPlay(player)).is.true;
  });

  it('Liberates the only occupied city and gains 2 troops', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    const card = new LiberationFront();
    const city = addCity(player);
    city.occupier = player2;
    player.production.override({megacredits: 0});
    player2.production.override({megacredits: 0});

    card.play(player);
    runAllActions(game);

    expect(city.occupier).is.undefined;
    expect(player.conflictData.troops).eq(2);
    expect(player.production.megacredits).eq(1);
    expect(player2.production.megacredits).eq(-1);
  });

  it('Asks which occupied city to liberate', () => {
    const [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    const card = new LiberationFront();
    const city = addCity(player);
    const city2 = addCity(player, game.board.getAvailableSpacesForCity(player).at(-1)?.id);
    const unoccupied = addCity(player);
    city.occupier = player2;
    city2.occupier = player2;

    card.play(player);
    runAllActions(game);
    const selectSpace = cast(player.popWaitingFor(), SelectSpace);
    expect(selectSpace.spaces.map(toID)).to.have.members([city.id, city2.id]);
    expect(selectSpace.spaces).does.not.include(unoccupied);
    selectSpace.cb(city2);
    runAllActions(game);

    expect(city.occupier).eq(player2);
    expect(city2.occupier).is.undefined;
    expect(player.conflictData.troops).eq(2);
  });
});
