import { GameState } from '../core/StateMachine';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/Constants';
import { C64 } from '../config/C64Palette';

// Placeholder - Standard/Tournament mode land auctions
export class LandAuctionState implements GameState {
  name = 'land_auction';

  constructor(private onComplete: () => void) {}

  update(dt: number): void {
    // Skip for now, land auctions will be implemented in a later phase
    this.onComplete();
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }
}
