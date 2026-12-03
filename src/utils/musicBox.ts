// Lightweight Web Audio API festive music-box loop + tactile micro-SFX
// Zero external audio files required — works 100% offline and on Vercel.

const NOTES: Record<string, number> = {
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
};

const MELODY: Array<[string | null, number]> = [
  ['G4', 1],
  ['C5', 1],
  ['C5', 0.5],
  ['D5', 0.5],
  ['C5', 0.5],
  ['B4', 0.5],
  ['A4', 1],
  ['A4', 1],
  ['A4', 1],
  ['D5', 1],
  ['D5', 0.5],
  ['E5', 0.5],
  ['D5', 0.5],
  ['C5', 0.5],
  ['B4', 1],
  ['G4', 1],
  ['G4', 1],
  ['E5', 1],
  ['E5', 0.5],
  ['F5', 0.5],
  ['E5', 0.5],
  ['D5', 0.5],
  ['C5', 1],
  ['A4', 1],
  ['G4', 0.5],
  ['G4', 0.5],
  ['A4', 1],
  ['D5', 1],
  ['B4', 1],
  ['C5', 2],
  [null, 1],
];

class HolidayAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timeoutId: number | null = null;
  private noteIndex = 0;

  private ensureContext(): AudioContext | null {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public start() {
    if (this.isPlaying) return;
    if (!this.ensureContext()) return;
    this.isPlaying = true;
    this.scheduleNext();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  /** Soft sparkling bell glissando when opening the wax-seal envelope */
  public playEnvelopeChime() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((f, idx) => {
      this.playBellAt(ctx, f, ctx.currentTime + idx * 0.085, 0.55, 0.06);
    });
  }

  /** Crisp ink-stamp "thump" + celebratory 3-note chime on Boarding Pass confirmation */
  public playStampSfx() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Low woody ink-stamp thump
    const thumpOsc = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thumpOsc.type = 'triangle';
    thumpOsc.frequency.setValueAtTime(165, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(48, now + 0.11);
    thumpGain.gain.setValueAtTime(0.24, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.14);

    // Bright confirmation sparkle
    this.playBellAt(ctx, 659.25, now + 0.08, 0.35, 0.065);
    this.playBellAt(ctx, 783.99, now + 0.16, 0.4, 0.065);
    this.playBellAt(ctx, 1046.5, now + 0.24, 0.65, 0.075);
  }

  /** Playful wooden dice roll clicks; plays dramatic sparkle when crush mission locks */
  public playDiceSfx(isSpecialCrush = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Quick playful ticks
    [0, 0.055, 0.115].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420 + i * 110, now + offset);
      osc.frequency.exponentialRampToValueAtTime(220, now + offset + 0.035);
      g.gain.setValueAtTime(0.06, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.04);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.045);
    });

    if (isSpecialCrush) {
      // Cheeky dramatic "ting-TING!" reveal
      this.playBellAt(ctx, 587.33, now + 0.17, 0.3, 0.075);
      this.playBellAt(ctx, 880.0, now + 0.27, 0.7, 0.09);
      this.playBellAt(ctx, 1046.5, now + 0.32, 0.75, 0.06);
    } else {
      this.playBellAt(ctx, 783.99, now + 0.16, 0.28, 0.05);
    }
  }

  /** Celebratory holiday fanfare when all 6/6 Nhóm Keke members check in */
  public playFullCrewFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [
      { f: 523.25, t: 0 },
      { f: 659.25, t: 0.09 },
      { f: 783.99, t: 0.18 },
      { f: 1046.5, t: 0.28 },
      { f: 783.99, t: 0.42 },
      { f: 1046.5, t: 0.52 },
    ];
    chord.forEach((n) => {
      this.playBellAt(ctx, n.f, now + n.t, 0.75, 0.08);
    });
  }

  /** Cute gentle pop-chime when tapping the Snowman */
  public playSnowmanPop() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.09);
    g.gain.setValueAtTime(0.065, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Crisp wooden/brass peg tick as the spin wheel passes each slice */
  public playWheelTick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(380, now + 0.032);
    g.gain.setValueAtTime(0.055, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /** Delicate musical glass bell chime when tapping one of the 6 tree ornaments */
  public playOrnamentChime(index: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = scale[Math.abs(index) % scale.length];
    this.playBellAt(ctx, freq, ctx.currentTime, 0.55, 0.075);
  }

  private playBellAt(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    durationSec: number,
    volume: number
  ) {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);
    overtoneGain.gain.setValueAtTime(0.08, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + durationSec + 0.05);
    overtone.stop(startTime + durationSec + 0.05);
  }

  private scheduleNext() {
    if (!this.isPlaying || !this.ctx) return;
    const [note, beats] = MELODY[this.noteIndex];
    const beatMs = 460;
    const durationMs = beats * beatMs;

    if (note && NOTES[note]) {
      this.playBellAt(this.ctx, NOTES[note], this.ctx.currentTime, (durationMs / 1000) * 1.35, 0.065);
    }

    this.noteIndex = (this.noteIndex + 1) % MELODY.length;
    this.timeoutId = window.setTimeout(() => this.scheduleNext(), durationMs);
  }
}

export const musicBox = new HolidayAudioEngine();
