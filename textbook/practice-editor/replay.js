/* Troubleshooting demonstrations. The gesture overlays never call an edit
   command. Playback uses the real timeline and its current mix and routing. */
(() => {
  'use strict';
  const running = new WeakMap();
  const descriptions = {
    locked: 'The picture clip will not move. It returns to its starting point.',
    blade: 'Clicking the picture splits both picture and sound in two.',
    unlinked: 'The picture moves to the right. The sound stays behind.',
    muted: 'The picture plays, but there is no sound.',
    quiet: 'The waveform is visible, but there is no sound.',
    picture: 'Sound plays while the timeline viewer stays black.'
  };
  const px = value => value + 'px';
  function smooth(t, start, end) {
    const x = Math.max(0, Math.min(1, (t - start) / (end - start)));
    return x * x * (3 - 2 * x);
  }
  function part(parent, name) {
    const node = document.createElement('div');
    node.className = 'pe-replay-' + name;
    parent.append(node);
    return node;
  }

  window.replayProblem = function (e, id, done) {
    running.get(e)?.();
    const scroller = e.ui.tlScroll;
    const playback = ['quiet', 'muted', 'picture'].includes(id);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const initial = { position: e.playhead, left: scroller.scrollLeft, top: scroller.scrollTop,
      loop: e.loop, rate: e.playing ? e.rate : 0 };
    const duration = playback ? 3000 : reduced ? 2100 : 2820;
    const overlay = part(scroller, 'layer');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.dataset.demo = id;
    // The editor itself is inert while a problem is playing.
    const narration = part(document.body, 'narration');
    narration.setAttribute('role', 'status');
    let closed = false, frame, timer;
    const cancel = () => finish(false);
    running.set(e, cancel);
    function finish(completed) {
      if (closed) return;
      closed = true;
      running.delete(e);
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      overlay.remove();
      narration.remove();
      scroller.removeAttribute('data-pe-demonstration');
      if (playback) {
        e.stop();
        e.loop = initial.loop;
      }
      if (e.playhead !== initial.position) e.setPlayhead(initial.position);
      scroller.scrollLeft = initial.left;
      scroller.scrollTop = initial.top;
      if (initial.rate) e.play(initial.rate);
      if (completed) done?.();
    }

    e.stop();
    if (playback) {
      e.loop = false;
      e.setPlayhead(0);
      e.play();
    }
    const drag = id === 'unlinked' || id === 'locked';
    const pointer = playback ? null : part(overlay, 'pointer');
    const ghost = drag ? part(overlay, 'ghost') : null;
    const badge = drag ? part(pointer, id === 'locked' ? 'blocked' : 'offset') : null;
    const cuts = id === 'blade' ? [part(overlay, 'cut'), part(overlay, 'cut')] : null;
    const wave = playback ? part(overlay, 'wave') : null;
    const scan = playback && !reduced ? part(wave, 'scan') : null;
    const start = performance.now();
    let lastVideo, lastAudio;

    // Keep the overlay outside tlInner. Metadata and waveform loading can
    // replace every clip element, even midway through a drag.
    function rect(clip, base) {
      const r = clip.getBoundingClientRect();
      return { x: r.left - base.left + scroller.scrollLeft, y: r.top - base.top + scroller.scrollTop,
        w: r.width, h: r.height };
    }
    function locate(node, r, fraction = 0) {
      Object.assign(node.style, { left: px(r.x + fraction * r.w), top: px(r.y),
        width: px(r.w * (1 - fraction)), height: px(r.h) });
    }
    function draw(now) {
      if (closed) return;
      if (now > start && !narration.textContent) narration.textContent = descriptions[id] || '';
      const elapsed = now - start;
      if (elapsed >= duration) { finish(true); return; }
      frame = requestAnimationFrame(draw);
      const video = e.ui.tlInner.querySelector('.nle-lane.v .nle-clip');
      const audio = e.ui.tlInner.querySelector('.nle-lane.a .nle-clip');
      if (!video || !audio) return;
      const base = scroller.getBoundingClientRect();
      const v = rect(video, base), a = rect(audio, base);
      if (playback) {
        locate(wave, a);
        if (scan) scan.style.transform = 'translateX(' + px(e.playhead * e.zoom - audio.offsetLeft) + ')';
        return;
      }
      if (video !== lastVideo || audio !== lastAudio) {
        lastVideo = video;
        lastAudio = audio;
        if (ghost) {
          ghost.style.backgroundColor = getComputedStyle(video).backgroundColor;
          ghost.replaceChildren(video.querySelector('.nle-clip-label').cloneNode(true),
            video.querySelector('.nle-clip-body').cloneNode(true));
          const frames=video.querySelector('.rv-filmstrip');
          if(frames?.width)ghost.querySelector('canvas').getContext('2d').drawImage(frames,0,0);
          scroller.dataset.peDemonstration = id;
        }
        cuts?.forEach((cut, i) => {
          const clip = i ? audio : video;
          const label = clip.querySelector('.nle-clip-label').cloneNode(true);
          label.style.backgroundColor = getComputedStyle(clip).backgroundColor;
          cut.replaceChildren(label);
        });
      }
      // Under reduced motion, hold the key frame instead of moving the pointer.
      const t = reduced ? 1640 : elapsed;
      const approach = smooth(t, 70, 600);
      const release = smooth(t, 2130, 2470);
      const pulse = (t - 620) / 440;
      let x = v.x + v.w / 2, y = v.y + v.h * .46;
      if (drag) {
        const distance = Math.min(v.w * .29, 245);
        const shift = distance * smooth(t, 680, 1610) * (1 - release);
        locate(ghost, v);
        ghost.style.transform = 'translateX(' + px(shift) + ')';
        const active = t >= 635 && t < 2470;
        ghost.classList.toggle('dragging', active);
        badge.hidden = !active;
        if (id === 'unlinked') {
          const frames = Math.round(shift / e.zoom * e.fps);
          badge.textContent = '+' + String(Math.floor(frames / e.fps)).padStart(2, '0') + ':' +
            String(frames % e.fps).padStart(2, '0');
        }
        x = v.x + v.w * .27 + shift;
      }
      if (cuts) {
        for (let i = 0; i < 2; i++) {
          const cut = cuts[i];
          locate(cut, i ? a : v, .5);
          cut.hidden = t < 640;
          cut.style.opacity = 1 - release;
        }
        x += smooth(t, 750, 1260) * Math.min(60, v.w * .16);
      }
      pointer.style.transform = 'translate(' + px(x - (1 - approach) * 72) + ', ' +
        px(y - (1 - approach) * 34) + ')';
      pointer.style.opacity = smooth(t, 0, 140) * (1 - smooth(t, 2440, 2730));
      pointer.style.setProperty('--pulse-size', px(12 + Math.max(0, pulse) * 48));
      pointer.style.setProperty('--pulse-alpha', pulse > 0 && pulse < 1 ? 1 - pulse : 0);
    }
    draw(start);
    // A background tab may suspend animation frames while media keeps playing.
    timer = setTimeout(() => finish(true), duration);
    return cancel;
  };
})();
