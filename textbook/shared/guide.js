/* Walkthrough guide for the practice desktop and the Practice Editor.

   Three modes, picked per lesson and switchable by the student unless the lesson locks it:
     guided  "Walk me through": a yellow box and arrow point at the next thing to click, with the
             instruction in a bubble. It moves on by itself when the step is done.
     tasks   "Tasks": the checklist with hints. Each unfinished task has a Show me button that
             spotlights that one step and then gets out of the way.
     free    "Explore": no checklist and no prompts.
   The overlay never takes clicks, so the student can always click anywhere, even in guided mode.

   Lesson data (on a desktop-sim or editor-exercise block):
     guide: 'guided' | 'tasks' | 'free'    default mode (tasks when left out)
     guideLock: true                       hide the mode switch
   On each task or step:
     target: where to point. One of
       'item:S04_master.mp4'               shorthand understood by the simulator (see its find())
       '.css-selector'                     anything inside the simulator
       (ctx) => element or target          worked out from the current state
       [ { at, to, say, when }, ... ]      the first entry whose when(ctx) passes and whose
                                           element is on screen. List the later moves first,
                                           e.g. the menu item before the right-click that opens it.
                                           to: for drags, where to drop (a dashed box and path).
     say: the bubble text in guided mode (defaults to the task text)
     advance: 'click' (done when the target is clicked) or 'next' (a Next button), for tour steps
              that have no check of their own. */
(function () {
  'use strict';
  const T = window.Textbook || (window.Textbook = {});

  const MODES = [
    { id: 'guided', label: 'Walk me through', tip: 'A yellow box shows where to click next' },
    { id: 'tasks', label: 'Tasks', tip: 'Do the checklist your own way. Use Show me when stuck' },
    { id: 'free', label: 'Explore', tip: 'No checklist. Click around freely' }
  ];
  const IDLE_MS = 45000;
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function h(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* The segmented mode switch shown in each simulator's header. */
  function modeSwitch(guide) {
    const wrap = h('div', 'guide-modes');
    wrap.setAttribute('role', 'radiogroup');
    wrap.setAttribute('aria-label', 'How much help');
    const btns = MODES.map(m => {
      const b = h('button', 'guide-mode', m.label);
      b.type = 'button';
      b.title = m.tip;
      b.dataset.mode = m.id;
      b.setAttribute('role', 'radio');
      b.addEventListener('click', () => guide.setMode(m.id, true));
      wrap.append(b);
      return b;
    });
    wrap.sync = mode => btns.forEach(b => { const on = b.dataset.mode === mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    return wrap;
  }

  class Guide {
    /* o.host      element the overlay sits in (positioned; usually the simulator screen)
       o.steps()   current steps: [{ text, say, target, advance, done }]
       o.find(s)   turns a shorthand string into an element, or null
       o.context() state handed to target functions and when()
       o.mode      starting mode
       o.lock      hide the switch
       o.onMode(m) called after the mode changes (the simulator shows or hides its checklist)
       o.onManual(i) a click or Next finished a tour step
       o.coverSel  selector for things that can sit over a target (windows, menus)
       o.format(t) turns lesson text into HTML (bold, code, glossary links)
       o.coveredSay  extra line shown when the target is behind a window
       o.dropCoveredSay  extra line when the place to drop is behind a window
       o.blocker()   an open message box to answer before anything else (o.blockerSay explains)
       o.nudge(on) after a quiet spell in tasks mode, offer help (pulse the Show me buttons) */
    constructor(o) {
      this.o = o;
      this.host = o.host;
      this.mode = MODES.some(m => m.id === o.mode) ? o.mode : 'tasks';
      this.only = -1;          // Show me: spotlight just this step while in tasks mode
      this.manual = new Set(); // tour steps finished by a click or Next
      this.lastDone = null;
      this.celebrate = 0;
      this.layer = h('div', 'guide-layer');
      this.layer.setAttribute('aria-hidden', 'false');
      this.svg = document.createElementNS(SVGNS, 'svg');
      this.svg.setAttribute('class', 'guide-arrow');
      this.svg.innerHTML = '<defs><marker id="" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z"/></marker></defs><path class="guide-arrow-under"/><path class="guide-arrow-line"/><path class="guide-drag-under"/><path class="guide-drag"/>';
      const mid = 'guide-head-' + Math.random().toString(36).slice(2, 8);
      this.svg.querySelector('marker').id = mid;
      this.line = this.svg.querySelector('.guide-arrow-line');
      this.under = this.svg.querySelector('.guide-arrow-under');
      this.line.setAttribute('marker-end', 'url(#' + mid + ')');
      this.drag = this.svg.querySelector('.guide-drag');
      this.dragUnder = this.svg.querySelector('.guide-drag-under');
      this.drag.setAttribute('marker-end', 'url(#' + mid + ')');
      this.box = h('div', 'guide-box');
      this.drop = h('div', 'guide-box guide-drop');
      this.bubble = h('div', 'guide-bubble');
      this.bubble.setAttribute('role', 'status');
      this.bubble.setAttribute('aria-live', 'polite');
      this.bCount = h('span', 'guide-count');
      this.bText = h('p', 'guide-text');
      this.bSub = h('p', 'guide-sub');
      this.bNext = h('button', 'guide-btn primary', 'Next');
      this.bNext.type = 'button';
      this.bNext.addEventListener('click', () => this.finishManual(this.current));
      this.bHide = h('button', 'guide-btn', 'Hide guide');
      this.bHide.type = 'button';
      this.bHide.addEventListener('click', () => { if (this.only >= 0) { this.only = -1; this.refresh(); } else this.setMode('tasks', true); });
      const row = h('div', 'guide-row');
      row.append(this.bNext, this.bHide);
      this.bubble.append(this.bCount, this.bText, this.bSub, row);
      ['pointerdown', 'mousedown', 'click', 'dblclick', 'contextmenu', 'keydown'].forEach(t => this.bubble.addEventListener(t, e => e.stopPropagation()));
      this.layer.append(this.svg, this.drop, this.box, this.bubble);
      this.host.append(this.layer);
      this.switchEl = o.lock ? null : modeSwitch(this);
      // Tour steps that finish when their target is clicked.
      this.host.addEventListener('pointerdown', e => {
        const s = this.steps[this.current];
        if (!s || s.advance !== 'click' || !this.targetEl) return;
        if (this.targetEl.contains(e.target)) this.finishManual(this.current);
      }, true);
      this.fmt = o.format || (x => x);
      this.tick = this.tick.bind(this);
      this.setMode(this.mode, false);
    }

    setMode(mode, byStudent) {
      this.mode = mode;
      this.only = -1;
      if (this.switchEl) this.switchEl.sync(mode);
      this.host.classList.toggle('guide-on', mode === 'guided');
      if (this.o.onMode) this.o.onMode(mode, byStudent);
      this.update();
    }
    showMe(i) { if (this.mode === 'guided') return; this.only = this.only === i ? -1 : i; this.refresh(); }
    /* Let the simulator redraw its checklist (Show me labels), which then calls update(). */
    refresh() { if (this.o.onMode) this.o.onMode(this.mode, false); else this.update(); }
    finishManual(i) {
      if (i == null || i < 0 || this.manual.has(i)) return;
      this.manual.add(i);
      if (this.o.onManual) this.o.onManual(i);
      this.update();
    }
    reset() { this.manual.clear(); this.only = -1; this.lastDone = null; this.update(); }

    /* Call whenever the simulator's state may have changed. */
    update() {
      const steps = (this.o.steps() || []).map((s, i) => Object.assign({}, s, { done: !!s.done || this.manual.has(i) }));
      this.steps = steps;
      const doneCount = steps.filter(s => s.done).length;
      const before = this.lastDone;
      this.lastDone = steps.map(s => s.done);
      const justFinished = before && steps.some((s, i) => s.done && !before[i]);
      if (justFinished) { this.celebrate = performance.now(); this.resetIdle(); }
      if (this.only >= 0 && steps[this.only] && steps[this.only].done) this.only = -1;
      const firstOpen = steps.findIndex(s => !s.done);
      this.current = this.mode === 'guided' ? firstOpen : this.only;
      this.allDone = steps.length > 0 && doneCount === steps.length;
      if (this.allDone && justFinished && this.mode === 'guided') this.finishedAt = performance.now();
      this.active = steps.length > 0 && (this.mode === 'guided' ? (firstOpen >= 0 || (this.finishedAt && performance.now() - this.finishedAt < 3500)) : this.only >= 0);
      this.layer.classList.toggle('show', !!this.active);
      if (this.active) {
        const s = steps[this.current];
        this.bCount.textContent = s ? (this.mode === 'guided' ? 'Step ' + (this.current + 1) + ' of ' + steps.length : 'Show me') : 'All done';
        this.bText.innerHTML = s ? this.fmt(s.say || s.text || '') : 'All ' + steps.length + ' steps done. Nice work.';
        this.bNext.hidden = !(s && s.advance === 'next');
        this.bHide.hidden = !s;
        this.bHide.textContent = this.only >= 0 ? 'Close' : 'Hide guide';
        this.lastSub = null;
        if (!this.raf) this.raf = requestAnimationFrame(this.tick);
      }
      if (this.mode === 'tasks' && !this.allDone) this.armIdle(); else this.clearIdle();
    }

    /* After a quiet spell in tasks mode the Show me buttons pulse once to offer help. */
    armIdle() { if (!this.idleT) this.idleT = setTimeout(() => { this.idleT = 0; if (this.mode === 'tasks' && !this.allDone && this.o.nudge) this.o.nudge(true); }, IDLE_MS); }
    resetIdle() { this.clearIdle(); if (this.o.nudge) this.o.nudge(false); }
    clearIdle() { clearTimeout(this.idleT); this.idleT = 0; }

    /* ---------- finding the target */
    pick(target, ctx, depth) {
      if (target == null || depth > 4) return null;
      if (typeof target === 'function') { let r = null; try { r = target(ctx); } catch (e) { r = null; } return this.pick(r, ctx, depth + 1); }
      if (target.nodeType === 1) return visible(target) ? { el: target } : null;
      if (typeof target === 'string') {
        let el = null;
        try { el = this.o.find ? this.o.find(target) : null; } catch (e) { el = null; }
        if (!el && /^[.#[]/.test(target)) try { el = this.host.querySelector(target); } catch (e) { el = null; }
        return el && visible(el) ? { el } : null;
      }
      if (Array.isArray(target)) {
        for (const t of target) { const r = this.pick(t, ctx, depth + 1); if (r) return r; }
        return null;
      }
      if (typeof target === 'object') {
        if (target.when) { let ok = false; try { ok = !!target.when(ctx); } catch (e) { ok = false; } if (!ok) return null; }
        if (target.at == null) return { el: null, say: target.say, free: true };
        const r = this.pick(target.at, ctx, depth + 1);
        if (!r) return null;
        // A drag needs both ends on screen; otherwise fall through to the next entry.
        const to = target.to != null ? this.pick(target.to, ctx, depth + 1) : null;
        if (target.to != null && !(to && to.el)) return null;
        return { el: r.el, to: to && to.el, say: target.say || r.say };
      }
      return null;
    }

    /* ---------- drawing, once per frame while the guide is showing */
    tick() {
      this.raf = 0;
      if (!this.active || !this.host.isConnected) return;
      if (this.frame() === false) return;
      this.raf = requestAnimationFrame(this.tick);
    }
    /* Find the target and draw. Returns false once the "all done" bubble has cleared. */
    frame() {
      const s = this.steps[this.current];
      let found = null;
      if (s && s.target != null) {
        const ctx = this.o.context ? this.o.context() : null;
        found = this.pick(s.target, ctx, 0);
      }
      let el = found && found.el, blocked = null;
      // A message box the student has to answer first (o.blocker) takes over the pointer.
      if (s && this.o.blocker) { const bl = this.o.blocker(); if (bl && !(el && bl.contains(el))) { el = bl; blocked = bl; } }
      this.targetEl = el || null;
      this.dropEl = !blocked && found && found.to || null;
      this.draw(el, !s, this.dropEl);
      let sub = blocked ? this.fmt(this.o.blockerSay || 'Answer this message first.') : found && found.say ? this.fmt(found.say) : '';
      if (this.isCovered && this.o.coveredSay) sub = this.fmt(this.o.coveredSay);
      else if (this.dropCovered && this.o.dropCoveredSay) sub = this.fmt(this.o.dropCoveredSay);
      if (sub !== this.lastSub) { this.lastSub = sub; this.bSub.innerHTML = sub; this.bSub.hidden = !sub; }
      // The "all done" bubble clears itself after a moment.
      if (!s && this.finishedAt && performance.now() - this.finishedAt > 3500) { this.finishedAt = 0; this.active = false; this.layer.classList.remove('show'); return false; }
      return true;
    }

    draw(el, finished, toEl) {
      const hr = this.host.getBoundingClientRect();
      const W = hr.width, H = hr.height;
      // The part of an element you can actually see: cut to every scrolling panel around it and to the screen.
      const rectOf = e => {
        const er = e.getBoundingClientRect(), pad = 4;
        let L = er.left - pad, T = er.top - pad, R = er.right + pad, B = er.bottom + pad;
        for (let p = e.parentElement; p && p !== this.host; p = p.parentElement) {
          const cs = getComputedStyle(p);
          if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
          const pr = p.getBoundingClientRect();
          L = Math.max(L, pr.left); T = Math.max(T, pr.top); R = Math.min(R, pr.right); B = Math.min(B, pr.bottom);
        }
        const x1 = Math.max(2, L - hr.left), y1 = Math.max(2, T - hr.top), x2 = Math.min(W - 2, R - hr.left), y2 = Math.min(H - 2, B - hr.top);
        return x2 - x1 > 4 && y2 - y1 > 4 ? { x: x1, y: y1, w: x2 - x1, h: y2 - y1 } : null;
      };
      const fresh = performance.now() - this.celebrate < 650;
      this.box.classList.toggle('ok', fresh || finished);
      this.box.classList.toggle('calm', reduceMotion());
      let r = null;
      this.isCovered = false;
      if (el) {
        r = rectOf(el);
        // Scrolled out of sight inside a panel (a long file list, a tall timeline): bring it into view
        // once for this step, then leave the scrolling to the student.
        const once = this.current + '|' + (el.getAttribute('data-id') || el.getAttribute('data-key') || el.className);
        if (!r && this.scrolledFor !== once) {
          this.scrolledFor = once;
          for (let p = el.parentElement; p && p !== this.host; p = p.parentElement) {
            if (p.scrollHeight <= p.clientHeight + 1 && p.scrollWidth <= p.clientWidth + 1) continue;
            const pr = p.getBoundingClientRect(), er = el.getBoundingClientRect();
            if (er.top < pr.top || er.bottom > pr.bottom) p.scrollTop += er.top < pr.top ? er.top - pr.top - 12 : er.bottom - pr.bottom + 12;
            if (er.left < pr.left || er.right > pr.right) p.scrollLeft += er.left < pr.left ? er.left - pr.left - 24 : Math.min(er.right - pr.right + 24, er.left - pr.left - 24);
          }
          r = rectOf(el);
        }
        // Behind another window? Say so instead of pointing through it.
        this.isCovered = !!r && !!this.o.coverSel && covered(el, el.getBoundingClientRect(), this.o.coverSel);
        this.box.classList.toggle('covered', this.isCovered);
      }
      this.box.hidden = !r;
      if (r) Object.assign(this.box.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
      // Drag steps: a dashed box where to drop, and a dashed path from the item to it.
      const d = r && toEl ? rectOf(toEl) : null;
      this.drop.hidden = !d;
      this.drag.style.display = this.dragUnder.style.display = d ? '' : 'none';
      this.dropCovered = !!d && !!this.o.coverSel && covered(toEl, toEl.getBoundingClientRect(), this.o.coverSel) && !el.closest(this.o.coverSel)?.contains(toEl);
      this.drop.classList.toggle('covered', this.dropCovered);
      if (d) {
        Object.assign(this.drop.style, { left: d.x + 'px', top: d.y + 'px', width: d.w + 'px', height: d.h + 'px' });
        const a = edgePoint(r, { x: d.x + d.w / 2, y: d.y + d.h / 2 }, 3), b = edgePoint(d, { x: r.x + r.w / 2, y: r.y + r.h / 2 }, 6);
        const dd = 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ' L' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
        this.drag.setAttribute('d', dd);
        this.dragUnder.setAttribute('d', dd);
      }

      // Bubble placement: beside the box where there is room, otherwise along the bottom.
      const bw = Math.min(300, W - 24);
      this.bubble.style.width = bw + 'px';
      const bh = this.bubble.offsetHeight || 90;
      const gap = 46;
      let bx, by, side = 'none';
      if (r) {
        const room = { below: H - (r.y + r.h), above: r.y, right: W - (r.x + r.w), left: r.x };
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        // Beside small targets first, so the bubble does not sit on the icons around them.
        if (r.w < W * 0.3 && room.right >= bw + gap + 8) { side = 'right'; bx = r.x + r.w + gap; by = cy - bh / 2; }
        else if (room.below >= bh + gap + 8) { side = 'below'; bx = cx - bw / 2; by = r.y + r.h + gap; }
        else if (room.above >= bh + gap + 8) { side = 'above'; bx = cx - bw / 2; by = r.y - gap - bh; }
        else if (room.right >= bw + gap + 8) { side = 'right'; bx = r.x + r.w + gap; by = cy - bh / 2; }
        else if (room.left >= bw + gap + 8) { side = 'left'; bx = r.x - gap - bw; by = cy - bh / 2; }
        else { side = 'inside'; bx = W - bw - 12; by = H - bh - 12; }
      } else { bx = (W - bw) / 2; by = H - bh - 60; }
      bx = Math.max(12, Math.min(W - bw - 12, bx));
      by = Math.max(12, Math.min(H - bh - 12, by));
      this.bubble.style.transform = 'translate(' + Math.round(bx) + 'px,' + Math.round(by) + 'px)';
      this.bubble.classList.toggle('floating', !r);

      // Arrow from the bubble to the box.
      const showArrow = r && side !== 'inside';
      this.line.style.display = this.under.style.display = showArrow ? '' : 'none';
      this.svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      if (showArrow) {
        const bc = { x: bx + bw / 2, y: by + bh / 2 };
        const tc = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
        const from = edgePoint({ x: bx, y: by, w: bw, h: bh }, tc, 4);
        const to = edgePoint(r, bc, 7);
        const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
        const dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1;
        const bend = Math.min(26, len / 4);
        const c = { x: mx - dy / len * bend, y: my + dx / len * bend };
        const d = 'M' + from.x.toFixed(1) + ' ' + from.y.toFixed(1) + ' Q' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ' ' + to.x.toFixed(1) + ' ' + to.y.toFixed(1);
        this.line.setAttribute('d', d);
        this.under.setAttribute('d', d);
      }
    }
  }

  function visible(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none';
  }
  /* True when a window, menu or dialog (coverSel) sits over the middle of the target. */
  function covered(el, er, coverSel) {
    const x = er.left + er.width / 2, y = er.top + er.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
    const top = document.elementFromPoint(x, y);
    if (!top || top === el || el.contains(top) || top.contains(el)) return false;
    const over = top.closest(coverSel);
    return !!over && !over.contains(el);
  }
  /* Where the line from a rectangle's centre toward p leaves the rectangle, pushed out by pad. */
  function edgePoint(r, p, pad) {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const dx = p.x - cx, dy = p.y - cy;
    if (!dx && !dy) return { x: cx, y: cy };
    const sx = dx ? (r.w / 2 + pad) / Math.abs(dx) : Infinity, sy = dy ? (r.h / 2 + pad) / Math.abs(dy) : Infinity;
    const s = Math.min(sx, sy);
    return { x: cx + dx * s, y: cy + dy * s };
  }

  /* Small helper for the simulators: a Show me button for one task. */
  function showMeButton(guide, i, cls) {
    const on = guide.only === i;
    const b = h('button', 'guide-showme' + (cls ? ' ' + cls : '') + (on ? ' on' : ''), on ? 'Hide' : 'Show me');
    b.type = 'button';
    b.addEventListener('click', e => { e.stopPropagation(); guide.showMe(i); });
    return b;
  }

  T.guide = { create: o => new Guide(o), showMeButton, MODES };
})();
