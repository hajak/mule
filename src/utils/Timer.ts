export class Timer {
  private elapsed = 0;

  constructor(private duration: number) {}

  update(dt: number): void {
    this.elapsed += dt;
  }

  get ready(): boolean {
    return this.elapsed >= this.duration;
  }

  get progress(): number {
    return Math.min(this.elapsed / this.duration, 1);
  }

  reset(): void {
    this.elapsed = 0;
  }

  fire(): boolean {
    if (this.ready) {
      this.elapsed -= this.duration;
      return true;
    }
    return false;
  }
}
