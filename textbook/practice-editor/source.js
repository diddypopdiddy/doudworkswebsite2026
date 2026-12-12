// Source marks belong to media, never timeline history.
(function () {
  'use strict';

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function named(node, label) {
    node.title = label;
    node.setAttribute('aria-label', label);
    return node;
  }
  function button(cls, label, content, action) {
    const node = named(element('button', cls), label);
    node.type = 'button';
    node.append(content);
    node.addEventListener('click', action);
    return node;
  }
  function glyph(path) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('class', 'nle-ico');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path d="' + path + '"/>';
    return svg;
  }

  window.attachSource = function attachSource(editor) {
    if (editor.source) return editor.source;
    const { root, ui, fps } = editor;
    const timeline = ui.upper.querySelector('.nle-viewer');
    const timelineBar = timeline.querySelector('.nle-ptb');
    const monitors = element('div', 'rv-monitors');
    const panel = element('section', 'nle-panel rv-source');
    panel.setAttribute('aria-label', 'Source viewer');
    timeline.before(monitors);
    monitors.append(panel, timeline);

    const events = new AbortController();
    const originals = new Map();
    function listen(node, name, action, capture = false) {
      node.addEventListener(name, action, { signal: events.signal, capture });
    }
    // Each lesson and practice mode has its own transport and marks.
    function wrap(key, fn) {
      const before = editor[key];
      const after = fn(before.bind(editor));
      originals.set(key, { before, after });
      editor[key] = after;
    }
    const positions = new WeakMap();
    const idle = () => ({ frame: 0, first: null, last: null });
    let media = null, player = null, pos = idle(), frames = 0;
    let active = 'source', single = false, loop = false, speed = 0, animation = 0;
    let error = false, zoom = 'fit', waveform = false;
    const textbook = window.Textbook;
    const transportPair = { stop() { stop(); editor.stop(); } };
    textbook.players.add(transportPair);
    const tc = n => window.PracticeEditor.timecode(n / fps, fps, 0);
    const first = () => pos.first ?? 0;
    const last = () => pos.last ?? frames - 1;
    const playable = () => !error && frames > 0;
    const videoOrAudio = () => player && media.kind !== 'image';
    const length = m => Math.round((m.kind === 'image' ? editor.still : m.duration || 0) * fps);
    function getState() {
      return {
        active, mediaId: media?.id ?? null, position: pos.frame / fps,
        inPoint: pos.first === null ? null : pos.first / fps,
        outPoint: pos.last === null ? null : pos.last / fps,
        duration: frames / fps, rangeDuration: (last() + 1 - first()) / fps,
        playing: !!speed, rate: speed, loop, ready: playable(), single: monitors.classList.contains('rv-single')
      };
    }
    function notify(reason) {
      root.dispatchEvent(new CustomEvent('sourcechange', { detail: { reason, ...getState() }, bubbles: true }));
    }

    const bar = element('div', 'nle-ptb');
    const duration = element('span', 'nle-tc rv-duration');
    const current = element('span', 'nle-tc rv-current');
    current.title = 'Source timecode';
    const title = element('span', 'nle-ell rv-clip');
    const fit = ui.fitBtn.cloneNode(true);
    fit.title = 'Source viewer zoom';
    fit.addEventListener('click', () => {
      const r = fit.getBoundingClientRect();
      editor.showMenu(r.left, r.bottom, ['fit', 0.25, 0.5, 1, 2].map(z => {
        const label = z === 'fit' ? 'Fit' : (z * 100) + '%';
        return { label, checked: zoom === z, action() {
          zoom = z;
          fit.firstChild.textContent = label;
          scale();
        } };
      }));
    });
    const name = button('rv-clip-menu', 'Choose a source clip', title, () => {
      const r = name.getBoundingClientRect();
      editor.showMenu(r.left, r.bottom, editor.media.map(m => ({
        label: m.name, checked: m === media, action: () => open(m.id)
      })));
    });
    name.append(glyph('M5 6.5 8 9.5l3-3'));
    const srcLabel = element('span', 'rv-label', 'Source');
    const showWave = button('nle-ib rv-wave-toggle', 'Show source audio waveform',
      glyph('M2 7v2m2-4v6m2-9v12m2-8v4m2-6v8m2-7v6m2-4v2'), () => {
        waveform = !waveform;
        drawAudio();
      });
    showWave.dataset.source = 'wave';
    bar.append(srcLabel, fit, duration, name, current, showWave);

    // Q and the small-screen switch always address the same active monitor.
    const switchButtons = [];
    const modeButtons = [];
    [bar, timelineBar].forEach((header, i) => {
      const target = i ? 'source' : 'timeline';
      const toggle = button('rv-switch', 'Switch to ' + target + ' viewer (Q)', i ? 'Source' : 'Timeline',
        () => { activate(target); root.focus({ preventScroll: true }); });
      toggle.append(glyph('M2 8h11m-3-3 3 3-3 3'));
      header.prepend(toggle);
      switchButtons.push(toggle);
      const mode = button('nle-ib rv-mode', 'Single viewer mode', glyph('M1.5 3h13v10h-13zM8 3v10'), () => {
        single = !single;
        layout();
        root.focus({ preventScroll: true });
      });
      header.append(mode);
      modeButtons.push(mode);
    });

    const canvas = element('div', 'rv-stage');
    canvas.dataset.source = 'canvas';
    canvas.title = 'Drag the source range to a track or the timeline viewer';
    const status = element('div', 'rv-status');
    status.setAttribute('role', 'status');
    const wave = element('canvas', 'rv-wave');
    wave.setAttribute('aria-hidden', 'true');
    const waveCursor = element('div', 'rv-wave-head');
    const audioDisplay = element('div', 'rv-wave-display');
    audioDisplay.title = 'Drag to scrub the source waveform';
    audioDisplay.append(wave, waveCursor);
    canvas.append(audioDisplay, status);

    const scrub = named(element('div', 'nle-scrub rv-scrub'), 'Scrub source clip');
    scrub.dataset.source = 'scrub';
    scrub.setAttribute('role', 'slider');
    scrub.setAttribute('aria-valuemin', '0');
    scrub.tabIndex = 0;
    const track = element('div', 'rv-rail');
    const selection = element('div', 'nle-scrub-range');
    const head = element('div', 'nle-scrub-head');
    track.append(element('div', 'nle-scrub-line'), selection, head);
    scrub.append(track);

    // Share the timeline's transport artwork, with independent playback and marks.
    const transport = timeline.querySelector('.nle-transport').cloneNode(true);
    const controls = {};
    const actions = {
      back: () => go(pos.frame - 1), next: () => go(pos.frame + 1),
      home: () => go(0), reverse: () => play(-1), stop, play: togglePlay,
      end: () => go(frames - 1), loop: () => { loop = !loop; update('loop'); },
      in: () => mark('in'), out: () => mark('out'), clear: () => clear(),
      range: () => play(1, true)
    };
    const playRange = button('nle-ib rv-range', 'Play source In to Out',
      glyph('M4 3H2v10h2m8-10h2v10h-2M6 4.5v7L11 8z'), actions.range);
    playRange.dataset.source = 'range';
    controls.range = playRange;
    function bindGroup(selector, keys) {
      const group = transport.querySelector(selector);
      group.querySelectorAll('button').forEach((b, i) => {
        const key = keys[i];
        b.dataset.source = key;
        named(b, 'Source ' + b.title);
        b.addEventListener('click', actions[key]);
        controls[key] = b;
      });
    }
    bindGroup('.nle-tp-jog', ['back', 'next']);
    bindGroup('.nle-tp-c', ['home', 'reverse', 'stop', 'play', 'end', 'loop']);
    bindGroup('.nle-tp-r', ['in', 'out', 'clear']);
    transport.querySelector('.nle-tp-jog').append(playRange);
    panel.append(bar, canvas, scrub, transport);

    function layout() {
      if (!monitors.clientWidth) return;
      const compact = monitors.clientWidth < 680;
      const one = compact || single;
      monitors.classList.toggle('rv-single', one);
      panel.hidden = one && active !== 'source';
      timeline.hidden = one && active !== 'timeline';
      switchButtons.forEach(b => { b.hidden = !one; });
      modeButtons.forEach((b, i) => {
        b.hidden = compact || (!i && !one);
        b.setAttribute('aria-pressed', String(single));
        named(b, single ? 'Show both viewers' : 'Single viewer mode');
      });
      panel.classList.toggle('rv-active', active === 'source');
      timeline.classList.toggle('rv-active', active === 'timeline');
      monitors.dataset.active = active;
      editor._layoutViewer();
    }
    function resetLayout() {
      single = false;
      waveform = false;
      zoom = 'fit';
      fit.firstChild.textContent = 'Fit';
      drawAudio();
      scale();
      layout();
    }
    const observer = new ResizeObserver(layout);
    observer.observe(monitors);

    function activate(which) {
      if (which === 'source') {
        if (editor.playing) editor.stop();
        if (media && editor.poolSel !== media.id) {
          editor.poolSel = media.id;
          editor.renderPool();
          editor._scheduleChecks();
        }
      } else stop();
      if (active !== which) {
        active = which;
        layout();
        notify('focus');
      }
    }
    function scale() {
      if (!player || media.kind === 'audio') return;
      const fitMode = zoom === 'fit';
      player.style.width = fitMode ? '' : (media.width || player.videoWidth || player.naturalWidth) * zoom + 'px';
      player.style.height = fitMode ? '' : (media.height || player.videoHeight || player.naturalHeight) * zoom + 'px';
    }
    function drawAudio() {
      const peaks = media?.peaks;
      const audio = media?.kind === 'audio';
      showWave.hidden = !peaks?.length || audio;
      showWave.setAttribute('aria-pressed', waveform);
      showWave.classList.toggle('on', waveform);
      audioDisplay.classList.toggle('rv-audio', audio);
      audioDisplay.hidden = !peaks?.length || (!audio && !waveform);
      if (audioDisplay.hidden) return;
      wave.width = 1200;
      wave.height = 240;
      const ctx = wave.getContext('2d');
      ctx.fillStyle = '#85c7a0';
      for (let x = 0; x < wave.width; ++x) {
        let p = 0;
        const to = Math.ceil((x + 1) * peaks.length / wave.width);
        for (let i = Math.floor(x * peaks.length / wave.width); i < to; ++i) p = Math.max(p, peaks[i]);
        const h = Math.max(2, Math.sqrt(p) * 232);
        ctx.fillRect(x, (wave.height - h) / 2, 1, h);
      }
    }
    function clock() {
      const text = tc(pos.frame);
      current.textContent = text;
      head.style.left = 100 * pos.frame / Math.max(1, frames - 1) + '%';
      waveCursor.style.left = head.style.left;
      scrub.setAttribute('aria-valuenow', pos.frame);
      scrub.setAttribute('aria-valuetext', text);
    }
    function update(reason) {
      const marked = pos.first != null || pos.last != null;
      const span = last() + 1 - first();
      duration.textContent = tc(span);
      duration.title = marked ? 'Marked duration' : 'Source duration';
      duration.classList.toggle('marked', marked);
      selection.hidden = !marked;
      selection.style.left = (100 * first() / (frames || 1)) + '%';
      selection.style.width = (100 * span / (frames || 1)) + '%';
      selection.title = 'In ' + tc(first()) + '   Out ' + tc(last()) + '   Duration ' + tc(span);
      scrub.title = marked ? selection.title : 'Drag to scrub source';
      scrub.setAttribute('aria-valuemax', Math.max(0, frames - 1));
      scrub.setAttribute('aria-disabled', !playable());
      for (const b of Object.values(controls)) b.disabled = !playable();
      for (const [key, on] of Object.entries({
        in: pos.first != null, out: pos.last != null, play: speed > 0, reverse: speed < 0, loop
      })) {
        controls[key].classList.toggle('on', on);
        controls[key].setAttribute('aria-pressed', String(on));
      }
      controls.play.classList.toggle('rv-paused-icon', speed > 0);
      controls.clear.disabled = !marked;
      clock();
      if (reason) notify(reason);
    }
    function stop() {
      if (!speed) return;
      cancelAnimationFrame(animation);
      speed = 0;
      if (videoOrAudio()) player.pause();
      update('stop');
    }
    function move(n, seekMedia = true) {
      pos.frame = Math.min(Math.max(0, Math.round(n)), Math.max(0, frames - 1));
      if (seekMedia && videoOrAudio()) player.currentTime = pos.frame / fps;
      clock();
    }
    function go(n) {
      if (!playable() || !Number.isFinite(n)) return;
      activate('source');
      stop();
      move(n);
      notify('seek');
    }
    function mark(edge) {
      if (!playable()) return;
      activate('source');
      if (edge === 'in') {
        pos.first = pos.frame;
        if (last() < first()) pos.last = null;
      } else {
        pos.last = pos.frame;
        if (last() < first()) pos.first = null;
      }
      update(edge);
    }
    function clear(edge) {
      if (edge !== 'in') pos.last = null;
      if (edge !== 'out') pos.first = null;
      update('clear');
    }
    function togglePlay() {
      if (speed) stop();
      else play();
    }
    // Browser media drives forward playback. Reverse and stills advance by frame.
    function play(rate = 1, range = false) {
      if (!playable()) return;
      textbook.stopPlayers(transportPair);
      activate('source');
      if (!range && Math.sign(rate) === Math.sign(speed)) rate = Math.sign(speed) * Math.min(8, Math.abs(speed) * 2);
      stop();
      const playFrom = range || loop ? first() : 0;
      const playThrough = range || loop ? last() : frames - 1;
      if (range || pos.frame < playFrom || pos.frame > playThrough ||
          (rate > 0 ? pos.frame >= playThrough : pos.frame <= playFrom)) move(rate > 0 ? playFrom : playThrough);
      speed = rate;
      const native = videoOrAudio() && rate > 0;
      const target = player;
      let start = performance.now(), origin = pos.frame;
      function resume() {
        if (!native) return;
        target.playbackRate = speed;
        target.play().catch(err => {
          if (err.name === 'AbortError' || target !== player || speed !== rate) return;
          stop();
          editor.toast('Could not play this source. Check the media file.');
        });
      }
      function tick(now) {
        if (!speed || target !== player) return;
        const next = native ? Math.floor(player.currentTime * fps) :
          origin + Math.trunc(Math.max(0, now - start) * speed * fps / 1000);
        if (next < playFrom || next > playThrough || (native && player.ended)) {
          if (!loop) {
            move(speed > 0 ? playThrough : playFrom);
            stop();
            return;
          }
          origin = speed > 0 ? playFrom : playThrough;
          start = now;
          move(origin);
          resume();
        } else if (next !== pos.frame) move(next, !native);
        animation = requestAnimationFrame(tick);
      }
      update('play');
      resume();
      animation = requestAnimationFrame(tick);
    }
    function unload() {
      stop();
      if (!player) return;
      player.remove();
      player.removeAttribute('src');
      if (videoOrAudio()) player.load();
      player = null;
    }
    function load(m, reason) {
      unload();
      media = m;
      frames = m ? length(m) : 0;
      error = !!m?.offline;
      pos = positions.get(m) || idle();
      if (m) positions.set(m, pos);
      title.textContent = m?.name || 'Choose a clip';
      name.title = m?.name || 'Choose a source clip';
      status.textContent = m ? '' : 'Double-click a clip in the Media Pool.';
      drawAudio();
      if (m) {
        const src = player = document.createElement(m.kind === 'image' ? 'img' : m.kind);
        src.draggable = false;
        src.setAttribute('aria-label', m.name);
        if (videoOrAudio()) {
          src.preload = 'auto';
          src.playsInline = true;
        }
        function ready() {
          if (player !== src) return;
          if (!frames && Number.isFinite(src.duration)) {
            m.duration = editor.fr(src.duration);
            frames = length(m);
          }
          scale();
          if (!speed) move(pos.frame);
          if (m.kind === 'audio' && audioDisplay.hidden) status.textContent = 'Audio · ' + m.name;
          update('ready');
        }
        src.addEventListener(videoOrAudio() ? 'loadedmetadata' : 'load', ready);
        src.addEventListener('error', () => {
          if (src !== player) return;
          stop();
          error = true;
          status.textContent = 'Media offline. Check the source file.';
          update('error');
        });
        // The textbook treats audio elements in the document as independent
        // listening examples. Keep this player detached like timeline audio.
        if (m.kind !== 'audio') canvas.prepend(src);
        src.src = m.src;
        scale();
      }
      update(reason);
    }
    function open(id = editor.poolSel) {
      const m = editor.mediaById(id);
      if (!m) { editor.toast('Select a clip in the Media Pool first.'); return false; }
      stop();
      if (m !== media || error || m.name !== title.textContent) load(m, null);
      activate('source');
      root.focus({ preventScroll: true });
      notify('open');
      return true;
    }
    function edit(op) {
      if (!playable()) return false;
      return editor.editOp(op, { type: 'media', media });
    }
    // The marked Out frame is inclusive. The engine expects an exclusive end.
    function withMarks(payload) {
      if (payload.type !== 'media' || payload.range) return payload;
      const p = positions.get(payload.media);
      if (p?.first == null && p?.last == null) return payload;
      return { ...payload, range: {
        start: (p.first ?? 0) / fps,
        end: (p.last == null ? length(payload.media) : p.last + 1) / fps
      } };
    }
    wrap('previewSource', () => open);
    wrap('_isDouble', original => key => {
      const double = original(key);
      if (!double || !key.startsWith('pool')) return double;
      open(key.slice(4));
      return false; // continue pool selection/drag instead of appending
    });
    wrap('_beginDrag', original => (event, payload) => original(event, withMarks(payload)));
    wrap('editOp', original => (op, payload) => {
      const result = original(op, withMarks(payload));
      if (result) {
        activate('timeline');
        notify('edit');
      }
      return result;
    });
    wrap('editFromPool', original => op => editor.poolSel || !media ? original(op) : edit(op));
    wrap('_performDrop', original => (target, payload, kind) => {
      original(target, payload, kind);
      if (target.type === 'clip') {
        activate('timeline');
        notify('edit');
      }
    });
    wrap('play', original => (...args) => {
      textbook.stopPlayers(transportPair);
      activate('timeline');
      return original(...args);
    });
    // A lesson take or local recording may finish decoding after it opens.
    wrap('renderTimeline', original => (...args) => {
      if (media?.peaks?.length && !error &&
          (media.kind === 'audio' ? audioDisplay.hidden : showWave.hidden)) {
        status.textContent = '';
        drawAudio();
      }
      return original(...args);
    });
    wrap('_onKey', original => event => {
      const key = event.key.toLowerCase();
      if (event.ctrlKey || event.metaKey || editor._addingTrack || event.target.matches('input,select,textarea,[contenteditable]') ||
          (event.target.tagName === 'BUTTON' && (key === ' ' || key === 'enter'))) return original(event);
      const step = event.shiftKey ? fps : 1;
      const keys = {
        ' ': togglePlay, j: actions.reverse, k: stop, l: () => play(),
        arrowleft: () => go(pos.frame - step), arrowright: () => go(pos.frame + step),
        home: actions.home, end: actions.end,
        i: event.altKey ? () => clear('in') : event.shiftKey ? () => go(first()) : actions.in,
        o: event.altKey ? () => clear('out') : event.shiftKey ? () => go(last()) : actions.out,
        x: event.altKey ? actions.clear : null
      };
      const action = key === 'q' ? () => activate(active === 'source' ? 'timeline' : 'source') :
        active === 'source' ? keys[key] : null;
      if (!action) return original(event);
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat || key.startsWith('arrow')) action();
    });
    function target(event) {
      if (event.target.closest('.rv-switch, .rv-mode')) return;
      if (panel.contains(event.target)) activate('source');
      else if (timeline.contains(event.target) || ui.tl.contains(event.target)) activate('timeline');
    }
    listen(root, 'pointerdown', target, true);
    listen(root, 'focusin', target);
    // A mouse click should leave Space bound to playback. Tab still reaches every button.
    listen(monitors, 'pointerdown', event => {
      if (!event.button && event.target.closest('.nle-transport button')) event.preventDefault();
    });
    listen(root, 'media:remove', () => {
      if (media && !editor.media.includes(media)) load(editor.media[0] || null, 'load');
    });
    listen(root, 'media:open', stop);
    listen(document, 'visibilitychange', () => { if (document.hidden) stop(); });
    listen(canvas, 'pointerdown', e => {
      if (e.button || !playable() || audioDisplay.contains(e.target)) return;
      e.preventDefault();
      editor._beginDrag(e, { type: 'media', media });
    });
    function startSeek(e) {
      if (e.button || !playable()) return;
      e.preventDefault();
      const rect = track.getBoundingClientRect();
      const seek = ev => go((ev.clientX - rect.left) / rect.width * (frames - 1));
      seek(e);
      editor._drag(seek, () => {});
    }
    listen(scrub, 'pointerdown', startSeek);
    listen(audioDisplay, 'pointerdown', startSeek);

    function destroy() {
      textbook.players.delete(transportPair);
      events.abort();
      observer.disconnect();
      unload();
      originals.forEach(({ before, after }, key) => { if (editor[key] === after) editor[key] = before; });
      timeline.hidden = false;
      timeline.classList.remove('rv-active');
      [...switchButtons, ...modeButtons].forEach(node => node.remove());
      monitors.replaceWith(timeline);
      delete editor.source;
      editor._layoutViewer();
    }
    editor.source = { open, edit, activate, play, stop, togglePlay, toggleLoop: actions.loop, mark, clear,
      seek: seconds => go(seconds * fps), getState, layout, resetLayout, destroy };
    layout();
    load(editor.mediaById(editor.poolSel) || editor.media[0] || null, 'load');
    return editor.source;
  };
})();
