import { esc, scope, loadJSON, clamp, reducedMotion, announce, replaceDetailAddress, isSmallScreen, wait } from "../util.js";
import { loadLogos, drawFront, ticketLabel, ticketWidth, perforations, parts, TH, MAX_W } from "../ticket-stub.js";
import { createCurl, rasterize } from "../page-curl.js";
import * as sound from "../binder-sound.js";

/* Tickets: a black vinyl ring binder of ticket stubs lying on the desk.
   Inside: a divider card per year (its tab sticks out the side, with the year written on the
   insert, and that year's shows listed in Vince's handwriting), then ticket-album pages: black card
   in clear sleeves, four pockets a page, and a tally card at the very back. Dividers you've paged
   past move their tabs to the left side, like a real binder.

   Pages turn as one gently bending sheet (js/page-curl.js): click the arrows, use the arrow keys, or
   grab a page and drag it over. Jumping several years with a tab is still one sheet. Without WebGL
   (or with reduced motion) pages turn as flat sheets in two half-turns.

   Kept calm on purpose: nothing follows the mouse, nothing sits at an angle. Click a ticket and it
   comes straight up, flat, front side up. Click it again and it turns over to the setlist. While a
   ticket is up, the arrow keys (or a swipe) go to the next or previous ticket.
   Find a show, shuffle, close the binder and sound (off until turned on) are at the bottom.

   Anything that turns over without WebGL does it in two half-turns with one face drawn at a time,
   never with backface-visibility: phones have shown both sides with that. */

const PER_PAGE = 4;
const DIVIDERS = ["#d9c49a", "#e3b3a6", "#a9c7a4", "#a9bfd8", "#e6d289", "#c9b3d6"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function move(el, from, to, ms, ease = "cubic-bezier(.45,0,.55,1)") {
  el.style.transition = "none";
  el.style.transform = from;
  el.getBoundingClientRect();
  el.style.transition = `transform ${ms}ms ${ease}`;
  el.style.transform = to;
  return wait(ms);
}
const EASE_IN = "cubic-bezier(.5,0,.9,.6)", EASE_OUT = "cubic-bezier(.1,.4,.5,1)";

// A ticket's own small tilt inside its pocket, the same every time.
function tilt(id) {
  let h = 7;
  for (const c of id) h = (h * 131 + c.charCodeAt(0) * 17) % 100003;
  return { r: ((h % 97) / 97) * 1.2 - 0.6, x: (((h >> 3) % 89) / 89) * 2 - 1, y: (((h >> 6) % 83) / 83) * 2 - 1 };
}

const shortDay = (t) => { if (!t.date) return "—"; const p = parts(t.date); return `${MONTHS[p.m - 1]} ${p.d}`; };
const numDate = (t) => { if (!t.date) return t.year ? String(t.year) : "date?"; const p = parts(t.date); return `${p.m}/${p.d}/${String(p.y).slice(2)}`; };
const longish = (t) => { if (!t.date) return String(t.year || "?"); const p = parts(t.date); return `${MONTHS[p.m - 1]} ${p.d}, ${p.y}`; };

// Small print on the back of Ticketmaster stock.
const TERMS = "THIS TICKET IS A REVOCABLE LICENSE. HOLDER VOLUNTARILY ASSUMES ALL RISKS INCIDENTAL TO THE EVENT. NO REFUNDS OR EXCHANGES. EVENT DATE AND TIME SUBJECT TO CHANGE. RESALE OR ATTEMPTED RESALE IS GROUNDS FOR SEIZURE AND CANCELLATION WITHOUT COMPENSATION. NO CAMERAS OR RECORDING DEVICES. MANAGEMENT RESERVES THE RIGHT TO REFUSE ADMISSION. ";

function backHTML(t) {
  const head = `<p class="tb-head"><b>${esc(numDate(t))}</b> ${esc([t.venue, t.city].filter(Boolean).join(", "))}</p>`;
  const openers = (t.sets || []).filter((s) => !s.head).map((s) => s.artist);
  const extra = [];
  if (t.opener && !openers.length) extra.push(`w/ ${esc(t.opener)}`);
  if (t.note) extra.push(esc(t.note));
  if (t.setNote) extra.push(`<i>${esc(t.setNote)}</i>`);
  const note = extra.length ? `<p class="tb-note">${extra.join(" · ")}</p>` : "";
  const heads = (t.sets || []).filter((s) => s.head);
  const multi = heads.length > 1 || openers.length > 0 || !!t.lineup;
  const sets = heads.map((s) => {
    let n = 0;
    const songs = s.parts.map((p) => `${p.name ? `<li class="tb-part">${esc(p.name)}</li>` : ""}${p.songs.map((x) => `<li><span>${++n}.</span> ${esc(x)}</li>`).join("")}`).join("");
    return `${multi ? `<li class="tb-artist">${esc(s.artist)}</li>` : ""}${songs}`;
  }).join("");
  const others = openers.length ? `<li class="tb-part">Also played</li>${openers.map((a) => `<li>${esc(a)}</li>`).join("")}` : "";
  const lineup = t.lineup ? `<li class="tb-part">${heads.length ? "Also on the bill" : "On the bill"}</li>${t.lineup.map((a) => `<li>${esc(a)}</li>`).join("")}${t.lineupMore ? `<li>+ ${t.lineupMore} more</li>` : ""}` : "";
  const body = sets || others || lineup
    ? `<ul class="tb-list">${sets}${others}${lineup}</ul>`
    : `<p class="tb-none">No setlist on record.</p>`;
  // the perforations that are left, mirrored from the front
  const w = ticketWidth(t);
  const perfs = perforations(t).map((x) => `<i class="tb-perf" style="left:${((1 - x / w) * 100).toFixed(2)}%"></i>`).join("");
  return `<div class="tb-terms" aria-hidden="true">${TERMS.repeat(6)}</div>${perfs}<div class="tb-ink">${head}${note}${body}</div>`;
}

// The tally at the back of the binder.
function tallyHTML(tickets) {
  const went = tickets.filter((t) => !t.unused && !/livestream/i.test(t.sub || "") && t.venue !== "Online");
  const shows = went.filter((t) => t.kind !== "other");
  const count = (key) => {
    const m = new Map();
    for (const t of shows) { const k = key(t); if (k) m.set(k, (m.get(k) || 0) + 1); }
    return [...m].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
  };
  const artists = count((t) => (t.kind === "festival" ? null : t.title.replace(/\s+(&|and)\s+the\s+.*$/i, (m) => m))).slice(0, 6);
  const venues = count((t) => t.venue && t.venue !== "Online" ? t.venue.replace(/^The /, "") : null).slice(0, 6);
  const years = count((t) => t.year).slice(0, 1)[0];
  const dated = shows.filter((t) => t.date).sort((a, b) => a.date.localeCompare(b.date));
  const first = dated[0], last = dated[dated.length - 1];
  const li = (pairs) => pairs.map(([k, n]) => `<li><span>${esc(String(k))}</span><b>×${n}</b></li>`).join("");
  return `
    <div class="tix-tally">
      <p class="tix-tally-title">The tally</p>
      <p class="tix-tally-big">${shows.length} shows <small>+ ${went.length - shows.length} other things</small></p>
      <p class="tix-tally-h">Seen the most</p><ol>${li(artists)}</ol>
      <p class="tix-tally-h">Back again at</p><ol>${li(venues)}</ol>
      <p class="tix-tally-h">Busiest year</p><p class="tix-tally-line">${years ? `${years[0]}, ${years[1]} shows` : ""}</p>
      <p class="tix-tally-h">First and latest</p>
      <p class="tix-tally-line">${first ? `${esc(first.title)}, ${esc(longish(first))}` : ""}</p>
      <p class="tix-tally-line">${last ? `${esc(last.title)}, ${esc(longish(last))}` : ""}</p>
    </div>`;
}

export default {
  async mount(root, { route, from }) {
    const S = scope();
    const data = await loadJSON("data/tickets.json");
    await Promise.all([document.fonts?.load?.("16px VinceHand"), document.fonts?.load?.("16px BasementHand"), document.fonts?.load?.("800 12px Inter")].map((p) => Promise.resolve(p).catch(() => {})));
    await loadLogos();

    // ---------- pages: per year a divider, then sleeve pages, padded so each year starts on a left page ----------
    const groups = data.years.map((y) => ({ key: String(y), label: String(y), tickets: data.tickets.filter((t) => t.year === y) }));
    const undated = data.tickets.filter((t) => !t.year);
    if (undated.length) groups.push({ key: "undated", label: "?", tickets: undated });
    groups.forEach((g, i) => { g.color = DIVIDERS[i % DIVIDERS.length]; g.slot = i; });

    const pages = [], pageOf = {};
    for (const g of groups) {
      g.first = pages.length;
      pages.push({ type: "divider", group: g });
      for (let i = 0; i < g.tickets.length; i += PER_PAGE) {
        const tk = g.tickets.slice(i, i + PER_PAGE);
        tk.forEach((t) => (pageOf[t.id] = pages.length));
        pages.push({ type: "sleeves", group: g, tickets: tk });
      }
      if ((pages.length - g.first) % 2) pages.push({ type: "sleeves", group: g, tickets: [] });
    }
    const tallyAt = pages.length;
    pages.push({ type: "tally", group: groups[groups.length - 1] });   // the last left page; the inside back cover faces it
    const phonePages = pages.filter((p) => p.type !== "sleeves" || p.tickets.length);
    const byId = Object.fromEntries(data.tickets.map((t) => [t.id, t]));
    const groupOf = (key) => groups.find((g) => g.key === key);
    const SPEAKER = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="on" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="off" d="M16.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;

    root.innerHTML = `
      <section class="tix" data-state="closed" style="--slots:${groups.length}">
        <div class="tix-desk" aria-hidden="true"></div>
        <div class="tix-stage" data-stage>
          <div class="tix-binder" data-binder>
            <div class="tix-board" aria-hidden="true"></div>
            <div class="tix-inside" data-inside aria-hidden="true"></div>
            <div class="tix-stack is-left" aria-hidden="true"></div>
            <div class="tix-stack is-right" aria-hidden="true"></div>
            <div class="tix-page is-left" data-left></div>
            <div class="tix-page is-right" data-right></div>
            <div class="tix-cast is-left" data-cast-left aria-hidden="true"></div>
            <div class="tix-cast is-right" data-cast-right aria-hidden="true"></div>
            <div class="tix-page tix-leaf" data-leaf-a hidden></div>
            <div class="tix-page tix-leaf" data-leaf-b hidden></div>
            <div class="tix-rings" aria-hidden="true"><i></i><i></i><i></i></div>
            <nav class="tix-tabs" data-tabs aria-label="Years">
              ${groups.map((g) => `<button class="tix-tab" data-year="${g.key}" style="--tab:${g.color};--slot:${g.slot}" aria-label="${g.key === "undated" ? "Undated tickets" : g.label}"><span>${esc(g.label)}</span></button>`).join("")}
            </nav>
            <button class="tix-cover" data-cover aria-label="Open the ticket binder"></button>
          </div>
          <button class="tix-arrow is-prev" data-step="-1" aria-label="Previous page" hidden><span aria-hidden="true">←</span></button>
          <button class="tix-arrow is-next" data-step="1" aria-label="Next page" hidden><span aria-hidden="true">→</span></button>
        </div>
        <div class="tix-tools">
          <button class="tix-tool" data-find aria-expanded="false">Find a show</button>
          <button class="tix-tool" data-shuffle>Shuffle</button>
          <button class="tix-tool" data-close hidden>Close binder</button>
          <button class="tix-tool is-icon" data-sound aria-label="Sound" aria-pressed="${!sound.isMuted()}">${SPEAKER}</button>
          <div class="tix-find" data-findbox hidden>
            <input type="search" placeholder="Artist, venue or year" aria-label="Find a show" autocomplete="off" spellcheck="false" data-q>
            <ul data-results role="listbox"></ul>
          </div>
        </div>
        <div class="tix-pop" data-pop hidden>
          <div class="tix-tilt" data-tilt>
            <div class="tix-card" data-card role="dialog" aria-modal="true" tabindex="-1">
              <canvas class="tix-card-front" data-cfront></canvas>
              <div class="tix-card-back" data-cback hidden></div>
              <i class="tix-sheen" aria-hidden="true"></i>
              <i class="tix-foil" data-foil aria-hidden="true" hidden></i>
            </div>
          </div>
          <div class="tix-under">
            <p class="tix-hint" data-hint></p>
            <p class="tix-links" data-links hidden></p>
          </div>
          <p class="sr-only" data-poptext></p>
        </div>
      </section>`;

    const $ = (s) => root.querySelector(s);
    const sec = $(".tix"), stage = $("[data-stage]"), binder = $("[data-binder]");
    const leftEl = $("[data-left]"), rightEl = $("[data-right]"), leafA = $("[data-leaf-a]"), leafB = $("[data-leaf-b]");
    const castL = $("[data-cast-left]"), castR = $("[data-cast-right]");
    const cover = $("[data-cover]"), inside = $("[data-inside]");
    const tabs = [...root.querySelectorAll(".tix-tab")];
    const prev = $(".tix-arrow.is-prev"), next = $(".tix-arrow.is-next");
    const closeBtn = $("[data-close]");
    const pop = $("[data-pop]"), card = $("[data-card]"), tiltEl = $("[data-tilt]"), foil = $("[data-foil]");
    const cFront = $("[data-cfront]"), cBack = $("[data-cback]"), popText = $("[data-poptext]");
    const hint = $("[data-hint]"), linksEl = $("[data-links]");
    const findBtn = $("[data-find]"), findBox = $("[data-findbox]"), q = $("[data-q]"), results = $("[data-results]");
    const tap = matchMedia("(pointer: coarse)").matches ? "Tap" : "Click";
    const curl = reducedMotion() ? null : createCurl(stage);
    S.add(() => curl?.dispose());

    /* ---------- sizes ---------- */
    let U = 300, narrow = false, scale = 0.5;
    const layout = () => {
      const W = stage.clientWidth || innerWidth, H = stage.clientHeight || innerHeight;
      const wasNarrow = narrow;
      narrow = isSmallScreen() || W < 760;
      sec.classList.toggle("is-narrow", narrow);
      // A page is 1 unit wide and 1.56 tall. Wide: two pages, the rings and the tabs. Narrow: one page.
      U = narrow ? Math.floor(Math.min(W - 30, (H - 70) / 1.6)) : Math.floor(Math.min((W - 190) / 2.26, (H - 40) / 1.62));
      U = clamp(U, 180, 620);
      scale = (U * 0.8) / MAX_W;
      sec.style.setProperty("--u", U + "px");
      if (open && wasNarrow !== narrow) at = narrow ? Math.max(0, phonePages.indexOf(pages[at])) : pages.indexOf(phonePages[at]) & ~1;
      paint();
    };

    /* ---------- drawing pages ---------- */
    function fillPage(el, page) {
      el.replaceChildren();
      el.classList.remove("is-divider", "is-sleeves", "is-blank", "is-tally");
      el.style.removeProperty("--divider");
      if (!page) { el.classList.add("is-blank"); return; }
      if (page.type === "tally") {
        el.classList.add("is-tally");
        el.innerHTML = `<div class="tix-holes" aria-hidden="true"><i></i><i></i><i></i></div>${tallyHTML(data.tickets)}`;
        return;
      }
      if (page.type === "divider") {
        const g = page.group, n = g.tickets.length;
        el.classList.add("is-divider");
        el.style.setProperty("--divider", g.color);
        el.innerHTML = `
          <div class="tix-holes" aria-hidden="true"><i></i><i></i><i></i></div>
          <div class="tix-index" style="--rows:${Math.max(n, 8)}">
            <p class="tix-index-year">${g.key === "undated" ? "No date" : esc(g.label)}</p>
            <ol>${g.tickets.map((t) => `<li><button data-goto="${t.id}"><span>${esc(shortDay(t))}</span>${esc(t.title)}</button></li>`).join("")}</ol>
          </div>`;
        return;
      }
      el.classList.add("is-sleeves");
      el.insertAdjacentHTML("beforeend", `<div class="tix-strip" aria-hidden="true"><i></i><i></i><i></i></div>`);
      const pockets = document.createElement("div");
      pockets.className = "tix-pockets";
      for (let i = 0; i < PER_PAGE; i++) {
        const t = page.tickets[i];
        const slot = document.createElement("div");
        slot.className = "tix-pocket";
        if (t) {
          const b = document.createElement("button");
          b.className = "tix-stub";
          b.dataset.id = t.id;
          b.setAttribute("aria-label", ticketLabel(t));
          const k = tilt(t.id);
          b.style.setProperty("--r", "0deg");
          b.style.setProperty("--dx", Math.round(k.x * 3) + "px");     // whole pixels and no rotation, so the print stays sharp
          b.style.setProperty("--dy", Math.round(k.y * 3) + "px");
          const c = document.createElement("canvas");
          c.setAttribute("aria-hidden", "true");
          b.append(c);
          slot.append(b);
          drawFront(c, t, scale);
        }
        pockets.append(slot);
      }
      el.append(pockets);
      // More of this year over the page: say so on the page itself, and let the note turn it.
      const g = page.group, last = page.tickets[page.tickets.length - 1];
      const left = last ? g.tickets.length - 1 - g.tickets.indexOf(last) : 0;
      if (left > 0 && (narrow || pages.indexOf(page) % 2 === 1)) {
        const where = g.key === "undated" ? "with no date" : `from ${g.label}`;
        el.insertAdjacentHTML("beforeend", `<button class="tix-more" data-more aria-label="${left} more ticket${left === 1 ? "" : "s"} ${where}, next page">${left} more &rarr;</button>`);
      }
    }

    /* ---------- where we are ---------- */
    let open = false, at = 0, busy = false;
    const list = () => (narrow ? phonePages : pages);
    const stride = () => (narrow ? 1 : 2);
    const curGroup = () => list()[at]?.group;

    function paintPages() {
      if (!open) { fillPage(leftEl, null); fillPage(rightEl, null); }
      else if (narrow) { fillPage(leftEl, null); fillPage(rightEl, phonePages[at]); }
      else { fillPage(leftEl, pages[at]); fillPage(rightEl, pages[at + 1]); }
    }
    function paintChrome() {
      const g = open && curGroup();
      // Tabs of dividers already turned past sit on the left; the rest stick out on the right.
      const leftUpTo = open && !narrow ? at : -1;
      for (const b of tabs) {
        const gg = groupOf(b.dataset.year);
        b.classList.toggle("is-left", gg.first <= leftUpTo);
        b.classList.remove("is-moving");
        b.toggleAttribute("aria-current", !!g && gg === g && list()[at]?.type !== "tally");
      }
      const done = open ? at / Math.max(1, list().length - 1) : 0;
      sec.style.setProperty("--left-stack", open ? Math.round(clamp(done * 8, 1, 8)) : 0);
      sec.style.setProperty("--right-stack", Math.round(clamp((1 - done) * 8, 1, 8)));
      closeBtn.hidden = !open;
      prev.hidden = !open || at <= 0;
      next.hidden = !open || at + stride() > list().length - 1;
      if (narrow && g) {
        const tab = tabs.find((b) => b.dataset.year === g.key), strip = tab.parentElement;
        strip.scrollTo({ left: tab.offsetLeft - strip.clientWidth / 2 + tab.offsetWidth / 2, behavior: reducedMotion() ? "auto" : "smooth" });
      }
    }
    function paint() { paintPages(); paintChrome(); }

    const address = () => {
      const g = open && curGroup();
      replaceDetailAddress(g ? `/tickets/${g.key}` : "/tickets");
    };

    /* ---------- the flat flip (cover, and pages when there's no WebGL) ---------- */
    const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    function animate(ms, frame) {
      return new Promise((done) => {
        const t0 = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / ms);
          frame(easeInOut(p));
          if (p < 1) requestAnimationFrame(tick); else done();
        };
        requestAnimationFrame(tick);
      });
    }
    const shadeOf = (el) => el.querySelector(":scope > .tix-shade") || el.appendChild(Object.assign(document.createElement("i"), { className: "tix-shade" }));
    function castShadow(el, a) {     // a: the sheet's angle off the page, 0..90
      if (!el) return;
      el.style.opacity = Math.sin((a / 90) * Math.PI / 2).toFixed(3);
      el.style.setProperty("--reach", (Math.cos(a * Math.PI / 180) * 100 + 8).toFixed(1) + "%");
    }

    async function flip({ front, back, from, ms, under = [], thick = 0 }) {
      const dir = from === "right" ? -1 : 1;
      const fShade = shadeOf(front), bShade = back && shadeOf(back);
      const [castA, castB] = under;
      front.hidden = false;
      if (back) back.hidden = true;
      front.style.setProperty("--thick", thick);
      if (back) back.style.setProperty("--thick", thick);
      await animate(ms, (p) => {
        const deg = p * 180;
        if (deg <= 90 || !back) {
          const a = Math.min(deg, 90);
          front.style.transform = `rotateY(${dir * a}deg) translateZ(1px)`;
          fShade.style.opacity = (Math.pow(a / 90, 1.6) * 0.55).toFixed(3);
          castShadow(castA, a);
          if (castB) castB.style.opacity = 0;
          if (deg > 90 && !back) front.style.opacity = 1 - (deg - 90) / 90;
        } else {
          if (!front.hidden) { front.hidden = true; back.hidden = false; sec.classList.add("past-half"); }
          const a = 180 - deg;
          back.style.transform = `rotateY(${-dir * a}deg) translateZ(1px)`;
          bShade.style.opacity = (Math.pow(a / 90, 1.6) * 0.55).toFixed(3);
          if (castA) castA.style.opacity = 0;
          castShadow(castB, a);
        }
      });
      if (!back) front.hidden = true;
      sec.classList.remove("past-half");
      for (const el of [front, back, castA, castB]) if (el) { el.style.transform = ""; el.style.opacity = ""; }
      fShade.style.opacity = 0;
      if (bShade) bShade.style.opacity = 0;
    }

    // Move a turned face's contents onto a page that stays, so nothing gets drawn twice.
    function adopt(from, to) {
      to.replaceChildren(...[...from.childNodes].filter((n) => !n.classList?.contains("tix-shade") && !n.classList?.contains("tix-tab")));
      to.classList.remove("is-divider", "is-sleeves", "is-blank", "is-tally");
      for (const c of ["is-divider", "is-sleeves", "is-blank", "is-tally"]) if (from.classList.contains(c)) to.classList.add(c);
      to.style.removeProperty("--divider");
      if (from.style.getPropertyValue("--divider")) to.style.setProperty("--divider", from.style.getPropertyValue("--divider"));
    }
    function rideTabs(face, groupsMoving, side) {
      for (const g of groupsMoving) {
        const real = tabs.find((b) => b.dataset.year === g.key);
        const c = real.cloneNode(true);
        c.classList.add("is-clone");
        c.classList.toggle("is-left", side === "left");
        c.removeAttribute("aria-current");
        c.setAttribute("aria-hidden", "true");
        c.tabIndex = -1;
        face.append(c);
        real.classList.add("is-moving");
      }
    }

    /* ---------- the cover ----------
       Opening swings the cover over together with every sheet up to the year you picked, so the
       spread is already there when it lands (their divider tabs come across with it). */
    function insidePage() {
      let p = inside.querySelector(".tix-page");
      if (!p) { p = document.createElement("div"); p.className = "tix-page tix-inside-page"; inside.append(p); }
      return p;
    }
    const clearRiders = () => root.querySelectorAll(".tix-tab.is-clone").forEach((c) => c.remove());

    async function openAt(target, animateIt = true) {
      if (target < 0) return;
      if (busy) { queued = () => openAt(target, animateIt); return; }
      if (!narrow) target &= ~1;
      if (open) { if (target !== at) await turnTo(target); return; }
      busy = true;
      open = true;
      at = target;
      binder.style.rotate = "";
      sec.classList.toggle("no-anim", !animateIt);
      if (animateIt && !reducedMotion()) {
        sec.dataset.state = "opening";
        sec.classList.add("is-turning");
        sound.rings(); sound.pageTurn(820, 1);
        if (narrow) {
          fillPage(rightEl, phonePages[at]);
          await flip({ front: cover, from: "right", ms: 560, under: [castR] });
        } else {
          fillPage(rightEl, pages[at + 1]);
          const ip = insidePage();
          fillPage(ip, pages[at]);
          const moving = groups.filter((g) => g.first <= at);
          rideTabs(cover, moving, "right"); rideTabs(inside, moving, "left");
          await flip({ front: cover, back: inside, from: "right", ms: 820, under: [castR, castL], thick: Math.min(6, at / 2) });
          adopt(ip, leftEl);
          ip.remove();
          clearRiders();
        }
        sec.classList.remove("is-turning");
      } else {
        paintPages();
      }
      sec.dataset.state = "open";
      paintChrome();
      if (!animateIt) requestAnimationFrame(() => requestAnimationFrame(() => sec.classList.remove("no-anim")));
      busy = false;
      address();
      runQueued();
    }
    async function openTo(key, animateIt = true) {
      const g = groupOf(key) || groups[0];
      await openAt(list().indexOf(pages[g.first]), animateIt);
      announce(`${g.key === "undated" ? "Undated tickets" : g.label}: ${g.tickets.length} ticket${g.tickets.length === 1 ? "" : "s"}`);
    }

    async function closeBinder() {
      if (!open) return;
      if (busy) { queued = closeBinder; return; }
      busy = true;
      if (!reducedMotion()) {
        sec.dataset.state = "closing";
        sec.classList.add("is-turning");
        sound.pageTurn(820, 1); setTimeout(sound.rings, 700);
        if (narrow) {
          cover.hidden = false;
          await animate(520, (p) => { cover.style.transform = `rotateY(${-90 * (1 - p)}deg) translateZ(1px)`; shadeOf(cover).style.opacity = (Math.pow(1 - p, 1.6) * 0.55).toFixed(3); });
          cover.style.transform = ""; shadeOf(cover).style.opacity = 0;
        } else {
          const ip = insidePage();
          adopt(leftEl, ip);
          const moving = groups.filter((g) => g.first <= at);
          for (const g of moving) tabs.find((b) => b.dataset.year === g.key).classList.add("is-moving");
          rideTabs(inside, moving, "left"); rideTabs(cover, moving, "right");
          await flip({ front: inside, back: cover, from: "left", ms: 820, under: [castL, castR], thick: Math.min(6, at / 2) });
          ip.remove();
          clearRiders();
        }
        sec.classList.remove("is-turning");
      }
      open = false;
      sec.dataset.state = "closed";
      cover.hidden = inside.hidden = false;
      paint();
      busy = false;
      address();
      runQueued();
    }

    /* ---------- the 3D page turn ---------- */
    const geom = () => {
      const tabW = Math.max(40, U * 0.11), tabGap = U * 0.045, spineRoom = narrow ? 0 : U * 0.05;
      const any = tabs[0].getBoundingClientRect();
      return { tabW, tabGap, spineRoom, tabH: any.height };
    };
    // A picture of `page` filled into a scratch element on `side` (or of an element already showing).
    function pictureOf(el, side, ridingGroups = []) {
      const gm = geom();
      const pr = el.getBoundingClientRect();
      const tabsOn = ridingGroups.map((g) => ({ el: tabs.find((b) => b.dataset.year === g.key) }));
      return rasterize(el, {
        side, spineRoom: gm.spineRoom, tabGap: narrow ? 0 : gm.tabGap, tabW: narrow ? 0 : gm.tabW, tabs: narrow ? [] : tabsOn, tabH: gm.tabH,
        tabTop: (t) => t.getBoundingClientRect().top - pr.top,
      });
    }
    function scratchPicture(scratch, side, page, riding) {
      scratch.dataset.side = side;
      fillPage(scratch, page);
      scratch.hidden = false; scratch.style.visibility = "hidden";
      const c = pictureOf(scratch, side, riding);
      return c;
    }
    const releaseScratch = (...els) => els.forEach((e) => { e.hidden = true; e.style.visibility = ""; });
    function blankBack() {
      const r = rightEl.getBoundingClientRect(), c = document.createElement("canvas");
      c.width = Math.max(2, Math.round(r.width)); c.height = Math.max(2, Math.round(r.height));
      const g = c.getContext("2d"); g.fillStyle = "#141416"; g.fillRect(0, 0, c.width, c.height);
      g.strokeStyle = "rgba(255,255,255,.14)"; g.strokeRect(0.5, 0.5, c.width - 1, c.height - 1);
      return c;
    }
    function sheetSpec(front, back, from, to, extra = {}) {
      const gm = geom();
      const rr = rightEl.getBoundingClientRect();
      const tabRoom = narrow ? 0 : gm.tabGap + gm.tabW;
      return {
        front, back, from, to,
        spine: [rr.left - gm.spineRoom, rr.top],
        length: gm.spineRoom + rr.width + tabRoom, height: rr.height, ...extra,
      };
    }
    const shadowsFor = (sheets) => {
      const a = sheets[0], z = sheets[sheets.length - 1];
      const lifting = Math.min(a.p, 1 - a.p) <= 0.5 ? a : z;
      castShadow(castR, Math.min(90, (a.p <= 0.5 ? a.p : 0) * 180));
      castShadow(castL, Math.min(90, (z.p >= 0.5 ? 1 - z.p : 0) * 180));
      return lifting;
    };
    const clearShadows = () => { for (const c of [castL, castR]) { c.style.opacity = ""; } };

    /* Get everything ready for turning from `at` to `target`: the pictures of every face, the pages
       that end up underneath, and which tabs ride on which sheet. Returns { specs, finish, cancel }. */
    function prepareTurn(target, maxSheets = 1) {
      const L = list();
      const fwd = target > at;
      const n = Math.abs(target - at) / stride();
      const k = Math.min(maxSheets, n);
      const pick = (i) => (k === 1 ? n - 1 : Math.round((i * (n - 1)) / (k - 1)));   // one sheet stands for the whole jump
      const specs = [];
      const savedRight = [...rightEl.childNodes], savedRightCls = rightEl.className, savedRightDiv = rightEl.style.getPropertyValue("--divider");
      const savedLeft = [...leftEl.childNodes], savedLeftCls = leftEl.className, savedLeftDiv = leftEl.style.getPropertyValue("--divider");
      let finishInto = null, keeper = null;
      const ms = k > 1 ? 560 : 580, gap = k > 1 ? 105 : 0;

      if (narrow) {
        if (fwd) {
          specs.push(sheetSpec(pictureOf(rightEl, "right"), blankBack(), 0, 1, { ms: 620 }));
        } else {
          keeper = leafA;
          specs.push(sheetSpec(scratchPicture(leafA, "right", L[target]), blankBack(), 1, 0, { ms: 620 }));
          finishInto = rightEl;
        }
      } else if (fwd) {
        const moving = groups.filter((g) => g.first > at && g.first <= target);
        const sheetOf = (g) => (g.first - at - 2) / 2;              // which sheet carries this divider
        const ridersFor = (i) => moving.filter((g) => { const s = sheetOf(g); return s <= pick(i) && (i === 0 || s > pick(i - 1)); });
        for (let i = 0; i < k; i++) {
          const s = pick(i), riders = ridersFor(i);
          const front = i === 0 && !riders.length ? pictureOf(rightEl, "right") : (i === 0 ? pictureOf(rightEl, "right", riders) : scratchPicture(leafA, "right", L[at + 1 + 2 * s], riders));
          const back = i === k - 1 ? null : scratchPicture(leafB, "left", L[at + 2 + 2 * s], riders);
          specs.push({ s, riders, front, back });
        }
        // the last sheet's back is the left page you end on: keep it to move onto the page afterwards
        const last = specs[k - 1];
        last.back = scratchPicture(leafB, "left", L[target], last.riders);
        keeper = leafB; finishInto = leftEl;
        specs.forEach((sp, i) => Object.assign(sp, sheetSpec(sp.front, sp.back, 0, 1, { ms, delay: i * gap })));
        for (const g of moving) tabs.find((b) => b.dataset.year === g.key).classList.add("is-moving");
      } else {
        const moving = groups.filter((g) => g.first > target && g.first <= at);
        const sheetOf = (g) => (at - g.first) / 2;
        const ridersFor = (i) => moving.filter((g) => { const s = sheetOf(g); return s <= pick(i) && (i === 0 || s > pick(i - 1)); });
        for (let i = 0; i < k; i++) {
          const s = pick(i), riders = ridersFor(i);
          const back = i === 0 ? pictureOf(leftEl, "left", riders) : scratchPicture(leafB, "left", L[at - 2 * s], riders);
          const front = i === k - 1 ? null : scratchPicture(leafA, "right", L[at - 1 - 2 * s], riders);
          specs.push({ s, riders, front, back });
        }
        const last = specs[k - 1];
        last.front = scratchPicture(leafA, "right", L[target + 1], last.riders);
        keeper = leafA; finishInto = rightEl;
        specs.forEach((sp, i) => Object.assign(sp, sheetSpec(sp.front, sp.back, 1, 0, { ms, delay: i * gap })));
        for (const g of moving) tabs.find((b) => b.dataset.year === g.key).classList.add("is-moving");
      }
      releaseScratch(leafA, leafB);

      const restore = (el, nodes, cls, div) => { el.replaceChildren(...nodes); el.className = cls; el.style.removeProperty("--divider"); if (div) el.style.setProperty("--divider", div); };
      return {
        specs, n,
        // what's underneath while the sheets move
        uncover() {
          if (narrow) { if (fwd) fillPage(rightEl, L[target]); }
          else if (fwd) fillPage(rightEl, L[target + 1]);
          else fillPage(leftEl, L[target]);
        },
        finish() {
          if (finishInto && keeper) adopt(keeper, finishInto);
          keeper?.replaceChildren(); leafA.replaceChildren(); leafB.replaceChildren();
          at = target;
        },
        cancel() {
          restore(rightEl, savedRight, savedRightCls, savedRightDiv);
          restore(leftEl, savedLeft, savedLeftCls, savedLeftDiv);
          leafA.replaceChildren(); leafB.replaceChildren();
        },
      };
    }

    /* ---------- turning pages ---------- */
    let queued = null;
    function runQueued() { const q = queued; queued = null; if (q) q(); }

    async function turnTo(target) {
      const L = list();
      target = clamp(target, 0, L.length - 1);
      if (!narrow) target &= ~1;
      if (target === at) return;
      if (busy) { lastTarget = target; queued = () => turnTo(target); return; }
      lastTarget = target;
      if (reducedMotion()) { at = target; paint(); address(); return; }
      busy = true;
      sec.classList.add("is-turning");
      try {
        if (curl) await curlTurn(target);
        else await flatTurn(target);
      } catch (err) {                 // never leave the binder stuck mid-turn
        console.error(err);
        at = target; paintPages();
      } finally {
        leafA.hidden = leafB.hidden = true; leafA.style.visibility = leafB.style.visibility = "";
        paintChrome();
        sec.classList.remove("is-turning");
        busy = false;
      }
      address();
      runQueued();
    }

    async function curlTurn(target) {
      const job = prepareTurn(target);
      sound.pageTurn(job.specs[0].ms, job.specs.length);
      const running = curl.run(job.specs, shadowsFor);
      job.uncover();
      await running;
      clearShadows();
      job.finish();
    }

    async function flatTurn(target) {
      const L = list();
      const fwd = target > at;
      const sheets = Math.abs(target - at) / stride();
      const thick = Math.min(6, sheets - 1);
      const ms = sheets > 1 ? 900 : 720;
      sound.pageTurn(ms, 1);
      if (narrow) {
        leafA.dataset.side = leafB.dataset.side = "right";
        if (fwd) {
          fillPage(leafA, L[at]); fillPage(rightEl, L[target]);
          await flip({ front: leafA, from: "right", ms: 560, under: [castR] });
        } else {
          fillPage(leafA, L[target]);
          leafA.hidden = false;
          await animate(480, (p) => { const a = 90 * (1 - p); leafA.style.transform = `rotateY(${-a}deg) translateZ(1px)`; shadeOf(leafA).style.opacity = (Math.pow(a / 90, 1.6) * 0.55).toFixed(3); });
          leafA.style.transform = ""; shadeOf(leafA).style.opacity = 0;
          adopt(leafA, rightEl);
        }
      } else {
        const lo = Math.min(at, target), hi = Math.max(at, target);
        const moving = groups.filter((g) => g.first > lo && g.first <= hi);
        if (fwd) {
          leafA.dataset.side = "right"; leafB.dataset.side = "left";
          fillPage(leafA, L[at + 1]); fillPage(leafB, L[target]); fillPage(rightEl, L[target + 1]);
          rideTabs(leafA, moving, "right"); rideTabs(leafB, moving, "left");
          await flip({ front: leafA, back: leafB, from: "right", ms, under: [castR, castL], thick });
          adopt(leafB, leftEl);
        } else {
          leafA.dataset.side = "left"; leafB.dataset.side = "right";
          fillPage(leafA, L[at]); fillPage(leafB, L[target + 1]); fillPage(leftEl, L[target]);
          rideTabs(leafA, moving, "left"); rideTabs(leafB, moving, "right");
          await flip({ front: leafA, back: leafB, from: "left", ms, under: [castL, castR], thick });
          adopt(leafB, rightEl);
        }
      }
      at = target;
      leafA.hidden = leafB.hidden = true;
      leafA.replaceChildren(); leafB.replaceChildren();
    }

    // Clicking "next" twice quickly turns two sheets, not one.
    let lastTarget = null;
    const step = (d) => { if (!open) return; const base = busy && lastTarget != null ? lastTarget : at; turnTo(base + d * stride()); };

    /* ---------- dragging a page over ---------- */
    let drag = null, justDragged = 0;
    S.on(stage, "pointerdown", (e) => {
      if (!open || busy || popped || e.button > 0) return;
      const page = e.target.closest(".tix-page.is-left, .tix-page.is-right");
      if (!page || page.classList.contains("tix-leaf")) return;
      drag = { x: e.clientX, y: e.clientY, t: performance.now(), page, id: e.pointerId, live: null, lastX: e.clientX, lastT: performance.now(), v: 0 };
    });
    S.on(window, "pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      const now = performance.now();
      drag.v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT); drag.lastX = e.clientX; drag.lastT = now;
      if (!drag.live) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        const fwd = dx < 0;
        if (!narrow && ((fwd && drag.page !== rightEl) || (!fwd && drag.page !== leftEl))) { drag = null; return; }
        const target = at + (fwd ? 1 : -1) * stride();
        if (target < 0 || target > list().length - 1 || !curl) {      // nothing to turn to, or no 3D: a swipe
          if (!curl && Math.abs(dx) > 50) { const d = fwd ? 1 : -1; drag = null; step(d); }
          return;
        }
        busy = true;
        sec.classList.add("is-turning");
        const job = prepareTurn(target, 1);
        const pr = drag.page.getBoundingClientRect();
        const corner = clamp(((drag.y - pr.top) / pr.height - 0.5) * 2, -1, 1);
        const ctl = curl.drag({ ...job.specs[0], corner }, shadowsFor);
        job.uncover();
        drag.live = { job, ctl, fwd, w: pr.width, corner };
        try { stage.setPointerCapture(e.pointerId); } catch {}
      }
      const { ctl, fwd, w, corner } = drag.live;
      const p = clamp((fwd ? -dx : dx) / (w * 1.75), 0, 1);
      ctl.set(fwd ? p : 1 - p, corner);
    });
    const endDrag = async (e) => {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      const d = drag; drag = null;
      if (!d.live) return;
      justDragged = performance.now();
      const { job, ctl, fwd } = d.live;
      const prog = fwd ? ctl.p : 1 - ctl.p;
      const flick = fwd ? d.v < -0.45 : d.v > 0.45;
      const done = prog > 0.42 || flick;
      if (done) sound.pageTurn(420, 1);
      await ctl.release(done ? (fwd ? 1 : 0) : (fwd ? 0 : 1), done ? 360 + 300 * (1 - prog) : 300);
      clearShadows();
      if (done) job.finish(); else job.cancel();
      paintChrome();
      sec.classList.remove("is-turning");
      busy = false;
      if (done) address();
      runQueued();
    };
    S.on(window, "pointerup", endDrag);
    S.on(window, "pointercancel", endDrag);

    /* ---------- a ticket up close: front first, click to turn it over ---------- */
    let popped = null, flipping = false, wrote = false;
    const more = matchMedia("(pointer: coarse)").matches ? "swipe for the next ticket" : "← → for the next ticket";
    const frontHint = () => `${tap} the ticket to turn it over · ${more}`;
    const backHint = () => `${tap} to turn it back over · ${more}`;

    function sizeCard(t) {
      const maxW = narrow ? innerWidth - 24 : Math.min(innerWidth * 0.84, 1120);
      const maxH = innerHeight * (narrow ? 0.42 : 0.6);
      const k = Math.min(maxW / MAX_W, maxH / TH);
      return { k, w: ticketWidth(t) * k, h: TH * k };
    }

    function fitBack(t, box) {
      cBack.innerHTML = backHTML(t);
      cBack.dataset.seller = t.seller;
      cBack.style.setProperty("--age", t.year ? Math.min(1, (2026 - t.year) / 21).toFixed(2) : ".5");
      [...cBack.querySelectorAll(".tb-head, .tb-note, .tb-list li, .tb-none")].forEach((el, i) => el.style.setProperty("--i", i));
      card.classList.remove("is-tall");
      card.style.setProperty("--h", box.h + "px");
      if (narrow) {                       // phones: readable writing, and the back runs as long as it needs
        cBack.style.setProperty("--fs", "14px");
        card.classList.add("is-tall");
        return;
      }
      const ul = cBack.querySelector(".tb-list");
      let fs = clamp(box.h / 7.5, 12, 34);
      cBack.style.setProperty("--fs", fs + "px");
      cBack.hidden = false;
      const fits = () => !ul || (ul.scrollWidth <= ul.clientWidth + 2 && ul.scrollHeight <= ul.clientHeight + 2);
      while (!fits() && fs > 9.5) { fs -= 0.5; cBack.style.setProperty("--fs", fs + "px"); }
      if (!fits()) card.classList.add("is-tall");
      cBack.hidden = true;
    }

    async function turnCard() {
      if (!popped || flipping) return;
      flipping = true;
      const toBack = cBack.hidden;
      sound.flick();
      const swap = () => {
        cBack.hidden = !toBack; cFront.hidden = toBack;
        foil.hidden = true;
        card.classList.toggle("is-back", toBack);
        // the first time the back shows, the writing goes on line by line
        cBack.classList.remove("is-writing");
        if (toBack) wrote = true;
        hint.textContent = toBack ? backHint() : frontHint();
        linksEl.hidden = !toBack || !popped.t.links;
      };
      if (reducedMotion()) swap();
      else {
        await move(card, "none", "rotateY(-90deg)", 210, EASE_IN);
        swap();
        await move(card, "rotateY(90deg)", "none", 250, EASE_OUT);
        card.style.transition = card.style.transform = "";
      }
      flipping = false;
    }

    async function showTicket(stub, { instant = false, back = false } = {}) {
      const t = byId[stub.dataset.id];
      if (!t || popped || busy) return;
      popped = { t, stub };
      wrote = false;
      const box = sizeCard(t);
      card.style.width = box.w + "px";
      card.style.height = box.h + "px";
      pop.hidden = false;                 // laid out (but not yet seen) so the back can be measured
      card.style.visibility = "hidden";
      drawFront(cFront, t, box.k);
      fitBack(t, box);
      card.style.visibility = "";
      cFront.hidden = false; cBack.hidden = true; cBack.classList.remove("is-writing");
      // festival passes: a foil strip that catches the light as the ticket tilts
      foil.hidden = true;
      if (!foil.hidden) { const w = ticketWidth(t); foil.style.left = ((w - 70) / w * 100) + "%"; foil.style.width = (22 / w * 100) + "%"; }
      card.classList.remove("is-back");
      card.setAttribute("aria-label", `${t.title} ticket. Press Enter to turn it over.`);
      hint.textContent = frontHint();
      linksEl.innerHTML = (t.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("");
      linksEl.hidden = true;
      popText.textContent = ticketLabel(t);
      resetTilt();
      const from = stub.getBoundingClientRect(), to = card.getBoundingClientRect();
      const r0 = getComputedStyle(stub).getPropertyValue("--r") || "0deg";
      const over = (r, dy = 0, rot = r0) => `translate(${r.left + r.width / 2 - (to.left + to.width / 2)}px, ${r.top + r.height / 2 + dy - (to.top + to.height / 2)}px) scale(${r.width / to.width}) rotate(${rot})`;
      stub.classList.add("is-out");
      requestAnimationFrame(() => pop.classList.add("is-on"));
      if (back) {                          // paging through setlists: stay on the back
        cBack.hidden = false; cFront.hidden = true; card.classList.add("is-back");
        hint.textContent = backHint(); linksEl.hidden = !t.links;
      }
      if (!instant) sound.slide();
      if (!instant && !reducedMotion()) {
        // straight from its pocket to the middle, in one move
        await move(card, over(from), "none", 360, "cubic-bezier(.2,.8,.25,1)");
      }
      card.style.transition = card.style.transform = "";
      card.focus({ preventScroll: true });
    }

    /* With a ticket up, go to the one after or before it (turning the page underneath if needed). */
    const order = groups.flatMap((g) => g.tickets.map((t) => t.id));
    let stepping = false;
    async function stepTicket(d) {
      if (!popped || flipping || busy || stepping) return;
      const id = order[order.indexOf(popped.t.id) + d];
      if (!id) return;
      stepping = true;
      try {
        const wasBack = !cBack.hidden;
        const target = list().indexOf(pages[pageOf[id]]);
        popped.stub.classList.remove("is-out");
        if ((narrow ? target : target & ~1) !== at) await turnTo(target);
        const stub = root.querySelector(`[data-left] .tix-stub[data-id="${id}"], [data-right] .tix-stub[data-id="${id}"]`);
        popped = null;
        if (stub) await showTicket(stub, { instant: true, back: wasBack });
        else { pop.classList.remove("is-on"); pop.hidden = true; }
      } finally { stepping = false; }
    }

    async function hideTicket() {
      if (!popped || flipping) return;
      const { stub } = popped;
      pop.classList.remove("is-on");
      resetTilt();
      if (!cBack.hidden) await turnCard();
      linksEl.hidden = true;
      if (!reducedMotion() && stub.isConnected) {
        const from = stub.getBoundingClientRect(), to = card.getBoundingClientRect();
        await move(card, "none", `translate(${from.left + from.width / 2 - (to.left + to.width / 2)}px, ${from.top + from.height / 2 - (to.top + to.height / 2)}px) scale(${from.width / to.width})`, 380, "cubic-bezier(.4,0,.3,1)");
      }
      pop.hidden = true;
      card.style.transition = card.style.transform = "";
      card.classList.remove("is-tall", "is-back");
      stub.classList.remove("is-out");
      stub.focus?.({ preventScroll: true });
      popped = null;
    }

    /* The ticket stays flat and square once it's up; nothing follows the mouse. */
    function resetTilt() {}

    /* ---------- find a show, shuffle ---------- */
    const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, "");
    const haystack = data.tickets.map((t) => ({ t, h: norm([t.title, t.sub, t.venue, t.city, t.year, t.lineup?.join(" "), (t.sets || []).map((s) => s.artist).join(" ")].join(" ")) }));
    function search(text) {
      const phrase = norm(text).trim(), words = phrase.split(" ").filter(Boolean);
      if (!words.length) return [];
      // the show itself beats a name somewhere on the bill
      const score = ({ t, h }) => {
        const title = norm([t.title, t.sub].join(" "));
        if (title.includes(phrase)) return 0;
        if (words.every((w) => title.includes(w))) return 1;
        if (h.includes(phrase)) return 2;
        return 3;
      };
      return haystack.filter(({ h }) => words.every((w) => h.includes(w)))
        .map((x) => [score(x), x.t]).sort((a, b) => a[0] - b[0] || (a[1].date || "").localeCompare(b[1].date || ""))
        .map(([, t]) => t).slice(0, 8);
    }
    function showResults() {
      const hits = search(q.value);
      results.innerHTML = hits.length
        ? hits.map((t, i) => `<li role="option" data-id="${t.id}" ${i === 0 ? 'aria-selected="true"' : ""}><b>${esc(t.title)}</b><span>${esc([t.venue, longish(t)].filter(Boolean).join(" · "))}</span></li>`).join("")
        : q.value.trim() ? `<li class="is-empty">Nothing in the binder for that</li>` : "";
    }
    function toggleFind(show = findBox.hidden) {
      findBox.hidden = !show;
      findBtn.setAttribute("aria-expanded", show);
      if (show) { q.value = ""; results.innerHTML = ""; q.focus(); }
    }
    async function goToTicket(id) {
      const t = byId[id];
      if (!t || busy) return;
      toggleFind(false);
      if (popped) await hideTicket();
      const target = list().indexOf(pages[pageOf[id]]);
      if (!open) await openAt(target);
      else await turnTo(target);
      await wait(60);
      const stub = root.querySelector(`.tix-stub[data-id="${id}"]`);
      if (stub) showTicket(stub);
    }
    S.on(findBtn, "click", () => toggleFind());
    S.on(q, "input", showResults);
    S.on(q, "keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); toggleFind(false); findBtn.focus(); }
      if (e.key === "Enter") { const first = results.querySelector("[data-id]"); if (first) goToTicket(first.dataset.id); }
    });
    S.on(results, "click", (e) => { const li = e.target.closest("[data-id]"); if (li) goToTicket(li.dataset.id); });
    S.on($("[data-shuffle]"), "click", () => {
      const pool = data.tickets.filter((t) => pageOf[t.id] != null);
      goToTicket(pool[Math.floor(Math.random() * pool.length)].id);
    });
    const soundBtn = $("[data-sound]");
    S.on(soundBtn, "click", () => { sound.setMuted(!sound.isMuted()); soundBtn.setAttribute("aria-pressed", !sound.isMuted()); if (!sound.isMuted()) sound.flick(); });

    /* ---------- input ---------- */
    S.on(root, "click", (e) => {
      if (performance.now() - justDragged < 250) return;      // the click that ends a page drag
      if (e.target.closest(".tix-tools")) return;
      if (!findBox.hidden) toggleFind(false);
      if (e.target.closest("[data-pop]")) {
        if (e.target.closest("a")) return;
        if (e.target.closest("[data-card]")) turnCard();
        else if (!e.target.closest(".tix-under")) hideTicket();
        return;
      }
      const tab = e.target.closest(".tix-tab");
      if (tab) {
        // The year you are already in: its tab turns to that year's next page, then back to its first.
        const g = open && curGroup(), nextPage = list()[at + stride()];
        if (g && g.key === tab.dataset.year && nextPage?.group === g && nextPage.type === "sleeves" && nextPage.tickets.length) return step(1);
        return openTo(tab.dataset.year);
      }
      if (e.target.closest("[data-more]")) return step(1);
      if (e.target.closest("[data-cover]")) return openTo(groups[0].key);
      const go = e.target.closest("[data-goto]");
      if (go) return openAt(list().indexOf(pages[pageOf[go.dataset.goto]]));
      const arrow = e.target.closest(".tix-arrow");
      if (arrow) return step(Number(arrow.dataset.step));
      const stub = e.target.closest(".tix-stub");
      if (stub) return showTicket(stub);
    });
    S.on(card, "keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); turnCard(); } });
    S.on(document, "keydown", (e) => {
      if (e.defaultPrevented || e.target.closest?.("input")) return;
      if (popped) {
        if (e.key === "ArrowRight") { e.preventDefault(); stepTicket(1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); stepTicket(-1); }
        return;
      }
      if (!open) return;
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    });
    S.on(closeBtn, "click", () => closeBinder());
    // swipe a pulled-out ticket sideways for the next or previous one
    let px = null;
    S.on(pop, "pointerdown", (e) => { px = e.pointerType === "mouse" ? null : e.clientX; });
    S.on(pop, "pointerup", (e) => {
      if (px == null) return;
      const dx = e.clientX - px; px = null;
      if (Math.abs(dx) > 50) { justDragged = performance.now(); stepTicket(dx < 0 ? 1 : -1); }
    });
    let rt = 0;
    S.on(window, "resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (popped) hideTicket(); layout(); }, 120); });
    S.add(() => clearTimeout(rt));

    layout();
    if (route.param && groupOf(route.param)) await openTo(route.param, false);
    else if (!route.param && from === "home" && groups.length) await openTo(groups[0].key, false);

    return {
      update(r) {
        if (r.param && groupOf(r.param)) openTo(r.param);
        else if (!r.param) closeBinder();
      },
      onEscape() {
        if (!findBox.hidden) { toggleFind(false); return true; }
        if (popped) { hideTicket(); return true; }
        if (open) { closeBinder(); return true; }
        return false;
      },
      unmount() { S.dispose(); },
    };
  },
};
