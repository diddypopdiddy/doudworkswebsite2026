/* A single student entry point. Keep the photo exercises available on computers without WebGL. */
(() => {
  'use strict';
  const host = document.getElementById('studio');
  const params = new URLSearchParams(location.search);
  const embed = window.parent !== window && params.get('embed') === '1';
  if (embed) {
    document.body.classList.add('lv-embedded');
    // The parent sizes the frame to its contents. A temporary scrollbar would change
    // the monitor width and trigger another resize at narrow breakpoints.
    document.documentElement.style.overflowY = 'hidden';
  }
  const lessons = window.TEXTBOOK_STUDIO_LESSONS || {};
  const id = params.get('lesson');
  const lesson = Object.hasOwn(lessons, id) ? lessons[id] : null;
  const dept = lesson ? Object.keys(lesson.departments || {}).filter(k => lesson.departments[k]).join(',') :
    (params.get('dept') || '').split(',').filter(k => ['light','camera','sound'].includes(k)).join(',');
  const basic = params.get('view') === 'basic';
  window.live = null;
  if (!basic && window.LiveStudio) {
    try {
      window.live = LiveStudio.mount(host, { embed, lesson, dept, startSound: location.hash === '#sound' });
    } catch (err) {
      console.warn('The 3D view could not start.', err);
    }
  }
  if (!window.live) {
    host.replaceChildren();
    if (lesson?.monitorPhoto) {
      host.append(StudioLightingPhotos(id));
    } else {
      if (!embed) document.body.className = 'st-page';
      window.studio = ProductionStudio.mount(host, lesson ?
        { lockDepartments: true, ...lesson, embed: true, root: '../' } :
        { root: '../', sound: location.hash === '#sound' || dept.split(',').includes('sound') });
    }
    const note = document.createElement('p');
    note.className = 'lv-basic-note';
    note.textContent = basic ? 'Using the photo view.' : '3D is unavailable here. You can practice in the photo view.';
    host.prepend(note);
  } else {
    window.live.renderer.domElement.addEventListener('webglcontextlost', () => {
      // Leave the broken renderer and its audio behind. Keep the assignment and bookmark.
      const url = new URL(location.href);
      url.searchParams.set('view', 'basic');
      location.replace(url.href);
    }, { once: true });
    if (lesson?.monitorPhoto) {
      const room = host.firstElementChild;
      const views = document.createElement('div');
      views.className = 'st-lesson-views';
      views.setAttribute('role', 'group');
      views.setAttribute('aria-label', 'Lighting practice');
      let photos;
      const buttons = ['3D studio', 'Photos'].map((label, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.setAttribute('aria-pressed', String(!index));
        button.addEventListener('click', () => {
          if (index && !photos) host.append(photos = StudioLightingPhotos(id));
          room.hidden = !!index;
          if (photos) photos.hidden = !index;
          buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        });
        return button;
      });
      views.append(...buttons);
      host.prepend(views);
    }
  }
  if (embed) {
    const targetOrigin = location.protocol === 'file:' ? '*' : location.origin;
    let lastHeight;
    new ResizeObserver(([entry]) => {
      const height = Math.ceil(entry.contentRect.height);
      if (height <= 0 || height === lastHeight) return;
      lastHeight = height;
      window.parent.postMessage({ type: 'live-studio:size', height }, targetOrigin);
    }).observe(host);
  }
})();
