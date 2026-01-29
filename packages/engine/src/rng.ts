export class SeededRng {
  private seed: number;
  constructor(seed = Date.now()) {
    this.seed = seed >>> 0;
  }
  // xorshift32-ish
  next(): number {
    let x = this.seed;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    this.seed = x >>> 0;
    return this.seed / 0xffffffff;
  }
  nextInt(maxExclusive: number): number {
    return Math.floor(this.next() * maxExclusive);
  }
}
