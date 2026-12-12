import { esc, scope, reducedMotion, navigate, announce } from "../util.js";
import { ABOUT } from "../data.js";

// One open wallet, two physical cards. Coordinates follow the original 1677 × 752 illustration.
// Spirograph "guilloche" linework, like the fine security patterns printed on real IDs.
function guilloche(w, h, layers) {
  const paths = layers.map(({ R, r, d, cx, cy, color, op, turns = 60 }) => {
    let p = "";
    for (let t = 0; t <= Math.PI * 2 * turns; t += 0.035) {
      const x = cx + (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
      const y = cy + (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
      p += (p ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return `<path d="${p}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width=".45"/>`;
  });
  const waves = Array.from({ length: 16 }, (_, i) => {
    let p = "";
    for (let x = 0; x <= w; x += 6) p += (p ? "L" : "M") + x + " " + (h * 0.78 + i * 3.2 + Math.sin(x / 26 + i * 0.5) * 7).toFixed(1);
    return `<path d="${p}" fill="none" stroke="#c3953f" stroke-opacity=".22" stroke-width=".5"/>`;
  });
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'>${paths.join("")}${waves.join("")}</svg>`)}")`;
}
const LIGHTHOUSE = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 200'><g fill='#24497f'><path d='M48 40h24l8 150H40z'/><path d='M44 30h32v12H44z'/><path d='M50 14h20v16H50z'/><path d='M60 2l14 12H46z'/><path d='M20 190h80v8H20z'/></g><g fill='#fff' fill-opacity='.55'><path d='M47 80h26l1 14H46zM45 120h30l1 14H44zM43 160h34l1 14H42z'/></g><path d='M70 22 L118 6 L118 34Z' fill='#f5c24a' fill-opacity='.5'/></svg>`)}")`;

// Decorative barcodes for the back (a seeded pattern, so it looks the same every visit; it encodes nothing).
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }
function stackedCode(cols = 34, rows = 14) {
  const r = rng(1977), cells = [];
  for (let y = 0; y < rows; y++) {
    cells.push(`<rect x="0" y="${y * 4}" width="4" height="4"/><rect x="${cols * 4 + 6}" y="${y * 4}" width="4" height="4"/>`);
    for (let x = 0; x < cols; x++) if (r() > 0.52) cells.push(`<rect x="${x * 4 + 6}" y="${y * 4}" width="${r() > 0.7 ? 7 : 4}" height="4"/>`);
  }
  return `<svg viewBox="0 0 ${cols * 4 + 10} ${rows * 4}" preserveAspectRatio="none" aria-hidden="true"><g fill="#111a2e">${cells.join("")}</g></svg>`;
}
function lineCode(n = 64) {
  const r = rng(2026), bars = [];
  let x = 0;
  for (let i = 0; i < n; i++) { const w = 1 + Math.floor(r() * 3); if (i % 2 === 0) bars.push(`<rect x="${x}" y="0" width="${w}" height="20"/>`); x += w; }
  return `<svg viewBox="0 0 ${x} 20" preserveAspectRatio="none" aria-hidden="true"><g fill="#111a2e">${bars.join("")}</g></svg>`;
}
const ROUTES = { Music: "music", Video: "video", Art: "art", Teaching: "teaching", AI: "ai" };
// Fictional print details stay the same on both sides and between visits.
const studioID = {
  issued: "12/11/2026", expires: "12/11/2030", category: "D",
  restrictions: "None", endorsements: "None",
};

// The same artwork stays visible while the card moves between the pocket and the foreground.
export default {
  mount(root, { route }) {
    const S = scope();
    const bg = guilloche(860, 540, [
      { R: 210, r: 67, d: 118, cx: 640, cy: 250, color: "#2d5fa8", op: 0.26 },
      { R: 150, r: 41, d: 96, cx: 640, cy: 250, color: "#b5462f", op: 0.16, turns: 41 },
      { R: 260, r: 97, d: 60, cx: 120, cy: 520, color: "#2d5fa8", op: 0.14, turns: 97 },
    ]);
    const micro = "NEW JERSEY · THE GARDEN STATE · ".repeat(22);
    const {issued, expires, category, restrictions, endorsements} = studioID;

    root.innerHTML = `
      <div class="desk-surface is-leather"></div>
      <section class="wallet-table" aria-label="Vince’s wallet">
        <div class="billfold">
          <img src="assets/objects/wallet-open.webp" alt="" draggable="false" class="leather-base">
          <div class="pocket-piece" data-piece="id">
            <div class="pocket-raise">
              <button type="button" class="pick-card" aria-label="Look at Vince’s ID"></button>
              <div class="id-wrap" data-wrap inert>
                <div class="id-card" data-card style="--guilloche:${esc(bg)};--lighthouse:${esc(LIGHTHOUSE)}" tabindex="0" role="group" aria-roledescription="ID card" aria-label="Vince Doud’s ID card. Press Enter to flip it over.">
                  <div class="id-face id-front">
                    <div class="id-holo" data-holo aria-hidden="true"></div>
                    <div class="id-gloss" data-gloss aria-hidden="true"></div>
                    <header class="id-head">
                      <p class="id-state">New Jersey</p>
                      <div class="id-type"><b>DRIVER LICENSE</b><span>STUDIO COPY</span></div>
                    </header>
                    <div class="id-micro" aria-hidden="true">${micro}</div>
                    <div class="id-photo"><img src="${ABOUT.portrait}" alt="Vince Doud"></div>
                    <div class="id-sig" aria-hidden="true">Vince Doud</div>
                    <div class="id-fields">
                      <p class="id-dl"><small>4d DL</small><b>VD 0001</b></p>
                      <p class="id-name"><small>1·2 NAME</small><b>VINCE DOUD</b></p>
                      <dl class="id-grid">
                        <div><dt>4a ISS</dt><dd>${issued}</dd></div>
                        <div><dt>4b EXP</dt><dd class="is-red">${expires}</dd></div>
                        <div><dt>9 CLASS</dt><dd>${category}</dd></div>
                        <div><dt>16 HGT</dt><dd>5'-07"</dd></div>
                        <div><dt>8 HOME</dt><dd>NEW JERSEY</dd></div>
                        <div><dt>12 RESTR</dt><dd>${restrictions}</dd></div>
                        <div><dt>9a END</dt><dd>${endorsements}</dd></div>
                      </dl>
                      <p class="id-makes"><small>Portfolio</small>${ABOUT.endorsements.map((e) => `<a href="/${ROUTES[e]}">${esc(e)}</a>`).join("<i>·</i>")}</p>
                    </div>
                    <div class="id-class-band"><span>TEACHER</span><i>+</i><span>CREATOR</span></div>
                    <img class="id-ghost" src="${ABOUT.portrait}" alt="" aria-hidden="true">
                    <span class="id-ghost-date" aria-hidden="true">${issued.replaceAll("/", "")}</span>
                    <span class="id-fine">Not valid for identification</span>
                  </div>
                  <div class="id-face id-back">
                    <div class="id-back-code">${stackedCode()}</div>
                    <dl class="id-back-codes">
                      <div><dt>Class</dt><dd>${category} &nbsp; Non-commercial</dd></div>
                      <div><dt>Restrictions</dt><dd>${restrictions}</dd></div>
                      <div><dt>Endorsements</dt><dd>${endorsements}</dd></div>
                      <div class="id-back-dates"><dt>Issued</dt><dd>${issued}</dd><dt>Expires</dt><dd>${expires}</dd></div>
                    </dl>
                    <p class="id-back-fine">Studio copy <span>Not valid for identification</span></p>
                    <div class="id-back-line">${lineCode()}<span>NJ VD 0001</span></div>
                    <img class="id-back-ghost" src="${ABOUT.portrait}" alt="">
                    <div class="id-back-micro" aria-hidden="true">${micro}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="pocket-piece" data-piece="business-card">
            <div class="pocket-raise">
              <button type="button" class="pick-card" aria-label="Meet Vince, read his business card"></button>
              <article class="calling-card" aria-label="Vince Doud’s business card" inert>
                <button class="calling-flip" type="button" aria-label="Flip the business card to meet Vince"></button>
                <div class="calling-turn">
                  <img class="calling-front" src="assets/objects/business-card-front.webp" width="1659" height="948" draggable="false"
                    alt="Vince Doud, video production teacher. vinceandrewdoud@gmail.com. vincedoud.com. South Jersey, NJ.">
                  <div class="calling-back" inert>
                    <h1>Meet Vince</h1>
                    <p>${esc(ABOUT.intro)}</p>
                    <a href="/work-with-me">Work with me <span aria-hidden="true">↗</span></a>
                  </div>
                </div>
              </article>
            </div>
          </div>
          <img src="assets/objects/wallet-open.webp" alt="" draggable="false" class="leather-pocket">
          <button class="return-wallet" type="button" hidden aria-label="Return card to wallet"></button>
          <p class="wallet-instruction" aria-hidden="true"></p>
        </div>
      </section>`;

    const scene = root.querySelector(".billfold");
    const card = root.querySelector("[data-card]");
    const wrap = root.querySelector("[data-wrap]");
    const gloss = root.querySelector("[data-gloss]");
    const holo = root.querySelector("[data-holo]");
    const leather = [...root.querySelectorAll(".leather-base, .leather-pocket")];
    const wallet = root.querySelector(".return-wallet");
    const business = root.querySelector(".calling-card");
    const reverse = business.querySelector(".calling-back");
    const flipCard = business.querySelector(".calling-flip");
    const tap = matchMedia("(pointer: coarse)").matches ? "Tap" : "Click";
    const hint = root.querySelector(".wallet-instruction");
    const pockets = [
      { id: "id", x: 85, y: 190, w: 654, skew: -8.35, ratio: 1.586 },
      { id: "business-card", x: 940, y: 145, w: 653, skew: 6.85, ratio: 1.75 },
    ].map(p => {
      const el = root.querySelector(`[data-piece="${p.id}"]`);
      return { ...p, el, pick: el.querySelector(".pick-card"), face: el.querySelector(".id-wrap, .calling-card") };
    });

    let chosen = null, progress = 0, target = 0, frame = 0, geometry;
    const smooth = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v);
    const mix = (a, b, t) => a + (b - a) * t;
    function measure() {
      const w = scene.clientWidth, h = scene.clientHeight;
      const room = Math.max(120, h - 54);
      const initial = Math.min(950, w * .94, room * 2.05);
      const small = Math.min(initial * .75, 345, room * .55);
      const gap = Math.min(32, room * .055);
      const maxH = room - small * 752 / 1677 - gap;
      const ratio = chosen?.ratio || 1.586;
      const width = Math.min(w - 28, ratio * maxH, 670);
      const top = Math.max(4, (h - 38 - width / ratio - gap - small * 752 / 1677) / 2);
      geometry = { w, h, initial, small, top, width,
        baseY: (h - 42 - initial * 752 / 1677) / 2, endY: top + width / ratio + gap };
      for (const p of pockets) {
        // Use a fixed print size. Only the outer transform changes during the flight.
        p.el.style.width = width + "px";
        p.el.style.aspectRatio = p.ratio;
      }
      paint();
    }

    function paint() {
      const { w, initial, small, top, width, baseY, endY } = geometry;
      const pull = smooth(progress / .28), shrink = smooth((progress - .22) / .78);
      const fly = smooth((progress - .24) / .76);
      const span = mix(initial, small, shrink);
      const left = (w - span) / 2, y = mix(baseY, endY, shrink), scale = span / 1677;
      const placement = `translate3d(${left}px,${y}px,0) scale(${scale})`;
      for (const img of leather) img.style.transform = placement;
      for (const p of pockets) {
        const out = p === chosen;
        const t = out ? fly : 0;
        // The lifted card keeps its own trajectory as the wallet recedes underneath.
        const s = out ? initial / 1677 : scale;
        const travel = p.id === "id" ? 209 : 253;
        const px = mix((w - 1677 * s) / 2 + p.x * s, (w - width) / 2, t);
        const py = mix((out ? baseY - pull * travel * s : y) + p.y * s, top, t);
        const size = mix(p.w * s / width, 1, t);
        const skew = (1 - t) * p.skew;
        // The edge has to clear the actual stitched lip before it can come forward.
        p.el.style.zIndex = out && progress >= .25 ? "4" : "2";
        p.el.style.transform = `translate3d(${px}px,${py}px,0) skewY(${skew}deg) scale(${size})`;
      }
      Object.assign(wallet.style, { left: left+"px", top: y+"px", width: span+"px", height: 752*scale+"px" });
      hint.style.top = (y + 752 * scale + 10) + "px";
    }

    function settle(focus) {
      const previous = chosen;
      if (!target) chosen = null;
      for (const p of pockets) {
        p.pick.hidden = !!chosen;
        p.face.inert = p !== chosen;
        p.el.classList.toggle("is-out", p === chosen);
      }
      wallet.hidden = !chosen;
      scene.dataset.view = chosen?.id || "pockets";

      hint.textContent = !chosen ? "Choose a card" : chosen.id === "id"
        ? `${tap} the ID to flip it · ${tap} the wallet to return it`
        : `${tap} the card to meet Vince · Wallet to return`;
      document.title = (chosen ? chosen.id === "id" ? "Studio ID" : "Meet Vince" : "About") + " – Vince Doud";
      if (focus) {
        const next = !chosen ? previous?.pick : chosen.id === "id" ? card : flipCard;
        next?.focus({preventScroll: true});
        announce(!chosen ? "Both cards are in the wallet" : chosen.id === "id" ? "ID card. Select the card to flip it." : "Vince Doud’s business card");
      }
    }

    function showBio(back) {
      business.classList.toggle("shows-bio", back);
      business.querySelector(".calling-front").setAttribute("aria-hidden", String(back));
      reverse.inert = !back;
      flipCard.setAttribute("aria-label", back ? "Flip to the printed side" : "Flip the business card to meet Vince");
      hint.textContent = back ? "Flip for contact details · Wallet to return" : tap + " the card to meet Vince · Wallet to return";
    }
    S.on(reverse, "click", e => { if (!e.target.closest("a")) flipCard.click(); });
    S.on(flipCard, "click", () => {
      showBio(reverse.inert);
      if (!reverse.inert) announce("Meet Vince. " + ABOUT.intro);
    });
    function moveTo(param, instant = false) {
      const next = pockets.find(p => p.id === param) || null;
      if (next && chosen && next !== chosen) instant = true;
      cancelAnimationFrame(frame);
      resetID();
      if (!reverse.inert) showBio(false);
      chosen = next || chosen;
      target = next ? 1 : 0;
      scene.dataset.view = "moving";
      wallet.hidden = true;
      for (const p of pockets) {
        p.pick.hidden = true;
        p.face.inert = true;
        p.el.classList.toggle("is-out", p === chosen);
      }
      measure();
      const done = () => { progress = target; paint(); settle(!instant); };
      if (instant || reducedMotion() || progress === target) return done();
      const start = performance.now(), from = progress;
      const duration = (target ? 740 : 650) * Math.abs(target - from);
      function step(time) {
        const t = Math.min(1, Math.max(0, (time - start) / duration));
        progress = mix(from, target, t);
        if (t === 1) return done();
        paint();
        frame = requestAnimationFrame(step);
      }
      frame = requestAnimationFrame(step);
    }
    function putAway() {
      if (!chosen) return false;
      if (target) {
        if (history.state?.fromPocket) history.back();
        else navigate("/about", {replace:true});
      }
      return true;
    }
    for (const p of pockets) S.on(p.pick, "click", () => {
      navigate("/about/" + p.id);
      history.replaceState({ ...history.state, fromPocket: true }, "");
    });
    S.on(wallet, "click", putAway);

    // Flip in two halves: turn until the card is edge-on, swap which face is showing, then finish the turn.
    let turning = false, turnTimer = 0;
    const flip = () => {
      if (turning) return;
      const toBack = !card.classList.contains("is-flipped"), dir = toBack ? 1 : -1;
      const swap = () => {
        card.classList.toggle("is-flipped", toBack);
        announce(toBack ? "Back of the ID" : "Front of the ID");
      };
      if (reducedMotion()) { swap(); return; }
      turning = true;
      card.classList.add("is-turning");
      card.style.setProperty("--turn", dir * 90 + "deg");
      turnTimer = setTimeout(() => {
        swap();
        card.classList.replace("is-turning", "is-landing");
        card.style.setProperty("--turn", -dir * 90 + "deg"); // now edge-on from the other side
        void card.offsetWidth;
        card.classList.remove("is-landing");
        card.style.setProperty("--turn", "0deg");
        turnTimer = setTimeout(() => { turning = false; }, 300);
      }, 230);
    };
    S.on(card, "click", (e) => { if (!e.target.closest("a")) flip(); });
    S.on(card, "keydown", (e) => { if (e.target === card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); flip(); } });
    function resetID() {
      clearTimeout(turnTimer);
      turning = false;
      card.classList.remove("is-flipped", "is-turning", "is-landing");
      card.style.setProperty("--turn", "0deg");
      wrap.style.setProperty("--rx", "0deg");
      wrap.style.setProperty("--ry", "0deg");
      holo.style.setProperty("--ho", ".18");
    }

    // Tilt, laminate gloss and hologram all follow the pointer.
    S.on(wrap, "pointermove", (e) => {
      if (scene.dataset.view !== "id" || e.pointerType === "touch" || reducedMotion()) return;
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      wrap.style.setProperty("--rx", (-y * 12).toFixed(2) + "deg");
      wrap.style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
      gloss.style.setProperty("--gx", (x + 0.5) * 100 + "%");
      gloss.style.setProperty("--gy", (y + 0.5) * 100 + "%");
      holo.style.setProperty("--hx", (x * 60).toFixed(1) + "%");
      holo.style.setProperty("--ho", (0.18 + Math.min(0.5, Math.hypot(x, y)) * 0.9).toFixed(2));
    });
    S.on(wrap, "pointerleave", () => { wrap.style.setProperty("--rx", "0deg"); wrap.style.setProperty("--ry", "0deg"); holo.style.setProperty("--ho", ".18"); });

    moveTo(route.param, true);
    const resize = new ResizeObserver(measure);
    resize.observe(scene);
    S.add(() => { resize.disconnect(); cancelAnimationFrame(frame); clearTimeout(turnTimer); });
    return {
      update(r) { moveTo(r.param); },
      onEscape: putAway,
      unmount() { S.dispose(); },
    };
  },
};
