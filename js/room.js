import { esc, loadJSON, scope, easternNow, reducedMotion, wait, navigate } from "./util.js";
import { bindMouse } from "./desk-mouse.js";
import { openBoard } from "./finder.js";
import { SPACES, ORDER, SITE } from "./data.js";

/* The basement homepage.
   One baked background (empty room, rugs, cords, record console, desk and every shadow),
   then one sprite per clickable object, back to front, from data/room-layout.json
   (built by tools/build_room.py). Hover testing reads each sprite's real alpha, so only the
   object itself lights up and objects in front block the ones behind them. */

const ART = "assets/room/";

// Paper label positions (room px). `above` hangs the label over the point instead of under it.
const ANCHORS = {
  payphone: { x: 252, y: 128, above: true },
  ipod: { x: 770, y: 128, above: true },
  bookshelf: { x: 982, y: 352 },
  "art-table": { x: 530, y: 426 },
  organ: { x: 150, y: 622 },
  amp: { x: 433, y: 478 },
  guitar: { x: 336, y: 502 },
  keyboard: { x: 712, y: 704 },
  drums: { x: 300, y: 1000, above: true },
  "ticket-binder": { x: 1367, y: 535, above: true },
  wallet: { x: 1142, y: 468, above: true },
  laptop: { x: 1242, y: 566 },
  "tv-cart": { x: 853, y: 636, above: true },
  camera: { x: 1060, y: 580, above: true },
  softbox: { x: 1211, y: 576, above: true },
  "deck-arto": { x: 1372, y: 196, above: true },
  "deck-wenning": { x: 1372, y: 196, above: true },
  "deck-jackson": { x: 1372, y: 196, above: true },
};
const GROUP_HOME = { art: "art-table", music: "keyboard", video: "tv-cart", teaching: "bookshelf", ai: "laptop", about: "wallet", tickets: "ticket-binder", skateboards: "deck-wenning", contact: "payphone" };
// Little things that aren't rooms: click the lamp or the record on the console, or the key light by the desk
// (the softbox sprite itself; see "keylight" below). The whiteboard is one too: the date wipes off.
const TOYS = [
  { id: "lamp", x: 709, y: 66, w: 56, h: 84 },
  { id: "record", x: 787, y: 117, w: 101, h: 46 },
];
const TOUR = ["music", "art", "teaching", "skateboards", "ai", "about", "tickets", "video", "contact"];

// The key light: where its head is (the glow spills around it) and the patch of desk and chair it lights.
// The pool is two soft ellipses along the desk's diagonal (a mask can't rotate one ellipse).
const KEY = { head: [1222, 650], pools: [[1170, 468, 190, 130], [1335, 535, 175, 125]] };

// Whiteboard writing area: top-left, top-right and bottom-left corners (room px), plus its local size.
const BOARD = { tl: [1094, 116], tr: [1256, 174], bl: [1092, 246], w: 172, h: 130 };
const BOARD_RES = 3; // canvas pixels per room pixel, so the writing stays crisp when the room is scaled up
const cursorOf = (svg, x, y, fallback) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>${svg}</svg>`)}") ${x} ${y}, ${fallback}`;
const ERASER = cursorOf("<g transform='rotate(-16 16 16)' stroke='#111' stroke-width='1.5'><rect x='4' y='8' width='24' height='15' rx='3' fill='#2c3340'/><rect x='4' y='18' width='24' height='5' rx='2' fill='#ece8df'/></g>", 16, 18, "cell");

let layoutCache;
let boardMemo = null; // what's left on the whiteboard after you've wiped it, kept for the rest of the visit
const maskCache = new Map();

function buildMask(img, w, h, src) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (src) g.drawImage(img, src.x, src.y, src.w, src.h, 0, 0, w, h);
  else g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data;
  const a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  return a;
}

const box = (r) => `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px`;

export default {
  async mount(root, { from, transit = false }) {
    layoutCache ||= await loadJSON("data/room-layout.json");
    const L = layoutCache;
    const S = scope();
    const objs = L.objects;
    const byId = Object.fromEntries(objs.map((o) => [o.id, o]));
    const keyMask = (() => {
      const g = KEY.pools.map(([x, y, rx, ry]) => `radial-gradient(ellipse ${rx}px ${ry}px at ${x}px ${y}px, #000 0%, rgba(0,0,0,.8) 40%, transparent 100%)`).join(",");
      return `-webkit-mask-image:${g};mask-image:${g}`;
    })();

    root.innerHTML = `
      <section class="room" aria-label="Vince Doud’s basement">
        <div class="room-cam" data-cam>
          <div class="room-stage" data-stage style="width:${L.width}px;height:${L.height}px">
            <img class="room-bg" src="${ART}room-bg-2x.webp" alt="" width="${L.width}" height="${L.height}" draggable="false">
            <img class="key-pool" src="${ART}room-bg-2x.webp" alt="" width="${L.width}" height="${L.height}" draggable="false" style="${keyMask}">
            <div class="desk-grain" aria-hidden="true"></div>
            <div class="room-hero" data-hero> <!-- painted on the carpet, under everything else -->
              <p class="room-kicker">${esc(SITE.name)}</p>
              <h1 class="room-headline">Teacher <span>+</span><br>Creator</h1>
            </div>
            <div class="amb amb-lamp" aria-hidden="true" style="left:736px;top:100px"></div>
            <div class="amb amb-vinyl" aria-hidden="true" style="left:831px;top:131px"><i></i></div>
            ${objs.map((o) => `
              ${o.id === "softbox" ? `<div class="amb amb-key-rim" aria-hidden="true" style="left:${KEY.head[0]}px;top:${KEY.head[1]}px"></div>` : ""}
              ${o.frames
                ? `<canvas class="room-obj" data-id="${o.id}" data-group="${o.group}" width="${o.w * 2}" height="${o.h * 2}" style="${box(o)}"></canvas>`
                : `<img class="room-obj" data-id="${o.id}" data-group="${o.group}" src="${ART}${o.id}-2x.webp" alt="" style="${box(o)}" draggable="false">`}
              ${o.open ? `<img class="room-obj room-open" data-open-of="${o.id}" data-group="${o.group}" src="${ART}${o.id}-open-2x.webp" alt="" style="${box(o.open)}" draggable="false"><img class="room-obj room-open room-flap" data-flap-of="${o.id}" data-group="${o.group}" src="${ART}${o.id}-open-2x.webp" alt="" style="${box(o.open)}" draggable="false">` : ""}
              ${o.id === "whiteboard" ? `<canvas class="wb-date" data-wb aria-hidden="true" width="${BOARD.w * BOARD_RES}" height="${BOARD.h * BOARD_RES}"></canvas>` : ""}
              ${o.id === "ipod" ? `<div class="amb amb-ipod" aria-hidden="true" style="left:${o.x + o.w / 2}px;top:${o.y + o.h * 0.42}px"></div>` : ""}
            `).join("")}
            <div class="amb amb-key" aria-hidden="true" style="${keyMask}"></div>
            <div class="room-label" data-label aria-hidden="true"><span data-label-name></span><em data-label-verb></em></div>
            <button class="desk-mouse" type="button" aria-label="Move the mouse on the desk" aria-description="Drag or use the arrow keys. Press Enter to reset." title="Drag the mouse"></button>
            <nav class="room-hotspots" aria-label="Rooms in the basement">
              ${ORDER.map((g) => {
                const a = ANCHORS[GROUP_HOME[g]];
                const { label, roomLabel = label, verb } = SPACES[g];
                return `<a class="room-hotspot" href="/${g}" data-group="${g}" style="left:${a.x}px;top:${a.y}px">${esc(roomLabel)}${verb ? " – " + esc(verb) : ""}</a>`;
              }).join("")}
            </nav>
          </div>
        </div>
        <div class="pan-controls" aria-label="Look around the basement" role="group">
          <button type="button" data-pan="-1" aria-label="Look left">←</button>
          <button type="button" data-pan="1" aria-label="Look right">→</button>
        </div>
        <p class="room-hint" data-hint></p>
      </section>`;

    const $ = (s) => root.querySelector(s);
    const room = $(".room"), cam = $("[data-cam]"), stage = $("[data-stage]"), hint = $("[data-hint]");
    if (from) hint.remove(); // only greet people on the way in, not every time they come back
    const label = $("[data-label]"), labelName = $("[data-label-name]"), labelVerb = $("[data-label-verb]");
    const newButton = document.createElement("button");
    newButton.className = "chip board-open";
    newButton.setAttribute("aria-haspopup", "dialog");
    newButton.innerHTML = `<svg viewBox="0 0 22 20" fill="none" width="20" height="20" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="2" y="2" width="18" height="14" rx="1.5"/><path d="M6 7h10M6 11h5M1 18h20"/></svg>What’s new`;
    if (!transit) document.querySelector("[data-topbar]").prepend(newButton);
    S.add(() => newButton.remove());
    const showBoard = () => {
      stopTour();
      setActive(null);
      newButton.focus({ preventScroll: true });
      openBoard();
    };
    const imgs = [...root.querySelectorAll(".room-obj")]; // <img> sprites, plus the laptop's <canvas>
    const spriteOf = Object.fromEntries(imgs.filter((im) => im.dataset.id).map((im) => [im.dataset.id, im]));
    const openOf = Object.fromEntries(imgs.filter((im) => im.dataset.openOf).map((im) => [im.dataset.openOf, im]));
    const byGroup = {};
    imgs.forEach((im) => (byGroup[im.dataset.group] ||= []).push(im));

    /* ---------- fit the room to the window ---------- */
    // Wide windows: contain, with a little overscan off the bottom (just floor there) so there's
    // less black at the sides. Tall, narrow windows (phones): the room fills the height and you
    // swipe left and right through it.
    let pointer = "mouse";
    let fit = { s: 1, ox: 0, oy: 0 }, pan = false;
    const steps = [...root.querySelectorAll("[data-pan]")];
    function markEdges() {
      const maxX = room.scrollWidth - room.clientWidth;
      steps[0].disabled = room.scrollLeft < 2;
      steps[1].disabled = room.scrollLeft > maxX - 2;
    }
    S.on(room, "scroll", () => {
      markEdges();
      if (pointer === "touch" && active && !stage.contains(document.activeElement)) setActive(null);
    }, { passive: true });
    const layoutStage = () => {
      const vw = room.clientWidth || innerWidth, vh = room.clientHeight || innerHeight;
      pan = (L.width * vh) / L.height > vw * 1.12;
      room.classList.toggle("is-pan", pan);
      const touch = matchMedia("(pointer: coarse)").matches;
      hint.innerHTML = (pan ? (touch ? "Swipe to look around. " : "Look left or right. ") : "Welcome to my basement. ")
        + (touch ? "<b>Tap to preview, tap again to open.</b>" : "<b>Click anything that lights up.</b>");
      if (pan) {
        const s = vh / L.height;
        fit = { s, ox: 0, oy: 0 };
        label.style.setProperty("--tag-text", Math.max(25, 19 / s) + "px");
        label.style.setProperty("--tag-width", Math.min(342, (vw - 28) / s) + "px");
        cam.style.width = L.width * s + "px";
        stage.style.transform = `scale(${s})`;
        return;
      }
      cam.style.width = "";
      const sw = vw / L.width, sh = vh / L.height;
      const s = sw <= sh ? sw : Math.min(sw, sh * 1.03);
      const ox = (vw - L.width * s) / 2;
      const spareY = vh - L.height * s;
      const oy = spareY >= 0 ? spareY / 2 : spareY * 0.15;
      fit = { s, ox, oy };
      stage.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`;
    };
    // In swipe mode, scroll so a room point (x) sits in the middle of the screen.
    const panTo = (x) => {
      if (pan) room.scrollLeft = x * fit.s - room.clientWidth / 2;
      markEdges();
    };
    layoutStage();
    panTo(from && SPACES[from] ? byId[GROUP_HOME[from]].x + byId[GROUP_HOME[from]].w / 2 : 850);
    let previousWidth = room.clientWidth;
    S.on(window, "resize", () => {
      const mid = pan ? (room.scrollLeft + previousWidth / 2) / fit.s : 850;
      previousWidth = room.clientWidth;
      layoutStage();
      panTo(mid);
    });

    /* ---------- the whiteboard: today's date (always Eastern time), and it wipes off ---------- */
    // The date is drawn on a canvas laid over the board's writing area. Move the mouse across it and it erases,
    // the way a hand would. The lower line always opens the full board.
    const wb = $("[data-wb]"), ink = wb.getContext("2d");
    const HAND = getComputedStyle(wb).getPropertyValue("--hand").trim();
    const [tx, ty] = BOARD.tl, [rx, ry] = BOARD.tr, [bx, by] = BOARD.bl;
    const bm = [(rx - tx) / BOARD.w, (ry - ty) / BOARD.w, (bx - tx) / BOARD.h, (by - ty) / BOARD.h, tx, ty];
    Object.assign(wb.style, { width: BOARD.w + "px", height: BOARD.h + "px", transform: `matrix(${bm.join(",")})` });
    const toBoard = (x, y) => { // room px → the board's own flat coordinates
      const det = bm[0] * bm[3] - bm[1] * bm[2], dx = x - bm[4], dy = y - bm[5];
      return [(bm[3] * dx - bm[2] * dy) / det, (bm[0] * dy - bm[1] * dx) / det];
    };
    const writeDate = (now) => {
      const g = ink;
      g.setTransform(BOARD_RES, 0, 0, BOARD_RES, 0, 0);
      g.clearRect(0, 0, BOARD.w, BOARD.h);
      g.globalCompositeOperation = "source-over";
      g.textBaseline = "middle";
      g.font = `22px ${HAND}`; g.fillStyle = "#1d3f8f"; g.fillText(now.weekday + ",", 12, 16, 146);
      g.font = `31px ${HAND}`; g.fillStyle = "#b3261e"; g.fillText(now.monthDay, 12, 44, 144);
      g.save();
      g.translate(12, 56); g.scale(128 / 120, 11 / 14);
      g.beginPath(); g.moveTo(3, 9); g.bezierCurveTo(30, 3, 70, 2, 117, 7);
      g.strokeStyle = "rgba(29, 63, 143, .8)"; g.lineWidth = 3; g.lineCap = "round"; g.stroke();
      g.restore();
    };
    // Keep the lower line on a separate layer. Visitors can still wipe off the date.
    const note = document.createElement("span");
    note.className = "board-note";
    note.setAttribute("aria-hidden", "true");
    note.textContent = "What’s new";
    note.style.transform = wb.style.transform;
    wb.after(note);
    let lastKey = "", wiped = false, lastWipe = null;
    const paintDate = (force) => {
      if (wiped) return; // a wiped board stays wiped
      const now = easternNow();
      if (now.key === lastKey && !force) return;
      lastKey = now.key;
      writeDate(now);
      stage.setAttribute("aria-description", `The whiteboard reads ${now.weekday}, ${now.monthDay}`);
    };
    if (boardMemo) { // already wiped earlier in this visit
      wiped = true;
      ink.drawImage(boardMemo, 0, 0);
    } else {
      paintDate();
      document.fonts?.load(`30px ${HAND}`).then(() => paintDate(true)).catch(() => {}); // redraw once the handwriting font is in
    }
    S.interval(() => paintDate(), 15000);
    const wipeAt = (x, y) => {
      const [u, v] = toBoard(x, y);
      if (u < -14 || v < -14 || u > BOARD.w + 14 || v > BOARD.h + 14) { lastWipe = null; return; }
      const g = ink, from = lastWipe || [u, v];
      g.setTransform(BOARD_RES, 0, 0, BOARD_RES, 0, 0);
      g.globalCompositeOperation = "destination-out"; // a faint ghost of the marker stays until a second pass
      g.strokeStyle = "rgba(0,0,0,.94)"; g.lineWidth = 25; g.lineCap = "round"; g.lineJoin = "round";
      g.beginPath(); g.moveTo(from[0], from[1]); g.lineTo(u + 0.01, v + 0.01); g.stroke();
      g.globalCompositeOperation = "source-over";
      lastWipe = [u, v]; wiped = true;
    };
    S.add(() => {
      if (!wiped) return;
      boardMemo = Object.assign(document.createElement("canvas"), { width: wb.width, height: wb.height });
      boardMemo.getContext("2d").drawImage(wb, 0, 0);
    });

    /* ---------- masks for pixel-accurate hover ---------- */
    // The laptop is drawn from a strip of frames (lid shut at the top, open at the bottom).
    const lap = objs.find((o) => o.frames);
    const lapStrip = new Image();
    if (lap) lapStrip.src = `${ART}${lap.id}-frames-2x.webp`;
    // Decode each sprite independently. A slow asset must not block the board,
    // navigation, or objects that are already visible.
    const maskFor = (key, img, r, src) => {
      const mask = { pixels: maskCache.get(key) };
      if (!mask.pixels) img.decode().then(() => {
        mask.pixels = maskCache.get(key) || buildMask(img, r.w, r.h, src);
        maskCache.set(key, mask.pixels);
      }).catch(() => {}); // Fall back to the rectangular hit area.
      return mask;
    };
    let active = null, lastObj = null;
    // Each hit target: an object's own outline, plus the open wallet's (so the wallet stays lit once open),
    // plus the open laptop's (only while it's open, so the lid's empty air doesn't wake it).
    const targets = [];
    objs.forEach((o) => {
      if (o.frames) {
        const fw = o.w * 2, fh = o.h * 2;
        targets.push({ o, r: o, m: maskFor(o.id + "-shut", lapStrip, o, { x: 0, y: 0, w: fw, h: fh }) });
        targets.push({ o, r: o, m: maskFor(o.id + "-up", lapStrip, o, { x: 0, y: fh * (o.frames - 1), w: fw, h: fh }), when: () => active === o.group });
        return;
      }
      targets.push({ o, r: o, m: maskFor(o.id, spriteOf[o.id], o) });
      if (o.open) targets.push({ o, r: o.open, m: maskFor(o.id + "-open", openOf[o.id], o.open), when: () => active === o.group });
    });
    const hitAt = (x, y) => {
      for (let i = targets.length - 1; i >= 0; i--) {
        const { o, r, m, when } = targets[i];
        if (when && !when()) continue;
        if (x < r.x || y < r.y || x >= r.x + r.w || y >= r.y + r.h) continue;
        if (!m.pixels) return o;
        if (m.pixels[Math.floor(y - r.y) * r.w + Math.floor(x - r.x)] > 60) return o;
      }
      return null;
    };
    const toRoom = (e) => {
      const b = stage.getBoundingClientRect();
      return [((e.clientX - b.left) / b.width) * L.width, ((e.clientY - b.top) / b.height) * L.height];
    };

    /* ---------- the laptop lid: opens while the AI group is lit ---------- */
    const lapEl = lap && spriteOf[lap.id];
    const lapCtx = lapEl?.getContext("2d");
    let lidT = 0, lidGoal = 0, lidRaf = 0, lidLast = 0, lidFrame = -1;
    const easeLid = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const drawLid = () => {
      if (!lapCtx || !lapStrip.complete || !lapStrip.naturalWidth) return;
      const f = Math.round(easeLid(lidT) * (lap.frames - 1));
      if (f === lidFrame) return;
      lidFrame = f;
      const fw = lapEl.width, fh = lapEl.height;
      lapCtx.clearRect(0, 0, fw, fh);
      lapCtx.drawImage(lapStrip, 0, f * fh, fw, fh, 0, 0, fw, fh);
    };
    const lidStep = (now) => {
      const dt = Math.min(0.05, (now - (lidLast || now)) / 1000); lidLast = now;
      const speed = lidGoal > lidT ? 1 / 0.55 : 1 / 0.42; // opens a touch slower than it shuts
      lidT = lidGoal > lidT ? Math.min(lidGoal, lidT + dt * speed) : Math.max(lidGoal, lidT - dt * speed);
      drawLid();
      if (lidT !== lidGoal) lidRaf = requestAnimationFrame(lidStep);
      else { lidRaf = 0; lidLast = 0; }
    };
    const setLid = (open) => {
      lidGoal = open ? 1 : 0;
      if (reducedMotion()) { lidT = lidGoal; drawLid(); return; }
      if (!lidRaf && lidT !== lidGoal) lidRaf = requestAnimationFrame(lidStep);
    };
    if (lap) {
      S.on(lapStrip, "load", drawLid);
      S.on(lapStrip, "error", () => {
        lapEl.style.background = `center / contain no-repeat url("${ART}${lap.id}-2x.webp")`;
      });
      if (lapStrip.complete) drawLid();
    }
    S.add(() => cancelAnimationFrame(lidRaf));

    // Swing each cover about its own spine in the plane of the desk.
    function bindCover(object, fold) {
      const shut = spriteOf[object.id], base = openOf[object.id];
      const flap = root.querySelector(`[data-flap-of="${object.id}"]`);
      let progress = 0, goal = 0, raf = 0, last = 0;
      const side = (sign, nudge) => {
        const { x, y, d, w } = fold, a = [x + d[0] * 300 + w[0] * nudge, y + d[1] * 300 + w[1] * nudge], b = [x - d[0] * 300 + w[0] * nudge, y - d[1] * 300 + w[1] * nudge];
        return `polygon(${[a, b, [b[0] + w[0] * 300 * sign, b[1] + w[1] * 300 * sign], [a[0] + w[0] * 300 * sign, a[1] + w[1] * 300 * sign]].map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",")})`;
      };
      // Keeps the fold line still and swings everything else around it: `along` squeezes toward the fold, `up` stands it up.
      const foldMatrix = (along, up) => {
        const { d, w } = fold, det = d[0] * w[1] - w[0] * d[1];
        const tx = along * w[0], ty = along * w[1] - up; // where the long direction ends up
        const m = [(d[0] * w[1] - tx * d[1]) / det, (d[1] * w[1] - ty * d[1]) / det, (tx * d[0] - d[0] * w[0]) / det, (ty * d[0] - d[1] * w[0]) / det];
        return `matrix(${m.map((v) => v.toFixed(4)).join(",")},0,0)`;
      };
      const drawFold = () => {

        const t = easeLid(progress), phi = t * Math.PI, c = Math.cos(phi), sn = Math.sin(phi) * fold.lift;
        const flipping = t > 0 && t < 1, first = t < 0.5;
        shut.style.opacity = t === 0 || (flipping && first) ? 1 : 0;
        shut.style.zIndex = flipping ? 1 : "";
        shut.style.transform = flipping && first ? foldMatrix(c, sn) : "";
        base.style.opacity = Math.min(1, t / 0.3); // the inside shows as the cover lifts clear of it
        base.style.clipPath = flipping ? side(1, -0.6) : "";
        flap.style.opacity = flipping && !first ? 1 : 0;
        flap.style.transform = flipping && !first ? foldMatrix(-c, -sn) : "";
      };
      const stepFold = (now) => {
        const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
        const speed = goal > progress ? 1 / 0.85 : 1 / 0.55;
        progress = goal > progress ? Math.min(goal, progress + dt * speed) : Math.max(goal, progress - dt * speed);
        drawFold();
        if (progress !== goal) raf = requestAnimationFrame(stepFold);
        else { raf = 0; last = 0; }
      };
      const setOpen = (open) => {

        goal = open ? 1 : 0;
        if (reducedMotion()) { progress = goal; drawFold(); return; }
        if (!raf && progress !== goal) raf = requestAnimationFrame(stepFold);
      };
      {
        const o = object.open, ox = object.x - o.x, oy = object.y - o.y; // the shut sprite sits inside the open one
        shut.style.transformOrigin = `${fold.x - ox}px ${fold.y - oy}px`;
        flap.style.transformOrigin = `${fold.x}px ${fold.y}px`;
        flap.style.clipPath = side(-1, 0);
        drawFold();
      }
      S.add(() => cancelAnimationFrame(raf));
      return setOpen;
    }
    const covers = [
      [byId.wallet, { x: byId.wallet.open.w * (57.5 / 122), y: byId.wallet.open.h * (34 / 71), d: [-0.61, 0.79], w: [0.9, 0.43], lift: 0.62 }],
      [byId["ticket-binder"], { x: 93, y: 25, d: [-0.783, 0.622], w: [0.908, 0.420], lift: 0.78 }],
    ].map(([object, fold]) => ({ group: object.group, setOpen: bindCover(object, fold) }));

    /* ---------- lighting a group ---------- */
    const setActive = (group, objId) => {
      if (group !== active) {
        if (active) byGroup[active]?.forEach((im) => im.classList.remove("is-lit"));
        if (lap) setLid(group === lap.group);
        covers.forEach((cover) => cover.setOpen(group === cover.group));
        active = group;
        stage.dataset.active = group || "";
        if (group) byGroup[group]?.forEach((im) => im.classList.add("is-lit"));
      }
      if (!group) { label.classList.remove("is-on"); stage.style.cursor = ""; return; }
      stage.style.cursor = "pointer";
      const a = ANCHORS[objId] || ANCHORS[GROUP_HOME[group]];
      const { label: title, roomLabel = title, verb } = SPACES[group];
      labelName.textContent = roomLabel;
      labelVerb.hidden = !verb;
      labelVerb.textContent = verb || "";
      const edge = pan ? Math.min(room.clientWidth / 2, 180) / fit.s : 0;
      const left = pan ? Math.max(room.scrollLeft / fit.s + edge, Math.min(a.x, (room.scrollLeft + room.clientWidth) / fit.s - edge)) : a.x;
      label.style.left = left + "px";
      label.style.top = a.y + "px";
      label.classList.toggle("is-above", !!a.above);
      label.classList.add("is-on");
    };

    /* ---------- the lamp and the record ---------- */
    // Both remember how you left them for the rest of the visit.
    const toyState = { lamp: true, record: true, keylight: false };
    try { Object.assign(toyState, JSON.parse(sessionStorage.getItem("vd-room-toys") || "{}")); } catch {}
    const paintToys = () => {
      stage.classList.toggle("lights-off", !toyState.lamp);
      stage.classList.toggle("record-stopped", !toyState.record);
      stage.classList.toggle("key-on", !!toyState.keylight);
    };
    paintToys();
    const toyAt = (x, y) => TOYS.find((t) => x >= t.x && y >= t.y && x < t.x + t.w && y < t.y + t.h) || null;
    const flipToy = (t) => {
      toyState[t.id] = !toyState[t.id];
      try { sessionStorage.setItem("vd-room-toys", JSON.stringify(toyState)); } catch {}
      paintToys();
    };

    let hovered = false;
    S.on(stage, "pointermove", (e) => {
      if (e.pointerType === "touch") return;
      // A cursor that was already resting on the page fires a still "move" on load; ignore it.
      if (touring && !e.movementX && !e.movementY) return;
      stopTour();
      const p = toRoom(e);
      let o = hitAt(...p);
      const key = o?.group === "keylight", board = o?.id === "whiteboard";
      spriteOf.softbox?.classList.toggle("is-hover", key);
      if (key || board) o = null;
      if (o) lastObj = o.id;
      setActive(o?.group || null, o?.id);
      const onDate = board && toBoard(...p)[1] < 72;
      stage.classList.toggle("is-board", board && !onDate);
      if (onDate) { wipeAt(...p); stage.style.cursor = ERASER; }
      else { lastWipe = null; if (board) stage.style.cursor = "pointer"; }
      if (!o && (key || toyAt(...p))) stage.style.cursor = "pointer";
      if (!hovered && o) { hovered = true; hint.classList.add("is-gone"); }
    });
    bindMouse(S, $(".desk-mouse"), toRoom, () => {
      stopTour();
      hovered = true;
      hint.classList.add("is-gone");
      setActive(null);
      spriteOf.softbox?.classList.remove("is-hover");
      stage.classList.remove("is-board");
    }, x => panTo(x));
    S.on(newButton, "click", showBoard);
    S.on(newButton, "pointerenter", () => { stopTour(); stage.classList.add("is-board"); });
    S.on(newButton, "pointerleave", () => stage.classList.remove("is-board"));
    steps.forEach(b => S.on(b, "click", () => {
      stopTour();
      setActive(null);
      room.scrollBy({left: Number(b.dataset.pan) * room.clientWidth * .78, behavior: reducedMotion() ? "auto" : "smooth"});
    }));
    // Touch has no hover: the first tap lights a thing up, a second tap goes in.
    S.on(stage, "pointerdown", (e) => { pointer = e.pointerType; if (pointer === "touch") stopTour(); });
    S.on(stage, "pointerleave", (e) => { if (e.pointerType !== "touch") { stage.classList.remove("is-board"); setActive(null); spriteOf.softbox?.classList.remove("is-hover"); } });
    S.on(stage, "click", (e) => {
      if (e.target.closest(".room-hotspot, .desk-mouse")) return;
      const p = toRoom(e);
      let o = hitAt(...p);
      if (o?.group === "keylight") { stopTour(); if (active) setActive(null); flipToy({ id: "keylight" }); return; }
      if (o?.id === "whiteboard") { showBoard(); return; }
      if (!o) {
        const t = toyAt(...p);
        if (t) {
          stopTour();
          if (active) setActive(null);
          flipToy(t);
        } else if (pointer === "touch") setActive(null);
        return;
      }
      lastObj = o.id;
      if (pointer === "touch" && active !== o.group) {
        setActive(o.group, o.id);
        if (SPACES[o.group].verb) labelVerb.textContent = `tap again to ${SPACES[o.group].verb}`;
        if (!hovered) { hovered = true; hint.classList.add("is-gone"); }
        return;
      }
      setActive(o.group, o.id);
      navigate(`/${o.group}`);
    });

    // Keyboard: the hotspots are real links; focusing one lights its group.
    root.querySelectorAll(".room-hotspot").forEach((a) => {
      S.on(a, "focus", () => { stopTour(); lastObj = GROUP_HOME[a.dataset.group]; panTo(ANCHORS[lastObj].x); setActive(a.dataset.group); });
      S.on(a, "blur", () => setActive(null));
    });

    /* ---------- first visit: a quick walk through everything that lights up ---------- */
    let touring = false, tourTimer = 0;
    function stopTour() {
      if (!touring) return;
      touring = false; clearTimeout(tourTimer); setActive(null);
    }
    let seen = false;
    try { seen = sessionStorage.getItem("vd-room-tour") === "1"; sessionStorage.setItem("vd-room-tour", "1"); } catch {}
    if (!seen && !from && !reducedMotion() && !pan) {
      touring = true;
      let k = 0;
      const step = () => {
        if (!touring) return;
        if (k >= TOUR.length) { touring = false; setActive(null); return; }
        setActive(TOUR[k++]);
        tourTimer = setTimeout(step, 760);
      };
      tourTimer = setTimeout(step, 1000);
      S.add(() => clearTimeout(tourTimer));
    }

    /* ---------- camera: push in on an object ---------- */
    const focusOn = (id) => {
      const o = byId[id];
      const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
      const span = Math.max(o.w / L.width, o.h / L.height);
      return { x: fit.ox + cx * fit.s, y: fit.oy + cy * fit.s, z: Math.max(1.7, Math.min(3.4, 0.5 / span)) };
    };
    const pushTo = (f, blur) => {
      cam.style.transformOrigin = `${f.x}px ${f.y}px`;
      cam.style.transform = `scale(${f.z})`;
      cam.style.filter = `blur(${blur}px)`;
    };

    // Back from a page: start pushed in on where you were, then pull out to the whole room.
    if (!transit && SPACES[from] && !reducedMotion()) {
      cam.style.transition = "none";
      setActive(from, GROUP_HOME[from]);
      pushTo(focusOn(GROUP_HOME[from]), 2);
      cam.getBoundingClientRect();
      requestAnimationFrame(() => {
        cam.style.transition = "";
        cam.style.transform = "";
        cam.style.filter = "";
        tourTimer = setTimeout(() => !hovered && setActive(null), 700);
      });
    }

    return {
      async approachPhone() {
        const f = focusOn("payphone");
        const x = room.clientWidth / 2 + room.scrollLeft - f.x;
        const y = room.clientHeight / 2 - f.y;
        setActive("contact", "payphone");
        cam.style.transformOrigin = f.x + "px " + f.y + "px";
        await cam.animate([
          {transform: "scale(1)", offset: 0},
          {transform: "scale(1)", offset: .2},
          {transform: "translate(" + x + "px," + y + "px) scale(" + f.z + ")", offset: 1}
        ], {duration: 900, easing:"cubic-bezier(.35,.05,.3,1)",fill:"forwards"}).finished;
      },
      async leave(to) {
        stopTour();
        if (reducedMotion()) return;
        if (!SPACES[to.name]) return;
        const id = byId[lastObj]?.group === to.name ? lastObj : GROUP_HOME[to.name];
        setActive(to.name, id);
        pushTo(focusOn(id), 1.5);
        await wait(400);
      },
      unmount() { S.dispose(); },
    };
  },
};
