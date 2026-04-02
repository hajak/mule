export const easeInOut = (t: number): number =>
  t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

export const easeOut = (t: number): number =>
  t * (2 - t);

export const easeIn = (t: number): number =>
  t * t;

export const linear = (t: number): number => t;
