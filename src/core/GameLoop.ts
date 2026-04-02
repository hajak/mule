const TIMESTEP = 1000 / 60; // ~16.67ms fixed update step
const MAX_FRAME_SKIP = 5;

export interface GameLoopCallbacks {
  update(dt: number): void;
  render(interpolation: number): void;
}

export class GameLoop {
  private running = false;
  private accumulator = 0;
  private lastTime = 0;
  private rafId = 0;

  constructor(private callbacks: GameLoopCallbacks) {}

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.accumulator = 0;
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  private tick = (now: number): void => {
    if (!this.running) return;

    const frameTime = Math.min(now - this.lastTime, TIMESTEP * MAX_FRAME_SKIP);
    this.lastTime = now;
    this.accumulator += frameTime;

    let steps = 0;
    while (this.accumulator >= TIMESTEP && steps < MAX_FRAME_SKIP) {
      this.callbacks.update(TIMESTEP / 1000); // pass dt in seconds
      this.accumulator -= TIMESTEP;
      steps++;
    }

    const interpolation = this.accumulator / TIMESTEP;
    this.callbacks.render(interpolation);

    this.rafId = requestAnimationFrame(this.tick);
  };
}
