import {expect} from 'chai';
import {RaidType} from '@/common/conflict/RaidType';
import {BastionHoldings} from '@/server/cards/conflict/BastionHoldings';
import {RaidDeferred} from '@/server/conflict/RaidDeferred';
import {IGame} from '@/server/IGame';
import {OrOptions} from '@/server/inputs/OrOptions';
import {SelectAmount} from '@/server/inputs/SelectAmount';
import {SelectSpace} from '@/server/inputs/SelectSpace';
import {cast} from '@/common/utils/utils';
import {TestPlayer} from '../../TestPlayer';
import {testGame} from '../../TestGame';
import {addCity, runAllActions} from '../../TestingUtils';

describe('BastionHoldings', () => {
  it('starts with Defense, steel production and M€', () => {
    const [/* game */, player] = testGame(2, {expansions: {conflict: true}});

    player.playCorporationCard(new BastionHoldings());

    expect(player.conflictData.defense).eq(3);
    expect(player.production.steel).eq(1);
    expect(player.megaCredits).eq(45);
  });

  describe('raided', () => {
    let game: IGame;
    let player: TestPlayer;
    let player2: TestPlayer;

    beforeEach(() => {
      [game, player, player2] = testGame(2, {expansions: {conflict: true}});
      player2.playCorporationCard(new BastionHoldings());
      player.conflictData.troops = 10;
    });

    function startRaid(type: RaidType) {
      cast(RaidDeferred.selectRaid(player, {types: [type]}), OrOptions).options[0].cb();
      runAllActions(game);
    }

    function commit(troops: number) {
      cast(player.popWaitingFor(), SelectAmount).cb(troops);
      runAllActions(game);
    }

    it('gains 3 M€ when a raid fails', () => {
      player2.conflictData.troops = 1;

      startRaid('plunder');
      commit(4);
      cast(player2.popWaitingFor(), OrOptions).options[0].cb();
      runAllActions(game);

      expect(player2.megaCredits).eq(48);
    });

    it('gains 3 M€ after a raid that takes everything', () => {
      player2.stock.override({megacredits: 2, steel: 1});

      startRaid('plunder');
      commit(4);
      expect(player2.megaCredits).eq(2);
      cast(player.popWaitingFor(), OrOptions).options[0].cb();
      runAllActions(game);

      expect(player.megaCredits).eq(2);
      expect(player2.megaCredits).eq(3);
    });

    it('gains 3 M€ after a liberation raid', () => {
      const city = addCity(player);
      city.occupier = player2;

      startRaid('liberate');
      cast(cast(player.popWaitingFor(), SelectSpace).cb(city), SelectAmount).cb(4);
      runAllActions(game);

      expect(city.occupier).is.undefined;
      expect(player2.megaCredits).eq(48);
    });
  });
});
