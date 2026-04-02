import { GameState } from '../core/StateMachine';
import { CANVAS_WIDTH, CANVAS_HEIGHT, PRODUCTION_ANIM_SEC, GRID_COLS, GRID_ROWS } from '../config/Constants';
import { C64, RESOURCE_COLORS } from '../config/C64Palette';
import { Resource } from '../config/ResourceTypes';
import { MuleGameState } from '../model/GameState';
import { AudioManager } from '../core/AudioManager';
import { renderMap } from '../rendering/MapRenderer';
import { renderHUD } from '../rendering/HUDRenderer';

interface ProductionResult {
  playerId: number;
  resource: Resource;
  amount: number;
  col: number;
  row: number;
}

export class ProductionState implements GameState {
  name = 'production';
  private elapsed = 0;
  private results: ProductionResult[] = [];
  private calculated = false;

  constructor(
    private game: MuleGameState,
    private audio: AudioManager,
    private onComplete: () => void,
  ) {}

  onEnter(): void {
    this.calculateProduction();
  }

  private calculateProduction(): void {
    this.results = [];

    for (const player of this.game.players) {
      // Energy check: each MULE needs 1 energy
      const plots = this.game.map.getPlayerPlots(player.id).filter(p => p.hasMule);
      let energyAvailable = player.resources[Resource.Energy];

      // Consume 1 food per round
      if (player.resources[Resource.Food] > 0) {
        player.resources[Resource.Food] -= 1;
      }

      for (const plot of plots) {
        const hasEnergy = energyAvailable > 0;
        if (hasEnergy) energyAvailable--;

        const adjacencyBonus = this.game.map.countAdjacentSameEquipment(plot);
        const amount = plot.calculateProduction(adjacencyBonus, hasEnergy);

        if (amount > 0 && plot.muleEquipment) {
          player.addResource(plot.muleEquipment, amount);
          this.results.push({
            playerId: player.id,
            resource: plot.muleEquipment,
            amount,
            col: plot.col,
            row: plot.row,
          });
        }
      }

      // Energy consumed by MULEs
      const mulesActive = Math.min(plots.length, player.resources[Resource.Energy]);
      player.resources[Resource.Energy] = Math.max(0, player.resources[Resource.Energy] - mulesActive);

      // Spoilage: 50% of surplus over storage limit spoils (original mechanic)
      // Smithore cap: 50 units; other resources: reasonable cap of 50
      const STORAGE_CAP = 50;
      for (const res of [Resource.Food, Resource.Energy, Resource.Smithore, Resource.Crystite]) {
        if (player.resources[res] > STORAGE_CAP) {
          const excess = player.resources[res] - STORAGE_CAP;
          const spoiled = Math.floor(excess * 0.5);
          player.resources[res] -= spoiled;
        }
      }
    }

    this.calculated = true;
  }

  update(dt: number): void {
    this.elapsed += dt;

    // Tick sounds during animation
    if (this.elapsed < PRODUCTION_ANIM_SEC && Math.random() < dt * 3) {
      this.audio.productionTick();
    }

    if (this.elapsed >= PRODUCTION_ANIM_SEC) {
      this.onComplete();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    renderMap(ctx, this.game.map);

    // Animate production results
    const progress = Math.min(this.elapsed / PRODUCTION_ANIM_SEC, 1);
    const showCount = Math.floor(this.results.length * progress);

    for (let i = 0; i < showCount; i++) {
      const r = this.results[i];
      const x = 36 + r.col * 72 + 36;
      const y = 56 + r.row * 64 + 32;

      ctx.fillStyle = RESOURCE_COLORS[r.resource];
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`+${r.amount}`, x, y - 10);
    }

    ctx.textAlign = 'left';

    // Summary at bottom
    renderHUD(ctx, this.game.players, -1, this.game.round, this.game.maxRounds, 'PRODUCTION PHASE');

    // Per-player summary
    if (progress > 0.5) {
      ctx.textAlign = 'center';
      ctx.font = '11px monospace';
      const y = CANVAS_HEIGHT - 25;
      for (const player of this.game.players) {
        const playerResults = this.results.filter(r => r.playerId === player.id);
        const total = playerResults.reduce((s, r) => s + r.amount, 0);
        if (total > 0) {
          ctx.fillStyle = player.color;
          ctx.fillText(`${player.name}: +${total}`, CANVAS_WIDTH / 2, y);
        }
      }
      ctx.textAlign = 'left';
    }
  }
}
