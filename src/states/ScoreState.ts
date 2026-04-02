import { GameState } from '../core/StateMachine';
import { InputManager, Action } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/Constants';
import { C64 } from '../config/C64Palette';
import { MuleGameState } from '../model/GameState';

export class ScoreState implements GameState {
  name = 'score';
  private elapsed = 0;
  private isGameOver: boolean;

  constructor(
    private game: MuleGameState,
    private input: InputManager,
    private audio: AudioManager,
    private onNextRound: () => void,
    private onGameOver: () => void,
  ) {
    this.isGameOver = game.isLastRound;
  }

  onEnter(): void {
    if (this.isGameOver) {
      this.audio.gameOver();
    } else {
      this.audio.roundEnd();
    }
  }

  update(dt: number): void {
    this.elapsed += dt;

    if (this.elapsed > 2 && this.input.isAnyPressed(Action.Confirm)) {
      if (this.isGameOver) {
        this.onGameOver();
      } else {
        this.onNextRound();
      }
    }

    // Auto-advance after delay if not game over
    if (!this.isGameOver && this.elapsed > 4) {
      this.onNextRound();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';

    if (this.isGameOver) {
      ctx.font = 'bold 32px monospace';
      ctx.fillStyle = C64.YELLOW;
      ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, 60);
    } else {
      ctx.font = 'bold 20px monospace';
      ctx.fillStyle = C64.WHITE;
      ctx.fillText(`ROUND ${this.game.round} COMPLETE`, CANVAS_WIDTH / 2, 60);
    }

    // Rankings with bar chart
    const rankings = this.game.getPlayerRankings();
    const maxWorth = Math.max(...rankings.map(r => r.netWorth), 1);
    const barMaxW = 400;
    const barH = 30;
    const startY = 110;

    for (let i = 0; i < rankings.length; i++) {
      const r = rankings[i];
      const y = startY + i * 60;
      const barW = (r.netWorth / maxWorth) * barMaxW;

      // Bar
      ctx.fillStyle = r.player.color;
      ctx.fillRect(160, y, barW, barH);

      // Rank + name
      ctx.fillStyle = r.player.color;
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${r.rank}. ${r.player.name}`, 150, y + 20);

      // Net worth
      ctx.textAlign = 'left';
      ctx.fillStyle = C64.WHITE;
      ctx.font = '14px monospace';
      ctx.fillText(`$${r.netWorth}`, 165 + barW, y + 20);
    }

    // Colony score (sum of all players — original mechanic)
    const colonyScore = rankings.reduce((sum, r) => sum + r.netWorth, 0);
    const colonyY = startY + rankings.length * 60 + 10;
    ctx.textAlign = 'center';
    ctx.font = '13px monospace';
    ctx.fillStyle = C64.LIGHT_GREY;
    ctx.fillText(`Colony Score: $${colonyScore}`, CANVAS_WIDTH / 2, colonyY);

    // Federation rating based on colony score
    let rating: string;
    if (colonyScore >= 60000) rating = 'FIRST FOUNDER — Outstanding Colony!';
    else if (colonyScore >= 40000) rating = 'Pioneer — Excellent Colony';
    else if (colonyScore >= 25000) rating = 'Settler — Good Colony';
    else if (colonyScore >= 15000) rating = 'Adventurer — Average Colony';
    else rating = 'Castaway — Struggling Colony';

    ctx.fillStyle = colonyScore >= 60000 ? C64.YELLOW : C64.GREY;
    ctx.font = '11px monospace';
    ctx.fillText(rating, CANVAS_WIDTH / 2, colonyY + 18);

    // Instructions
    ctx.font = '12px monospace';
    ctx.fillStyle = C64.DARK_GREY;
    if (this.isGameOver) {
      const winner = rankings[0];
      ctx.fillStyle = winner.player.color;
      ctx.font = 'bold 18px monospace';
      ctx.fillText(`${winner.player.name} WINS!`, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 60);
      ctx.fillStyle = C64.DARK_GREY;
      ctx.font = '12px monospace';
      ctx.fillText('Press SPACE to return to title', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 30);
    } else {
      ctx.fillText('Press SPACE to continue', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 30);
    }

    ctx.textAlign = 'left';
  }
}
