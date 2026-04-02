import { GameState } from '../core/StateMachine';
import { InputManager, Action } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/Constants';
import { C64, PLAYER_COLORS } from '../config/C64Palette';
import { SPECIES, SpeciesDef } from '../config/Species';
import { PlayerSetup } from '../model/GameState';

export class PlayerSetupState implements GameState {
  name = 'player_setup';
  private currentPlayer = 0;
  private speciesIndex = 0;
  private selections: PlayerSetup[] = [];
  private usedSpecies = new Set<number>();

  constructor(
    private playerCount: number,
    private humanPlayers: boolean[],
    private input: InputManager,
    private audio: AudioManager,
    private onComplete: (setups: PlayerSetup[]) => void,
  ) {}

  onEnter(): void {
    this.currentPlayer = 0;
    this.speciesIndex = 0;
    this.selections = [];
    this.usedSpecies.clear();

    // Auto-pick for AI players at the start
    this.autoPickIfAI();
  }

  private autoPickIfAI(): void {
    while (this.currentPlayer < this.playerCount && !this.humanPlayers[this.currentPlayer]) {
      this.pickNextAvailable();
    }
    if (this.currentPlayer >= this.playerCount) {
      this.onComplete(this.selections);
    }
  }

  private pickNextAvailable(): void {
    for (let i = 0; i < SPECIES.length; i++) {
      if (!this.usedSpecies.has(i)) {
        this.usedSpecies.add(i);
        this.selections.push({
          species: SPECIES[i],
          isHuman: this.humanPlayers[this.currentPlayer],
        });
        this.currentPlayer++;
        return;
      }
    }
  }

  update(dt: number): void {
    if (this.currentPlayer >= this.playerCount) return;

    if (this.input.isPressed(0, Action.Left)) {
      this.audio.menuNavigate();
      do {
        this.speciesIndex = (this.speciesIndex - 1 + SPECIES.length) % SPECIES.length;
      } while (this.usedSpecies.has(this.speciesIndex));
    }

    if (this.input.isPressed(0, Action.Right)) {
      this.audio.menuNavigate();
      do {
        this.speciesIndex = (this.speciesIndex + 1) % SPECIES.length;
      } while (this.usedSpecies.has(this.speciesIndex));
    }

    if (this.input.isPressed(0, Action.Confirm)) {
      this.audio.menuSelect();
      this.usedSpecies.add(this.speciesIndex);
      this.selections.push({
        species: SPECIES[this.speciesIndex],
        isHuman: this.humanPlayers[this.currentPlayer],
      });
      this.currentPlayer++;

      // Auto-pick remaining AI players
      this.autoPickIfAI();

      // Find next available species for human
      if (this.currentPlayer < this.playerCount) {
        while (this.usedSpecies.has(this.speciesIndex)) {
          this.speciesIndex = (this.speciesIndex + 1) % SPECIES.length;
        }
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.textAlign = 'center';
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = C64.WHITE;
    ctx.fillText('SELECT YOUR SPECIES', CANVAS_WIDTH / 2, 50);

    // Current player indicator
    const color = PLAYER_COLORS[this.currentPlayer] ?? C64.WHITE;
    ctx.fillStyle = color;
    ctx.font = '16px monospace';
    ctx.fillText(`PLAYER ${this.currentPlayer + 1}`, CANVAS_WIDTH / 2, 80);

    // Species display
    if (this.currentPlayer < this.playerCount) {
      const species = SPECIES[this.speciesIndex];

      ctx.fillStyle = C64.WHITE;
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`< ${species.name.toUpperCase()} >`, CANVAS_WIDTH / 2, 180);

      ctx.fillStyle = C64.LIGHT_GREY;
      ctx.font = '14px monospace';
      ctx.fillText(species.description, CANVAS_WIDTH / 2, 210);
      ctx.fillText(`Starting Money: $${species.startingMoney}`, CANVAS_WIDTH / 2, 240);

      // Draw a placeholder species shape
      ctx.fillStyle = color;
      ctx.fillRect(CANVAS_WIDTH / 2 - 24, 110, 48, 48);
    }

    // Already selected
    ctx.font = '12px monospace';
    for (let i = 0; i < this.selections.length; i++) {
      const sel = this.selections[i];
      ctx.fillStyle = PLAYER_COLORS[i];
      ctx.fillText(
        `P${i + 1}: ${sel.species.name} ${sel.isHuman ? '(HUMAN)' : '(CPU)'}`,
        CANVAS_WIDTH / 2,
        300 + i * 20,
      );
    }

    ctx.font = '10px monospace';
    ctx.fillStyle = C64.DARK_GREY;
    ctx.fillText('LEFT/RIGHT: Choose  SPACE: Confirm', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 20);

    ctx.textAlign = 'left';
  }
}
