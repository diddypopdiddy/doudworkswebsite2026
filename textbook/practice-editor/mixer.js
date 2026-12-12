// Standalone timeline mixer. Audio clips keep their individual Inspector levels.
// The engine applies these faders after clip gain/fades and before monitor mute.
(function () {
  'use strict';

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function label(node, text) {
    node.title = text;
    node.setAttribute('aria-label', text);
  }
  function button(cls, text, action) {
    const b = element('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }
  const db = gain => gain > 0 ? (20 * Math.log10(gain)).toFixed(1).replace('-', '−') + ' dB' : '−∞ dB';

  window.attachMixer = function attachMixer(editor) {
    if (editor.mixer) return editor.mixer;
    const timeline = editor.ui.tl;
    const panel = element('aside', 'rv-mixer');
    panel.setAttribute('aria-label', 'Mixer');
    panel.hidden = true;
    const header = element('div', 'rv-mixer-head');
    const close = button('rv-mixer-close', '×', () => toggle(false));
    label(close, 'Close Mixer');
    header.append(element('strong', '', 'Mixer'), close);
    const row = element('div', 'rv-channels');
    panel.append(header, row);
    timeline.append(panel);

    const gains = new Map(), channels = new Map();
    let changing = null;
    const isOpen = () => !panel.hidden;
    const getGain = id => gains.get(id) ?? 1;
    const notify = type => editor.root.dispatchEvent(new CustomEvent(type));
    function getState() {
      const mix = {};
      for (const id of [...editor.aTracks().map(t => t.id), 'master']) {
        if (gains.has(id)) mix[id] = getGain(id);
      }
      return mix;
    }
    function loadState(mix = {}) {
      changing = null;
      gains.clear();
      for (const id of [...editor.aTracks().map(t => t.id), 'master']) {
        const gain = mix[id];
        if (Number.isFinite(gain) && gain >= 0 && gain < 1) gains.set(id, gain);
      }
      sync();
      editor._syncAudio();
    }
    function reset() {
      if (gains.size) editor.saveUndo();
      loadState();
      editor.setMasterMute(false);
      editor._scheduleChecks();
      notify('mix:change');
    }
    function setGain(id, gain, drag = false) {
      if (id !== 'master' && editor.trackById(id)?.type !== 'audio') return false;
      if (!Number.isFinite(gain) || gain < 0 || gain > 1) return false;
      if (gain === getGain(id)) return true;
      if (!drag || changing !== id) editor.saveUndo();
      changing = drag ? id : null;
      if (gain === 1) gains.delete(id);
      else gains.set(id, gain);
      if (isOpen() && channels.has(id)) updateFader(id, channels.get(id));
      editor._syncAudio();
      editor._scheduleChecks();
      notify('mix:change');
      return true;
    }
    function switchTrack(id, prop) {
      if (id === 'master') editor.setMasterMute(!editor.masterMute);
      else {
        const track = editor.trackById(id);
        if (!track) return;
        editor.saveUndo();
        track[prop] = !track[prop];
        editor.changed();
      }
      notify('mix:change');
    }
    function channel(id) {
      const strip = element('div', 'rv-channel');
      strip.dataset.id = id;
      const name = element('strong', 'rv-channel-name');
      const switches = element('div', 'rv-mix-switches');
      const mute = button('rv-mute', 'M', () => switchTrack(id, 'muted'));
      const solo = button('rv-solo', 'S', () => switchTrack(id, 'solo'));
      if (id !== 'master') switches.append(solo);
      switches.append(mute);

      const body = element('div', 'rv-fader-body');
      const fader = element('input', 'rv-fader');
      Object.assign(fader, { type: 'range', min: 0, max: 1, step: 0.01 });
      fader.setAttribute('aria-orientation', 'vertical');
      fader.addEventListener('input', () => setGain(id, +fader.value, true));
      const end = () => { changing = null; };
      for (const type of ['change', 'blur', 'pointercancel']) fader.addEventListener(type, end);
      fader.addEventListener('dblclick', () => setGain(id, 1));
      const level = button('rv-gain', '0.0 dB', () => setGain(id, 1));
      const scale = element('div', 'rv-db-scale');
      scale.setAttribute('aria-hidden', 'true');
      for (const mark of [0, -6, -12, -24, -36, -48]) {
        const tick = element('span', '', String(mark).replace('-', '−'));
        tick.style.top = (-mark / 48 * 100) + '%';
        scale.append(tick);
      }
      const meter = element('div', 'rv-mix-meter');
      meter.title = 'Approximate peak level from available waveform samples';
      meter.setAttribute('aria-hidden', 'true');
      body.append(fader, scale, meter);
      strip.append(name, switches, body, level);
      return { strip, name, mute, solo, fader, level, meter };
    }
    function updateFader(id, ch) {
      const gain = getGain(id);
      ch.fader.value = String(gain);
      ch.fader.setAttribute('aria-valuetext', gain ? db(gain) : 'Silent');
      ch.level.textContent = db(gain);
      ch.strip.classList.toggle('rv-silent', gain === 0);
    }
    // Preserve the slider node and focus across undo, mute, solo and redraw.
    function sync() {
      if (!isOpen()) return;
      const tracks = editor.aTracks(), ids = tracks.map(t => t.id).concat('master');
      for (const [id, ch] of channels) {
        if (!ids.includes(id)) { ch.strip.remove(); channels.delete(id); }
      }
      const soloed = tracks.some(t => t.solo);
      ids.forEach((id, i) => {
        const tr = tracks[i], name = tr ? 'A' + (i + 1) : 'Bus 1', full = tr ? name : 'Master';
        if (!channels.has(id)) channels.set(id, channel(id));
        const ch = channels.get(id);
        if (row.children[i] !== ch.strip) row.insertBefore(ch.strip, row.children[i] || null);
        ch.name.textContent = tr?.name || name;
        ch.name.title = tr ? name + ' · ' + editor.trackName(tr) : 'Master output';
        ch.mute.setAttribute('aria-pressed', String(tr ? tr.muted : editor.masterMute));
        ch.solo.setAttribute('aria-pressed', String(!!tr?.solo));
        ch.strip.classList.toggle('rv-solo-excluded', !!tr && soloed && !tr.solo);
        label(ch.mute, 'Mute ' + full);
        label(ch.solo, 'Solo ' + full);
        label(ch.fader, full + ' fader');
        label(ch.level, 'Reset ' + full + ' fader to 0 dB');
        updateFader(id, ch);
      });
      timeline.style.setProperty('--rv-mixer-width', (ids.length * 82 + 2) + 'px');
    }
    function updateMeters(peaks) {
      for (const [id, ch] of channels) {
        const amplitude = peaks.get(id) || 0;
        const percent = amplitude > 0 ? Math.min(100, Math.max(0, Math.round(100 * (1 + 20 * Math.log10(amplitude) / 48)))) : 0;
        if (percent !== ch.peak) {
          ch.peak = percent;
          ch.meter.style.setProperty('--rv-level', percent + '%');
        }
      }
    }
    function toggle(force) {
      const open = force == null ? !isOpen() : !!force;
      panel.hidden = !open;
      timeline.classList.toggle('rv-mixer-open', open);
      if (open) { sync(); editor._syncAudio(); }
      else if (force === false) editor.root.focus({ preventScroll: true });
      notify('mix:toggle');
      return open;
    }
    function destroy() {
      timeline.classList.remove('rv-mixer-open');
      timeline.style.removeProperty('--rv-mixer-width');
      panel.remove();
      channels.clear();
      gains.clear();
      delete editor.mixer;
      editor._syncAudio();
    }
    return editor.mixer = { toggle, isOpen, getGain, setGain, sync, updateMeters, reset, getState, loadState, destroy };
  };
})();
