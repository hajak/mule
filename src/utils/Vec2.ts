export class Vec2 {
  constructor(public x: number, public y: number) {}

  add(other: Vec2): Vec2 {
    return new Vec2(this.x + other.x, this.y + other.y);
  }

  sub(other: Vec2): Vec2 {
    return new Vec2(this.x - other.x, this.y - other.y);
  }

  scale(s: number): Vec2 {
    return new Vec2(this.x * s, this.y * s);
  }

  length(): number {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  normalize(): Vec2 {
    const len = this.length();
    if (len === 0) return new Vec2(0, 0);
    return new Vec2(this.x / len, this.y / len);
  }

  distanceTo(other: Vec2): number {
    return this.sub(other).length();
  }

  equals(other: Vec2): boolean {
    return this.x === other.x && this.y === other.y;
  }

  clone(): Vec2 {
    return new Vec2(this.x, this.y);
  }

  static zero(): Vec2 {
    return new Vec2(0, 0);
  }
}
