export class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;

  private getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.3;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private get gain(): GainNode {
    this.getContext();
    return this.masterGain!;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : 0.3;
    }
    return this.muted;
  }

  // --- M.U.L.E. Sound Effects ---

  menuNavigate(): void {
    this.playTone(600, 0.04, 'square', 0.12);
  }

  menuSelect(): void {
    this.playTone(523, 0.06, 'square', 0.2);
    setTimeout(() => this.playTone(659, 0.06, 'square', 0.2), 70);
    setTimeout(() => this.playTone(784, 0.08, 'square', 0.2), 140);
  }

  plotClaim(): void {
    this.playTone(440, 0.08, 'square', 0.2);
    setTimeout(() => this.playTone(660, 0.1, 'square', 0.2), 100);
  }

  mulePurchase(): void {
    this.playTone(330, 0.06, 'triangle', 0.2);
    setTimeout(() => this.playTone(440, 0.06, 'triangle', 0.2), 80);
    setTimeout(() => this.playTone(550, 0.08, 'triangle', 0.2), 160);
  }

  muleEquip(): void {
    this.playTone(500, 0.05, 'square', 0.15);
    setTimeout(() => this.playTone(600, 0.05, 'square', 0.15), 60);
  }

  mulePlaced(): void {
    this.playTone(440, 0.08, 'triangle', 0.2);
    setTimeout(() => this.playTone(660, 0.08, 'triangle', 0.2), 100);
    setTimeout(() => this.playTone(880, 0.12, 'triangle', 0.2), 200);
  }

  muleEscaped(): void {
    this.playSweep(600, 150, 0.4, 'sawtooth', 0.25);
  }

  productionTick(): void {
    this.playTone(800, 0.03, 'square', 0.08);
  }

  tradeComplete(): void {
    this.playTone(523, 0.06, 'square', 0.2);
    setTimeout(() => this.playTone(784, 0.1, 'square', 0.2), 80);
  }

  pubGamble(won: boolean): void {
    if (won) {
      const notes = [523, 659, 784, 1046];
      notes.forEach((freq, i) => {
        setTimeout(() => this.playTone(freq, 0.1, 'square', 0.2), i * 100);
      });
    } else {
      this.playSweep(400, 150, 0.3, 'sawtooth', 0.2);
    }
  }

  randomEvent(good: boolean): void {
    if (good) {
      this.playTone(523, 0.1, 'triangle', 0.2);
      setTimeout(() => this.playTone(659, 0.1, 'triangle', 0.2), 120);
      setTimeout(() => this.playTone(784, 0.15, 'triangle', 0.2), 240);
    } else {
      this.playSweep(300, 100, 0.5, 'sawtooth', 0.3);
      this.playNoise(0.3, 0.15);
    }
  }

  roundEnd(): void {
    this.playTone(440, 0.1, 'triangle', 0.15);
    setTimeout(() => this.playTone(550, 0.1, 'triangle', 0.15), 120);
    setTimeout(() => this.playTone(660, 0.15, 'triangle', 0.15), 240);
  }

  gameOver(): void {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.2, 'square', 0.2), i * 200);
    });
  }

  timerWarning(): void {
    this.playTone(880, 0.05, 'square', 0.3);
  }

  invalidAction(): void {
    this.playTone(150, 0.15, 'sawtooth', 0.2);
  }

  turnChange(): void {
    this.playTone(350, 0.05, 'triangle', 0.1);
    setTimeout(() => this.playTone(440, 0.05, 'triangle', 0.1), 80);
  }

  // --- Primitives ---

  private playTone(freq: number, duration: number, type: OscillatorType, volume: number): void {
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.value = volume;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(g);
    g.connect(this.gain);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration + 0.05);
  }

  private playSweep(startFreq: number, endFreq: number, duration: number, type: OscillatorType, volume: number): void {
    const ctx = this.getContext();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = startFreq;
    osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + duration);
    g.gain.value = volume;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(g);
    g.connect(this.gain);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration + 0.05);
  }

  private playNoise(duration: number, volume: number): void {
    const ctx = this.getContext();
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    const g = ctx.createGain();
    source.buffer = buffer;
    g.gain.value = volume;
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    source.connect(g);
    g.connect(this.gain);
    source.start(ctx.currentTime);
  }
}
