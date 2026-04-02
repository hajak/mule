import { GameState } from '../core/StateMachine';
import { InputManager, Action } from '../core/InputManager';
import { AudioManager } from '../core/AudioManager';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../config/Constants';
import { C64 } from '../config/C64Palette';

const HELP_PAGES = [
  {
    title: 'HOW TO PLAY M.U.L.E.',
    sections: [
      {
        heading: 'OVERVIEW',
        lines: [
          'You are a colonist on planet Irata! Compete with',
          'other players to build the most profitable colony.',
          'Buy land, install MULEs to produce resources, and',
          'trade with other players to maximize your wealth.',
        ],
      },
      {
        heading: 'CONTROLS',
        lines: [
          'Arrow Keys / WASD .... Move / Navigate',
          'Space / Enter ........ Confirm / Select',
          'Q / Backspace ........ Cancel / Pass',
          'H / F1 ............... Toggle this help',
          'Escape ............... Pause',
        ],
      },
      {
        heading: 'GAME FLOW',
        lines: [
          'Each round has these phases:',
          '  1. Land Selection - Claim a plot of land',
          '  2. Development   - Buy & place MULEs',
          '  3. Production    - MULEs generate resources',
          '  4. Auction       - Trade resources with others',
          'The player with the highest net worth wins!',
        ],
      },
    ],
  },
  {
    title: 'LAND & TERRAIN',
    sections: [
      {
        heading: 'TERRAIN TYPES',
        lines: [
          'River (center row) ... Best for FOOD production',
          'Plains ............... Best for ENERGY production',
          'Mountains (1 peak) ... Some SMITHORE',
          'Mountains (2 peaks) .. Good SMITHORE',
          'Mountains (3 peaks) .. Best SMITHORE & CRYSTITE',
        ],
      },
      {
        heading: 'LAND SELECTION',
        lines: [
          'Each round you pick one plot of unclaimed land.',
          'Worst-scoring player picks first (catch-up).',
          'Press Q to pass if you dont want land.',
          'Your land is shown with a colored border.',
        ],
      },
      {
        heading: 'ADJACENCY BONUS',
        lines: [
          'Plots next to your other plots with the same',
          'MULE type get a production bonus! Try to cluster',
          'your food MULEs together on the river.',
        ],
      },
    ],
  },
  {
    title: 'MULES & RESOURCES',
    sections: [
      {
        heading: 'WHAT IS A MULE?',
        lines: [
          'A M.U.L.E. (Multiple Use Labor Element) is a',
          'robot worker that you install on your land to',
          'produce resources. Each MULE is equipped for',
          'one resource type.',
        ],
      },
      {
        heading: 'BUYING & EQUIPPING',
        lines: [
          'In the Development phase, enter the town (center)',
          'and visit the Colony Store:',
          '  Buy MULE ........... $100',
          '  Equip for Food ..... $25',
          '  Equip for Energy ... $50',
          '  Equip for Smithore . $75',
          '  Equip for Crystite . $100 (Tournament only)',
        ],
      },
      {
        heading: 'PLACING A MULE',
        lines: [
          'After equipping, exit town and walk to YOUR',
          'land plot. Press Space to install the MULE.',
          'WARNING: If you place on unowned land, the',
          'MULE escapes and youll lose it!',
        ],
      },
    ],
  },
  {
    title: 'RESOURCES & ECONOMY',
    sections: [
      {
        heading: 'FOUR RESOURCES',
        lines: [
          'FOOD ..... Needed each round. Low food = less',
          '           development time next round.',
          'ENERGY ... Powers your MULEs. No energy = no',
          '           production from that MULE.',
          'SMITHORE . Valuable metal ore. Sells well at',
          '           the store and in auctions.',
          'CRYSTITE . Rare crystal (Tournament mode only).',
          '           Highest value but unpredictable.',
        ],
      },
      {
        heading: 'PRODUCTION',
        lines: [
          'Each round, your equipped MULEs produce based',
          'on terrain match. River + Food MULE = 4 food.',
          'Each active MULE consumes 1 energy per round.',
          '1 food is consumed per player per round.',
        ],
      },
    ],
  },
  {
    title: 'TRADING & STRATEGY',
    sections: [
      {
        heading: 'AUCTION',
        lines: [
          'After production, players trade each resource.',
          'Sellers start at the bottom (low price).',
          'Buyers start at the top (high price).',
          'Move UP to raise price, DOWN to lower it.',
          'When buyer meets seller, a trade happens!',
          'Unmatched players trade with the store.',
        ],
      },
      {
        heading: 'THE PUB',
        lines: [
          'Visit the Pub during development to gamble',
          'your remaining time for bonus money.',
          'More time left = bigger potential payout.',
          'But visiting the Pub ends your turn!',
        ],
      },
      {
        heading: 'WINNING STRATEGY',
        lines: [
          '- Diversify: you need FOOD and ENERGY first',
          '- Cluster same-type MULEs for adjacency bonus',
          '- Trade wisely: buy low in auctions',
          '- Use the Pub when your time is almost up',
          '- Watch the timer: it shrinks faster if idle!',
        ],
      },
    ],
  },
];

export class HelpState implements GameState {
  name = 'help';
  private pageIndex = 0;
  private scrollY = 0;

  constructor(
    private input: InputManager,
    private audio: AudioManager,
    private onClose: () => void,
  ) {}

  onEnter(): void {
    this.pageIndex = 0;
    this.scrollY = 0;
  }

  update(dt: number): void {
    if (this.input.isPressed(0, Action.Help) || this.input.isPressed(0, Action.Cancel) || this.input.isPressed(0, Action.Pause)) {
      this.audio.menuSelect();
      this.onClose();
      return;
    }

    if (this.input.isPressed(0, Action.Right) || this.input.isPressed(0, Action.Confirm)) {
      if (this.pageIndex < HELP_PAGES.length - 1) {
        this.pageIndex++;
        this.scrollY = 0;
        this.audio.menuNavigate();
      } else {
        this.audio.menuSelect();
        this.onClose();
      }
    }

    if (this.input.isPressed(0, Action.Left)) {
      if (this.pageIndex > 0) {
        this.pageIndex--;
        this.scrollY = 0;
        this.audio.menuNavigate();
      }
    }

    // Scroll within page
    if (this.input.isDown(0, Action.Up)) {
      this.scrollY = Math.max(0, this.scrollY - dt * 200);
    }
    if (this.input.isDown(0, Action.Down)) {
      this.scrollY += dt * 200;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Semi-transparent overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.92)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const page = HELP_PAGES[this.pageIndex];
    const margin = 40;
    let y = 30 - this.scrollY;

    // Page title
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = C64.YELLOW;
    ctx.fillText(page.title, CANVAS_WIDTH / 2, y + 20);
    y += 45;

    // Page indicator
    ctx.font = '11px monospace';
    ctx.fillStyle = C64.GREY;
    const dots = HELP_PAGES.map((_, i) => i === this.pageIndex ? '\u25CF' : '\u25CB').join(' ');
    ctx.fillText(dots, CANVAS_WIDTH / 2, y);
    y += 25;

    // Sections
    ctx.textAlign = 'left';
    for (const section of page.sections) {
      // Heading
      ctx.font = 'bold 13px monospace';
      ctx.fillStyle = C64.CYAN;
      ctx.fillText(section.heading, margin, y);
      y += 20;

      // Content lines
      ctx.font = '12px monospace';
      ctx.fillStyle = C64.LIGHT_GREY;
      for (const line of section.lines) {
        ctx.fillText(line, margin + 10, y);
        y += 16;
      }
      y += 10;
    }

    // Navigation footer
    ctx.textAlign = 'center';
    ctx.font = '11px monospace';
    ctx.fillStyle = C64.DARK_GREY;

    const pageNum = `Page ${this.pageIndex + 1} of ${HELP_PAGES.length}`;
    const nav = this.pageIndex < HELP_PAGES.length - 1
      ? 'LEFT/RIGHT: Pages  H/ESC: Close'
      : 'SPACE: Close  LEFT: Back';
    ctx.fillText(`${pageNum}  |  ${nav}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT - 12);

    ctx.textAlign = 'left';
  }
}
