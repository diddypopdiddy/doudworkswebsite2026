import { esc, scope, audioCtx, reducedMotion, tick } from "../util.js";
import { SITE } from "../data.js";

/* The payphone pulled off an old building, now on the basement wall.
   The camera pushes in on the sticker. The email controls stay put through the zoom.
   The postal sticker uses the same handwriting as the note on the back of the business card.
   The keypad really beeps. Push the coin return door in and change spills out (sometimes more than you put in). */

const ART_W = 764, ART_H = 1643;
const STICKER = { x: 240, y: 1268, w: 468, h: 299, rot: -4 };
// The slit of the coin slot (art px): centre, and the box the coin flies through on its way in.
const COIN = { x: 253, y: 188, box: 380 };
// The "PUSH FOR COIN RETURN" door (art px). It hangs from its top edge and swings back into the phone.
const PLATE = { x: 81, y: 1303, w: 103, h: 234 };
// Real US coin sizes (mm), drawn relative to a quarter. col = column in assets/objects/coins.webp.
const COINS = {
  q: { cents: 25, mm: 24.26, col: 0, edge: "silver", rate: 0.92 },
  d: { cents: 10, mm: 17.91, col: 1, edge: "silver", rate: 1.26 },
  n: { cents: 5, mm: 21.21, col: 2, edge: "nickel", rate: 1.0 },
  p: { cents: 1, mm: 19.05, col: 3, edge: "copper", rate: 1.12 },
};
// Real recordings (public domain, see source-art/coin-return/SOURCES.md): coins in a metal cup, coins on a floor.
const SFX_NAMES = ["coin-floor", "coins-floor", "coin-cup-1", "coin-cup-2", "coin-cup-3", "coin-cup-4", "coins-rattle"];
// The cord stays anchored at its connector while the handset lifts.
const HS = { w: 427, h: 1454, scale: 0.57, left: 74, top: 458, plugX: 55, plugY: 735 };
const KEYS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["*", "0", "#"],
];
const KEY_X = [424, 499, 574], KEY_Y = [654, 716, 778, 839];
const DTMF_ROW = [697, 770, 852, 941], DTMF_COL = [1209, 1336, 1477];
const pct = (v, of) => (v / of) * 100 + "%";

function tone(freqs, ms, vol = 0.07) {
  const a = audioCtx(); if (!a) return;
  const t = a.currentTime, g = a.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.setValueAtTime(vol, t + ms / 1000 - 0.03); g.gain.linearRampToValueAtTime(0, t + ms / 1000);
  g.connect(a.destination);
  freqs.forEach((f) => { const o = a.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + ms / 1000 + 0.02); });
}

const sfx = {};
let sfxLoad;
function loadSfx() {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (sfxLoad || !OAC) return;
  const dec = new OAC(1, 1, 44100); // decoding here needs no click first, unlike a live audio context
  sfxLoad = Promise.all(SFX_NAMES.map(async (n) => {
    try {
      const buf = await (await fetch(`assets/sfx/${n}.m4a`)).arrayBuffer();
      sfx[n] = await new Promise((ok, no) => { const pr = dec.decodeAudioData(buf, ok, no); if (pr && pr.catch) pr.catch(no); });
    } catch { /* no sample: the synth clink below covers it */ }
  }));
}
function play(name, { rate = 1, vol = 1, pan = 0, delay = 0 } = {}) {
  const a = audioCtx(), b = sfx[name]; if (!a || !b) return false;
  const src = a.createBufferSource(), g = a.createGain();
  src.buffer = b; src.playbackRate.value = rate; g.gain.value = vol;
  let out = src.connect(g);
  if (a.createStereoPanner) { const pn = a.createStereoPanner(); pn.pan.value = pan; out = out.connect(pn); }
  out.connect(a.destination);
  src.start(a.currentTime + delay);
  return true;
}

// A coin with two real faces and a stack of edge discs between them, so it has thickness when it turns edge-on.
function coinHTML(kind, d) {
  const k = COINS[kind], t = d * 0.036;
  return `<span class="rcoin-spin is-${k.edge}" style="--col:${k.col};--pp:${(d * 5).toFixed(1)}px">${[-0.66, -0.22, 0.22, 0.66].map((z) => `<i class="rcoin-e" style="transform:translateZ(${(z * t).toFixed(2)}px)"></i>`).join("")}<i class="rcoin-f" style="transform:translateZ(${t.toFixed(2)}px)"></i><i class="rcoin-b" style="transform:rotateY(180deg) translateZ(${t.toFixed(2)}px)"></i></span>`;
}

// Keep the sticker lettering tied to the same address as the email and copy buttons.
function stickerSVG(email) {
  const at = email.indexOf("@");
  const rule = (x, y, w) => `<path d="M${x} ${y}h${w}" stroke="#1c3f94" stroke-width="2" opacity=".45"/>`;
  return `<svg viewBox="0 0 940 600" aria-hidden="true" focusable="false">
    <defs>
      <clipPath id="stk-shape"><path d="M18 0H858L940 72V582a18 18 0 0 1-18 18H18a18 18 0 0 1-18-18V18A18 18 0 0 1 18 0Z"/></clipPath>
      <linearGradient id="stk-paper" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fbfaf5"/><stop offset=".8" stop-color="#f1eee4"/><stop offset="1" stop-color="#e6e1d2"/></linearGradient>
      <radialGradient id="stk-worn" cx=".5" cy=".5" r=".75"><stop offset=".62" stop-color="#5b4a2e" stop-opacity="0"/><stop offset="1" stop-color="#5b4a2e" stop-opacity=".26"/></radialGradient>
      <linearGradient id="stk-fold" x1=".15" y1=".1" x2=".7" y2=".85"><stop offset="0" stop-color="#f4f1e7"/><stop offset="1" stop-color="#c9c2ae"/></linearGradient>
      <filter id="stk-grime" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .32  0 0 0 0 .26  0 0 0 0 .17  0 0 0 1.5 -.62"/></filter>
    </defs>
    <g clip-path="url(#stk-shape)">
      <rect width="940" height="600" fill="url(#stk-paper)"/>
      <rect width="940" height="92" fill="#1c3f94"/>
      <rect y="92" width="940" height="13" fill="#c9212c"/>
      <text x="34" y="67" fill="#fff" font-family="Inter, Arial, sans-serif" font-size="60" font-weight="900" font-style="italic" letter-spacing="-1">USPS POSTAGE</text>
      <g fill="#1c3f94" font-family="Inter, Arial, sans-serif" font-weight="800">
        <text x="34" y="146" font-size="24">FROM:</text>
        <text x="34" y="398" font-size="34">TO:</text>
        <text x="906" y="582" font-size="15" font-weight="600" text-anchor="end" opacity=".7">LABEL 818, BASEMENT ISSUE</text>
      </g>
      ${rule(130, 148, 330)}${rule(34, 204, 426)}${rule(34, 260, 426)}${rule(110, 400, 780)}${rule(110, 468, 780)}${rule(110, 536, 780)}
      <rect width="940" height="600" filter="url(#stk-grime)" opacity=".32" style="mix-blend-mode:multiply"/>
      <rect width="940" height="600" fill="url(#stk-worn)"/>
      <g class="sticker-ink" fill="#211c19" stroke="#211c19" stroke-width="2">
        <text x="34" y="316" font-size="144" textLength="872" lengthAdjust="spacingAndGlyphs" transform="rotate(-1 34 316)">${esc(email.slice(0, at).toUpperCase())}</text>
        <text x="108" y="527" font-size="166" textLength="780" lengthAdjust="spacingAndGlyphs" transform="rotate(.5 108 527)">${esc(email.slice(at).toUpperCase())}</text>
      </g>
    </g>
    <path d="M858 0 940 72 870 80Z" fill="rgba(0,0,0,.28)" transform="translate(-5 6)"/>
    <path d="M858 0 940 72 870 80Z" fill="url(#stk-fold)"/>
  </svg>`;
}

// Only these public topic keys may supply a subject. Never pass URL text to mailto.
const subjects = {
  music: "Making music together",
  art: "Showing your artwork",
  video: "A video project together",
  teaching: "A workshop at our school",
  ai: "An idea for an app",
  work: "Working together",
};
export const isInvitation = topic => Object.hasOwn(subjects, topic);
export const subjectFor = topic => isInvitation(topic) ? subjects[topic] : "Hey Vince";

export default {
  mount(root, { route }) {
    const S = scope();
    const invited = isInvitation(route.topic);
    const subject = subjectFor(route.topic);
    const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`;
    const coinPosition = `left:${pct(COIN.x, ART_W)};top:${pct(COIN.y, ART_H)}`;

    root.innerHTML = `
      <div class="phone-wall basement-wall"></div>
      <section class="phone-scene${invited ? " has-message" : ""}" aria-label="Contact Vince">
        <div class="phone-contact">
          ${invited ? `<div class="call-slip">
            <div><strong>Telephone message</strong><span>For Vince Doud</span></div>
            <p><small>Re</small><span>${esc(subject)}</span></p>
          </div>` : ""}
          <span class="phone-address" data-address>${esc(SITE.email)}</span>
          <a class="btn" href="${mailto}">Email Vince <span aria-hidden="true">↗</span></a>
          <button class="btn is-ghost" data-copy>Copy email</button>
          <button class="phone-zoom" data-zoom>Zoom in</button>
          <span class="phone-feedback" role="status" data-feedback></span>
        </div>
        <div class="phone-cam" data-cam>
          <div class="phone" data-phone style="aspect-ratio:${ART_W} / ${ART_H}">
            <img class="phone-art" src="assets/objects/payphone-front-off-hook.webp" alt="A Bell Atlantic payphone mounted on the brick wall" width="${ART_W}" height="${ART_H}" draggable="false">
            <button class="coin-slot" data-coin aria-label="Drop a coin in the slot" style="${coinPosition}"></button>
            <span class="coin-in" data-coin-in aria-hidden="true" style="left:${pct(COIN.x - COIN.box, ART_W)};top:${pct(COIN.y - COIN.box / 2, ART_H)};width:${pct(COIN.box, ART_W)};height:${pct(COIN.box, ART_H)}"></span>
            <button class="coin-return" data-return aria-label="Push for coin return" style="left:${pct(PLATE.x, ART_W)};top:${pct(PLATE.y, ART_H)};width:${pct(PLATE.w, ART_W)};height:${pct(PLATE.h, ART_H)}">
              <span class="coin-return-box">
                <span class="coin-return-well"></span>
                <span class="coin-return-plate" style="background-size:${(ART_W / PLATE.w) * 100}% auto;background-position:${(PLATE.x / (ART_W - PLATE.w)) * 100}% ${(PLATE.y / (ART_H - PLATE.h)) * 100}%"><i></i></span>
              </span>
            </button>
            <div class="coin-layer" data-coins aria-hidden="true"></div>
            <button class="handset" data-handset aria-label="Pick up the handset to write an email" style="left:${pct(HS.left, ART_W)};top:${pct(HS.top, ART_H)};width:${pct(HS.w * HS.scale, ART_W)};height:${pct(HS.h * HS.scale, ART_H)};transform-origin:${pct(HS.plugX, HS.w)} ${pct(HS.plugY, HS.h)}">
              <img src="assets/objects/payphone-handset.webp" alt="" draggable="false">
            </button>
            ${KEYS.flatMap((row, r) => row.map((k, c) => `<button class="phone-key" data-key="${k}" data-r="${r}" data-c="${c}" aria-label="Key ${k}" style="left:${pct(KEY_X[c], ART_W)};top:${pct(KEY_Y[r], ART_H)}"></button>`)).join("")}
            <a class="sticker" href="${mailto}" data-sticker style="left:${pct(STICKER.x, ART_W)};top:${pct(STICKER.y, ART_H)};width:${pct(STICKER.w, ART_W)};height:${pct(STICKER.h, ART_H)};--rot:${STICKER.rot}deg" aria-label="Email Vince at ${esc(SITE.email)}">
              ${stickerSVG(SITE.email)}
            </a>
          </div>
        </div>
        <div class="phone-dial" data-dial aria-live="polite"></div>
      </section>`;

    const $ = (s) => root.querySelector(s);
    const cam = $("[data-cam]"), phone = $("[data-phone]"), dial = $("[data-dial]"), zoomBtn = $("[data-zoom]");

    const address = $("[data-address]"), feedback = $("[data-feedback]");
    let messageTimer;
    S.on($("[data-copy]"), "click", async () => {
      try {
        await navigator.clipboard.writeText(SITE.email);
        if (!root.isConnected) return;
        feedback.textContent = "Email copied";
      } catch {
        // Some browsers block the Clipboard API. Leave the real text selected.
        if (!root.isConnected) return;
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        feedback.textContent = "Use Copy on the selected email";
      }
      clearTimeout(messageTimer);
      messageTimer = setTimeout(() => { feedback.textContent = ""; }, 3600);
    });
    S.add(() => clearTimeout(messageTimer));

    /* ---------- camera push onto the sticker ---------- */
    const controls = phone.querySelectorAll("button");
    let zoomed = false, autoZoom;
    const applyZoom = () => {
      // Use untransformed dimensions, including when rotating midway through a zoom.
      const w = phone.offsetWidth, h = phone.offsetHeight;
      const dx = ((STICKER.x + STICKER.w / 2) / ART_W - 0.5) * w;
      const dy = ((STICKER.y + STICKER.h / 2) / ART_H - 0.5) * h;
      const z = Math.min(2.3, (cam.clientWidth * 0.54) / ((STICKER.w / ART_W) * w));
      cam.style.transform = zoomed ? `scale(${z}) translate(${-dx}px, ${-dy}px)` : "";
      zoomBtn.textContent = zoomed ? "Step back" : "Zoom in";
      // The return door is beside the sticker. All other buttons leave the frame.
      controls.forEach((b) => { b.disabled = zoomed && !b.hasAttribute("data-return"); });
    };
    const stopAutoZoom = () => clearTimeout(autoZoom);
    S.on(zoomBtn, "click", () => { stopAutoZoom(); zoomed = !zoomed; applyZoom(); });
    S.on(phone, "pointerdown", stopAutoZoom);
    S.on(phone, "focusin", stopAutoZoom);
    const sizeObserver = new ResizeObserver(applyZoom);
    sizeObserver.observe(cam);
    sizeObserver.observe(phone);
    S.add(() => sizeObserver.disconnect());
    if (!invited) autoZoom = S.timeout(() => { zoomed = true; applyZoom(); }, reducedMotion() ? 0 : 900);
    S.add(stopAutoZoom);

    /* ---------- keypad ---------- */
    let dialed = "", dialTimer = 0;
    root.querySelectorAll(".phone-key").forEach((b) =>
      S.on(b, "click", () => {
        tone([DTMF_ROW[+b.dataset.r], DTMF_COL[+b.dataset.c]], 160);
        b.classList.remove("is-press"); void b.offsetWidth; b.classList.add("is-press");
        dialed = (dialed + b.dataset.key).slice(-12);
        dial.textContent = dialed; dial.classList.add("is-on");
        clearTimeout(dialTimer);
        dialTimer = setTimeout(() => { dial.classList.remove("is-on"); dialed = ""; }, 2200);
      }),
    );
    S.add(() => clearTimeout(dialTimer));

    const handset = $("[data-handset]");
    // An invitation only lifts the receiver. The mail app waits for a deliberate click.
    if (invited && !reducedMotion()) {
      const cancelLift = () => phone.classList.remove("is-answering");
      const lift = S.timeout(() => phone.classList.add("is-answering"), 310);
      S.on(root, "pointerdown", () => { clearTimeout(lift); cancelLift(); });
      S.timeout(cancelLift, 2950);
    }
    let mailTimer;
    S.on(handset, "click", () => {
      phone.classList.remove("is-answering");
      if (phone.classList.contains("is-lifted")) {
        clearTimeout(mailTimer);
        phone.classList.remove("is-lifted");
        dial.classList.remove("is-on");
        return;
      }
      phone.classList.add("is-lifted");
      tone([350, 440], 1100, 0.05);
      dial.textContent = "DIAL TONE… OPENING EMAIL"; dial.classList.add("is-on");
      mailTimer = S.timeout(() => { location.href = mailto; }, 900);
      S.timeout(() => { phone.classList.remove("is-lifted"); dial.classList.remove("is-on"); }, 3200);
    });

    let credit = 0; // what's been dropped in the slot; the coin return gives it back

    /* ---------- a coin, for old times' sake ---------- */
    // A quarter comes up to the slot, turns edge-on, gets pushed in, then you hear it drop through the phone.
    const coinIn = $("[data-coin-in]");
    S.on($("[data-coin]"), "click", () => {
      credit += 25;
      const d = phone.offsetWidth * 0.088;
      const el = document.createElement("span");
      el.className = "incoin";
      el.style.width = el.style.height = d + "px";
      el.innerHTML = coinHTML("q", d);
      coinIn.appendChild(el);
      S.timeout(() => el.remove(), 1100);
      S.timeout(() => tick(0.03), 640); // metal on metal as it meets the slot
      S.timeout(() => {
        // down the chute and into the box
        if (play("coin-cup-2", { rate: 0.9, vol: 0.2, pan: -0.2 })) {
          play(`coin-cup-${Math.random() < 0.5 ? 1 : 3}`, { rate: 0.74, vol: 0.14, pan: -0.2, delay: 0.2 });
          play("coin-cup-4", { rate: 0.6, vol: 0.17, pan: -0.2, delay: 0.42 });
        } else { tone([2093], 70, 0.05); S.timeout(() => tone([2637], 110, 0.04), 90); }
        S.timeout(() => tone([105], 80, 0.06), 470);
      }, 930);
      S.timeout(() => {
        dial.textContent = "25¢ · THANKS! EMAIL’S ON THE STICKER"; dial.classList.add("is-on");
        clearTimeout(dialTimer); dialTimer = setTimeout(() => dial.classList.remove("is-on"), 2600);
      }, 1250);
    });

    /* ---------- coin return: push the door in and the change spills out ---------- */
    // Anything you dropped in the slot comes back, and like a real payphone, sometimes somebody left theirs.
    // The door hangs from its top edge: hold it in and it stays in, let go and it slaps shut.
    let pushes = 0, raf = 0, held = false, isIn = false, inAt = 0, minHold = 0, backTimer = 0;
    const plate = $("[data-return]"), layer = $("[data-coins]");
    const live = [];
    const clink = (f, vol = 0.045) => { tone([f, f * 1.51], 55, vol); };
    loadSfx();

    function haul() {
      const out = [];
      for (let c = credit; c >= 25; c -= 25) out.push("q");
      credit = 0;
      const r = Math.random();
      const found = pushes === 1 && !out.length ? 2 + Math.floor(Math.random() * 2) // the first push always pays out
        : r < 0.1 ? 6 + Math.floor(Math.random() * 4)                           // jackpot
        : r < 0.75 ? 1 + Math.floor(Math.random() * 3)
        : out.length ? 0 : 1;
      const bag = "qqqddddnnnpppp";
      for (let i = 0; i < found; i++) out.push(bag[Math.floor(Math.random() * bag.length)]);
      return out.slice(0, 12);
    }

    function spawn(kind, delay, i, batch) {
      const H = phone.offsetHeight, W = phone.offsetWidth;
      const k = COINS[kind], d = (k.mm / 24.26) * W * 0.088;
      const el = document.createElement("span");
      el.className = "rcoin";
      el.style.width = el.style.height = d + "px";
      el.innerHTML = coinHTML(kind, d);
      layer.appendChild(el);
      // they come out of the dark gap under the swung-in door
      live.push({ el, spin: el.firstChild, d, kind,
        x: ((PLATE.x + PLATE.w * (0.3 + Math.random() * 0.4)) / ART_W) * W,
        y: ((PLATE.y + PLATE.h * (0.84 + Math.random() * 0.06)) / ART_H) * H,
        vx: (Math.random() - 0.5) * H * 0.2, vy: -H * (0.03 + Math.random() * 0.1),
        az: Math.random() * 360, th: Math.random() * 6.28, w: (7 + Math.random() * 10) * (Math.random() < 0.5 ? -1 : 1),
        bz: Math.random() * 360, vb: (Math.random() - 0.5) * 300,
        t: -delay, age: 0, started: false, rate: k.rate * (0.95 + Math.random() * 0.1),
        cup: batch < 6 || i % 2 === 0, solo: batch < 5 || i % 3 === 0, lead: batch >= 5 && i === 0 });
    }

    // A coin that has dropped out of frame still has to hit the basement floor: that's the sound you hear.
    function land(c, pan) {
      if (c.lead) play("coins-floor", { vol: 0.6, pan: pan * 0.5, delay: 0.2 });
      if (!c.solo) return;
      const d = 0.16 + Math.random() * 0.22;
      if (!play("coin-floor", { rate: c.rate, vol: c.lead ? 0.3 : 0.32 + Math.random() * 0.3, pan, delay: d }))
        S.timeout(() => clink(2200 * c.rate, 0.04), d * 1000);
    }

    let last = 0;
    function step(now) {
      const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now;
      const H = phone.offsetHeight, W = phone.offsetWidth, r = phone.getBoundingClientRect();
      const k = H / r.height, bottom = (innerHeight - r.top) * k; // the bottom of the screen, in the phone's own px
      const g = H * 2.7;
      for (let i = live.length - 1; i >= 0; i--) {
        const c = live[i];
        c.t += dt;
        if (c.t < 0) continue;
        const pan = Math.max(-1, Math.min(1, ((r.left + c.x / k) / innerWidth) * 2 - 1)) * 0.6;
        if (!c.started) {
          c.started = true;
          if (c.cup) play(`coin-cup-${1 + Math.floor(Math.random() * 4)}`, { rate: c.rate * 1.1, vol: 0.16 + Math.random() * 0.14, pan });
        }
        c.age += dt;
        c.vy += g * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.th += c.w * dt; c.bz += c.vb * dt;
        if (c.y - c.d > bottom || c.x < -W * 3 || c.x > W * 4) { c.el.remove(); live.splice(i, 1); land(c, pan); continue; }
        // small and in shadow inside the cup, then out toward you
        const scale = 0.5 + 0.5 * Math.min(1, c.age / 0.2) + Math.min(0.3, c.age * 0.2);
        c.el.style.opacity = Math.min(1, c.age / 0.05);
        c.el.style.transform = `translate(${c.x - c.d / 2}px, ${c.y - c.d / 2}px) scale(${scale})`;
        c.spin.style.transform = `perspective(${c.d * 5}px) rotateZ(${c.az}deg) rotateX(${c.th}rad) rotateZ(${c.bz}deg)`;
        // light from the upper left: the face dims as it turns away and flashes when it catches the lamp
        const a = (c.az * Math.PI) / 180, sn = Math.sin(c.th);
        let nx = Math.sin(a) * sn, ny = -Math.cos(a) * sn, nz = Math.cos(c.th);
        if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
        const lit = Math.max(0, nx * -0.37 + ny * -0.56 + nz * 0.74);
        c.spin.style.setProperty("--s", Math.min(0.88, (1 - lit) * 0.6 + Math.max(0, 0.75 * (1 - c.age / 0.22))).toFixed(3));
        c.spin.style.setProperty("--g", (Math.pow(lit, 16) * 0.85).toFixed(3));
      }
      raf = live.length ? requestAnimationFrame(step) : 0;
      if (!raf) last = 0;
    }

    function pushIn() {
      if (isIn) return;
      isIn = true; inAt = performance.now(); pushes++;
      clearTimeout(backTimer);
      plate.classList.remove("is-back"); plate.classList.add("is-in");
      tone([150], 70, 0.06); // the clunk of the door
      const coins = haul();
      const cents = coins.reduce((n, k) => n + COINS[k].cents, 0);
      minHold = 360 + coins.length * 95; // stays open until the last coin is out
      S.timeout(() => {
        if (coins.length >= 6) play("coins-rattle", { vol: 0.4, rate: 1.05 });
        if (reducedMotion()) { play("coin-floor", { vol: 0.32 }); return; }
        coins.forEach((k, i) => spawn(k, i * (0.07 + Math.random() * 0.07), i, coins.length));
        if (!raf && live.length) raf = requestAnimationFrame(step);
      }, 110);
      S.timeout(() => {
        dial.textContent = cents >= 100 ? `JACKPOT! $${(cents / 100).toFixed(2)}` : cents ? `COIN RETURN · ${cents}¢` : "COIN RETURN · EMPTY";
        dial.classList.add("is-on");
        clearTimeout(dialTimer); dialTimer = setTimeout(() => dial.classList.remove("is-on"), 2400);
      }, 420);
    }
    function letGo() {
      if (!isIn) return;
      clearTimeout(backTimer);
      backTimer = setTimeout(() => {
        if (held) return;
        isIn = false;
        plate.classList.remove("is-in"); plate.classList.add("is-back");
        S.timeout(() => tone([230, 610], 35, 0.035), 150); // slaps shut against the frame
      }, Math.max(0, minHold - (performance.now() - inAt)));
    }
    S.on(plate, "pointerdown", (e) => { if (e.button) return; held = true; pushIn(); });
    ["pointerup", "pointerleave", "pointercancel"].forEach((t) => S.on(plate, t, () => { if (!held) return; held = false; letGo(); }));
    S.on(plate, "click", (e) => { if (e.detail === 0) { pushIn(); letGo(); } }); // keyboard
    S.on(plate, "animationend", () => plate.classList.remove("is-back"));
    S.add(() => { cancelAnimationFrame(raf); clearTimeout(backTimer); });

    return { unmount() { S.dispose(); } };
  },
};
