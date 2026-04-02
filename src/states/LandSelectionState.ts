import { GameState } from '../core/StateMachine';
import { InputManager, Action } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import { CANVAS_WIDTH, CANVAS_HEIGHT, GRID_COLS, GRID_ROWS, TOWN_COL, TOWN_ROW } from '../config/Constants';
import { C64, PLAYER_COLORS } from '../config/C64Palette';
import { MuleGameState } from '../model/GameState';
import { renderMap } from '../rendering/MapRenderer';
import { renderHUD } from '../rendering/HUDRenderer';

export class LandSelectionState implements GameState {
  name = 'land_selection';
  private cursorCol = 0;
  private cursorRow = 0;
  private currentOrderIndex = 0;
  private inputDelay = 0;

  constructor(
    private game: MuleGameState,
    private input: InputManager,
    private audio: AudioManager,
    private onComplete: () => void,
  ) {}

  onEnter(): void {
    this.cursorCol = 0;
    this.cursorRow = 0;
    this.currentOrderIndex = 0;
    this.skipAIPlayers();
  }

  private get currentPlayerId(): number {
    return this.game.turnOrder[this.currentOrderIndex];
  }

  private get currentPlayer() {
    return this.game.players[this.currentPlayerId];
  }

  private skipAIPlayers(): void {
    while (this.currentOrderIndex < this.game.playerCount) {
      const player = this.currentPlayer;
      if (player.isHuman) return;

      // AI: pick best available plot
      this.aiSelectPlot();
      this.currentOrderIndex++;
    }
    if (this.currentOrderIndex >= this.game.playerCount) {
      this.onComplete();
    }
  }

  private aiSelectPlot(): void {
    const unowned = this.game.map.getUnownedPlots();
    if (unowned.length === 0) return;

    // Simple AI: prefer river for food, then mountains for smithore
    const sorted = [...unowned].sort((a, b) => {
      // Prefer river early, mountains later
      const scoreA = a.terrain === 'river' ? 10 : a.terrain.startsWith('mountain') ? 7 : 5;
      const scoreB = b.terrain === 'river' ? 10 : b.terrain.startsWith('mountain') ? 7 : 5;
      return scoreB - scoreA;
    });

    const pick = sorted[0];
    pick.owner = this.currentPlayerId;
    this.audio.plotClaim();
  }

  update(dt: number): void {
    if (this.currentOrderIndex >= this.game.playerCount) return;

    this.inputDelay -= dt;
    if (this.inputDelay > 0) return;

    const player = this.currentPlayer;
    if (!player.isHuman) return;

    if (this.input.isPressed(0, Action.Left)) {
      this.cursorCol = Math.max(0, this.cursorCol - 1);
      this.inputDelay = 0.1;
      this.audio.menuNavigate();
    }
    if (this.input.isPressed(0, Action.Right)) {
      this.cursorCol = Math.min(GRID_COLS - 1, this.cursorCol + 1);
      this.inputDelay = 0.1;
      this.audio.menuNavigate();
    }
    if (this.input.isPressed(0, Action.Up)) {
      this.cursorRow = Math.max(0, this.cursorRow - 1);
      this.inputDelay = 0.1;
      this.audio.menuNavigate();
    }
    if (this.input.isPressed(0, Action.Down)) {
      this.cursorRow = Math.min(GRID_ROWS - 1, this.cursorRow + 1);
      this.inputDelay = 0.1;
      this.audio.menuNavigate();
    }

    if (this.input.isPressed(0, Action.Confirm)) {
      const plot = this.game.map.getPlot(this.cursorCol, this.cursorRow);
      if (plot && !plot.isOwned && !plot.isTown) {
        plot.owner = this.currentPlayerId;
        this.audio.plotClaim();
        this.currentOrderIndex++;
        this.skipAIPlayers();
      } else {
        this.audio.invalidAction();
      }
    }

    if (this.input.isPressed(0, Action.Cancel)) {
      // Skip / pass
      this.currentOrderIndex++;
      this.audio.turnChange();
      this.skipAIPlayers();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    renderMap(ctx, this.game.map, this.cursorCol, this.cursorRow,
      this.currentOrderIndex < this.game.playerCount ? this.currentPlayer.color : C64.WHITE);

    const playerId = this.currentOrderIndex < this.game.playerCount ? this.currentPlayerId : 0;
    renderHUD(ctx, this.game.players, playerId, this.game.round, this.game.maxRounds,
      this.currentOrderIndex < this.game.playerCount
        ? `${this.currentPlayer.name}: SELECT YOUR LAND (Q to pass)`
        : 'LAND SELECTION COMPLETE');
  }
}
