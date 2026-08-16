/** Premium UI sounds via Web Audio API — no external assets */

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
}

export async function resumeSound() {
  const c = getCtx();
  if (c && c.state === "suspended") await c.resume();
}

function tone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gain = 0.04,
  when = 0
) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 2400;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(filter);
  filter.connect(g);
  g.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

/** Soft UI tick */
export function playTick() {
  tone(660, 0.07, "sine", 0.03);
  tone(990, 0.05, "triangle", 0.015, 0.02);
}

/** Equip skill */
export function playEquip() {
  tone(392, 0.1, "sine", 0.035);
  tone(523, 0.12, "sine", 0.03, 0.06);
  tone(659, 0.14, "triangle", 0.02, 0.12);
}

/** Pattern complete */
export function playComplete() {
  tone(523, 0.12, "sine", 0.04);
  tone(659, 0.14, "sine", 0.035, 0.08);
  tone(784, 0.2, "triangle", 0.03, 0.16);
}

/** Breath phase cue */
export function playBreathIn() {
  tone(220, 0.25, "sine", 0.025);
}
export function playBreathOut() {
  tone(164, 0.3, "sine", 0.02);
}

/** State change */
export function playState() {
  tone(440, 0.08, "triangle", 0.025);
  tone(550, 0.1, "sine", 0.02, 0.05);
}
