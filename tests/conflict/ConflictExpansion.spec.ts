import {expect} from 'chai';
import {ConflictExpansion} from '@/server/conflict/ConflictExpansion';
import {calculateVictoryPoints} from '@/server/game/calculateVictoryPoints';
import {IGame} from '@/server/IGame';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {forceGenerationEnd, formatMessage} from '../TestingUtils';

describe('ConflictExpansion', () => {
  let game: IGame;
  let player: TestPlayer;
  let player2: TestPlayer;

  beforeEach(() => {
    [game, player, player2] = testGame(2, {expansions: {conflict: true}});
  });

  for (const run of [
    {method: 'addTroops', field: 'troops', amount: 12, expected: {value: 15, log: 'blue gained 12:r:troop:'}},
    {method: 'addTroops', field: 'troops', amount: -5, expected: {value: 0, log: 'blue lost 3:r:troop:'}},
    {method: 'addTroopProduction', field: 'troopProduction', amount: 1, expected: {value: 4, log: 'blue gained 1:r:troop: production'}},
    {method: 'addTroopProduction', field: 'troopProduction', amount: -5, expected: {value: 0, log: 'blue lost 3:r:troop: production'}},
    {method: 'addDefense', field: 'defense', amount: 12, expected: {value: 10, log: 'blue gained 7:r:defense:'}},
    {method: 'addDefense', field: 'defense', amount: -5, expected: {value: 0, log: 'blue lost 3:r:defense:'}},
    {method: 'addTemporaryDefense', field: 'temporaryDefense', amount: 12, expected: {value: 15, log: 'blue gained 12 temporary :r:defense:'}},
    {method: 'addHostility', field: 'hostility', amount: 1, expected: {value: 4, log: 'blue gained 1:r:hostility:'}},
  ] as const) {
    it(`${run.method} ${run.amount}`, () => {
      player.conflictData[run.field] = 3;

      ConflictExpansion[run.method](player, run.amount, {log: true});

      expect(player.conflictData[run.field]).eq(run.expected.value);
      expect(formatMessage(game.gameLog[game.gameLog.length - 1])).eq(run.expected.log);
    });
  }

  it('does not log when nothing changes', () => {
    player.conflictData.defense = 10;
    const logLength = game.gameLog.length;

    ConflictExpansion.addDefense(player, 1, {log: true});

    expect(game.gameLog).has.length(logLength);
  });

  it('gains troops in the production phase', () => {
    player.conflictData.troops = 1;
    player.conflictData.troopProduction = 2;

    player.finishProductionPhase();

    expect(player.conflictData.troops).eq(3);
    expect(player.conflictData.troopProduction).eq(2);
  });

  for (const run of [
    {hostility: 4, expected: {victoryPoints: -2, rows: 1}},
    {hostility: 3, expected: {victoryPoints: -1, rows: 1}},
    {hostility: 2, expected: {victoryPoints: -1, rows: 1}},
    {hostility: 1, expected: {victoryPoints: 0, rows: 0}},
    {hostility: 0, expected: {victoryPoints: 0, rows: 0}},
  ] as const) {
    it('scores Hostility ' + JSON.stringify(run), () => {
      player.conflictData.hostility = run.hostility;

      const breakdown = calculateVictoryPoints(player);

      expect(breakdown.victoryPoints).eq(run.expected.victoryPoints);
      expect(breakdown.detailsCards).has.length(run.expected.rows);
      expect(breakdown.negativeVP).eq(0);
    });
  }

  it('scores 2 VP per occupied city for the occupier only', () => {
    const space = game.board.getAvailableSpacesOnLand(player2)[0];
    game.addCity(player2, space);
    const cityVP = calculateVictoryPoints(player2).victoryPoints;
    space.occupier = player;

    expect(calculateVictoryPoints(player).victoryPoints).eq(2);
    expect(calculateVictoryPoints(player2).victoryPoints).eq(cityVP);
    expect(calculateVictoryPoints(player).detailsCards).deep.eq([{cardName: 'Occupied cities', victoryPoint: 2}]);
  });

  for (const run of [
    {attacker: 1, target: 2, expected: 1},
    {attacker: 1, target: 1, expected: 2},
    {attacker: 2, target: 1, expected: 3},
  ] as const) {
    it('addAggressionHostility ' + JSON.stringify(run), () => {
      player.conflictData.hostility = run.attacker;
      player2.conflictData.hostility = run.target;

      ConflictExpansion.addAggressionHostility(player, player2);

      expect(player.conflictData.hostility).eq(run.expected);
    });
  }

  it('removing the tile removes the marker', () => {
    const space = game.board.getAvailableSpacesOnLand(player)[0];
    game.addCity(player, space);
    space.occupier = player2;

    game.removeTile(space.id);

    expect(space.occupier).is.undefined;
  });

  it('resets generational state at the end of the generation', () => {
    player.conflictData = {
      troops: 1,
      troopProduction: 2,
      defense: 3,
      temporaryDefense: 4,
      hostility: 5,
      raided: true,
      nextRaidAttack: 6,
      blockades: 7,
    };

    forceGenerationEnd(game);

    expect(player.conflictData).deep.eq({
      troops: 3,
      troopProduction: 2,
      defense: 3,
      temporaryDefense: 0,
      hostility: 5,
      raided: false,
      nextRaidAttack: 6,
      blockades: 0,
    });
  });
});
