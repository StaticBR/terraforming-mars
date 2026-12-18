import {ConflictPlayerData} from '@/common/conflict/ConflictPlayerData';

export class ConflictExpansion {
  private constructor() {}

  public static initializePlayer(): ConflictPlayerData {
    return {
      troops: 0,
      troopProduction: 0,
      defense: 0,
      temporaryDefense: 0,
      hostility: 0,
      raided: false,
      nextRaidAttack: 0,
      blockades: 0,
    };
  }
}
