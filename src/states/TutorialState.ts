import { GameState } from '../core/StateMachine';
import { InputManager, Action } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/Constants';
import { C64, RESOURCE_COLORS } from '../config/C64Palette';

interface TutorialStep {
  title: string;
  text: string[];
  highlight?: 'map' | 'store' | 'mule' | 'auction' | 'timer' | 'pub';
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: 'WELCOME TO PLANET IRATA!',
    text: [
      'You and your fellow colonists must build a',
      'thriving colony by developing the land.',
      '',
      'The player with the most wealth at the end wins!',
    ],
  },
  {
    title: 'STEP 1: CLAIM LAND',
    highlight: 'map',
    text: [
      'Each round starts with land selection.',
      'Use arrow keys to move the cursor over the map.',
      'Press SPACE to claim a plot.',
      '',
      'TIP: The center row is river - great for food!',
      'Mountains at the edges are rich in smithore.',
    ],
  },
  {
    title: 'STEP 2: VISIT THE COLONY STORE',
    highlight: 'store',
    text: [
      'After claiming land, you enter the development phase.',
      'Walk to the center tile (the town) and press SPACE.',
      '',
      'In the store you can:',
      '  - Buy a MULE robot worker ($100)',
      '  - Equip it for a resource type',
      '  - Visit the Pub to gamble for money',
    ],
  },
  {
    title: 'STEP 3: EQUIP YOUR MULE',
    highlight: 'mule',
    text: [
      'Each MULE must be equipped for one resource:',
      '',
      '  FOOD ($25)     - Keeps your colony fed',
      '  ENERGY ($50)   - Powers other MULEs',
      '  SMITHORE ($75) - Valuable ore to sell',
      '',
      'TIP: Start with food & energy - you need both!',
    ],
  },
  {
    title: 'STEP 4: INSTALL THE MULE',
    highlight: 'mule',
    text: [
      'Exit the store, walk to one of YOUR land plots,',
      'and press SPACE to install the MULE.',
      '',
      'The MULE will then produce resources each round.',
      '',
      'WARNING: Placing on unowned land loses the MULE!',
    ],
  },
  {
    title: 'STEP 5: WATCH THE TIMER!',
    highlight: 'timer',
    text: [
      'A timer bar at the top shrinks during your turn.',
      'When it runs out, your turn ends.',
      '',
      'IMPORTANT: The timer shrinks FASTER if you',
      'stand still! Keep moving to save time.',
    ],
  },
  {
    title: 'STEP 6: PRODUCTION',
    text: [
      'After all players take their turns, your MULEs',
      'produce resources automatically.',
      '',
      '- Each MULE needs 1 energy to operate',
      '- 1 food is consumed per player per round',
      '- Matching terrain + equipment = best output',
      '  (e.g., food MULE on river = 4 food)',
    ],
  },
  {
    title: 'STEP 7: TRADING',
    highlight: 'auction',
    text: [
      'After production, trade resources in the auction.',
      '',
      'Buyers start high, sellers start low.',
      'Move UP/DOWN to adjust your price.',
      'When buyer and seller prices meet - TRADE!',
      '',
      'Leftover players trade with the colony store.',
    ],
  },
  {
    title: 'THE PUB GAMBLE',
    highlight: 'pub',
    text: [
      'During development, visit the Pub to gamble',
      'your remaining time for bonus money.',
      '',
      'More time left = bigger possible payout!',
      'But visiting the Pub ENDS your turn.',
      '',
      'TIP: Visit the Pub when your time is almost up.',
    ],
  },
  {
    title: 'READY TO PLAY!',
    text: [
      'Thats everything you need to get started!',
      '',
      'Remember:',
      '  - Diversify your resources early',
      '  - Food & energy are essentials',
      '  - Trade smart in auctions',
      '  - Press H anytime for help',
      '',
      'Press SPACE to begin your adventure!',
    ],
  },
];

export class TutorialState implements GameState {
  name = 'tutorial';
  private stepIndex = 0;
  private animTime = 0;

  constructor(
    private input: InputManager,
    private audio: AudioManager,
    private onComplete: () => void,
  ) {}

  update(dt: number): void {
    this.animTime += dt;

    if (this.input.isPressed(0, Action.Confirm) || this.input.isPressed(0, Action.Right)) {
      this.audio.menuNavigate();
      this.stepIndex++;
      this.animTime = 0;
      if (this.stepIndex >= TUTORIAL_STEPS.length) {
        this.onComplete();
      }
    }

    if (this.input.isPressed(0, Action.Left)) {
      if (this.stepIndex > 0) {
        this.stepIndex--;
        this.animTime = 0;
        this.audio.menuNavigate();
      }
    }

    if (this.input.isPressed(0, Action.Cancel)) {
      this.audio.menuSelect();
      this.onComplete();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64.BLACK;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const step = TUTORIAL_STEPS[this.stepIndex];
    if (!step) return;

    // Draw illustration based on highlight
    this.drawIllustration(ctx, step.highlight);

    // Title
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px monospace';
    ctx.fillStyle = C64.YELLOW;
    ctx.fillText(step.title, CANVAS_WIDTH / 2, 50);

    // Step indicator
    ctx.font = '11px monospace';
    ctx.fillStyle = C64.GREY;
    ctx.fillText(`${this.stepIndex + 1} / ${TUTORIAL_STEPS.length}`, CANVAS_WIDTH / 2, 72);

    // Progress bar
    const barW = 200;
    const barX = (CANVAS_WIDTH - barW) / 2;
    ctx.fillStyle = C64.DARK_GREY;
    ctx.fillRect(barX, 78, barW, 3);
    ctx.fillStyle = C64.CYAN;
    ctx.fillRect(barX, 78, barW * ((this.stepIndex + 1) / TUTORIAL_STEPS.length), 3);

    // Text content
    ctx.textAlign = 'left';
    ctx.font = '13px monospace';
    const textX = 80;
    let textY = 260;

    for (const line of step.text) {
      if (line.startsWith('  ')) {
        // Indented lines get resource colors
        if (line.includes('FOOD')) ctx.fillStyle = RESOURCE_COLORS.food;
        else if (line.includes('ENERGY')) ctx.fillStyle = RESOURCE_COLORS.energy;
        else if (line.includes('SMITHORE')) ctx.fillStyle = RESOURCE_COLORS.smithore;
        else if (line.includes('CRYSTITE')) ctx.fillStyle = RESOURCE_COLORS.crystite;
        else ctx.fillStyle = C64.LIGHT_GREY;
      } else if (line.startsWith('TIP:') || line.startsWith('WARNING:') || line.startsWith('IMPORTANT:')) {
        ctx.fillStyle = C64.YELLOW;
      } else if (line === '') {
        textY += 8;
        continue;
      } else {
        ctx.fillStyle = C64.WHITE;
      }
      ctx.fillText(line, textX, textY);
      textY += 18;
    }

    // Navigation
    ctx.textAlign = 'center';
    ctx.font = '11px monospace';
    ctx.fillStyle = C64.DARK_GREY;
    ctx.fillText('SPACE/RIGHT: Next  LEFT: Back  Q: Skip tutorial', CANVAS_WIDTH / 2, CANVAS_HEIGHT - 15);

    ctx.textAlign = 'left';
  }

  private drawIllustration(ctx: CanvasRenderingContext2D, highlight?: string): void {
    const cx = CANVAS_WIDTH / 2;
    const iy = 150;

    switch (highlight) {
      case 'map': {
        // Draw mini map grid
        for (let col = 0; col < 9; col++) {
          for (let row = 0; row < 3; row++) {
            const x = cx - 130 + col * 30;
            const y = iy - 30 + row * 25;
            const isRiver = row === 1;
            const isMountain = row === 0 || row === 2;
            ctx.fillStyle = isRiver ? C64.LIGHT_BLUE : isMountain ? C64.BROWN : C64.GREEN;
            ctx.fillRect(x, y, 28, 23);
            ctx.strokeStyle = C64.DARK_GREY;
            ctx.strokeRect(x, y, 28, 23);
          }
        }
        // Cursor animation
        const blinkCol = Math.floor(this.animTime * 2) % 9;
        ctx.strokeStyle = C64.WHITE;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 2]);
        ctx.strokeRect(cx - 130 + blinkCol * 30 - 1, iy - 31, 30, 25);
        ctx.setLineDash([]);
        ctx.lineWidth = 1;
        break;
      }
      case 'store': {
        // Draw store building
        ctx.fillStyle = C64.LIGHT_GREY;
        ctx.fillRect(cx - 50, iy - 35, 100, 60);
        ctx.fillStyle = C64.DARK_GREY;
        ctx.strokeRect(cx - 50, iy - 35, 100, 60);
        ctx.fillStyle = C64.BLACK;
        ctx.fillRect(cx - 10, iy, 20, 25);
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = C64.WHITE;
        ctx.fillText('COLONY STORE', cx, iy - 20);
        ctx.textAlign = 'left';
        break;
      }
      case 'mule': {
        // Draw MULE sprite
        ctx.fillStyle = C64.LIGHT_GREY;
        ctx.fillRect(cx - 20, iy - 10, 40, 25);
        ctx.fillRect(cx - 28, iy - 18, 14, 12);
        // Resource colors cycling
        const colors = [RESOURCE_COLORS.food, RESOURCE_COLORS.energy, RESOURCE_COLORS.smithore];
        const ci = Math.floor(this.animTime * 1.5) % 3;
        ctx.fillStyle = colors[ci];
        ctx.fillRect(cx - 8, iy - 6, 10, 10);
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = C64.WHITE;
        ctx.fillText('M.U.L.E.', cx, iy + 30);
        ctx.textAlign = 'left';
        break;
      }
      case 'auction': {
        // Draw price axis with buyer/seller
        const axisX = cx - 80;
        const axisH = 80;
        ctx.strokeStyle = C64.WHITE;
        ctx.beginPath();
        ctx.moveTo(axisX, iy - axisH / 2);
        ctx.lineTo(axisX, iy + axisH / 2);
        ctx.stroke();

        // Buyer (top, moving down)
        const buyY = iy - axisH / 2 + Math.sin(this.animTime) * 15 + 20;
        ctx.fillStyle = C64.LIGHT_BLUE;
        ctx.fillRect(axisX + 20, buyY - 8, 60, 16);
        ctx.fillStyle = C64.WHITE;
        ctx.font = '9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BUYER', axisX + 50, buyY + 3);

        // Seller (bottom, moving up)
        const sellY = iy + axisH / 2 - Math.sin(this.animTime) * 15 - 20;
        ctx.fillStyle = C64.ORANGE;
        ctx.fillRect(axisX + 20, sellY - 8, 60, 16);
        ctx.fillStyle = C64.WHITE;
        ctx.fillText('SELLER', axisX + 50, sellY + 3);
        ctx.textAlign = 'left';
        break;
      }
      case 'timer': {
        // Draw shrinking timer bar
        const barW = 260;
        const barX = cx - barW / 2;
        ctx.fillStyle = C64.DARK_GREY;
        ctx.fillRect(barX, iy, barW, 12);
        const pct = 0.5 + Math.sin(this.animTime * 0.8) * 0.4;
        ctx.fillStyle = pct > 0.5 ? C64.GREEN : pct > 0.2 ? C64.YELLOW : C64.RED;
        ctx.fillRect(barX, iy, barW * pct, 12);
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = C64.WHITE;
        ctx.fillText('TIME REMAINING', cx, iy - 8);
        ctx.fillStyle = C64.YELLOW;
        ctx.fillText(pct < 0.3 ? 'MOVE! Timer shrinks faster when idle!' : '', cx, iy + 28);
        ctx.textAlign = 'left';
        break;
      }
      case 'pub': {
        // Draw pub building
        ctx.fillStyle = C64.ORANGE;
        ctx.fillRect(cx - 45, iy - 30, 90, 55);
        ctx.strokeStyle = C64.BROWN;
        ctx.strokeRect(cx - 45, iy - 30, 90, 55);
        ctx.fillStyle = C64.BLACK;
        ctx.fillRect(cx - 8, iy + 2, 16, 23);
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = C64.WHITE;
        ctx.fillText('PUB', cx, iy - 15);
        // Money animation
        const moneyY = iy - 35 - Math.abs(Math.sin(this.animTime * 3)) * 15;
        ctx.fillStyle = C64.YELLOW;
        ctx.fillText('$$$', cx, moneyY);
        ctx.textAlign = 'left';
        break;
      }
      default: {
        // Default: M.U.L.E. logo area
        ctx.textAlign = 'center';
        ctx.font = 'bold 36px monospace';
        const glow = Math.sin(this.animTime * 3) * 0.3 + 0.7;
        ctx.shadowColor = C64.YELLOW;
        ctx.shadowBlur = 15 * glow;
        ctx.fillStyle = C64.YELLOW;
        ctx.fillText('M.U.L.E.', cx, iy + 5);
        ctx.shadowBlur = 0;
        ctx.textAlign = 'left';
      }
    }
  }
}
