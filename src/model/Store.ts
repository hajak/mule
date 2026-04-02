import { Resource, ResourceMap } from '../config/ResourceTypes';
import {
  STARTING_STORE_MULES,
  STARTING_STORE_FOOD,
  STARTING_STORE_ENERGY,
  STARTING_STORE_SMITHORE,
  STARTING_STORE_CRYSTITE,
  MULE_BASE_COST,
} from '../config/Constants';

export class Store {
  muleCount: number;
  stock: ResourceMap;

  constructor() {
    this.muleCount = STARTING_STORE_MULES;
    this.stock = {
      food: STARTING_STORE_FOOD,
      energy: STARTING_STORE_ENERGY,
      smithore: STARTING_STORE_SMITHORE,
      crystite: STARTING_STORE_CRYSTITE,
    };
  }

  get muleCost(): number {
    return MULE_BASE_COST;
  }

  hasMules(): boolean {
    return this.muleCount > 0;
  }

  buyMule(): boolean {
    if (this.muleCount <= 0) return false;
    this.muleCount--;
    return true;
  }

  returnMule(): void {
    this.muleCount++;
  }

  // Store selling price = what players PAY to buy from store (ceiling)
  // Store buying price = what store PAYS players (floor)
  // Original values from the C64 game
  getSellingPrice(resource: Resource): number {
    const prices: Record<Resource, number> = {
      food: 50,
      energy: 45,
      smithore: 85,
      crystite: 150,
    };
    return prices[resource];
  }

  getBuyingPrice(resource: Resource): number {
    const prices: Record<Resource, number> = {
      food: 15,
      energy: 10,
      smithore: 50,
      crystite: 50,
    };
    return prices[resource];
  }

  getCurrentPrices(): ResourceMap {
    return {
      food: this.getSellingPrice(Resource.Food),
      energy: this.getSellingPrice(Resource.Energy),
      smithore: this.getSellingPrice(Resource.Smithore),
      crystite: this.getSellingPrice(Resource.Crystite),
    };
  }
}
