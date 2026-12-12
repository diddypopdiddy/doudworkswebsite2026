// One noninteractive canvas per timeline video. Sheets are only loaded on demand.
// See specs/tools/build-practice-filmstrips.cjs for the corresponding sampling.
(function () {
  'use strict';

  const directory = new URL(Textbook.mediaURL({file:'practice/filmstrips/'}));
  const cellW = 96, cellH = 54;

  window.attachFilmstrips = function attachFilmstrips(editor) {
    if (editor.filmstrips) return editor.filmstrips;
    // Only the bundled catalog has prebuilt sheets. Other lesson videos can
    // still show a poster when file:// or cross-origin canvas readback fails.
    const ids = new Set(editor.importLibrary?.ids || Object.keys(window.PracticeWaves || {}));
    const original = editor._clipEl, originalPeek = editor._peek;
    const sheets = new Map(), cache = new WeakMap();

    function sheetFor(id) {
      if (!sheets.has(id)) {
        const image = new Image();
        const sheet = { image, waiting: new Set() };
        sheets.set(id, sheet);
        image.onload = () => {
          for (const item of sheet.waiting) {
            if (item.canvas.isConnected) draw(item);
          }
          sheet.waiting.clear();
        };
        image.onerror = () => { sheet.failed = true; sheet.waiting.clear(); };
        image.src = new URL(id + '.webp', directory).href;
      }
      return sheets.get(id);
    }

    function draw(item) {
      const { clip, track, canvas, media, sheet } = item;
      const { image } = sheet;
      if (!image.naturalWidth) {
        if (!sheet.failed) sheet.waiting.add(item);
        return;
      }
      const border = editor.sel.has(clip.id) ? 4 : 2;
      const width = Math.max(1, Math.round(clip.dur * editor.zoom - border));
      const height = Math.max(1, track.h - 19 - border);
      const end = Math.max(0, Math.round(media.duration * 24) - 1);
      const first = Math.min(end, Math.max(0, Math.round(clip.srcIn * 24)));
      const last = Math.min(end, Math.max(first, Math.round((clip.srcIn + clip.dur) * 24) - 1));
      const signature = [width, height, first, last].join('/');
      if (item.signature === signature) return;
      item.signature = signature;

      // Bound memory at maximum zoom. Preserve the aspect ratio of each frame
      // by cropping the cell symmetrically to fit its allotted on-screen space.
      const ratio = Math.min(window.devicePixelRatio || 1, 2, cellH / height);
      canvas.width = Math.min(8192, Math.max(1, Math.round(width * ratio)));
      canvas.height = Math.max(1, Math.round(height * ratio));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const count = Math.max(1, Math.round(width / height * cellH / cellW));
      const scale = Math.max(width / count / cellW, height / cellH);
      const sw = width / count / scale, sh = height / scale;
      const cols = image.naturalWidth / cellW;
      for (let i = 0; i < count; i++) {
        // The end cells represent the actual cut edges. A clip too small for
        // two cells gets a single representative frame halfway through.
        const index = Math.round(first + (last - first) * (count === 1 ? 0.5 : i / (count - 1)));
        const x = index % cols * cellW + (cellW - sw) / 2;
        const y = Math.floor(index / cols) * cellH + (cellH - sh) / 2;
        const left = Math.round(i * canvas.width / count);
        const right = Math.round((i + 1) * canvas.width / count);
        ctx.drawImage(image, x, y, sw, sh, left, 0, right - left, canvas.height);
      }
    }

    function clipElement(clip, track) {
      const el = original.call(editor, clip, track);
      if (clip.kind !== 'video') return el;
      const media = editor.mediaById(clip.mediaId);
      if (!media || media.offline || media.sessionOnly) return el;
      if (!ids.has(media.id)) {
        const record = Textbook.mediaRecord(media.id);
        if (!media.thumb && record?.poster) {
          const body = el.querySelector('.nle-clip-body');
          body.style.backgroundImage = 'url("' + Textbook.mediaURL({ file: record.poster }) + '")';
          body.style.backgroundSize = 'auto 100%';
        }
        return el;
      }
      let item = cache.get(clip);
      if (item?.media !== media) {
        const canvas = document.createElement('canvas');
        canvas.className = 'rv-filmstrip';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = 'position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none';
        item = { clip, canvas, media, sheet: sheetFor(media.id) };
        cache.set(clip, item);
      }
      item.track = track;
      el.querySelector('.nle-clip-body').append(item.canvas);
      draw(item);
      return el;
    }

    // During a live slip or trim the engine reuses the same clip elements.
    function peek(time) {
      for (const track of editor.vTracks()) {
        for (const clip of track.clips) {
          const item = cache.get(clip);
          if (item && item.canvas.isConnected) draw(item);
        }
      }
      return originalPeek.call(editor, time);
    }
    function destroy() {
      if (editor._clipEl === clipElement) editor._clipEl = original;
      if (editor._peek === peek) editor._peek = originalPeek;
      for (const { image, waiting } of sheets.values()) {
        image.onload = image.onerror = null;
        waiting.clear();
      }
      sheets.clear();
      editor.root.querySelectorAll('.rv-filmstrip').forEach(node => node.remove());
      delete editor.filmstrips;
    }
    editor._clipEl = clipElement;
    editor._peek = peek;
    editor.filmstrips = { destroy };
    if (editor.allClips().length) editor.renderTimeline();
    return editor.filmstrips;
  };
})();
