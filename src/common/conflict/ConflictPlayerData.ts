export type ConflictPlayerData = {
  troops: number;
  troopProduction: number;
  defense: number;
  temporaryDefense: number;
  hostility: number;
  /** True when this player was successfully raided this generation. */
  raided: boolean;
  /** Attack bonus for this player's next raid. (Drone Carrier) */
  nextRaidAttack: number;
  /** Blockades this player placed this generation. (Corsair Logistics) */
  blockades: number;
}
