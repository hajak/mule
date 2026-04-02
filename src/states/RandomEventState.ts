import { GameState } from '../core/StateMachine';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/Constants';
import { C64 } from '../config/C64Palette';
import { MuleGameState } from '../model/GameState';
import { AudioManager } from '../core/AudioManager';
import { drawEvent, GameEvent } from '../model/EventDeck';
import { Resource } from '../config/ResourceTypes';

export class RandomEventState implements GameState {
  name = 'random_event';
  private event: GameEvent | null = null;
  private elapsed = 0;
  private effectDescription = '';

  constructor(
    private game: MuleGameState,
    private audio: AudioManager,
    private onComplete: () => void,
  ) {}

  onEnter(): void {
    this.event = drawEvent(this.game.round);
    this.elapsed = 0;

    if (!this.event) {
      this.onComplete();
      return;
    }

    this.applyEvent(this.event);
    this.audio.randomEvent(this.event.isGood);
  }

  private applyEvent(event: GameEvent): void {
    const eff = event.effect;

    if (event.isGlobal) {
      this.applyGlobalEvent(event);
      return;
    }

    // Player-specific event
    const target = event.applyToWorst
      ? this.game.getWorstPlayer()
      : this.game.getBestPlayer();

    if (eff.type === 'resource') {
      target.addResource(eff.resource, eff.amount);
      if (target.resources[eff.resource] < 0) {
        target.resources[eff.resource] = 0;
      }
      const sign = eff.amount > 0 ? '+' : '';
      this.effectDescription = `${target.name}: ${sign}${eff.amount} ${eff.resource}`;
    } else if (eff.type === 'money') {
      if (eff.amount > 0) {
        target.earn(eff.amount);
      } else {
        target.money = Math.max(0, target.money + eff.amount);
      }
      const sign = eff.amount > 0 ? '+' : '';
      this.effectDescription = `${target.name}: ${sign}$${eff.amount}`;
    } else if (eff.type === 'mule_runaway') {
      // Random player loses a MULE
      const plots = this.game.map.getPlayerPlots(target.id).filter(p => p.hasMule);
      if (plots.length > 0) {
        const plot = plots[Math.floor(Math.random() * plots.length)];
        plot.muleEquipment = null;
        this.game.store.returnMule();
        this.effectDescription = `${target.name} lost a MULE at (${plot.col},${plot.row})!`;
      } else {
        this.effectDescription = `${target.name} had no MULEs to lose.`;
      }
    }
  }

  private applyGlobalEvent(event: GameEvent): void {
    const eff = event.effect;

    if (eff.type === 'resource') {
      // Affect all players
      for (const player of this.game.players) {
        player.addResource(eff.resource, eff.amount);
        if (player.resources[eff.resource] < 0) {
          player.resources[eff.resource] = 0;
        }
      }
      const sign = eff.amount > 0 ? '+' : '';
      this.effectDescription = `All players: ${sign}${eff.amount} ${eff.resource}`;
    } else if (eff.type === 'store_fire') {
      // Destroy some store supplies
      this.game.store.stock.food = Math.max(0, this.game.store.stock.food - 4);
      this.game.store.stock.energy = Math.max(0, this.game.store.stock.energy - 4);
      this.game.store.stock.smithore = Math.max(0, this.game.store.stock.smithore - 2);
      this.effectDescription = 'Store lost food, energy, and smithore supplies!';
    } else if (eff.type === 'none' && event.text.includes('ACID RAIN')) {
      // Acid rain: +2 food, -2 energy for all
      for (const player of this.game.players) {
        player.addResource(Resource.Food, 2);
        player.resources[Resource.Energy] = Math.max(0, player.resources[Resource.Energy] - 2);
      }
      this.effectDescription = 'All players: +2 food, -2 energy';
    } else if (eff.type === 'production_mult') {
      // Production multiplier — noted for display only
      // (actual production modification would need to be tracked in game state
      //  and applied during ProductionState — simplified here as resource loss)
      for (const player of this.game.players) {
        const smithoreLoss = Math.floor(player.resources[Resource.Smithore] * 0.3);
        player.resources[Resource.Smithore] = Math.max(0, player.resources[Resource.Smithore] - smithoreLoss);
      }
      this.effectDescription = 'All mining yields reduced!';
    } else {
      this.effectDescription = 'The colony feels the effects...';
    }
  }

  update(dt: number): void {
    this.elapsed += dt;
    if (this.elapsed >= 3.5) {
      this.onComplete();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.event) return;

    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';

    // Event type banner
    ctx.font = 'bold 16px monospace';
    if (this.event.isGlobal) {
      ctx.fillStyle = C64.RED;
      ctx.fillText('COLONY EVENT', CANVAS_WIDTH / 2, 100);
    } else {
      ctx.fillStyle = this.event.isGood ? C64.GREEN : C64.RED;
      ctx.fillText(this.event.isGood ? 'GOOD NEWS!' : 'BAD NEWS!', CANVAS_WIDTH / 2, 100);
    }

    // Event description
    ctx.font = '14px monospace';
    ctx.fillStyle = C64.WHITE;

    // Word-wrap the event text
    const words = this.event.text.split(' ');
    let line = '';
    let y = 150;
    for (const word of words) {
      const test = line + (line ? ' ' : '') + word;
      if (ctx.measureText(test).width > CANVAS_WIDTH - 80) {
        ctx.fillText(line, CANVAS_WIDTH / 2, y);
        line = word;
        y += 22;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, CANVAS_WIDTH / 2, y);

    // Effect
    ctx.fillStyle = C64.YELLOW;
    ctx.font = '13px monospace';
    ctx.fillText(this.effectDescription, CANVAS_WIDTH / 2, 260);

    // Global indicator
    if (this.event.isGlobal) {
      ctx.fillStyle = C64.GREY;
      ctx.font = '11px monospace';
      ctx.fillText('(Affects all colonists)', CANVAS_WIDTH / 2, 290);
    }

    ctx.textAlign = 'left';
  }
}
