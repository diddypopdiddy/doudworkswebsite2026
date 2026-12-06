/* Draws the front of one ticket onto a canvas, modelled on photos of real stubs from these venues
   and years (see specs/ticket-binder-spec.md, "What the real tickets looked like"):

   - Ticketmaster: stub at each end, red pre-printed field labels, "ticketmaster" microprint on pastel
     (2000s) or cream (2010s) stock, thermal bitmap print centered: presenter, artist, venue, street,
     date. From 2006 a barcode and the blue band at the right edge.
   - Live Nation rooms: the same system on silver stock with LIVENATION.COM across it and a red band.
   - Wells Fargo Center (to 2017): Comcast-Spectacor mint stock, centered narrow sans, barcode right.
   - Ticketfly (2010s indie rooms): white stock, ticketfly name top left, big faint "tf", Courier lines.
   - AXS / Eventbrite (2019 on): white stock, colour down the left edge, centered Courier, entry box.
   - Box office: coloured card stock with ADMIT ONE. Festivals: printed passes in the festival's
     colours with a foil strip. Movies and admissions are smaller tickets.

   Each ticket is drawn on a grid 200 units tall (100 units = 1 inch) and scaled to its canvas.
   Every ticket's quirks (paper age, print slightly off the boxes, a crease) come from its id, so it
   always looks the same. */

export const TH = 200;
export const MAX_W = 550;
const fullWidth = (t) => (t.seller === "movie" ? 330 : t.seller === "admission" ? 430 : 550);
// Where each style's tear-off stub is: which end, and where its perforation runs (full-ticket units).
const STUBS = {
  ticketmaster: ["left", 98], livenation: ["left", 98], comcast: ["left", 92], boxoffice: ["left", 104],
  admission: ["left", 104], sports: ["left", 106], ticketfly: ["right", 430], axs: ["right", 458], eventbrite: ["right", 458],
};
// A show you went to had its stub torn off at the door; unused tickets keep theirs.
const tear = (t) => (!t.unused && STUBS[t.seller]) || null;
const FIBER = 4;
// The ticket's second line: its own subtitle, or else the openers ("with ...") when any are on record.
function second(t) {
  if (t.sub) return t.sub;
  const sets = t.sets || [];
  const names = t.opener ? [t.opener] : sets.some((x) => x.head) ? sets.filter((x) => !x.head).map((x) => x.artist) : [];
  return names.length ? `with ${names.join(", ")}` : "";
}
export const ticketWidth = (t) => {
  const tr = tear(t), w = fullWidth(t);
  if (!tr) return w;
  return tr[0] === "left" ? w - tr[1] + FIBER : tr[1] + FIBER;
};
/** Perforations still on the ticket, as x positions on the visible ticket (for the back, mirrored). */
export function perforations(t) {
  const w = fullWidth(t), tr = tear(t);
  const all = { ticketmaster: [98, 432], livenation: [98, 432], comcast: [92], boxoffice: [104], admission: [104], sports: [106],
    ticketfly: [430], axs: [458], eventbrite: [458], festival: [w - 40] }[t.seller] || [];
  const off = tr && tr[0] === "left" ? tr[1] - FIBER : 0;
  return all.filter((x) => !tr || x !== tr[1]).map((x) => x - off);
}

// ---------- small helpers ----------
function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const lerp = (a, b, t) => a + (b - a) * t;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(",")})`; };

// ---------- 5x7 dot-matrix font (rows top to bottom, 5 bits each) ----------
const G = {
  A: "01110 10001 10001 11111 10001 10001 10001", B: "11110 10001 10001 11110 10001 10001 11110",
  C: "01110 10001 10000 10000 10000 10001 01110", D: "11100 10010 10001 10001 10001 10010 11100",
  E: "11111 10000 10000 11110 10000 10000 11111", F: "11111 10000 10000 11110 10000 10000 10000",
  G: "01110 10001 10000 10111 10001 10001 01111", H: "10001 10001 10001 11111 10001 10001 10001",
  I: "01110 00100 00100 00100 00100 00100 01110", J: "00111 00010 00010 00010 00010 10010 01100",
  K: "10001 10010 10100 11000 10100 10010 10001", L: "10000 10000 10000 10000 10000 10000 11111",
  M: "10001 11011 10101 10101 10001 10001 10001", N: "10001 10001 11001 10101 10011 10001 10001",
  O: "01110 10001 10001 10001 10001 10001 01110", P: "11110 10001 10001 11110 10000 10000 10000",
  Q: "01110 10001 10001 10001 10101 10010 01101", R: "11110 10001 10001 11110 10100 10010 10001",
  S: "01111 10000 10000 01110 00001 00001 11110", T: "11111 00100 00100 00100 00100 00100 00100",
  U: "10001 10001 10001 10001 10001 10001 01110", V: "10001 10001 10001 10001 10001 01010 00100",
  W: "10001 10001 10001 10101 10101 10101 01010", X: "10001 10001 01010 00100 01010 10001 10001",
  Y: "10001 10001 10001 01010 00100 00100 00100", Z: "11111 00001 00010 00100 01000 10000 11111",
  0: "01110 10001 10011 10101 11001 10001 01110", 1: "00100 01100 00100 00100 00100 00100 01110",
  2: "01110 10001 00001 00010 00100 01000 11111", 3: "11111 00010 00100 00010 00001 10001 01110",
  4: "00010 00110 01010 10010 11111 00010 00010", 5: "11111 10000 11110 00001 00001 10001 01110",
  6: "00110 01000 10000 11110 10001 10001 01110", 7: "11111 00001 00010 00100 01000 01000 01000",
  8: "01110 10001 10001 01110 10001 10001 01110", 9: "01110 10001 10001 01111 00001 00010 01100",
  " ": "00000 00000 00000 00000 00000 00000 00000", "&": "01100 10010 10100 01000 10101 10010 01101",
  "/": "00000 00001 00010 00100 01000 10000 00000", "-": "00000 00000 00000 11111 00000 00000 00000",
  ".": "00000 00000 00000 00000 00000 01100 01100", ",": "00000 00000 00000 00000 01100 00100 01000",
  "'": "01100 00100 01000 00000 00000 00000 00000", '"': "01010 01010 01010 00000 00000 00000 00000",
  ":": "00000 01100 01100 00000 01100 01100 00000", "(": "00010 00100 01000 01000 01000 00100 00010",
  ")": "01000 00100 00010 00010 00010 00100 01000", "!": "00100 00100 00100 00100 00100 00000 00100",
  "?": "01110 10001 00001 00010 00100 00000 00100", "#": "01010 01010 11111 01010 11111 01010 01010",
  "+": "00000 00100 00100 11111 00100 00100 00000", "$": "00100 01111 10100 01110 00101 11110 00100",
  "*": "00000 00100 10101 01110 10101 00100 00000", "@": "01110 10001 10111 10101 10111 10000 01111",
};
const GLYPH = Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v.split(" ").map((r) => [...r].map(Number))]));

export const upper = (s = "") =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"')
    .replace(/\s*·\s*/g, " - ").replace(/[–—‐]/g, "-").toUpperCase();
const dotSafe = (s) => upper(s).replace(/[^A-Z0-9 &/\-.,'":()!?#+$*@]/g, "");

const ADV = 6;
const dotW = (s, p) => s.length * ADV * p - p;

// One line of dot-matrix print. `bold` double-strikes it a hair to the right, as impact printers did.
function dots(ctx, s, x, y, p, bold = false) {
  const r = p * (p < 2.2 ? 0.6 : 0.5);      // small print: the dots run together so it stays dark enough to read
  ctx.beginPath();
  for (let pass = 0; pass < (bold ? 2 : 1); pass++) {
    const dx = pass * p * 0.45;
    for (let i = 0; i < s.length; i++) {
      const g = GLYPH[s[i]] || GLYPH[" "];
      const ox = x + i * ADV * p + dx;
      for (let row = 0; row < 7; row++)
        for (let col = 0; col < 5; col++)
          if (g[row][col]) {
            const cx = ox + col * p + p / 2, cy = y + row * p + p / 2;
            ctx.moveTo(cx + r, cy);
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
          }
    }
  }
  ctx.fill();
}
const fitPitch = (s, p, w, min = 0.9) => { while (p > min && dotW(s, p) > w) p -= 0.05; return p; };
function dotWrap(s, w, p, max, minP) {
  for (let pp = p; pp >= minP - 1e-6; pp -= 0.1) {
    const per = Math.floor((w + pp) / (ADV * pp));
    const lines = [];
    let cur = "";
    for (const word of s.split(" ")) {
      const next = cur ? cur + " " + word : word;
      if (next.length <= per) cur = next;
      else { if (cur) lines.push(cur); cur = word; }
    }
    if (cur) lines.push(cur);
    if (lines.length <= max && lines.every((l) => l.length <= per)) return { lines, p: pp };
  }
  const per = Math.floor((w + minP) / (ADV * minP));
  return { lines: [s.slice(0, per)], p: minP };
}

// ---------- thermal print (crisp type, slightly grey, a little uneven) ----------
function thermal(ctx, s, x, y, size, weight = 700, maxW = 9999, squeeze = 0.88) {
  ctx.save();
  ctx.font = `${weight} ${size}px Inter`;
  let w = ctx.measureText(s).width * squeeze;
  let sx = squeeze;
  if (w > maxW) { sx = squeeze * (maxW / w); w = maxW; }
  ctx.translate(x, y);
  ctx.scale(sx, 1);
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, 0, 0);
  ctx.restore();
  return w;
}
function thermalWrap(ctx, s, size, weight, maxW, maxLines, squeeze = 0.88) {
  ctx.font = `${weight} ${size}px Inter`;
  const words = s.split(" ");
  const lines = [];
  let cur = "";
  for (const word of words) {
    const next = cur ? cur + " " + word : word;
    if (ctx.measureText(next).width * squeeze <= maxW || !cur) cur = next;
    else { lines.push(cur); cur = word; }
  }
  lines.push(cur);
  return lines.length <= maxLines ? lines : null;
}

// ---------- dates ----------
const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAY = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
export const parts = (iso) => { const [y, m, d] = iso.split("-").map(Number); return { y, m, d, wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() }; };
export function dateLine(t) {
  if (!t.date) return t.year ? String(t.year) : "";      // an unknown date is left off, not printed as a placeholder
  const a = parts(t.date);
  if (t.end) {
    const b = parts(t.end);
    return a.m === b.m ? `${MON[a.m - 1]} ${a.d}-${b.d}, ${a.y}` : `${MON[a.m - 1]} ${a.d} - ${MON[b.m - 1]} ${b.d}, ${a.y}`;
  }
  return `${DAY[a.wd]} ${MON[a.m - 1]} ${String(a.d).padStart(2, "0")} ${a.y}`;
}
const shortDate = (t) => { if (!t.date) return t.year ? String(t.year) : ""; const a = parts(t.date); return `${String(a.d).padStart(2, "0")}${MON[a.m - 1]}${String(a.y).slice(2)}`; };
export function longDate(t) {
  if (!t.date) return t.year ? `Sometime in ${t.year}` : "Date unknown";
  const fmt = (o) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o });
  const d = (iso) => new Date(iso + "T12:00:00Z");
  if (t.end) {
    const a = parts(t.date), b = parts(t.end);
    const m = fmt({ month: "long" });
    return a.m === b.m ? `${m.format(d(t.date))} ${a.d}–${b.d}, ${a.y}` : `${m.format(d(t.date))} ${a.d} – ${m.format(d(t.end))} ${b.d}, ${a.y}`;
  }
  return fmt({ weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(d(t.date));
}

// An event code like real stubs have: venue letters + month/day.
function eventCode(t) {
  const v = upper(t.venue || t.title).replace(/^THE /, "").replace(/[^A-Z ]/g, "").split(" ").filter(Boolean);
  const letters = (v.length > 1 ? v.map((w) => w[0]).join("") : v[0] || "EVT").slice(0, 3).padEnd(3, "X");
  if (!t.date) return letters + "0000";
  const a = parts(t.date);
  return `${letters}${String(a.m).padStart(2, "0")}${String(a.d).padStart(2, "0")}`;
}

// ---------- paper ----------
let grain = null;
function grainPattern(ctx) {
  if (!grain) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const img = g.createImageData(128, 128);
    const r = rng("grain");
    for (let i = 0; i < img.data.length; i += 4) {
      const v = r() * 255;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 22 + r() * 18;
    }
    g.putImageData(img, 0, 0);
    grain = c;
  }
  return ctx.createPattern(grain, "repeat");
}

function age(t) { return t.year ? Math.min(1, Math.max(0, (2026 - t.year) / 21)) : 0.5; }

function paperPath(ctx, w, h, r = 5) {
  ctx.beginPath();
  ctx.moveTo(r, 0); ctx.lineTo(w - r, 0); ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r); ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h); ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath();
}

// The torn edge: ragged paper along the perforation, a few lighter fibres sticking out.
function tornPath(ctx, w, h, side, at, R) {
  const r = 5, pts = [];
  for (let y = 0; y <= h; y += 2.5) pts.push([at + (side === "left" ? 1 : -1) * (R() * 2.6 + (Math.sin(y * 0.9) + 1) * 0.6), y]);
  ctx.beginPath();
  if (side === "left") {
    ctx.moveTo(pts[0][0], 0);
    ctx.lineTo(w - r, 0); ctx.quadraticCurveTo(w, 0, w, r); ctx.lineTo(w, h - r); ctx.quadraticCurveTo(w, h, w - r, h);
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1]);
  } else {
    ctx.moveTo(r, 0);
    for (const p of pts) ctx.lineTo(p[0], p[1]);
    ctx.lineTo(r, h); ctx.quadraticCurveTo(0, h, 0, h - r); ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
  }
  ctx.closePath();
  return pts;
}
function fibres(ctx, pts, side, R) {
  ctx.save();
  ctx.strokeStyle = "rgba(255,252,244,.75)";
  ctx.lineWidth = 0.6;
  for (const [x, y] of pts) {
    if (R() < 0.55) continue;
    const d = (side === "left" ? -1 : 1) * (0.8 + R() * 1.8);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + d, y + (R() - 0.5) * 2); ctx.stroke();
  }
  ctx.restore();
}

// Aging and handling, drawn on top of everything: yellowing, grain, a crease, worn corners,
// print that has faded unevenly, and now and then pin holes or an old strip of tape.
function wear(ctx, t, w, h, R, vx0 = 0, vx1 = w) {
  const a = age(t);
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = `rgba(214, 186, 128, ${0.04 + a * 0.12})`;
  ctx.fillRect(0, 0, w, h);
  // edges darken a little more than the middle
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, w * 0.62);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(120, 90, 50, ${0.04 + a * 0.08})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = grainPattern(ctx);
  ctx.globalAlpha = 0.1;        // barely-there paper tooth; more than this reads as static
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
  // a fold: a soft light/dark ridge across the ticket
  if (R() < 0.38) {
    const x = w * (0.3 + R() * 0.45), tilt = (R() - 0.5) * 40;
    const lg = ctx.createLinearGradient(x - 6, 0, x + 6, 0);
    lg.addColorStop(0, "rgba(0,0,0,0)");
    lg.addColorStop(0.45, "rgba(80,60,40,.10)");
    lg.addColorStop(0.55, "rgba(255,255,255,.35)");
    lg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.translate(x, h / 2); ctx.rotate(tilt * Math.PI / 1800); ctx.translate(-x, -h / 2);
    ctx.fillStyle = lg;
    ctx.fillRect(x - 6, -20, 12, h + 40);
  }
  ctx.restore();
  // thermal print fades unevenly: a lighter patch somewhere on older tickets
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const fx = vx0 + (vx1 - vx0) * (0.2 + R() * 0.6), fy = h * (0.2 + R() * 0.6);
  const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 90 + R() * 120);
  fg.addColorStop(0, `rgba(250,244,228,${0.03 + a * 0.07})`);      // a hint of fading; the print must stay readable
  fg.addColorStop(1, "rgba(250,244,228,0)");
  ctx.fillStyle = fg;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  // pin holes (it was pinned to a corkboard once)
  if (R() < 0.12) {
    const px = vx1 - 22 - R() * 20, py = 14 + R() * 12;
    for (const [dx, dy] of [[0, 0], [9 + R() * 6, 3]]) {
      ctx.save();
      ctx.fillStyle = "rgba(40,30,20,.75)"; ctx.beginPath(); ctx.arc(px + dx, py + dy, 1.3, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(px + dx, py + dy, 2.2, 0, 7); ctx.stroke();
      ctx.restore();
    }
  }
  // an old strip of tape across one end, gone yellow
  if (R() < 0.08) {
    const left = R() < 0.5, tx = left ? vx0 + 14 : vx1 - 52;
    ctx.save();
    ctx.translate(tx + 19, h / 2); ctx.rotate((R() - 0.5) * 0.35);
    ctx.fillStyle = "rgba(236, 210, 140, .42)";
    ctx.fillRect(-19, -h * 0.62, 38, h * 1.24);
    ctx.strokeStyle = "rgba(190, 160, 90, .35)"; ctx.lineWidth = 0.8;
    ctx.strokeRect(-19, -h * 0.62, 38, h * 1.24);
    ctx.restore();
  }
  // rubbed corners
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const [cx, cy] of [[vx0, 0], [vx1, 0], [vx0, h], [vx1, h]]) {
    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 14 + R() * 10);
    cg.addColorStop(0, `rgba(255,250,235,${0.25 + a * 0.3})`);
    cg.addColorStop(1, "rgba(255,250,235,0)");
    ctx.fillStyle = cg;
    ctx.fillRect(cx - 30, cy - 30, 60, 60);
  }
  ctx.restore();
}

function waves(ctx, x0, y0, w, h, color, alpha, step = 5, amp = 3, freq = 22) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  ctx.strokeStyle = color; ctx.globalAlpha = alpha; ctx.lineWidth = 0.6;
  for (let y = y0 - 6; y < y0 + h + 6; y += step) {
    ctx.beginPath();
    for (let x = x0; x <= x0 + w; x += 3) ctx.lineTo(x, y + Math.sin(x / freq + y / 7) * amp + Math.sin(x / 7.3) * 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

function perforation(ctx, x, h, color = "rgba(0,0,0,.28)") {
  ctx.save();
  ctx.fillStyle = color;
  for (let y = 4; y < h - 2; y += 5) { ctx.beginPath(); ctx.arc(x, y, 0.95, 0, 7); ctx.fill(); }
  ctx.restore();
}

function barcode(ctx, x, y, w, h, R, vertical = true) {
  ctx.save();
  ctx.fillStyle = "rgba(20,20,20,.9)";
  let p = 0;
  const len = vertical ? h : w;
  while (p < len) {
    const bar = 0.8 + Math.floor(R() * 3) * 0.9, gap = 0.9 + Math.floor(R() * 3) * 0.8;
    if (p + bar > len) break;
    if (vertical) ctx.fillRect(x, y + p, w, bar); else ctx.fillRect(x + p, y, bar, h);
    p += bar + gap;
  }
  ctx.restore();
}

function label(ctx, s, x, y, color, size = 6.2, weight = 700, spacing = 0.6) {
  ctx.save();
  ctx.font = `${weight} ${size}px Inter`;
  ctx.fillStyle = color;
  ctx.textBaseline = "alphabetic";
  for (const ch of s) { ctx.fillText(ch, x, y); x += ctx.measureText(ch).width + spacing; }
  ctx.restore();
  return x;
}

// The print layer is never quite lined up with the pre-printed boxes.
function misregister(ctx, R) {
  ctx.translate(Math.round((R() - 0.5) * 5), Math.round((R() - 0.5) * 3.5));
  R();      // (was a tiny rotation: it blurred the print)
}
function inkFor(t) {
  const a = age(t);
  // older print goes a touch browner but stays dark enough to read at pocket size
  return { dot: `rgba(${Math.round(lerp(24, 44, a))},${Math.round(lerp(22, 34, a))},${Math.round(lerp(26, 30, a))},${lerp(0.97, 0.9, a)})`,
           thermal: `rgba(14,14,16,${lerp(0.96, 0.9, a)})` };
}

// ---------- the ticket styles ----------
// ---------- thermal bitmap print: the same 5x7 letters as solid pixels, the way BOCA ticket printers print ----------
function pix(ctx, s, x, y, p, bold = false) {
  ctx.beginPath();
  const w = p * 1.02;
  for (let pass = 0; pass < (bold ? 2 : 1); pass++) {
    const dx = pass * p * 0.5;
    for (let i = 0; i < s.length; i++) {
      const g = GLYPH[s[i]] || GLYPH[" "];
      const ox = x + i * ADV * p + dx;
      for (let row = 0; row < 7; row++)
        for (let col = 0; col < 5; col++)
          if (g[row][col]) ctx.rect(ox + col * p, y + row * p, w, w);
    }
  }
  ctx.fill();
}
// Centered line of thermal print inside [x0, x1], shrunk to fit.
function pixC(ctx, s, x0, x1, y, p, bold = false, min = 1) {
  s = dotSafe(s);
  p = fitPitch(s, p, x1 - x0 - 6, min);
  pix(ctx, s, (x0 + x1) / 2 - dotW(s, p) / 2, y, p, bold);
  return p * 7;
}
// A column of short lines written sideways up a stub.
function stubText(ctx, lines, x, y0, y1, p) {
  ctx.save();
  ctx.translate(x, y1);
  ctx.rotate(-Math.PI / 2);
  lines.forEach((s, i) => { s = dotSafe(s); const pp = fitPitch(s, p, y1 - y0 - 4, 0.8); pix(ctx, s, 2, i * p * 9.5, pp); });
  ctx.restore();
}
const COURIER = '"Courier New", Courier, "Nimbus Mono PS", monospace';
function mono(ctx, s, x, y, size, maxW = 9999, weight = 700, align = "left") {
  ctx.save();
  ctx.font = `${weight} ${size}px ${COURIER}`;
  let w = ctx.measureText(s).width, sx = 1;
  if (w > maxW) { sx = maxW / w; w = maxW; }
  ctx.translate(align === "center" ? x - w / 2 : align === "right" ? x - w : x, y);
  ctx.scale(sx, 1);
  ctx.textBaseline = "alphabetic";
  ctx.fillText(s, 0, 0);
  ctx.restore();
}
const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY3 = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function mixedDate(t) {
  if (!t.date) return t.year ? String(t.year) : "";
  const a = parts(t.date);
  if (t.end) { const b = parts(t.end); return `${MON3[a.m - 1]} ${a.d}${a.m === b.m ? "" : " " + MON3[b.m - 1]}-${b.d}, ${a.y}`; }
  return `${DAY3[a.wd]} ${MON3[a.m - 1]} ${String(a.d).padStart(2, "0")}, ${a.y}`;
}
const venueLine = (t) => t.addr ? `${t.addr}${t.city ? ", " + t.city.replace(/,? [A-Z]{2}$/, "").toUpperCase().slice(0, 12) : ""}` : (t.city || "");

/* Ticketmaster stock, 2000s and 2010s. Pre-printed: red field labels along the top, a security
   pattern, stubs at both ends (the left one you keep, the right one the venue tears off), and from
   2006 a barcode by the right edge. Printed by the box office's thermal printer: event code and seats
   along the top, then everything centered: presenter, artist, venue, street, date. Live Nation rooms
   used the same system on silver Live Nation stock with a red band. */
const TM_STOCK = {
  old: [["#d9e8f5", "#9ab9d6"], ["#dff0d8", "#8fbf86"], ["#f7dfe8", "#d29ab0"], ["#fbf0c8", "#d6c27a"]],
  new: [["#f7f3e1", "#b7c9a8"], ["#f6f0dc", "#c8b98d"], ["#f2f2ea", "#a8b8c8"]],
};
function drawTM(ctx, t, w, h, R, ink, liveNation) {
  const era = (t.year || 2010) < 2010 ? "old" : "new";
  const [paper, pat] = liveNation ? ["#e9eaec", "#9ea3aa"] : TM_STOCK[era][Math.floor(R() * TM_STOCK[era].length)];
  const LS = 98, RS = 432, BAND = 34, barcodeOn = (t.year || 2010) >= 2006;
  const labelRed = liveNation ? "#b51f26" : "#c43a2e";
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);
  waves(ctx, 0, 0, w, h, pat, 0.35, 4, 1.6, 9);
  // microprint of the seller's name, the way the stock carries it
  ctx.save();
  ctx.globalAlpha = liveNation ? 0.13 : 0.07;
  ctx.fillStyle = pat;
  ctx.font = liveNation ? "900 34px Inter" : "800 11px Inter";
  if (liveNation) { ctx.textAlign = "center"; ctx.fillText("LIVENATION.COM", (LS + RS) / 2, h / 2 + 18); }
  else for (let y = 16; y < h; y += 15) for (let x = (y % 30 ? 0 : -40); x < w; x += 92) ctx.fillText("ticketmaster", x, y);
  ctx.restore();
  // right edge: barcode on white, then the seller's band
  ctx.fillStyle = liveNation ? "#c8102e" : "#1f5aa6";
  ctx.fillRect(w - BAND, 0, BAND, h);
  ctx.save(); ctx.translate(w - BAND / 2 + 5, h / 2); ctx.rotate(-Math.PI / 2);
  ctx.font = liveNation ? "800 13px Inter" : "700 15px Inter"; ctx.fillStyle = "#fff"; ctx.textAlign = "center";
  ctx.fillText(liveNation ? "LIVENATION.com" : "ticketmaster", 0, 0); ctx.restore();
  if (barcodeOn) {
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.fillRect(w - BAND - 28, 0, 28, h);
    barcode(ctx, w - BAND - 23, 12, 18, h - 24, R);
  }
  if (liveNation) label(ctx, "LIVENATION.com", (LS + RS) / 2 - 30, h - 6, "rgba(90,90,96,.55)", 6, 800, 0.5);
  perforation(ctx, LS, h); perforation(ctx, RS, h);

  // pre-printed labels
  const cols = [[LS + 6, "EVENT CODE"], [LS + 74, "SECTION/AISLE"], [LS + 150, "ROW/BOX"], [LS + 206, "SEAT"], [LS + 256, "ADMISSION"]];
  cols.forEach(([x, s]) => label(ctx, s, x, 9, labelRed, 5.2, 700, 0.3));
  label(ctx, "SECTION/AISLE", 5, 9, labelRed, 5, 700, 0.2);
  label(ctx, "EVENT CODE", RS + 5, 9, labelRed, 5, 700, 0.2);

  // the print
  ctx.save();
  misregister(ctx, R);
  ctx.fillStyle = ink.dot;
  const code = eventCode(t), ga = t.seats !== "reserved";
  const top = [code, ga ? "GA" : "", ga ? "GEN" : "", ga ? "ADM" : "", "ADULT"];
  top.forEach((s, i) => s && pix(ctx, s, cols[i][0], 12, 1.45));
  if (ga) pixC(ctx, "STANDING ROOM", LS, RS, 30, 1.5);
  const lines = [];
  if (liveNation) lines.push(["LIVE NATION PRESENTS", 1.5, false]);
  const head = dotWrap(dotSafe(t.title), RS - LS - 16, 2.25, 2, 1.45);
  head.lines.forEach((l) => lines.push([l, head.p, true]));
  if (second(t)) lines.push([second(t), 1.45, false]);
  if (t.venue) lines.push([t.venue, 1.9, true]);
  const street = venueLine(t);
  if (street) lines.push([street, 1.45, false]);
  lines.push([dateLine(t), 1.9, true]);
  const gap = 4.4, y0 = ga ? 46 : 32;
  const total = lines.reduce((a, [, p], i) => a + p * 7 + (i ? gap : 0), 0);
  let y = y0 + Math.max(0, (h - 10 - y0 - total) / 2);
  for (const [l, p, b] of lines) { y += pixC(ctx, l, LS, RS, y, p, b) + gap; }
  // the stubs: what the usher and the venue keep
  const shortT = dotSafe(t.title).slice(0, 14);
  stubText(ctx, [ga ? "GA" : "SEC", ga ? "GEN ADM" : "ROW SEAT", code, shortT, shortDate(t)], 10, 14, h - 6, 1.15);
  stubText(ctx, [code, ga ? "GA ADM" : "RES", "ADULT", shortDate(t)], RS + 10, 14, h - 6, 1.1);
  ctx.restore();
  return { stampAt: [(LS + RS) / 2, h / 2 + 8] };
}

/* Comcast-Spectacor (New Era Tickets) stock at the Wells Fargo Center: pale mint card with the company
   name printed huge and faint across it, field labels along the top, centered lines in a narrow
   sans, a barcode down the right edge. */
function drawComcast(ctx, t, w, h, R, ink) {
  const LS = 92, RS = w - 46;
  ctx.fillStyle = "#e3f1e4";
  ctx.fillRect(0, 0, w, h);
  waves(ctx, 0, 0, w, h, "#8fbf98", 0.22, 5, 1.4, 12);
  ctx.save();
  ctx.globalAlpha = 0.085; ctx.fillStyle = "#4f8a5e"; ctx.textAlign = "center";
  ctx.font = "900 52px Inter";
  ctx.fillText("COMCAST", (LS + RS) / 2, 92);
  ctx.fillText("SPECTACOR", (LS + RS) / 2, 146);
  ctx.restore();
  perforation(ctx, LS, h);
  ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(RS, 0, w - RS, h);
  barcode(ctx, RS + 10, 12, 26, h - 24, R);
  [["SECTION", LS + 8], ["ROW", LS + 92], ["SEAT", LS + 150], ["ADMISSION/PRICE", LS + 230]].forEach(([s, x]) => label(ctx, s, x, 11, "#3c6b4a", 5.6, 800, 0.4));
  ctx.save();
  misregister(ctx, R);
  ctx.fillStyle = ink.thermal;
  const cx = (LS + RS) / 2, W = RS - LS - 20;
  let y = 46;
  const big = upper(t.title);
  let s = 26, lines;
  while (!(lines = thermalWrap(ctx, big, s, 800, W, 2, 0.8)) && s > 15) s -= 1;
  const rows = [];
  if (second(t)) rows.push([second(t), 13, 600]);
  rows.push([t.venue || "", 16, 700], ["No Cameras or Recorders", 10.5, 600], [mixedDate(t), 15, 700]);
  const total = (lines || [big]).length * s + rows.reduce((a, [, z]) => a + z * 1.35, 0);
  y = 30 + Math.max(0, (h - 40 - total) / 2);
  ctx.textAlign = "left";
  for (const l of lines || [big]) { y += s; centerThermal(ctx, l, cx, y, s, 800, W, 0.8); }
  for (const [l, z, wt] of rows) { if (!l) continue; y += z * 1.35; centerThermal(ctx, l, cx, y, z, wt, W, 0.86); }
  stubText(ctx, [t.seats === "reserved" ? "SEC ROW SEAT" : "GA", upper(t.title).slice(0, 14), shortDate(t), eventCode(t)], 12, 14, h - 8, 1.1);
  ctx.restore();
  return { stampAt: [cx, h / 2 + 6] };
}
function centerThermal(ctx, s, cx, y, size, weight, maxW, squeeze) {
  ctx.save();
  ctx.font = `${weight} ${size}px Inter`;
  let w = ctx.measureText(s).width * squeeze, sx = squeeze;
  if (w > maxW) { sx = squeeze * maxW / w; w = maxW; }
  ctx.translate(cx - w / 2, y); ctx.scale(sx, 1); ctx.fillText(s, 0, 0);
  ctx.restore();
}

/* Ticketfly hard tickets (2010s indie rooms): white thermal stock, the ticketfly name printed top left
   (navy "ticket", light blue "fly"), a big faint "tf" behind everything, the seat type top right,
   and the details typed in Courier down the left. Stub on the right with the name again. */
function drawTicketfly(ctx, t, w, h, R, ink) {
  const RS = w - 120;
  ctx.fillStyle = "#fbfbf8";
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.07; ctx.fillStyle = "#2aa6dc"; ctx.font = "italic 900 210px Inter";
  ctx.fillText("tf", RS - 250, h + 14);
  ctx.restore();
  const brand = (x, y, size) => {
    ctx.save();
    ctx.font = `900 ${size}px Inter`; ctx.fillStyle = "#16365c"; ctx.fillText("ticket", x, y);
    const wt = ctx.measureText("ticket").width;
    ctx.font = `italic 900 ${size}px Inter`; ctx.fillStyle = "#33aee3"; ctx.fillText("fly", x + wt + 1, y);
    ctx.restore();
  };
  brand(16, 36, 25);
  brand(RS + 14, 32, 18);
  perforation(ctx, RS, h, "rgba(0,0,0,.2)");
  ctx.save();
  misregister(ctx, R);
  ctx.fillStyle = ink.thermal;
  mono(ctx, t.seats === "reserved" ? "Sec:Reserved" : "Sec:General Adm", RS - 12, 24, 12, 160, 700, "right");
  const L = 18, W = RS - L - 14;
  let y = 64;
  const title = t.title;
  mono(ctx, title, L, y, 19, W, 700); y += 21;
  if (second(t)) { mono(ctx, second(t), L, y, 13, W, 700); y += 17; }
  if (t.venue) { mono(ctx, t.venue, L, y, 16, W, 700); y += 18; }
  const street = t.addr ? `${t.addr.replace(/\b([A-Z])([A-Z]+)\b/g, (m, a, b) => a + b.toLowerCase())}${t.city ? " " + t.city : ""}` : t.city;
  if (street) { mono(ctx, street, L, y, 13, W, 700); y += 19; }
  mono(ctx, mixedDate(t), L, y, 16, W, 700);
  mono(ctx, `${(t.id || "").replace(/\D/g, "").padStart(4, "0")}${Math.floor(R() * 900000 + 100000)}`, L, h - 12, 10, W, 700);
  // stub
  mono(ctx, title.slice(0, 15), RS + 14, 64, 11, w - RS - 22, 700);
  mono(ctx, mixedDate(t), RS + 14, 80, 10, w - RS - 22, 700);
  mono(ctx, t.seats === "reserved" ? "Sec:Reserved" : "Sec:GA", RS + 14, 98, 10, w - RS - 22, 700);
  barcode(ctx, RS + 14, 120, w - RS - 28, 40, R, false);
  ctx.restore();
  return { stampAt: [RS / 2 + 10, h / 2 + 10] };
}

/* AXS and Eventbrite hard tickets (2019 on): plain white thermal stock with the seller's colour down
   the left edge, everything centered in Courier, the entry type in a printed box, and a barcode on
   the stub. */
const COUNTER = { axs: ["#1b4f9c", "AXS"], eventbrite: ["#f05537", "eventbrite"] };
function drawCounter(ctx, t, w, h, R, ink) {
  const [color, name] = COUNTER[t.seller];
  const BAND = 22, RS = w - 92;
  ctx.fillStyle = "#fbfbf9";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, BAND, h);
  ctx.save(); ctx.translate(BAND / 2 + 5, h / 2); ctx.rotate(-Math.PI / 2);
  ctx.font = "800 13px Inter"; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.fillText(name, 0, 0); ctx.restore();
  perforation(ctx, RS, h, "rgba(0,0,0,.2)");
  ctx.save();
  misregister(ctx, R);
  ctx.fillStyle = ink.thermal;
  const cx = (BAND + RS) / 2, W = RS - BAND - 28;
  let y = 44;
  mono(ctx, t.title, cx, y, 19, W, 700, "center"); y += 18;
  if (second(t)) { mono(ctx, second(t), cx, y, 12, W, 700, "center"); y += 18; } else y += 6;
  mono(ctx, t.venue || t.city || "", cx, y, 16, W, 700, "center"); y += 20;
  mono(ctx, mixedDate(t), cx, y, 14, W, 700, "center"); y += 26;
  ctx.strokeStyle = ink.thermal; ctx.lineWidth = 1.2;
  label(ctx, "Entry Type", cx - 70, y - 4, "rgba(30,30,30,.7)", 7, 600, 0.3);
  ctx.strokeRect(cx - 70, y, 140, 20);
  mono(ctx, t.seats === "reserved" ? "Reserved" : "General Admission", cx, y + 14, 11, 130, 700, "center");
  ctx.strokeRect(cx + 82, y, 26, 20); ctx.strokeRect(cx + 112, y, 26, 20);
  barcode(ctx, cx - 60, h - 26, 120, 12, R, false);
  barcode(ctx, RS + 30, 16, 32, h - 32, R);
  ctx.restore();
  return { stampAt: [cx, h / 2] };
}

const BOX_STOCKS = ["#f4d5df", "#d9ecd2", "#f6edb9", "#d7e3f2", "#f0dcc2"];
function drawBoxOffice(ctx, t, w, h, R, ink, heading = "ADMIT ONE") {
  const stock = BOX_STOCKS[Math.floor(R() * BOX_STOCKS.length)];
  const STUB = 104;
  ctx.fillStyle = stock;
  ctx.fillRect(0, 0, w, h);
  waves(ctx, 0, 0, w, h, "#7a5a40", 0.07, 4, 1.4, 11);
  // ADMIT ONE printed big down the stub, red outline type
  ctx.save();
  ctx.translate(STUB / 2 + 9, h / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.font = "900 30px Inter";
  ctx.textAlign = "center";
  ctx.strokeStyle = "rgba(176,40,34,.75)";
  ctx.lineWidth = 1.2;
  ctx.strokeText(heading, 0, 0);
  ctx.restore();
  perforation(ctx, STUB, h);
  ctx.strokeStyle = "rgba(120,60,40,.35)";
  ctx.lineWidth = 1;
  ctx.strokeRect(STUB + 8, 8, w - STUB - 16, h - 16);
  label(ctx, heading === "ADMIT ONE" ? "GENERAL ADMISSION" : heading, STUB + 16, 22, "rgba(150,40,34,.85)", 7.5, 800, 1.2);

  ctx.save();
  misregister(ctx, R);
  ctx.fillStyle = ink.dot;
  const L = STUB + 16, W = w - L - 18;
  const lines = [];
  if (t.venue) lines.push([dotSafe(t.venue), fitPitch(dotSafe(t.venue), 1.35, W), false]);
  const head = dotWrap(dotSafe(t.title), W, 2.6, 2, 1.6);
  head.lines.forEach((l) => lines.push([l, head.p, true]));
  if (second(t)) lines.push([dotSafe(second(t)), fitPitch(dotSafe(second(t)), 1.3, W), false]);
  if (t.city) lines.push([dotSafe(t.city), fitPitch(dotSafe(t.city), 1.3, W), false]);
  lines.push([dateLine(t), 1.55, true]);
  const gap = 4.5, total = lines.reduce((a, [, p], i) => a + p * 7 + (i ? gap : 0), 0);
  let y = 30 + Math.max(0, (h - 44 - total) / 2);
  for (const [l, p, b] of lines) { dots(ctx, l, L, y, p, b); y += p * 7 + gap; }
  dots(ctx, shortDate(t), 14, 14, 1.15);
  dots(ctx, eventCode(t), 14, h - 22, 1.1);
  ctx.restore();
  return { stampAt: [STUB + (w - STUB) / 2, h / 2 + 6] };
}

const FEST = [["#ffcf3a", "#e2462f"], ["#5cc6b4", "#1f4f8f"], ["#ff8fb7", "#6a2c91"], ["#b6e05a", "#22663c"]];
// Each festival's own colours (taken from its posters and passes), chosen so its logo reads on them.
const FEST_COLORS = [
  [/bonnaroo/i, ["#1f362d", "#efe6b8"]], [/firefly/i, ["#1a1230", "#f6c98a"]], [/made in america/i, ["#ece6d8", "#c8102e"]],
  [/global citizen/i, ["#f2c230", "#1f2d5a"]], [/austin city limits/i, ["#f1e3bd", "#1f3c73"]], [/all points west/i, ["#c3e2ee", "#22476b"]],
  [/oceans calling/i, ["#86cbe9", "#0f4c75"]], [/sea\.hear\.now/i, ["#1d6f8c", "#f5d8a8"]], [/family values/i, ["#3a3a3a", "#e8452c"]],
];
const festColors = (t) => FEST_COLORS.find(([re]) => re.test(t.title))?.[1];
// Festival logos, printed across the top of the pass in place of the typed name. Add a festival here
// once its logo file is in assets/tickets/logos/ (a PNG or SVG with a see-through background).
const FEST_LOGOS = [
  [/bonnaroo/i, "bonnaroo.png"], [/firefly/i, "firefly.png"], [/oceans calling/i, "oceans-calling.svg"], [/sea\.hear\.now/i, "sea-hear-now.png"],
  [/austin city limits/i, "austin-city-limits.png"], [/global citizen/i, "global-citizen.png"], [/all points west/i, "all-points-west.png"],
];
const logoImages = {};
const festLogo = (t) => logoImages[FEST_LOGOS.find(([re]) => re.test(t.title))?.[1]];
/** Load the festival logos before the first ticket is drawn. A logo that fails to load is skipped. */
export function loadLogos() {
  return Promise.all(FEST_LOGOS.map(([, file]) => new Promise((done) => {
    const img = new Image();
    img.onload = () => { if (img.naturalWidth) logoImages[file] = img; done(); };
    img.onerror = done;
    img.src = `assets/tickets/logos/${file}`;
  })));
}
function drawFestival(ctx, t, w, h, R, ink) {
  const [bg, fg] = festColors(t) || FEST[Math.floor(R() * FEST.length)];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  // printed art: big soft sun rings
  ctx.save();
  ctx.globalAlpha = festLogo(t) ? 0.12 : 0.22; ctx.strokeStyle = fg; ctx.lineWidth = 7;   // fainter behind a logo
  for (let r = 30; r < 360; r += 22) { ctx.beginPath(); ctx.arc(w * 0.78, h * 1.1, r, 0, 7); ctx.stroke(); }
  ctx.restore();
  // foil strip
  const fx = w - 70;
  const fg2 = ctx.createLinearGradient(fx, 0, fx + 22, h);
  ["#d8d8de", "#f7f1c8", "#bfe6f2", "#f2c9ec", "#e9e9ee", "#c8f0d4", "#d8d8de"].forEach((c, i, a) => fg2.addColorStop(i / (a.length - 1), c));
  ctx.fillStyle = fg2;
  ctx.fillRect(fx, 0, 22, h);
  ctx.fillStyle = "rgba(255,255,255,.35)";
  for (let y = 0; y < h; y += 9) ctx.fillRect(fx, y, 22, 2);
  const days = t.end ? Math.round((Date.parse(t.end) - Date.parse(t.date)) / 864e5) + 1 : 1;
  const admit = days > 1 ? `${days}-DAY GENERAL ADMISSION` : "GENERAL ADMISSION";
  const logo = festLogo(t);
  const wide = logo && logo.naturalWidth / logo.naturalHeight >= 2.6;
  // white box the details are printed in: under a wide logo, or beside a badge-shaped one
  let bx = 16, by = 58, lw = 0;
  if (logo && wide) {
    const k = Math.min((fx - 40) / logo.naturalWidth, 54 / logo.naturalHeight);
    ctx.drawImage(logo, 18, 9 + (54 - logo.naturalHeight * k) / 2, logo.naturalWidth * k, logo.naturalHeight * k);
    by = 72;
  } else if (logo) {
    const k = Math.min(150 / logo.naturalWidth, (h - 44) / logo.naturalHeight);
    lw = logo.naturalWidth * k;
    ctx.drawImage(logo, 16, (h - logo.naturalHeight * k) / 2, lw, logo.naturalHeight * k);
    bx = 16 + lw + 14; by = 16;
  } else {
    label(ctx, admit, 18, 26, fg, 10, 900, 1.6);
    ctx.save();
    ctx.fillStyle = fg;
    let s = 26, l;
    while (!(l = thermalWrap(ctx, upper(t.title), s, 900, fx - 36, 1)) && s > 14) s -= 1;
    thermal(ctx, upper(t.title), 18, 50, s, 900, fx - 36, 0.92);
    ctx.restore();
  }
  ctx.fillStyle = "rgba(255,255,255,.92)";
  ctx.fillRect(bx, by, fx - 16 - bx, h - 16 - by);
  perforation(ctx, w - 40, h);

  ctx.save();
  misregister(ctx, R);
  ctx.fillStyle = ink.thermal;
  const L = bx + 10, W = fx - 26 - L;
  let y = by + 24;
  if (logo && !wide) {      // beside a badge the name is printed too, as on a real pass
    let s = 16;
    while (!thermalWrap(ctx, upper(t.title), s, 900, W, 1) && s > 10) s -= 1;
    thermal(ctx, upper(t.title), L, y + 2, s, 900, W); y += 24;
  }
  if (t.sub) { thermal(ctx, upper(t.sub), L, y, 13, 700, W); y += 20; }
  thermal(ctx, upper([t.venue, t.city].filter(Boolean).join(" · ")), L, y, logo && !wide ? 10.5 : 12, 600, W); y += 22;
  thermal(ctx, dateLine(t), L, y, 15, 800, W); y += 20;
  thermal(ctx, logo ? `${admit} · RAIN OR SHINE` : "WRISTBAND EXCHANGE · RAIN OR SHINE", L, y, 9.5, 700, W);
  barcode(ctx, L, h - 34, 150, 14, R, false);
  ctx.restore();
  return { stampAt: [fx / 2, h / 2 + 10] };
}

function drawMovie(ctx, t, w, h, R, ink) {
  ctx.fillStyle = "#fbfaf7";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#6b2d8f";
  ctx.fillRect(0, 0, w, 30);
  label(ctx, "ADMIT ONE", 14, 20, "#fff", 12, 900, 2.5);
  label(ctx, "CINEMA", w - 64, 20, "rgba(255,255,255,.75)", 9, 800, 1.5);
  ctx.save();
  misregister(ctx, R);
  ctx.fillStyle = ink.thermal;
  let s = 28, lines;
  while (!(lines = thermalWrap(ctx, upper(t.title), s, 800, w - 30, 2)) && s > 14) s -= 2;
  let y = 52;
  for (const l of lines || [upper(t.title)]) { y += s; thermal(ctx, l, 14, y, s, 800, w - 30); }
  y += 26; thermal(ctx, dateLine(t), 14, y, 13, 700, w - 30);
  y += 18; thermal(ctx, "ADULT", 14, y, 11, 600);
  barcode(ctx, 14, h - 30, w - 28, 16, R, false);
  ctx.restore();
  return { stampAt: [w / 2, h / 2] };
}

function drawSports(ctx, t, w, h, R, ink) {
  ctx.fillStyle = "#f5f2ec";
  ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = "#1c2f6b";
  for (let x = 8; x < w; x += 9) ctx.fillRect(x, 0, 1, h);
  ctx.restore();
  ctx.fillStyle = "#b51f2f";
  ctx.fillRect(0, 0, w, 34);
  label(ctx, "GAME DAY", 16, 23, "#fff", 13, 900, 3);
  return { ...drawBoxOfficeLines(ctx, t, w, h, R, ink, 120, 46), stampAt: [w / 2, h / 2 + 10] };
}
function drawBoxOfficeLines(ctx, t, w, h, R, ink, L, top) {
  const STUB = L - 14;
  perforation(ctx, STUB, h);
  ["SEC", "ROW", "SEAT"].forEach((s, i) => label(ctx, s, 12 + i * 30, top - 2, "#7b1a24"));
  ctx.save();
  misregister(ctx, R);
  ctx.fillStyle = ink.dot;
  const W = w - L - 16;
  const lines = [];
  const head = dotWrap(dotSafe(t.title), W, 2.4, 2, 1.5);
  head.lines.forEach((l) => lines.push([l, head.p, true]));
  if (second(t)) lines.push([dotSafe(second(t)), fitPitch(dotSafe(second(t)), 1.3, W), false]);
  if (t.venue) lines.push([dotSafe(t.venue), fitPitch(dotSafe(t.venue), 1.4, W), false]);
  if (t.city) lines.push([dotSafe(t.city), fitPitch(dotSafe(t.city), 1.3, W), false]);
  lines.push([dateLine(t), 1.5, true]);
  const gap = 4.5, total = lines.reduce((a, [, p], i) => a + p * 7 + (i ? gap : 0), 0);
  let y = top + Math.max(0, (h - top - 14 - total) / 2);
  for (const [l, p, b] of lines) { dots(ctx, l, L, y, p, b); y += p * 7 + gap; }
  dots(ctx, eventCode(t), 12, top + 20, 1.15);
  dots(ctx, shortDate(t), 12, top + 36, 1.15);
  ctx.restore();
  return {};
}

function drawAdmission(ctx, t, w, h, R, ink) {
  return drawBoxOffice(ctx, t, w, h, R, ink, "ADMISSION");
}


// ---------- canvas setup and the public draw call ----------
export function prepare(canvas, w, scale) {
  // Drawn at twice the screen's pixels (up to 3x): the binder sits in a 3D scene that enlarges pages a
  // hair, and a canvas drawn at exactly 1:1 goes soft when that happens.
  const dpr = Math.min(3, (window.devicePixelRatio || 1) * 2);
  const cw = Math.round(w * scale * dpr), ch = Math.round(TH * scale * dpr);
  if (canvas.width !== cw) canvas.width = cw;
  if (canvas.height !== ch) canvas.height = ch;
  canvas.style.width = (cw / dpr) + "px";       // exactly the pixels drawn, so the browser never resamples it
  canvas.style.height = (ch / dpr) + "px";
  const ctx = canvas.getContext("2d");
  ctx.setTransform(cw / w, 0, 0, ch / TH, 0, 0);
  ctx.clearRect(0, 0, w, TH);
  return ctx;
}

/** Draw ticket `t` into `canvas`; `scale` is CSS pixels per unit (a 5.5" ticket is 550 units wide). */
export function drawFront(canvas, t, scale) {
  const w = fullWidth(t), h = TH, vw = ticketWidth(t);
  const ctx = prepare(canvas, vw, scale);
  const R = rng(t.id), RT = rng(t.id + "tear");
  const ink = inkFor(t);
  const tr = tear(t);
  ctx.save();
  let edge = null, vx0 = 0, vx1 = w;
  if (tr) {
    const [side, at] = tr;
    if (side === "left") { ctx.translate(-(at - FIBER), 0); vx0 = at; } else vx1 = at;
    edge = tornPath(ctx, w, h, side, at, RT);
  } else paperPath(ctx, w, h);
  ctx.clip();
  let info;
  switch (t.seller) {
    case "ticketmaster": info = drawTM(ctx, t, w, h, R, ink, false); break;
    case "livenation": info = drawTM(ctx, t, w, h, R, ink, true); break;
    case "comcast": info = drawComcast(ctx, t, w, h, R, ink); break;
    case "ticketfly": info = drawTicketfly(ctx, t, w, h, R, ink); break;
    case "eventbrite": case "axs": info = drawCounter(ctx, t, w, h, R, ink); break;
    case "festival": info = drawFestival(ctx, t, w, h, R, ink); break;
    case "movie": info = drawMovie(ctx, t, w, h, R, ink); break;
    case "sports": info = drawSports(ctx, t, w, h, R, ink); break;
    case "admission": info = drawAdmission(ctx, t, w, h, R, ink); break;
    default: info = drawBoxOffice(ctx, t, w, h, R, ink);
  }
  wear(ctx, t, w, h, R, vx0, vx1);
  ctx.restore();
  if (edge) {                    // fibres stick out past the clipped edge, so draw them unclipped
    ctx.save();
    if (tr[0] === "left") ctx.translate(-(tr[1] - FIBER), 0);
    fibres(ctx, edge, tr[0], RT);
    ctx.restore();
  }
  return canvas;
}

export const ticketLabel = (t) =>
  [t.title, second(t), t.venue, t.city, t.date ? longDate(t) : "date unknown"].filter(Boolean).join(", ");
