export interface SpeciesDef {
  name: string;
  startingMoney: number;
  description: string;
  spriteKey: string;
}

export const SPECIES: SpeciesDef[] = [
  { name: 'Mechtron',  startingMoney: 1000, description: 'Robotic efficiency',       spriteKey: 'mechtron' },
  { name: 'Bonzoid',   startingMoney: 1000, description: 'Lucky traders',             spriteKey: 'bonzoid' },
  { name: 'Flapper',   startingMoney: 1500, description: 'Winged colonists',          spriteKey: 'flapper' },
  { name: 'Gollumer',  startingMoney: 1000, description: 'Underground dwellers',      spriteKey: 'gollumer' },
  { name: 'Humanoid',  startingMoney: 600,  description: 'Adaptable newcomers',       spriteKey: 'humanoid' },
  { name: 'Packer',    startingMoney: 1000, description: 'Beast of burden experts',   spriteKey: 'packer' },
  { name: 'Leggite',   startingMoney: 1000, description: 'Multi-limbed workers',      spriteKey: 'leggite' },
  { name: 'Spheroid',  startingMoney: 1000, description: 'Rolling merchants',         spriteKey: 'spheroid' },
];
