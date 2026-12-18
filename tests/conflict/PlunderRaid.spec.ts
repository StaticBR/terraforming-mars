import {expect} from 'chai';
import {Resource} from '@/common/Resource';
import {PlunderRaid} from '@/server/conflict/PlunderRaid';
import {TestPlayer} from '../TestPlayer';
import {testGame} from '../TestGame';

describe('PlunderRaid', () => {
  let player: TestPlayer;
  let player2: TestPlayer;
  let raid: PlunderRaid;

  beforeEach(() => {
    [, player, player2] = testGame(2, {expansions: {conflict: true}});
    raid = new PlunderRaid();
  });

  for (const run of [
    {resource: Resource.MEGACREDITS, stock: 10, expected: 7},
    {resource: Resource.MEGACREDITS, stock: 4, expected: 4},
    {resource: Resource.HEAT, stock: 10, expected: 6},
    {resource: Resource.HEAT, stock: 5, expected: 5},
  ] as const) {
    it('steals ' + JSON.stringify(run), () => {
      player2.stock.add(run.resource, run.stock);

      raid.applyEffect({attacker: player, target: player2, type: 'plunder'});

      expect(player.stock[run.resource]).eq(run.expected);
      expect(player2.stock[run.resource]).eq(run.stock - run.expected);
    });
  }
});
