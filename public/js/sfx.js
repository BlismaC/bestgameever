// Tiny procedural sound effects (WebAudio, no files): hits, crits, chopping, pickups, level-up, quest jingles. Follows the music on/off switch.
import * as Music from './music.js';
let ctx = null; const last = {};
function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(f, d, type = 'square', v = 0.07, slide = 0, delay = 0) {
  const c = ctx, t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
}
function noise(d, v = 0.08, lp = 3000, delay = 0) {
  const c = ctx, t = c.currentTime + delay, n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), data = b.getChannelData(0); for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = lp; g.gain.value = v; s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
}
const FX = {
  rumble: () => { noise(1.6, 0.16, 260); tone(46, 1.6, 'sawtooth', 0.07, 0.6); }, impact: () => { noise(0.5, 0.22, 700); tone(60, 0.7, 'sine', 0.2, 0.3); tone(120, 0.4, 'square', 0.06, 0.4); },
  riser: () => { tone(90, 3.2, 'sawtooth', 0.04, 5); tone(180, 3.2, 'triangle', 0.04, 5); noise(3.0, 0.05, 1500); }, bell: () => { [220, 330, 440, 660].forEach((f, i) => tone(f, 1.8, 'sine', 0.06 / (i + 1), 0.98, 0)); },
  choir: () => { [262, 330, 392, 523].forEach((f, i) => { tone(f, 2.4, 'triangle', 0.05, 1.01, i * 0.05); tone(f * 2, 2.4, 'sine', 0.025, 1, i * 0.05); }); },
  swing: () => noise(0.09, 0.05, 2400), hit: () => { noise(0.07, 0.09, 1800); tone(180, 0.09, 'square', 0.06, 0.5); }, crit: () => { noise(0.1, 0.1, 4000); tone(520, 0.12, 'sawtooth', 0.07, 1.8); tone(780, 0.1, 'square', 0.05, 1.4, 0.04); },
  kill: () => { tone(300, 0.14, 'square', 0.06, 2.2); tone(600, 0.12, 'triangle', 0.05, 1.5, 0.05); }, chop: () => { noise(0.08, 0.1, 900); tone(120, 0.08, 'triangle', 0.08, 0.6); }, mine: () => { noise(0.05, 0.08, 6000); tone(900, 0.05, 'square', 0.04, 0.5); tone(1400, 0.04, 'square', 0.03, 0.6, 0.02); },
  pickup: () => { tone(660, 0.06, 'square', 0.05); tone(990, 0.08, 'square', 0.05, 1, 0.05); }, coin: () => { tone(1320, 0.05, 'square', 0.05); tone(1760, 0.1, 'square', 0.05, 1, 0.05); },
  levelup: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'square', 0.07, 1, i * 0.09)); [262, 330, 392].forEach((f, i) => tone(f, 0.5, 'triangle', 0.06, 1, i * 0.09)); },
  quest: () => { tone(784, 0.12, 'triangle', 0.07); tone(1047, 0.2, 'triangle', 0.07, 1, 0.1); }, qdone: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.08, 1, i * 0.08)); tone(1568, 0.4, 'square', 0.05, 1, 0.34); },
  craft: () => { tone(440, 0.08, 'square', 0.06); tone(660, 0.08, 'square', 0.06, 1, 0.07); tone(880, 0.16, 'triangle', 0.07, 1, 0.14); noise(0.06, 0.05, 2000); },
  tame: () => { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.2, 'triangle', 0.07, 1, i * 0.07)); }, hurt: () => { noise(0.12, 0.12, 1200); tone(140, 0.16, 'sawtooth', 0.08, 0.5); },
  streak: () => { tone(880, 0.08, 'square', 0.05); tone(1175, 0.12, 'square', 0.05, 1, 0.06); }, discover: () => { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.3, 'sine', 0.07, 1, i * 0.12)); }, dash: () => { noise(0.14, 0.06, 1500); },
};
export function play(name) {
  if (!Music.isEnabled() || !FX[name]) return; const now = performance.now(); if (now - (last[name] || 0) < (name === 'hit' ? 50 : 30)) return; last[name] = now;
  if (!ac()) return; try { FX[name](); } catch (e) { /* ignore */ }
}
