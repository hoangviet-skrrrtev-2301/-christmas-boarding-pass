// Lightweight Web Audio API festive music-box loop (zero external MP3 dependencies)
// Plays a gentle "We Wish You a Merry Christmas" celesta melody softly.

const NOTES: Record<string, number> = {
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
};

// [note, duration in beats]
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

class HolidayMusicBox {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timeoutId: number | null = null;
  private noteIndex = 0;

  public start() {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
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

  private playTone(freq: number, durationSec: number) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.08, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 1.35);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec * 1.4);
    overtone.stop(now + durationSec * 1.4);
  }

  private scheduleNext() {
    if (!this.isPlaying) return;
    const [note, beats] = MELODY[this.noteIndex];
    const beatMs = 460;
    const durationMs = beats * beatMs;

    if (note && NOTES[note]) {
      this.playTone(NOTES[note], durationMs / 1000);
    }

    this.noteIndex = (this.noteIndex + 1) % MELODY.length;
    this.timeoutId = window.setTimeout(() => this.scheduleNext(), durationMs);
  }
}

export const musicBox = new HolidayMusicBox();
