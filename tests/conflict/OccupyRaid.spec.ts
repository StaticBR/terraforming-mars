import {expect} from 'chai';
import {CardName} from '@/common/cards/CardName';
import {SpaceName} from '@/common/boards/SpaceName';
import {TileType} from '@/common/TileType';
import {cast, toID} from '@/common/utils/utils';
import {Space} from '@/server/boards/Space';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {newCard} from '@/server/createCard';
import {IGame} from '@/server/IGame';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectSpace} from '@/server/inputs/SelectSpace';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {addCity, formatMessage, runAllActions} from '../TestingUtils';

describe('OccupyRaid', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;
  let city: Space;

  beforeEach(() => {
    [game, player, player2] = testGame(2, {expansions: {conflict: true}});
    city = addCity(player2);
    player.conflictData.troops = 3;
    player.production.override({megacredits: 0});
    player2.production.override({megacredits: 0});
  });

  function selectRaid() {
    return RaidDeferred.selectRaid(player, {types: ['occupy']});
  }

  function selectCity(): SelectSpace {
    selectRaid()?.options[0].cb();
    runAllActions(game);
    return cast(player.popWaitingFor(), SelectSpace);
  }

  /** Puts a tile of the target next to `space`, for +1 Defense. */
  function addAdjacentTile(space: Space) {
    const adjacent = game.board.getAdjacentSpaces(space)[0];
    adjacent.tile = {tileType: TileType.GREENERY};
    adjacent.player = player2;
  }

  it('occupies the city', () => {
    const selectAmount = cast(selectCity().cb(city), SelectAmount);
    expect(selectAmount.min).eq(3);
    selectAmount.cb(3);
    runAllActions(game);

    expect(city.occupier).eq(player);
    expect(city.player).eq(player2);
    expect(player.production.megacredits).eq(1);
    expect(player2.production.megacredits).eq(-1);
    expect(player2.removingPlayers).deep.eq([player.id]);
    expect(player.conflictData).deep.include({troops: 0, hostility: 1});
    expect(player2.conflictData.raided).is.true;
  });

  it('counts the adjacency bonus', () => {
    addAdjacentTile(city);
    expect(selectRaid()).is.undefined;

    player.conflictData.troops = 4;
    expect(formatMessage(selectRaid()?.options[0].title ?? '')).contains('Defense 1');
    const selectAmount = cast(selectCity().cb(city), SelectAmount);
    expect(selectAmount.min).eq(4);
    selectAmount.cb(4);
    runAllActions(game);

    expect(city.occupier).eq(player);
  });

  it('lists only the cities that can be won', () => {
    const city2 = addCity(player2, game.board.getAvailableSpacesForCity(player2).at(-1)?.id);
    addAdjacentTile(city2);

    expect(formatMessage(selectRaid()?.options[0].title ?? '')).contains('Defense 0');
    expect(selectCity().spaces.map(toID)).deep.eq([city.id]);

    player.conflictData.troops = 4;
    expect(selectCity().spaces.map(toID)).to.have.members([city.id, city2.id]);
  });

  it('excludes occupied cities, cities off Mars and cities of others', () => {
    addCity(player2, SpaceName.GANYMEDE_COLONY);
    addCity(player);
    expect(selectCity().spaces.map(toID)).deep.eq([city.id]);

    city.occupier = player;
    expect(selectRaid()).is.undefined;
  });

  it('needs M€ production above the minimum', () => {
    player2.production.override({megacredits: -4});
    expect(selectRaid()).is.not.undefined;

    player2.production.override({megacredits: -5});
    expect(selectRaid()).is.undefined;
  });

  it('is prevented by Private Security', () => {
    player2.playedCards.push(newCard(CardName.PRIVATE_SECURITY));

    expect(selectRaid()).is.undefined;
  });
});
