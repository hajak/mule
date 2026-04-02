// --- Canvas ---
export const CANVAS_WIDTH = 720;
export const CANVAS_HEIGHT = 480;

// --- Map Grid ---
export const GRID_COLS = 9;
export const GRID_ROWS = 5;
export const TOWN_COL = 4;
export const TOWN_ROW = 2;
export const TILE_W = 72; // 720 / 10 with margin
export const TILE_H = 64;
export const MAP_OFFSET_X = 36; // center the 9-col grid
export const MAP_OFFSET_Y = 56; // leave room for HUD at top

// --- Economy ---
export const MULE_BASE_COST = 100;
export const EQUIP_COST = { food: 25, energy: 50, smithore: 75, crystite: 100 } as const;
export const STARTING_STORE_MULES = 14;
export const STARTING_STORE_FOOD = 16;
export const STARTING_STORE_ENERGY = 16;
export const STARTING_STORE_SMITHORE = 8;
export const STARTING_STORE_CRYSTITE = 0;

// --- Timing ---
export const DEV_TIME_BASE_SEC = 30;
export const DEV_TIME_MIN_SEC = 5;
export const AUCTION_DURATION_SEC = 30;
export const ROUND_START_DISPLAY_SEC = 2;
export const PRODUCTION_ANIM_SEC = 4;

// --- Scoring ---
export const LAND_VALUE = 500;
export const PUB_BONUS_MAX = 250;

// --- Debug ---
export const DEBUG = true;
