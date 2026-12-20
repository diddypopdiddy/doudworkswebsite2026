/* Shared lesson tasks, keyboard editing and Practice Editor project files. */
(function () {
  'use strict';
  const T = window.Textbook, el = T.el;
  const D = T.draw || (T.draw = {});
  const safe = text => String(text).replace(/[&<>"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
  const label = (x, y, text, size = 12, ink = '#171b1f', weight = 700) =>
    '<text x="' + x + '" y="' + y + '" fill="' + ink + '" font-family="Inter, sans-serif" font-size="' + size + '" font-weight="' + weight + '">' + safe(text) + '</text>';
  D.editCards = (heading, cards) => {
    const width = 284 / cards.length;
    const boxes = cards.map(([name, ...lines], index) => {
      const x = 18 + index * width;
      const max = Math.floor((width - 20) / 5.4);
      const words = text => {
        const rows = [];
        for (const word of String(text).split(' ')) {
          if (rows.length && rows[rows.length - 1].length + word.length + 1 <= max) rows[rows.length - 1] += ' ' + word;
          else rows.push(word);
        }
        return rows;
      };
      const titleSize = Math.min(11, (width - 15) / (String(name).length * 0.56));
      return '<rect x="' + x + '" y="47" width="' + (width - 6) + '" height="107" rx="8" fill="#fff" stroke="#a9a6a0"/>' +
        '<rect x="' + (x + 9) + '" y="60" width="15" height="5" rx="2" fill="#3157c8"/>' +
        label(x + 9, 84, name, titleSize) + lines.flatMap(words).slice(0, 4).map((text, i) => label(x + 9, 104 + i * 14, text, 10, '#515961', 600)).join('');
    });
    return D.svg('<rect width="320" height="180" rx="8" fill="#f3f1ec"/>' + label(18, 30, heading, 14) + boxes.join(''));
  };
  D.editTimeline = ({ title, lanes, length, marks = [] }) => {
    const start = 44, trackW = 258;
    const px = seconds => start + trackW * seconds / length;
    const height = Math.min(42, 103 / lanes.length);
    const track = lanes.map(({ name, clips }, i) => {
      const y = 59 + height * i;
      return label(15, y + 16, name, 10) +
        '<rect x="' + start + '" y="' + y + '" width="' + trackW + '" height="' + (height - 4) + '" rx="3" fill="#d4d5d8"/>' +
        clips.map(([text, a, end, look]) => {
          const x = px(a), width = px(end) - x;
          const fill = look === 'gap' ? '#fff' : look === 'detail' ? '#a54f2b' : name.startsWith('A') ? '#275c47' : '#3157c8';
          return '<rect x="' + x + '" y="' + (y + 2) + '" width="' + (width - 1) + '" height="' + (height - 8) + '" rx="3" fill="' + fill + '"/>' +
            (width >= 28 ? label(x + 4, y + 15, text, width >= 58 ? 9 : 7, look === 'gap' ? '#171b1f' : '#fff') : '');
        }).join('');
    });
    return D.svg('<rect width="320" height="180" rx="8" fill="#f3f1ec"/>' + label(15, 27, title, 14) +
      label(start, 49, '0 s', 9) + label(278, 49, length + ' s', 9) + track.join('') +
      marks.map(([text, t]) => '<path d="M' + px(t) + ' 54 v108" stroke="#171b1f" stroke-width="1.5" stroke-dasharray="3 2"/>' +
        label(Math.min(px(t) + 3, 267), 170, text, 9)).join(''));
  };
  D.editorLayout = hiddenLabels => D.svg(
    '<rect width="320" height="180" rx="8" fill="#242833"/>' +
    '<rect x="12" y="14" width="102" height="72" rx="5" fill="#f3f1ec"/>' +
    '<rect x="123" y="14" width="185" height="72" rx="5" fill="#151922"/>' +
    T.plate('still-room-sit',171,18,94,52) +
    T.plate('still-hall-empty',77,42,31,17) + T.plate('still-room-sit',77,62,31,17) +
    '<rect x="12" y="97" width="296" height="69" rx="5" fill="#e7e3d8"/>' +
    '<path d="M41 125h251m-251 22h251" stroke="#a7a59e" stroke-width="14"/>' +
    '<path d="M48 125h56m3 0h65m5 0h43" stroke="#3157c8" stroke-width="12"/>' +
    '<path d="M149 110v53" stroke="#b86533" stroke-width="3"/>' +
    (hiddenLabels ? label(27, 51, 'A', 20) + label(208, 79, 'B', 12, '#fff') + label(22, 114, 'C', 12)
      : label(22, 35, 'Media Pool') + label(22, 56, 'Hall.mp4', 9) + label(22, 70, 'Library.mp4', 9) +
        label(191, 80, 'Viewer', 10, '#fff') + label(21, 115, 'Timeline', 10) + label(21, 129, 'V1', 9) + label(21, 151, 'A1', 9)));
  function mediaDefinition(id) {
    const record = T.mediaRecord(id);
    T.mediaUsed.add(id);
    if (!record || record.status === 'placeholder') return null;
    return {
      id,
      name: record.name || record.title || record.file.split('/').pop(),
      src: T.mediaURL(record),
      type: record.type === 'photo' ? 'image' : record.type,
      duration: record.duration,
      audio: record.audio,
      peaks: record.peaks || window.PracticeWaves?.[id],
      peakRate: record.peakRate || (window.PracticeWaves?.[id] ? 25 : undefined)
    };
  }

  // An accessible alternative to coordinates and dragging. The edits still go
  // through the same playhead, clips and undo history as the visual editor.
  function keyboardControls(editor, level) {
    const pool = el('select', { 'aria-label': 'Media Pool clip' }, editor.media.map(m => el('option', { value: m.id, text: m.name })));
    const track = el('select', { 'aria-label': 'Destination track' });
    const clips = el('select', { 'aria-label': 'Timeline clips', multiple: true, size: 3 });
    const seconds = el('input', { type: 'number', min: 0, max: 3600, step: 'any', value: 0, 'aria-label': 'Time in seconds' });
    const status = el('p', { className: 'hint-line', role: 'status' });
    const readout = el('output', { className: 'editor-readout', 'aria-label': 'Playhead and selected clip' });
    const display = t => +t.toFixed(3) + ' s';
    const time = () => seconds.value === '' || !seconds.validity.valid ? NaN : Number(seconds.value);
    const chosen = () => Array.from(clips.selectedOptions, option => option.value);
    function select() {
      editor.clearSel();
      chosen().forEach(id => {
        const clip = editor.clipById(id);
        if (clip && !editor.sel.has(id)) editor.select(clip, true);
      });
      editor.renderTimeline();
      editor.renderInspector();
      editor.runChecks();
    }
    function watch(api) {
      const list = api.clips(), tracks = api.tracks();
      if (api.poolSelection && pool.value !== api.poolSelection) { pool.value = api.poolSelection; matchTrack(); }
      const selectedTrack = track.value;
      const signature = JSON.stringify(tracks.map(t => t.name));
      if (track.dataset.list !== signature) {
        track.replaceChildren(...tracks.map(t => el('option', { value: t.name, text: t.name })));
        if (tracks.some(t => t.name === selectedTrack)) track.value = selectedTrack;
        track.dataset.list = signature;
      }
      const next = JSON.stringify(list.map(c => [c.id, c.track, c.name, c.start, c.in, c.out]));
      if (clips.dataset.list !== next) {
        const ids = new Set(chosen());
        clips.replaceChildren(...list.map(c => el('option', {
          value: c.id,
          text: c.track + ' · ' + c.name + ' · ' + +c.start.toFixed(3) + ' s',
          selected: ids.has(c.id)
        })));
        clips.dataset.list = next;
      }
      const picked = chosen();
      if (api.selected.length && !picked.some(id => api.selected.includes(id))) clips.value = api.selected[0];
      const clip = list.find(c => c.id === chosen()[0]);
      const value = 'Playhead ' + display(api.playhead) + (clip
        ? ' · ' + clip.track + ' ' + display(clip.start) + '–' + display(clip.end) + ' · Source ' + display(clip.in) + '–' + display(clip.out) + ' · Duration ' + display(clip.duration)
        : '');
      if (readout.textContent !== value) readout.textContent = value;
    }
    function seek() {
      if (!Number.isFinite(time())) return false;
      editor.stop();
      editor.setPlayhead(editor.fr(time()));
      editor._ensureVisible();
      return true;
    }
    function edit(op) {
      if (!pool.value) return false;
      const videos = editor.vTracks();
      const selected = videos.findIndex(t => editor.trackLabel(t) === track.value);
      if ((selected >= 0) === (editor.mediaById(pool.value).kind === 'audio')) return false;
      if (selected >= 0) editor.targetV = selected;
      else editor.targetA = editor.aTracks().findIndex(t => editor.trackLabel(t) === track.value);
      editor.poolSel = pool.value;
      editor.renderPool();
      if (editor.editFromPool(op) === false) return false;
      editor.runChecks();
      const added = editor.api().clips(track.value).find(c => c.media === pool.value && editor.sel.has(c.id));
      if (added) clips.value = added.id;
    }
    function operation(label, action) {
      return T.button(label, () => {
        const ok = action();
        if (ok !== false) watch(editor.api());
        status.textContent = ok === false ? 'Check the selected clip, time and destination. Unlock linked tracks before editing.' : '';
      }, 'small');
    }
    function resizeTrack(delta) {
      const lane = editor.tracks.find(t => editor.trackLabel(t) === track.value);
      if (!lane) return false;
      editor.setTrackHeight([lane], lane.h + delta);
      editor.toast(track.value + ' height · ' + lane.h + ' px');
    }
    function inspect() {
      if (!chosen().length) return false;
      select();
      editor.toggleInspector(true);
      const field = editor.ui.inspBody.querySelector('.nle-field .nle-text, .nle-field .nle-num');
      if (field) field.focus();
    }
    function title(key) {
      if (!seek()) return false;
      editor.applyLibItem({ type:'title', key });
      editor.toggleInspector(true);
    }
    const group = children => el('div', { className: 'editor-form-row' }, children);
    clips.addEventListener('change', select);
    function matchTrack() {
      const media = editor.mediaById(pool.value);
      if (!media) return;
      const prefix = media.kind === 'audio' ? 'A' : 'V';
      if (!track.value.startsWith(prefix) && Array.from(track.options).some(o => o.value === prefix+'1')) track.value = prefix+'1';
    }
    pool.addEventListener('change', () => {
      matchTrack();
      editor.poolSel = pool.value;
      editor.renderPool();
      editor.runChecks();
    });
    const panel = el('details', { className: 'editor-keyboard' },
      el('summary', { text: 'Edit with the keyboard' }),
      el('p', { text: 'Select a clip and enter a time in seconds. For trims, use the source time. For Move clip, choose the destination and timeline time. Moving onto another shot replaces that section. For Insert or Overwrite, choose Set playhead first.' }),
      readout,
      group([operation('Play / Pause', () => editor.togglePlay()), operation('Previous cut', () => editor.jumpEdit(-1)),
        operation('Next cut', () => editor.jumpEdit(1)), operation('Undo', () => editor.undo()), operation('Redo', () => editor.redo())]),
      group([el('label', {}, 'Time (seconds)', seconds), operation('Set playhead', seek), level > 1 ? operation('Add marker', () => editor.addMarker()) : null, operation('Back one frame', () => editor.stepFrames(-1)), operation('Forward one frame', () => editor.stepFrames(1))]),
      group([el('label', {}, 'Media Pool', pool), el('label', {}, 'Destination', track),
        operation('Preview source', () => editor.previewSource(pool.value)),
        operation('Append', () => edit('append')),
        operation('Make track taller', () => resizeTrack(16)),
        operation('Make track shorter', () => resizeTrack(-16)),
        level > 1 ? operation('Insert', () => edit('insert')) : null,
        level > 1 ? operation('Overwrite', () => edit('overwrite')) : null,
        level > 1 ? operation('Replace', () => edit('replace')) : null]),
      group([el('label', {}, 'Timeline clips', clips),
        level > 1 ? operation('Inspect selected', inspect) : null,
        operation('Move clip', () => editor.moveClipTo(chosen()[0], track.value, time())),
        operation('Trim start', () => editor.trimClipTo(chosen()[0], 'l', time())),
        operation('Trim end', () => editor.trimClipTo(chosen()[0], 'r', time()))]),
      level > 1 ? group([
        operation('Split at playhead', () => { select(); return editor.splitAtPlayhead(); }),
        operation('Close gap before clip', () => {
          const c = editor.clipById(chosen()[0]);
          if (!c) return false;
          const lane = editor.trackOf(c);
          const gap = editor.api().gaps(editor.trackLabel(lane)).find(g => editor.fr(c.start) === g.end);
          return !!gap && editor.closeGap(lane, gap.start, gap.end);
        }),
        operation('Delete selected', () => { if (!chosen().length) return false; select(); editor.deleteSelection(false); }),
        operation('Ripple delete selected', () => { if (!chosen().length) return false; select(); editor.deleteSelection(true); }),
        operation('Link selected audio and video', () => editor.setSelectionLink(chosen(), true)),
        operation('Unlink selected', () => editor.setSelectionLink(chosen(), false))
      ]) : null,
      level > 1 ? group([
        operation('Audio fade in', () => editor.setClipTransition(chosen()[0], 'in', 'afade0')),
        operation('Audio fade out', () => editor.setClipTransition(chosen()[0], 'out', 'afade0')),
        level === 3 ? operation('Fade from black', () => editor.setClipTransition(chosen()[0], 'in', 'dip')) : null,
        level === 3 ? operation('Fade to black', () => editor.setClipTransition(chosen()[0], 'out', 'dip')) : null
      ]) : null,
      level === 3 ? group([
        operation('Cross Dissolve at start', () => editor.setClipTransition(chosen()[0], 'in', 'dissolve')),
        operation('Remove transitions', () => {
          const c = editor.clipById(chosen()[0]);
          if (!c || editor.trackOf(c).locked || !(c.tIn || c.tOut)) return false;
          editor.saveUndo();
          c.tIn = c.tOut = null;
          editor.selTrans = null;
          editor.changed();
        }),
        operation('Add Text above picture', () => title('text')),
        operation('Add lower third above picture', () => title('lowerLeft'))
      ]) : null,
      status);
    watch(editor.api());
    matchTrack();
    return { panel, watch };
  }

  /* Walkthrough targets shared by the editor lessons. The api passed in also has .tool. */
  T.editorGuide = {
    // Select a clip by name, open the Inspector and set its volume.
    volume: (name, value) => api => {
      const c = api.clips().find(x => x.name === name);
      if (!c || !api.selected.includes(c.id)) return { at: 'clip:' + name, say: 'Click <b>' + name + '</b> to select it.' };
      return [{ at: 'field:Volume', say: 'Set <b>Volume</b> to about <b>' + value + '</b>. Drag the slider or type in the box.' }, { at: 'button:Inspector', say: 'Open the <b>Inspector</b>.' }];
    },
    // Drag a transition from the Effects Library onto a clip edge ('in' or 'out').
    // label: how to name the clip in the bubble (defaults to its clip name).
    transition: (edge, clip, fx, cat, label) => [
      { at: 'fx:' + fx, to: (edge === 'in' ? 'clipstart:' : 'clipend:') + clip, say: 'Drag <b>' + fx + '</b> onto the ' + (edge === 'in' ? 'start' : 'end') + ' of ' + (label || clip) + '.' },
      { at: 'cat:' + cat, say: 'Open <b>' + (cat === 'atrans' ? 'Audio' : 'Video') + ' Transitions</b> in the Effects Library.' },
      { at: 'button:Effects', say: 'Click <b>Effects</b> above the Media Pool.' }
    ]
  };

  // Timeline files contain decisions only. Resolve IDs against this lesson's pool.
  function timelineFile(editor, raw, project) {
    const fail = message => { throw new Error(message || 'This timeline is damaged or incomplete. Choose another download.'); };
    const require = condition => { if (!condition) fail(); };
    const record = value => value && typeof value === 'object' && !Array.isArray(value);
    const fields = (value, names) => {
      require(record(value));
      const keys = names.split(' ').filter(Boolean);
      require(Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value,k)));
    };
    const string = v => typeof v === 'string' && v.length <= 16000;
    const color = v => string(v) && /^#[0-9a-f]{6}$/i.test(v);
    const range = (n, min = 0, max = 7200) => Number.isFinite(n) && min <= n && n <= max;
    const ids = new Set(), used = new Set(), lib = window.PracticeEditor.library;
    const bundled = new Map();
    const unique = (id, prefix) => {
      require(string(id) && id.startsWith(prefix) && /^[a-z0-9]{2,32}$/.test(id) && !ids.has(id));
      ids.add(id);
    };
    let state;
    try { state = JSON.parse(raw); } catch { fail('Choose a JSON file saved with Download timeline.'); }
    if (!record(state)) fail();
    // Older downloads have just the four snapshot fields.
    if (Object.hasOwn(state,'format')) {
      if (state.format !== 'Practice Editor' || state.version !== 1 || state.project !== project || state.fps !== editor.fps)
        fail(project === 'editing-tools/the-note' ? 'Choose a timeline from this version of The Note.' : 'Choose a timeline saved in this lesson.');
      const { tracks, markers, inPt, outPt, mix } = state;
      state = { tracks, markers, inPt, outPt };
      if (mix !== undefined) state.mix = mix;
    }
    fields(state, 'tracks markers inPt outPt' + (state.mix === undefined ? '' : ' mix'));
    require(Array.isArray(state.tracks) && state.tracks.length <= 64 && Array.isArray(state.markers) && state.markers.length <= 1000);
    require([state.inPt,state.outPt].every(t => t === null || range(t)));
    require(state.inPt === null || state.outPt === null || state.inPt < state.outPt);
    for (const marker of state.markers) {
      fields(marker, 'id t');
      unique(marker.id,'k');
      require(range(marker.t));
    }
    let count = 0;
    for (const track of state.tracks) {
      fields(track, 'id type name locked enabled muted solo h clips');
      unique(track.id,'t');
      const audio = track.type === 'audio';
      require((audio || track.type === 'video') && string(track.name) && range(track.h,30,160));
      require([track.locked,track.enabled,track.muted,track.solo].every(v => typeof v === 'boolean'));
      require(Array.isArray(track.clips));
      let end = 0;
      for (const c of track.clips) {
        fields(c, 'id kind mediaId key name start dur srcIn tIn tOut filters disabled flag color link tf volume props');
        unique(c.id,'c');
        require(++count <= 2000 && string(c.name) && (c.kind === 'audio') === audio && typeof c.disabled === 'boolean');
        require(range(c.start) && range(c.dur, 1/editor.fps - 1e-6) && range(c.srcIn,['video','audio'].includes(c.kind) ? -1e-6 : -7200) && c.start >= end - editor.EPS);
        end = c.start + c.dur;
        require(range(c.volume,0,1) && (c.flag === null || c.flag === 'blue') && (c.color === null || color(c.color)));
        require(c.link === null || (string(c.link) && /^L[a-z0-9]{1,32}$/.test(c.link)));
        fields(c.tf, 'zoom x y rot opacity');
        require(range(c.tf.zoom,.1,4) && range(c.tf.x,-1920,1920) && range(c.tf.y,-1080,1080) && range(c.tf.rot,-180,180) && range(c.tf.opacity,0,1));
        for (const tr of [c.tIn,c.tOut]) {
          if (tr === null) continue;
          fields(tr,'type dur');
          require(string(tr.type) && Object.hasOwn(lib.transitions,tr.type) && !!lib.transitions[tr.type].audio === audio && range(tr.dur,.001,10));
        }
        require(Array.isArray(c.filters) && c.filters.length <= 100);
        for (const f of c.filters) {
          fields(f,'type amount');
          require(string(f.type) && Object.hasOwn(lib.filters,f.type));
          const def = lib.filters[f.type];
          require(def.fixed ? f.amount === 1 : range(f.amount,def.min,def.max));
        }
        if (c.kind === 'title' || c.kind === 'generator') {
          const catalog = c.kind === 'title' ? lib.titles : lib.generators;
          require(c.mediaId === null && string(c.key) && Object.hasOwn(catalog,c.key));
          const template = catalog[c.key].props || {};
          fields(c.props, Object.keys(template).join(' '));
          for (const k of Object.keys(template)) {
            const v = c.props[k];
            require(k === 'size' ? range(v,16,300) : k === 'color' ? color(v) : k === 'bold' ? typeof v === 'boolean' : string(v));
          }
        } else {
          fields(c.props,'');
          require(c.key === null);
          if (c.kind === 'adjustment') { require(c.mediaId === null); continue; }
          require(string(c.mediaId));
          let m = editor.mediaById(c.mediaId);
          if (!m && editor.importLibrary) {
            // Resolve only this editor's built-in files. Never load a path from the JSON.
            const def = editor.importLibrary.definition(c.mediaId);
            if (def) {
              if (!bundled.has(def.id)) bundled.set(def.id, { ...def, kind: def.type, hasAudio: def.audio });
              m = bundled.get(def.id);
            }
          }
          if (!m) fail('Missing source “' + c.mediaId.slice(0,120) + '”. Open the matching textbook project.');
          require(c.kind === m.kind || (audio && m.kind === 'video' && m.hasAudio));
          if (m.kind !== 'image' && c.srcIn + c.dur > m.duration + 1/editor.fps) fail('The edit runs past the end of ' + m.name + '.');
          used.add(m);
        }
      }
    }
    require(['video','audio'].every(type => state.tracks.some(t => t.type === type)));
    if (state.mix !== undefined) {
      require(record(state.mix));
      const channels = new Set(['master', ...state.tracks.filter(t => t.type === 'audio').map(t => t.id)]);
      require(Object.entries(state.mix).every(([id, gain]) => channels.has(id) && range(gain, 0, 1)));
      if (!editor.mixer) fail('Open this mix in the standalone Practice Editor.');
    }
    for (const [id, placeholder] of bundled) {
      used.delete(placeholder);
      used.add(editor.importLibrary.ensure(id));
    }
    return { state, used };
  }

  function handoff(b, current) {
    const status = el('p', { className:'hint-line', role:'status' });
    const input = el('input', { type:'file', accept:'.json,application/json', hidden:true, 'aria-label':'Timeline JSON file' });
    const open = T.button('Open timeline', () => input.click(), 'small');
    const download = T.button('Download timeline', () => {
      const editor = current();
      if (editor.allClips().some(c => c.mediaId && editor.mediaById(c.mediaId)?.sessionOnly)) {
        status.textContent = 'This timeline uses files from your device. They only work in this tab. Remove those clips to download a reusable practice timeline.';
        return;
      }
      const file = { format:'Practice Editor', version:1, project:b.project, fps:editor.fps, ...editor.getState() };
      const raw = JSON.stringify(file);
      const blob = new Blob([raw], { type:'application/json' });
      try {
        if (blob.size > 4000000) throw new Error('This timeline exceeds 4 MB. Shorten the edit before saving.');
        timelineFile(editor, raw, b.project);
      } catch (error) {
        status.textContent = 'Keep this tab open. ' + error.message + ' Undo the last change and try again.';
        return;
      }
      const link = el('a', { href:URL.createObjectURL(blob), download:b.download });
      try { link.click(); }
      catch {
        URL.revokeObjectURL(link.href);
        status.textContent = 'Keep this tab open. Allow downloads for this page and try again.';
        return;
      }
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      status.textContent = 'Check Downloads for “' + b.download + '” before leaving. Keep the newest copy.';
    }, 'primary small');
    input.addEventListener('change', async () => {
      const file = input.files[0];
      input.value = '';
      if (!file || open.disabled) return;
      open.disabled = true;
      status.textContent = 'Checking timeline and source clips…';
      try {
        if (file.size > 4000000) throw new Error('Choose the small JSON timeline file, not a video.');
        const editor = current();
        const { state, used } = timelineFile(editor, await file.text(), b.project);
        const deadline = Date.now() + 10000;
        while ([...used].some(m => !m.ready && !m.offline) && Date.now() < deadline)
          await new Promise(resolve => setTimeout(resolve,100));
        const missing = [...used].find(m => m.offline || !m.ready);
        if (missing) throw new Error('Cannot open ' + T.mediaRecord(missing.id).file + '. Check the textbook media and try again.');
        if (editor.allClips().length || editor._snapshot() !== editor.initial) {
          if (!confirm('Replace your current edit with “' + file.name + '”? Cancel to download your work first.')) {
            status.textContent = 'Your current edit is unchanged.';
            return;
          }
        }
        editor.loadState(state);
        status.textContent = 'Opened “' + file.name + '”. Play from the start to check picture and sound. Undo restores the previous edit.';
      } catch (error) {
        status.textContent = (error instanceof Error && error.name === 'Error' ? error.message : 'Could not read this file. Choose a downloaded timeline.') + ' Your current edit is unchanged.';
      } finally { open.disabled = false; }
    });
    if (b.freePractice || b.lessonWorkspace) {
      const reset = T.button(b.lessonWorkspace && b.task ? 'Reset exercise' : 'New timeline', () => {
        const editor = current();
        if (!editor || (editor._snapshot() !== editor.initial &&
            !confirm('Reset this timeline? Download your current edit first if you want to keep it.'))) return;
        editor.reset();
        status.textContent = '';
      }, 'small');
      return el('header', { className: 'practice-bar' },
        el('a', { href: T.url('index.html'), text: '← Textbook' }),
        el('h1', { text: 'Practice Editor' }),
        el('span', { className: 'practice-note', text: 'No autosave' }),
        reset, open, input, download, status);
    }
    return el('div', { className:'editor-handoff' },
      el('p',{text:'Download before leaving or refreshing. Nothing saves automatically. To continue on another computer, bring the JSON file and open it here in the same textbook. The file contains your edits, without the footage.'}),
      el('div',{className:'editor-actions'}, download, open, input, status));
  }

  T.blocks['editor-exercise'] = b => {
    const lesson = !b.freePractice || b.lessonWorkspace;
    const slug = document.body?.dataset?.topic;
    if (lesson) b = { project:'lesson/' + slug, download:(slug || 'Practice') + ' - timeline.json', ...b, lessonWorkspace:true };
    const level = lesson ? 3 : b.level || 1;
    const records = b.media || [];
    const media = records.map(mediaDefinition).filter(Boolean);
    const missing = records.filter(id => !media.some(m => m.id === id));
    const wrapper = el('div', { className: 'editor-exercise' });
    const small = el('p', { className: 'editor-small card', hidden: true },
      b.freePractice && !window.TEXTBOOK_CONFIG?.editorOnly ? [el('a', { href: T.url('index.html'), text: '← Textbook' }), ' · Open the Practice Editor on a computer.'] :
        b.freePractice ? 'Open the Practice Editor on a computer.' :
        'Open this lesson on a computer to use the Practice Editor.');
    const work = el('div', { className: 'editor-work', hidden: true });
    const mount = el('div');
    const hint = el('p', { className: 'hint-line', role: 'status' });
    const touchOnly = matchMedia('(max-width: 600px) and (pointer: coarse) and (any-hover: none)');
    let editor, keys, guide, results = [], lastHint = -1;
    const assignment = b.freePractice ? null : b.task;
    const steps = assignment?.steps || [];
    // Tour steps (advance: 'click' or 'next') are finished by the guide rather than a check.
    const task = assignment && Object.assign({}, assignment, { steps: steps.map((s, i) => Object.assign({}, s, {
      check: api => !!(guide && guide.manual.has(i)) || (s.check ? s.check(api) : false)
    })) });
    const hintButton = T.button('Show me a hint', () => {
      const index = steps.findIndex((_, i) => !results[i]);
      lastHint = index;
      hint.textContent = index < 0 ? 'All steps are complete.' : (steps[index].hint || 'Read the first unfinished step.');
    }, 'small');
    const controls = el('div', { className: 'editor-actions' }, steps.length ? hintButton : null,
      T.button('Replay from start', () => { editor.stop(); editor.setPlayhead(0); editor.play(); }, 'small'), hint);
    if (b.download) work.append(handoff(b, () => editor));
    const standins = records.some(id => T.mediaRecord(id)?.status === 'standin');
    if (!b.freePractice && standins) work.append(el('p', { className:'caption', text: records.includes('p8-interview')
      ? 'The interview uses a still image. Watch the timeline for changes to the picture or text.'
      : 'These practice clips simulate an edit. Replay your timeline after each change.' }));
    missing.forEach(id => work.append(T.mediaRecord(id) ? T.placeholderBox(T.mediaRecord(id), true) : el('p', { text: 'Missing editor media: ' + id })));
    work.append(mount);
    if (!b.freePractice) work.append(controls);
    wrapper.append(small, work);
    let loading = false, ready = !lesson;
    function syncEditor() {
      // Never build the timeline at zero width on an unopened lesson step.
      if (wrapper.closest?.('.nb-screen:not(.nb-current)')) return;
      const needsDesktop = touchOnly.matches;
      small.hidden = !needsDesktop;
      work.hidden = needsDesktop;
      if (needsDesktop) {
        editor?.source?.stop();
        editor?.stop();
        return;
      }
      if (editor) return;
      if (!ready) {
        if (loading) return;
        loading = true;
        T.editorAssets().then(() => {
          media.forEach(m => {
            if (!m.peaks && window.PracticeWaves?.[m.id]) { m.peaks = window.PracticeWaves[m.id]; m.peakRate = 25; }
          });
          ready = true;
          syncEditor();
        }).catch(error => {
          mount.textContent = 'The editor could not load. Open the complete textbook folder and reload this page.';
          console.error(error);
        });
        return;
      }
      if (!window.PracticeEditor) {
        mount.textContent = 'Practice Editor files are missing.';
        return;
      }
      const options = lesson ? { resolveMode:true, poolView:'grid', layout:{left:.265,viewer:.545}, ...b.options } : b.options || {};
      const opts = Object.assign({}, options, {
        level,
        height: b.height || 'auto',
        media,
        timeline: b.timeline || { video: 1, audio: 1 },
        task,
        allow: Object.assign({ import: !!lesson, addTracks: level > 1, library: level > 1 }, options.allow),
        onChange: api => { if (keys) keys.watch(api); },
        onTaskResults: value => {
          results = value;
          hintButton.disabled = results.every(Boolean);
          if (lastHint >= 0 && results[lastHint]) { hint.textContent = ''; lastHint = -1; }
          syncGuide();
        }
      });
      editor = window.PracticeEditor.mount(mount, opts);
      if (!b.freePractice) makeGuide();
      keys = keyboardControls(editor, level);
      work.append(keys.panel);
      if (lesson) T.lessonEditor.mount(editor, work, b);
      if (b.freePractice && b.onReady) b.onReady(editor, work);
    }
    /* Walkthrough guide (shared/guide.js). Shorthand targets inside the editor:
         media:<id>               a clip in the Media Pool
         clip:<id>[@V1]           that clip on the timeline (by media id or clip name; @track narrows it)
         clipid:<id>              a timeline clip by its api id
         clipstart:<id> / clipend:<id>   the trim handle at the start or end of that clip
         button:<tooltip>         a toolbar or transport button, e.g. button:Undo, button:Insert clip
         tool:select | trim | blade      an edit-mode button
         track:V1 / lane:A1       a track header or the lane beside it
         panel:Media Pool | Timeline | Inspector | Effects Library | Timeline viewer
         menu:<label>             an item in the open right-click menu
         solo:A1 / mute:A1 / lock:V1     a track header button
         marker:1                 the first marker on the ruler (2 for the second, and so on)
         fx:<name>                an Effects Library item, e.g. fx:Dip to Color, fx:Cross Fade 0 dB
         cat:vtrans | atrans | titles    an Effects Library category
         field:Volume             an Inspector slider for the selected clip */
    function find(t) {
      const root = editor.root;
      const i = t.indexOf(':'), kind = i > 0 ? t.slice(0, i) : t, arg = i > 0 ? t.slice(i + 1).trim() : '';
      const lead = (l, a) => { l = String(l || '').toLowerCase(); a = a.toLowerCase(); return l === a || l.startsWith(a + ' ') || l.startsWith(a + ' (') || l.startsWith(a + ' —'); };
      const any = (sel, test) => [...root.querySelectorAll(sel)].find(n => !n.closest('[hidden]') && test(n)) || null;
      const clipOf = spec => {
        const [media, track] = spec.split('@');
        const c = editor.api().clips(track || undefined).find(x => x.media === media || x.name === media);
        return c ? root.querySelector('.nle-clip[data-id="' + CSS.escape(c.id) + '"]') : null;
      };
      const header = name => any('.nle-th', n => (n.querySelector('.nle-th-id') || {}).textContent === name);
      switch (kind) {
        case 'media': return root.querySelector('.nle-pool [data-media="' + CSS.escape(arg) + '"]');
        case 'clip': return clipOf(arg);
        case 'clipid': return root.querySelector('.nle-clip[data-id="' + CSS.escape(arg) + '"]');
        case 'clipstart': case 'clipend': { const c = clipOf(arg); return c && c.querySelector(kind === 'clipstart' ? '.nle-trim-l' : '.nle-trim-r'); }
        case 'button': return any('button[title]', n => lead(n.title, arg)) || any('button', n => lead(n.textContent.trim(), arg));
        case 'tool': return editor.ui.tools && editor.ui.tools[arg] || null;
        case 'track': return header(arg);
        case 'lane': { const hd = header(arg); return hd && root.querySelector('.nle-lane[data-track="' + CSS.escape(hd.dataset.track) + '"]'); }
        case 'panel': return root.querySelector('[aria-label="' + CSS.escape(arg) + '"]');
        case 'menu': return any('.nle-menu:not([hidden]) .nle-mi', n => lead(n.textContent.trim(), arg));
        case 'solo': case 'mute': case 'lock': { const hd = header(arg); return hd && hd.querySelector('[data-act="' + kind + '"]'); }
        case 'marker': return root.querySelectorAll('.nle-ruler .nle-mark')[(+arg || 1) - 1] || null;
        case 'fx': return any('.nle-libitem', n => lead(String(n.getAttribute('aria-label')).replace(/^Apply /, ''), arg));
        case 'cat': return root.querySelector('.nle-tree-r[data-category="' + CSS.escape(arg) + '"]');
        case 'field': { const f = any('.nle-insp .nle-field', n => (n.querySelector('.nle-flabel') || {}).textContent === arg); return f && f.querySelector('.nle-range, .nle-text'); }
        default: return null;
      }
    }
    function makeGuide() {
      if (!steps.length || !T.guide || !editor.ui.task) return;
      guide = T.guide.create({
        host: editor.root, mode: b.guide || 'tasks', lock: !!b.guideLock,
        format: x => T.rich ? T.rich(String(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')) : x,
        steps: () => steps.map((s, i) => ({ text: s.text, say: s.say, target: s.target, advance: s.advance, done: !!results[i] })),
        find, context: () => Object.assign(editor.api(), { tool: editor.tool }),
        onMode: () => syncGuide(),
        onManual: () => editor.runChecks(),
        nudge: on => editor.ui.task.classList.toggle('guide-nudge', on)
      });
      wrapper._guide = guide; // for the automated checks in specs/checks
      const head = editor.ui.task.querySelector('.nle-task-head');
      if (guide.switchEl) head.insertBefore(guide.switchEl, editor.ui.taskCount);
      const hide = guide.switchEl?.querySelector('[data-mode="free"]');
      if (hide) hide.textContent = 'Hide steps';
      editor.ui.freeNote = el('p', { className: 'guide-freenote', hidden: true, text: 'Choose Tasks or Walk me through to show the steps.' });
      editor.ui.task.append(editor.ui.freeNote);
      const reset = editor.reset.bind(editor);
      editor.reset = () => { guide.manual.clear(); reset(); };
      syncGuide();
    }
    /* Show the steps the way the current mode wants them. */
    function syncGuide() {
      if (!guide) return;
      const mode = guide.mode, list = editor.ui.taskSteps;
      const current = mode === 'guided' ? steps.findIndex((_, i) => !results[i]) : -1;
      list.hidden = mode === 'free';
      editor.ui.freeNote.hidden = mode !== 'free';
      editor.ui.taskCount.hidden = mode === 'free';
      hintButton.hidden = mode !== 'tasks';
      if (mode !== 'tasks') hint.textContent = '';
      [...list.children].forEach((li, i) => {
        li.classList.toggle('guide-current', i === current);
        li.querySelectorAll('.guide-showme').forEach(n => n.remove());
        if (mode === 'tasks' && steps[i].target && !results[i]) li.append(T.guide.showMeButton(guide, i));
      });
      guide.update();
    }
    // The mount needs the page's real dimensions for its initial zoom.
    wrapper.addEventListener('textbook-open', syncEditor);
    wrapper.addEventListener('textbook-pause', () => {
      editor?.source?.stop();
      editor?.stop();
    });
    requestAnimationFrame(syncEditor);
    touchOnly.addEventListener('change', syncEditor);
    return { el: wrapper, wide: true, interactive: true, printNote: 'Open this lesson in the digital textbook to use the Practice Editor.' };
  };
})();
