import { GameLoop } from './core/GameLoop';
import { InputManager } from './core/InputManager';
import { StateMachine } from './core/StateMachine';
import { AudioManager } from './core/AudioManager';
import { Action } from './core/InputManager';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config/Constants';
import { GameMode } from './config/GameModes';
import { MuleGameState, PlayerSetup } from './model/GameState';
import { TitleState, TitleConfig } from './states/TitleState';
import { PlayerSetupState } from './states/PlayerSetupState';
import { RoundStartState } from './states/RoundStartState';
import { LandSelectionState } from './states/LandSelectionState';
import { DevelopmentState } from './states/DevelopmentState';
import { ProductionState } from './states/ProductionState';
import { RandomEventState } from './states/RandomEventState';
import { AuctionState } from './states/AuctionState';
import { ScoreState } from './states/ScoreState';
import { HelpState } from './states/HelpState';
import { TutorialState } from './states/TutorialState';

// --- Canvas setup ---
const canvas = document.createElement('canvas');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
canvas.style.display = 'block';
canvas.style.margin = '0 auto';
canvas.style.background = '#000';
canvas.style.imageRendering = 'pixelated';

const app = document.getElementById('app');
if (app) {
  while (app.firstChild) app.removeChild(app.firstChild);
  app.appendChild(canvas);
}

const ctx = canvas.getContext('2d')!;

// --- Core systems ---
const input = new InputManager();
const audio = new AudioManager();
const states = new StateMachine();

// --- Game state ---
let game: MuleGameState;
let helpOpen = false;

// --- Flow ---

function showTitle(): void {
  const title = new TitleState(input, audio, (config: TitleConfig) => {
    startPlayerSetup(config);
  });
  states.replace(title);
}

function showTutorial(onDone: () => void): void {
  const tut = new TutorialState(input, audio, onDone);
  states.push(tut);
}

function toggleHelp(): void {
  if (helpOpen) {
    states.pop();
    helpOpen = false;
  } else {
    const help = new HelpState(input, audio, () => {
      states.pop();
      helpOpen = false;
    });
    states.push(help);
    helpOpen = true;
  }
}

function startPlayerSetup(config: TitleConfig): void {
  const beginSetup = () => {
    const setup = new PlayerSetupState(
      config.playerCount,
      config.humanPlayers,
      input,
      audio,
      (setups: PlayerSetup[]) => {
        game = new MuleGameState(config.mode, setups);
        enterRoundStart();
      },
    );
    states.replace(setup);
  };

  // Show tutorial before the first game
  if (firstGame) {
    firstGame = false;
    showTutorial(beginSetup);
  } else {
    beginSetup();
  }
}

function enterRoundStart(): void {
  const rs = new RoundStartState(game, () => {
    enterLandSelection();
  });
  states.replace(rs);
}

function enterLandSelection(): void {
  const ls = new LandSelectionState(game, input, audio, () => {
    enterDevelopment(0);
  });
  states.replace(ls);
}

function enterDevelopment(orderIndex: number): void {
  if (orderIndex >= game.playerCount) {
    enterProduction();
    return;
  }

  const playerId = game.turnOrder[orderIndex];
  const dev = new DevelopmentState(game, playerId, input, audio, () => {
    enterDevelopment(orderIndex + 1);
  });
  states.replace(dev);
}

function enterProduction(): void {
  const prod = new ProductionState(game, audio, () => {
    enterRandomEvent();
  });
  states.replace(prod);
}

function enterRandomEvent(): void {
  const evt = new RandomEventState(game, audio, () => {
    enterAuction();
  });
  states.replace(evt);
}

function enterAuction(): void {
  const auc = new AuctionState(game, input, audio, () => {
    enterScore();
  });
  states.replace(auc);
}

function enterScore(): void {
  const score = new ScoreState(game, input, audio,
    () => {
      // Next round
      game.round++;
      enterRoundStart();
    },
    () => {
      // Game over -> title
      showTitle();
    },
  );
  states.replace(score);
}

// --- Help toggle (global, works in any state) ---
let firstGame = true;

// --- Game Loop ---
const loop = new GameLoop({
  update(dt: number): void {
    input.update();

    // Global help toggle (H or F1)
    if (input.isPressed(0, Action.Help)) {
      toggleHelp();
      return;
    }

    states.update(dt);
  },
  render(interpolation: number): void {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    states.render(ctx, interpolation);
  },
});

showTitle();
loop.start();
