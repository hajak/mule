export const C64 = {
  BLACK:       '#000000',
  WHITE:       '#FFFFFF',
  RED:         '#880000',
  CYAN:        '#AAFFEE',
  PURPLE:      '#CC44CC',
  GREEN:       '#00CC55',
  BLUE:        '#0000AA',
  YELLOW:      '#EEEE77',
  ORANGE:      '#DD8855',
  BROWN:       '#664400',
  LIGHT_RED:   '#FF7777',
  DARK_GREY:   '#333333',
  GREY:        '#777777',
  LIGHT_GREEN: '#AAFF66',
  LIGHT_BLUE:  '#0088FF',
  LIGHT_GREY:  '#BBBBBB',
} as const;

export const PLAYER_COLORS = [
  C64.RED,
  C64.LIGHT_BLUE,
  C64.GREEN,
  C64.PURPLE,
] as const;

export const RESOURCE_COLORS = {
  food: C64.GREEN,
  energy: C64.YELLOW,
  smithore: C64.ORANGE,
  crystite: C64.CYAN,
} as const;
