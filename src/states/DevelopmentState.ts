import { GameState } from '../core/StateMachine';
import { InputManager, Action } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, DEV_TIME_BASE_SEC, DEV_TIME_MIN_SEC,
  MULE_BASE_COST, EQUIP_COST, PUB_BONUS_MAX, TILE_W, TILE_H, MAP_OFFSET_X, MAP_OFFSET_Y,
  GRID_COLS, GRID_ROWS,
} from '../config/Constants';
import { C64 } from '../config/C64Palette';
import { Resource, ALL_RESOURCES, STANDARD_RESOURCES } from '../config/ResourceTypes';
import { RESOURCE_COLORS } from '../config/C64Palette';
import { MuleGameState } from '../model/GameState';
import { Player } from '../model/Player';
import { renderMap } from '../rendering/MapRenderer';
import { renderHUD, renderTimerBar } from '../rendering/HUDRenderer';
import { randInt } from '../utils/Random';

type DevMode = 'map' | 'store' | 'pub';

export class DevelopmentState implements GameState {
  name = 'development';
  private timeRemaining: number;
  private maxTime: number;
  private mode: DevMode = 'map';
  private hasMule = false;
  private muleEquipment: Resource | null = null;
  private playerCol: number;
  private playerRow: number;
  private moveDelay = 0;
  private wampusCol = -1; // Wampus hunt: random mountain tile
  private wampusRow = -1;
  private wampusCaught = false;
  private storeMenuIndex = 0;
  private message = '';
  private messageTimer = 0;
  private idleTime = 0;
  private finished = false;

  constructor(
    private game: MuleGameState,
    private playerId: number,
    private input: InputManager,
    private audio: AudioManager,
    private onComplete: () => void,
  ) {
    // Food affects development time (matches original):
    // Enough food = full time, 1 short = 75%, 2 short = 33%, 0 food = minimal
    const player = this.player;
    const foodNeeded = 3; // units needed for full time
    const foodHave = Math.min(player.resources[Resource.Food], foodNeeded);
    const shortage = foodNeeded - foodHave;
    let timeMult = 1.0;
    if (shortage === 1) timeMult = 0.75;
    else if (shortage === 2) timeMult = 0.33;
    else if (shortage >= 3) timeMult = 0.15;
    this.maxTime = Math.max(DEV_TIME_MIN_SEC, DEV_TIME_BASE_SEC * timeMult);
    this.timeRemaining = this.maxTime;
    this.playerCol = 4; // Start in town
    this.playerRow = 2;
  }

  private get player(): Player {
    return this.game.players[this.playerId];
  }

  onEnter(): void {
    this.message = `${this.player.name}'s turn`;
    this.messageTimer = 1.5;

    // Wampus hunt: spawn on a random mountain tile (once per turn, human only)
    if (this.player.isHuman && Math.random() < 0.3) {
      const mountains = this.game.map.getUnownedPlots()
        .filter(p => p.terrain.startsWith('mountain'));
      if (mountains.length > 0) {
        const m = mountains[randInt(0, mountains.length - 1)];
        this.wampusCol = m.col;
        this.wampusRow = m.row;
      }
    }
  }

  private showMessage(msg: string, duration = 2): void {
    this.message = msg;
    this.messageTimer = duration;
  }

  private finishTurn(): void {
    if (this.finished) return;
    this.finished = true;
    // Return un-placed MULE to store
    if (this.hasMule) {
      this.game.store.returnMule();
      this.hasMule = false;
      this.showMessage('MULE returned to store');
    }
    this.onComplete();
  }

  update(dt: number): void {
    if (this.finished) return;

    // Timer
    const isIdle = !this.input.isDown(0, Action.Up) && !this.input.isDown(0, Action.Down) &&
                   !this.input.isDown(0, Action.Left) && !this.input.isDown(0, Action.Right);
    if (isIdle) {
      this.idleTime += dt;
    } else {
      this.idleTime = 0;
    }

    // Timer shrinks faster when idle
    const shrinkRate = 1 + (this.idleTime > 2 ? 1 : 0);
    this.timeRemaining -= dt * shrinkRate;

    if (this.timeRemaining <= 0) {
      this.finishTurn();
      return;
    }

    this.messageTimer -= dt;
    this.moveDelay -= dt;

    // AI auto-play
    if (!this.player.isHuman) {
      this.aiTurn(dt);
      return;
    }

    if (this.mode === 'map') {
      this.updateMap(dt);
    } else if (this.mode === 'store') {
      this.updateStore(dt);
    } else if (this.mode === 'pub') {
      this.visitPub();
    }
  }

  private aiTurn(dt: number): void {
    // Simple AI: buy a MULE, equip for best terrain, place it, then finish
    if (!this.hasMule && this.game.store.hasMules() && this.player.canAfford(MULE_BASE_COST + 25)) {
      this.game.store.buyMule();
      this.player.spend(MULE_BASE_COST);
      this.hasMule = true;
      // Equip for food if has river, else energy
      const plots = this.game.map.getPlayerPlots(this.playerId).filter(p => !p.hasMule);
      if (plots.length > 0) {
        const riverPlot = plots.find(p => p.terrain === 'river');
        const equipment = riverPlot ? Resource.Food : Resource.Energy;
        const cost = EQUIP_COST[equipment];
        if (this.player.canAfford(cost)) {
          this.player.spend(cost);
          this.muleEquipment = equipment;
          // Place on best plot
          const target = riverPlot ?? plots[0];
          target.muleEquipment = this.muleEquipment;
          this.hasMule = false;
          this.muleEquipment = null;
        }
      }
    }
    this.timeRemaining -= dt * 10; // AI finishes quickly
    if (this.timeRemaining < this.maxTime * 0.3) {
      this.finishTurn();
    }
  }

  private updateMap(dt: number): void {
    if (this.moveDelay > 0) return;

    if (this.input.isPressed(0, Action.Left)) {
      this.playerCol = Math.max(0, this.playerCol - 1);
      this.moveDelay = 0.15;
    }
    if (this.input.isPressed(0, Action.Right)) {
      this.playerCol = Math.min(GRID_COLS - 1, this.playerCol + 1);
      this.moveDelay = 0.15;
    }
    if (this.input.isPressed(0, Action.Up)) {
      this.playerRow = Math.max(0, this.playerRow - 1);
      this.moveDelay = 0.15;
    }
    if (this.input.isPressed(0, Action.Down)) {
      this.playerRow = Math.min(GRID_ROWS - 1, this.playerRow + 1);
      this.moveDelay = 0.15;
    }

    // Wampus hunt: catch it by walking onto the tile
    if (!this.wampusCaught && this.wampusCol >= 0 &&
        this.playerCol === this.wampusCol && this.playerRow === this.wampusRow) {
      this.wampusCaught = true;
      // Payout scales with round: $100 (r1-3), $200 (r4-7), $300 (r8-11), $400 (r12)
      const round = this.game.round;
      const payout = round <= 3 ? 100 : round <= 7 ? 200 : round <= 11 ? 300 : 400;
      this.player.earn(payout);
      this.audio.mulePurchase(); // reuse a cheerful sound
      this.showMessage(`You caught the Wampus! +$${payout}`, 3);
      this.wampusCol = -1;
      this.wampusRow = -1;
    }

    if (this.input.isPressed(0, Action.Confirm)) {
      const plot = this.game.map.getPlot(this.playerCol, this.playerRow);
      if (!plot) return;

      if (plot.isTown) {
        this.mode = 'store';
        this.storeMenuIndex = 0;
        this.audio.menuSelect();
        return;
      }

      // Try to place MULE
      if (this.hasMule && this.muleEquipment && plot.owner === this.playerId && !plot.hasMule) {
        plot.muleEquipment = this.muleEquipment;
        this.hasMule = false;
        this.muleEquipment = null;
        this.audio.mulePlaced();
        this.showMessage('MULE installed!');
      } else if (this.hasMule && plot.owner !== this.playerId) {
        // MULE escapes on unowned land!
        this.hasMule = false;
        this.muleEquipment = null;
        this.game.store.returnMule();
        this.audio.muleEscaped();
        this.showMessage('Your MULE escaped!');
      } else if (!this.hasMule) {
        this.showMessage(plot.isOwned ? `${this.game.players[plot.owner!].name}'s land` : 'Unclaimed land');
      }
    }
  }

  private updateStore(dt: number): void {
    const resources = this.game.config.hasCrystite ? ALL_RESOURCES : STANDARD_RESOURCES;
    const menuItems = ['BUY MULE', ...resources.map(r => `EQUIP: ${r.toUpperCase()}`), 'PUB', 'EXIT TOWN'];
    const maxIndex = menuItems.length - 1;

    if (this.input.isPressed(0, Action.Up)) {
      this.storeMenuIndex = Math.max(0, this.storeMenuIndex - 1);
      this.audio.menuNavigate();
    }
    if (this.input.isPressed(0, Action.Down)) {
      this.storeMenuIndex = Math.min(maxIndex, this.storeMenuIndex + 1);
      this.audio.menuNavigate();
    }

    if (this.input.isPressed(0, Action.Confirm)) {
      if (this.storeMenuIndex === 0) {
        // Buy MULE
        if (this.hasMule) {
          this.showMessage('Already have a MULE!');
          this.audio.invalidAction();
        } else if (!this.game.store.hasMules()) {
          this.showMessage('No MULEs in stock!');
          this.audio.invalidAction();
        } else if (!this.player.canAfford(MULE_BASE_COST)) {
          this.showMessage('Not enough money!');
          this.audio.invalidAction();
        } else {
          this.game.store.buyMule();
          this.player.spend(MULE_BASE_COST);
          this.hasMule = true;
          this.audio.mulePurchase();
          this.showMessage(`Bought MULE for $${MULE_BASE_COST}`);
        }
      } else if (this.storeMenuIndex <= resources.length) {
        // Equip MULE
        const resource = resources[this.storeMenuIndex - 1];
        const cost = EQUIP_COST[resource];
        if (!this.hasMule) {
          this.showMessage('Buy a MULE first!');
          this.audio.invalidAction();
        } else if (!this.player.canAfford(cost)) {
          this.showMessage('Not enough money!');
          this.audio.invalidAction();
        } else {
          this.player.spend(cost);
          this.muleEquipment = resource;
          this.audio.muleEquip();
          this.showMessage(`Equipped for ${resource} ($${cost})`);
        }
      } else if (this.storeMenuIndex === resources.length + 1) {
        // Pub
        this.visitPub();
      } else {
        // Exit town
        this.mode = 'map';
        this.audio.menuSelect();
      }
    }

    if (this.input.isPressed(0, Action.Cancel)) {
      this.mode = 'map';
      this.audio.menuSelect();
    }
  }

  private visitPub(): void {
    // Original mechanic: payout scales with remaining time AND round number
    // Max payout increases each round (up to $250 in round 12)
    const roundMultiplier = Math.min(this.game.round / this.game.maxRounds, 1);
    const timeFraction = this.timeRemaining / this.maxTime;
    const maxBonus = Math.floor(PUB_BONUS_MAX * roundMultiplier * timeFraction);
    const bonus = randInt(Math.floor(maxBonus * 0.1), Math.max(1, maxBonus));
    this.player.earn(bonus);
    const won = bonus > maxBonus / 2;
    this.audio.pubGamble(won);
    this.showMessage(`Pub gamble: won $${bonus}!`);
    this.mode = 'map';

    // Visiting pub ends the turn
    setTimeout(() => this.finishTurn(), 1000);
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (this.mode === 'store') {
      this.renderStore(ctx);
    } else {
      this.renderMapView(ctx);
    }

    renderTimerBar(ctx, this.timeRemaining, this.maxTime);
    renderHUD(ctx, this.game.players, this.playerId, this.game.round, this.game.maxRounds,
      this.messageTimer > 0 ? this.message : undefined);
  }

  private renderMapView(ctx: CanvasRenderingContext2D): void {
    renderMap(ctx, this.game.map);

    // Draw Wampus (small dark pixel on mountain tile)
    if (!this.wampusCaught && this.wampusCol >= 0) {
      const wx = MAP_OFFSET_X + this.wampusCol * TILE_W + TILE_W / 2;
      const wy = MAP_OFFSET_Y + this.wampusRow * TILE_H + TILE_H / 2;
      ctx.fillStyle = C64.DARK_GREY;
      ctx.fillRect(wx - 3, wy - 3, 6, 6);
    }

    // Draw player position
    const px = MAP_OFFSET_X + this.playerCol * TILE_W + TILE_W / 2;
    const py = MAP_OFFSET_Y + this.playerRow * TILE_H + TILE_H / 2;

    ctx.fillStyle = this.player.color;
    ctx.fillRect(px - 8, py - 12, 16, 24);
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(px - 6, py - 10, 12, 8); // head

    // MULE following
    if (this.hasMule) {
      const muleColor = this.muleEquipment ? RESOURCE_COLORS[this.muleEquipment] : C64.GREY;
      ctx.fillStyle = muleColor;
      ctx.fillRect(px + 14, py - 4, 18, 12);
      ctx.fillRect(px + 10, py - 8, 8, 6);

      ctx.font = '8px monospace';
      ctx.fillStyle = C64.WHITE;
      ctx.fillText('MULE', px + 12, py + 20);
    }
  }

  private renderStore(ctx: CanvasRenderingContext2D): void {
    const resources = this.game.config.hasCrystite ? [...ALL_RESOURCES] : [...STANDARD_RESOURCES];
    const menuItems = [
      `BUY MULE ($${MULE_BASE_COST}) [${this.game.store.muleCount} left]`,
      ...resources.map(r => `EQUIP: ${r.toUpperCase()} ($${EQUIP_COST[r]})`),
      'VISIT PUB (ends turn)',
      'EXIT TOWN',
    ];

    ctx.textAlign = 'center';
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = C64.WHITE;
    ctx.fillText('COLONY STORE', CANVAS_WIDTH / 2, 90);

    ctx.font = '12px monospace';
    ctx.fillStyle = C64.LIGHT_GREY;
    ctx.fillText(`Money: $${this.player.money}`, CANVAS_WIDTH / 2, 115);
    if (this.hasMule) {
      const eqLabel = this.muleEquipment ? `equipped: ${this.muleEquipment}` : 'unequipped';
      ctx.fillStyle = C64.YELLOW;
      ctx.fillText(`MULE (${eqLabel})`, CANVAS_WIDTH / 2, 135);
    }

    for (let i = 0; i < menuItems.length; i++) {
      const y = 170 + i * 28;
      ctx.font = '14px monospace';
      ctx.fillStyle = i === this.storeMenuIndex ? C64.YELLOW : C64.LIGHT_GREY;
      if (i === this.storeMenuIndex) {
        ctx.fillText(`> ${menuItems[i]} <`, CANVAS_WIDTH / 2, y);
      } else {
        ctx.fillText(menuItems[i], CANVAS_WIDTH / 2, y);
      }
    }

    ctx.textAlign = 'left';
  }
}
