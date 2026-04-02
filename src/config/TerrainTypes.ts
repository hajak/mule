import { Resource } from './ResourceTypes';

export enum Terrain {
  River = 'river',
  Plains = 'plains',
  Mountain1 = 'mountain1',
  Mountain2 = 'mountain2',
  Mountain3 = 'mountain3',
  Town = 'town',
}

// Base production: how much a MULE equipped for `resource` produces on `terrain`
// Only the equipped resource is produced
const PRODUCTION_TABLE: Record<Terrain, Record<Resource, number>> = {
  [Terrain.River]:     { food: 4, energy: 2, smithore: 0, crystite: 0 },
  [Terrain.Plains]:    { food: 2, energy: 3, smithore: 1, crystite: 1 },
  [Terrain.Mountain1]: { food: 1, energy: 1, smithore: 2, crystite: 2 },
  [Terrain.Mountain2]: { food: 1, energy: 1, smithore: 3, crystite: 3 },
  [Terrain.Mountain3]: { food: 1, energy: 1, smithore: 4, crystite: 4 },
  [Terrain.Town]:      { food: 0, energy: 0, smithore: 0, crystite: 0 },
};

export function getBaseProduction(terrain: Terrain, equippedFor: Resource): number {
  return PRODUCTION_TABLE[terrain]?.[equippedFor] ?? 0;
}
