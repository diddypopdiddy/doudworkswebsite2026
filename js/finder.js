import { APPS, BOOKS, FEATURES } from "./data.js";
import { easternNow, esc } from "./util.js";

// The bookshelf and laptop share five projects. Keep one result per destination.
// Custom builds always open their public portfolio entry, never a staff sign-in.
const extra = [
  ["moving-image", "Shot sizes", "/textbook/topics/shot-sizes/", "Compare two shots of the same moment."],
  ["moving-image", "Camera simulators", "/textbook/cameras/", "Choose a camera, record a take and play it back."],
  ["moving-image", "Production Studio", "/textbook/production-studio/", "Try different lights, microphones and camera positions."],
  ["ai-educator-playbook", "Teaching resources", "/resources/", "Slide decks and sample activities for your classroom."],
];
const blurbs = {
  "batter-studios": "Chop Deck · Stem Deck · Band Practice · Voice Takes",
  "steady-spell": "Match sounds to letters and spell words from memory.",
  "moving-image": "Camera work, sound and editing in 12 parts.",
  "ai-road-test": "Drive through town and practice using AI responsibly.",
  "wavetv-studio": "Pitch a segment and plan a student broadcast.",
  "ai-production-framework": "From the AI Permit to the AI Production License.",
  "ai-educator-playbook": "Lessons, printable plans and quizzes for teachers.",
  "ai-workbook": "Practice AI literacy with the Quiz Board.",
  "write-with-ai": "Write with a chatbot and compare your contributions.",
  rethink: "Invent something in 60 seconds and pitch it to friends.",
  "seat-wizard": "Make groups, assign crew roles and plan seating.",
  sk8maps: "Watch a tour of my private classroom planner.",
  "dry-eye-clinical-support": "See a prototype for an eye care team.",
  "jmcd-hair-extension-preview": "See how a stylist can preview hair extensions.",
  "bigcut-studio": "Trim and arrange video clips with large buttons.",
};
const aliases = {
  "batter-studios": "rack audio music transposer transpose transcriber transcription chords guitar bass drums piano loop looper stems tempo mpc mcp beats beat maker drum machine pads sampler music production step sequencer dj mixer mixing controller pitch shift bpm hum humming beatbox voice to midi",
  "steady-spell": "phonics spelling literacy reading sounds letters words vocabulary early learning",
  "moving-image": "film filmmaking framing audio lighting editing composition close up",
  "ai-road-test": "driving permit game verification",
  "wavetv-studio": "wave tv broadcasting episode tracker",
  "ai-educator-playbook": "ai literacy teacher guide",
  "seat-wizard": "grouping groups seating chart",
  "sk8maps": "planning planner schedule calendar custom tools",
  "dry-eye-clinical-support": "clinic healthcare optometry voice",
  "jmcd-hair-extension-preview": "client salon stylist",
  "bigcut-studio": "big cut nle nonlinear non-linear video editing accessible accessibility adaptive motor skills no drag custom tools",
};
const topics = {
  "Shot sizes": "framing composition close up wide camera shots",
  "Camera simulators": "exposure aperture focus framing lens record",
  "Production Studio": "lighting microphone camera setup sound 3d",
  "Teaching resources": "teacher slides samples printables",
};
const normalize = s => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const custom = APPS.filter(a => !a.detailOnly && (a.story || a.direct)).map(a => ({
  ...a, href: a.direct ? a.href : "/ai/" + a.id, image: "assets/media/" + a.icon, group: "builds",
}));
const book = b => ({ ...b, image: "assets/covers/" + b.id + "-shelf.webp", group: "teaching" });
const catalog = [
  ...BOOKS.map(book),
  ...extra.map(([id, title, href, description]) => book({id, title, href, description})),
  ...custom,
].map(item => {
  const description = item.description || blurbs[item.id] || item.kind;
  const keywords = [item.title, item.name, item.kind, description, item.summary, item.spine, topics[item.title] || aliases[item.id]].filter(Boolean);
  return { ...item, description, terms: normalize(keywords.join(" ")) };
});

export function projectResults(query = "", group = "all") {
  const q = normalize(query);
  const words = q.split(" ");
  const score = item => (q && normalize(item.title) === q ? 4 : q && normalize(item.title).includes(q) ? 2 : 0) + (group === "ai" && item.group === "builds" ? 1 : 0);
  return catalog.filter(item => (group === "all" || group === "ai" || item.group === group)
    && words.every(w => w === "ai" ? item.terms.split(" ").includes(w) : item.terms.includes(w) || item.terms.replaceAll(" ", "").includes(w)))
    .sort((a, b) => score(b) - score(a));
}

const closeButton = '<button type="button" class="desk-close" aria-label="Close" data-dismiss>×</button>';
function sheet(name, html) {
  const previous = document.querySelector("dialog.studio-sheet[open]");
  previous?.close();
  const dialog = document.createElement("dialog");
  dialog.className = "studio-sheet " + name;
  dialog.setAttribute("aria-labelledby", name + "-title");
  dialog.innerHTML = html;
  const close = () => dialog.close();
  dialog.addEventListener("click", event => {
    if (event.target.closest("[data-dismiss], a[href]") && !event.metaKey && !event.ctrlKey && !event.shiftKey) close();
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
  });
  dialog.addEventListener("keydown", e => e.stopPropagation());
  // A native modal returns focus to its opener. Never leave it over a new route.
  const cleanup = new AbortController();
  for (const name of ["popstate", "routechange", "pagehide"]) {
    window.addEventListener(name, close, { signal: cleanup.signal });
  }
  dialog.addEventListener("close", () => { cleanup.abort(); dialog.remove(); }, {once:true});
  document.body.append(dialog);
  return dialog;
}

export function openFinder(initial = "all") {
  let group = initial;
  const dialog = sheet("project-index", `
    <div class="index-head">
      <h2 id="project-index-title">Find a project</h2>${closeButton}
      <label class="index-search">
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
        <input type="search" aria-label="Search by project or topic" autocomplete="off" placeholder="Search by name or topic" autofocus>
      </label>
      <div class="index-filter" role="group" aria-label="Filter projects">
        <button data-group="all">All</button><button data-group="teaching">For educators</button><button data-group="builds">Custom builds</button>
      </div>
    </div>
    <span class="sr-only" role="status"></span>
    <div class="index-body"><ul></ul><div class="index-empty" hidden>No projects found. <button type="button">Show all projects</button></div></div>
    ${location.pathname.startsWith("/work-with-me") ? "" : '<footer><a href="/work-with-me">Work with me <span aria-hidden="true">→</span></a></footer>'}`);
  const input = dialog.querySelector("input");
  const results = dialog.querySelector("ul");
  const filters = dialog.querySelectorAll("[data-group]");
  const update = () => {
    filters.forEach(button => button.setAttribute("aria-pressed", button.dataset.group === (group === "ai" ? "all" : group)));
    const items = projectResults(input.value, group);
    results.innerHTML = items.map(item => `
      <li><a href="${esc(item.href)}">
        <img src="${esc(item.image)}" alt="" loading="lazy" width="38" height="50">
        <span><strong>${esc(item.title)}</strong><small>${esc(item.description)}</small></span>
        <span class="index-go" aria-hidden="true">→</span>
      </a></li>`).join("");
    results.parentElement.scrollTop = 0;
    dialog.querySelector(".index-empty").hidden = !!items.length;
    dialog.querySelector("[role=status]").textContent = items.length + (items.length === 1 ? " result" : " results");
  };
  filters.forEach(button => button.addEventListener("click", () => { group = button.dataset.group; update(); }));
  dialog.querySelector(".index-empty button").addEventListener("click", () => {
    input.value = ""; group = "all"; update(); input.focus();
  });
  input.addEventListener("input", update);
  dialog.addEventListener("keydown", e => {
    if (e.isComposing || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.target === input && e.key === "Enter") { e.preventDefault(); results.querySelector("a")?.click(); return; }
    if (!["ArrowDown", "ArrowUp"].includes(e.key) || !(e.target === input || results.contains(e.target))) return;
    e.preventDefault();
    const row = e.target.closest("li");
    const next = e.key === "ArrowDown" ? (row ? row.nextElementSibling : results.firstElementChild) : row?.previousElementSibling;
    if (next) next.querySelector("a").focus();
    else if (e.key === "ArrowUp") input.focus();
  });
  update();
  // Keep results visible until a phone user elects to type.
  if (matchMedia("(pointer: coarse)").matches) input.removeAttribute("autofocus");
  dialog.showModal();
  return dialog;
}

export function openBoard() {
  const date = easternNow();
  const dialog = sheet("whats-new", `
    <div class="board-inside">
      <header><div><p>${esc(date.weekday)}, ${esc(date.monthDay)}</p><h2 id="whats-new-title">What’s new</h2></div>${closeButton}</header>
      <ol>${FEATURES.map((item,i) => `
        <li><a href="${esc(item.href)}">
          <span class="board-number" aria-hidden="true">${i + 1}</span>
          <span><strong>${esc(item.title)}</strong><small>${esc(item.note)}</small></span>
          <svg viewBox="0 0 50 25" width="42" height="25" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18 Q21 9 45 10 M33 3 L46 10 L35 21"/></svg>
        </a></li>`).join("")}
      </ol>
      <footer><button type="button" data-all>All projects</button><a href="/work-with-me">Work with me</a></footer>
    </div>`);
  dialog.querySelector("[data-all]").addEventListener("click", () => openFinder());
  dialog.showModal();
}
