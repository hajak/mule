interface SpriteCache {
  [key: string]: HTMLCanvasElement;
}

const cache: SpriteCache = {};

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [canvas, ctx];
}

export function drawPixels(
  ctx: CanvasRenderingContext2D,
  data: string[],
  colors: Record<string, string>,
  scale: number,
  ox = 0,
  oy = 0,
): void {
  for (let y = 0; y < data.length; y++) {
    for (let x = 0; x < data[y].length; x++) {
      const ch = data[y][x];
      if (ch !== '.' && colors[ch]) {
        ctx.fillStyle = colors[ch];
        ctx.fillRect((x + ox) * scale, (y + oy) * scale, scale, scale);
      }
    }
  }
}

export function createSprite(
  key: string,
  data: string[],
  colors: Record<string, string>,
  scale: number,
): HTMLCanvasElement {
  if (cache[key]) return cache[key];

  const w = data[0].length * scale;
  const h = data.length * scale;
  const [canvas, ctx] = createCanvas(w, h);
  drawPixels(ctx, data, colors, scale);
  cache[key] = canvas;
  return canvas;
}

export function getCachedSprite(key: string): HTMLCanvasElement | null {
  return cache[key] ?? null;
}

export function drawSpriteAt(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  cx: number,
  cy: number,
): void {
  ctx.drawImage(sprite, cx - sprite.width / 2, cy - sprite.height / 2);
}
