import { GameState } from '../core/StateMachine';
import { InputManager, Action } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/Constants';
import { C64 } from '../config/C64Palette';
import { GameMode } from '../config/GameModes';

interface TitleConfig {
  mode: GameMode;
  playerCount: number;
  humanPlayers: boolean[];
}

export class TitleState implements GameState {
  name = 'title';
  private config: TitleConfig = {
    mode: GameMode.Beginner,
    playerCount: 4,
    humanPlayers: [true, false, false, false],
  };
  private menuIndex = 0;
  private animTime = 0;
  private muleX = -50;

  constructor(
    private input: InputManager,
    private audio: AudioManager,
    private onStart: (config: TitleConfig) => void,
  ) {}

  onEnter(): void {
    this.menuIndex = 0;
    this.muleX = -50;
  }

  update(dt: number): void {
    this.animTime += dt;
    this.muleX += dt * 60;
    if (this.muleX > CANVAS_WIDTH + 50) this.muleX = -50;

    if (this.input.isPressed(0, Action.Up)) {
      this.menuIndex = Math.max(0, this.menuIndex - 1);
      this.audio.menuNavigate();
    }
    if (this.input.isPressed(0, Action.Down)) {
      this.menuIndex = Math.min(3, this.menuIndex + 1);
      this.audio.menuNavigate();
    }

    if (this.input.isPressed(0, Action.Left) || this.input.isPressed(0, Action.Right)) {
      const dir = this.input.isPressed(0, Action.Right) ? 1 : -1;
      this.audio.menuNavigate();

      switch (this.menuIndex) {
        case 0: { // Game mode
          const modes = [GameMode.Beginner, GameMode.Standard, GameMode.Tournament];
          const idx = modes.indexOf(this.config.mode);
          this.config.mode = modes[(idx + dir + modes.length) % modes.length];
          break;
        }
        case 1: { // Player count
          this.config.playerCount = Math.max(2, Math.min(4, this.config.playerCount + dir));
          while (this.config.humanPlayers.length < this.config.playerCount) {
            this.config.humanPlayers.push(false);
          }
          break;
        }
        case 2: { // Toggle human for player slot cycling
          // Cycle through which players are human
          const count = this.config.humanPlayers.filter(h => h).length;
          const newCount = Math.max(1, Math.min(this.config.playerCount, count + dir));
          this.config.humanPlayers = Array.from({ length: this.config.playerCount },
            (_, i) => i < newCount);
          break;
        }
      }
    }

    if (this.input.isPressed(0, Action.Confirm) && this.menuIndex === 3) {
      this.audio.menuSelect();
      this.onStart(this.config);
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Title
    ctx.textAlign = 'center';
    const glow = Math.sin(this.animTime * 3) * 0.3 + 0.7;

    ctx.font = 'bold 48px monospace';
    ctx.shadowColor = C64.YELLOW;
    ctx.shadowBlur = 20 * glow;
    ctx.fillStyle = C64.YELLOW;
    ctx.fillText('M.U.L.E.', CANVAS_WIDTH / 2, 100);
    ctx.shadowBlur = 0;

    ctx.font = '14px monospace';
    ctx.fillStyle = C64.LIGHT_GREY;
    ctx.fillText('Multiple Use Labor Element', CANVAS_WIDTH / 2, 130);

    // Animated MULE walking
    ctx.fillStyle = C64.GREY;
    ctx.fillRect(this.muleX - 15, 155, 30, 15);
    ctx.fillRect(this.muleX - 20, 148, 10, 8);

    // Menu
    const menuY = 200;
    const items = [
      `MODE: < ${this.config.mode.toUpperCase()} >`,
      `PLAYERS: < ${this.config.playerCount} >`,
      `HUMAN: < ${this.config.humanPlayers.filter(h => h).length} >`,
      '[ START GAME ]',
    ];

    for (let i = 0; i < items.length; i++) {
      const y = menuY + i * 40;
      ctx.font = i === 3 ? 'bold 16px monospace' : '14px monospace';

      if (i === this.menuIndex) {
        ctx.fillStyle = C64.WHITE;
        const pulse = Math.sin(this.animTime * 5) > 0;
        if (pulse) {
          ctx.fillStyle = C64.YELLOW;
        }
      } else {
        ctx.fillStyle = C64.GREY;
      }

      ctx.fillText(items[i], CANVAS_WIDTH / 2, y);
    }

    // Controls help
    ctx.font = '10px monospace';
    ctx.fillStyle = C64.DARK_GREY;
    ctx.fillText('ARROWS/WASD: Navigate  SPACE: Select  H: Help', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 20);

    ctx.textAlign = 'left';
  }
}

export type { TitleConfig };
