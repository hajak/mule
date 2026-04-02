export interface GameState {
  name: string;
  onEnter?(): void;
  onExit?(): void;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D, interpolation: number): void;
}

export class StateMachine {
  private stack: GameState[] = [];

  get current(): GameState | undefined {
    return this.stack[this.stack.length - 1];
  }

  push(state: GameState): void {
    this.current?.onExit?.();
    this.stack.push(state);
    state.onEnter?.();
  }

  pop(): GameState | undefined {
    const popped = this.stack.pop();
    popped?.onExit?.();
    this.current?.onEnter?.();
    return popped;
  }

  replace(state: GameState): void {
    const popped = this.stack.pop();
    popped?.onExit?.();
    this.stack.push(state);
    state.onEnter?.();
  }

  update(dt: number): void {
    this.current?.update(dt);
  }

  render(ctx: CanvasRenderingContext2D, interpolation: number): void {
    this.current?.render(ctx, interpolation);
  }
}
