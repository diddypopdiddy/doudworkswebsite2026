/* Live Studio sound. Local Audio elements plus the textbook's measured envelopes
   work in the unzipped book as well as on the published site. */
(() => {
  'use strict';
  const level = (value, fallback) => Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;
  const db = gain => gain > 0 ? (gain > 1 ? '+' : '') + (20 * Math.log10(gain)).toFixed(1).replace('-', '−') + ' dB' : '−∞ dB';
  const settings = ch => ({ fader: level(ch?.fader, 0.8), mute: !!ch?.mute, solo: !ch?.mute && !!ch?.solo });
  const gain = (ch, anySolo) => ch.mute || (anySolo && !ch.solo) ? 0 : ch.fader;

  function element(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function button(cls, text, action) {
    const e = element('button', cls, text);
    e.type = 'button';
    e.addEventListener('click', action);
    return e;
  }
  function meter(bar, amplitude) {
    // Log scale from −48 dBFS to full scale.
    const fraction = level(1 + 20 * Math.log10(amplitude) / 48, 0);
    bar.style.width = (100 * fraction).toFixed(1) + '%';
  }

  function mount(host, { mediaBase, onChange, onStart, onTake, onClip }) {
    let channels = [], saved = new Map(), master = 0.9, loop = false, take = null;
    const panel = element('section', 'lv-mix');
    panel.setAttribute('aria-label', 'Mixing board');
    const top = element('div', 'lv-mix-top');
    const transport = button('lv-mix-roll', 'Roll', () => take ? stop() : roll());
    const repeat = button('lv-mix-loop', 'Loop', () => {
      loop = !loop;
      repeat.setAttribute('aria-pressed', String(loop));
    });
    const clock = element('span', 'lv-mix-clock');
    const peak = element('span', 'lv-mix-peak');
    const status = element('span', 'lv-mix-status');
    status.setAttribute('role', 'status');
    const board = element('div', 'lv-mix-board');
    const details = element('details');
    const transcript = element('p');
    details.append(element('summary', '', 'Transcript and meter guide'), transcript,
      element('p', '', 'Each mic plays the same simulated voice. Solo lets you hear just the selected mic or mics. Mute turns a mic off.'),
      element('p', '', 'Faders show gain in dB. The bars estimate levels from recorded peaks. The master adds peaks in each short interval, so it can warn about clipping early.'));
    top.append(transport, repeat, clock, peak, status);
    panel.append(top, board, details);

    function strip(channel) {
      const name = channel?.name || 'Master';
      const row = element('div', channel ? 'lv-mix-strip' : 'lv-mix-strip lv-mix-master');
      const title = element('strong', '', name);
      const placement = channel?.audio?.split('-').pop();
      const position = {close: 'Close', middle: 'Middle', far: 'Far'}[placement];
      const label = element('div', 'lv-mix-title');
      label.append(title, element('span', '', channel ? position : 'All open mics'));
      const field = element('label', 'lv-field');
      const slider = element('input');
      Object.assign(slider, { type: 'range', min: 0, max: 100, step: 1 });
      slider.setAttribute('aria-label', name + ' fader');
      const read = element('span', 'lv-mix-gain');
      const bar = element('div', 'lv-mix-meter');
      const fill = element('i');
      bar.setAttribute('aria-hidden', 'true');
      bar.append(fill);
      field.append(read, slider);
      row.append(label, bar, field);

      function setFader(value) {
        slider.value = Math.round(value * 100);
        read.textContent = db(value);
        slider.style.setProperty('--p', slider.value + '%');
        slider.setAttribute('aria-valuetext', read.textContent);
      }
      slider.addEventListener('input', () => {
        const value = +slider.value / 100;
        if (channel) channel.ch.fader = value;
        else master = value;
        setFader(value);
        userChange();
      });
      setFader(channel ? channel.ch.fader : master);
      if (channel) {
        const buttons = element('div', 'lv-mix-buttons');
        const { ch } = channel;
        function toggle(key, other, text) {
          const btn = button('lv-mix-' + key, text, () => {
            ch[key] = !ch[key];
            if (ch[key]) ch[other] = false;
            userChange();
          });
          btn.setAttribute('aria-label', text + ' ' + name);
          buttons.append(btn);
          return btn;
        }
        channel.mute = toggle('mute', 'solo', 'Mute');
        channel.solo = toggle('solo', 'mute', 'Solo');
        row.append(buttons);
      } else {
        row.append(element('span', 'lv-mix-scale', 'Estimated levels'));
      }
      return { row, fill };
    }

    let main;
    function userChange() {
      // Account for audio already played at the old gain before opening a new mic.
      if (take?.started) sample(take);
      apply();
      onChange?.();
    }
    function apply() {
      const anySolo = channels.some(c => c.ch.solo);
      let open = 0;
      for (const c of channels) {
        c.volume = gain(c.ch, anySolo) * master;
        if (c.volume) open++;
        else if (take?.started) {
          take.throughout.delete(c.id);
          take.listened.set(c.id, 0);
        }
        if (c.player) {
          c.player.volume = take?.started ? c.volume : 0;
          c.player.muted = !c.volume;
        }
        c.solo.setAttribute('aria-pressed', String(c.ch.solo));
        c.mute.setAttribute('aria-pressed', String(c.ch.mute));
        c.row.classList.toggle('is-closed', !c.volume);
      }
      transport.disabled = !take && !open;
      status.textContent = !open ? 'No sound. Check Mute, Solo and both faders.' :
        open > 1 ? open + ' mics open. Try Solo to compare.' :
        take ? 'Listening to ' + channels.find(c => c.volume).name + '.' : 'Start with low headphone volume.';
    }

    let duration = 0;
    function showClock(time) {
      clock.textContent = time.toFixed(1) + ' / ' + duration.toFixed(1) + ' s';
    }
    function render() {
      if (!channels.length) { host.replaceChildren(); return; }
      for (const c of channels) {
        if (!saved.has(c.id)) saved.set(c.id, settings());
        c.ch = saved.get(c.id);
        Object.assign(c, strip(c));
      }
      main = strip();
      board.replaceChildren(...channels.map(c => c.row), main.row);
      duration = Math.max(...channels.map(c => c.record?.duration || 0));
      transcript.textContent = channels.find(c => c.record?.transcript)?.record.transcript || 'Transcript unavailable.';
      repeat.setAttribute('aria-pressed', String(loop));
      showClock(0);
      showPeak(0);
      apply();
      host.replaceChildren(panel);
    }

    function sync(next) {
      if (next.length === channels.length && next.every(({id, name, audio}, i) =>
        id === channels[i].id && name === channels[i].name && audio === channels[i].audio)) return;
      cancel();
      for (const c of channels) {
        if (c.player) {
          c.player.removeAttribute('src');
          c.player.load();
        }
      }
      channels = next.map(({id, name, audio}) => ({id, name, audio, record: window.TEXTBOOK_MEDIA?.[audio]}));
      render();
    }
    function snapshot() {
      return { master, loop, channels: Object.fromEntries([...saved].map(([id, ch]) => [id, {...ch}])) };
    }
    function restore(data) {
      cancel();
      master = level(data?.master, 0.9);
      loop = !!data?.loop;
      saved = new Map(Object.entries(data?.channels || {}).map(([id, ch]) => [id, settings(ch)]));
      render();
    }

    function showPeak(value) {
      peak.textContent = 'Estimated peak ' + (value ? db(value) + 'FS' : '—') +
        (value >= 1 ? ' · Clip risk. Lower Master.' : '');
      peak.classList.toggle('is-hot', value >= 1);
    }

    // All distance recordings share one timeline. Combine simultaneous bins,
    // never independent maxima from different moments in the sentence.
    function measure(run, end) {
      const rate = channels[0].record.peakRate;
      const levels = channels.map(() => 0);
      let sumPeak = 0;
      for (let bin = Math.floor(run.time * rate); bin < Math.ceil(end * rate); bin++) {
        // A frame can cover part of a bin or many bins. Count each interval once.
        const seconds = Math.min(end, (bin + 1) / rate) - Math.max(run.time, bin / rate);
        let sum = 0;
        channels.forEach((c, i) => {
          const value = (c.record.peaks[bin] || 0) * c.volume;
          if (value >= 10 ** (-48 / 20) && !run.heard.has(c.id)) {
            const elapsed = (run.listened.get(c.id) || 0) + seconds;
            run.listened.set(c.id, elapsed);
            if (elapsed >= .6 - 1e-8) run.heard.add(c.id);
          }
          levels[i] = Math.max(levels[i], value);
          sum += value;
        });
        sumPeak = Math.max(sumPeak, sum);
      }
      channels.forEach((c, i) => meter(c.fill, levels[i]));
      meter(main.fill, sumPeak);
      const firstClip = run.peak < 1 && sumPeak >= 1;
      if (sumPeak > run.peak) {
        run.peak = sumPeak;
        showPeak(sumPeak);
      }
      run.time = end;
      showClock(end);
      if (firstClip) onClip?.();
    }

    // A deliberate Stop can finish a listening comparison. Failed playback,
    // interrupted loads and replacement setups carry no lesson credit.
    function stop() {
      if (take?.started) sample(take);
      finish('Stopped early.', 'early');
    }
    function cancel(message = 'Stopped early.') { finish(message); }
    function finish(message, result) {
      if (!take) return;
      const run = take;
      cancelAnimationFrame(run.frame);
      take = null;
      for (const c of channels) {
        c.player?.pause();
        meter(c.fill, 0);
      }
      meter(main.fill, 0);
      transport.textContent = 'Roll';
      apply();
      status.textContent = message;
      if (result && run.heard.size) onTake?.({
        full: result === 'full', peak: run.peak, clipped: run.peak >= 1,
        heard: [...run.heard], throughout: [...run.throughout].filter(id => run.heard.has(id))
      });
    }

    const failed = 'Sound stopped. Check the audio files and allow audio in this tab, then Roll again.';
    function sample(run) {
      const now = performance.now();
      if (channels.some(c => c.player.error)) return cancel(failed);
      if (run.started) {
        const times = channels.map(c => c.player.currentTime);
        const next = Math.min(...times);
        // A seek, a skipped ending or a player racing ahead cannot count as hearing
        // the line. Allow for browsers that round their audio clocks to 100 ms.
        if (!Number.isFinite(next) || next < run.time - 0.1 ||
            Math.max(...times) > Math.min(run.time + (now - run.progress) / 1000, (now - run.start) / 1000) + 0.15 ||
            channels.some(c => c.player.ended && c.player.currentTime < duration - 0.1)) {
          return cancel('Playback jumped. Press Roll to start again.');
        }
        for (const c of channels) {
          if (!c.player.ended && !c.player.seeking && c.player.currentTime > next + 0.06) c.player.currentTime = next;
        }
        if (Math.min(next, duration) > run.time) {
          run.progress = now;
          measure(run, Math.min(next, duration));
        }
      }
      if (now - run.progress > 6000) cancel(failed);
    }
    function tick(run) {
      if (take !== run) return;
      sample(run);
      if (take !== run) return;
      if (run.started && channels.every(c => c.player.ended)) {
        if (run.time < duration) measure(run, duration);
        finish(run.peak ? 'Take complete.' : 'Take complete. No sound.', 'full');
        if (loop && !transport.disabled) roll();
        return;
      }
      run.frame = requestAnimationFrame(() => tick(run));
    }

    async function roll() {
      if (take || !channels.length || transport.disabled) return;
      if (channels.some(c => !c.record?.file || !c.record.peaks?.length || !c.record.duration ||
          !c.record.peakRate || c.record.peakRate !== channels[0].record.peakRate)) {
        status.textContent = 'A mic sample is unavailable. Try a different mic.';
        return;
      }
      const run = take = { time: 0, peak: 0, progress: performance.now(), started: false,
        listened: new Map(), heard: new Set(), throughout: new Set(channels.map(c => c.id)) };
      transport.textContent = 'Stop';
      showPeak(0);
      showClock(0);
      try {
        for (const c of channels) {
          if (!c.player || c.player.error) {
            c.player = new Audio();
            c.player.src = new URL(c.record.file, mediaBase).href;
          } else c.player.currentTime = 0;
        }
        apply();
        status.textContent = 'Loading sound…';
        run.frame = requestAnimationFrame(() => tick(run));
        // Start every track in the click gesture. Closed tracks run silently so
        // a live mute/solo change picks up on the same word.
        await Promise.all(channels.map(c => c.player.play()));
        if (take !== run) return;
        // A slow download must not let a faster track play the opening words
        // on its own. Open the faders only once every play() has succeeded.
        if (channels.some(c => c.player.currentTime > 0.04)) {
          for (const c of channels) c.player.currentTime = 0;
        }
        run.start = run.progress = performance.now();
        run.started = true;
        apply();
        onStart?.();
      } catch {
        if (take === run) cancel(failed);
      }
    }
    window.addEventListener('pagehide', () => cancel());
    document.addEventListener?.('visibilitychange', () => { if (document.hidden) cancel(); });
    return { sync, snapshot, restore, stop, reset: () => restore(), rolling: () => !!take, roll };
  }
  window.StudioMix = { mount };
})();
