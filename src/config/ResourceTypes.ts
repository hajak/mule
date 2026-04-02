export enum Resource {
  Food = 'food',
  Energy = 'energy',
  Smithore = 'smithore',
  Crystite = 'crystite',
}

export const ALL_RESOURCES = [Resource.Food, Resource.Energy, Resource.Smithore, Resource.Crystite] as const;
export const STANDARD_RESOURCES = [Resource.Food, Resource.Energy, Resource.Smithore] as const;

// Auction order: most valuable first (matches original game)
export const AUCTION_ORDER = [Resource.Smithore, Resource.Crystite, Resource.Food, Resource.Energy] as const;
export const AUCTION_ORDER_STANDARD = [Resource.Smithore, Resource.Food, Resource.Energy] as const;

export type ResourceMap = Record<Resource, number>;

export function emptyResources(): ResourceMap {
  return { food: 0, energy: 0, smithore: 0, crystite: 0 };
}
