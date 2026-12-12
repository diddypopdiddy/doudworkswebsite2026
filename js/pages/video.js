import { esc, navigate, scope, fmtTime, tick, clamp, announce, reducedMotion, replaceDetailAddress } from "../util.js";
import { videos } from "../../data/videos.js";
import { unavailableEmbedIds } from "../../data/embed-availability.js";
import { SITE } from "../data.js";

/* The TV on its cart with a DVD player, plus the remote. A classic DVD menu you click through:
   boot → Main Menu → Scene Selection / Collections / Special Features → playback.
   Works from the remote, the DVD player's buttons, the keyboard (arrows, Enter, Esc, Space) or the mouse.
   Collections are chapters of one disc, so picking one never loads anything.
   The tray only moves when you press OPEN/CLOSE. */

const COLLECTIONS = [
  { id: "covers", label: "Covers" },
  { id: "woodbury", label: "School Videos" },
  { id: "memorial", label: "Memorial" },
];
export const discVideos = videos.filter((v) => COLLECTIONS.some((c) => c.id === v.collection));
// Art coordinates (tv-dvd-cart-front: 832 × 1437).
const CART = { w: 832, h: 1437, show: 990 };
const SCREEN = { x: 151, y: 101, w: 536, h: 410 };
const VFD = { x: 566, y: 822, w: 160, h: 42 };
const TRAY = { x: 120, y: 824, w: 398, h: 36 };
const TRAY_MS = 1000; // how long the tray takes to slide (matches the CSS)
const DVD_BTNS = [
  { act: "power", x: 155, label: "Power" }, { act: "eject", x: 252, label: "Open/close disc tray" }, { act: "play", x: 347, label: "Play" },
  { act: "pause", x: 433, label: "Pause" }, { act: "stop", x: 520, label: "Stop" }, { act: "prev", x: 606, label: "Previous" }, { act: "next", x: 691, label: "Next" },
];
// Remote (dvd-remote: 539 × 1852).
const RM = { w: 539, h: 1852 };
const REMOTE = [
  { act: "power", x: 140, y: 188, w: 110, h: 110, r: "50%", label: "Power" },
  { act: "menu", x: 170, y: 348, w: 160, h: 76, label: "Menu" }, { act: "title", x: 375, y: 348, w: 160, h: 76, label: "Title: scene selection" },
  { act: "up", x: 270, y: 472, w: 120, h: 90, label: "Up" }, { act: "down", x: 270, y: 728, w: 120, h: 90, label: "Down" },
  { act: "left", x: 142, y: 600, w: 90, h: 120, label: "Left" }, { act: "right", x: 398, y: 600, w: 90, h: 120, label: "Right" },
  { act: "enter", x: 270, y: 600, w: 140, h: 140, r: "50%", label: "Enter" },
  { act: "play", x: 142, y: 855, w: 110, h: 80, label: "Play" }, { act: "pause", x: 272, y: 855, w: 110, h: 80, label: "Pause" }, { act: "stop", x: 406, y: 855, w: 110, h: 80, label: "Stop" },
  { act: "prev", x: 195, y: 970, w: 120, h: 76, label: "Previous" }, { act: "next", x: 348, y: 970, w: 120, h: 76, label: "Next" },
  ...[[1, 142, 1128], [2, 275, 1128], [3, 407, 1128], [4, 142, 1242], [5, 275, 1242], [6, 407, 1242], [7, 142, 1358], [8, 275, 1358], [9, 407, 1358], [0, 275, 1478]].map(([n, x, y]) => ({ act: "num", n, x, y, w: 110, h: 94, label: `Number ${n}` })),
];
const PER_PAGE = 4;
const YOUTUBE_EMBED_ORIGIN = "https://www.youtube-nocookie.com";
const pc = (v, of) => (v / of) * 100 + "%";
const thumb = (id, q = "mqdefault") => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
const canEmbed = (v) => !unavailableEmbedIds.has(v.id);
const title = (v) => v.menuTitle || v.song || v.title;

export default {
  mount(root, { route }) {
    const S = scope();
    // `coll` narrows Scene Selection to one collection; null means the whole disc.
    let coll = COLLECTIONS.find((c) => c.id === route.param)?.id || null;
    if (route.param && !coll) replaceDetailAddress("/video");
    // Scenes that play right on the TV come first; YouTube-only ones follow (stable order otherwise).
    const lists = {};
    const listOf = (id) => (lists[id] ||= discVideos.filter((v) => v.collection === id).map((v, i) => [v, i]).sort((a, b) => (canEmbed(b[0]) - canEmbed(a[0])) || a[1] - b[1]).map(([v]) => v));
    const everything = COLLECTIONS.flatMap((c) => listOf(c.id));
    const list = () => (coll ? listOf(coll) : everything);
    const collLabel = () => COLLECTIONS.find((c) => c.id === coll)?.label || "All videos";
    const setColl = (id) => {
      if (id === coll) return;
      coll = id; page = 0;
      replaceDetailAddress(id ? `/video/${id}` : "/video");
    };
    let power = true, screen = "boot", page = 0, playing = -1, playAll = false, paused = false, sel = null;
    let tray = "in"; // in → opening → out → closing
    let lastMenu = coll ? "scenes" : "main";

    root.innerHTML = `
      <div class="backdrop is-warm"></div>
      <section class="dvd-scene" aria-label="TV and DVD player">
        <div class="dvd-tools">
          <button class="chip" data-browse aria-haspopup="dialog">
            <svg viewBox="0 0 18 18" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="m11 11 5 5"/></svg>
            Find a video
          </button>
          <button class="chip" data-act="menu" data-menu>DVD menu</button>
          <a class="chip" data-source hidden target="_blank" rel="noopener noreferrer">YouTube ↗</a>
        </div>
        <dialog class="dvd-index" aria-labelledby="video-index-title">
          <header><h2 id="video-index-title">Video list</h2>
            <button class="chip" data-dismiss>Close</button>
          </header>
          <div class="dvd-filters">
            <input type="search" aria-label="Search videos by title or artist" placeholder="Title or artist" autofocus>
            <select aria-label="Filter by collection">
              <option value="">All videos</option>
              ${COLLECTIONS.map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}
            </select>
          </div>
          <p data-count role="status"></p>
          <ul data-results></ul>
        </dialog>
        <div class="cart-frame">
          <div class="cart" data-cart style="aspect-ratio:${CART.w}/${CART.h}">
            <img class="cart-art" src="assets/objects/tv-dvd-cart-front.webp" alt="A TV on a rolling cart with a DVD player on the shelf" draggable="false">
            <div class="dvd-screen" data-screen style="left:${pc(SCREEN.x, CART.w)};top:${pc(SCREEN.y, CART.h)};width:${pc(SCREEN.w, CART.w)};height:${pc(SCREEN.h, CART.h)}">
              <div class="dvd-content" data-content></div>
              <div class="dvd-osd" data-osd></div>
              <div class="dvd-glass"></div>
            </div>
            <button class="hot tv-power" data-act="power" aria-label="TV power" style="left:${pc(415, CART.w)};top:${pc(578, CART.h)};width:${pc(72, CART.w)};height:${pc(48, CART.h)}"></button>
            <div class="vfd" data-vfd style="left:${pc(VFD.x, CART.w)};top:${pc(VFD.y, CART.h)};width:${pc(VFD.w, CART.w)};height:${pc(VFD.h, CART.h)}"></div>
            ${DVD_BTNS.map((b) => `<button class="hot dvd-btn" data-act="${b.act}" aria-label="DVD ${b.label}" style="left:${pc(b.x, CART.w)};top:${pc(898, CART.h)};width:${pc(84, CART.w)};height:${pc(40, CART.h)}"></button>`).join("")}
            <!-- The disc tray: a deck that slides out of the slot toward you, with the disc on it. Click it to push it back in. -->
            <div class="tray" data-tray aria-hidden="true" style="left:${pc(TRAY.x, CART.w)};top:${pc(TRAY.y, CART.h)};width:${pc(TRAY.w, CART.w)};height:${pc(TRAY.h, CART.h)}">
              <div class="tray-hole"></div>
              <div class="tray-shade"></div>
              <div class="tray-clip"><div class="tray-deck"><div class="tray-well"></div><div class="tray-disc"><b>Vince Doud</b><span>basement videos</span></div></div></div>
              <div class="tray-face"></div>
            </div>
          </div>
        </div>
        <div class="remote-wrap">
          <div class="remote" data-remote style="aspect-ratio:${RM.w}/${RM.h}">
            <img src="assets/objects/dvd-remote.webp" alt="DVD remote control" draggable="false">
            ${REMOTE.map((b) => `<button class="hot rm-btn" data-act="${b.act}" ${b.n !== undefined ? `data-n="${b.n}"` : ""} aria-label="Remote: ${b.label}" style="left:${pc(b.x, RM.w)};top:${pc(b.y, RM.h)};width:${pc(b.w, RM.w)};height:${pc(b.h, RM.h)};border-radius:${b.r || "14px"}"></button>`).join("")}
          </div>
          <p class="remote-hint">Use the remote, the player, or your keyboard: <span class="kbd">←</span><span class="kbd">↑</span><span class="kbd">↓</span><span class="kbd">→</span> <span class="kbd">Enter</span> <span class="kbd">Esc</span></p>
        </div>
      </section>`;

    const $ = (s) => root.querySelector(s);
    const content = $("[data-content]"), osd = $("[data-osd]"), vfd = $("[data-vfd]"), trayEl = $("[data-tray]"), cart = $("[data-cart]"), sceneEl = $(".dvd-scene");
    const picker = $(".dvd-index"), search = $("input[type=search]"), collection = $(".dvd-index select");
    const results = $("[data-results]"), source = $("[data-source]"), browse = $("[data-browse]");
    // While a video plays the camera leans in, so the TV fills the window.
    const setScreen = (name) => {
      screen = name;
      content.dataset.screen = name;
      sceneEl.classList.toggle("is-watching", name === "play");
      source.hidden = name !== "play";
      $("[data-menu]").hidden = ["main", "tray", "off"].includes(name);
    };

    /* ---------- little helpers ---------- */
    let osdTimer = 0;
    const flash = (t) => { osd.textContent = t; osd.classList.add("is-on"); clearTimeout(osdTimer); osdTimer = setTimeout(() => osd.classList.remove("is-on"), 1500); };
    const setVFD = (t) => { vfd.textContent = power ? t : ""; };
    const timers = [];
    const later = (fn, ms) => { const id = setTimeout(fn, reducedMotion() ? Math.min(ms, 60) : ms); timers.push(id); return id; };
    const clearLater = () => { while (timers.length) clearTimeout(timers.pop()); };

    /* Use the disc's own ordering. Filtering never changes the player's current chapter. */
    function filterVideos() {
      const terms = search.value.trim().toLowerCase().split(/\s+/);
      const rows = [];
      everything.forEach((v, i) => {
        if (collection.value && v.collection !== collection.value) return;
        const category = COLLECTIONS.find((c) => c.id === v.collection).label;
        const words = [title(v), v.title, v.artist, category, v.performance].join(" ").toLowerCase();
        if (!terms.every(t => words.includes(t))) return;
        const label = [v.artist, category, fmtTime(v.duration)].filter(Boolean).join(" · ");
        const row = `<span><strong>${esc(title(v))}</strong><small>${esc(label)}</small></span>`;
        rows.push(canEmbed(v)
          ? `<li><button data-play="${i}">${row}<b>▶ Play</b></button></li>`
          : `<li><a href="${esc(v.sourceUrl)}" target="_blank" rel="noopener noreferrer">${row}<b>YouTube ↗</b></a></li>`);
      });
      $("[data-count]").textContent = rows.length ? `${rows.length} video${rows.length === 1 ? "" : "s"}` : "No matches. Try a different title or collection.";
      results.innerHTML = rows.join("");
      results.scrollTop = 0;
    }
    function loadDisc() {
      clearLater();
      power = true; tray = "in";
      cart.classList.remove("is-off");
      trayEl.classList.remove("is-open");
    }
    collection.value = coll || "";
    S.on(browse, "click", () => {
      filterVideos();
      if (matchMedia("(pointer: coarse)").matches) search.removeAttribute("autofocus");
      picker.showModal();
    });
    S.on(search, "input", filterVideos);
    S.on(collection, "change", filterVideos);
    S.on($("[data-dismiss]"), "click", () => picker.close());
    S.on(picker, "click", (e) => {
      if (e.target !== picker) return;
      const rect = picker.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) picker.close();
    });
    S.on(picker, "keydown", (e) => {
      e.stopPropagation();
      if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target === search && e.key === "Enter") {
        e.preventDefault();
        results.querySelector("button, a")?.click();
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      if (e.target !== search && !results.contains(e.target)) return;
      e.preventDefault();
      const row = e.target.closest("li");
      const next = e.key === "ArrowDown" ? (row ? row.nextElementSibling : results.firstElementChild) : row?.previousElementSibling;
      if (next) next.firstElementChild.focus();
      else if (e.key === "ArrowUp") search.focus();
    });
    S.on(source, "click", () => { if (!paused) press("pause"); });
    S.on(results, "click", (e) => {
      const button = e.target.closest("[data-play]");
      if (!button) {
        if (e.target.closest("a") && screen === "play" && !paused) press("pause");
        return;
      }
      const video = everything[+button.dataset.play];
      picker.close();
      loadDisc();
      setColl(collection.value || null);
      lastMenu = "scenes"; playAll = false;
      play(list().indexOf(video));
      root.scrollTop = 0;
      browse.focus({ preventScroll: true });
    });

    /* ---------- screens ---------- */
    function render(name, opts = {}) {
      const hadFocus = content.contains(document.activeElement);
      setScreen(name);
      if (name !== "play") stopVideo();
      if (name === "off") { content.innerHTML = ""; setVFD(""); return; }
      if (name === "boot") return boot();
      if (name === "main") { lastMenu = "main"; content.innerHTML = mainHTML(); setVFD("MENU"); }
      if (name === "scenes") { lastMenu = "scenes"; content.innerHTML = scenesHTML(); setVFD(`CH ${String(page * PER_PAGE + 1).padStart(2, "0")}`); }
      if (name === "colls") { lastMenu = "colls"; content.innerHTML = collsHTML(); setVFD("MENU"); }
      if (name === "extras") { lastMenu = "extras"; content.innerHTML = extrasHTML(); setVFD("EXTRA"); }
      const items = [...content.querySelectorAll("[data-item]")];
      const want = opts.focus ? content.querySelector(`[data-item="${opts.focus}"]`) : items[0];
      focusItem(want || items[0]);
      if (hadFocus) (want || items[0])?.focus({ preventScroll: true });
    }
    function boot() {
      clearLater();
      setVFD("LOAD");
      content.innerHTML = `<div class="dvd-warning"><h3>WARNING</h3><p>This basement contains original performances, homemade music videos and a few drum covers played way too loud.</p><p>Unauthorized fun is strongly encouraged.</p><small>Press ENTER to skip</small></div>`;
      later(() => {
        if (screen !== "boot") return;
        content.innerHTML = `
          <div class="dvd-logo">
            <div class="ident">
              <div class="ident-disc" aria-hidden="true"><i></i></div>
              <div class="ident-word"><b>VINCE DOUD</b><span>BASEMENT HOME VIDEO</span></div>
            </div>
          </div>`;
        later(() => screen === "boot" && render(coll ? "scenes" : "main"), 2300);
      }, 2300);
    }

    const bgMosaic = () => {
      const ids = discVideos.slice(0, 24).map((v) => v.id);
      return `<div class="menu-bg" aria-hidden="true"><div class="menu-bg-grid">${[...ids, ...ids].map((id) => `<img src="${thumb(id)}" alt="">`).join("")}</div></div>`;
    };
    const mainHTML = () => `
      ${bgMosaic()}
      <div class="menu-main">
        <div class="menu-title"><span class="menu-kicker">THE BASEMENT SESSIONS</span><h3>VINCE<br>DOUD</h3><span class="menu-disc">${discVideos.length} VIDEOS · ${COLLECTIONS.length} COLLECTIONS</span></div>
        <ul class="menu-list">
          ${[["playall", "Play All"], ["scenes", "Scene Selection"], ["colls", "Collections"], ["extras", "Special Features"]].map(([id, label]) => `<li><button data-item="${id}"><i class="menu-pick" aria-hidden="true"></i>${label}</button></li>`).join("")}
        </ul>
      </div>`;
    const pages = () => Math.max(1, Math.ceil(list().length / PER_PAGE));
    const scenesHTML = () => {
      const L = list(); page = clamp(page, 0, pages() - 1);
      const slice = L.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);
      return `
        <div class="menu-scenes">
          <header><h3>${coll ? esc(collLabel()) : "Scene Selection"}</h3><span>${coll ? "" : "All videos · "}${page + 1} / ${pages()}</span></header>
          <div class="scene-grid${L.length === 1 ? " is-single" : ""}">
            ${slice.map((v, k) => { const i = page * PER_PAGE + k; return `
              <button class="scene" data-item="scene-${i}" data-i="${i}">
                <span class="scene-img"><img src="${thumb(v.id)}" alt=""><b>${k + 1}</b>${canEmbed(v) ? "" : `<em>YouTube ↗</em>`}</span>
                <span class="scene-title">${esc(title(v))}</span>
              </button>`; }).join("")}
          </div>
          <footer>
            <button data-item="prevpage" ${page === 0 ? "data-dim" : ""}>◀ Prev</button>
            <button data-item="${coll ? "colls" : "main"}">${coll ? "Collections" : "Main Menu"}</button>
            <button data-item="nextpage" ${page >= pages() - 1 ? "data-dim" : ""}>Next ▶</button>
          </footer>
        </div>`;
    };
    // Collections are picture cards (a frame from the first video in each), not discs.
    const collsHTML = () => `
      <div class="menu-discs">
        <header><h3>Collections</h3><span>${discVideos.length} videos on this disc</span></header>
        <div class="scene-grid coll-grid">
          ${COLLECTIONS.map((c) => {
            const L = listOf(c.id), count = L.length;
            return `<button class="scene coll" data-item="coll-${c.id}">
              <span class="scene-img">${L[0] ? `<img src="${thumb(L[0].id)}" alt="">` : ""}<span class="coll-name"><b>${esc(c.label)}</b><small>${count} ${count === 1 ? "video" : "videos"}</small></span></span>
            </button>`;
          }).join("")}
        </div>
        <footer><button data-item="main">Main Menu</button></footer>
      </div>`;
    const extrasHTML = () => `
      <div class="menu-extras">
        <header><h3>Special Features</h3></header>
        <ul class="menu-list is-small">
          <li><button data-item="x-collab"><i class="menu-pick" aria-hidden="true"></i>Let’s make something together</button></li>
          <li><button data-item="x-channel"><i class="menu-pick"></i>The full channel on YouTube ↗</button></li>
          <li><button data-item="x-bandcamp"><i class="menu-pick"></i>Original music on Bandcamp ↗</button></li>
          <li><button data-item="x-credits"><i class="menu-pick"></i>Credits</button></li>
          <li><button data-item="main"><i class="menu-pick"></i>Main Menu</button></li>
        </ul>
        <p class="menu-note">${discVideos.length} recordings in ${COLLECTIONS.length} collections, all on this disc.</p>
      </div>`;

    /* ---------- focus + spatial navigation ---------- */
    function focusItem(el) {
      if (!el) return;
      content.querySelectorAll("[data-item].is-hi").forEach((x) => x.classList.remove("is-hi"));
      el.classList.add("is-hi"); sel = el.dataset.item;
    }
    function move(dir) {
      const items = [...content.querySelectorAll("[data-item]")];
      const cur = content.querySelector("[data-item].is-hi"); if (!cur) return focusItem(items[0]);
      const r0 = cur.getBoundingClientRect(), c0 = { x: r0.left + r0.width / 2, y: r0.top + r0.height / 2 };
      let best = null, bestScore = Infinity;
      for (const el of items) {
        if (el === cur) continue;
        const r = el.getBoundingClientRect(), c = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        const dx = c.x - c0.x, dy = c.y - c0.y;
        const along = dir === "left" ? -dx : dir === "right" ? dx : dir === "up" ? -dy : dy;
        const across = dir === "left" || dir === "right" ? Math.abs(dy) : Math.abs(dx);
        if (along <= 4) continue;
        const score = along + across * 2.2;
        if (score < bestScore) { bestScore = score; best = el; }
      }
      if (best) {
        focusItem(best);
        if (content.contains(document.activeElement)) best.focus({ preventScroll: true });
        tick(0.03);
      }
      else if (screen === "scenes" && (dir === "right" || dir === "left")) turnPage(dir === "right" ? 1 : -1);
    }
    function turnPage(d) {
      const np = clamp(page + d, 0, pages() - 1); if (np === page) return;
      page = np; render("scenes", { focus: d > 0 ? `scene-${page * PER_PAGE}` : `scene-${page * PER_PAGE + PER_PAGE - 1}` });
    }
    function activate(id = sel) {
      if (!id) return;
      tick(0.05);
      if (id === "playall") { setColl(null); playAll = true; play(0); }
      else if (id === "scenes") { setColl(null); page = 0; render("scenes"); }
      else if (id === "colls") { const was = coll; setColl(null); render("colls", { focus: was ? `coll-${was}` : undefined }); }
      else if (id === "extras") render("extras");
      else if (id === "main") { const was = coll ? "colls" : lastMenu; setColl(null); render("main", { focus: ["scenes", "colls", "extras"].includes(was) ? was : "playall" }); }
      else if (id === "prevpage") turnPage(-1);
      else if (id === "nextpage") turnPage(1);
      else if (id.startsWith("scene-")) { playAll = false; play(+id.slice(6)); }
      else if (id.startsWith("coll-")) { setColl(id.slice(5)); page = 0; render("scenes"); }
      else if (id === "x-collab") navigate("/contact/?topic=video");
      else if (id === "x-channel") open(SITE.youtube, "_blank", "noopener");
      else if (id === "x-bandcamp") open(SITE.bandcamp, "_blank", "noopener");
      else if (id === "x-credits") credits();
    }
    function credits() {
      setScreen("credits");
      content.innerHTML = `<div class="menu-credits"><div class="credits-roll"><p>DIRECTED BY</p><h4>Vince Doud</h4><p>DRUMS · GUITAR · KEYS</p><h4>Vince Doud</h4><p>CAMERA (MOSTLY ON A TRIPOD)</p><h4>Vince Doud</h4><p>FILMED IN</p><h4>The Basement</h4><p>SPECIAL THANKS</p><h4>Everyone who watched</h4><p class="credits-end">Press MENU</p></div></div>`;
      setVFD("END");
    }

    /* ---------- the disc tray (OPEN/CLOSE) ---------- */
    // Like a real player: the tray slides out with the disc on it and the TV goes to a blue screen.
    // Press OPEN/CLOSE again (or push the tray, or press PLAY) and it slides back in and the disc starts over.
    const blue = (word, note = "") => { content.innerHTML = `<div class="dvd-blue"><p class="dvd-blue-osd">${word}</p>${note ? `<p class="dvd-blue-note">${note}</p>` : ""}</div>`; };
    function openTray() {
      clearLater(); stopVideo();
      tray = "opening"; setScreen("tray"); playing = -1; sel = null;
      trayEl.classList.add("is-open");
      setVFD("OPEN"); blue("▲ EJECTING"); announce("Disc tray opening");
      later(() => { tray = "out"; blue("▲ OPEN", "NO DISC<small>Press OPEN/CLOSE to put it back in</small>"); }, TRAY_MS);
    }
    function closeTray() {
      clearLater();
      tray = "closing";
      trayEl.classList.remove("is-open");
      setVFD("CLOSE"); blue("▼ CLOSE"); announce("Disc tray closing");
      later(() => { setVFD("LOAD"); blue("LOADING", "<small>Reading disc…</small>"); }, TRAY_MS);
      later(() => { tray = "in"; setColl(null); render("boot"); }, TRAY_MS + 1100);
    }
    const toggleTray = () => (tray === "in" ? openTray() : tray === "out" ? closeTray() : null);
    S.on(trayEl, "click", () => power && tray === "out" && closeTray());

    /* ---------- playback ---------- */
    let ytReady = false;
    function showYouTubeFallback(v) {
      ytReady = false;
      content.innerHTML = `
        <div class="dvd-blocked" style="background-image:url('${thumb(v.id, "hqdefault")}')">
          <div><p class="dvd-blocked-k">This scene only plays on YouTube</p><p class="dvd-blocked-t">${esc(title(v))}</p>
          <a class="btn" href="${esc(v.sourceUrl)}" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
          <p class="dvd-blocked-h">◀◀ / ▶▶ for the previous or next scene · MENU to go back</p></div>
        </div>`;
      setVFD("LINK");
      announce(`Watch ${title(v)} on YouTube`);
    }
    function play(i) {
      const L = list(); if (!L.length) return;
      playing = clamp(i, 0, L.length - 1); paused = false;
      const v = L[playing];
      source.href = v.sourceUrl;
      source.setAttribute("aria-label", `Watch ${title(v)} on YouTube in a new tab`);
      setScreen("play");
      page = Math.floor(playing / PER_PAGE);
      setVFD(`PLAY ${String(playing + 1).padStart(2, "0")}`);
      if (!canEmbed(v)) return showYouTubeFallback(v);
      const src = `${YOUTUBE_EMBED_ORIGIN}/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
      // The CRT layer sits over the video (and lets clicks through) so it reads like it's on that old TV.
      content.innerHTML = `<div class="crt" aria-hidden="true"><i class="crt-mask"></i><i class="crt-lines"></i><i class="crt-roll"></i></div><iframe data-yt src="${src}" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
      const f = content.querySelector("[data-yt]");
      ytReady = false;
      f.addEventListener("load", () => {
        if (content.querySelector("[data-yt]") !== f) return;
        f.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), YOUTUBE_EMBED_ORIGIN);
        yt("addEventListener", ["onError"]);
        ytReady = true;
      });
      flash("▶ PLAY");
      announce(`Playing ${title(v)}`);
    }
    function stopVideo() { const f = content.querySelector("[data-yt]"); if (f) f.src = "about:blank"; playing = screen === "play" ? playing : -1; }
    const yt = (func, args = []) => content.querySelector("[data-yt]")?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), YOUTUBE_EMBED_ORIGIN);
    S.on(window, "message", (e) => {
      const f = content.querySelector("[data-yt]");
      if (screen !== "play" || !f || e.origin !== YOUTUBE_EMBED_ORIGIN || e.source !== f.contentWindow) return;
      let d; try { d = JSON.parse(e.data); } catch { return; }
      if (d?.event === "onError") return showYouTubeFallback(list()[playing]);
      const info = d?.info || {};
      if (typeof info.currentTime === "number") setVFD(`${String(playing + 1).padStart(2, "0")} ${fmtTime(info.currentTime)}`);
      if (info.playerState === 1 || info.playerState === 2) paused = info.playerState === 2;
      if (info.playerState === 0) { // ended
        if (playAll && playing < list().length - 1) play(playing + 1); else render(lastMenu === "scenes" ? "scenes" : "main", { focus: `scene-${playing}` });
      }
    });

    /* ---------- the buttons ---------- */
    function press(act, n) {
      if (act === "power") return togglePower();
      if (!power) return;
      if (act === "eject") return toggleTray();
      if (tray !== "in") { if (tray === "out" && (act === "play" || act === "enter")) closeTray(); return; } // nothing to navigate with the disc out
      if (screen === "boot" && (act === "enter" || act === "menu" || act === "play")) { clearLater(); return render(coll ? "scenes" : "main"); }
      switch (act) {
        case "up": case "down": case "left": case "right":
          if (screen === "play") { if (act === "right") press("next"); else if (act === "left") press("prev"); return; }
          return move(act);
        case "enter": if (screen === "play") return press("pause"); return activate();
        case "menu": { if (screen === "main") return; const was = screen; setColl(null); return render("main", { focus: was === "play" ? "scenes" : undefined }); }
        case "title": page = playing >= 0 ? Math.floor(playing / PER_PAGE) : 0; return render("scenes", { focus: playing >= 0 ? `scene-${playing}` : undefined });
        case "play":
          if (screen === "play") { if (paused) { paused = false; yt("playVideo"); flash("▶ PLAY"); } return; }
          if (sel?.startsWith("scene-")) return activate();
          playAll = true; return play(0);
        case "pause": if (screen === "play" && ytReady) { paused = !paused; yt(paused ? "pauseVideo" : "playVideo"); flash(paused ? "❚❚ PAUSE" : "▶ PLAY"); } return;
        case "stop": if (screen === "play") { flash("■ STOP"); render(lastMenu === "scenes" ? "scenes" : "main", { focus: playing >= 0 ? `scene-${playing}` : undefined }); } return;
        case "next": if (screen === "play") { play(Math.min(playing + 1, list().length - 1)); flash("▶▶|"); } else if (screen === "scenes") turnPage(1); return;
        case "prev": if (screen === "play") { play(Math.max(playing - 1, 0)); flash("|◀◀"); } else if (screen === "scenes") turnPage(-1); return;
        case "num":
          if (screen === "scenes") { const el = content.querySelectorAll(".scene")[(n || 10) - 1]; if (el) { focusItem(el); activate(); } }
          return;
      }
    }
    function togglePower() {
      power = !power;
      cart.classList.toggle("is-off", !power);
      clearLater();
      if (tray !== "in") { tray = "in"; trayEl.classList.remove("is-open"); } // the tray pulls itself in, like the real thing
      if (!power) { render("off"); flash(""); } else render("boot");
    }

    root.querySelectorAll("[data-act]").forEach((b) => S.on(b, "click", () => {
      b.classList.remove("is-press"); void b.offsetWidth; b.classList.add("is-press");
      press(b.dataset.act, b.dataset.n !== undefined ? +b.dataset.n : undefined);
    }));
    S.on(content, "focusin", (e) => focusItem(e.target.closest("[data-item]")));
    S.on(content, "pointerover", (e) => { const it = e.target.closest("[data-item]"); if (it && !it.classList.contains("is-hi")) focusItem(it); });
    S.on(content, "click", (e) => { const it = e.target.closest("[data-item]"); if (it) { focusItem(it); activate(it.dataset.item); } });
    S.on(window, "keydown", (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      if (e.target.closest?.("input,textarea,select,[contenteditable]")) return;
      const map = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "enter", " ": "pause", m: "menu", t: "title", o: "eject" };
      const act = map[e.key]; if (!act) { if (/^[0-9]$/.test(e.key)) press("num", +e.key); return; }
      if (e.target.closest?.("a,button") && (e.key === "Enter" || e.key === " ")) return;
      e.preventDefault(); press(act);
    });

    render("boot");
    S.add(() => { clearLater(); clearTimeout(osdTimer); stopVideo(); content.innerHTML = ""; });

    return {
      update(next) {
        loadDisc();
        const id = COLLECTIONS.find(c => c.id === next.param)?.id || null;
        setColl(id);
        page = 0;
        collection.value = id || "";
        search.value = "";
        render(id ? "scenes" : "main");
        root.scrollTop = 0;
      },
      // Esc backs out of playback and sub-menus before leaving the room.
      onEscape() {
        if (document.querySelector("dialog[open]")) return true;
        if (!power) return false;
        if (screen === "play") { press("stop"); return true; }
        if (screen === "tray") return false;
        if (screen === "scenes" && coll) { activate("colls"); return true; }
        if (screen !== "main" && screen !== "boot" && screen !== "off") { activate("main"); return true; }
        return false;
      },
      unmount() { S.dispose(); },
    };
  },
};
