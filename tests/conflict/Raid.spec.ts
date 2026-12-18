import {expect} from 'chai';
import {RaidType} from '@/common/conflict/RaidType';
import {ConflictPlayerData} from '@/common/conflict/ConflictPlayerData';
import {Raid, RaidRequest} from '@/server/conflict/Raid';
import {ICard} from '@/server/cards/ICard';
import {TileType} from '@/common/TileType';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';
import {addCity, fakeCard} from '../TestingUtils';

type Run = {
  name: string;
  type?: RaidType;
  attacker?: Partial<ConflictPlayerData>;
  attackerCard?: Partial<ICard>;
  target?: Partial<ConflictPlayerData>;
  targetCard?: Partial<ICard>;
  request?: Partial<RaidRequest>;
  /** `troops` is the fewest troops needed. */
  expected: {troops: number, legal: boolean};
};

describe('Raid', () => {
  let player: TestPlayer;
  let player2: TestPlayer;

  beforeEach(() => {
    [/* game */, player, player2] = testGame(2, {expansions: {conflict: true}});
  });

  const RUNS: ReadonlyArray<Run> = [
    {name: 'tie', attacker: {troops: 3}, target: {defense: 3}, expected: {troops: 4, legal: false}},
    {name: 'exact margin', attacker: {troops: 4}, target: {defense: 3}, expected: {troops: 4, legal: true}},
    {name: 'plunder', type: 'plunder', expected: {troops: 1, legal: true}},
    {name: 'seize', type: 'seize', expected: {troops: 1, legal: true}},
    {name: 'sabotage', type: 'sabotage', expected: {troops: 2, legal: true}},
    {name: 'espionage', type: 'espionage', expected: {troops: 2, legal: true}},
    {name: 'blockade', type: 'blockade', expected: {troops: 2, legal: true}},
    {name: 'occupy', type: 'occupy', expected: {troops: 3, legal: true}},
    {name: 'liberate', type: 'liberate', expected: {troops: 1, legal: true}},
    {name: 'temporary defense', target: {defense: 3, temporaryDefense: 2}, expected: {troops: 6, legal: false}},
    {name: 'already raided', target: {raided: true}, expected: {troops: 1, legal: false}},
    {name: 'liberate from a raided player', type: 'liberate', target: {raided: true}, expected: {troops: 1, legal: true}},
    {name: 'no troops', attacker: {troops: 0}, expected: {troops: 1, legal: false}},
    {name: 'next raid attack', attacker: {nextRaidAttack: 2}, target: {defense: 3}, expected: {troops: 2, legal: true}},
    {name: 'attack bonus still needs a troop', attacker: {troops: 0}, request: {attackBonus: 3}, expected: {troops: 1, legal: false}},
    {name: 'attack bonus without troops', attacker: {troops: 0}, request: {attackBonus: 3, minTroops: 0}, expected: {troops: 0, legal: true}},
    {name: 'card attack bonus', attackerCard: {getRaidAttackBonus: () => 1}, target: {defense: 3}, expected: {troops: 3, legal: true}},
    {name: 'card defense bonus', targetCard: {getRaidDefenseBonus: (p) => p.conflictData.defense}, target: {defense: 3}, expected: {troops: 7, legal: false}},
    {name: 'card forbids raiding', attackerCard: {canRaid: () => false}, expected: {troops: 1, legal: false}},
    {name: 'target may not raid', targetCard: {canRaid: () => false}, expected: {troops: 1, legal: true}},
  ];
  for (const run of RUNS) {
    it(run.name, () => {
      Object.assign(player.conflictData, {troops: 4}, run.attacker);
      Object.assign(player2.conflictData, run.target);
      player.playedCards.push(fakeCard(run.attackerCard));
      player2.playedCards.push(fakeCard(run.targetCard));
      const request: RaidRequest = {attacker: player, target: player2, type: run.type ?? 'plunder', ...run.request};

      expect(Raid.getTroopsNeeded(request)).eq(run.expected.troops);
      expect(Raid.isLegal(request)).eq(run.expected.legal);
      expect(Raid.getLegalTargets(request)).deep.eq(run.expected.legal ? [player2] : []);
    });
  }

  for (const run of [
    {name: 'no adjacent tile', tile: undefined, owner: undefined, expected: 0},
    {name: 'adjacent tile of the defender', tile: TileType.GREENERY, owner: 'defender', expected: 1},
    {name: 'adjacent tile of another player', tile: TileType.GREENERY, owner: 'attacker', expected: 0},
    {name: 'adjacent marker without a tile', tile: undefined, owner: 'defender', expected: 0},
  ] as const) {
    it('city defense: ' + run.name, () => {
      const city = addCity(player2);
      const adjacent = player.game.board.getAdjacentSpaces(city)[0];
      if (run.tile !== undefined) {
        adjacent.tile = {tileType: run.tile};
      }
      if (run.owner !== undefined) {
        adjacent.player = run.owner === 'defender' ? player2 : player;
      }

      expect(Raid.getDefense(player2, city)).eq(run.expected);
      expect(Raid.getDefense(player2)).eq(0);
    });
  }

  it('has no targets in a solo game', () => {
    const [/* game */, solo] = testGame(1, {expansions: {conflict: true}});
    solo.conflictData.troops = 10;

    expect(Raid.getLegalTargets({attacker: solo, type: 'plunder'})).is.empty;
  });
});
