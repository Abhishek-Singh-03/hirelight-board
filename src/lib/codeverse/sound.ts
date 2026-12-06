/**
 * Lightweight Web Audio sound effects synthesizer for CodeVerse.
 * Zero external audio files required; respects user mute preference.
 */
class SoundManager {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(freq: number, duration: number, type: OscillatorType = "sine", gainVal = 0.08, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  public playTap() {
    this.tone(520, 0.06, "triangle", 0.06);
  }

  public playStep() {
    this.tone(240, 0.05, "sine", 0.05);
  }

  public playTurn() {
    this.tone(360, 0.06, "triangle", 0.05);
  }

  public playPickup() {
    this.tone(660, 0.09, "sine", 0.08, 0);
    this.tone(880, 0.14, "sine", 0.08, 0.07);
  }

  public playUnlock() {
    this.tone(440, 0.08, "triangle", 0.08, 0);
    this.tone(554, 0.08, "triangle", 0.08, 0.07);
    this.tone(659, 0.15, "triangle", 0.08, 0.14);
  }

  public playSuccess() {
    this.tone(523.25, 0.12, "triangle", 0.09, 0);
    this.tone(659.25, 0.12, "triangle", 0.09, 0.11);
    this.tone(783.99, 0.14, "triangle", 0.09, 0.22);
    this.tone(1046.5, 0.28, "triangle", 0.1, 0.34);
  }

  public playError() {
    this.tone(220, 0.14, "sawtooth", 0.06, 0);
    this.tone(165, 0.2, "sawtooth", 0.06, 0.12);
  }
}

export const cvSound = new SoundManager();
