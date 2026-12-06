import { audioCtx } from "./util.js";

/* Small sounds for the ticket binder, made on the fly with Web Audio (no sound files):
   a plastic sleeve page turning, the ring mechanism clicking, a ticket sliding out of its pocket,
   and a flick when a ticket turns over. Silent until the visitor first clicks (browsers require
   that anyway) and whenever they've muted it; the choice is remembered. */

const KEY = "tix-sound";
let muted = (() => { try { return localStorage.getItem(KEY) !== "on"; } catch { return true; } })();
export const isMuted = () => muted;
export function setMuted(m) {
  muted = m;
  try { localStorage.setItem(KEY, m ? "off" : "on"); } catch {}
}

let noiseBuf = null;
function noise(a) {
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, a.sampleRate * 1.2, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = a.createBufferSource();
  s.buffer = noiseBuf;
  return s;
}

// A burst of filtered noise with a shaped envelope: the basis of every paper / plastic sound.
function swish(a, { at = 0, dur = 0.3, from = 900, to = 2600, q = 0.9, vol = 0.12, type = "bandpass" }) {
  const t = a.currentTime + at;
  const src = noise(a), f = a.createBiquadFilter(), g = a.createGain();
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(a.destination);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
}

function click(a, at, freq, vol) {
  const t = a.currentTime + at;
  const o = a.createOscillator(), g = a.createGain(), f = a.createBiquadFilter();
  o.type = "square"; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.03);
  f.type = "highpass"; f.frequency.value = 900;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  o.connect(f).connect(g).connect(a.destination); o.start(t); o.stop(t + 0.05);
  swish(a, { at, dur: 0.05, from: 3000, to: 5000, q: 2, vol: vol * 0.8 });
}

const play = (fn) => { if (muted) return; const a = audioCtx(); if (a) fn(a); };

/** A sleeve page turning: a soft plastic swish that brightens as the page lifts and lands. */
export const pageTurn = (ms = 700, sheets = 1) => play((a) => {
  const d = ms / 1000;
  for (let i = 0; i < Math.min(sheets, 5); i++) {
    swish(a, { at: i * 0.11, dur: d * 0.55, from: 500, to: 1900, q: 0.7, vol: 0.07 });
    swish(a, { at: i * 0.11 + d * 0.45, dur: d * 0.45, from: 2400, to: 900, q: 1.2, vol: 0.05 });
  }
});
/** The ring mechanism opening or closing. */
export const rings = () => play((a) => { click(a, 0, 1700, 0.05); click(a, 0.035, 1400, 0.04); click(a, 0.07, 1550, 0.045); });
/** A ticket sliding up out of its pocket. */
export const slide = () => play((a) => swish(a, { dur: 0.32, from: 3200, to: 1400, q: 1.6, vol: 0.06, type: "bandpass" }));
/** A ticket flicked over. */
export const flick = () => play((a) => swish(a, { dur: 0.16, from: 1500, to: 4200, q: 1.1, vol: 0.06 }));
