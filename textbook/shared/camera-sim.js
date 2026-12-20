/* Camera practice: photo-backed controls, accessible kit and camera-specific menus.
   No real camera, microphone, persistent storage or external requests are used. */
(function () {
  'use strict';
  const T = window.Textbook,
    el = T.el;
  const names = {
    g97: 'LUMIX G97',
    fz300: 'LUMIX FZ300',
    elph180: 'PowerShot ELPH 180',
    hcx1600: 'HC-X1600',
    phone: 'Phone',
  };
  const views = {
    rear: 'Back',
    left: 'Left side',
    right: 'Right side',
    bottom: 'Bottom',
    lcd: 'LCD side',
    grip: 'Grip side',
    top: 'Top',
  };
  // Only first-use controls belong in the finder. Other working controls
  // keep their physical location and reveal their name individually.
  const basics = {
    power: 'Power', record: 'Record', play: 'Playback', menu: 'Menu',
    zoom: 'Zoom', focus: 'Focus', monitor: 'Monitor',
    cap: 'Lens cap', 'lens-cover': 'Lens cover', 'card-door': 'Card door',
    'battery-door': 'Battery door', 'battery-bay': 'Battery', 'card-slot': 'SD card',
    'card-slot-2': 'SD card 2', 'mic-cover': 'Mic cover', 'mic-socket': 'Mic input',
    'terminal-cover': 'Terminal cover', 'headphone-socket': 'Headphones',
  };
  // The model also describes passive parts (tripod mount, hot shoe, etc.).
  // Only create a tab stop for controls with a simulator action.
  const actions = new Set([...Object.keys(basics), 'shutter', 'mode', 'wb', 'exposure',
    'front-dial', 'rear-dial', 'control-dial', 'up', 'down', 'left', 'right',
    'delete', 'disp', 'lvf', 'aelock', 'focus-mode', 'set', 'auto-manu',
    'iris', 'gain', 'shutter-speed', 'nd', 'slot-select', 'exit', 'iso']);
  function controlBox(body, view, key, info) {
    // Use the lever beside the shutter, not the entire ring around it.
    if (key === 'zoom' && view === 'top' && body !== 'hcx1600')
      return { ...info, x: info.x - 4.5, y: info.y + info.h / 2 - 3, w: 6, h: 6 };
    // The closed ELPH hatch projects onto both occupants. These are the
    // separate openings measured in the open-door image.
    if (body === 'elph180' && view === 'bottom') {
      if (key === 'card-slot') return { ...info, x: 12, y: 60.5, w: 23, h: 4 };
      if (key === 'battery-bay') return { ...info, x: 12, y: 66, w: 23, h: 18 };
    }
    // Stop at the lower edge of the FZ battery, above its separate SD slot.
    if (body === 'fz300' && key === 'battery-bay') return { ...info, h: 24 };
    return info;
  }
  function available(b, key) {
    if ((b.show || []).includes(key)) return true;
    if ((b.hide || []).includes(key) || key === 'iso') return false;
    const level = b.level || (b.tasks && b.tasks.length ? 1 : 3);
    if (
      [
        'iris',
        'gain',
        'shutter-speed',
        'front-dial',
        'rear-dial',
        'focus',
        'white-balance',
        'wb',
        'nd',
      ].includes(key)
    )
      return level >= 3 || (key === 'gain' && level >= 2);
    if (['aelock', 'focus-mode', 'exposure'].includes(key)) return level >= 2;
    return true;
  }
  function viewControls(b, id, view) {
    const entries = [];
    for (const [key, info] of Object.entries(view.controls || {})) {
      if (!actions.has(key) || !available(b, key)) continue;
      // On the FZ300 each of these arrows shares a physical button with a setting.
      if (b.body === 'fz300' && ((key === 'right' && available(b, 'wb')) ||
          (key === 'up' && available(b, 'iso')))) continue;
      const box = controlBox(b.body, id, key, info);
      entries.push({ key, box, x: box.x + box.w / 2, y: box.y + box.h / 2 });
    }
    // Keep the 24px touch padding except where it would swallow a neighbour
    // on small screens. Distances are in percent of the uncropped image width.
    for (const c of entries) {
      const distances = entries.filter(n => n !== c).map(n => {
        const dx = Math.abs(c.x - n.x), dy = Math.abs(c.y - n.y) / view.aspect;
        if (dy < c.box.h / (2 * view.aspect)) return dx;
        if (dx < c.box.w / 2) return dy;
        return Math.max(dx, dy);
      });
      const distance = Math.min(...distances.filter(d => d > 0));
      if (distance < 7) {
        c.padX = Math.max(c.box.w / 2, distance * .7);
        c.padY = Math.max(c.box.h / (2 * view.aspect), distance * .7);
      }
    }
    return entries;
  }
  function inferredCrop(data, isTop) {
    const controls = Object.values(data.controls || {});
    if (!controls.length) return null;
    const boxes = data.lcd ? controls.concat([data.lcd]) : controls;
    if (!isTop && !data.lcd) return null;
    const x = Math.max(0, Math.min(...boxes.map((c) => c.x)) - 5),
      y = Math.max(0, Math.min(...boxes.map((c) => c.y)) - 5),
      right = Math.min(100, Math.max(...boxes.map((c) => c.x + c.w)) + 5),
      bottom = Math.min(100, Math.max(...boxes.map((c) => c.y + c.h)) + 5);
    return { x, y, w: right - x, h: bottom - y };
  }
  const kitNames = {
    battery: 'Charged battery',
    card: 'Empty SD card',
    cloth: 'Lens cloth',
    headphones: 'Headphones',
    'mic-wireless': 'Wireless lav kit',
    'mic-shotgun': 'Shotgun microphone',
    'white-card': 'White card',
    slate: 'Slate',
  };
  const kitTargets = {
    battery: ['battery-bay'],
    card: ['card-slot'],
    cloth: ['cap', 'lens-cover', 'lens'],
    headphones: ['headphone-socket'],
    'mic-wireless': ['mic-socket'],
    'mic-shotgun': ['mic-socket'],
    'white-card': ['lens', 'cap', 'lens-cover'],
    slate: ['lens', 'cap', 'lens-cover'],
  };
  const remain = (sec) => {
    sec = Math.max(0, Math.floor(sec || 0));
    return Math.floor(sec / 60) + 'm' + String(sec % 60).padStart(2, '0') + 's';
  };
  const batteryMark = (v) => {
    const n = Math.max(0, Math.min(4, Math.ceil(v * 4)));
    return '[' + '▰'.repeat(n) + '▱'.repeat(4 - n) + ']';
  };
  const fmt = (sec) => {
    sec = Math.max(0, Math.floor(sec || 0));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  };
  const place = (node, box) => {
    if (box) {
      Object.assign(node.style, {
        left: box.x + '%',
        top: box.y + '%',
        width: box.w + '%',
        height: box.h + '%',
      });
      if (box.corners && box.corners.length === 4) {
        node.style.clipPath =
          'polygon(' +
          box.corners
            .map(([x, y]) => ((x - box.x) / box.w) * 100 + '% ' + ((y - box.y) / box.h) * 100 + '%')
            .join(',') +
          ')';
      } else node.style.clipPath = '';
    }
    return node;
  };
  const media = (id) => (window.TEXTBOOK_MEDIA || {})[id];
  function picture(id, cls, thumbnail) {
    const rec = media(id),
      img = el('img', { className: cls || '', alt: '', draggable: 'false' });
    if (rec) {
      T.mediaUsed.add(id);
      const small = rec.small || rec.src800;
      img.src = thumbnail && small ? T.mediaURL({ file: small }) : T.mediaURL(rec);
      if (!thumbnail && small) {
        const width = rec.w || 1600;
        img.srcset =
          T.mediaURL({ file: small }) +
          ' ' +
          Math.round(width / 2) +
          'w, ' +
          T.mediaURL(rec) +
          ' ' +
          width +
          'w';
      }
    }
    return img;
  }
  function rearCrop(id, view, settings, open = false) {
    if (view !== 'rear' || !['g97','fz300'].includes(id)) return null;
    const mounted = settings.mic !== 'camera';
    if (!mounted && !settings.headphones) return null;
    return { x:open?0:29, y:mounted?-26:0, w:open?100:71, h:mounted?126:100 };
  }
  // Move the isolated lever between the two measured Blender endpoint poses.
  // The label, mode dial and the rest of the plate remain stationary.
  function moveLever(node, id, value) {
    if (!node.animate || !node.parentElement) return;
    const g = id === 'g97', on = value === 'on';
    const lever = node.cloneNode(false);
    const from = g ? ['45% 70%', '66% 21%'] : ['57% 72%', '50% 30%'];
    const angle = g ? 35 : 30;
    const center = from[on ? 0 : 1];
    const cover = el('i', { className: 'cam-lever-shade' });
    cover.style.cssText = node.style.cssText;
    const [dx,dy] = (g ? [21,-49] : [-7,-42]).map(n => on ? n : -n);
    lever.style.clipPath = 'ellipse(' + (g ? '24% 13%' : '18% 22%') + ' at ' + center + ')';
    lever.style.transformOrigin = center;
    lever.classList.add('cam-moving-lever');
    node.after(cover, lever);
    const motion = lever.animate([
      { transform:'none' }, { transform:'translate(' + dx + '%, ' + dy + '%) rotate(' +
        (on ? -angle : angle) + 'deg)' }
    ], {duration:390, easing:'cubic-bezier(.3,0,.22,1)', fill:'forwards'});
    motion.onfinish = motion.oncancel = () => { cover.remove(); lever.remove(); };
  }
  T.blocks['camera-sim'] = function (original) {
    const root = el('section', {
      className: 'cam-sim',
      tabindex: '0',
      'aria-label': original.title || 'Practice camera',
    });
    let b,
      bodyId,
      body,
      profile,
      engine,
      viewId,
      monitorPose,
      closer = false,
      held = null,
      menuKind = '',
      menuOrigin = null,
      selectedDial = 'comp';
    let lastSoundLevel = '',
      frameId = 0,
      lastTime = 0,
      visible = true,
      running = false,
      audioKey = '',
      pendingDelete = false,
      whiteSetReady = false;
    let covers = {},
      monitors = [],
      layerNodes = [],
      taskNodes = [],
      done = [],
      hintShown = false;
    const sessions = new Map();
    let guided = false, walk = null, portKey = '', portState = '';
    const port = el('div', { className: 'cam-port', hidden: true });
    let sceneId = original.scene || 'note-library';
    const audio = el('audio', { preload: 'none', loop: true }),
      bed = el('audio', { preload: 'none', loop: true });
    const header = el('div', { className: 'cam-heading' });
    const picker = el('div', { className: 'cam-picker', 'aria-label': 'Pick your camera' });
    const tabs = el('div', { className: 'cam-tabs', role: 'tablist', 'aria-label': 'Camera views' });
    const top = el('div', { className: 'cam-top' }),
      main = el('div', { className: 'cam-main' });
    const menu = el('div', { className: 'cam-menu', hidden: true });
    const finder = el('select', { 'aria-label': 'Find a control', 'data-cam-action': 'find' });
    const caption = el('span', { className: 'cam-caption' });
    const guide = el('div', { className: 'cam-finder' }, finder, caption);
    const instruments = el('div', { className: 'cam-instruments' });
    const rings = el('div', { className: 'cam-rings' });
    const camera = el('div', { className: 'cam-camera' }, tabs, top, guide, main, instruments, menu);
    let targets = [], marked = null;
    function markControl(node) {
      marked?.classList.remove('cam-located');
      marked = node;
      marked?.classList.add('cam-located');
      caption.textContent = node && !finder.value
        ? views[node.closest('.cam-view').dataset.camStage] + ' · ' + node.getAttribute('aria-label')
        : '';
    }
    function refreshFinder() {
      const available = targets.filter(n => !n.disabled && !n.hidden && basics[n.dataset.camControl]);
      const previous = finder.value;
      finder.replaceChildren(el('option', { value: '', text: 'Find a control' }));
      for (const n of available) {
        const view = views[n.closest('.cam-view').dataset.camStage];
        finder.append(el('option', {
          value: String(targets.indexOf(n)), text: view + ' · ' + n.getAttribute('aria-label'),
        }));
      }
      finder.value = previous;
      if (finder.selectedIndex < 0) finder.value = '';
      if (marked?.disabled || marked?.hidden) markControl(null);
      guide.hidden = !targets.length;
      finder.hidden = !available.length;
    }
    finder.addEventListener('change', () => {
      markControl(targets[finder.value] || null);
    });
    function followControl(node, source = node) {
      const show = () => {
        finder.value = '';
        markControl(node);
      };
      const clear = () => {
        if (!finder.value && marked === node && document.activeElement !== source) markControl(null);
      };
      source.addEventListener('pointerenter', () => { if (!finder.value) show(); });
      source.addEventListener('pointerleave', clear);
      source.addEventListener('focus', show);
      source.addEventListener('blur', clear);
    }
    const taskList = el('ol', { className: 'cam-tasks' }),
      taskCount = el('p', { className: 'cam-task-count' });
    const doneNote = el('p', { className: 'cam-done', hidden: true });
    const kitList = el('div', { className: 'cam-kit-list' }),
      kitHelp = el('p', { className: 'cam-kit-help', text: 'Choose an item, then its socket or door.' });
    const kitAction = el('div', { className: 'cam-kit-action' });
    const taskHeading = el('h3', { text: 'Your task' });
    const aside = el(
      'div',
      { className: 'cam-aside', role: 'group', 'aria-label': original.freePractice ? 'Camera kit' : 'Task and camera kit' },
      original.freePractice ? null : [taskHeading, taskCount, taskList, doneNote],
      el('h3', { text: 'Kit bag' }),
      kitList,
      kitHelp,
      kitAction,
    );
    const status = el('p', {
      className: 'cam-status',
      role: 'status',
      'aria-live': 'polite',
      'aria-atomic': 'true',
    });
    const hint = el('p', { className: 'cam-hint', hidden: true });
    const footer = el('div', { className: 'cam-footer' });
    const cue = el('span', { className: 'cam-action-cue' });
    const button = (text, fn, attrs) =>
      el(
        'button',
        Object.assign({ type: 'button', className: 'cam-button', onclick: fn }, attrs || {}),
        text,
      );
    const closerButton = button(
      'Look closer',
      () => {
        closer = !closer;
        // A closer look at the plug must stay on the side the student chose.
        if (closer && !body.views[viewId]?.controls?.['mic-socket'] &&
            !body.views[viewId]?.controls?.['headphone-socket'])
          viewId = body.defaultView || (bodyId === 'hcx1600' ? 'lcd' : 'rear');
        buildViews();
        closerButton.setAttribute('aria-pressed', closer);
      },
      { 'aria-pressed': 'false', 'data-cam-action': 'closer' },
    );
    const returnButton = button(
      'Full camera',
      () => {
        closerButton.click();
        tabs.querySelector('[aria-selected="true"]')?.focus();
      },
      {
        className: 'cam-button cam-return',
        hidden: true,
        'data-cam-action': 'overview',
      },
    );
    tabs.after(returnButton);
    const review = el('div', { className: 'cam-review', hidden: true });
    const reviewInfo = el('span');
    const soundButton = button('Sound on', () => act('playbackSound'), { 'data-cam-action': 'sound' });
    review.append(reviewInfo, soundButton,
      button('Back to camera', () => act('playback', false), { 'data-cam-action': 'live' }));
    const playback = el('div', { className: 'cam-playback-controls', hidden: true });
    playback.append(
      button('Previous take', () => act('nextTake', -1), { 'data-cam-action': 'previousTake' }),
      button('Play', () => act(engine.s.playback.playing ? 'pause' : 'play'), {
        'data-cam-action': 'play',
      }),
      button('Next take', () => act('nextTake', 1), { 'data-cam-action': 'nextTake' }),
    );
    const seek = el('input', {
      type: 'range',
      min: 0,
      max: 1,
      step: 'any',
      value: 0,
      'aria-label': 'Playback position',
      'data-cam-action': 'seek',
      oninput: (e) => act('seek', +e.target.value),
    });
    playback.append(seek);
    review.append(playback);
    camera.append(review);
    if (original.scenes) {
      const scenes = el('select', { 'aria-label': 'Practice scene' });
      original.scenes.forEach(([value, text]) => scenes.append(el('option', { value, text })));
      scenes.value = sceneId;
      scenes.addEventListener('change', () => {
        sceneId = scenes.value;
        choose(bodyId);
      });
      footer.append(el('label', { className: 'cam-scene-picker' }, 'Scene ', scenes));
    }
    if (!original.freePractice) footer.append(
      button(
        'Hint',
        () => {
          hintShown = !hintShown;
          showHint();
        },
        { 'data-cam-action': 'hint' },
      ));
    footer.append(
      button('Restart', () => choose(bodyId, true), { 'data-cam-action': 'restart',
        title: 'Reset this camera and scene, including its practice recordings' }),
      closerButton,
      button('Call action', () => act('callAction'), { 'data-cam-action': 'callAction' }),
      cue,
    );
    footer.append(
      el(
        'details',
        { className: 'cam-keys' },
        el('summary', { text: 'Keys' }),
        el('p', {
          text: 'R record · P playback · F half-press to focus · M look closer · Esc closes a menu or playback · [ and ] turn the selected dial. In playback, ↑ plays or pauses, ↓ stops, ← and → change takes at the start or step through paused frames.',
        }),
      ),
    );
    camera.append(port);
    const workspace = el('div', { className: 'cam-workspace' }, camera, aside);
    if (original.freePractice) root.append(picker, footer, workspace, status, audio, bed);
    else root.append(header, picker, workspace, footer, hint, status, audio, bed);
    const api = {
      stop: () => {
        running = false;
        if (walk && (engine.s.recording || engine.s.playback.playing)) walk.interrupt();
        if (engine && engine.s.playback.playing) {
          engine.act('pause');
          engine.s.message = 'Playback paused.';
        }
        if (engine && engine.s.recording) engine.act('stop');
        cancelAnimationFrame(frameId);
        frameId = 0;
        audio.pause();
        bed.pause();
        audioKey = '';
        if (engine) update();
      },
    };
    T.players.add(api);
    root.cameraTransport = {
      get active() {
        return running;
      },
      get visible() {
        return visible;
      },
      get scheduled() {
        return !!frameId;
      },
    };
    function say(message) {
      if (message && status.textContent !== message) status.textContent = message;
    }
    function activate() {
      // Pointer/focus events can arrive between an observer's old and new layout entries.
      const rect = root.getBoundingClientRect();
      visible = !document.hidden && rect.bottom > 0 && rect.top < innerHeight && rect.width > 0;
      if (!running) {
        T.stopPlayers(api);
        running = true;
        lastTime = 0;
      }
      schedule();
    }
    function act(action, value) {
      activate();
      const photosBefore = engine.s.photos;
      const succeeded = engine.act(action, value);
      if (engine.s.photos > photosBefore) {
        for (const m of monitors) {
          clearTimeout(m.photoTimer);
          m.photo.hidden = false;
          m.photoTimer = setTimeout(() => { m.photo.hidden = true; }, 1350);
        }
      }
      if (
        succeeded &&
        (action === 'setting' ||
          ['headphones', 'mic', 'focusMode', 'zoom', 'focusDistance', 'nd'].includes(action))
      ) {
        const key = action === 'setting' ? value.key : action,
          v = engine.s.settings[key];
        const label =
          {
            headphones: 'Headphones',
            mic: 'Microphone',
            focusMode: 'Focus mode',
            zoom: 'Zoom',
            focusDistance: 'Focus distance',
            nd: 'ND filter',
            comp: 'Exposure compensation',
            gain: 'Sound recording level',
            videoGain: 'GAIN',
            fstop: 'F-stop',
            shutter: 'Shutter speed',
            wb: 'White balance',
            quality: 'Rec Quality',
            levelBars: 'Sound level bars',
            zebras: 'Zebra Pattern',
            grid: 'Guide Line',
            redFrame: 'Red REC Frame Indicator',
            headphoneVolume: 'Headphone volume',
          }[key] || key;
        const display =
          key === 'headphones'
            ? v
              ? 'connected. Live monitoring is on'
              : 'disconnected'
            : key === 'mic'
              ? { camera: 'built-in', wireless: 'wireless receiver', shotgun: 'shotgun' }[v]
              : typeof v === 'boolean'
                ? v
                  ? 'ON'
                  : 'OFF'
                : ['gain', 'videoGain'].includes(key)
                  ? v + ' dB'
                  : key === 'shutter'
                    ? '1/' + v
                    : key === 'nd'
                      ? { 0: 'CLR', 2: '1/4', 4: '1/16', 6: '1/64' }[v]
                      : v;
        engine.s.message = label + ': ' + display + '.';
      }
      root.dataset.camRecording = !!engine.s.recording;
      update();
      say(engine.s.message);
      schedule();
      return succeeded;
    }
    // Only the visible, active camera schedules animation frames.
    function schedule() {
      if (!frameId && running && visible && (engine.s.power || engine.s.playback.playing))
        frameId = requestAnimationFrame(tick);
    }
    function tick(now) {
      frameId = 0;
      if (!root.isConnected) {
        api.stop();
        return;
      }
      if (lastTime && now - lastTime < 32) {
        schedule();
        return;
      }
      const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.2) : 0;
      lastTime = now;
      engine.tick(dt);
      update();
      schedule();
    }
    function choose(id, restart = false) {
      if (walk) {
        if (guided && !restart && bodyId === id) return;
        walk.dispose();
        walk = null;
      }
      const sessionKey = id + '/' + sceneId;
      if (!guided && !restart && engine && sessions.get(sessionKey) === engine) return;
      api.stop();
      if (engine) {
        engine.s.playback.open = false;
        engine.s.menu = null;
      }
      bodyId = id;
      b = Object.assign({}, original, original.forBody && original.forBody[id], { body: id, scene: sceneId });
      if (original.freePractice) b.tasks = [];
      body = (window.TEXTBOOK_CAMERA_BODIES || {})[id] || { name: names[id], views: {}, kit: {} };
      profile = T.cameraProfiles[id];
      if (guided) b = T.walkthroughSetup(b, id);
      engine = (!guided && !restart && sessions.get(sessionKey)) || T.createCameraEngine(b, id);
      if (!guided) sessions.set(sessionKey, engine);
      portKey = portState = '';
      port.hidden = true;
      if (engine.s.settings.mic !== 'camera') portKey = 'mic-socket';
      if (engine.s.settings.headphones) portKey = 'headphone-socket';
      menuOrigin = null;
      kitHelp.textContent = 'Choose an item, then its socket or door.';
      if (restart) engine.s.message = 'This camera and scene have been reset.';
      else if (engine.s.takes.length) engine.s.message = engine.s.takes.length + ' saved on this practice card. Open Playback to review.';
      monitorPose =
        id === 'hcx1600'
          ? engine.s.display.open
            ? 'open'
            : 'closed'
          : engine.s.display.open
            ? 'closed-out'
            : 'closed-in';
      root.cameraEngine = engine;
      root.dataset.camBody = id;
      selectedDial = id === 'elph180' ? 'zoom' : 'comp';
      covers = { 'mic-cover': engine.s.settings.mic !== 'camera', 'terminal-cover': !!engine.s.settings.headphones };
      viewId = body.defaultView || (id === 'hcx1600' ? 'lcd' : 'rear');
      closer = false;
      held = null;
      menuKind = '';
      pendingDelete = false;
      whiteSetReady = false;
      hintShown = false;
      closerButton.setAttribute('aria-pressed', 'false');
      closerButton.hidden = id === 'phone';
      header.replaceChildren(
        el(
          'div',
          {},
          el('p', { className: 'cam-eyebrow', text: 'Practice camera' }),
          el('h3', { text: b.title || names[id] }),
        ),
        el('span', { className: 'cam-body-name', text: names[id] }),
      );
      if (T.cameraScenes[sceneId]?.kind === 'drawn')
        header.append(el('span', { className: 'cam-standin', text: 'Illustrated scene' }));
      if (b.intro) header.append(el('p', { className: 'cam-intro', text: b.intro }));
      picker
        .querySelectorAll('[data-cam-body]')
        .forEach((n) => n.setAttribute('aria-pressed', n.dataset.camBody === id));
      taskHeading.hidden = !(b.tasks || []).length;
      root.classList.toggle('cam-free', !(b.tasks || []).length);
      done = (b.tasks || []).map(() => false);
      taskNodes = (b.tasks || []).map((task, i) =>
        el(
          'li',
          { 'data-cam-task': i },
          el('span', { className: 'cam-check', 'aria-hidden': 'true', text: '○' }),
          el('span', { text: task.text }),
        ),
      );
      taskList.replaceChildren(...taskNodes);
      workspace.hidden = footer.hidden = status.hidden = guided;
      root.classList.toggle('cam-guided', guided);
      if (guided) {
        // Only the current camera is running. The free session stays on its own practice card.
        targets = [];
        menu.hidden = true;
        main.replaceChildren();
        top.replaceChildren();
        tabs.replaceChildren();
        instruments.replaceChildren();
        kitList.replaceChildren();
        kitAction.replaceChildren();
        const draw = (view) => {
          layerNodes = [];
          monitors = [];
          rings.replaceChildren();
          instruments.replaceChildren();
          if (id === 'phone') {
            buildPhone();
            return main.firstElementChild;
          }
          viewId = view;
          const stage = makeView(view);
          stage.querySelectorAll('button,.cam-cover-actions').forEach(n => n.remove());
          return stage;
        };
        walk = T.cameraWalkthrough({
          root, id, name: names[id], views, body, engine, draw, act, update, activate,
          monitor: () => makeMonitor(true),
          detail: cameraDetail, rearCrop,
          openCover: key => { covers[key] = true; update(); },
          openLCD: () => { monitorPose = 'open'; act('monitor', true); },
          reset: () => choose(id, true),
        });
        walk.start();
        return;
      }
      buildKit();
      buildViews();
      showHint();
      update();
      say(engine.s.message || 'Camera ready to operate.');
    }
    function showHint() {
      hint.hidden = !hintShown;
      const task = (b.tasks || []).find((_, i) => !done[i]);
      hint.textContent =
        (task && task.hint) ||
        b.hint ||
        'Check the power, picture and card. Make a short take and play it back.';
    }
    function availableViews() {
      return Object.keys(body.views).filter(
        (v) =>
          v !== 'top' &&
          v !== 'hero' &&
          (v !== 'bottom' ||
            (b.kit || []).some((x) => /battery|card/.test(typeof x === 'string' ? x : x.id)) ||
            (b.faults || []).some((x) => /battery|card/.test(typeof x === 'string' ? x : x.id))),
      );
    }
    // Rebuild controls only on body/view changes, never during a running frame.
    function buildViews() {
      monitors = [];
      layerNodes = [];
      portState = '';
      port.hidden = true;
      camera.classList.remove('cam-has-port');
      markControl(null);
      targets = [];
      finder.value = '';
      guide.hidden = top.hidden = tabs.hidden = bodyId === 'phone';
      rings.replaceChildren();
      instruments.replaceChildren();
      top.replaceChildren();
      main.replaceChildren();
      menu.hidden = true;
      pendingDelete = false;
      whiteSetReady = false;
      engine.s.menu = null;
      menuKind = '';
      root.classList.toggle('cam-closer', closer);
      returnButton.hidden = !closer;
      root.classList.toggle('cam-phone-body', bodyId === 'phone');
      if (bodyId === 'phone') {
        tabs.replaceChildren();
        buildPhone();
        update();
        return;
      }
      const list = availableViews();
      if (!list.includes(viewId)) viewId = list[0] || 'rear';
      tabs.replaceChildren(
        ...list.map((v) =>
          button(
            views[v] || v,
            () => {
              viewId = v;
              closer = false;
              closerButton.setAttribute('aria-pressed', 'false');
              buildViews();
              tabs.querySelector('[data-cam-view="' + v + '"]').focus();
            },
            { role: 'tab', 'aria-selected': String(v === viewId), 'data-cam-view': v },
          ),
        ),
      );
      if (body.views.top) {
        const stage = makeView('top');
        top.append(stage);
        const crop =
          bodyId === 'hcx1600'
            ? {x:18,y:20,w:78,h:66}
            : bodyId === 'fz300' ? {x:0,y:40,w:100,h:60}
            : bodyId === 'g97' ? {x:0,y:38,w:100,h:62}
            : body.views.top.bodyCrop || inferredCrop(body.views.top, true);
        if (crop) {
          const viewport = cropView(stage, crop, body.views.top.aspect);
          // Rotate the camcorder's long measured top view and its hit regions
          // together, so its operating controls remain large and aligned.
          if (bodyId === 'hcx1600') {
            const ratio = (body.views.top.aspect * crop.w) / crop.h;
            const strip = el('div', { className: 'cam-rotated-top', style: 'aspect-ratio:' + 1 / ratio });
            viewport.replaceWith(strip);
            strip.append(viewport);
            Object.assign(viewport.style, {
              position: 'absolute',
              width: ratio * 100 + '%',
              transformOrigin: '0 0',
              transform: 'rotate(90deg) translateY(-100%)',
            });
          }
        }
      }
      if (body.views[viewId]) {
        const stage = makeView(viewId);
        main.append(stage);
        const rigCrop = rearCrop(bodyId, viewId, engine.s.settings, monitorPose === 'open-side');
        if (!closer && rigCrop) cropView(stage,rigCrop,body.views[viewId].aspect);
        else if (!closer && monitorPose !== 'open-side') {
          // A hot-shoe receiver sits outside the unrigged camera silhouette.
          const crop = ['left', 'grip'].includes(viewId) ? null :
            body.views[viewId].defaultCrop || inferredCrop(body.views[viewId], false);
          if (crop) cropView(stage, crop, body.views[viewId].aspect);
        }
      } else
        main.append(el('p', { text: 'Camera picture unavailable. Use the controls below.' }), makeFallback());
      if (closer && body.views[viewId] && body.views[viewId].lcd) {
        const data = body.views[viewId],
          lcd =
            Object.values(data.layers || {})
              .map((layer) => layer.stateLCD && layer.stateLCD[monitorPose])
              .find(Boolean) || data.lcd,
          relevant = Object.entries(data.controls || {})
            .filter(
              ([key, c]) =>
                c.x >= lcd.x &&
                (!(monitorPose === 'open-side' || bodyId === 'hcx1600') || c.x < lcd.x + lcd.w + 3) &&
                [
                  'menu',
                  'up',
                  'down',
                  'left',
                  'right',
                  'play',
                  'delete',
                  'disp',
                  'aelock',
                  'focus-mode',
                  'wb',
                  'iso',
                ].includes(key),
            )
            .map(([, c]) => c);
        const x = Math.max(0, lcd.x - 2),
          y = Math.max(0, Math.min(lcd.y, ...relevant.map((c) => c.y)) - 3),
          right = Math.min(100, Math.max(lcd.x + lcd.w, ...relevant.map((c) => c.x + c.w)) + 3),
          bottom = Math.min(100, Math.max(lcd.y + lcd.h, ...relevant.map((c) => c.y + c.h)) + 3);
        cropView(main.firstElementChild, { x, y, w: right - x, h: bottom - y }, data.aspect);
      }
      // Alternative close/reach actions belong to the view frame, not the
      // photographed model coordinates, which can be cropped or transformed.
      const accessActions = el('div', { className: 'cam-view-actions' });
      main
        .querySelectorAll('.cam-cover-actions,.cam-monitor-access')
        .forEach((node) => accessActions.append(node));
      main.prepend(accessActions);
      targets = [...camera.querySelectorAll('.cam-control')];
      refreshFinder();
      updateKitTargets();
      update();
    }
    function cropView(stage, crop, aspect) {
      const wrapper = el('div', {
        className: 'cam-crop',
        style: 'aspect-ratio:' + (aspect * crop.w) / crop.h,
      });
      stage.replaceWith(wrapper);
      wrapper.append(stage);
      Object.assign(stage.style, {
        position: 'absolute',
        width: 10000 / crop.w + '%',
        left: (-crop.x / crop.w) * 100 + '%',
        top: (-crop.y / crop.h) * 100 + '%',
      });
      stage.querySelectorAll('[data-cam-control]').forEach((n) => {
        const x = parseFloat(n.style.left), y = parseFloat(n.style.top);
        n.hidden = x < crop.x || x > crop.x + crop.w || y < crop.y || y > crop.y + crop.h;
      });
      return wrapper;
    }
    function makeView(id) {
      const data = body.views[id],
        stage = el('div', {
          className: 'cam-view cam-view-' + id,
          'data-cam-stage': id,
          style: 'aspect-ratio:' + (data.aspect || 1.5),
        });
      const img = picture(data.media, 'cam-body-image');
      img.addEventListener('error', () => {
        stage.classList.add('cam-fallback');
        if (!stage.querySelector('.cam-missing'))
          stage.prepend(
            el('p', { className: 'cam-missing', text: 'Camera picture unavailable. Controls still work.' }),
          );
      });
      stage.append(img);
      if (!media(data.media)) {
        stage.classList.add('cam-fallback');
        stage.prepend(
          el('p', { className: 'cam-missing', text: 'Camera picture unavailable. Controls still work.' }),
        );
      }
      Object.entries(data.layers || {}).forEach(([key, desc]) => {
        const layer = place(el('img', { className: 'cam-state-layer', alt: '' }), desc.at);
        stage.append(layer);
        layerNodes.push({ node: layer, key, desc, stage, base: img, data });
      });
      const connections = T.cameraConnections?.(bodyId, id);
      if (connections) {
        connections.classList.add('cam-rig');
        stage.append(connections);
      }
      // Two dark recesses on the camcorder render lack an operable surface.
      // Use the projected model coordinates, including in the magnified view.
      if (bodyId === 'hcx1600' && id === 'grip') {
        stage.append(el('span', {className:'cam-hardware cam-hc-jack', 'aria-hidden':'true'}));
      }
      if (bodyId === 'hcx1600' && id === 'lcd') {
        stage.append(el('span', {className:'cam-hardware cam-hc-lever', 'aria-hidden':'true'}));
      }
      if (data.lcd) stage.append(place(makeMonitor(false), data.lcd));
      else if (id !== 'top' && !guided) {
        const mon = makeMonitor(true);
        mon.classList.add('cam-small-monitor');
        instruments.append(mon);
      }
      for (const target of viewControls(b, id, data)) {
        stage.append(makeControl(target, id));
      }
      const coverActions = el('div', { className: 'cam-cover-actions' });
      ['mic-cover', 'terminal-cover', 'headphone-cover'].forEach((key) => {
        if (data.controls && data.controls[key]) {
          coverActions.append(
            button(key === 'mic-cover' ? 'Close MIC cover' : 'Close terminal cover', () => control(key), {
              hidden: true,
              'data-cam-close-cover': key,
            }),
          );
        }
      });
      ['card-door', 'battery-door'].forEach((key) => {
        if (!data.controls?.[key] || (key === 'battery-door' && profile.batteryAccess === 'clip')) return;
        const action = key === 'card-door' ? 'cardDoor' : 'batteryDoor';
        coverActions.append(
          button(
            key === 'card-door'
              ? 'Close card door'
              : profile.sharedCardBatteryDoor
                ? 'Close card / battery door'
                : 'Close battery door',
            () => {
              act(action, false);
              stage.querySelector('[data-cam-control="' + key + '"]')?.focus();
            },
            {
              hidden: true,
              'data-cam-close-door': key,
              'data-cam-action': key === 'card-door' ? 'closeCardDoor' : 'closeBatteryDoor',
            },
          ),
        );
      });
      stage.append(coverActions);
      if (Object.values(data.controls || {}).some((c) => c.requiresMonitorState === 'closed')) {
        stage.append(
          button(
            'Close monitor to reach lens controls',
            () => {
              closer = false;
              closerButton.setAttribute('aria-pressed', 'false');
              control('monitor');
            },
            {
              className: 'cam-button cam-monitor-access',
              'data-cam-action': 'revealLensControls',
            },
          ),
        );
      }
      return stage;
    }
    function makeFallback() {
      const box = el('div', { className: 'cam-fallback-controls' });
      const controls =
        bodyId === 'elph180'
          ? {
              power: 'ON/OFF',
              record: 'Movie button',
              shutter: 'Shutter button',
              play: 'Playback',
              menu: 'FUNC. SET',
              'battery-door': 'Card / battery door',
              'card-slot': 'SD card',
              'battery-bay': 'Battery',
            }
          : bodyId === 'hcx1600'
            ? {
                power: 'Power',
                record: 'REC',
                play: 'Playback',
                menu: 'MENU',
                'auto-manu': 'AUTO / MANU',
                iris: 'IRIS',
                gain: 'GAIN',
                shutter: 'SHUTTER',
                wb: 'WHITE BAL',
                nd: 'ND filter',
                'slot-select': 'SLOT SEL',
                'lens-cover': 'Lens cover',
                'card-door': 'Card door',
                'card-slot': 'SD card',
                'battery-door': 'Battery release',
                'battery-bay': 'Battery',
                'mic-socket': 'MIC',
                'headphone-socket': 'Headphones',
              }
            : {
                power: 'ON/OFF',
                record: 'Motion picture button',
                shutter: 'Shutter button',
                mode: 'Mode dial',
                play: 'Playback',
                menu: 'MENU/SET',
                disp: 'DISP.',
                lvf: 'LVF',
                cap: 'Lens cap',
                aelock: 'AF/AE LOCK',
                'focus-mode': 'Focus mode',
                'card-door': 'Card door',
                'card-slot': 'SD card',
                'battery-door': 'Battery door',
                'battery-bay': 'Battery',
                'mic-socket': 'MIC',
                ...(profile.headphones ? { 'headphone-socket': 'Headphones' } : {}),
              };
      Object.entries(controls).forEach(([key, label]) =>
        box.append(button(label, () => control(key), { 'data-cam-control': key })),
      );
      box.prepend(makeMonitor(false));
      return box;
    }
    function allowed(key) {
      return available(b, key);
    }
    function makeControl({ key, box, x, y, padX, padY }, surface) {
      const label = {
        'battery-door': profile.batteryAccess === 'clip' ? 'Battery release' :
          profile.sharedCardBatteryDoor ? 'Card / battery door' : 'Battery door',
        shutter: bodyId === 'hcx1600' ? 'Shutter speed' : 'Photo shutter',
        record: 'Record or stop video',
        'front-dial': 'Front dial · aperture',
        'rear-dial': bodyId === 'hcx1600' ? 'Select dial' : 'Rear dial · shutter speed',
        'focus-mode': 'Focus mode', wb: 'White balance',
        up: bodyId === 'elph180' ? 'AUTO' : 'Up',
        down: bodyId === 'elph180' ? 'INFO.' : 'Down',
        right: 'Right', left: 'Left', delete: 'Delete', set: 'FUNC. SET',
      }[key] || basics[key] || box.label || key;
      const ring = (key === 'zoom' && surface !== 'top') || key === 'focus';
      const n = place(button('', ring ? null : () => control(key), {
        className: 'cam-control',
        'aria-label': label,
        'data-cam-control': key,
      }), box);
      Object.assign(n.style, {
        left: x + '%',
        top: y + '%',
        transform: 'translate(-50%,-50%)',
      });
      if (padX) n.style.clipPath = 'inset(max(0px, 50% - ' + padY + 'cqw) max(0px, 50% - ' + padX + 'cqw))';
      followControl(n);
      if (ring) {
        const max = key === 'focus' ? 10 : profile.zoom[1];
        const min = key === 'focus' ? 0.5 : profile.zoom[0];
        const input = el('input', {
          type: 'range',
          min,
          max,
          step: key === 'focus' || profile.zoom[0] < 2 ? 0.1 : 1,
          'aria-label': label,
          'data-cam-ring': key,
          oninput: (e) => act(key === 'focus' ? 'focusDistance' : 'zoom', +e.target.value),
        });
        const field = el('label', { className: 'cam-ring' }, el('span', { text: label }), input);
        rings.append(field);
        instruments.append(rings);
        followControl(n, input);
        n.addEventListener('click', () => input.focus());
        return n;
      }
      if (['mode', 'front-dial', 'rear-dial', 'control-dial', 'zoom'].includes(key))
        n.addEventListener(
          'wheel',
          (e) => {
            e.preventDefault();
            turnDial(e.deltaY > 0 ? 1 : -1, key);
          },
          { passive: false },
        );
      if (key === 'shutter' && bodyId !== 'hcx1600')
        n.addEventListener('pointerdown', () => {
          engine.act('halfPress');
          update();
        });
      n.addEventListener('dragover', (e) => {
        if (held && (kitTargets[held] || []).includes(key)) e.preventDefault();
      });
      n.addEventListener('drop', (e) => {
        e.preventDefault();
        applyKit(key);
      });
      return n;
    }
    function control(key) {
      if (held && (kitTargets[held] || []).includes(key)) {
        applyKit(key);
        return;
      }
      if (bodyId === 'fz300' && (engine.s.playback.open || !menu.hidden) && (key === 'iso' || key === 'wb')) {
        cursor(key === 'iso' ? 'up' : 'right');
        return;
      }
      if (!allowed(key)) {
        say('Not used in this lesson.');
        return;
      }
      if (!engine.s.power && !['power', 'cap', 'lens-cover', 'monitor', 'battery-door', 'battery-bay',
          'card-door', 'card-slot', 'card-slot-2', 'mic-cover', 'terminal-cover', 'headphone-cover',
          'mic-socket', 'headphone-socket'].includes(key)) {
        say('Turn the camera on first.');
        return;
      }
      if (key === 'zoom') {
        openSetting('zoom');
        return;
      }
      if (['mic-cover', 'terminal-cover', 'headphone-cover'].includes(key)) {
        const socket = key === 'mic-cover' ? 'mic-socket' : 'headphone-socket';
        if (covers[key] && (socket === 'mic-socket' ? engine.s.settings.mic !== 'camera' : engine.s.settings.headphones)) {
          say('Unplug the cable before closing this cover.');
          return;
        }
        covers[key] = !covers[key];
        portKey = covers[key] ? socket : '';
        engine.s.message =
          (key === 'mic-cover' ? 'MIC cover' : 'Terminal cover') + (covers[key] ? ' open.' : ' closed.');
        update();
        root
          .querySelector(
            covers[key] ? '[data-cam-close-cover="' + key + '"]' : '[data-cam-control="' + key + '"]',
          )
          ?.focus();
        return;
      }
      if (key === 'monitor') {
        monitorPose =
          bodyId === 'hcx1600'
            ? monitorPose === 'open'
              ? 'closed'
              : 'open'
            : monitorPose === 'closed-in'
              ? 'closed-out'
              : monitorPose === 'open-side'
                ? 'closed-in'
                : 'open-side';
        act('monitor', !['closed-in', 'closed'].includes(monitorPose));
        buildViews();
        main.querySelector('[data-cam-control=monitor]')?.focus();
        return;
      }
      const action = {
        play: 'playback',
        disp: 'display',
        aelock: 'lock',
        'card-door': 'cardDoor',
        'battery-door': 'batteryDoor',
        'lens-cover': 'cap',
        monitor: 'monitor',
        lvf: 'lvf',
        power: 'power',
        record: 'record',
        shutter: 'shutter',
        cap: 'cap',
        'slot-select': 'slot',
      }[key];
      if (action) {
        if (key === 'shutter' && bodyId === 'hcx1600') openSetting('shutter');
        else {
          if (key === 'shutter') engine.act('halfPress');
          act(action);
          if (['shutter', 'power', 'record', 'play'].includes(key)) closeMenu();
          if (['card-door', 'battery-door'].includes(key)) {
            const close = root.querySelector('[data-cam-close-door="' + key + '"]');
            if (close && !close.hidden) close.focus();
          }
        }
        return;
      }
      if (key === 'menu' || key === 'set') {
        if (pendingDelete) {
          act('delete');
          closeMenu();
        } else if (whiteSetReady) {
          if (measureWhiteBalance()) {
            whiteSetReady = false;
            closeMenu();
          }
        } else openMenu();
        return;
      }
      if (key === 'exit') {
        if (!menu.hidden) closeMenu();
        else if (engine.s.playback.open) act('playback', false);
        return;
      }
      if (key === 'delete') {
        if (engine.s.playback.open) confirmDelete();
        else say('Quick Menu is not used in this lesson.');
        return;
      }
      if (['up', 'down', 'left', 'right'].includes(key)) {
        cursor(key);
        return;
      }
      if (['mode', 'auto-manu', 'focus-mode', 'nd'].includes(key)) {
        openSetting(key);
        return;
      }
      const setting = {
        wb: 'wb',
        'white-balance': 'wb',
        'shutter-speed': 'shutter',
        iso: 'iso',
        exposure: 'comp',
        iris: 'fstop',
        gain: bodyId === 'hcx1600' ? 'cameraGain' : 'gain',
        'front-dial': 'fstop',
        'rear-dial': bodyId === 'hcx1600' ? selectedDial : 'shutter',
        'control-dial': selectedDial,
      }[key];
      if (setting) {
        selectedDial = setting;
        openSetting(setting);
        return;
      }
      if (key === 'card-slot-2') {
        act('slot', 2);
        openCard();
      } else if (key === 'card-slot') {
        if (bodyId === 'hcx1600') act('slot', 1);
        openCard();
      } else if (key === 'battery-bay') {
        if (!(bodyId === 'hcx1600' ? engine.s.batteryReleased : engine.s.batteryDoor))
          say(
            bodyId === 'hcx1600'
              ? 'Switch off, then release the battery clip.'
              : 'Open the battery door first.',
          );
        else say('Choose the charged battery from the kit bag.');
      } else if (key === 'mic-socket' || key === 'headphone-socket') {
        portKey = key;
        if (key === 'mic-socket' && engine.s.settings.mic !== 'camera') act('mic', 'camera');
        else if (key === 'headphone-socket' && engine.s.settings.headphones) act('headphones', false);
        else {
          update();
          say('Choose ' + (key === 'mic-socket' ? 'a microphone' : 'headphones') + ' from the kit bag.');
        }
      }
      else say('Not used in this lesson.');
    }
    function cursor(key) {
      const p = engine.s.playback;
      if (bodyId === 'elph180' && !p.open && menu.hidden) {
        if (key === 'up') act('mode', 'Auto');
        else if (key === 'down') {
          act('display');
          if (engine.s.display.on === 'off') act('display');
        } else say('Not used in this lesson.');
        return;
      }
      if (pendingDelete && key === 'up') {
        menu.querySelector('[data-cam-action="confirmDelete"]').focus();
        return;
      }
      if (menuKind === 'wb' && key === 'up') {
        whiteSetReady = true;
        say('Place the white card in front of the lens, then press MENU/SET.');
        return;
      }
      if (!menu.hidden) {
        const choices = Array.from(menu.querySelectorAll('button,select,input'));
        let i = choices.indexOf(document.activeElement);
        i = (i + (key === 'up' || key === 'left' ? -1 : 1) + choices.length) % choices.length;
        if (choices[i]) choices[i].focus();
        return;
      }
      if (p.open) {
        if (key === 'up') act(p.playing ? 'pause' : 'play');
        else if (key === 'down') act('stop');
        else if (p.playing) act('speed', key === 'left' ? -2 : 2);
        else if (p.time === 0) act('nextTake', key === 'left' ? -1 : 1);
        else act('step', key === 'left' ? -1 : 1);
      }
    }
    function menuShell(title) {
      if (menu.hidden) menuOrigin = document.activeElement;
      pendingDelete = menuKind === 'delete';
      whiteSetReady = false;
      menu.hidden = false;
      menu.replaceChildren(
        el(
          'div',
          { className: 'cam-menu-heading' },
          el('h4', { text: title }),
          button('Close', closeMenu, { 'data-cam-action': 'closeMenu' }),
        ),
      );
      engine.act('menu', title);
      requestAnimationFrame(() => {
        if (menu.hidden) return;
        if (!menu.contains(document.activeElement))
          menu.querySelector('select, input, [data-cam-focus], [data-cam-action="closeMenu"]')?.focus({ preventScroll: true });
        menu.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      });
      return menu;
    }
    function closeMenu() {
      const wasOpen = !menu.hidden;
      menu.hidden = true;
      pendingDelete = false;
      whiteSetReady = false;
      engine.s.menu = null;
      menuKind = '';
      pendingDelete = false;
      engine.s.menu = '';
      if (wasOpen && menuOrigin && root.contains(menuOrigin) && !menuOrigin.hidden) menuOrigin.focus();
      menuOrigin = null;
    }
    // Explicit string values avoid T.el's handling of boolean HTML attributes.
    function optionSelect(label, key, options) {
      const input = el('select', { 'aria-label': label, 'data-cam-setting': key });
      options.forEach((v) => {
        const value = Array.isArray(v) ? v[0] : v,
          text = Array.isArray(v) ? v[1] : v;
        input.append(el('option', { value: String(value), text }));
      });
      const value = selectionValue(key);
      input.value = String(value);
      input.addEventListener('change', () => {
        let value = input.value;
        if (value === 'true' || value === 'false') value = value === 'true';
        else if (/^-?\d+(\.\d+)?$/.test(value)) value = +value;
        act(
          key === 'mode' ? 'mode' : key === 'focusMode' ? 'focusMode' : key === 'nd' ? 'nd' : 'setting',
          ['mode', 'focusMode', 'nd'].includes(key) ? value : { key, value },
        );
        input.value = String(selectionValue(key));
      });
      return el('label', { className: 'cam-field' }, el('span', { text: label }), input);
    }
    function openSetting(key) {
      menuKind = key;
      selectedDial = key;
      const panel = menuShell(
        {
          comp: 'Exposure compensation',
          wb: 'White balance',
          fstop: 'IRIS / f-stop',
          shutter: 'Shutter speed',
          iso: 'ISO',
          mode: 'Mode dial',
          'focus-mode': 'Focus mode',
          'auto-manu': 'AUTO / MANU',
          nd: 'ND filter',
          gain: 'Sound Rec Level Adj.',
          cameraGain: 'GAIN',
          videoGain: 'GAIN',
          zoom: 'Zoom lever · W / T',
        }[key] || key,
      );
      let options,
        setting = key;
      if (key === 'mode' || key === 'auto-manu') {
        setting = 'mode';
        options = profile.modes.map((v) => [v, { video: 'Creative Video', SQ: 'S&Q', Auto: 'AUTO' }[v] || v]);
      } else if (key === 'focus-mode') {
        setting = 'focusMode';
        options =
          bodyId === 'hcx1600'
            ? [
                ['AFS', 'AUTO'],
                ['MF', 'MANUAL'],
              ]
            : [['AFS', 'AFS/AFF'], 'AFC', 'MF'];
      } else if (key === 'wb')
        options =
          bodyId === 'hcx1600'
            ? [['AWB', 'ATW'], ['daylight', 'Preset 5600 K'], ['incandescent', 'Preset 3200 K'], 'Ach', 'Bch']
            : [
                'AWB',
                'daylight',
                'cloudy',
                'shade',
                'incandescent',
                ['whiteSet', 'White set'],
                ['kelvin', 'Colour temperature'],
              ];
      else if (key === 'iso') options = profile.iso;
      else if (key === 'comp') options = [-3, -2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 2.5, 3];
      else if (key === 'fstop')
        options =
          bodyId === 'fz300'
            ? [2.8, 4, 5.6, 8]
            : bodyId === 'hcx1600'
              ? [1.9, 2, 2.8, 4, 5.6, 8, 11]
              : [3.5, 4, 5.6, 8, 11, 16, 22];
      else if (key === 'shutter') options = profile.shutter.filter(v => v >= engine.s.settings.fps).map((v) => [v, '1/' + v]);
      else if (key === 'gain') options = Array.from({ length: 19 }, (_, i) => [i - 12, i - 12 + ' dB']);
      else if (key === 'cameraGain' || key === 'videoGain') {
        setting = 'videoGain';
        options = [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30].map((v) => [v, v + ' dB']);
      } else if (key === 'nd')
        options = [
          [0, 'CLR'],
          [2, '1/4'],
          [4, '1/16'],
          [6, '1/64'],
        ];
      selectedDial = setting;
      if (key === 'fstop') {
        const floor = engine.s.picture.minimumFstop;
        options = [...new Set([floor, engine.s.settings.fstop, ...options.filter(v => v >= floor)])].sort((a,b) => a - b);
      }
      if (options) panel.append(optionSelect(panel.querySelector('h4').textContent, setting, options));
      if (key === 'zoom') {
        const suffix = profile.zoom[0] < 2 ? '×' : ' mm';
        const value = el('output', { text: engine.s.settings.zoom + suffix });
        const slider = el('input', {
          type: 'range',
          min: profile.zoom[0],
          max: profile.zoom[1],
          step: profile.zoom[0] < 2 ? 0.1 : 1,
          value: engine.s.settings.zoom,
          'aria-label': 'Zoom',
          'data-cam-setting': 'zoom',
          oninput: (event) => {
            act('zoom', +event.target.value);
            value.textContent = engine.s.settings.zoom + suffix;
          },
        });
        panel.append(el('label', { className: 'cam-field cam-zoom-field' }, 'W', slider, 'T', value));
        slider.focus();
      }
      if (key === 'wb') {
        if (bodyId !== 'hcx1600') panel.append(
          optionSelect(
            'Colour temperature',
            'kelvin',
            [...new Set([3200, 5600, engine.s.settings.kelvin, ...Array.from({ length: 31 }, (_, i) => 2500 + i * 250)])]
              .sort((a,b) => a - b).map(k => [k, k + ' K']),
          ),
        );
        panel.append(
          button(
            'Set from white card',
            () => {
              measureWhiteBalance();
            },
            { 'data-cam-action': 'whiteSet' },
          ),
        );
      }
      panel.querySelector('select')?.focus();
    }
    function selectionValue(key) {
      const value = key === 'mode' ? engine.s.mode : engine.s.settings[key];
      return key === 'wb' && value === 'white' && bodyId !== 'hcx1600' ? 'whiteSet' : value;
    }
    function measureWhiteBalance() {
      if (bodyId === 'hcx1600' && !['Ach', 'Bch'].includes(engine.s.settings.wb)) {
        engine.s.message = 'Select Ach or Bch, then measure the white card.';
        say(engine.s.message);
        return false;
      }
      return act('whiteSet');
    }
    function openMenu() {
      if (bodyId === 'phone') {
        menuKind = 'phone-format';
        menuShell('Video format').append(
          optionSelect('Resolution and frame rate', 'quality', profile.qualities),
        );
        return;
      }
      menuKind = 'main';
      const panel = menuShell(bodyId === 'elph180' ? 'FUNC. / MENU' : 'MENU / SET');
      const group = (title, nodes) => panel.append(el('fieldset', {}, el('legend', { text: title }), nodes));
      const quality = profile.qualities;
      if (bodyId === 'elph180')
        group('FUNC.', [
          optionSelect('Shooting mode', 'mode', [
            ['Auto', 'AUTO'],
            ['P', 'Program'],
          ]),
        ]);
      group(bodyId === 'hcx1600' ? 'SYSTEM / RECORDING' : 'Motion Picture', [
        optionSelect('Rec Quality', 'quality', quality),
      ]);
      if ((b.level || 1) >= 2 && bodyId !== 'elph180' && bodyId !== 'phone') {
        group('Sound', [
          optionSelect(
            bodyId === 'fz300'
              ? 'Mic Level Disp.'
              : bodyId === 'hcx1600'
                ? 'Audio level meter'
                : 'Sound Rec Level Disp.',
            'levelBars',
            [
              [true, 'ON'],
              [false, 'OFF'],
            ],
          ),
          optionSelect(
            bodyId === 'fz300'
              ? 'Mic Level Adj.'
              : bodyId === 'hcx1600'
                ? 'Audio input level'
                : 'Sound Rec Level Adj.',
            'gain',
            Array.from({ length: 19 }, (_, i) => [i - 12, i - 12 + ' dB']),
          ),
        ]);
        group('Monitor / Display', [
          optionSelect('Zebra Pattern', 'zebras', [
            [false, 'OFF'],
            [true, 'ZEBRA1'],
          ]),
          optionSelect('Guide Line', 'grid', [
            [false, 'OFF'],
            [true, 'ON'],
          ]),
          optionSelect('Red REC Frame Indicator', 'redFrame', [
            [false, 'OFF'],
            [true, 'ON'],
          ]),
        ]);
      }
      if ((b.level || 1) >= 3 && ['g97', 'fz300'].includes(bodyId) && engine.s.mode === 'video')
        group('Creative Video', [optionSelect('Exposure Mode', 'exposureMode', ['P', 'M'])]);
      if (bodyId === 'fz300' && engine.s.mode === 'video' && (b.level || 1) >= 3)
        group('Creative Video', [
          optionSelect('High Speed Video', 'highSpeed', [
            [0, 'OFF'],
            [120, '120 fps · HD'],
            [240, '240 fps · VGA'],
          ]),
        ]);
      if (engine.s.mode === 'SQ' && bodyId === 'g97')
        group('Slow & Quick', [el('p', { text: '2xSLOW · FHD 60p · no recorded sound' })]);
      const setup = [button('Format card…', confirmFormat, { 'data-cam-action': 'format' })];
      if (['g97', 'hcx1600'].includes(bodyId))
        setup.push(
          optionSelect(
            'Headphone Volume',
            'headphoneVolume',
            Array.from({ length: 11 }, (_, i) => [i / 10, String(i)]),
          ),
        );
      group('Setup', setup);
    }
    function confirmDelete() {
      pendingDelete = true;
      menuKind = 'delete';
      menuShell('Delete this take?').append(
        el('p', { text: 'This removes the selected take from this practice card.' }),
        button(
          'Delete Single',
          () => {
            act('delete');
            closeMenu();
          },
          { 'data-cam-action': 'confirmDelete' },
        ),
      );
    }
    function confirmFormat() {
      menuKind = 'format';
      menuShell('Format card?').append(
        el('p', { text: 'Formatting removes every take on this practice card.' }),
        button(
          'Format this card',
          () => {
            act('format');
            closeMenu();
          },
          { 'data-cam-action': 'confirmFormat' },
        ),
      );
    }
    function openCard() {
      const panel = menuShell('SD card');
      const doorButton = button(
        engine.s.cardDoor ? 'Close card cover' : 'Open card cover',
        () => {
          act('cardDoor');
          doorButton.textContent = engine.s.cardDoor ? 'Close card cover' : 'Open card cover';
        },
        { 'data-cam-action': 'cardDoor' },
      );
      panel.append(
        doorButton,
        el('p', { text: engine.s.card.present ? 'Card inserted' : 'No card inserted' }),
        button('Remove card', () => act('card', false), { 'data-cam-action': 'removeCard' }),
        button('Unlock card', () => act('cardLock', false), { 'data-cam-action': 'unlockCard' }),
        button(
          'Reinsert this card',
          () => {
            act('card', true);
            closeMenu();
          },
          { 'data-cam-action': 'reinsertCard' },
        ),
      );
    }
    function turnDial(direction, key) {
      if (!engine.s.power || (key && !allowed(key))) return;
      if (!key && document.activeElement?.matches('select[data-cam-setting]')) {
        const input = document.activeElement;
        input.selectedIndex = Math.min(input.options.length - 1, Math.max(0, input.selectedIndex + direction));
        input.dispatchEvent(new Event('change'));
        return;
      }
      if (key === 'zoom') selectedDial = 'zoom';
      if (key === 'mode' || (!key && selectedDial === 'mode')) {
        if (!allowed('mode')) return;
        const opts = profile.modes;
        act('mode', opts[(opts.indexOf(engine.s.mode) + direction + opts.length) % opts.length]);
        return;
      }
      if (key === 'front-dial' && (menu.hidden || !['wb', 'iso', 'comp'].includes(selectedDial))) selectedDial = 'fstop';
      if (key === 'rear-dial' && bodyId !== 'hcx1600' && (menu.hidden || !['wb', 'iso', 'comp'].includes(selectedDial)))
        selectedDial = 'shutter';
      if (selectedDial === 'zoom') {
        act('zoom', Math.max(profile.zoom[0], Math.min(profile.zoom[1], engine.s.settings.zoom + direction)));
        return;
      }
      if (selectedDial === 'focusMode') {
        const options = bodyId === 'hcx1600' ? ['AFS', 'MF'] : ['AFS', 'AFC', 'MF'];
        act(
          'focusMode',
          options[
            (options.indexOf(engine.s.settings.focusMode) + direction + options.length) % options.length
          ],
        );
        return;
      }
      const options = {
        videoGain: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30],
        gain: Array.from({ length: 19 }, (_, i) => i - 12),
        nd: [0, 2, 4, 6],
        comp: [-3, -2, -1, 0, 1, 2, 3],
        iso: profile.iso,
        fstop:
          bodyId === 'fz300'
            ? [2.8, 4, 5.6, 8]
            : bodyId === 'hcx1600'
              ? [1.9, 2, 2.8, 4, 5.6, 8, 11]
              : [3.5, 4, 5.6, 8, 11, 16, 22],
        shutter: profile.shutter.filter(v => v >= engine.s.settings.fps),
        wb: bodyId === 'hcx1600' ? ['AWB', 'daylight', 'incandescent', 'Ach', 'Bch'] : ['AWB', 'daylight', 'cloudy', 'shade', 'incandescent'],
      }[selectedDial] || [-3, -2, -1, 0, 1, 2, 3];
      if (!options.length) return;
      const current = engine.s.settings[selectedDial];
      const i = options.every((value) => typeof value === 'number')
        ? options.reduce(
            (best, value, index) =>
              Math.abs(value - current) < Math.abs(options[best] - current) ? index : best,
            0,
          )
        : Math.max(0, options.indexOf(current));
      act('setting', {
        key: selectedDial,
        value: options[Math.max(0, Math.min(options.length - 1, i + direction))],
      });
    }
    function buildKit() {
      kitList.replaceChildren();
      kitAction.replaceChildren();
      const items = (b.kit || []).filter((item) => {
        const key = typeof item === 'string' ? item : item.id;
        return (
          !(bodyId === 'phone' && ['battery', 'card'].includes(key)) &&
          !(key === 'headphones' && !profile.headphones) &&
          !(/^mic-/.test(key) && !profile.mic)
        );
      });
      kitHelp.hidden = !items.length;
      items.forEach((item) => {
        const key = typeof item === 'string' ? item : item.id;
        const n = button('', () => selectKit(key), {
          className: 'cam-kit-item',
          draggable: 'true',
          'data-cam-kit': key,
          'aria-pressed': 'false',
        });
        const imageId = body.kit && body.kit[key];
        if (imageId && media(imageId)) n.append(picture(imageId, 'cam-kit-image', true));
        n.append(el('span', { text: kitNames[key] || key }));
        n.addEventListener('dragstart', (e) => {
          selectKit(key, true);
          e.dataTransfer.setData('text/plain', key);
        });
        kitList.append(n);
      });
      if (items.some((x) => (typeof x === 'string' ? x : x.id) === 'mic-wireless'))
        kitList.append(
          button('Transmitter ON/OFF', () => act('transmitter'), { 'data-cam-action': 'transmitter' }),
        );
    }
    function updateKitTargets() {
      for (const n of targets)
        n.classList.toggle('cam-drop-target', !!held && !n.disabled && (kitTargets[held] || []).includes(n.dataset.camControl));
    }
    function selectKit(key, force) {
      held = force ? key : held === key ? null : key;
      kitList
        .querySelectorAll('[data-cam-kit]')
        .forEach((n) => n.setAttribute('aria-pressed', n.dataset.camKit === held));
      const portTarget = (kitTargets[held] || [])[0];
      if (portTarget?.endsWith('-socket')) {
        portKey = portTarget;
        const portView = Object.keys(body.views).find(v => body.views[v].controls?.[portKey]);
        if (!force && portView && (viewId !== portView || closer)) {
          viewId = portView;
          closer = false;
          closerButton.setAttribute('aria-pressed', 'false');
          buildViews();
        }
      }
      updateKitTargets();
      showPort();
      if (!force && portTarget?.endsWith('-socket') && !port.hidden && window.innerWidth < 860) {
        port.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      }
      kitAction.replaceChildren();
      if (!held) {
        kitHelp.textContent = 'Choose an item, then its socket or door.';
        return;
      }
      kitHelp.textContent =
        (kitNames[held] || held) + ' selected. Choose its place on the camera, or use the button below.';
      if (portTarget?.endsWith('-socket') && !port.hidden) {
        kitHelp.textContent = (kitNames[held] || held) + ' selected. Use the close-up or the highlighted spot on the camera.';
        return;
      }
      const target = (kitTargets[held] || [])[0];
      if (held === 'slate') {
        const shot = el('input', { type: 'text', value: 'S04', maxlength: 16, 'aria-label': 'Shot number' }),
          take = el('input', {
            type: 'number',
            value: engine.s.takes.length + 1,
            min: 1,
            max: 99,
            'aria-label': 'Take number',
          });
        kitAction.append(
          el('label', { className: 'cam-field' }, 'Shot', shot),
          el('label', { className: 'cam-field' }, 'Take', take),
          button(
            'Hold slate',
            () => {
              act('slate', { shot: shot.value, take: +take.value });
              selectKit(null);
            },
            { 'data-cam-action': 'slate' },
          ),
        );
      } else
        kitAction.append(
          button(
            {
              battery: 'Insert charged battery',
              card: 'Insert empty card',
              cloth: 'Wipe lens',
              headphones: 'Plug in headphones',
              'mic-wireless': 'Connect wireless receiver',
              'mic-shotgun': 'Connect shotgun microphone',
              'white-card': 'Hold white card in front of lens',
            }[held] || 'Use item',
            () => applyKit(target),
            { 'data-cam-action': 'applyKit' },
          ),
        );
    }
    function applyKit(target) {
      if (!held || !(kitTargets[held] || []).includes(target)) return;
      const key = held;
      const cover =
        target === 'mic-socket' ? 'mic-cover' : target === 'headphone-socket' ? 'terminal-cover' : null;
      const needsCover =
        cover && Object.values(body.views || {}).some((v) => v.controls && v.controls[cover]);
      if (needsCover && !covers[cover]) {
        engine.s.message =
          'Open the ' + (cover === 'mic-cover' ? 'MIC' : 'terminal') + ' cover before plugging in.';
        say(engine.s.message);
        return;
      }
      if (target.endsWith('-socket')) portKey = target;
      if (key === 'battery') act('battery', 1);
      else if (key === 'card') act('card', { minutes: 42, locked: false });
      else if (key === 'cloth') act('wipe');
      else if (key === 'headphones') act('headphones', true);
      else if (key === 'mic-wireless') act('mic', 'wireless');
      else if (key === 'mic-shotgun') act('mic', 'shotgun');
      else if (key === 'white-card') {
        act('whiteCard', true);
        kitAction.replaceChildren(
          button(
            'Put white card away',
            () => {
              act('whiteCard', false);
              selectKit(null);
            },
            { 'data-cam-action': 'removeWhiteCard' },
          ),
        );
        return;
      } else if (key === 'slate') {
        const take = engine.s.takes.length + 1;
        act('slate', { shot: 'S04', take });
      }
      selectKit(null);
    }
    // The side-view close-up uses exactly the same pixels as the interactive body.
    // Never duplicate the controls, tab stops or a second running scene.
    function cameraDetail(stage, key, width = 22, centre) {
      const data = body.views[stage.dataset.camStage], box = data.controls[key];
      const x = centre?.[0] ?? (box.x + box.w / 2), y = centre?.[1] ?? (box.y + box.h / 2);
      const h = width * data.aspect / 1.8;
      const left = Math.min(100 - width, Math.max(0, x - width/2));
      const topEdge = Math.min(100 - h, Math.max(0, y - h/2));
      const detail = el('div', { className: 'cam-detail', 'aria-hidden': 'true' });
      const layers = el('div', { className: 'cam-detail-layers',
        style: 'width:' + 10000/width + '%;aspect-ratio:' + data.aspect +
        ';left:' + (-100*left/width) + '%;top:' + (-100*topEdge/h) + '%' });
      for (const child of stage.children) {
        if (!child.matches('img,.cam-rig,.cam-hardware') || child.matches('.cam-moving-lever')) continue;
        const copy = child.matches('.cam-rig') ? T.cameraConnections(bodyId, stage.dataset.camStage) : child.cloneNode(true);
        if (child.matches('.cam-rig')) copy.classList.add('cam-rig');
        copy.removeAttribute('srcset');
        if (copy.tagName === 'IMG') copy.draggable = false;
        layers.append(copy);
      }
      detail.append(layers);
      return detail;
    }
    function showPort() {
      const data = body.views[viewId], mic = portKey === 'mic-socket';
      const stage = (!closer || !data?.lcd) && portKey && data?.controls?.[portKey] &&
        main.querySelector('[data-cam-stage="' + viewId + '"]');
      if (!stage || guided) {
        if (portState) {
          port.hidden = true;
          portState = '';
          camera.classList.remove('cam-has-port');
        }
        return;
      }
      const cover = mic ? 'mic-cover' : 'terminal-cover', k = engine.s.settings;
      const closed = data.controls[cover] && !covers[cover];
      const attached = mic ? k.mic !== 'camera' : k.headphones;
      const selected = (kitTargets[held] || []).includes(portKey);
      const cache = [viewId,portKey,closed,k.mic,k.headphones,held].join('/');
      if (portState === cache) return;
      portState = cache;
      const key = closed ? cover : portKey;
      const title = mic ? 'MIC input' : 'Headphone output';
      const item = mic ? (k.mic === 'wireless' ? 'Wireless receiver' : 'Shotgun mic') : 'Headphones';
      const help = closed ? 'Open the ' + (mic ? 'MIC' : 'terminal') + ' cover' :
        selected ? (mic ? 'Connect ' + (held === 'mic-wireless' ? 'receiver' : 'shotgun mic') : 'Plug in headphones') :
        attached ? 'Unplug ' + item.toLowerCase() : 'Choose ' + (mic ? 'a mic' : 'headphones') + ' from the kit bag.';
      const portAction = button('', () => {
        control(key);
        port.querySelector('.cam-port-action:not(:disabled)')?.focus({preventScroll:true});
      }, { className:'cam-port-action', disabled: !closed && !selected && !attached });
      portAction.append(cameraDetail(stage, key, closed && !mic ? 39 : bodyId === 'hcx1600' ? 15 : 22),
        el('span', {text:help}));
      port.replaceChildren(el('div',{className:'cam-port-title'},
        el('strong',{text:title}), el('span',{text:closed ? 'Closed' : attached ? 'Connected' : 'Open'})),
        portAction);
      port.hidden = false;
      camera.classList.add('cam-has-port');
      for (const n of targets) n.classList.toggle('cam-port-target', n.dataset.camControl === key && (selected || closed));
    }

    function makeMonitor(copy) {
      const monitor = el('div', { className: 'cam-monitor', 'data-cam-monitor': copy ? 'copy' : 'main' });
      const scene = el('div', { className: 'cam-scene', 'aria-hidden': 'true' });
      const readouts = el('div', { className: 'cam-readouts', 'aria-hidden': 'true' });
      const topLeft = el('div', { className: 'cam-readout-tl' }),
        topRight = el('div', { className: 'cam-readout-tr' });
      const compact = el('div', { className: 'cam-readout-compact' });
      const bottom = el('div', { className: 'cam-readout-bottom' }),
        meter = el('div', { className: 'cam-meter' });
      meter.append(
        ...['L', 'R'].map((channel) =>
          el(
            'span',
            { className: 'cam-level-row' },
            el('span', { text: channel }),
            el('span', { className: 'cam-level-track' }, el('span', { className: 'cam-level-fill' })),
          ),
        ),
        el('span', { className: 'cam-level-text' }),
      );
      readouts.append(topLeft, topRight, meter, bottom, compact);
      const photo = el('span', { className: 'cam-still-notice', text: 'Photo taken', hidden: true });
      monitor.append(scene, readouts, el('span', { className: 'cam-rec-time', hidden: true }), photo);
      if (!copy && profile.focus) {
        monitor.tabIndex = 0;
        monitor.setAttribute('role', 'group');
        monitor.setAttribute('aria-label', 'Touch monitor to focus. Enter opens focus targets.');
        let holdTimer = 0,
          heldLong = false;
        monitor.addEventListener('pointerdown', (e) => {
          heldLong = false;
          if (bodyId === 'phone' && !e.target.closest('button,input') && !engine.s.playback.open) {
            focusAt(e);
            holdTimer = setTimeout(() => {
              act('lock');
              heldLong = true;
            }, 550);
          }
        });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach((type) =>
          monitor.addEventListener(type, () => clearTimeout(holdTimer)),
        );
        monitor.addEventListener('click', (e) => {
          if (e.target.closest('button,input') || engine.s.playback.open || heldLong) return;
          focusAt(e);
        });
        function focusAt(e) {
          const rect = monitor.getBoundingClientRect(), scale = engine.s.picture.zoomScale;
          // Undo the centered zoom before matching a touch to the scene artwork.
          const x = 320 + ((e.clientX - rect.left) / rect.width - .5) * 640 / scale;
          const y = 180 + ((e.clientY - rect.top) / rect.height - .5) * 360 / scale;
          const layers = engine.scene.layers;
          const id = engine.focusTarget(x, y);
          if (layers.some((l) => l.id === id)) act('focus', id);
        }
        monitor.addEventListener('keydown', (e) => {
          if ((e.key === 'Enter' || e.key === ' ') && e.target === monitor) {
            if (!engine.s.power || engine.s.playback.open) return;
            e.preventDefault();
            menuKind = 'focus';
            menuShell('Focus on').append(
              ...((T.cameraScenes[b.scene || 'note-library'] || {}).layers || []).map((layer) =>
                button(
                  layer.id,
                  () => {
                    act('focus', layer.id);
                    closeMenu();
                    monitor.focus();
                  },
                  { 'data-cam-focus': layer.id },
                ),
              ),
            );
          }
        });
      }
      monitors.push({
        node: monitor,
        photo,
        scene,
        readouts,
        topLeft,
        topRight,
        bottom,
        meter,
        compact,
        copy,
      });
      return monitor;
    }
    function buildPhone() {
      const shell = el('div', { className: 'cam-phone' });
      const bar = el(
        'div',
        { className: 'cam-phone-bar' },
        button(
          'Control Center',
          () => {
            menuKind = 'phone';
            menuShell('Control Center').append(
              button('Airplane mode ON/OFF', () => act('airplane'), { 'data-cam-action': 'airplane' }),
              button(
                'Rotate phone',
                () => {
                  act('rotate');
                  shell.classList.toggle('cam-phone-landscape', !!engine.s.settings.sideways);
                },
                { 'data-cam-action': 'rotate' },
              ),
              button('Wipe the lens', () => act('wipe'), { 'data-cam-action': 'wipe' }),
              button('Storage', () => {
                menuShell('Storage').append(
                  el('p', { text: Math.floor(engine.s.remainingSeconds / 60) + ' minutes of video available.' }),
                  button('Clear practice storage…', confirmFormat),
                );
              }),
            );
          },
          { 'data-cam-control': 'control-center' },
        ),
        button('HD · 30', () => openMenu(), { 'data-cam-control': 'format' }),
      );
      const monitor = makeMonitor(false);
      monitor.classList.add('cam-phone-monitor');
      const zoom = el(
        'div',
        { className: 'cam-phone-zoom' },
        [0.5, 1, 2].map((n) => button(n + '×', () => act('zoom', n), { 'data-cam-zoom': n })),
      );
      const modes = el(
        'div',
        { className: 'cam-phone-modes' },
        button('PHOTO', () => act('mode', 'PHOTO'), { 'data-cam-mode': 'PHOTO' }),
        button('VIDEO', () => act('mode', 'VIDEO'), { 'data-cam-mode': 'VIDEO' }),
      );
      const controls = el(
        'div',
        { className: 'cam-phone-capture' },
        button('Playback', () => act('playback'), { 'data-cam-control': 'play' }),
        button('Record', () => act('shutter'), {
          className: 'cam-phone-record',
          'aria-label': 'Record or take photo',
          'data-cam-control': 'record',
        }),
        button('AE/AF LOCK', () => act('lock'), { 'data-cam-control': 'aelock' }),
      );
      const exposure = el(
        'label',
        { className: 'cam-phone-exposure' },
        'Brightness',
        el('input', {
          type: 'range',
          min: -3,
          max: 3,
          step: 0.5,
          value: engine.s.settings.comp,
          'aria-label': 'Brightness',
          'data-cam-setting': 'comp',
          oninput: (e) => act('setting', { key: 'comp', value: +e.target.value }),
        }),
      );
      shell.append(bar, monitor, zoom, exposure, modes, controls);
      shell.classList.toggle('cam-phone-landscape', !!engine.s.settings.sideways);
      main.append(shell);
      footer.querySelector('[data-cam-action="callAction"]').hidden = false;
    }
    // Asset state names are supplied by the model pack, independent of engine booleans.
    function stateFor(key, desc) {
      const s = engine.s,
        k = s.settings;
      const batteryPresent = s.batteryPresent !== false;
      let value;
      if (['mic-cover', 'terminal-cover', 'headphone-cover'].includes(key))
        value = covers[key] ? 'open' : 'closed';
      else if (key.startsWith('cap')) value = s.cap ? 'on' : 'none';
      else if (key.startsWith('lens-cover')) value = s.cap ? 'closed' : 'none';
      else if (key.startsWith('receiver')) value = k.mic === 'wireless' || root.classList.contains('cw-mounted') ? 'mounted' : 'none';
      else if (key.startsWith('mic-plug')) value = k.mic === 'wireless' ? 'in' : 'none';
      else if (key.startsWith('headphone-plug')) value = k.headphones ? 'in' : 'none';
      else if (key === 'card-door')
        value = s.cardDoor ? (s.card.present ? 'open-card' : 'open-empty') : 'closed';
      else if (key === 'battery-door' || key === 'bay-door') {
        if (!s.batteryDoor) value = 'closed';
        else if (profile.sharedCardBatteryDoor) {
          const cardPresent = s.cards?.[0]?.present ?? s.card.present;
          value =
            batteryPresent && cardPresent
              ? 'open-both'
              : batteryPresent
                ? 'open-battery'
                : cardPresent
                  ? 'open-card'
                  : 'open-empty';
          // Older in-progress packs have only the battery state; the final pack
          // distinguishes the two occupants of the shared compartment.
          if (!(value in desc.states)) value = batteryPresent ? 'open-battery' : 'open-empty';
        } else value = batteryPresent ? 'open-battery' : 'open-empty';
      } else if (key === 'nd') value = { 0: 'CLR', 2: '1-4', 4: '1-16', 6: '1-64' }[k.nd];
      else if (key === 'zoom') value = k.zoom > (profile.zoom[0] + profile.zoom[1]) / 2 ? 'tele' : 'wide';
      else if (key === 'lens')
        value = !s.power
          ? 'retracted'
          : k.zoom > (profile.zoom[0] + profile.zoom[1]) / 2
            ? 'tele'
            : 'extended';
      else if (key === 'auto-manu') value = s.mode;
      else if (key === 'battery') value = s.batteryReleased || !batteryPresent ? 'off' : 'on';
      else if (key === 'slots') {
        const first = s.cards?.[0]?.present,
          second = s.cards?.[1]?.present;
        value = first && second ? 'two' : first ? 'one' : second ? 'one-2' : 'empty';
      } else if (key === 'monitor')
        value =
          desc.states[monitorPose] !== undefined ? monitorPose : s.display.open ? 'open-side' : 'closed-in';
      else value = { power: s.power ? 'on' : 'off', 'focus-lever': k.focusMode, 'mode-dial': s.mode }[key];
      return value;
    }

    // Update only the scene, readout text and state images; retain focused inputs.
    function update() {
      if (!engine) return;
      const s = engine.s,
        k = s.settings,
        f = engine.frame();
      root.dataset.camRecording = !!s.recording;
      root.dataset.camPower = !!s.power;
      if (bodyId === 'hcx1600') {
        root.dataset.camCap = !!s.cap;
        root.dataset.camLcd = !!s.display.open;
      }
      if (root.dataset.camMic !== k.mic) root.dataset.camMic = k.mic;
      if (root.dataset.camHeadphones !== String(k.headphones)) root.dataset.camHeadphones = k.headphones;
      root.querySelectorAll('[data-cam-control]').forEach((n) => {
        const value = {
          power: s.power,
          record: !!s.recording,
          cap: s.cap,
          'lens-cover': s.cap,
          aelock: k.focusLocked,
          monitor: s.display.open,
        }[n.dataset.camControl];
        if (value !== undefined) n.setAttribute('aria-pressed', String(!!value));
        if (n.dataset.camControl === 'power' && ['g97','fz300'].includes(bodyId)) {
          // The raised end of the two levers moves with the OFF/ON setting.
          const box = body.views.top.controls.power;
          const on = bodyId === 'g97' ? [74.6,71.5] : [71.35,77.55];
          n.style.left = (s.power ? on[0] : box.x + box.w/2) + '%';
          n.style.top = (s.power ? on[1] : box.y + box.h/2) + '%';
        }
      });
      for (const m of monitors) {
        if (!s.power || s.playback.open) m.photo.hidden = true;
        const tally = m.node.querySelector('.cam-rec-time');
        tally.hidden = !s.recording;
        if (s.recording) tally.textContent = 'REC ' + fmt(s.recording.length);
        m.node.style.visibility = !m.copy && s.display.open === false ? 'hidden' : '';
        m.scene.innerHTML = f.svg;
        const active = s.power && s.display.on === 'monitor' && s.display.open !== false && !s.display.asleep;
        m.readouts.hidden = !active || !s.display.readouts;
        m.node.classList.toggle('cam-recording', !!s.recording && !!k.redFrame);
        m.topLeft.textContent = s.playback.open
          ? 'PLAYBACK · Take ' + (f.take ? f.take.n : '—') + '\n' + fmt(s.playback.time)
          : s.mode + '  ' + k.quality + (s.recording ? '\nREC ' + fmt(s.recording.length) : '');
        m.compact.textContent = s.playback.open ? 'PLAY ' + fmt(s.playback.time)
          : s.recording ? 'REC ' + fmt(s.recording.length)
          : Math.round(s.battery * 100) + '% · ' + (s.card.present ? remain(s.remainingSeconds) : 'NO CARD');
        m.topRight.textContent = (f.settings.focusMode || 'AF') + '\n' + batteryMark(s.battery);
        const setting = f.settings || k;
        m.bottom.textContent =
          (setting.focusLocked ? 'AFL ' : '') +
          (setting.exposureLocked ? 'AEL ' : '') +
          '1/' +
          (f.picture.shutter || setting.shutter) +
          '  F' +
          Number(f.picture.fstop || setting.fstop)
            .toFixed(1)
            .replace(/\.0$/, '') +
          '  ' +
          (Number(setting.comp) >= 0 ? '+' : '') +
          setting.comp +
          (allowed('iso') ? '  ISO ' + Math.round(f.picture.effectiveISO || Number(setting.iso) || 400) : '') +
          '  ' +
          setting.wb +
          '\n' +
          (s.card.present ? 'R' + remain(s.remainingSeconds) : '----');
        m.meter.hidden = !k.levelBars || !active || ['phone', 'elph180'].includes(bodyId);
        if (bodyId === 'elph180') {
          m.topLeft.textContent =
            (s.playback.open ? 'PLAYBACK' : s.mode === 'Auto' ? 'AUTO' : 'P') +
            '  ' +
            setting.quality +
            (s.recording ? '\nREC ' + fmt(s.recording.length) : '');
          m.topRight.textContent = batteryMark(s.battery);
          m.bottom.textContent =
            Number(setting.zoom).toFixed(1) +
            '×  ' +
            (s.card.present ? 'R' + remain(s.remainingSeconds) : 'NO CARD');
        }
        if (bodyId === 'hcx1600') {
          m.topLeft.textContent =
            (s.playback.open ? 'PLAYBACK · Take ' + (f.take ? f.take.n : '—') : s.mode) +
            '  ' +
            setting.quality +
            (s.recording ? '\nREC ' + fmt(s.recording.length) : '');
          m.topRight.textContent = (setting.focusMode === 'MF' ? 'MF' : 'AF') + '  ' + batteryMark(s.battery);
          m.bottom.textContent =
            'IRIS F' +
            Number(f.picture.fstop || setting.fstop).toFixed(1) +
            '  ' +
            (setting.videoGain || 0) +
            ' dB  1/' +
            (f.picture.shutter || setting.shutter) +
            '  ' +
            (setting.wb === 'AWB' ? 'ATW' : setting.wb) +
            '\nSLOT ' +
            s.slot +
            '  ND ' +
            ({ 0: 'CLR', 2: '1/4', 4: '1/16', 6: '1/64' }[setting.nd] || 'CLR') +
            '  ' +
            (s.card.present ? 'R' + remain(s.remainingSeconds) : 'NO CARD');
        }
        if (!m.copy)
          m.node.setAttribute(
            'aria-label',
            'Camera monitor. ' +
              (s.power ? 'Power on. ' : 'Power off. ') +
              (s.recording ? 'Recording. ' : '') +
              'Battery ' +
              Math.round(s.battery * 100) +
              ' percent. ' +
              (s.card.present ? remain(s.remainingSeconds) + ' left. ' : 'No card. ') +
              'Focus ' +
              setting.focusOn +
              '. Sound ' +
              ((f.sound && f.sound.level) || s.sound.level) +
              (profile.focus ? '. Enter opens focus targets.' : '. Automatic focus.'),
          );
        if (bodyId === 'phone') {
          m.bottom.textContent =
            (setting.focusLocked ? 'AE/AF LOCK' : '') + (setting.zoom > 2 ? ' · DIGITAL ZOOM' : '');
          m.topLeft.textContent = s.playback.open
            ? 'TAKE ' + (f.take ? f.take.n : '—') + '  ' + fmt(s.playback.time)
            : s.recording
              ? 'REC ' + fmt(s.recording.length)
              : '00:00';
          m.topRight.textContent = 'BAT ' + Math.round(s.battery * 100) + '%';
        }
        const level = (f.sound && f.sound.level) || s.sound.level,
          peak = f.sound && f.sound.peak;
        m.meter.querySelector('.cam-level-text').textContent = String(level).toUpperCase();
        m.meter.dataset.level = level;
        if (typeof peak === 'number')
          m.meter.style.setProperty('--cam-level', Math.max(0, Math.min(100, peak * 100)) + '%');
        if (s.playback.open) {
          m.meter.hidden = !f.take || m.meter.hidden;
          m.bottom.hidden = true;
          if (!f.take) m.topLeft.textContent = 'PLAYBACK';
        } else m.bottom.hidden = false;
      }
      cue.textContent = !s.power || s.playback.open ? ''
        : s.awaitingAction ? 'Waiting for Call action'
        : s.sceneTime < 0 ? 'Action starts in ' + Math.ceil(-s.sceneTime) : '';
      review.hidden = !s.playback.open;
      if (s.playback.open) {
        playback.hidden = !f.take;
        if (f.take) {
          const play = playback.querySelector('[data-cam-action="play"]');
          play.textContent = s.playback.playing ? 'Pause' : f.take && s.playback.time >= f.duration ? 'Replay' : 'Play';
          playback.querySelector('[data-cam-action="previousTake"]').disabled = s.playback.index === 0;
          playback.querySelector('[data-cam-action="nextTake"]').disabled = s.playback.index + 1 >= s.takes.length;
          seek.max = f.duration || 1;
          if (s.playback.playing || document.activeElement !== seek) seek.value = s.playback.time;
          seek.setAttribute('aria-valuetext', fmt(s.playback.time) + ' of ' + fmt(f.duration));
        }
        const t = f.take;
        reviewInfo.textContent = t
          ? 'Take ' + t.n + ' · ' + fmt(s.playback.time) + ' / ' + fmt(t.duration) + ' · ' +
            t.settings.quality + (t.slow ? ' · ' + t.slowFactor + '× slow, silent' : '') +
            (s.playback.playing && s.playback.speed !== 1 ? ' · ' + s.playback.speed + '× scan' : '') +
            (t.interrupted ? ' · Interrupted by ' + t.interrupted : '') +
            (t.reviewed ? ' · Watched' : '')
          : s.card.present ? 'No recordings yet.' : 'No card inserted.';
        soundButton.hidden = !t || t.slow;
        soundButton.textContent = s.playback.soundOn ? 'Sound on' : 'Sound off';
        soundButton.setAttribute('aria-pressed', String(s.playback.soundOn));
      }
      footer.querySelector('[data-cam-action="callAction"]').disabled = !s.power || s.playback.open;
      const replacements = new Map();
      layerNodes.forEach(({ node, key, desc, stage, base, data }) => {
        let value = stateFor(key, desc);
        if (desc.rotatable && value === 'SQ') value = 'sq';
        const id = desc.states[value] || (desc.rotatable ? desc.states[desc.defaultState] : null);
        const available =
          !desc.requiresMonitorState ||
          (desc.requiresMonitorState === 'closed' ? !s.display.open : s.display.open);
        if (desc.rotatable)
          node.style.transform = 'rotate(' + ((desc.angleByState || {})[value] || 0) + 'deg)';
        node.hidden = !id || !!desc.replace || !available;
        if (desc.replace) {
          if (!replacements.has(base)) replacements.set(base, { id: data.media, stage, data });
          if (id && available && value !== desc.defaultState)
            replacements.set(base, { id, stage, data, desc, value });
        } else if (id && node.dataset.media !== id) {
          const rec = media(id);
          if (rec) {
            if (key === 'power' && node.dataset.media && !matchMedia('(prefers-reduced-motion: reduce)').matches)
              moveLever(node, bodyId, value);
            node.src = T.mediaURL(rec);
            node.dataset.media = id;
          }
        }
      });
      replacements.forEach(({ id, stage, data, desc, value }, base) => {
        const rec = media(id);
        if (rec && base.dataset.media !== id) {
          base.src = bodyId === 'hcx1600' && stage.dataset.camStage === 'rear' && s.display.open &&
            id === data.media ? T.mediaURL({file:'cameras/turns/hcx1600-rear-open.webp'}) : T.mediaURL(rec);
          base.removeAttribute('srcset');
          base.dataset.media = id;
        }
        const mon = stage.querySelector('[data-cam-monitor=main]'),
          box = (desc && desc.stateLCD && desc.stateLCD[value]) || data.lcd;
        if (mon && box) place(mon, box);
      });

      rings.querySelectorAll('[data-cam-ring]').forEach((n) => {
        if (n.tagName === 'INPUT') {
          const value = n.dataset.camRing === 'zoom' ? k.zoom : s.picture.focusDistance;
          if (document.activeElement !== n) n.value = value;
          const span = n.closest('.cam-ring')?.querySelector('span');
          if (span)
            span.textContent =
              n.dataset.camRing === 'zoom'
                ? 'Zoom ' + Number(value).toFixed(1).replace(/\.0$/, '') + (profile.zoom[0] < 2 ? '×' : ' mm')
                : 'Focus ' + Number(value).toFixed(1) + ' m';
        }
      });
      root
        .querySelectorAll('[data-cam-mode]')
        .forEach((n) => n.setAttribute('aria-pressed', n.dataset.camMode === s.mode));
      root
        .querySelectorAll('[data-cam-zoom]')
        .forEach((n) => n.setAttribute('aria-pressed', +n.dataset.camZoom === +k.zoom));
      let changed = false;
      root.querySelectorAll('.cam-view').forEach((stage) => {
        const controls = body.views[stage.dataset.camStage]?.controls || {};
        stage.querySelectorAll('[data-cam-control]').forEach((n) => {
          const wasDisabled = n.disabled, key = n.dataset.camControl,
            cover =
              key === 'mic-socket'
                ? 'mic-cover'
                : ['headphone-socket', 'hdmi', 'usb', 'remote'].includes(key)
                  ? 'terminal-cover'
                  : null;
          if (cover && controls[cover]) n.disabled = !covers[cover];
          const hasCardDoor =
            controls['card-door'] || (profile.sharedCardBatteryDoor && controls['battery-door']);
          if (['card-slot', 'card-slot-2'].includes(key) && hasCardDoor) n.disabled = !s.cardDoor;
          if (key === 'battery-bay' && profile.batteryAccess === 'door' && controls['battery-door'])
            n.disabled = !s.batteryDoor;
          if (key === 'card-door') n.disabled = !!s.cardDoor;
          if (key === 'battery-door' && profile.batteryAccess === 'door') n.disabled = !!s.batteryDoor;
          if (key === 'battery-bay' && profile.batteryAccess === 'clip') n.disabled = !s.batteryReleased;
          if (['mic-cover', 'terminal-cover', 'headphone-cover'].includes(key)) {
            n.disabled = !!covers[key];
            n.style.zIndex = covers[key] ? '4' : '9';
          }
          const requirement = controls[key]?.requiresMonitorState;
          if (requirement) n.disabled = requirement === 'closed' ? s.display.open : !s.display.open;
          if (wasDisabled !== n.disabled) {
            changed = true;
            const input = rings.querySelector('[data-cam-ring="' + key + '"]');
            if (input) input.closest('.cam-ring').hidden = n.disabled;
          }
        });
      });
      if (changed) {
        refreshFinder();
        updateKitTargets();
      }
      root.querySelectorAll('[data-cam-close-cover]').forEach((n) => {
        const mic = n.dataset.camCloseCover === 'mic-cover';
        n.hidden = !covers[n.dataset.camCloseCover] || (mic ? k.mic !== 'camera' : k.headphones);
      });
      root.querySelectorAll('[data-cam-close-door]').forEach((n) => {
        n.hidden = !(n.dataset.camCloseDoor === 'card-door' ? s.cardDoor : s.batteryDoor);
      });
      const lensAccess = main.querySelector('[data-cam-action="revealLensControls"]');
      if (lensAccess) lensAccess.hidden = !s.display.open;
      const accessActions = main.querySelector('.cam-view-actions');
      if (accessActions) accessActions.hidden = !accessActions.querySelector('button:not([hidden])');
      menu.querySelectorAll('select[data-cam-setting]').forEach((input) => {
        const value = selectionValue(input.dataset.camSetting);
        if (input.value !== String(value)) input.value = String(value);
      });
      const phoneFormat = main.querySelector('[data-cam-control=format]');
      if (phoneFormat) phoneFormat.textContent = k.quality.replace(' ', ' · ');
      const phone = main.querySelector('.cam-phone');
      if (phone) phone.classList.toggle('cam-phone-landscape', !!k.sideways);
      let count = 0;
      (b.tasks || []).forEach((task, i) => {
        let passed = false;
        try {
          passed = !!task.check(s);
        } catch (err) {
          console.error('Camera task check failed', err);
        }
        done[i] = passed;
        if (passed) count++;
        taskNodes[i].classList.toggle('cam-task-done', passed);
        taskNodes[i].setAttribute('aria-label', (passed ? 'Complete: ' : 'Not yet complete: ') + task.text);
        taskNodes[i].querySelector('.cam-check').textContent = passed ? '✓' : '○';
      });
      taskCount.textContent = done.length
        ? count + ' of ' + done.length + ' complete'
        : 'Explore. Try the controls, record a take, then play it back.';
      doneNote.hidden = !done.length || count !== done.length;
      doneNote.textContent = b.doneText || 'Practice complete.';
      if (hintShown) showHint();
      if (guided) walk?.tick();
      else showPort();
      syncAudio(f);
      if (
        lastSoundLevel !== s.sound.level &&
        s.sound.level === 'clipped' &&
        s.power &&
        s.settings.levelBars &&
        !s.playback.open
      )
        say('Sound is clipping. Lower the recording level.');
      else if (
        status.textContent !== 'Sound is clipping. Lower the recording level.' ||
        s.sound.level !== 'clipped'
      )
        say(s.message);
      lastSoundLevel = s.sound.level;
    }
    function syncAudio(f) {
      const sound = f.sound || {},
        allowedSound =
          running &&
          visible &&
          (engine.s.playback.open
            ? engine.s.playback.playing && engine.s.playback.soundOn !== false
            : engine.s.power && engine.s.settings.headphones);
      audio.volume = engine.s.playback.open
        ? 1
        : Math.max(
            0,
            Math.min(1, engine.s.settings.headphoneVolume == null ? 0.7 : engine.s.settings.headphoneVolume),
          );
      const rec = sound.mediaId && media(sound.mediaId),
        key = allowedSound && sound.audible && rec ? sound.mediaId : '';
      if (key !== audioKey) {
        audio.pause();
        bed.pause();
        audioKey = key;
        if (key) {
          audio.src = T.mediaURL(rec);
          audio.currentTime = Math.max(0, sound.mediaTime || 0);
          audio.play().catch(() => {});
          const bedRec = sound.bedId && media(sound.bedId);
          if (bedRec) {
            bed.src = T.mediaURL(bedRec);
            bed.volume = sound.bedVolume || 0.3;
            bed.play().catch(() => {});
          }
        }
      } else if (key && Math.abs(audio.currentTime - (sound.mediaTime || 0)) > 0.6)
        audio.currentTime = Math.max(0, sound.mediaTime || 0);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) api.stop();
    });
    tabs.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const list = [...tabs.querySelectorAll('button')],
        i = list.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      e.stopPropagation();
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? list.length - 1
            : (i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
      list[next].click();
    });
    root.addEventListener('focusin', activate);
    root.addEventListener('pointerdown', activate);
    root.addEventListener('keydown', (e) => {
      if (guided) return;
      if (e.key === 'Escape') {
        if (!menu.hidden) closeMenu();
        else if (held) selectKit(null);
        else if (finder.value) { finder.value = ''; markControl(null); }
        else if (engine.s.playback.open) act('playback', false);
        else if (closer) returnButton.click();
        else return;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.repeat && /^[rpfm]$/i.test(e.key)) return;
      const dialKey = (e.key === '[' || e.key === ']') && e.target.matches('select,input[type=range]');
      if ((e.target.matches('input,select,textarea') && !dialKey) || e.ctrlKey || e.metaKey || e.altKey)
        return;
      const key = e.key.toLowerCase();
      let handled = true;
      if (key === 'r') act('record');
      else if (key === 'p') act('playback');
      else if (key === 'f') act('halfPress');
      else if (key === 'm' && bodyId !== 'phone') closerButton.click();
      else if (key === '[' || key === ']') turnDial(key === '[' ? -1 : 1);
      else if (key.startsWith('arrow')) cursor(key.slice(5));
      else handled = false;
      if (handled) e.preventDefault();
    });
    if (Array.isArray(original.body)) {
      if (!original.freePractice) picker.append(el('p', { className: 'cam-picker-label', text: 'Pick your camera' }));
      original.body.forEach((id) => {
        const n = button('', () => choose(id), {
          className: 'cam-pick',
          'data-cam-body': id,
          'aria-pressed': 'false',
        });
        if (media('cam-' + id + '-hero')) n.append(picture('cam-' + id + '-hero', 'cam-picker-image', true));
        else if (id === 'phone') n.append(el('span', { className: 'cam-phone-icon', 'aria-hidden': 'true' }));
        n.append(el('span', { text: names[id] || id }));
        picker.append(n);
      });
    } else picker.hidden = true;
    const initialBody =
      Array.isArray(original.body) && original.body.includes(original.initialBody)
        ? original.initialBody
        : Array.isArray(original.body)
          ? original.body[0]
          : original.body || 'g97';
    if (original.freePractice) root.setGuided = value => {
      if (value === guided) return;
      guided = value;
      choose(bodyId);
    };
    choose(initialBody);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        const latest = entries.filter((entry) => entry.target === root).at(-1);
        if (!latest) return;
        const rect = root.getBoundingClientRect();
        visible = !document.hidden && rect.bottom > 0 && rect.top < innerHeight && rect.width > 0;
        if (!visible) {
          cancelAnimationFrame(frameId);
          frameId = 0;
          audio.pause();
          bed.pause();
          audioKey = '';
          lastTime = 0;
        } else schedule();
      });
      observer.observe(root);
    }
    return {
      el: root,
      wide: true,
      interactive: true,
      printNote: 'Camera activity: open this topic online to try it.',
    };
  };
})();
/* Physical audio connections for the orthographic camera views. The local
   camera pack supplies the shoe and socket projections. Cable bends and the
   unbranded short interference tube are illustrative teaching geometry. */
(function () {
  'use strict';

  // Coordinates use the uncropped 800 px reference images. The two shoe
  // coordinates are the centre of the foot, followed by pixels per model mm.
  const views = {
    'g97-left': {
      shoe: [677.2, 165, 5.56], jack: [596.76, 328.18, -24],
      mic: 'M772 73 C772 203 738 265 632 312',
      phones: [558.6, 518, 62, 5.56],
      cord: 'M575 548 C592 580 575 612 606 651 S684 684 692 747',
    },
    'fz300-left': {
      shoe: [661, 184, 6.2], jack: [620.73, 451.29, -40],
      mic: 'M767 82 C767 246 769 328 654 424',
    },
    'hcx1600-grip': {
      shoe: [436.5, 91, 2.86], jack: [512.71, 222.67, -125],
      mic: 'M388 44 C388 132 460 149 502 207',
      // In this view the rendered receiver lead disappears inside the grip.
      wireless: 'M465 80 C485 118 537 141 513 223',
    },
    'hcx1600-rear': {
      // The rear plate is oblique. Start at the projecting end of the plug.
      phones: [315, 459, 130, 5],
      cord: 'M294 484 C253 537 274 585 202 606 Q161 617 153 650',
    },
    // Rear shoe centres from the plates above the eyecups. Jack heights
    // carry over from the matching side views at the rear projection scale.
    'g97-rear': {
      rear: [487.3, 17, 3.58], edge: [305, 122], screen: [161, 356],
      mic: 'M487 -42 C361 -42 275 -32 275 113',
      wireless: 'M402 -40 C316 -40 275 7 275 113',
      phonesRear: 'M275 258 C275 309 250 323 244 390',
    },
    'fz300-rear': {
      rear: [474, 17, 3.66], edge: [302, 175], screen: [151, 346],
      mic: 'M474 -43 C306 -43 271 -11 271 166',
      wireless: 'M388 -42 C274 -42 271 36 271 166',
    },
    'g97-top': {
      shoe: [315.4, 653.9, 5.56], edge: [34, 575], receiver: [204, 660],
      mic: 'M315 748 C192 748 69 737 28 664 Q14 639 14 575',
      wireless: 'M183 660 C96 660 14 665 14 575',
    },
    'fz300-top': {
      shoe: [294.7, 696.6, 5.7], edge: [26, 659], receiver: [180, 697],
      mic: 'M295 793 C127 793 45 759 22 703 Q10 681 10 659',
      wireless: 'M159 697 C99 697 10 727 10 659',
    },
    'hcx1600-top': {
      shoe: [310.8, 684.9, 5.35], edge: [640, 542], receiver: [414, 676],
      mic: 'M311 776 C508 776 429 472 658 472 C756 472 767 542 694 542',
      wireless: 'M435 676 C489 676 506 472 658 472 C756 472 767 542 694 542',
    },
  };
  let serial = 0;
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

  window.Textbook.cameraConnections = function (id, view) {
    const pose = views[id + '-' + view];
    if (!pose) return null;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const height = 800 / window.TEXTBOOK_CAMERA_BODIES[id].views[view].aspect;
    svg.setAttribute('viewBox', '0 0 800 ' + height);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('class', 'cam-connections');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;overflow:hidden';
    if (pose.rear) {
      svg.style.overflow = 'visible';
      svg.style.clipPath = 'inset(-26% 0 0)';
    }

    // More than one practice camera can be in the document at a time.
    const prefix = 'connection-' + ++serial + '-';
    const paint = (name) => 'url(#' + prefix + name + ')';
    function ramp(name, stops, horizontal = false) {
      return `<linearGradient id="${prefix + name}" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">` +
        stops.map(([offset, color]) => `<stop offset="${offset}" stop-color="#${color}"/>`).join('') +
        '</linearGradient>';
    }
    const defs =
      ramp('tube', [[0, '171a1d'], [.06, '484f56'], [.22, '686e72'], [.34, '474d53'],
        [.62, '272b31'], [.92, '0d0f12'], [1, '25292c']]) +
      ramp('rubber', [[0, '171b20'], [.17, '454c51'], [.36, '282e33'], [.85, '0c0e11'], [1, '1e2124']]) +
      ramp('metal', [[0, '262b30'], [.16, 'd3d7d8'], [.38, '6b737a'], [.82, '212429'], [1, '81878d']]) +
      ramp('wheel', [[0, '151619'], [.23, '515559'], [.51, '303438'], [1, '0b0d10']], true) +
      ramp('suspension', [[0, '682721'], [.22, 'cf5443'], [.63, 'a02b21'], [1, '461411']], true);

    // The shadow, jacket, and thin reflected highlight follow the same bend.
    function cable(d, scale) {
      return `<g fill="none" stroke-linecap="round">
        <path d="${d}" stroke="#06070a" opacity=".25" stroke-width="${scale * 2.85}" transform="translate(${scale * .28} ${scale * .6})"/>
        <path d="${d}" stroke="#0b0d11" stroke-width="${scale * 2.5}"/>
        <path d="${d}" stroke="#34393e" stroke-width="${scale * 1.96}"/>
        <path d="${d}" stroke="#8b9194" opacity=".85" stroke-width="${scale * .45}" transform="translate(${-scale * .5} ${-scale * .44})"/>
      </g>`;
    }
    function plug([x, y, angle, scale], headphone) {
      // Retain the rendered headphone plug and add its cable relief. The
      // shotgun needs its own plug so no wireless receiver patch is used.
      return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
        ${headphone ? '' : `<circle r="3.9" fill="#07080a" cx="-.24" cy=".47" opacity=".66"/>
          <circle r="3.55" fill="${paint('metal')}"/><circle r="3.22" fill="${paint('rubber')}"/>`}
        <path d="M0 -2.15 H2.2 L7.5 -1.5 V1.5 L2.2 2.15 H0 A2.15 2.15 0 0 1 0 -2.15" fill="${paint('rubber')}"/>
        <rect x="1.3" y="-2.15" width=".65" height="4.3" fill="${paint(headphone ? 'metal' : 'suspension')}"/>
        ${repeat(4, i => `<rect x="${3 + i}" y="-1.7" width=".42" height="3.4" rx=".12" fill="#080a0d" opacity=".74"/>`)}
      </g>`;
    }
    // The two still cameras use right-angle plugs at the left body edge.
    function edgePlug([x, y], scale, receiver) {
      const direction = id === 'hcx1600' ? 1 : -1;
      const elbow = !receiver && direction === -1;
      const length = receiver ? 6 : elbow ? (id === 'g97' ? 5.1 : 4.4) : 11;
      return `<g transform="translate(${x} ${y}) scale(${direction * scale} ${scale})">
        ${elbow ? `<rect x="${length - 3.4}" y="1" width="3.8" height="5" rx=".55" fill="${paint('wheel')}"/>` : ''}
        <rect x="-.5" y="-3" width="${length + .8}" height="6" rx=".75" fill="${paint('rubber')}"/>
        <rect x=".5" y="-3" width=".45" height="6" fill="${paint('metal')}"/>
        ${elbow ? '' : `<rect x="${length - .5}" y="-2.2" width="1.4" height="4.4" rx=".45" fill="${paint('rubber')}"/>`}
      </g>`;
    }
    function mount(top) {
      const foot = top
        ? `<rect x="-9" y="-9" width="18" height="18" rx="1" fill="${paint('wheel')}"/>
           <circle r="10.2" fill="${paint('rubber')}" stroke="#15181a" stroke-width=".4"/>
           <circle r="9.45" fill="none" stroke="#697074" stroke-width=".22"/>`
        : `<rect x="-8" y="-2" width="16" height="2.5" rx=".4" fill="${paint('metal')}"/>
           <rect x="-10.1" y="-5.3" width="20.2" height="3.8" rx=".65" fill="${paint('wheel')}"/>
           ${repeat(22, i => `<path d="M${i * .88 - 9.25} -5.05v3.3" stroke="#030407" opacity=".58" stroke-width=".32"/>`)}
           <rect x="-10.8" y="-6.4" width="21.6" height="1.6" rx=".5" fill="${paint('rubber')}"/>`;
      return foot + [-1, 1].map(dir => `
        <g transform="scale(${top ? 1 : dir} ${top ? dir : 1})">
          <path d="${top ? 'M-10 5.5Q-11 10.4 -6 10.4H6Q11 10.4 10 5.5L7.8 5.5Q8.5 8.7 5.4 8.7H-5.4Q-8.5 8.7 -7.8 5.5Z' :
            'M2 -5C3 -10 11 -8.5 9 -17H6.9C8.3 -10 0 -11 .1 -5Z'}"
            fill="${paint('suspension')}" stroke="#481714" stroke-width=".22"/>
        </g>`).join('');
    }
    function barrel(top) {
      const sleeves = [-9, 6].map(x =>
        `<rect x="${x}" y="-6.85" width="3.4" height="13.7" rx=".46" fill="${paint('rubber')}" stroke="#0c0d10" stroke-width=".23"/>
         <rect x="${x + .4}" y="-6.85" width=".28" height="13.7" fill="#a4a5a7" opacity=".35"/>`).join('');
      return `<g transform="${top ? 'rotate(90)' : 'translate(0 -16.5)'}">
        <rect x="12" y="-2.45" width="7" height="4.9" rx="2" fill="${paint('rubber')}"/>
        <rect x="-62" y="-6" width="75" height="12" rx="1" fill="${paint('tube')}" stroke="#14171b" stroke-width=".23"/>
        <rect x="-62" y="-6.2" width="2.3" height="12.4" rx=".67" fill="${paint('rubber')}"/>
        <rect x="-59.4" y="-6" width=".46" height="12" fill="${paint('metal')}"/>
        ${repeat(18, i => `<rect x="${-57.25 + i * 2.43}" y="-4.15" width="1.04" height="8.3" rx=".51"
            fill="#0b0d10" stroke="#848789" stroke-opacity=".44" stroke-width=".16"/>`)}
        <rect x="-12.7" y="-6" width=".5" height="12" fill="#0b0c10"/>
        ${sleeves}
        <rect x="11.2" y="-6" width="1.8" height="12" rx=".55" fill="${paint('rubber')}"/>
      </g>`;
    }

    let groups = '';
    if (pose.rear) {
      const [x, y, scale] = pose.rear;
      const shoe = `translate(${x} ${y}) scale(${scale})`;
      const jack = (at, direction) => `
        <g transform="translate(${at.join(' ')}) scale(${scale} ${direction * scale})">
          <rect x="-10.5" y="-2" width="4.1" height="8" rx=".8" fill="${paint('wheel')}"/>
          <rect x="-11" y="-3.25" width="11.6" height="6.5" rx=".8" fill="${paint('rubber')}"/>
          <rect x="-1.35" y="-3.25" width=".55" height="6.5" fill="${paint('metal')}"/>
        </g>`;
      // The two left-side ports sit forward of the articulated LCD. Keep
      // each lead behind its bezel when the screen is swung out to the left.
      const [upper, lower] = pose.screen;
      groups = `<clipPath id="${prefix}clear">
          <rect x="0" y="-110" width="800" height="${upper + 110}"/>
          <rect x="0" y="${lower}" width="800" height="32"/>
        </clipPath>
        <style>.cam-body-image[data-media$="monitor-open-side"] ~ svg #${prefix}back { clip-path: ${paint('clear')} }</style>
        <g id="${prefix}back">
          <g class="cam-shotgun-rig">
            <g transform="${shoe}">${mount(false)}
              <circle cy="-16.5" r="7.2" fill="${paint('rubber')}" stroke="#131618" stroke-width=".45"/>
              <circle cy="-16.5" r="5.95" fill="${paint('wheel')}" stroke="#93999c" stroke-width=".2"/>
              <circle cy="-16.5" r="3.3" fill="#0b0e11"/>
            </g>
            ${cable(pose.mic, scale)}${jack(pose.edge, -1)}
            <g transform="${shoe}">${plug([0, -16.5, 180, 1], true)}</g>
          </g>
          <g class="cam-wireless-lead">
            ${cable(pose.wireless, scale)}${jack(pose.edge, -1)}
            <g transform="${shoe}">
              <rect x="-9" y="-6" width="18" height="6.5" rx=".5" fill="${paint('rubber')}"/>
              <rect x="-10" y="-2.2" width="20" height="2" rx=".3" fill="${paint('wheel')}"/>
              <rect x="-26" y="-18.5" width="7" height="5" rx=".7" fill="${paint('rubber')}"/>
              <rect x="-20" y="-27.5" width="40" height="23" rx="1.7" fill="${paint('tube')}" stroke="#181a1d" stroke-width=".24"/>
              <rect x="-19.35" y="-26.75" width="38.7" height="21.4" rx="1.2" fill="#353c42"/>
              <rect x="-15.5" y="-22.25" width="22" height="12.5" rx=".85" fill="#0e1419" stroke="#4e595f" stroke-width=".35"/>
              <rect x="-14.5" y="-21.25" width="20" height="10.5" rx=".45" fill="#1b3339"/>
              <path d="M-14 -21H2L-8 -11H-14Z" fill="#b2d3db" opacity=".08"/>
              ${[-19, -13].map(cy => `<circle cx="12.2" cy="${cy}" r="2.25" fill="${paint('rubber')}" stroke="#101114" stroke-width=".35"/>`).join('')}
            </g>
          </g>
          ${pose.phonesRear ? `<g class="cam-headphone-lead">${cable(pose.phonesRear, scale)}${jack([305, 245], 1)}</g>` : ''}
        </g>`;
    }
    if (pose.shoe) {
      const [x, y, scale] = pose.shoe;
      const top = view === 'top';
      const mirror = view === 'grip' ? -1 : 1;
      groups += `<g class="cam-shotgun-rig">${cable(pose.mic, scale)}
        <g transform="translate(${x} ${y}) scale(${scale * mirror} ${scale})">
          ${mount(top)}${barrel(top)}
        </g>
        ${top ? edgePlug(pose.edge, scale, false) : plug([...pose.jack, scale], false)}
      </g>`;
      if (pose.wireless) {
        groups += `<g class="cam-wireless-lead">${cable(pose.wireless, scale)}
          ${top ? edgePlug(pose.edge, scale, false) + edgePlug(pose.receiver, scale, true) : ''}
        </g>`;
      }
    }
    if (pose.phones) {
      groups += `<g class="cam-headphone-lead">${cable(pose.cord, pose.phones[3])}${plug(pose.phones, true)}</g>`;
    }
    svg.innerHTML = '<defs>' + defs + '</defs>' + groups;
    return svg;
  };
})();
