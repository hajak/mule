export enum Action {
  Up,
  Down,
  Left,
  Right,
  Confirm,
  Cancel,
  Pause,
  Help,
}

interface KeyBindings {
  [key: string]: Action;
}

const PLAYER1_KEYS: KeyBindings = {
  KeyW: Action.Up,
  KeyS: Action.Down,
  KeyA: Action.Left,
  KeyD: Action.Right,
  ArrowUp: Action.Up,
  ArrowDown: Action.Down,
  ArrowLeft: Action.Left,
  ArrowRight: Action.Right,
  Space: Action.Confirm,
  Enter: Action.Confirm,
  KeyQ: Action.Cancel,
  Backspace: Action.Cancel,
};

// Player 2 uses numpad (for 2-player auction)
const PLAYER2_KEYS: KeyBindings = {
  Numpad8: Action.Up,
  Numpad2: Action.Down,
  Numpad4: Action.Left,
  Numpad6: Action.Right,
  Numpad0: Action.Confirm,
  NumpadDecimal: Action.Cancel,
};

const GLOBAL_KEYS: KeyBindings = {
  Escape: Action.Pause,
  F1: Action.Help,
  KeyH: Action.Help,
};

const PLAYER_BINDINGS = [PLAYER1_KEYS, PLAYER2_KEYS];

export type PlayerIndex = 0 | 1 | 2 | 3;

export class InputManager {
  private keysDown = new Set<string>();
  private keysJustPressed = new Set<string>();
  private framePressed = new Set<string>();
  private gamepads: (Gamepad | null)[] = [];

  constructor() {
    window.addEventListener('keydown', (e) => {
      if (!this.keysDown.has(e.code)) {
        this.keysJustPressed.add(e.code);
      }
      this.keysDown.add(e.code);
      e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
      e.preventDefault();
    });
    window.addEventListener('blur', () => {
      this.keysDown.clear();
      this.keysJustPressed.clear();
    });
  }

  update(): void {
    this.framePressed = new Set(this.keysJustPressed);
    this.keysJustPressed.clear();
    this.gamepads = Array.from(navigator.getGamepads());
  }

  isDown(player: PlayerIndex, action: Action): boolean {
    const bindings = PLAYER_BINDINGS[player];
    if (bindings) {
      for (const [key, act] of Object.entries(bindings)) {
        if (act === action && this.keysDown.has(key)) return true;
      }
    }
    for (const [key, act] of Object.entries(GLOBAL_KEYS)) {
      if (act === action && this.keysDown.has(key)) return true;
    }
    return this.isGamepadAction(player, action);
  }

  isPressed(player: PlayerIndex, action: Action): boolean {
    const bindings = PLAYER_BINDINGS[player];
    if (bindings) {
      for (const [key, act] of Object.entries(bindings)) {
        if (act === action && this.framePressed.has(key)) return true;
      }
    }
    for (const [key, act] of Object.entries(GLOBAL_KEYS)) {
      if (act === action && this.framePressed.has(key)) return true;
    }
    return false;
  }

  // During auction, any player can use any binding set
  isAnyPressed(action: Action): boolean {
    for (const bindings of PLAYER_BINDINGS) {
      for (const [key, act] of Object.entries(bindings)) {
        if (act === action && this.framePressed.has(key)) return true;
      }
    }
    for (const [key, act] of Object.entries(GLOBAL_KEYS)) {
      if (act === action && this.framePressed.has(key)) return true;
    }
    return false;
  }

  private isGamepadAction(player: PlayerIndex, action: Action): boolean {
    const gp = this.gamepads[player];
    if (!gp) return false;

    const DEADZONE = 0.3;
    switch (action) {
      case Action.Up: return gp.axes[1] < -DEADZONE;
      case Action.Down: return gp.axes[1] > DEADZONE;
      case Action.Left: return gp.axes[0] < -DEADZONE;
      case Action.Right: return gp.axes[0] > DEADZONE;
      case Action.Confirm: return gp.buttons[0]?.pressed ?? false;
      case Action.Cancel: return gp.buttons[1]?.pressed ?? false;
      case Action.Pause: return gp.buttons[9]?.pressed ?? false;
      case Action.Help: return gp.buttons[3]?.pressed ?? false;
    }
  }

  getDirection(player: PlayerIndex): { dx: number; dy: number } {
    let dx = 0;
    let dy = 0;
    if (this.isDown(player, Action.Left)) dx -= 1;
    if (this.isDown(player, Action.Right)) dx += 1;
    if (this.isDown(player, Action.Up)) dy -= 1;
    if (this.isDown(player, Action.Down)) dy += 1;
    return { dx, dy };
  }
}
