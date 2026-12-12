/* Import Media resolves trusted bundled and lesson IDs. A timeline file
   cannot supply a URL or make an unrelated lesson's media available. */
(() => {
  'use strict';
  const sources = Object.freeze([
    'hall-reverse', 'note-insert', 'p10-kuleshov-face',
    'p8-note-exterior', 'p8-note-hall', 'hall-medium', 'p8-note-wide',
    'p8-note-medium', 'p8-note-detail', 'p8-note-reaction', 'p8-pickup',
    'coverage-cutaway', 'backpack-pickup'
  ]);

  window.attachMedia = function (editor) {
    const T = window.Textbook, el = T.el, pool = editor.ui.poolBody;
    const lesson = editor.opts.activity ? [] : editor.media.map(m => m.id)
      .filter(id => !sources.includes(id) && T.mediaRecord(id)?.file);
    const catalog = [...lesson, ...sources];
    const uid = T.uid();
    const original = { renderPool: editor.renderPool, removeMedia: editor.removeMedia, importFiles: editor.importFiles,
      showMenu: editor.showMenu };
    const localFiles = new Map();
    let panel, previous, nativePicker = false, destroyed = false, checking = false, generation = 0;

    function emit(event, ids = [], added = []) {
      editor.root.dispatchEvent(new CustomEvent('media:' + event, {
        bubbles: true, detail: { id: ids[0] || null, ids, added }
      }));
    }
    function definition(id) {
      if (!catalog.includes(id)) return null;
      const rec = T.mediaRecord(id);
      if (!rec || rec.status === 'placeholder') return null;
      return { id, name: rec.name || rec.title || rec.file.split('/').pop(),
        type: rec.type === 'photo' ? 'image' : rec.type, src: T.mediaURL(rec),
        duration: rec.duration, audio: rec.audio, peaks: rec.peaks || window.PracticeWaves?.[id], peakRate: rec.peakRate || 25 };
    }
    function ensure(id) {
      const def = definition(id);
      if (!def) return null;
      T.mediaUsed.add(id);
      return editor.mediaById(id) || editor.addMedia(def);
    }
    const poster = rec => T.mediaURL({ file: rec.poster });

    // Master is the all-clips view. Bins are local to this editor instance.
    // Keep the source catalog intact for timeline playback, Undo and Paste.
    let currentBin = null;
    const bins = [], membership = new Map();
    const sidebar = editor.ui.pool.querySelector('.nle-bins');
    const crumb = editor.ui.pool.querySelector('.nle-crumb');
    // The workspace moves these controls into a help dialog after first use.
    const picker = !editor.opts.activity &&
      editor.root.closest?.('.editor-work')?.querySelector('[aria-label="Media Pool clip"]');
    const chooseBin = el('button', { type: 'button', className: 'pe-bin-choose', 'aria-haspopup': 'menu',
      title: 'Browse bins', onclick: binMenu });
    const newBin = { label: 'New Bin…', action: () => nameBin() };
    function clearSearch() {
      editor.poolFilter = editor.ui.poolSearch.value = '';
      editor.ui.poolSearch.hidden = true;
    }
    function showBin(bin) {
      currentBin = bin;
      clearSearch();
      if (bin && membership.get(editor.poolSel) !== bin) editor.poolSel = null;
      editor.renderPool();
      pool.scrollTop = 0;
      editor._scheduleChecks();
    }
    function showAll() {
      editor.ui.pool.classList.remove('bins');
      showBin(null);
    }
    function nameBin(bin, clip) {
      const value = prompt((bin ? 'Rename bin' : 'New bin') + ' (this session only)', bin?.name || 'Bin ' + (bins.length + 1));
      if (value === null) return;
      const name = value.trim();
      if (!name || name.length > 48) return editor.toast('Use a bin name with 1 to 48 characters.');
      const key = name.toLowerCase();
      if (key === 'master' || bins.some(b => b !== bin && b.name.toLowerCase() === key))
        return editor.toast('That bin name is already in use.');
      if (bin) { bin.name = name; renderBins(); return; }
      bin = { name };
      bins.push(bin);
      editor.ui.pool.classList.add('bins');
      if (clip) moveTo(clip, bin);
      else showBin(bin);
    }
    function binActions(bin) {
      return bin ? [
        { label: 'Rename Bin…', action: () => nameBin(bin) },
        { label: 'Delete Bin', action: () => {
          if (!confirm('Delete “' + bin.name + '”? Its clips will stay in Master.')) return;
          bins.splice(bins.indexOf(bin), 1);
          for (const [id, b] of membership) if (b === bin) membership.delete(id);
          showBin(currentBin === bin ? null : currentBin);
        } }
      ] : [];
    }
    function binMenu(event) {
      const box = chooseBin.getBoundingClientRect();
      editor.showMenu(box.left, box.bottom, [
        ...[null, ...bins].map(bin => ({ label: bin?.name || 'Master (all clips)',
          checked: currentBin === bin, action: () => showBin(bin) })),
        { sep: true }, newBin, ...binActions(currentBin)
      ]);
      if (event.detail === 0) editor.ui.menu.querySelector('button')?.focus();
    }
    function moveTo(clip, bin) {
      if (bin) membership.set(clip.id, bin);
      else membership.delete(clip.id);
      showBin(bin);
      selectPool(clip.id);
      editor.toast('Moved “' + clip.name + '” to ' + (bin?.name || 'Master') + '.');
    }
    function moveMenu(x, y, clip) {
      const home = membership.get(clip.id) || null;
      editor.showMenu(x, y, [
        ...[null, ...bins].map(bin => ({ label: bin?.name || 'Master', checked: home === bin,
          action: () => moveTo(clip, bin) })),
        { sep: true }, { label: 'New Bin…', action: () => nameBin(null, clip) }
      ]);
    }
    function renderBins() {
      if (editor.opts.activity) return;
      const name = currentBin?.name || 'Master';
      chooseBin.textContent = name;
      chooseBin.title = name + ' · Browse bins';
      sidebar.replaceChildren(...[null, ...bins].map(bin => {
        const label = bin?.name || 'Master';
        const count = bin ? editor.media.filter(m => membership.get(m.id) === bin).length : editor.media.length;
        return el('button', { type: 'button', className: 'pe-bin', title: bin ? label : 'Master (all clips)',
          'aria-pressed': String(currentBin === bin), onclick: () => showBin(bin),
          oncontextmenu: e => {
            e.preventDefault();
            editor.showMenu(e.clientX, e.clientY, [newBin, ...binActions(bin)]);
          } }, el('span', { className: 'nle-ell', text: label }), el('small', { text: String(count) }));
      }), el('button', { type: 'button', className: 'pe-bin-add', text: '+ New Bin', onclick: newBin.action }));
    }
    if (!editor.opts.activity) {
      crumb.firstElementChild.replaceWith(chooseBin);
      const title = editor.ui.pool.querySelector('.nle-ptb-title');
      if (title?.textContent === 'Master') title.textContent = 'Media Pool';
      editor.ui.poolSearch.setAttribute('aria-label', 'Search clips in this bin');
      editor.showMenu = function (x, y, items) {
        if (items[0]?.label === 'Import Media…' && items[0].checked === undefined)
          items = [newBin, ...binActions(currentBin), ...items];
        if (items.at(-1)?.label === 'Remove from Media Pool' && items[0]?.label === 'Preview source…') {
          const clip = editor.mediaById(editor.poolSel);
          if (clip) items = [{ label: 'Move to Bin…', action: () => moveMenu(x, y, clip) }, ...items];
        }
        return original.showMenu.call(editor, x, y, items);
      };
    }

    // The pool replaces its rows on every redraw. Keep focus on the listbox
    // and use aria-activedescendant so asynchronous thumbnails don't steal it.
    function renderPool() {
      original.renderPool.call(editor);
      renderBins();
      pool.removeAttribute('aria-activedescendant');
      for (const item of pool.querySelectorAll('[data-media]')) {
        const m = editor.mediaById(item.dataset.media);
        if (currentBin && membership.get(m.id) !== currentBin) { item.remove(); continue; }
        item.id = uid + '-pool-' + m.id;
        item.title = m.name + (m.sessionOnly ? ' (this session only)' : '') +
          '. Double-click to preview, or drag to the timeline.';
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(editor.poolSel === m.id));
        if (editor.poolSel === m.id) pool.setAttribute('aria-activedescendant', item.id);
        // A file:// video can play while the browser denies canvas readback.
        const rec = T.mediaRecord(m.id);
        if (!m.offline && !m.thumb && rec?.poster) {
          const thumb = item.querySelector('.nle-pthumb, .nle-pcard-img');
          thumb.replaceChildren();
          thumb.style.backgroundImage = 'url("' + poster(rec) + '")';
        }
      }
      if (!pool.querySelector('[data-media]')) {
        pool.replaceChildren(el('div', { className: 'nle-empty', text: editor.poolFilter ?
          'No matching clips. Clear the search or try another bin.' :
          currentBin ? 'This bin is empty. Import media here or right-click a clip in Master and choose Move to Bin.' :
          'No clips yet. Choose Import Media to bring in a clip.' }));
      }
      if (picker && (picker.options.length !== editor.media.length ||
          editor.media.some((m, i) => picker.options[i].value !== m.id || picker.options[i].text !== m.name))) {
        const saved = picker.value;
        picker.replaceChildren(...editor.media.map(m => el('option', { value: m.id, text: m.name })));
        if (editor.mediaById(saved)) picker.value = saved;
      }
    }
    function selectPool(id) {
      editor.poolSel = id;
      editor.renderPool();
      pool.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      editor._scheduleChecks();
    }
    function poolKeys(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const rows = Array.from(pool.querySelectorAll('[data-media]'));
      if (!rows.length) return;
      const current = rows.findIndex(row => row.dataset.media === editor.poolSel);
      if (e.key === 'Enter' && current !== -1) {
        e.preventDefault();
        e.stopPropagation();
        editor.previewSource(editor.poolSel);
      } else if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        const i = e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 :
          Math.max(0, Math.min(current + (e.key === 'ArrowDown' ? 1 : -1), rows.length - 1));
        selectPool(rows[i].dataset.media);
      }
    }
    function removeMedia(m) {
      // The shared undo stack stores timeline decisions, not the source files.
      const marker = '"mediaId":' + JSON.stringify(m.id);
      if (editor.allClips().some(c => c.mediaId === m.id))
        return editor.toast('This clip is in the timeline. Keep it in the Media Pool.');
      if ([editor.initial, ...editor.undoStack, ...editor.redoStack].some(s => s.includes(marker)) ||
          editor.clipboard?.some(item => item.data.mediaId === m.id))
        return editor.toast('This clip is needed for Undo, Redo or Paste. Keep it in the Media Pool.');
      editor.media = editor.media.filter(item => item !== m);
      membership.delete(m.id);
      if (editor.poolSel === m.id) editor.poolSel = null;
      editor.renderPool();
      editor._scheduleChecks();
      emit('remove', [m.id]);
      if (m.sessionOnly) {
        localFiles.delete(m.fileKey);
        URL.revokeObjectURL(m.src);
      }
    }

    function close(restore = true) {
      if (!panel) return;
      generation++;
      checking = false;
      panel.remove();
      panel = null;
      if (restore) (previous?.isConnected && previous.offsetWidth ? previous : editor.root).focus({ preventScroll: true });
      emit('close');
    }
    function finish(ids, added, skipped = 0) {
      if (!ids.length) {
        const message = 'No playable files found. Try an MP4 video, WAV recording or JPG image.';
        if (panel) panel.querySelector('[role="status"]').textContent = message;
        else editor.toast(message);
        return;
      }
      close(false);
      clearSearch();
      if (currentBin) {
        for (const id of added) membership.set(id, currentBin);
        if (ids.some(id => membership.get(id) !== currentBin)) currentBin = null;
      }
      if (editor.ui.pool.hidden) editor.showPanel?.('pool');
      selectPool(ids[0]);
      pool.focus({ preventScroll: true });
      let message = added.length ? added.length + (added.length === 1 ? ' clip' : ' clips') + ' added to the Media Pool.' :
        'Already in the Media Pool. Selected the existing clip.';
      if (editor.mediaById(ids[0]).sessionOnly) message += ' Local files last for this session only.';
      if (skipped) message += ' Skipped ' + skipped + ' unreadable file' + (skipped === 1 ? '.' : 's.');
      editor.toast(message, skipped ? 5000 : 2800);
      emit('import', ids, added);
    }

    // Probe before inserting. An unreadable file must not become a timeline
    // source or trigger a successful import step in the tutorial.
    function playable(type, src) {
      return new Promise(resolve => {
        const test = document.createElement(type === 'image' ? 'img' : type);
        const timeout = setTimeout(() => done(false), 10000);
        function done(ok) {
          clearTimeout(timeout);
          test.onerror = test.onload = test.onloadeddata = null;
          test.removeAttribute('src');
          test.load?.();
          resolve(ok);
        }
        test.onerror = () => done(false);
        test.onload = () => done(!!test.naturalWidth);
        test.onloadeddata = () => done(Number.isFinite(test.duration) && test.duration > 0 &&
          (type !== 'video' || test.videoWidth > 0));
        test.preload = 'auto';
        test.muted = true;
        test.src = src;
      });
    }
    async function importFiles(files) {
      if (!files.length || checking || destroyed) return;
      checking = true;
      const ticket = ++generation, pending = new Map(), ids = [], added = [];
      const status = panel?.querySelector('[role="status"]');
      if (status) status.textContent = 'Checking local files…';
      else editor.toast('Checking local files…');
      let skipped = 0;
      for (const file of Array.from(files)) {
        const type = file.type.split('/')[0];
        if (!['audio', 'image', 'video'].includes(type)) { skipped++; continue; }
        const key = JSON.stringify([file.name, file.size, file.lastModified, file.type]);
        if (pending.has(key)) continue;
        if (localFiles.has(key)) { pending.set(key, localFiles.get(key)); continue; }
        const src = URL.createObjectURL(file);
        const ok = await playable(type, src);
        if (!ok || ticket !== generation) URL.revokeObjectURL(src);
        if (ticket !== generation) {
          for (const def of pending.values()) if (def.file) URL.revokeObjectURL(def.src);
          return;
        }
        if (!ok) { skipped++; continue; }
        pending.set(key, { id: 'local-' + T.uid(), name: file.name, file, src, type });
      }
      for (const [key, def] of pending) {
        if (def.file) {
          const m = editor.addMedia(def);
          m.sessionOnly = true;
          m.fileKey = key;
          localFiles.set(key, m);
          added.push(m.id);
        }
        ids.push(def.id);
      }
      checking = false;
      finish(ids, added, skipped);
    }
    function requestImport(e) {
      if (nativePicker) return;
      e.preventDefault();
      open();
    }
    function browse() {
      if (checking) return;
      nativePicker = true;
      try { editor.fileInput.click(); }
      finally { nativePicker = false; }
    }
    function open() {
      if (panel || destroyed || checking) return;
      editor.stop();
      editor.source?.stop();
      editor.hideMenu();
      previous = document.activeElement;
      const selected = new Set();
      let active = null, anchor = null, visible = [];
      const search = el('input', { type: 'search', placeholder: 'Search Source', 'aria-label': 'Search Source' });
      const list = el('div', { className: 'pe-files', role: 'listbox', tabindex: 0,
        'aria-label': 'Source files', 'aria-multiselectable': 'true' });
      const preview = el('div', { className: 'pe-file-preview' });
      const fileName = el('span', { className: 'pe-file-name', role: 'status' });
      const confirm = el('button', { type: 'button', text: 'Open', 'data-import-open': '', disabled: true, onclick: accept });
      const cancel = el('button', { type: 'button', text: 'Cancel', onclick: () => close() });
      const device = el('button', { type: 'button', text: 'Browse this computer…',
        'aria-describedby': uid + '-local-info', onclick: browse });
      const dismiss = el('button', { type: 'button', text: '×', 'aria-label': 'Close Import Media', onclick: () => close() });
      const noMatches = el('div', { text: 'No files match your search.', className: 'pe-no-files' });
      function thumbnail(rec, alt = '') {
        if (rec.type === 'photo' || rec.poster) {
          return el('img', { src: rec.poster ? poster(rec) : T.mediaURL(rec), alt, draggable: 'false' });
        }
        return el('span', { className: 'pe-file-kind', text: rec.type === 'audio' ? 'Audio' : 'Video' });
      }
      const files = new Map(catalog.map(definition).filter(Boolean).map(def => [def.id, def]));
      const rows = Array.from(files.values(), ({ id, name, type, duration }) => {
        const rec = T.mediaRecord(id);
        const row = el('div', { role: 'option', 'data-sample': id, id: uid + '-sample-' + id, 'aria-selected': 'false' },
          thumbnail(rec),
          el('span', { text: name }), el('span', { text: editor._mediaDurText({ kind: type, duration }) }),
          el('span', { className: 'pe-file-state', text: editor.mediaById(id) ? 'In pool' : '' }));
        row.addEventListener('click', e => {
          list.focus({ preventScroll: true });
          choose(row, e.shiftKey, e.metaKey || e.ctrlKey);
        });
        row.addEventListener('dblclick', accept);
        return row;
      });
      list.append(...rows, noMatches);
      function update(notify = true) {
        for (const row of rows) row.setAttribute('aria-selected', String(selected.has(row)));
        if (active) list.setAttribute('aria-activedescendant', active.id);
        else list.removeAttribute('aria-activedescendant');
        const ids = Array.from(selected, row => row.dataset.sample);
        const rec = active && T.mediaRecord(active.dataset.sample);
        if (rec) {
          const details = [rec.w && rec.h && rec.w + ' × ' + rec.h, rec.fps && rec.fps + ' fps'].filter(Boolean);
          const kind = rec.type === 'photo' ? 'Still image' : rec.type === 'audio' ? 'Audio only' :
            rec.audio ? 'Video and audio' : 'Video only';
          preview.replaceChildren(thumbnail(rec, rec.alt), el('strong', { text: files.get(active.dataset.sample).name }),
            el('span', { text: rec.file.split('/').pop() }),
            el('span', { text: [...details, kind].join('  ·  ') }));
        } else preview.replaceChildren();
        fileName.textContent = ids.length === 1 ? T.mediaRecord(ids[0]).file.split('/').pop() :
          ids.length ? ids.length + ' files selected' : 'Select a file';
        confirm.disabled = !ids.length;
        if (notify) emit('select', ids);
      }
      function choose(row, range, toggle) {
        if (!row || checking) return;
        active = row;
        if (!toggle) selected.clear();
        if (range && anchor) {
          const a = visible.indexOf(anchor), b = visible.indexOf(row);
          visible.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(item => selected.add(item));
        } else {
          anchor = row;
          if (toggle && selected.has(row)) selected.delete(row);
          else selected.add(row);
        }
        row.scrollIntoView({ block: 'nearest' });
        update();
      }
      function filter(event) {
        const query = search.value.trim().toLowerCase();
        visible = rows.filter(row => {
          const rec = T.mediaRecord(row.dataset.sample);
          row.hidden = !(files.get(row.dataset.sample).name + ' ' + rec.file.split('/').pop()).toLowerCase().includes(query);
          return !row.hidden;
        });
        selected.clear();
        noMatches.hidden = visible.length > 0;
        active = visible[0] || null;
        anchor = null;
        list.scrollTop = 0;
        update(Boolean(event));
      }
      function accept() {
        if (!selected.size || checking) return;
        const ids = Array.from(selected, row => row.dataset.sample);
        const added = ids.filter(id => !editor.mediaById(id));
        ids.forEach(ensure);
        finish(ids, added);
      }
      search.addEventListener('input', filter);
      search.addEventListener('keydown', e => {
        if (e.key !== 'ArrowDown' && e.key !== 'Enter') return;
        e.preventDefault();
        list.focus();
        choose(visible[0]);
      });
      list.addEventListener('keydown', e => {
        const i = visible.indexOf(active);
        if (e.key === 'Enter' && selected.size) accept();
        else if (e.key === 'Enter' || e.key === ' ') choose(active, e.shiftKey, true);
        else if (e.key === 'ArrowDown') choose(visible[Math.min(i + 1, visible.length - 1)], e.shiftKey);
        else if (e.key === 'ArrowUp') choose(visible[Math.max(i - 1, 0)], e.shiftKey);
        else if (e.key === 'Home') choose(visible[0], e.shiftKey);
        else if (e.key === 'End') choose(visible[visible.length - 1], e.shiftKey);
        else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a') {
          visible.forEach(row => selected.add(row));
          update();
        } else return;
        e.preventDefault();
      });
      const dialog = el('div', { role: 'dialog', 'aria-label': 'Import Media', className: 'pe-import' },
        el('div', { className: 'pe-file-title' }, el('strong', { text: 'Import Media' }), dismiss),
        el('div', { className: 'pe-file-toolbar' },
          el('div', { className: 'pe-file-path' }, el('i', { 'aria-hidden': 'true' }), lesson.length ? 'Practice files' : 'The Note',
            el('span', { text: '›' }), 'Source'), search),
        el('div', { className: 'pe-file-main' },
          el('div', { className: 'pe-file-browser' },
            el('div', { className: 'pe-file-columns', 'aria-hidden': 'true' },
              el('span', { text: 'Clip name' }), el('span', { text: 'Duration' }), el('span', { text: 'Status' })), list),
          preview),
        el('div', { className: 'pe-file-footer' }, fileName, confirm, cancel),
        el('div', { className: 'pe-file-local' }, device,
          el('span', { id: uid + '-local-info', text: 'Local files stay on this device for this session only. Remove local clips from the timeline before saving it.' })));
      panel = el('div', { className: 'pe-import-backdrop' }, dialog);
      panel.addEventListener('keydown', e => {
        e.stopPropagation();
        if (e.key === 'Escape') { e.preventDefault(); close(); }
        if (e.key === 'Tab') {
          const controls = Array.from(dialog.querySelectorAll('button:enabled, input, [tabindex="0"]'));
          const target = e.shiftKey ? controls.at(-1) : controls[0];
          if (document.activeElement === (e.shiftKey ? controls[0] : controls.at(-1))) {
            e.preventDefault();
            target.focus();
          }
        }
      });
      panel.addEventListener('dragover', e => e.preventDefault());
      panel.addEventListener('drop', e => { e.preventDefault(); importFiles(e.dataTransfer.files); });
      panel.addEventListener('pointerdown', e => e.stopPropagation());
      (document.fullscreenElement || document.body).append(panel);
      filter();
      list.focus({ preventScroll: true });
      emit('open');
    }

    editor.fileInput.addEventListener('click', requestImport);
    editor.renderPool = renderPool;
    editor.importFiles = importFiles;
    editor.removeMedia = removeMedia;
    pool.setAttribute('role', 'listbox');
    pool.setAttribute('aria-label', 'Media Pool clips. Press Enter to preview.');
    pool.tabIndex = 0;
    pool.addEventListener('keydown', poolKeys);
    renderPool();
    function destroy() {
      destroyed = true;
      generation++;
      close(false);
      editor.fileInput.removeEventListener('click', requestImport);
      pool.removeEventListener('keydown', poolKeys);
      for (const attr of ['role', 'aria-label', 'aria-activedescendant', 'tabindex']) pool.removeAttribute(attr);
      for (const m of localFiles.values()) URL.revokeObjectURL(m.src);
      localFiles.clear();
      Object.assign(editor, original);
    }
    return { open, close, destroy, showAll, isOpen: () => !!panel, definition, ensure, ids: sources };
  };
})();
