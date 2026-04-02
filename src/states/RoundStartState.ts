import { GameState } from '../core/StateMachine';
import { CANVAS_WIDTH, CANVAS_HEIGHT, ROUND_START_DISPLAY_SEC } from '../config/Constants';
import { C64 } from '../config/C64Palette';
import { MuleGameState } from '../model/GameState';

export class RoundStartState implements GameState {
  name = 'round_start';
  private elapsed = 0;

  constructor(
    private game: MuleGameState,
    private onComplete: () => void,
  ) {}

  onEnter(): void {
    this.elapsed = 0;
    this.game.updateTurnOrder();
  }

  update(dt: number): void {
    this.elapsed += dt;
    if (this.elapsed >= ROUND_START_DISPLAY_SEC) {
      this.onComplete();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';

    ctx.font = 'bold 28px monospace';
    ctx.fillStyle = C64.YELLOW;
    ctx.fillText(`ROUND ${this.game.round} OF ${this.game.maxRounds}`, CANVAS_WIDTH / 2, 100);

    // Rankings
    const rankings = this.game.getPlayerRankings();
    ctx.font = '14px monospace';
    ctx.fillStyle = C64.WHITE;
    ctx.fillText('CURRENT STANDINGS', CANVAS_WIDTH / 2, 160);

    for (let i = 0; i < rankings.length; i++) {
      const r = rankings[i];
      ctx.fillStyle = r.player.color;
      ctx.font = '16px monospace';
      ctx.fillText(
        `${r.rank}. ${r.player.name} — $${r.netWorth}`,
        CANVAS_WIDTH / 2,
        200 + i * 30,
      );
    }

    ctx.textAlign = 'left';
  }
}
