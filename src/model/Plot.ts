import { Terrain, getBaseProduction } from '../config/TerrainTypes';
import { Resource } from '../config/ResourceTypes';

export class Plot {
  owner: number | null = null; // player index
  muleEquipment: Resource | null = null;
  crystiteConcentration: number;

  constructor(
    public readonly col: number,
    public readonly row: number,
    public readonly terrain: Terrain,
  ) {
    this.crystiteConcentration = Math.floor(Math.random() * 4) + 1;
  }

  get hasMule(): boolean {
    return this.muleEquipment !== null;
  }

  get isOwned(): boolean {
    return this.owner !== null;
  }

  get isTown(): boolean {
    return this.terrain === Terrain.Town;
  }

  calculateProduction(adjacencyBonus: number, hasEnergy: boolean): number {
    if (!this.muleEquipment || !hasEnergy) return 0;
    const base = getBaseProduction(this.terrain, this.muleEquipment);
    return base + adjacencyBonus;
  }
}
