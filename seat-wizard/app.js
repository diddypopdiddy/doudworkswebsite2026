'use strict';

/* ============================================================
   Grouper MVP — classroom groups + seating charts
   Seat Wizard public edition. Data stays in this browser.
   ============================================================ */

const DW = 92, DH = 50;          // desk size (px), matches CSS vars
const GRID = 10;                 // snap grid for desk moves
const FRONT_H = 44;              // reserved band for "Front of room"
const MIN_W = 960, MIN_H = 600;  // minimum canvas size

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hue = id => { let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
const snap = v => Math.round(v / GRID) * GRID;

/* ---------------- Icons ----------------
   Simple line icons drawn inline (no emoji, no downloads). icon('shuffle') → <svg>. */
const ICON_PATHS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  seat: '<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M5 18v2"/><path d="M19 18v2"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c7 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.39-1.61"/><path d="M2 2l20 20"/>',
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
  redo: '<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  present: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
  shuffle: '<path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  userX: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5"/><path d="m22 8-5 5"/>',
  layers: '<path d="m12 2-10 5 10 5 10-5-10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  spread: '<path d="m18 8 4 4-4 4"/><path d="m6 8-4 4 4 4"/><path d="M2 12h20"/>',
  together: '<path d="M2 12h6"/><path d="M22 12h-6"/><path d="m19 9-3 3 3 3"/><path d="m5 15 3-3-3-3"/><path d="M12 4v16"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  copy: '<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>',
  userMinus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 11h-6"/>',
  userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/>',
  eraser: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
  toggle: '<rect x="2" y="6" width="20" height="12" rx="6"/><circle cx="8" cy="12" r="2"/>',
};
const icon = (name, cls = '') =>
  `<svg class="ico${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name]}</svg>`;
// Fill the static icons in index.html (<i data-icon="name">).
document.querySelectorAll('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });

/* ---------------- State & persistence ---------------- */

function newClass(name) {
  return {
    id: uid(), name, students: [], groups: [], groupConfig: { mode: 'count', n: 4 }, desks: [],
    crews: [],       // permanent groups: [{ id, name, studentIds }] — never shuffled, moved by hand
    roleRule: { enabled: false, dir: 'out' },   // roles spread out (one of each per group) or together
    labels: [],      // [{ id, name, hue, enabled, dir: 'out'|'in' }] — private tags like "On camera"; each is also a rule
    rules: [],       // see RULE_TYPES in rules.js
    prevGroups: [],  // last shuffle's groups, for the "Mix it up" rule
    prevSeatPairs: [], // who sat next to whom before the last seat shuffle
  };
}
const LABEL_HUES = [200, 30, 140, 280, 350, 90, 250, 0, 170, 310];

/* Roles are a student's job on the crew. They're public (students see them), one per student,
   and shared by every class. */
  function suggestedThird(choices,roleIds) {
    if(roleIds.length!==3||!choices[0]||!choices[1]||choices[2])return null;
    const remaining=roleIds.filter(id=>!choices.includes(id));
    return remaining.length===1?remaining[0]:null;
  }
  function editChoice(choices,index,value,roleIds) {
    if(![0,1,2].includes(index)||(value!==null&&!roleIds.includes(value)))return choices.slice();
    const next=[choices[0]??null,choices[1]??null,choices[2]??null];
    if((index>0&&!next[0])||(index===2&&!next[1]))return choices.slice();
    const other=value===null?-1:next.indexOf(value);
    if(index===2&&other>=0&&other!==index)return choices.slice();
    if(other>=0&&other!==index)next[other]=next[index];
    next[index]=value;
    if(!next[0])next[1]=null;
    if(!next[1])next[2]=null;
    // Selecting a first or second role completes a three-role ranking. Old
    // pairs loaded from disk are only suggested until this deliberate edit.
    if(index!==2&&next[index])next[2]??=suggestedThird(next,roleIds);
    return next;
  }

const DEFAULT_ROLES = [
  { id: 'director', name: 'Director', short: 'DIR', hue: 250 },
  { id: 'camera', name: 'Camera operator', short: 'CAM', hue: 28 },
  { id: 'onscreen', name: 'On screen', short: 'ON', hue: 330 },
];
const ROLE_HUES = [250, 28, 330, 160, 200, 290, 60];
// Older labels with these names become roles.
const ROLE_ALIASES = { director: 'director', 'camera operator': 'camera', camera: 'camera', 'camera op': 'camera',
  'on camera': 'onscreen', 'on screen': 'onscreen', 'on-screen': 'onscreen', actor: 'onscreen', actors: 'onscreen', talent: 'onscreen' };
const VIEW_NAMES = { crews: 'Crews', groups: 'Random groups', seats: 'Seating chart' };

const STORE_KEY = 'vincedoud.seat-wizard.v1';
const blank = newClass('Period 1');
let state = {classes: [blank], currentClassId: blank.id, templates: [], view: 'crews',
  showRules: false, folds: {}, roles: DEFAULT_ROLES.map(role => ({...role}))};
let undoStack = [], redoStack = [], selected = new Set(), deskClipboard = [];
let rulesOpen = false, pickRule = null;
function storageUnavailable() {
  $('#storage-status').textContent = 'Browser storage unavailable. Changes may not survive a reload.';
}
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.version !== 1 || !Array.isArray(saved.state?.classes) || !saved.state.classes.length ||
      !Array.isArray(saved.state.roles) || !Array.isArray(saved.state.templates) || !saved.state.folds ||
      !Object.prototype.hasOwnProperty.call(VIEW_NAMES, saved.state.view)) return storageUnavailable();
    state = saved.state;
  } catch { storageUnavailable(); }
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({version: 1, state})); }
  catch { storageUnavailable(); }
}

const cls = () => state.classes.find(c => c.id === state.currentClassId) || state.classes[0];

/** Run a mutation on the current class with undo support. */
function commit(fn) {
  const c = cls();
  pushUndo(c);
  fn(c);
  save();
  render();
}
function pushUndo(c, snapshot = JSON.stringify(c)) {
  undoStack.push({ classId: c.id, snap: snapshot });
  if (undoStack.length > 60) undoStack.shift();
  redoStack = [];
}
function swapHistory(from, to) {
  const e = from.pop();
  if (!e) return toast('Nothing to ' + (from === undoStack ? 'undo' : 'redo'));
  const i = state.classes.findIndex(c => c.id === e.classId);
  if (i < 0) return;
  to.push({ classId: e.classId, snap: JSON.stringify(state.classes[i]) });
  state.classes[i] = JSON.parse(e.snap);
  state.currentClassId = e.classId;
  selected.clear();
  save();
  render();
}
const undo = () => swapHistory(undoStack, redoStack);
const redo = () => swapHistory(redoStack, undoStack);

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------------- Helpers on a class ---------------- */

const nameOf = (c, id) => (c.students.find(s => s.id === id) || {}).name || '?';
const presentIds = c => c.students.filter(s => !s.absent).map(s => s.id);
const abbr = name => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');

/* ---------------- Grouping ---------------- */

function groupSizes(n, cfg) {
  const want = Math.max(1, Number(cfg.n) || 1);
  const k = cfg.mode === 'count' ? Math.min(want, n) : Math.ceil(n / want);
  const base = Math.floor(n / k), extra = n % k;
  return Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0));
}

function sizeSummary(n, cfg) {
  if (!n) return 'Add students to the roster first.';
  const sizes = groupSizes(n, cfg);
  const lo = Math.min(...sizes), hi = Math.max(...sizes);
  return `${n} students → ${sizes.length} group${sizes.length > 1 ? 's' : ''} of ${lo === hi ? lo : lo + '–' + hi}`;
}

/** New groups for everyone present, following the class's rules (see rules.js). */
function makeGroups(c) {
  const ids = presentIds(c);
  const { groups, score } = solveGroups(c, ids, groupSizes(ids.length, c.groupConfig));
  return {
    groups: groups.map((g, i) => ({ id: uid(), name: (c.groups[i] && c.groups[i].name) || `Group ${i + 1}`, studentIds: g })),
    score,
  };
}

/* ---------------- Seating ---------------- */

/** Desks count as neighbors when they touch or nearly touch (side, front/back, or diagonal). */
const adjacent = (d1, d2) => d1 !== d2 && Math.abs(d1.x - d2.x) <= DW * 1.5 && Math.abs(d1.y - d2.y) <= DH * 1.8;

function findFreeSpot(c) {
  const overlaps = (x, y) => c.desks.some(d => Math.abs(d.x - x) < DW + 8 && Math.abs(d.y - y) < DH + 8);
  for (let y = FRONT_H + 40; y < 2000; y += DH + 30) {
    for (let x = 40; x < MIN_W - DW; x += DW + 30) if (!overlaps(x, y)) return { x, y };
  }
  return { x: 40, y: FRONT_H + 40 };
}

function layoutPositions(kind, n) {
  const P = [], top = FRONT_H + 50, left = 40;
  if (kind === 'rows') {
    for (let i = 0; i < n; i++) P.push({ x: left + (i % 6) * (DW + 40), y: top + Math.floor(i / 6) * (DH + 40) });
  } else if (kind === 'pairs') {
    for (let i = 0; i < n; i++) {
      const pair = Math.floor(i / 2);
      P.push({ x: left + (pair % 3) * (2 * DW + 90) + (i % 2) * (DW + 4), y: top + Math.floor(pair / 3) * (DH + 44) });
    }
  } else if (kind === 'pods') {
    for (let i = 0; i < n; i++) {
      const pod = Math.floor(i / 4), k = i % 4;
      P.push({
        x: left + (pod % 3) * (2 * DW + 100) + (k % 2) * (DW + 4),
        y: top + Math.floor(pod / 3) * (2 * DH + 70) + Math.floor(k / 2) * (DH + 4),
      });
    }
  } else if (kind === 'u') {
    const L = Math.ceil(n / 3), B = Math.ceil((n - L) / 2), R = n - L - B;
    const bx = left + DW + 30, rx = bx + B * (DW + 8) + 22;
    for (let i = 0; i < L; i++) P.push({ x: left, y: top + i * (DH + 10) });
    for (let i = 0; i < B; i++) P.push({ x: bx + i * (DW + 8), y: top + L * (DH + 10) + 10 });
    for (let i = 0; i < R; i++) P.push({ x: rx, y: top + i * (DH + 10) });
  }
  return P.map(p => ({ x: snap(p.x), y: snap(p.y) }));
}

/* ---------------- Rendering ---------------- */

function render() {
  const c = cls();
  // The hosted version opens persisted groups exactly. Never generate/save on read.
  document.body.dataset.view = state.view;
  document.body.classList.toggle('show-rules', state.showRules);
  document.body.classList.toggle('picking', !!pickRule);
  const eye = $('#eyeBtn');
  eye.innerHTML = state.showRules ? `${icon('eye')} Rules shown` : `${icon('eyeOff')} Rules hidden`;
  eye.classList.toggle('on', state.showRules);
  eye.title = state.showRules ? 'Hide rules, labels and rule checks from the screen' : 'Show rules, labels and how the shuffle is working';
  $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
  $('#headerClass').textContent = '· ' + c.name;
  renderLeft(c);
  renderRulesDrawer(c);
  if (state.view === 'crews') { renderCrewsMain(c); renderCrewsRight(c); }
  else if (state.view === 'groups') { renderGroupsMain(c); renderGroupsRight(c); }
  else { renderSeatsMain(c); renderSeatsRight(c); }
}

/** A section that folds away. Open/closed is remembered per section. */
function fold(key, title, body, openByDefault = false) {
  const open = key in state.folds ? state.folds[key] : openByDefault;
  return `<details class="fold" data-fold="${key}"${open ? ' open' : ''}>
    <summary><h3>${title}</h3><span class="chev" aria-hidden="true"></span></summary>
    <div class="fold-body">${body}</div>
  </details>`;
}

function renderLeft(c) {
  const rosterFocused = document.activeElement && document.activeElement.id === 'roster';
  const draft = rosterFocused ? $('#roster').value : null;
  const absent = c.students.filter(s => s.absent).length;
  $('#left').innerHTML = `
    <section>
      <div class="sec-head"><h3>Classes</h3>
        <button class="icon-btn" data-act="add-class" title="New class" aria-label="New class">${icon('plus')}</button></div>
      <ul class="class-list">
        ${state.classes.map(k => `<li><button data-act="switch-class" data-cid="${k.id}" class="${k.id === c.id ? 'active' : ''}">
          <span class="class-name">${esc(k.name)}</span><span class="meta" title="${k.students.length} students">${k.students.length}</span></button></li>`).join('')}
      </ul>
    </section>
    <section class="stack">
      <button data-act="absent" class="with-icon absent-btn${absent ? ' has-absent' : ''}">${icon('userX')} Who's absent?
        ${absent ? `<span class="pill-count">${absent} out</span>` : ''}</button>
    </section>
    ${fold('roster', `Roster <span class="count">${c.students.length}</span>`, `
      <textarea id="roster" placeholder="One name per line. Use initials on shared devices.">${esc(c.students.map(s => s.name).join('\n'))}</textarea>
      <button data-act="save-roster" class="primary">${icon('check')} Save roster</button>`, !c.students.length)}
    ${fold('classSettings', 'Class settings', `
      <label>Class name<input type="text" id="className" value="${esc(c.name)}"></label>
      <button data-act="delete-class" class="danger">${icon('trash')} Delete this class</button>`)}
`;
  if (rosterFocused) { const r = $('#roster'); r.value = draft; r.focus(); }
}

/* ---- Rules & labels panel (only drawn while the eye is on) ---- */

/* The sidebar only shows a button; the rules themselves live in a pop-out panel
   that's closed by default, so nothing about them sits on screen in front of students. */
const rulesSection = () => `
    <section class="stack">
      <h3>Rules</h3>
      <button data-act="open-rules" title="Private: only opens when you click it">${icon('lock')} Open rules</button>
    </section>`;

function renderRulesDrawer(c) {
  let d = $('#rulesDrawer');
  if (!rulesOpen) { if (d) d.remove(); return; }
  if (!d) {
    d = document.createElement('div');
    d.id = 'rulesDrawer';
    d.className = 'drawer-back opening';
    document.body.appendChild(d);
    setTimeout(() => d.classList.remove('opening'), 250);
  }
  const scroll = d.querySelector('.drawer')?.scrollTop || 0;
  d.innerHTML = `<div class="drawer" role="dialog" aria-label="Rules">
      <button class="link drawer-close" data-act="close-rules" title="Close (Esc)" aria-label="Close">${icon('x')}</button>
      <h3>Rule check · ${VIEW_NAMES[state.view]}</h3>
      ${ruleReport(c, evaluateView(c), 'in-drawer') || '<p class="hint">No rules on yet.</p>'}
      ${rulesList(c)}
    </div>`;
  d.querySelector('.drawer').scrollTop = scroll;
}

/** Rule check for whatever tab is showing. */
const evaluateView = c => state.view === 'seats' ? evaluateSeats(c)
  : state.view === 'crews' ? evaluateGroups(c, c.crews, 'crews') : evaluateGroups(c);

function rulesList(c) {
  const on = c.rules.filter(r => r.enabled).length + c.labels.filter(l => l.enabled).length + (c.roleRule.enabled ? 1 : 0);
  const missing = LABEL_SUGGESTIONS.filter(n => !c.labels.some(l => l.name.toLowerCase() === n.toLowerCase()));
  const cards = [...c.rules.map(r => ruleCard(c, r)), ...c.labels.map(l => labelCard(c, l))].join('');
  return `
    <section>
      <h3>Rules <span class="count">(${on} on)</span></h3>
      <select id="addRule" aria-label="Add a rule">
        <option value="">+ Add a rule…</option>
        <optgroup label="Students">
          ${Object.entries(RULE_TYPES).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join('')}
        </optgroup>
        <optgroup label="Private labels (spread out or together)">
          ${missing.map(n => `<option value="label:${esc(n)}">${esc(n)}</option>`).join('')}
          <option value="label:">New label…</option>
        </optgroup>
      </select>
      <div class="rule-list">${roleRuleCard(c)}${cards}</div>
    </section>`;
}

function labelHint(c, l) {
  const ids = presentIds(c);
  const m = c.students.filter(s => !s.absent && s.labels.includes(l.id)).length;
  if (!m) return 'Nobody has this yet. Click <b>Choose students</b>.';
  const sizes = ids.length ? groupSizes(ids.length, c.groupConfig) : [];
  const k = sizes.length;
  if (l.dir === 'in') {
    const need = Math.ceil(m / Math.max(1, ...sizes));
    return `${m} students go in the same group${need > 1 ? ` (needs ${need} groups — they don't fit in one)` : ''} and sit next to each other.`;
  }
  if (!k) return `${m} students.`;
  const lo = Math.floor(m / k), hi = Math.ceil(m / k);
  const per = m < k ? `only ${m} for ${k} groups, so ${k - m} group${k - m > 1 ? 's' : ''} won't get one`
    : lo === hi ? `${lo} per group` : `${lo}–${hi} per group`;
  return `${m} students · ${k} groups → ${per}. In seating, they won't sit next to each other.`;
}

/** Shared card frame: the title is the on/off switch (crossed out when off). */
function card({ enabled, title, act, idAttr, dot = '', scope = '', del, body }) {
  return `
    <div class="rule-card${enabled ? '' : ' off'}">
      <div class="rule-head">
        <button class="rule-toggle" data-act="${act}" ${idAttr} aria-pressed="${enabled}" title="${enabled ? 'On — click to turn off' : 'Off — click to turn on'}">${dot}<b>${title}</b></button>
        ${scope ? `<span class="scope">${scope}</span>` : ''}
        ${del ? `<button class="link" ${del} title="Delete" aria-label="Delete">${icon('x')}</button>` : ''}
      </div>
      ${enabled ? body : ''}
    </div>`;
}

function ruleCard(c, r) {
  const t = RULE_TYPES[r.type];
  if (!t) return '';
  const scope = t.scope === 'groups' ? 'Groups only' : t.scope === 'seats' ? 'Seating only' : '';
  let body = '';
  if (r.type === 'apart' || r.type === 'together') {
    const picking = pickRule === r.id;
    body = `
      ${r.pairs.length ? `<ul class="pairs">${r.pairs.map(([a, b], i) => `<li><span>${esc(nameOf(c, a))} <b title="${r.type === 'apart' ? 'kept apart' : 'kept together'}">${icon(r.type === 'apart' ? 'x' : 'link', 'sm')}</b> ${esc(nameOf(c, b))}</span>
        <button class="link" data-act="remove-pair" data-rid="${r.id}" data-i="${i}" title="Remove this pair" aria-label="Remove this pair">${icon('x', 'sm')}</button></li>`).join('')}</ul>` : `<p class="hint">${t.help}</p>`}
      <button class="small${picking ? ' active' : ''}" data-act="pick" data-rid="${r.id}">${picking ? 'Now click a student… (Esc to cancel)' : '+ Pick a student'}</button>`;
  } else if (r.type === 'front') {
    body = `${r.students.length ? `<p class="names">${r.students.map(id => esc(nameOf(c, id))).join(', ')}</p>` : `<p class="hint">${t.help}</p>`}
      <button class="small" data-act="choose-front" data-rid="${r.id}">Choose students</button>`;
  } else {
    body = `<p class="hint">${t.help}</p>`;
  }
  const n = r.pairs ? r.pairs.length : r.students ? r.students.length : 0;
  return card({
    enabled: r.enabled, act: 'toggle-rule', idAttr: `data-rid="${r.id}"`, scope,
    title: `${esc(t.name)}${n ? ` <span class="count">${n}</span>` : ''}`,
    del: `data-act="delete-rule" data-rid="${r.id}"`, body,
  });
}

const roleList = c => { const n = ruleRoles(c).map(r => r.name.toLowerCase()); return n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1] : n[0] || ''; };

/* The roles rule is always in the list (it can be off, not deleted). */
function roleRuleCard(c) {
  const rr = c.roleRule;
  const tagged = c.students.filter(s => s.role).length;
  const body = `
      <div class="seg">
        <button data-act="role-dir" data-dir="out" class="${rr.dir !== 'in' ? 'on' : ''}">${icon('spread')} Spread out</button>
        <button data-act="role-dir" data-dir="in" class="${rr.dir === 'in' ? 'on' : ''}">${icon('together')} Together</button>
      </div>
      <ul class="role-rows">${state.roles.map(r => {
        const on = ruleRoles(c).some(x => x.id === r.id);
        const first = c.students.filter(s => s.choices[0] === r.id).length;
        return `<li><label class="role-check${on ? ' on' : ''}"><input type="checkbox" data-act="role-include" data-role="${r.id}"${on ? ' checked' : ''}>
          ${roleBadge(r)}<span>${esc(r.name)}</span><span class="count" title="${first} chose it 1st">${first} 1st</span></label></li>`;
      }).join('')}</ul>
      <button class="small" data-act="roles-table">${icon('users', 'sm')} Set roles & choices</button>
      <p class="hint">${!ruleRoles(c).length ? 'Check at least one role.'
        : rr.dir === 'in'
        ? `Random groups: students whose 1st choice is ${roleList(c).replace(' and ', ' or ')} are grouped together, by role.`
        : `Random groups: ${roleList(c)} ${ruleRoles(c).length > 1 ? 'are' : 'is'} spread so every group gets one, using students' ranked choices. Crews: checks every crew has ${ruleRoles(c).length > 1 ? 'these crew roles' : 'this crew role'}.`}</p>`;
  return card({
    enabled: rr.enabled, act: 'toggle-role-rule', idAttr: '',
    title: `Roles${ruleRoles(c).length < state.roles.length ? `: ${ruleRoles(c).map(r => esc(r.short)).join(', ')}` : ''}`,
    scope: rr.dir === 'in' ? 'Together' : 'Spread out', del: '', body,
  });
}

function labelCard(c, l) {
  const n = c.students.filter(s => s.labels.includes(l.id)).length;
  const body = `
      <div class="seg">
        <button data-act="label-dir" data-lid="${l.id}" data-dir="out" class="${l.dir !== 'in' ? 'on' : ''}" title="Spread out: one per group">${icon('spread')} Spread out</button>
        <button data-act="label-dir" data-lid="${l.id}" data-dir="in" class="${l.dir === 'in' ? 'on' : ''}" title="Put them together">${icon('together')} Together</button>
      </div>
      <button class="small" data-act="edit-label" data-lid="${l.id}">Choose students (${n})</button>
      <p class="hint">${labelHint(c, l)}</p>`;
  return card({
    enabled: l.enabled, act: 'toggle-label', idAttr: `data-lid="${l.id}"`,
    dot: `<i class="dot" style="--h:${l.hue}">${esc(abbr(l.name))}</i>`,
    title: `${esc(l.name)} <span class="count">${n}</span>`,
    scope: l.dir === 'in' ? 'Together' : 'Spread out',
    del: `data-act="delete-label" data-lid="${l.id}"`, body,
  });
}

/* What each rule means in each view: "keep apart" is "not in the same group" for groups
   and "don't sit right next to each other" for seating. */
const RULE_MEANING = {
  groups: {
    apart: 'not in the same group', together: 'in the same group',
    out: 'one per group', in: 'all in the same group', fresh: 'new groupmates each time',
    rolesOut: "every group gets each role, from students' ranked choices", rolesIn: "same 1st-choice roles in the same group",
  },
  crews: {
    apart: 'not in the same crew', together: 'in the same crew',
    out: 'one per crew', in: 'all in the same crew',
    rolesOut: 'every crew has one of each role', rolesIn: 'same roles in the same crew',
  },
  seats: {
    rolesOut: "same roles don't sit right next to each other", rolesIn: 'same roles sit together',
    apart: "don't sit right next to each other", together: 'sit right next to each other',
    out: "don't sit right next to each other", in: 'sit next to each other',
    front: 'seated in the front rows', fresh: 'new neighbors each time', crewSeats: 'each crew sits together',
  },
};

/** Every enabled rule, with whether it applies to this view and what it means here. */
function ruleRows(c, view) {
  const words = RULE_MEANING[view];
  const rows = c.rules.filter(r => r.enabled && RULE_TYPES[r.type]).map(r => {
    const t = RULE_TYPES[r.type];
    const sc = view === 'crews' ? 'groups' : view;
    const scope=r.scope||t.scope;
    const applies = (scope === 'both' || scope === sc) && !(view === 'crews' && r.type === 'fresh');
    const n = r.pairs ? r.pairs.length : r.students ? r.students.length : 0;
    return { key: r.type, name: t.name, meaning: words[r.type], applies,
      empty: r.type === 'crewSeats' ? !c.crews.some(g => g.studentIds.length > 1) : (r.pairs || r.students) && !n,
      why: applies ? '' : r.type === 'fresh' ? 'shuffles only' : t.scope === 'seats' ? 'seating only' : 'groups only' };
  });
  if (c.roleRule.enabled) rows.unshift({
    key: 'roles', name: `Roles${ruleRoles(c).length < state.roles.length ? ': ' + ruleRoles(c).map(r => r.name).join(', ') : ''} (${c.roleRule.dir === 'in' ? 'together' : 'spread out'})`,
    meaning: words[c.roleRule.dir === 'in' ? 'rolesIn' : 'rolesOut'],
    applies: !(view === 'seats' && c.rules.some(r => r.enabled && r.type === 'crewSeats')), why: 'off while crews sit together',
    empty: !c.students.some(s => s.role || s.choices[0]),
  });
  c.labels.filter(l => l.enabled).forEach(l => rows.push({
    key: 'label:' + l.id, name: `${l.name} (${l.dir === 'in' ? 'together' : 'spread out'})`,
    meaning: words[l.dir === 'in' ? 'in' : 'out'], applies: true,
    empty: !c.students.some(s => s.labels.includes(l.id)),
  }));
  return rows;
}

/** Rule check: one line per rule, a check or a warning with what's off. Private: hidden with the eye off and while presenting. */
function ruleReport(c, ev, extraClass = 'private') {
  const rows = ruleRows(c, state.view);
  const used = rows.filter(r => r.applies);
  if (!rows.length) return '';
  const missesOf = key => ev.issues.filter(i => i.key === key);
  // Rules of the same type (two "Keep apart" cards) share one line.
  const seen = new Set();
  const lines = used.filter(r => !seen.has(r.key) && seen.add(r.key));
  const hard = lines.filter(r => missesOf(r.key).some(i => !i.soft)).length;
  const off = rows.filter(r => !r.applies);
  return `
    <details class="rule-report ${extraClass} ${hard ? 'warn' : 'ok'}"${hard ? ' open' : ''}>
      <summary>${!lines.length ? 'No rules apply here' : hard ? `${icon('alert')} ${hard} of ${lines.length} rule${lines.length > 1 ? 's' : ''} not met` : `${icon('check')} All ${lines.length} rule${lines.length > 1 ? 's' : ''} met`}</summary>
      <ul class="rule-lines">
        ${lines.map(r => {
          const miss = missesOf(r.key);
          const bad = miss.some(i => !i.soft);
          const mark = icon(r.empty ? 'minus' : bad ? 'alert' : miss.length ? 'info' : 'check');
          return `<li class="${bad ? 'bad' : miss.length ? 'soft' : 'good'}">
            <span class="icon">${mark}</span><div><b>${esc(r.name)}</b> <span class="muted">— ${esc(r.meaning)}</span>
            ${r.empty ? `<div class="muted">${r.key === 'crewSeats' ? 'No crews yet' : r.key === 'roles' ? 'No roles or choices yet' : 'No students picked yet'}</div>` : ''}
            ${miss.length ? `<ul>${miss.map(i => `<li>${esc(i.text)}</li>`).join('')}</ul>` : ''}</div></li>`;
        }).join('')}
      </ul>
      ${off.length ? `<p class="muted not-here">Not used on ${VIEW_NAMES[state.view].toLowerCase()}: ${off.map(r => `${esc(r.name)} (${r.why})`).join(', ')}</p>` : ''}
    </details>`;
}

function pickBanner(c) {
  const r = pickRule && c.rules.find(r => r.id === pickRule);
  if (!r) return '';
  return `<div class="pick-banner teacher-only">Click a student to choose who they're ${r.type === 'apart' ? 'kept apart from' : 'kept together with'}.
    <button class="small" data-act="cancel-pick">Cancel</button></div>`;
}

const roleById = id => state.roles.find(r => r.id === id);
const roleBadge = r => `<i class="role-tag" style="--rh:${r.hue}" title="${esc(r.name)}">${esc(r.short)}</i>`;
/** Public role tag (students see it). */
function roleTag(c, sid, playing) {
  const s = c.students.find(s => s.id === sid);
  const id = playing !== undefined ? playing : s && s.role;
  const r = id && roleById(id);
  return r ? roleBadge(r) : '';
}
/** Private: a student's ranked choices, small, on their name in Crews. */
function choiceMarks(c, sid) {
  const s = c.students.find(s => s.id === sid);
  const ch = (s && s.choices || []).map(roleById);
  if (!ch[0]) return '';
  const slots = ['1st', '2nd', '3rd'];
  const title = ch.map((r, i) => r ? `${slots[i]} choice: ${r.name}` : '').filter(Boolean).join(' · ');
  return `<span class="choice-marks private" title="${esc(title)}">${ch.map((r, i) => r ? `<b>${i + 1}</b>${esc(r.short)}` : '').join(' ')}</span>`;
}
/** In random groups with the Roles rule on, which role each student plays (from their choices). */
function rolesPlayed(c, g) {
  if (!c.roleRule.enabled) return null;
  const cands = roleCands(c), R = ruleRoles(c).map(r => r.id);
  if (c.roleRule.dir !== 'in') return groupRoles(g.studentIds, cands, R, 'out');
  // Together: everyone shows their 1st choice; the group shows a role when most of it chose that role.
  const play = new Map(g.studentIds.map(id => [id, (cands.get(id) || {}).c1 || null]));
  const tally = R.map(r => [r, [...play.values()].filter(x => x === r).length]).sort((a, b) => b[1] - a[1]);
  const theme = tally.length && tally[0][1] >= Math.max(2, Math.ceil(g.studentIds.length / 2)) ? tally[0][0] : null;
  return { play, theme };
}

function labelBadges(c, sid) {
  const s = c.students.find(s => s.id === sid);
  if (!s) return '';
  const tags = c.labels.filter(l => s.labels.includes(l.id))
    .map(l => `<i style="--h:${l.hue}" title="${esc(l.name)}">${esc(abbr(l.name))}</i>`);
  if (s.absent) tags.push('<i class="absent" title="Absent today">ABS</i>');
  return tags.length ? `<span class="badges private">${tags.join('')}</span>` : '';
}

/* Color means "which group": each group gets one hue from this palette (strip, number, and a
   faint tint on its students). Names themselves stay neutral. */
const GROUP_HUES = [174, 217, 262, 334, 24, 142, 200, 40, 290, 4];
const groupHue = i => GROUP_HUES[i % GROUP_HUES.length];

function chip(c, sid, conflict, out = false, opt = {}) {
  const name = esc(nameOf(c, sid));
  const displayName = state.view === 'seats' ? name :
    `<button type="button" class="student-chip-name" data-act="student-roles" aria-haspopup="dialog" aria-label="${pickRule ? 'Select' : 'Role choices for'} ${name}">${name}</button><span class="student-chip-plain">${name}</span>`;
  return `<div class="chip${conflict ? ' conflict' : ''}${out ? ' out' : ''}" draggable="true" data-sid="${sid}"${out ? ' title="Out today"' : ''}>${displayName}${roleTag(c, sid, opt.playing)}${opt.choices ? choiceMarks(c, sid) : ''}${labelBadges(c, sid)}</div>`;
}

function renderGroupsMain(c) {
  const main = $('#main');
  if (!c.students.length) {
    main.innerHTML = `<div class="empty"><strong>No students yet</strong>Add names to the roster on the left, or try the sample class.</div>`;
    return;
  }
  const grouped = new Set(c.groups.flatMap(g => g.studentIds));
  const unassigned = c.students.filter(s => !grouped.has(s.id) && !s.absent).map(s => s.id);
  const ev = evaluateGroups(c);
  const bad = ev.bad;
  const absent = c.students.filter(s => s.absent).length;
  main.innerHTML = `
    ${pickBanner(c)}
    <div class="board-head"><h2>${esc(c.name)} <span class="h-sub">Random groups</span></h2>
      <span class="meta-pill">${c.students.length - absent} students</span><span class="meta-pill">${c.groups.length} groups</span>
      ${absent ? `<span class="meta-pill private">${absent} absent</span>` : ''}
      <span class="spacer"></span>${ruleReport(c, ev)}</div>
    ${!c.groups.length ? `<div class="empty"><strong>No groups yet</strong>Choose a size on the right and click <b>Shuffle groups</b>.</div>` : `
    <div class="group-grid">
      ${c.groups.map((g, i) => { const rp = rolesPlayed(c, g); const theme = rp && rp.theme && roleById(rp.theme); return `
        <div class="group-card" data-drop="group" data-list="groups" data-gid="${g.id}" style="--h:${groupHue(i)}">
          <div class="group-title">
            <span class="group-num">${i + 1}</span>
            <input type="text" class="group-name" data-list="groups" data-gid="${g.id}" value="${esc(g.name)}" aria-label="Group name">
            ${theme ? `<span class="group-theme" title="${esc(theme.name)} group">${roleBadge(theme)}</span>` : ''}
            <span class="count">${g.studentIds.length}</span>
            <button class="link teacher-only" data-act="remove-group" data-list="groups" data-gid="${g.id}" title="Remove group" aria-label="Remove group">${icon('x')}</button>
          </div>
          <div class="chips">${g.studentIds.map(id => chip(c, id, bad.has(id), false, rp ? { playing: rp.play.get(id) || null } : {})).join('')}</div>
        </div>`; }).join('')}
      <button class="add-group-card" data-act="add-group">+ Add group</button>
    </div>`}
    ${unassigned.length ? `
    <div class="unassigned dropzone" data-drop="unassigned" data-list="groups">
      <h4>Not in a group (${unassigned.length}) — drag into a group</h4>
      <div class="chips">${unassigned.map(id => chip(c, id, false)).join('')}</div>
    </div>` : ''}`;
}

/* ---------------- Crews: permanent groups ----------------
   No shuffle: the teacher moves students by hand. Color here means "role". */

/** Which roles a crew has, and who needs a stand-in today. */
function crewRoles(c, g) {
  if (!c.students.some(s => s.role)) return '';
  const members = g.studentIds.map(id => c.students.find(s => s.id === id)).filter(Boolean);
  const slots = state.roles.map(r => {
    const has = members.filter(s => s.role === r.id);
    const here = has.filter(s => !s.absent);
    return { r, n: has.length, st: !has.length ? 'none' : !here.length ? 'out' : 'ok' };
  });
  const out = slots.filter(x => x.st === 'out');
  const tip = x => x.st === 'none' ? `No ${x.r.name} in this crew` : x.st === 'out' ? `${x.r.name} is out today` : `${x.n} ${x.r.name}`;
  return `<div class="crew-roles">${slots.map(x => `<span class="role-slot ${x.st}" style="--rh:${x.r.hue}" title="${esc(tip(x))}">${esc(x.r.short)}${x.n > 1 ? ` <small>${x.n}</small>` : ''}</span>`).join('')}</div>
    ${out.length ? `<div class="stand-in">${icon('userPlus', 'sm')}<span><b>${out.map(x => esc(x.r.name)).join(' & ')}</b> out today: someone in the crew steps in. Practice takes count.</span></div>` : ''}`;
}

function renderCrewsMain(c) {
  const main = $('#main');
  if (!c.students.length) {
    main.innerHTML = `<div class="empty"><strong>No students yet</strong>Add names to the roster on the left, or try the sample class.</div>`;
    return;
  }
  const inCrew = new Set(c.crews.flatMap(g => g.studentIds));
  const loose = c.students.filter(s => !inCrew.has(s.id)).map(s => s.id);
  const ev = evaluateGroups(c, c.crews, 'crews');
  const isOut = id => (c.students.find(s => s.id === id) || {}).absent;
  main.innerHTML = `
    ${pickBanner(c)}
    <div class="board-head"><h2>${esc(c.name)} <span class="h-sub">Crews</span></h2>
      <span class="meta-pill">${c.crews.length} crew${c.crews.length === 1 ? '' : 's'}</span>
      <span class="spacer"></span>${ruleReport(c, ev)}</div>
    ${!c.crews.length ? `<div class="empty"><strong>No crews yet</strong>Crews stay together until you move someone.
      Click <b>Add crew</b> on the right, or start from today's random groups.</div>` : `
    <div class="group-grid">
      ${c.crews.map((g, i) => `
        <div class="group-card crew" data-drop="group" data-list="crews" data-gid="${g.id}">
          <div class="group-title">
            <span class="group-num">${i + 1}</span>
            <input type="text" class="group-name" data-list="crews" data-gid="${g.id}" value="${esc(g.name)}" aria-label="Crew name">
            <span class="count">${g.studentIds.length}</span>
            <button class="link teacher-only" data-act="remove-group" data-list="crews" data-gid="${g.id}" title="Remove crew" aria-label="Remove crew">${icon('x')}</button>
          </div>
          <div class="chips">${g.studentIds.map(id => chip(c, id, ev.bad.has(id), isOut(id), { choices: true })).join('')}</div>
          ${crewRoles(c, g)}
        </div>`).join('')}
      <button class="add-group-card teacher-only" data-act="add-crew">+ Add crew</button>
    </div>`}
    ${loose.length ? `
    <div class="unassigned dropzone teacher-only" data-drop="unassigned" data-list="crews">
      <h4>Not in a crew (${loose.length})</h4>
      <div class="chips">${loose.map(id => chip(c, id, false, isOut(id), { choices: true })).join('')}</div>
    </div>` : ''}`;
}

function renderCrewsRight(c) {
  const noRole = c.students.filter(s => !s.role).length;
  $('#right').innerHTML = `
    <section class="stack">
      <h3>Crews</h3>
      <button class="primary big" data-act="add-crew">${icon('plus')} Add crew</button>
      ${!c.crews.length && c.groups.length ? `<button data-act="crews-from-groups">${icon('copy')} Start from random groups</button>` : ''}
      <button data-act="copy-crews"${c.crews.length ? '' : ' disabled'}>${icon('copy')} Copy as text</button>
    </section>
    <section class="stack">
      <div class="sec-head"><h3>Roles</h3>
        <button class="icon-btn" data-act="edit-roles" title="Rename or add roles" aria-label="Edit roles">${icon('pencil')}</button></div>
      <ul class="role-list">
        ${state.roles.map(r => `<li>${roleBadge(r)}
          <span class="role-name">${esc(r.name)}</span><span class="meta">${c.students.filter(s => s.role === r.id).length}</span></li>`).join('')}
        ${noRole ? `<li class="no-role"><span class="role-tag blank">—</span><span class="role-name">No role yet</span><span class="meta">${noRole}</span></li>` : ''}
      </ul>
      <button class="primary-soft" data-act="roles-table">${icon('users')} Set roles & choices</button>
    </section>
    ${rulesSection(c)}`;
}

function renderGroupsRight(c) {
  const cfg = c.groupConfig;
  $('#right').innerHTML = `
    <section class="stack">
      <h3>Make groups</h3>
      <div class="seg" role="group" aria-label="Group by">
        <button data-act="group-mode" data-mode="count" class="${cfg.mode === 'count' ? 'on' : ''}">How many groups</button>
        <button data-act="group-mode" data-mode="size" class="${cfg.mode === 'size' ? 'on' : ''}">Group size</button>
      </div>
      <div class="stepper">
        <button data-act="group-step" data-d="-1" aria-label="Fewer">${icon('minus')}</button>
        <input type="number" id="groupN" min="1" max="99" value="${cfg.n}" aria-label="${cfg.mode === 'count' ? 'Number of groups' : 'Students per group'}">
        <button data-act="group-step" data-d="1" aria-label="More">${icon('plus')}</button>
      </div>
      <p class="hint center">${sizeSummary(presentIds(c).length, cfg)}</p>
      <button class="primary big" data-act="make-groups">${icon('shuffle')} Shuffle groups</button>
      <button data-act="copy-groups"${c.groups.length ? '' : ' disabled'}>${icon('copy')} Copy as text</button>
    </section>
    <section class="stack">
      <h3>Roles</h3>
      <button data-act="roles-table">${icon('users')} Roles & choices</button>
    </section>
    ${rulesSection(c)}`;
}

function canvasSize(c) {
  const w = Math.max(MIN_W, ...c.desks.map(d => d.x + DW + 40));
  const h = Math.max(MIN_H, ...c.desks.map(d => d.y + DH + 40));
  return { w, h };
}

/* The seating chart always fits its panel: the canvas keeps its own coordinates
   and is scaled with a CSS transform. Pointer math divides by canvasScale. */
let canvasScale = 1;
function fitCanvas() {
  const wrap = $('.canvas-wrap'), sizer = $('.canvas-sizer'), canvas = $('#canvas');
  if (!wrap || !canvas || wrap.hidden) return;
  const w = canvas.offsetWidth, h = canvas.offsetHeight;
  const s = Math.min(wrap.clientWidth / w, wrap.clientHeight / h, 1.5);
  canvasScale = s > 0 ? s : 1;
  canvas.style.transform = `scale(${canvasScale})`;
  sizer.style.width = w * canvasScale + 'px';
  sizer.style.height = h * canvasScale + 'px';
}
new ResizeObserver(() => { if (state.view === 'seats') fitCanvas(); }).observe(document.getElementById('main'));

function renderSeatsMain(c) {
  const { w, h } = canvasSize(c);
  const ev = evaluateSeats(c);
  const bad = ev.bad;
  const seatedCount = c.desks.filter(d => d.studentId).length;
  const present = presentIds(c).length;
  $('#main').innerHTML = `
    ${pickBanner(c)}
    <div class="board-head"><h2>${esc(c.name)} <span class="h-sub">Seating chart</span></h2>
      <span class="meta-pill">${seatedCount}/${present} seated</span><span class="meta-pill">${c.desks.filter(d => d.active).length} seats on</span>
      <span class="spacer"></span>${ruleReport(c, ev)}</div>
    <div class="toolbar" id="deskToolbar">
      <button data-act="add-desk">${icon('plus')} Add desk</button>
      ${deskClipboard.length ? `<button data-act="paste-desks">${icon('clipboard')} Paste</button>` : ''}
      <span class="sel-hint">Click a desk, or drag across several, to edit seats</span>
      <div class="sel-tools">
        <span class="sel-count" id="selCount"></span>
        <button data-act="toggle-inactive" class="primary-soft" id="onOffBtn">${icon('toggle')} <span>Turn off</span></button>
        <button data-act="unseat-selected" data-needs-sel>${icon('userMinus')} Unseat</button>
        <button data-act="copy-desks" data-needs-sel>${icon('copy')} Copy</button>
        <button data-act="delete-desks" class="danger" data-needs-sel>${icon('trash')} Delete</button>
        <button data-act="clear-selection" class="link" title="Clear selection" aria-label="Clear selection">${icon('x')}</button>
      </div>
    </div>
    ${!c.desks.length ? `<div class="empty"><strong>No desks yet</strong>Click <b>Add desk</b>, or apply a saved layout under <b>Room layout</b> on the right.</div>` : ''}
    <div class="canvas-wrap"${c.desks.length ? '' : ' hidden'}>
      <div class="canvas-sizer">
      <div class="canvas" id="canvas" style="width:${w}px;height:${h}px">
        <div class="front">Front of room</div>
        ${c.desks.map(d => `
          <div class="desk${d.active ? (d.studentId ? '' : ' open') : ' inactive'}${d.studentId && bad.has(d.studentId) ? ' conflict' : ''}" data-did="${d.id}" data-drop="desk" style="left:${d.x}px;top:${d.y}px">
            ${d.studentId ? `<div class="seat-name" draggable="true" data-sid="${d.studentId}" data-from="${d.id}">${esc(nameOf(c, d.studentId))}${roleTag(c, d.studentId)}${labelBadges(c, d.studentId)}</div>`
              : d.active ? '' : '<span class="off-mark">off</span>'}
          </div>`).join('')}
      </div>
      </div>
    </div>`;
  syncSelection();
  fitCanvas();
}

function renderSeatsRight(c) {
  const seated = new Set(c.desks.map(d => d.studentId).filter(Boolean));
  const pool = c.students.filter(s => !seated.has(s.id) && !s.absent);
  const t = state.templates;
  $('#right').innerHTML = `
    <section class="stack">
      <h3>Seat students</h3>
      <button class="primary big" data-act="shuffle-seats">${icon('shuffle')} Shuffle seats</button>
      <div class="grid2">
        <button data-act="fill-seats" title="Seat anyone without a desk, keep everyone else">${icon('userPlus')} Fill empty</button>
        <button data-act="clear-seats" title="Take everyone out of their seats">${icon('eraser')} Clear all</button>
      </div>
    </section>
    ${pool.length ? `
    <section class="needs-seat">
      <h3>Needs a seat <span class="count">${pool.length}</span></h3>
      <div class="pool dropzone" data-drop="pool">${pool.map(s => chip(c, s.id, false)).join('')}</div>
    </section>` : ''}
    ${rulesSection(c)}
    <section class="stack">
      <h3>Room layout</h3>
      <button data-act="layout-all" class="primary-soft"${c.desks.length ? '' : ' disabled'}>${icon('layers')} Save & use for every period</button>
      ${t.length ? `
      <div class="layout-card">
        <select id="templateSel" aria-label="Saved layouts">${t.map(x => `<option value="${x.id}">${esc(x.name)} · ${x.desks.filter(d => d.active !== false).length} seats on</option>`).join('')}</select>
        <div class="row"><button data-act="apply-template">Apply here</button><button data-act="apply-template-all">Apply to all</button></div>
        <div class="row tight">
          <button data-act="save-template"${c.desks.length ? '' : ' disabled'}>${icon('save')} Save as new</button>
          <button data-act="delete-template" class="danger icon-btn" title="Delete this saved layout" aria-label="Delete this saved layout">${icon('trash')}</button>
        </div>
      </div>` : `<button data-act="save-template"${c.desks.length ? '' : ' disabled'}>${icon('save')} Save this layout</button>`}
    </section>`;
  syncSelection();
}

/** Update selection visuals without a full re-render (safe during drags). */
function syncSelection() {
  const c = cls();
  const valid = new Set(c.desks.map(d => d.id));
  selected.forEach(id => { if (!valid.has(id)) selected.delete(id); });
  $$('.desk').forEach(el => el.classList.toggle('selected', selected.has(el.dataset.did)));
  $$('[data-needs-sel]').forEach(b => { b.disabled = !selected.size; });
  const tb = $('#deskToolbar');
  if (tb) tb.classList.toggle('has-sel', selected.size > 0);
  const sc = $('#selCount');
  if (sc) sc.textContent = `${selected.size} desk${selected.size === 1 ? '' : 's'} selected`;
  const onOff = $('#onOffBtn span');
  if (onOff) onOff.textContent = c.desks.filter(d => selected.has(d.id)).every(d => !d.active) ? 'Turn seat on' : 'Turn seat off';
}

/* ---------------- Actions ---------------- */

const SAMPLE_NAMES = ['Avery Stone', 'Beck Lane', 'Cleo Park', 'Dara Finch', 'Eden Shaw', 'Finn Reed',
  'Gray Moss', 'Hollis Bell', 'Indigo Vale', 'Jules Sage', 'Kitt Frost', 'Lennox Birch',
  'Marin West', 'Nico Lake', 'Oak Wynn', 'Parker Cove', 'Quincy Snow', 'Remy Brooke'];

const actions = {
  view: el => { state.view = el.dataset.view; selected.clear(); save(); render(); },
  undo, redo,
  print: () => window.print(),
  present: () => { rulesOpen = false; pickRule = null; closeModal(); render(); document.body.classList.toggle('presenting'); },

  'switch-class': el => { state.currentClassId = el.dataset.cid; selected.clear(); save(); render(); },
  'add-class': () => {
    const name = prompt('Class name', `Period ${state.classes.length + 1}`);
    if (!name || !name.trim()) return;
    const c = newClass(name.trim());
    state.classes.push(c);
    state.currentClassId = c.id;
    save(); render();
  },
  'delete-class': () => {
    const c = cls();
    if (!confirm(`Delete "${c.name}" and its roster, groups, and seating chart? This can't be undone.`)) return;
    state.classes = state.classes.filter(k => k.id !== c.id);
    if (!state.classes.length) state.classes.push(newClass('Period 1'));
    state.currentClassId = state.classes[0].id;
    undoStack = undoStack.filter(e => e.classId !== c.id);
    redoStack = redoStack.filter(e => e.classId !== c.id);
    save(); render();
  },
  'save-roster': () => {
    const names = $('#roster').value.split(/\r?\n|\t/).map(s => s.trim()).filter(Boolean);
    commit(c => {
      const pool = [...c.students];
      c.students = names.map(n => {
        const i = pool.findIndex(s => s.name === n);
        return i >= 0 ? pool.splice(i, 1)[0] : { id: uid(), name: n, labels: [], absent: false, role: null, choices: [null, null, null] };
      });
      const keep = new Set(c.students.map(s => s.id));
      c.groups.forEach(g => { g.studentIds = g.studentIds.filter(id => keep.has(id)); });
      c.crews.forEach(g => { g.studentIds = g.studentIds.filter(id => keep.has(id)); });
      c.desks.forEach(d => { if (d.studentId && !keep.has(d.studentId)) d.studentId = null; });
      c.rules.forEach(r => {
        if (r.pairs) r.pairs = r.pairs.filter(([a, b]) => keep.has(a) && keep.has(b));
        if (r.students) r.students = r.students.filter(id => keep.has(id));
      });
      c.prevGroups = c.prevGroups.map(g => g.filter(id => keep.has(id)));
      c.prevSeatPairs = (c.prevSeatPairs || []).filter(([a, b]) => keep.has(a) && keep.has(b));
    });
    $('#roster').blur();
    toast(`Roster saved: ${names.length} students`);
  },
  sample: () => {
    const c = newClass('Sample class');
    c.students = SAMPLE_NAMES.map(name => ({ id: uid(), name, labels: [], absent: false, role: null }));
    const S = c.students;
    const R = state.roles;
    S.forEach((st, i) => {
      st.role = R.length ? R[i % R.length].id : null;
      const first = R.length ? R[(i * 7 + 1) % R.length].id : null, second = R.find(r => r.id !== first);
      st.choices = [first, second?.id ?? null, R.find(r => r.id !== first && r.id !== second?.id)?.id ?? null];
    });
    c.roleRule = { enabled: true, dir: 'out' };
    c.rules = [
      { id: uid(), type: 'apart', enabled: true, pairs: [[S[1].id, S[7].id], [S[3].id, S[13].id]] },
    ];
    c.desks = layoutPositions('pods', 24).map(p => ({ id: uid(), ...p, active: true, studentId: null }));
    c.groups = makeGroups(c).groups;
    c.crews = makeGroups(c).groups.map((g, i) => ({ ...g, name: `Crew ${i + 1}` }));
    solveSeats(c, 'all');
    state.classes.push(c);
    state.currentClassId = c.id;
    save(); render();
    if (state.classes.length > 1) toast('Sample class added');
  },


  'make-groups': () => {
    const c = cls();
    if (!presentIds(c).length) return toast('Add students to the roster first');
    commit(k => {
      if (k.groups.length) k.prevGroups = k.groups.map(g => g.studentIds.slice());
      k.groups = makeGroups(k).groups;
    });
    const missed = evaluateGroups(cls()).issues.filter(i => !i.soft).length;
    if (missed && state.showRules) toast(`Couldn't meet every rule: ${missed} not met (see the rule check)`);
  },
  'group-mode': el => commit(c => { c.groupConfig.mode = el.dataset.mode; }),
  'group-step': el => commit(c => { c.groupConfig.n = Math.max(1, Math.min(99, c.groupConfig.n + Number(el.dataset.d))); }),
  'add-group': () => commit(c => c.groups.push({ id: uid(), name: `Group ${c.groups.length + 1}`, studentIds: [] })),
  'remove-group': el => commit(c => { const k = el.dataset.list || 'groups'; c[k] = c[k].filter(g => g.id !== el.dataset.gid); }),
  'add-crew': () => commit(c => c.crews.push({ id: uid(), name: `Crew ${c.crews.length + 1}`, studentIds: [] })),
  'crews-from-groups': () => commit(c => {
    c.crews = c.groups.map((g, i) => ({ id: uid(), name: /^Group \d+$/.test(g.name) ? `Crew ${i + 1}` : g.name, studentIds: g.studentIds.slice() }));
  }),
  'copy-crews': () => {
    const c = cls();
    const who = id => { const s = c.students.find(s => s.id === id); const r = s && s.role && roleById(s.role); return nameOf(c, id) + (r ? ` (${r.name})` : ''); };
    copyText(c.crews.map(g => `${g.name}: ${g.studentIds.map(who).join(', ')}`).join('\n')).then(() => toast('Crews copied to clipboard'));
  },
  'roles-table': () => openRolesTable(),
  'student-roles': (el, e) => openStudentRoles(el, e),
  'edit-roles': () => openRolesModal(),
  'toggle-role-rule': () => commit(c => { c.roleRule.enabled = !c.roleRule.enabled; }),
  'role-dir': el => commit(c => { c.roleRule.dir = el.dataset.dir; }),
  'role-include': el => commit(c => {
    const cur = ruleRoles(c).map(r => r.id), id = el.dataset.role;
    c.roleRule.roles = cur.includes(id) ? cur.filter(x => x !== id) : [...cur, id];
  }),
  'copy-groups': () => {
    const c = cls();
    const text = c.groups.map(g => `${g.name}: ${g.studentIds.map(id => nameOf(c, id)).join(', ')}`).join('\n');
    copyText(text).then(() => toast('Groups copied to clipboard'));
  },

  /* ---- Rules, labels, absent ---- */
  eye: () => { state.showRules = !state.showRules; pickRule = null; save(); render(); },
  'open-rules': () => { rulesOpen = true; render(); },
  'close-rules': () => { rulesOpen = false; render(); },
  // Picking hides the panel so every name is clickable; it comes back after the popup closes.
  pick: el => { pickRule = pickRule === el.dataset.rid ? null : el.dataset.rid; rulesOpen = !pickRule; render(); },
  'cancel-pick': () => { pickRule = null; rulesOpen = true; render(); },
  'delete-rule': el => {
    if (pickRule === el.dataset.rid) pickRule = null;
    commit(c => { c.rules = c.rules.filter(r => r.id !== el.dataset.rid); });
  },
  'remove-pair': el => commit(c => { c.rules.find(r => r.id === el.dataset.rid).pairs.splice(Number(el.dataset.i), 1); }),
  'toggle-rule': el => {
    if (pickRule === el.dataset.rid) pickRule = null;
    commit(c => { const r = c.rules.find(r => r.id === el.dataset.rid); r.enabled = !r.enabled; });
  },
  'toggle-label': el => commit(c => { const l = c.labels.find(l => l.id === el.dataset.lid); l.enabled = !l.enabled; }),
  'label-dir': el => commit(c => { c.labels.find(l => l.id === el.dataset.lid).dir = el.dataset.dir; }),
  'choose-front': el => openFrontModal(el.dataset.rid),
  'edit-label': el => openLabelModal(el.dataset.lid),
  'new-label': () => {
    const name = prompt('Label name (for example: On camera, Director, Needs support)');
    if (name && name.trim()) addLabel(name.trim());
  },
  'rename-label': el => {
    const c = cls();
    const l = c.labels.find(l => l.id === el.dataset.lid);
    const name = l && prompt('Rename label', l.name);
    if (!name || !name.trim()) return;
    closeModal();
    commit(k => { k.labels.find(x => x.id === l.id).name = name.trim(); });
  },
  'delete-label': el => {
    const c = cls();
    const l = c.labels.find(l => l.id === el.dataset.lid);
    if (!l || !confirm(`Delete the "${l.name}" rule? Students lose this label.`)) return;
    closeModal();
    commit(k => {
      k.labels = k.labels.filter(x => x.id !== l.id);
      k.students.forEach(s => { s.labels = s.labels.filter(x => x !== l.id); });
    });
  },
  absent: () => {
    const c = cls();
    openChecklist({
      title: "Who's absent today?",
      hint: 'Absent students are left out when you shuffle groups or seats, and stay in their crew. Clear this tomorrow.',
      items: c.students.map(s => ({ id: s.id, name: s.name, checked: s.absent })),
      onSave: ids => commit(k => { const set = new Set(ids); k.students.forEach(s => { s.absent = set.has(s.id); }); }),
    });
  },

  'add-desk': () => commit(c => {
    const d = { id: uid(), ...findFreeSpot(c), active: true, studentId: null };
    c.desks.push(d);
    selected = new Set([d.id]);
  }),
  'copy-desks': () => {
    const c = cls();
    deskClipboard = c.desks.filter(d => selected.has(d.id)).map(({ x, y, active }) => ({ x, y, active }));
    toast(`Copied ${deskClipboard.length} desk${deskClipboard.length > 1 ? 's' : ''}`);
    render();
  },
  'paste-desks': () => {
    if (!deskClipboard.length) return;
    commit(c => {
      const added = deskClipboard.map(p => ({ id: uid(), x: p.x + 30, y: p.y + 30, active: p.active, studentId: null }));
      c.desks.push(...added);
      selected = new Set(added.map(d => d.id));
      deskClipboard = deskClipboard.map(p => ({ ...p, x: p.x + 30, y: p.y + 30 }));
    });
  },
  'clear-selection': () => { selected.clear(); syncSelection(); },
  'toggle-inactive': () => commit(c => {
    const sel = c.desks.filter(d => selected.has(d.id));
    const makeActive = sel.every(d => !d.active);
    sel.forEach(d => { d.active = makeActive; if (!makeActive) d.studentId = null; });
  }),
  'delete-desks': () => commit(c => { c.desks = c.desks.filter(d => !selected.has(d.id)); selected.clear(); }),

  'shuffle-seats': () => runSeating('all'),
  'fill-seats': () => runSeating('fill'),
  'unseat-selected': () => commit(c => c.desks.forEach(d => { if (selected.has(d.id)) d.studentId = null; })),
  'clear-seats': () => commit(c => c.desks.forEach(d => { d.studentId = null; })),
  layout: el => {
    const c = cls();
    if (c.desks.length && !confirm('Replace the current desks with this layout? (You can undo.)')) return;
    const n = Math.max(c.students.length, 8);
    commit(k => {
      k.desks = layoutPositions(el.dataset.kind, n).map(p => ({ id: uid(), ...p, active: true, studentId: null }));
      selected.clear();
    });
    toast('Layout ready. Click "Shuffle seats" to seat everyone.');
  },
  'save-template': () => {
    const c = cls();
    const name = prompt('Name this layout', `${c.name} room`);
    if (!name || !name.trim()) return;
    state.templates.push({ id: uid(), name: name.trim(), desks: c.desks.map(({ x, y, active }) => ({ x, y, active })) });
    save(); render();
    toast('Layout saved');
  },
  'apply-template': () => {
    const t = state.templates.find(t => t.id === $('#templateSel').value);
    if (!t) return;
    commit(c => { applyLayout(c, t.desks); selected.clear(); });
    toast(`Applied "${t.name}"`);
  },
  'apply-template-all': () => {
    const t = state.templates.find(t => t.id === $('#templateSel').value);
    if (t) applyLayoutToAll(t, cls());
  },
  'layout-all': () => {
    const c = cls();
    const name = prompt('Name this seat setup', 'Station seats');
    if (!name || !name.trim()) return;
    const t = { id: uid(), name: name.trim(), desks: c.desks.map(({ x, y, active }) => ({ x, y, active })) };
    state.templates.push(t);
    save();
    applyLayoutToAll(t, c);
  },
  'delete-template': () => {
    const id = $('#templateSel').value;
    const t = state.templates.find(t => t.id === id);
    if (!t || !confirm(`Delete saved layout "${t.name}"?`)) return;
    state.templates = state.templates.filter(t => t.id !== id);
    save(); render();
  },
};

/* Put a saved desk setup into a class. Students keep their seat if a desk is still
   at that spot and turned on; everyone else is seated by the class's rules. */
function applyLayout(k, desks) {
  const at = new Map(k.desks.filter(d => d.studentId).map(d => [`${d.x},${d.y}`, d.studentId]));
  k.desks = desks.map(p => {
    const sid = p.active ? at.get(`${p.x},${p.y}`) || null : null;
    return { id: uid(), x: p.x, y: p.y, active: p.active, studentId: sid };
  });
  if (presentIds(k).length) solveSeats(k, 'fill');
}

function applyLayoutToAll(t, source) {
  const others = state.classes.filter(k => k.id !== source.id);
  if (!others.length) { render(); return toast(`Saved "${t.name}"`); }
  const on = t.desks.filter(d => d.active).length;
  if (!confirm(`Use "${t.name}" (${on} of ${t.desks.length} seats on) for ${others.map(k => k.name).join(', ')}?

Students keep their seat if it's still on; the rest are seated by each class's rules. Undo works one class at a time.`)) {
    render(); return toast(`Saved "${t.name}" (not applied to other periods)`);
  }
  const short = [];
  state.classes.forEach(k => {
    if (k.id === source.id) return;
    pushUndo(k);
    applyLayout(k, t.desks);
    const need = presentIds(k).length - k.desks.filter(d => d.studentId).length;
    if (need > 0) short.push(`${k.name} needs ${need} more seat${need > 1 ? 's' : ''}`);
  });
  redoStack = [];
  save(); render();
  toast(`"${t.name}" is set for every period${short.length ? ' · ' + short.join(' · ') : ''}`);
}

function runSeating(mode) {
  const c = cls();
  if (!presentIds(c).length) return toast('Add students to the roster first');
  if (!c.desks.some(d => d.active)) return toast('Add some desks first');
  let r;
  commit(k => { r = solveSeats(k, mode); });
  const notes = [];
  if (r.leftOver) notes.push(`${r.leftOver} student${r.leftOver > 1 ? 's' : ''} still need a desk`);
  const missed = evaluateSeats(cls()).issues.filter(i => !i.soft).length;
  if (missed && state.showRules) notes.push(`${missed} rule${missed > 1 ? 's' : ''} not met (see the rule check)`);
  if (notes.length) toast(notes.join(' · '));
}

/* ---------------- Popups ---------------- */

let modalOnClose = null;
function closeModal() {
  const m = $('#modal');
  if (!m) return;
  m.remove();
  const f = modalOnClose; modalOnClose = null;
  if (f) f();
}

/** Teacher-only role details for the student and board currently in view. */
function studentRoleDetails(c, student, view) {
  const inCrews = view === 'crews';
  const group = (inCrews ? c.crews : c.groups).find(g => g.studentIds.includes(student.id));
  const roles = !inCrews && group ? rolesPlayed(c, group) : null;
  const displayRole = id => roleById(id)?.name ?? 'Not assigned';
  return {
    membership: group?.name ?? (inCrews ? 'Not in a crew' : 'Not in a group'),
    placements: [
      ...(roles ? [['Role in this group', displayRole(roles.play.get(student.id))]] : []),
      ['Assigned crew role', displayRole(student.role)]
    ],
    ranked: [0, 1, 2].map(i => roleById(student.choices?.[i])?.name ?? 'Not ranked')
  };
}

function openStudentRoles(button, event) {
  if (pickRule || dragData || state.view === 'seats' || document.body.classList.contains('presenting')) return;
  const sid = button.closest('.chip')?.dataset.sid;
  if (event?.detail > 0 && sid === lastStudentDrag.sid && Date.now() < lastStudentDrag.until) return;
  const c = cls(), student = c.students.find(s => s.id === sid);
  if (!student) return;
  const details = studentRoleDetails(c, student, state.view);
  const rows = entries => entries.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('');
  closeModal();
  const panel = document.createElement('dialog');
  panel.id = 'modal';
  panel.className = 'student-role-dialog teacher-only';
  panel.setAttribute('aria-labelledby', 'studentRoleName');
  panel.innerHTML = `
    <div class="student-role-panel">
      <div class="student-role-heading"><div>
        <h2 id="studentRoleName">${esc(student.name)}</h2>
        <p class="hint">${esc(details.membership)}</p>
      </div><button type="button" class="link" data-student-close aria-label="Close role details" autofocus>${icon('x')}</button></div>
      <dl class="student-role-placements">${rows(details.placements)}</dl>
      <h3>Ranked choices</h3>
      <dl class="student-role-ranks">${rows(['1st choice', '2nd choice', '3rd choice'].map((label, i) => [label, details.ranked[i]]))}</dl>
    </div>`;
  modalOnClose = () => { if (button.isConnected) button.focus({ preventScroll: true }); };
  panel.addEventListener('click', e => { if (e.target === panel || e.target.closest('[data-student-close]')) closeModal(); });
  panel.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
  document.body.appendChild(panel);
  panel.showModal();
}

/** A checklist of students in a popup. onSave gets the checked ids. */
function openChecklist({ title, hint = '', header = '', items, onSave, onHeader, extra = '', onClose = null }) {
  modalOnClose = null;
  closeModal();
  modalOnClose = onClose;
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.id = 'modal';
  back.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <h2>${esc(title)}</h2>
      ${hint ? `<p class="hint">${esc(hint)}</p>` : ''}
      ${header}
      <div class="checklist-tools">
        <input type="search" placeholder="Filter names" aria-label="Filter names">
        <button type="button" data-m="all">All</button><button type="button" data-m="none">None</button>
      </div>
      <div class="checklist">
        ${items.map(it => `<label class="check-item"><input type="checkbox" value="${it.id}"${it.checked ? ' checked' : ''}>
          <span>${esc(it.name)}</span>${it.note ? `<small>${esc(it.note)}</small>` : ''}</label>`).join('') || '<p class="hint">No students in this class yet.</p>'}
      </div>
      <footer>${extra}<span class="spacer"></span>
        <button type="button" data-m="cancel">Cancel</button><button type="button" class="primary" data-m="save">Save</button></footer>
    </div>`;
  document.body.appendChild(back);
  const boxes = () => $$('.checklist input', back);
  back.addEventListener('click', e => {
    if (e.target === back) return closeModal();
    const m = e.target.closest('[data-m]')?.dataset.m;
    if (m === 'cancel') closeModal();
    if (m === 'all' || m === 'none') boxes().filter(b => !b.closest('.check-item').hidden).forEach(b => { b.checked = m === 'all'; });
    if (m === 'save') { const ids = boxes().filter(b => b.checked).map(b => b.value); closeModal(); onSave(ids); }
  });
  $('input[type=search]', back).addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    $$('.check-item', back).forEach(el => { el.hidden = !el.textContent.toLowerCase().includes(q); });
  });
  if (onHeader) back.addEventListener('change', e => { if (e.target.dataset.header) onHeader(e.target.value); });
  setTimeout(() => $('input[type=search]', back).focus(), 0);
}

/** Keep apart / keep together: choose the partners for one student. */
function openPairModal(rid, anchor) {
  const c = cls();
  const r = c.rules.find(r => r.id === rid);
  if (!r) return;
  const partners = new Set(r.pairs.filter(p => p.includes(anchor)).map(([a, b]) => (a === anchor ? b : a)));
  const apart = r.type === 'apart';
  openChecklist({
    title: `Keep ${nameOf(c, anchor)} ${apart ? 'apart from…' : 'together with…'}`,
    hint: apart ? "They won't be put in the same group or seated next to each other."
      : "They'll be put in the same group and seated next to each other.",
    header: `<label>Student<select data-header="1">${c.students.map(s => `<option value="${s.id}"${s.id === anchor ? ' selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>`,
    items: c.students.filter(s => s.id !== anchor).map(s => ({ id: s.id, name: s.name, checked: partners.has(s.id), note: s.absent ? 'absent' : '' })),
    onHeader: v => openPairModal(rid, v),
    onClose: () => { rulesOpen = true; render(); },
    onSave: ids => commit(k => {
      const rr = k.rules.find(x => x.id === rid);
      rr.pairs = rr.pairs.filter(p => !p.includes(anchor));
      ids.forEach(id => rr.pairs.push([anchor, id]));
    }),
  });
}

function openLabelModal(lid) {
  const c = cls();
  const l = c.labels.find(l => l.id === lid);
  if (!l) return;
  openChecklist({
    title: `Who is "${l.name}"?`,
    hint: 'Labels are private. Students never see them unless you turn on the eye.',
    items: c.students.map(s => ({ id: s.id, name: s.name, checked: s.labels.includes(lid) })),
    extra: `<button type="button" data-act="rename-label" data-lid="${lid}">Rename</button>
      <button type="button" class="danger" data-act="delete-label" data-lid="${lid}">Delete</button>`,
    onSave: ids => commit(k => {
      const set = new Set(ids);
      k.students.forEach(s => { s.labels = s.labels.filter(x => x !== lid); if (set.has(s.id)) s.labels.push(lid); });
    }),
  });
}

const choiceMatch = s => !s.role || !s.choices[0] ? '' : s.role === s.choices[0] ? 'first' : s.role === s.choices[1] ? 'second' : s.role === s.choices[2] ? 'third' : 'neither';
function choiceTally(c) {
  const t = { first: 0, second: 0, third: 0, neither: 0, noChoice: 0, noRole: 0 };
  c.students.forEach(s => {
    if (!s.role) t.noRole++;
    if (!s.choices[0]) t.noChoice++;
    const m = choiceMatch(s);
    if (m) t[m]++;
  });
  return t;
}

/** One popup for roles: each student's ranked choices (private) and the role they actually have. */
function openRolesTable() {
  modalOnClose = null;
  closeModal();
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.id = 'modal';
  let q = '';
  const opts = (sel, blank = '—', exclude = [], required = false) => `<option value=""${required ? ' disabled' : ''}>${esc(blank)}</option>` + state.roles.filter(r => !exclude.includes(r.id))
    .map(r => `<option value="${r.id}"${r.id === sel ? ' selected' : ''}>${esc(r.name)}</option>`).join('');
  const summary = c => {
    const t = choiceTally(c);
    const parts = [];
    if (t.first + t.second + t.third + t.neither) {
      parts.push(`Crew roles: <b>${t.first}</b> are a 1st choice`, `${t.second} a 2nd`, `${t.third} a 3rd`);
      if (t.neither) parts.push(`<span class="warn-text">${t.neither} neither</span>`);
    }
    if (t.noChoice) parts.push(`${t.noChoice} without choices`);
    if (t.noRole) parts.push(`${t.noRole} without a role`);
    return parts.join(' · ') || 'Add each student\'s ranked choices.';
  };
  const rows = c => c.students.map(s => {
    const m = choiceMatch(s);
    const suggested = roleById(suggestedThird(s.choices, state.roles.map(r => r.id)));
    const canRankThird = s.choices[0] && s.choices[1] && state.roles.length >= 3;
    return `<div class="choice-row" data-sid="${s.id}"${q && !s.name.toLowerCase().includes(q) ? ' hidden' : ''}>
      <span class="choice-name">${esc(s.name)}</span>
      <label class="rank-cell"><span>1st choice</span><select data-f="c0" aria-label="${esc(s.name)} 1st choice">${opts(s.choices[0])}</select></label>
      <label class="rank-cell"><span>2nd choice</span><select data-f="c1" aria-label="${esc(s.name)} 2nd choice"${s.choices[0] ? '' : ' disabled'}>${opts(s.choices[1])}</select></label>
      <label class="rank-cell"><span>3rd choice</span><select data-f="c2" aria-label="${esc(s.name)} 3rd choice"${canRankThird ? '' : ' disabled'}>${opts(s.choices[2], suggested ? suggested.name + ' (suggested)' : '—', s.choices.slice(0, 2), state.roles.length === 3 && !!s.choices[2])}</select></label>
      <label class="rank-cell"><span>Crew role</span><span class="role-cell ${m}">
        <select data-f="role" aria-label="${esc(s.name)} role" style="${s.role && roleById(s.role) ? `--rh:${roleById(s.role).hue}` : ''}" class="${s.role ? 'has-role' : ''}">${opts(s.role, 'No role')}</select>
        <span class="match" title="${m === 'first' ? '1st choice' : m === 'second' ? '2nd choice' : m === 'third' ? '3rd choice' : m === 'neither' ? 'Not one of their choices' : ''}">${m === 'first' ? '1st' : m === 'second' ? '2nd' : m === 'third' ? '3rd' : m === 'neither' ? icon('alert', 'sm') : ''}</span>
      </span>
      </label>
    </div>`;
  }).join('');
  const draw = () => {
    const c = cls();
    const scroll = back.querySelector('.choice-list')?.scrollTop || 0;
    back.innerHTML = `
      <div class="modal wide${drawn ? ' still' : ''}" role="dialog" aria-modal="true" aria-label="Roles">
        <h2>Roles · ${esc(c.name)}</h2>
        <p class="hint">Choices are private. Random groups use them with the Roles rule. With exactly three roles, picking the first two fills the third. Crew role is the job you assign for Crews.</p>
        <div class="choices-summary">${summary(c)}</div>
        <div class="checklist-tools"><input type="search" placeholder="Filter names" aria-label="Filter names" value="${esc(q)}"></div>
        <div class="choice-head"><span>Student</span><span>1st choice</span><span>2nd choice</span><span>3rd choice</span><span>Crew role</span></div>
        <div class="choice-list">${rows(c) || '<p class="hint">No students in this class yet.</p>'}</div>
        <footer>

          <span class="spacer"></span><button type="button" class="primary" data-m="done">Done</button></footer>
      </div>`;
    back.querySelector('.choice-list').scrollTop = scroll;
    drawn = true;
  };
  let drawn = false;
  draw();
  document.body.appendChild(back);
  back.addEventListener('click', e => {
    if (e.target === back || e.target.closest('[data-m="done"]')) return closeModal();
  });
  back.addEventListener('input', e => {
    if (e.target.type !== 'search') return;
    q = e.target.value.toLowerCase();
    $$('.choice-row', back).forEach(el => { el.hidden = !!q && !el.querySelector('.choice-name').textContent.toLowerCase().includes(q); });
  });
  back.addEventListener('change', e => {
    const row = e.target.closest('.choice-row');
    if (!row || e.target.tagName !== 'SELECT') return;
    const f = e.target.dataset.f, v = e.target.value || null;
    commit(k => {
      const st = k.students.find(x => x.id === row.dataset.sid);
      if (f === 'role') { st.role = v; return; }
      if (/^c[0-2]$/.test(f)) st.choices = editChoice(st.choices, Number(f[1]), v, state.roles.map(r => r.id));
    });
    draw();
    const next = f === 'c0' ? 'c1' : f === 'c1' ? 'c2' : f;
    const selector = `.choice-row[data-sid="${row.dataset.sid}"] select[data-f="`;
    (back.querySelector(selector + next + '"]:not(:disabled)') || back.querySelector(selector + f + '"]'))?.focus();
  });
  setTimeout(() => $('input[type=search]', back)?.focus(), 0);
}

/** Rename, re-code, add or remove roles (shared by every class). */
function openRolesModal() {
  modalOnClose = null;
  closeModal();
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.id = 'modal';
  const draw = () => {
    back.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-label="Roles">
        <h2>Roles</h2>
        <p class="hint">Used in every class. The short code shows next to names.</p>
        <div class="roles-edit">
          ${state.roles.map(r => `<div class="role-edit-row" data-rid="${r.id}">
            ${roleBadge(r)}
            <input type="text" data-f="name" value="${esc(r.name)}" aria-label="Role name">
            <input type="text" data-f="short" value="${esc(r.short)}" maxlength="4" aria-label="Short code" class="short">
            <button type="button" class="link" data-m="del" title="Remove role" aria-label="Remove role">${icon('trash')}</button>
          </div>`).join('')}
        </div>
        <footer><button type="button" data-m="add">${icon('plus')} Add role</button><span class="spacer"></span>
          <button type="button" class="primary" data-m="done">Done</button></footer>
      </div>`;
  };
  draw();
  document.body.appendChild(back);
  const persist = () => { save(); render(); };
  back.addEventListener('click', e => {
    if (e.target === back) return closeModal();
    const m = e.target.closest('[data-m]')?.dataset.m;
    if (m === 'done') closeModal();
    if (m === 'add') {
      if(state.roles.length>=24)return toast('Up to 24 roles can be saved.');
      const name = (prompt('Role name (for example: Editor, Sound)') || '').trim();
      if (!name) return;
      state.roles.push({ id: uid(), name, short: name.slice(0, 3).toUpperCase(), hue: ROLE_HUES[state.roles.length % ROLE_HUES.length] });
      persist(); draw();
    }
    if (m === 'del') {
      const rid = e.target.closest('[data-rid]').dataset.rid;
      const r = roleById(rid);
      const n = state.classes.reduce((a, k) => a + k.students.filter(s => s.role === rid).length, 0);
      if (!confirm(`Remove the "${r.name}" role?${n ? ` ${n} student${n === 1 ? '' : 's'} will have no role.` : ''}`)) return;
      state.roles = state.roles.filter(x => x.id !== rid);
      state.classes.forEach(k => {
        if(k.roleRule?.roles)k.roleRule.roles=k.roleRule.roles.filter(x=>x!==rid);
        k.students.forEach(s => {
          if(s.role===rid)s.role=null;
          if(s.choices?.includes(rid)) { const retained=s.choices.filter(x=>x&&x!==rid); s.choices=[retained[0]??null,retained[1]??null,retained[2]??null]; }
        });
      });
      undoStack=[];redoStack=[];
      persist(); draw();
    }
  });
  back.addEventListener('change', e => {
    const row = e.target.closest('[data-rid]');
    const r = row && roleById(row.dataset.rid);
    const v = e.target.value.trim();
    if (!r || !v) return;
    r[e.target.dataset.f] = e.target.dataset.f === 'short' ? v.toUpperCase().slice(0, 4) : v;
    persist(); draw();
  });
}

function openFrontModal(rid) {
  const c = cls();
  const r = c.rules.find(r => r.id === rid);
  if (!r) return;
  openChecklist({
    title: 'Who should sit near the front?',
    items: c.students.map(s => ({ id: s.id, name: s.name, checked: r.students.includes(s.id) })),
    onSave: ids => commit(k => { k.rules.find(x => x.id === rid).students = ids; }),
  });
}

function addLabel(name) {
  const c = cls();
  if (c.labels.some(l => l.name.toLowerCase() === name.toLowerCase())) return toast('That label already exists');
  const l = { id: uid(), name, hue: LABEL_HUES[c.labels.length % LABEL_HUES.length], enabled: true, dir: 'out' };
  commit(k => k.labels.push(l));
  openLabelModal(l.id);
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
  return Promise.resolve();
}

/* ---------------- Events: clicks & inputs ---------------- */

document.addEventListener('click', e => {
  if (e.target.id === 'rulesDrawer') { rulesOpen = false; return render(); }   // click outside the panel
  const el = e.target.closest('[data-act]');
  if (el && !el.disabled && actions[el.dataset.act]) actions[el.dataset.act](el, e);
});

document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'className') {
    const v = t.value.trim();
    if (v) commit(c => { c.name = v; });
  } else if (t.id === 'groupMode') {
    commit(c => { c.groupConfig.mode = t.value; });
  } else if (t.id === 'groupN') {
    const n = Math.max(1, Math.min(99, parseInt(t.value, 10) || 1));
    commit(c => { c.groupConfig.n = n; });
  } else if (t.id === 'addRule' && t.value.startsWith('label:')) {
    const name = t.value.slice(6) || (prompt('Label name (for example: On camera, Director, Needs support)') || '').trim();
    t.value = '';
    if (name) addLabel(name);
  } else if (t.id === 'addRule' && t.value) {
    const r = newRule(t.value, cls());
    commit(c => c.rules.push(r));
    if (r.type === 'apart' || r.type === 'together') { pickRule = r.id; render(); }
    if (r.type === 'front') openFrontModal(r.id);
  } else if (t.classList.contains('group-name')) {
    const v = t.value.trim();
    commit(c => { const g = c[t.dataset.list || 'groups'].find(g => g.id === t.dataset.gid); if (g && v) g.name = v; });
  }
});

// Remember which fold-away sections are open ('toggle' doesn't bubble, so listen in capture).
document.addEventListener('toggle', e => {
  const key = e.target.dataset && e.target.dataset.fold;
  if (key && e.target.isConnected && state.folds[key] !== e.target.open) { state.folds[key] = e.target.open; }
}, true);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#modal')) return closeModal();
    if (pickRule) { pickRule = null; rulesOpen = true; return render(); }
    if (rulesOpen) { rulesOpen = false; return render(); }
    if (document.body.classList.contains('presenting')) return document.body.classList.remove('presenting');
  }
  if ($('#modal')) return;
  if (e.target.closest('input, textarea, select')) return;
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if (state.view !== 'seats') return;
  if ((e.key === 'Delete' || e.key === 'Backspace') && selected.size) { e.preventDefault(); actions['delete-desks'](); }
  if (mod && e.key.toLowerCase() === 'c' && selected.size) { e.preventDefault(); actions['copy-desks'](); }
  if (mod && e.key.toLowerCase() === 'v') { e.preventDefault(); actions['paste-desks'](); }
  if (mod && e.key.toLowerCase() === 'a') { e.preventDefault(); selected = new Set(cls().desks.map(d => d.id)); syncSelection(); }
});

/* ---------------- Drag & drop: students ---------------- */

let dragData = null;
let lastStudentDrag = { sid: null, until: 0 };

document.addEventListener('dragstart', e => {
  const el = e.target.closest('[data-sid][draggable]');
  if (!el) return;
  dragData = { sid: el.dataset.sid, from: el.dataset.from || null };
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', dragData.sid);
  requestAnimationFrame(() => el.classList.add('dragging'));
});
function endStudentDrag() {
  if (dragData) lastStudentDrag = { sid: dragData.sid, until: Date.now() + 250 };
  dragData = null;
  $$('.dragging, .over').forEach(el => el.classList.remove('dragging', 'over'));
}
document.addEventListener('dragend', endStudentDrag);
document.addEventListener('dragover', e => {
  const zone = dragData && e.target.closest('[data-drop]');
  if (!zone) return;
  if (zone.dataset.drop === 'desk' && zone.classList.contains('inactive')) return;
  e.preventDefault();
  $$('.over').forEach(el => { if (el !== zone) el.classList.remove('over'); });
  zone.classList.add('over');
});
document.addEventListener('drop', e => {
  const zone = dragData && e.target.closest('[data-drop]');
  if (!zone) return;
  e.preventDefault();
  const { sid, from } = dragData;
  const kind = zone.dataset.drop;
  // The drop may re-render and detach the source before dragend bubbles.
  endStudentDrag();

  if (kind === 'group' || kind === 'unassigned') {
    const targetChip = e.target.closest('.chip');
    commit(c => {
      const list = c[zone.dataset.list || 'groups'];
      const src = list.find(g => g.studentIds.includes(sid));
      const dst = kind === 'group' ? list.find(g => g.id === zone.dataset.gid) : null;
      const other = targetChip && targetChip.dataset.sid !== sid ? targetChip.dataset.sid : null;
      if (dst && other && src && src !== dst) {
        // Dropped on a classmate in another group: swap the two.
        src.studentIds[src.studentIds.indexOf(sid)] = other;
        dst.studentIds[dst.studentIds.indexOf(other)] = sid;
        return;
      }
      if (src) src.studentIds = src.studentIds.filter(id => id !== sid);
      if (dst) {
        const at = other ? dst.studentIds.indexOf(other) : -1;
        at >= 0 ? dst.studentIds.splice(at, 0, sid) : dst.studentIds.push(sid);
      }
    });
  } else if (kind === 'desk') {
    commit(c => {
      const desk = c.desks.find(d => d.id === zone.dataset.did);
      if (!desk || !desk.active || desk.studentId === sid) return;
      const displaced = desk.studentId;
      c.desks.forEach(d => { if (d.studentId === sid) d.studentId = null; });
      desk.studentId = sid;
      if (displaced) {
        const srcDesk = from && c.desks.find(d => d.id === from);
        if (srcDesk) srcDesk.studentId = displaced;   // swap seats
      }
    });
  } else if (kind === 'pool') {
    commit(c => c.desks.forEach(d => { if (d.studentId === sid) d.studentId = null; }));
  }
});

/* ---------------- Pointer: move desks & box-select ---------------- */

document.addEventListener('pointerdown', e => {
  if (e.button !== 0 || state.view !== 'seats') return;
  const canvas = e.target.closest('#canvas');
  if (!canvas) return;
  if (e.target.closest('.seat-name')) return;
  const deskEl = e.target.closest('.desk');
  const c = cls();
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX, sy = e.clientY;

  if (deskEl) {
    const id = deskEl.dataset.did;
    if (e.shiftKey || e.metaKey) {
      selected.has(id) ? selected.delete(id) : selected.add(id);
      syncSelection();
      return;
    }
    if (!selected.has(id)) { selected = new Set([id]); syncSelection(); }
    const before = JSON.stringify(c);
    const maxX = canvas.offsetWidth - DW - 2, maxY = canvas.offsetHeight - DH - 2;
    const moving = c.desks.filter(d => selected.has(d.id)).map(d => ({ d, x: d.x, y: d.y, el: $(`.desk[data-did="${d.id}"]`) }));
    let moved = false;
    const onMove = ev => {
      const dx = (ev.clientX - sx) / canvasScale, dy = (ev.clientY - sy) / canvasScale;
      if (!moved && Math.hypot(dx, dy) * canvasScale < 4) return;
      moved = true;
      for (const m of moving) {
        m.d.x = Math.min(maxX, Math.max(0, snap(m.x + dx)));
        m.d.y = Math.min(maxY, Math.max(FRONT_H, snap(m.y + dy)));
        m.el.style.left = m.d.x + 'px';
        m.el.style.top = m.d.y + 'px';
      }
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      if (moved) { pushUndo(c, before); save(); render(); }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return;
  }

  // Box select on empty canvas
  e.preventDefault();
  const additive = e.shiftKey || e.metaKey;
  const base = additive ? new Set(selected) : new Set();
  const box = document.createElement('div');
  box.className = 'marquee';
  canvas.appendChild(box);
  const x0 = (sx - rect.left) / canvasScale, y0 = (sy - rect.top) / canvasScale;
  const onMove = ev => {
    const r = canvas.getBoundingClientRect();
    const x1 = (ev.clientX - r.left) / canvasScale, y1 = (ev.clientY - r.top) / canvasScale;
    const L = Math.min(x0, x1), T = Math.min(y0, y1), W = Math.abs(x1 - x0), H = Math.abs(y1 - y0);
    Object.assign(box.style, { left: L + 'px', top: T + 'px', width: W + 'px', height: H + 'px' });
    selected = new Set(base);
    c.desks.forEach(d => {
      if (d.x < L + W && d.x + DW > L && d.y < T + H && d.y + DH > T) selected.add(d.id);
    });
    syncSelection();
  };
  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    box.remove();
    syncSelection();
  };
  selected = new Set(base);
  syncSelection();
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
});

// On the seating chart, clicking a seated name (without dragging) selects its desk.
document.addEventListener('click', e => {
  if (pickRule || state.view !== 'seats') return;
  const el = e.target.closest('#canvas .seat-name');
  if (!el) return;
  const id = el.dataset.from;
  if (e.shiftKey || e.metaKey) selected.has(id) ? selected.delete(id) : selected.add(id);
  else selected = new Set([id]);
  syncSelection();
});

// While picking for a keep-apart/together rule, a click on any student opens their popup.
document.addEventListener('click', e => {
  if (!pickRule) return;
  const el = e.target.closest('#main .chip, #main .seat-name, .pool .chip');
  if (!el) return;
  e.preventDefault();
  e.stopPropagation();
  const rid = pickRule;
  pickRule = null;
  render();
  openPairModal(rid, el.dataset.sid);
}, true);


load();
render();
