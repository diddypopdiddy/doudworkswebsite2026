/* Standalone practice pages. Each simulator owns its two sessions and checks
   the student's actions against the actual files or equipment. */
(() => {
  'use strict';
  function make(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  window.PracticeTutorial = function ({ count, switchSession }) {
    const modes = make('div', 'pt-modes');
    modes.setAttribute('role', 'group');
    modes.setAttribute('aria-label', 'Practice mode');
    const panel = make('aside', 'pt-coach');
    panel.setAttribute('aria-label', 'Tutorial');
    panel.hidden = true;
    const message = make('div', 'pt-message');
    message.setAttribute('role', 'status');
    message.setAttribute('aria-atomic', 'true');
    const number = make('span', 'pt-number');
    const title = make('strong', 'pt-title');
    const note = make('span', 'pt-note');
    message.append(number, title, note);
    const back = make('button', 'pt-back', 'Back to Explore');
    back.type = 'button';
    back.onclick = () => select(false);
    panel.append(message, back);
    let active = false, target, destination;

    function clear() {
      target?.removeAttribute('data-pt-target');
      destination?.removeAttribute('data-pt-drop');
      target = destination = null;
    }
    function show(step, instruction, hint, next, drop) {
      if (!active) return;
      const done = step > count;
      const changed = panel.dataset.step !== String(step);
      panel.dataset.step = String(step);
      panel.style.setProperty('--done', Math.min(100, 100 * (step - 1) / count) + '%');
      const label = done ? 'Tutorial complete' : 'Step ' + step + ' of ' + count;
      if (number.textContent !== label) number.textContent = label;
      if (title.textContent !== instruction) title.textContent = instruction;
      if (note.textContent !== hint) note.textContent = hint;
      back.hidden = !done;
      if (target === next && destination === drop && !changed) return;
      clear();
      target = next;
      destination = drop;
      target?.setAttribute('data-pt-target', '');
      destination?.setAttribute('data-pt-drop', '');
      if (changed || next) requestAnimationFrame(() => {
        if (!active || target !== next) return;
        const anchor = done ? panel : next?.querySelector('.w11-label') || next?.closest('.lv-mix') || next;
        if (!anchor?.isConnected) return;
        const r = anchor.getBoundingClientRect();
        const monitor = next?.closest('.lv-dock') && document.querySelector('.lv-pane:last-child');
        const sticky = monitor && getComputedStyle(monitor).position === 'sticky' ? monitor.offsetHeight : 0;
        if (r.left < 0 || r.right > innerWidth || r.top < panel.offsetHeight + sticky || r.bottom > innerHeight)
          anchor.scrollIntoView({ block:sticky ? 'end' : 'center', inline:'nearest' });
      });
    }
    const buttons = ['Explore', 'Tutorial'].map((label, i) => {
      const button = make('button', '', label);
      button.type = 'button';
      button.dataset.mode = label.toLowerCase();
      button.setAttribute('aria-pressed', String(!i));
      button.onclick = () => select(!!i);
      modes.append(button);
      return button;
    });
    function select(tutorial, write = true) {
      if (tutorial === active) return;
      active = tutorial;
      clear();
      panel.hidden = !active;
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(active === !!i)));
      switchSession(active);
      if (write) {
        const url = new URL(location.href);
        if (active) url.searchParams.set('mode', 'tutorial');
        else url.searchParams.delete('mode');
        // Some browsers restrict changing the query of an offline file.
        try { history.replaceState(null, '', url.href); } catch {}
        buttons[+active].focus({ preventScroll:true });
      }
    }
    return { modes, panel, show, get active() { return active; },
      start() { select(new URLSearchParams(location.search).get('mode') === 'tutorial', false); } };
  };
})();
