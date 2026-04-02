import { CANVAS_WIDTH } from '../config/Constants';
import { C64, RESOURCE_COLORS } from '../config/C64Palette';
import { Player } from '../model/Player';
import { Resource } from '../config/ResourceTypes';

export function renderHUD(
  ctx: CanvasRenderingContext2D,
  players: Player[],
  currentPlayerIndex: number,
  round: number,
  maxRounds: number,
  message?: string,
): void {
  // Top bar: round info
  ctx.fillStyle = C64.BLACK;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 48);

  ctx.font = '14px monospace';
  ctx.fillStyle = C64.WHITE;
  ctx.fillText(`ROUND ${round} OF ${maxRounds}`, 10, 18);

  if (message) {
    ctx.fillStyle = C64.YELLOW;
    ctx.textAlign = 'center';
    ctx.fillText(message, CANVAS_WIDTH / 2, 38);
    ctx.textAlign = 'left';
  }

  // Bottom bar: player stats
  const barY = 390;
  ctx.fillStyle = C64.BLACK;
  ctx.fillRect(0, barY, CANVAS_WIDTH, 90);

  const slotW = CANVAS_WIDTH / players.length;
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    const x = i * slotW + 8;
    const y = barY + 4;

    // Highlight current player
    if (i === currentPlayerIndex) {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.15;
      ctx.fillRect(i * slotW, barY, slotW, 90);
      ctx.globalAlpha = 1;
    }

    // Player name
    ctx.fillStyle = p.color;
    ctx.font = 'bold 12px monospace';
    ctx.fillText(p.name, x, y + 14);

    // Money
    ctx.fillStyle = C64.YELLOW;
    ctx.font = '11px monospace';
    ctx.fillText(`$${p.money}`, x, y + 30);

    // Resources
    const resources = [Resource.Food, Resource.Energy, Resource.Smithore, Resource.Crystite];
    for (let r = 0; r < resources.length; r++) {
      const res = resources[r];
      const val = p.resources[res];
      if (val > 0 || r < 3) {
        ctx.fillStyle = RESOURCE_COLORS[res];
        ctx.fillText(`${res[0].toUpperCase()}:${val}`, x + (r % 2) * 60, y + 46 + Math.floor(r / 2) * 16);
      }
    }
  }
}

export function renderTimerBar(
  ctx: CanvasRenderingContext2D,
  timeRemaining: number,
  maxTime: number,
): void {
  const barW = CANVAS_WIDTH - 20;
  const barH = 6;
  const x = 10;
  const y = 48;
  const pct = Math.max(0, timeRemaining / maxTime);

  ctx.fillStyle = C64.DARK_GREY;
  ctx.fillRect(x, y, barW, barH);

  const color = pct > 0.5 ? C64.GREEN : pct > 0.2 ? C64.YELLOW : C64.RED;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, barW * pct, barH);
}
