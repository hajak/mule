import { Resource } from '../config/ResourceTypes';
import { pick, randInt } from '../utils/Random';

export interface GameEvent {
  text: string;
  isGood: boolean;
  isGlobal: boolean; // affects all players vs single player
  applyToWorst: boolean; // good events target worst player, bad target best (ignored for global)
  effect: EventEffect;
}

export type EventEffect =
  | { type: 'resource'; resource: Resource; amount: number }
  | { type: 'money'; amount: number }
  | { type: 'production_mult'; resource: Resource | 'all_mining'; multiplier: number }
  | { type: 'store_fire' }
  | { type: 'mule_runaway' }
  | { type: 'none' };

// --- Player-specific events (25% chance per turn in original) ---

const GOOD_PLAYER_EVENTS: GameEvent[] = [
  { text: 'A wandering traveler shares food supplies!',
    isGood: true, isGlobal: false, applyToWorst: true,
    effect: { type: 'resource', resource: Resource.Food, amount: 3 } },
  { text: 'You discover an energy reserve underground!',
    isGood: true, isGlobal: false, applyToWorst: true,
    effect: { type: 'resource', resource: Resource.Energy, amount: 2 } },
  { text: 'A vein of smithore is found on your land!',
    isGood: true, isGlobal: false, applyToWorst: true,
    effect: { type: 'resource', resource: Resource.Smithore, amount: 2 } },
  { text: 'The colony council awards you a development bonus!',
    isGood: true, isGlobal: false, applyToWorst: true,
    effect: { type: 'money', amount: 200 } },
  { text: 'You find valuable crystals while surveying!',
    isGood: true, isGlobal: false, applyToWorst: true,
    effect: { type: 'money', amount: 150 } },
  { text: 'A passing trader offers supplies at a discount!',
    isGood: true, isGlobal: false, applyToWorst: true,
    effect: { type: 'resource', resource: Resource.Food, amount: 2 } },
];

const BAD_PLAYER_EVENTS: GameEvent[] = [
  { text: 'Space pirates demand a ransom!',
    isGood: false, isGlobal: false, applyToWorst: false,
    effect: { type: 'money', amount: -200 } },
  { text: 'A fire damages your equipment!',
    isGood: false, isGlobal: false, applyToWorst: false,
    effect: { type: 'money', amount: -150 } },
  { text: 'Thieves steal some of your food supplies!',
    isGood: false, isGlobal: false, applyToWorst: false,
    effect: { type: 'resource', resource: Resource.Food, amount: -3 } },
  { text: 'An accident destroys stored smithore!',
    isGood: false, isGlobal: false, applyToWorst: false,
    effect: { type: 'resource', resource: Resource.Smithore, amount: -2 } },
];

// --- Global events (affect all players / the whole colony) ---

const GLOBAL_EVENTS: GameEvent[] = [
  { text: 'PLANETQUAKE! Mining production halved this round!',
    isGood: false, isGlobal: true, applyToWorst: false,
    effect: { type: 'production_mult', resource: 'all_mining', multiplier: 0.5 } },
  { text: 'PEST ATTACK! Food crops are devastated!',
    isGood: false, isGlobal: true, applyToWorst: false,
    effect: { type: 'resource', resource: Resource.Food, amount: -2 } },
  { text: 'SUNSPOT ACTIVITY! Energy production boosted!',
    isGood: true, isGlobal: true, applyToWorst: false,
    effect: { type: 'resource', resource: Resource.Energy, amount: 2 } },
  { text: 'ACID RAIN! Food grows wild but energy cells corrode!',
    isGood: false, isGlobal: true, applyToWorst: false,
    effect: { type: 'none' } }, // mixed: +food, -energy (handled specially)
  { text: 'FIRE IN THE STORE! Some colony supplies destroyed!',
    isGood: false, isGlobal: true, applyToWorst: false,
    effect: { type: 'store_fire' } },
  { text: 'PIRATE SHIP spotted! They raid the colony\'s smithore!',
    isGood: false, isGlobal: true, applyToWorst: false,
    effect: { type: 'resource', resource: Resource.Smithore, amount: -3 } },
  { text: 'RADIATION LEAK! A colonist\'s MULE malfunctions and escapes!',
    isGood: false, isGlobal: false, applyToWorst: false,
    effect: { type: 'mule_runaway' } },
];

// Track how many times each global event has fired (max 2-3 per game)
const globalEventCounts = new Map<string, number>();

export function resetEventDeck(): void {
  globalEventCounts.clear();
}

export function drawEvent(round: number): GameEvent | null {
  // Events become more likely as game progresses (original: ~25% base)
  const chance = 0.25 + round * 0.03;
  if (Math.random() > chance) return null;

  // 40% chance of global event, 60% player-specific
  if (Math.random() < 0.4) {
    // Filter out exhausted global events (max 3 occurrences each)
    const available = GLOBAL_EVENTS.filter(e => {
      const count = globalEventCounts.get(e.text) ?? 0;
      return count < 3;
    });
    if (available.length > 0) {
      const event = pick(available);
      globalEventCounts.set(event.text, (globalEventCounts.get(event.text) ?? 0) + 1);
      return event;
    }
  }

  // Player-specific event
  // Good events favor worst player, bad events favor best player
  // In original: favorable events rarely happen to leader
  if (Math.random() < 0.5) {
    return pick(GOOD_PLAYER_EVENTS);
  }
  return pick(BAD_PLAYER_EVENTS);
}
