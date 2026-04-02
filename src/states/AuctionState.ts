import { GameState } from '../core/StateMachine';
import { InputManager, Action } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import { CANVAS_WIDTH, CANVAS_HEIGHT, AUCTION_DURATION_SEC } from '../config/Constants';
import { C64, PLAYER_COLORS, RESOURCE_COLORS } from '../config/C64Palette';
import { Resource, AUCTION_ORDER, AUCTION_ORDER_STANDARD } from '../config/ResourceTypes';
import { MuleGameState } from '../model/GameState';

interface AuctionPlayer {
  id: number;
  isBuyer: boolean;
  priceY: number; // 0 = floor (store buys), 1 = ceiling (store sells)
  unitsTraded: number;
  withdrawn: boolean; // player pulled out of trading
}

export class AuctionState implements GameState {
  name = 'auction';
  private currentResourceIndex = 0;
  private resources: readonly Resource[];
  private auctionPlayers: AuctionPlayer[] = [];
  private timeRemaining = AUCTION_DURATION_SEC;
  private storeFloor = 0;
  private storeCeiling = 0;
  private tradeTimer = 0; // throttle trades to 1 per 0.5s when overlapping
  private tradeFlash = 0;
  private lastTradeMsg = '';

  constructor(
    private game: MuleGameState,
    private input: InputManager,
    private audio: AudioManager,
    private onComplete: () => void,
  ) {
    this.resources = game.config.hasCrystite ? AUCTION_ORDER : AUCTION_ORDER_STANDARD;
  }

  onEnter(): void {
    this.startResourceAuction();
  }

  private startResourceAuction(): void {
    const resource = this.resources[this.currentResourceIndex];
    this.timeRemaining = AUCTION_DURATION_SEC;
    this.storeFloor = this.game.store.getBuyingPrice(resource);
    this.storeCeiling = this.game.store.getSellingPrice(resource);
    this.tradeTimer = 0;
    this.tradeFlash = 0;
    this.lastTradeMsg = '';

    this.auctionPlayers = this.game.players.map(p => {
      // Buyers: those who need the resource (have less than 3)
      // Sellers: those who have surplus (have more than 3)
      const amount = p.resources[resource];
      const isBuyer = amount <= 3;
      return {
        id: p.id,
        isBuyer,
        // Sellers start at bottom (low ask), buyers start at top (high bid)
        // They move toward each other
        priceY: isBuyer ? 0.85 : 0.15,
        unitsTraded: 0,
        withdrawn: false,
      };
    });
  }

  update(dt: number): void {
    this.timeRemaining -= dt;
    this.tradeTimer -= dt;
    this.tradeFlash -= dt;
    const resource = this.resources[this.currentResourceIndex];

    // Player input — all active players move simultaneously
    for (const ap of this.auctionPlayers) {
      if (ap.withdrawn) continue;
      const player = this.game.players[ap.id];

      if (player.isHuman) {
        // Player 0 uses main bindings, player 1 uses player 2 bindings
        const inputIdx = ap.id as 0 | 1;
        if (this.input.isDown(inputIdx, Action.Up)) {
          ap.priceY = Math.min(1, ap.priceY + dt * 0.6);
        }
        if (this.input.isDown(inputIdx, Action.Down)) {
          ap.priceY = Math.max(0, ap.priceY - dt * 0.6);
        }
        // Cancel to withdraw from this auction
        if (this.input.isPressed(inputIdx, Action.Cancel)) {
          ap.withdrawn = true;
        }
      } else {
        // AI: move toward a target price based on strategy
        const aiTarget = this.getAITargetPrice(ap, resource);
        const speed = 0.3 + Math.random() * 0.2; // some variation
        ap.priceY += (aiTarget - ap.priceY) * dt * speed;
      }
    }

    // Continuous trading: when buyer and seller overlap, trade 1 unit per tick
    if (this.tradeTimer <= 0) {
      const buyers = this.auctionPlayers.filter(a => a.isBuyer && !a.withdrawn);
      const sellers = this.auctionPlayers.filter(a => !a.isBuyer && !a.withdrawn);

      for (const buyer of buyers) {
        for (const seller of sellers) {
          if (buyer.withdrawn || seller.withdrawn) continue;

          // Trade when buyer's price level meets or goes below seller's
          // (buyer moves down from top, seller moves up from bottom)
          if (buyer.priceY <= seller.priceY + 0.03) {
            const tradePrice = Math.round(
              ((buyer.priceY + seller.priceY) / 2) * (this.storeCeiling - this.storeFloor) + this.storeFloor
            );

            const bPlayer = this.game.players[buyer.id];
            const sPlayer = this.game.players[seller.id];

            if (bPlayer.canAfford(tradePrice) && sPlayer.resources[resource] > 0) {
              bPlayer.spend(tradePrice);
              sPlayer.earn(tradePrice);
              bPlayer.addResource(resource, 1);
              sPlayer.removeResource(resource, 1);
              buyer.unitsTraded++;
              seller.unitsTraded++;
              this.tradeTimer = 0.5; // 1 trade per 0.5s while overlapping
              this.tradeFlash = 0.3;
              this.lastTradeMsg = `${bPlayer.name} buys from ${sPlayer.name} at $${tradePrice}`;
              this.audio.tradeComplete();

              // Auto-withdraw if out of resources/money
              if (sPlayer.resources[resource] <= 0) seller.withdrawn = true;
              if (!bPlayer.canAfford(this.storeFloor)) buyer.withdrawn = true;
              break; // one trade per tick
            }
          }
        }
        if (this.tradeTimer > 0) break; // only one trade per tick total
      }
    }

    // End conditions
    const allWithdrawn = this.auctionPlayers.every(a => a.withdrawn);
    const noBuyersOrSellers = this.auctionPlayers.filter(a => a.isBuyer && !a.withdrawn).length === 0 ||
                               this.auctionPlayers.filter(a => !a.isBuyer && !a.withdrawn).length === 0;

    if (this.timeRemaining <= 0 || allWithdrawn || noBuyersOrSellers) {
      this.endResourceAuction(resource);
    }
  }

  private getAITargetPrice(ap: AuctionPlayer, resource: Resource): number {
    const player = this.game.players[ap.id];
    if (ap.isBuyer) {
      // Buyers move down slowly; more aggressive if they need the resource badly
      const urgency = resource === Resource.Food && player.resources[resource] < 2 ? 0.6 : 0.45;
      return urgency;
    } else {
      // Sellers move up; hold out for better price if they're wealthy
      return player.money > 500 ? 0.6 : 0.5;
    }
  }

  private endResourceAuction(resource: Resource): void {
    // Unmatched players can trade with the store as fallback
    for (const ap of this.auctionPlayers) {
      if (ap.unitsTraded > 0) continue; // already traded with a player

      const player = this.game.players[ap.id];
      if (ap.isBuyer && player.canAfford(this.storeCeiling) && this.game.store.stock[resource] > 0) {
        player.spend(this.storeCeiling);
        player.addResource(resource, 1);
        this.game.store.stock[resource]--;
      } else if (!ap.isBuyer && player.resources[resource] > 0) {
        player.removeResource(resource, 1);
        player.earn(this.storeFloor);
        this.game.store.stock[resource]++;
      }
    }

    // Next resource or done
    this.currentResourceIndex++;
    if (this.currentResourceIndex < this.resources.length) {
      this.startResourceAuction();
    } else {
      this.onComplete();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const resource = this.resources[this.currentResourceIndex];
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Title
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = RESOURCE_COLORS[resource];
    ctx.fillText(`${resource.toUpperCase()} AUCTION`, CANVAS_WIDTH / 2, 35);

    // Resource index indicator
    ctx.font = '11px monospace';
    ctx.fillStyle = C64.GREY;
    const resLabels = [...this.resources].map((r, i) =>
      i === this.currentResourceIndex ? `[${r.toUpperCase()}]` : r.substring(0, 3)
    );
    ctx.fillText(resLabels.join('  '), CANVAS_WIDTH / 2, 52);

    ctx.fillStyle = C64.LIGHT_GREY;
    ctx.fillText(`Time: ${Math.max(0, Math.ceil(this.timeRemaining))}s  |  UP/DOWN: Set price  Q: Withdraw`, CANVAS_WIDTH / 2, 68);

    // Price axis
    const axisX = 70;
    const axisTop = 85;
    const axisBottom = 370;
    const axisH = axisBottom - axisTop;

    ctx.strokeStyle = C64.GREY;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(axisX, axisTop);
    ctx.lineTo(axisX, axisBottom);
    ctx.stroke();

    // Price labels
    ctx.textAlign = 'right';
    ctx.font = '10px monospace';
    for (let i = 0; i <= 5; i++) {
      const y = axisBottom - (i / 5) * axisH;
      const price = Math.round(this.storeFloor + (i / 5) * (this.storeCeiling - this.storeFloor));
      ctx.fillStyle = C64.DARK_GREY;
      ctx.fillText(`$${price}`, axisX - 5, y + 4);
      ctx.strokeStyle = C64.DARK_GREY;
      ctx.setLineDash([2, 6]);
      ctx.beginPath();
      ctx.moveTo(axisX + 2, y);
      ctx.lineTo(CANVAS_WIDTH - 30, y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Store floor line
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = C64.GREEN;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(axisX, axisBottom);
    ctx.lineTo(CANVAS_WIDTH - 30, axisBottom);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = C64.GREEN;
    ctx.font = '9px monospace';
    ctx.fillText(`Store buys: $${this.storeFloor}`, CANVAS_WIDTH - 150, axisBottom + 12);

    // Store ceiling line
    ctx.strokeStyle = C64.RED;
    ctx.beginPath();
    ctx.moveTo(axisX, axisTop);
    ctx.lineTo(CANVAS_WIDTH - 30, axisTop);
    ctx.stroke();
    ctx.fillStyle = C64.RED;
    ctx.fillText(`Store sells: $${this.storeCeiling}`, CANVAS_WIDTH - 150, axisTop - 4);
    ctx.setLineDash([]);
    ctx.lineWidth = 1;

    // Player positions
    const slotW = (CANVAS_WIDTH - 140) / this.game.playerCount;
    for (const ap of this.auctionPlayers) {
      const player = this.game.players[ap.id];
      const x = 90 + ap.id * slotW + slotW / 2;
      const y = axisBottom - ap.priceY * axisH;

      const color = ap.withdrawn ? C64.DARK_GREY : PLAYER_COLORS[ap.id];

      // Player rectangle
      ctx.fillStyle = color;
      ctx.fillRect(x - 24, y - 12, 48, 24);
      if (!ap.withdrawn) {
        ctx.strokeStyle = C64.WHITE;
        ctx.strokeRect(x - 24, y - 12, 48, 24);
      }

      // Name
      ctx.fillStyle = ap.withdrawn ? C64.GREY : C64.WHITE;
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(player.name.substring(0, 6), x, y + 3);

      // Role + units traded
      ctx.font = '9px monospace';
      if (ap.withdrawn) {
        ctx.fillStyle = C64.GREY;
        ctx.fillText(`DONE (${ap.unitsTraded})`, x, y + 20);
      } else {
        ctx.fillStyle = ap.isBuyer ? C64.CYAN : C64.ORANGE;
        const label = ap.isBuyer ? 'BUY' : 'SELL';
        ctx.fillText(`${label} (${ap.unitsTraded})`, x, y + 20);
      }

      // Resource count
      ctx.fillStyle = C64.LIGHT_GREY;
      ctx.font = '9px monospace';
      ctx.fillText(`has: ${player.resources[resource]}`, x, y - 18);
    }

    // Trade flash message
    if (this.tradeFlash > 0 && this.lastTradeMsg) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 12px monospace';
      ctx.fillStyle = C64.YELLOW;
      ctx.fillText(this.lastTradeMsg, CANVAS_WIDTH / 2, axisBottom + 35);
    }

    // Player money display at bottom
    ctx.textAlign = 'center';
    ctx.font = '10px monospace';
    for (let i = 0; i < this.game.players.length; i++) {
      const p = this.game.players[i];
      const x = 90 + i * slotW + slotW / 2;
      ctx.fillStyle = PLAYER_COLORS[i];
      ctx.fillText(`$${p.money}`, x, axisBottom + 52);
    }

    ctx.textAlign = 'left';
  }
}
