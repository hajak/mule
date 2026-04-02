export enum GameMode {
  Beginner = 'beginner',
  Standard = 'standard',
  Tournament = 'tournament',
}

export interface GameModeConfig {
  rounds: number;
  hasCrystite: boolean;
  hasLandAuctions: boolean;
  fixedPrices: boolean;
  freeGrantRounds: number; // rounds where land grants are free
  startingMoney: number | null; // null = use species default
}

export const MODE_CONFIG: Record<GameMode, GameModeConfig> = {
  [GameMode.Beginner]: {
    rounds: 6,
    hasCrystite: false,
    hasLandAuctions: false,
    fixedPrices: true,
    freeGrantRounds: 6,
    startingMoney: 1000,
  },
  [GameMode.Standard]: {
    rounds: 12,
    hasCrystite: false,
    hasLandAuctions: true,
    fixedPrices: false,
    freeGrantRounds: 5,
    startingMoney: null,
  },
  [GameMode.Tournament]: {
    rounds: 12,
    hasCrystite: true,
    hasLandAuctions: true,
    fixedPrices: false,
    freeGrantRounds: 5,
    startingMoney: null,
  },
};
