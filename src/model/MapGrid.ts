import { GRID_COLS, GRID_ROWS, TOWN_COL, TOWN_ROW } from '../config/Constants';
import { Terrain } from '../config/TerrainTypes';
import { Resource } from '../config/ResourceTypes';
import { Plot } from './Plot';
import { pick } from '../utils/Random';

export class MapGrid {
  plots: Plot[][] = []; // [col][row]

  constructor() {
    this.generate();
  }

  private generate(): void {
    for (let col = 0; col < GRID_COLS; col++) {
      this.plots[col] = [];
      for (let row = 0; row < GRID_ROWS; row++) {
        const terrain = this.pickTerrain(col, row);
        this.plots[col][row] = new Plot(col, row, terrain);
      }
    }
  }

  private pickTerrain(col: number, row: number): Terrain {
    // Town at center
    if (col === TOWN_COL && row === TOWN_ROW) return Terrain.Town;

    // Center row is river
    if (row === TOWN_ROW) return Terrain.River;

    // Edge rows have more mountains, middle rows more plains
    const distFromCenter = Math.abs(row - TOWN_ROW);
    if (distFromCenter >= 2) {
      // Outer rows: mostly mountains
      return pick([Terrain.Mountain1, Terrain.Mountain2, Terrain.Mountain3, Terrain.Plains]);
    }
    // Inner rows (1 and 3): mix
    return pick([Terrain.Plains, Terrain.Plains, Terrain.Mountain1, Terrain.Mountain2]);
  }

  getPlot(col: number, row: number): Plot | null {
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
    return this.plots[col][row];
  }

  getUnownedPlots(): Plot[] {
    const result: Plot[] = [];
    for (let col = 0; col < GRID_COLS; col++) {
      for (let row = 0; row < GRID_ROWS; row++) {
        const p = this.plots[col][row];
        if (!p.isOwned && !p.isTown) result.push(p);
      }
    }
    return result;
  }

  getPlayerPlots(playerIndex: number): Plot[] {
    const result: Plot[] = [];
    for (let col = 0; col < GRID_COLS; col++) {
      for (let row = 0; row < GRID_ROWS; row++) {
        if (this.plots[col][row].owner === playerIndex) result.push(this.plots[col][row]);
      }
    }
    return result;
  }

  countAdjacentSameEquipment(plot: Plot): number {
    if (!plot.muleEquipment) return 0;
    let count = 0;
    const dirs = [[0, -1], [0, 1], [-1, 0], [1, 0]];
    for (const [dc, dr] of dirs) {
      const neighbor = this.getPlot(plot.col + dc, plot.row + dr);
      if (neighbor && neighbor.owner === plot.owner && neighbor.muleEquipment === plot.muleEquipment) {
        count++;
      }
    }
    return count;
  }

  getPlayerEquippedPlots(playerIndex: number, resource: Resource): Plot[] {
    return this.getPlayerPlots(playerIndex).filter(p => p.muleEquipment === resource);
  }
}
