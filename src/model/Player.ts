import { SpeciesDef } from '../config/Species';
import { Resource, ResourceMap, emptyResources } from '../config/ResourceTypes';
import { LAND_VALUE, MULE_BASE_COST, EQUIP_COST } from '../config/Constants';

export class Player {
  money: number;
  resources: ResourceMap;
  isHuman: boolean;

  constructor(
    public readonly id: number,
    public readonly species: SpeciesDef,
    public readonly color: string,
    isHuman: boolean,
    startingMoney: number,
  ) {
    this.money = startingMoney;
    this.resources = emptyResources();
    this.isHuman = isHuman;
  }

  get name(): string {
    return this.species.name;
  }

  getNetWorth(plotCount: number, prices: ResourceMap, equippedPlots?: { equipment: Resource | null }[]): number {
    let worth = this.money;
    worth += plotCount * LAND_VALUE;
    // Add value of installed MULEs + equipment
    if (equippedPlots) {
      for (const plot of equippedPlots) {
        if (plot.equipment) {
          worth += MULE_BASE_COST + EQUIP_COST[plot.equipment];
        }
      }
    }
    for (const r of Object.values(Resource)) {
      worth += this.resources[r] * prices[r];
    }
    return worth;
  }

  canAfford(amount: number): boolean {
    return this.money >= amount;
  }

  spend(amount: number): boolean {
    if (!this.canAfford(amount)) return false;
    this.money -= amount;
    return true;
  }

  earn(amount: number): void {
    this.money += amount;
  }

  addResource(resource: Resource, amount: number): void {
    this.resources[resource] += amount;
  }

  removeResource(resource: Resource, amount: number): boolean {
    if (this.resources[resource] < amount) return false;
    this.resources[resource] -= amount;
    return true;
  }
}
