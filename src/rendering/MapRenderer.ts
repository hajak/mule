import { GRID_COLS, GRID_ROWS, TILE_W, TILE_H, MAP_OFFSET_X, MAP_OFFSET_Y } from '../config/Constants';
import { C64 } from '../config/C64Palette';
import { PLAYER_COLORS } from '../config/C64Palette';
import { MapGrid } from '../model/MapGrid';
import { getTerrainSprite } from '../sprites/TerrainSprites';
import { Resource } from '../config/ResourceTypes';
import { RESOURCE_COLORS } from '../config/C64Palette';

const TILE_SCALE = 4; // 16px * 4 = 64px sprite, fitted into TILE_W x TILE_H

export function renderMap(
  ctx: CanvasRenderingContext2D,
  map: MapGrid,
  cursorCol?: number,
  cursorRow?: number,
  cursorColor?: string,
): void {
  for (let col = 0; col < GRID_COLS; col++) {
    for (let row = 0; row < GRID_ROWS; row++) {
      const plot = map.getPlot(col, row)!;
      const x = MAP_OFFSET_X + col * TILE_W;
      const y = MAP_OFFSET_Y + row * TILE_H;

      // Draw terrain
      const sprite = getTerrainSprite(plot.terrain, TILE_SCALE);
      ctx.drawImage(sprite, x, y, TILE_W, TILE_H);

      // Ownership border
      if (plot.owner !== null) {
        ctx.strokeStyle = PLAYER_COLORS[plot.owner];
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 1, y + 1, TILE_W - 2, TILE_H - 2);
      }

      // MULE equipment indicator
      if (plot.muleEquipment) {
        const eqColor = RESOURCE_COLORS[plot.muleEquipment];
        ctx.fillStyle = eqColor;
        ctx.fillRect(x + TILE_W - 14, y + 2, 12, 12);
        ctx.fillStyle = C64.BLACK;
        ctx.font = '9px monospace';
        ctx.fillText(plot.muleEquipment[0].toUpperCase(), x + TILE_W - 12, y + 11);
      }
    }
  }

  // Cursor
  if (cursorCol !== undefined && cursorRow !== undefined && cursorColor) {
    const cx = MAP_OFFSET_X + cursorCol * TILE_W;
    const cy = MAP_OFFSET_Y + cursorRow * TILE_H;
    ctx.strokeStyle = cursorColor;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 3]);
    ctx.strokeRect(cx - 1, cy - 1, TILE_W + 2, TILE_H + 2);
    ctx.setLineDash([]);
  }
}

export function tileScreenPos(col: number, row: number): { x: number; y: number } {
  return {
    x: MAP_OFFSET_X + col * TILE_W + TILE_W / 2,
    y: MAP_OFFSET_Y + row * TILE_H + TILE_H / 2,
  };
}
