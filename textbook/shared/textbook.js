/* Video Production textbook: page shell, vocabulary, media helpers, basic blocks and Check yourself.
   Plain classic script (FOUNDATION B2). One global: window.Textbook. */
(function () {
  'use strict';

  const ROOT = new URL('../', document.currentScript.src);
  const CFG = window.TEXTBOOK_CONFIG || {};
  const TOC = window.TEXTBOOK_TOC || { parts: [] };
  const GLOSSARY = window.TEXTBOOK_GLOSSARY || [];
  const MEDIA = window.TEXTBOOK_MEDIA || {};
  const DEBUG = new URLSearchParams(location.search).get('debug') === '1';
  const T = window.Textbook = { ROOT, DEBUG, blocks: {}, mediaUsed: new Set(), players: new Set() };

  /* ------------------------------------------------------------------ DOM helpers */
  function el(tag, attrs) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (v == null || v === false) return;
      if (k === 'className') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'disabled' || k === 'hidden' || k === 'checked' || k === 'muted') n[k] = !!v;
      else n.setAttribute(k, v === true ? '' : String(v));
    });
    const add = c => { if (Array.isArray(c)) c.forEach(add); else if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c))); };
    Array.prototype.slice.call(arguments, 2).forEach(add);
    return n;
  }
  const svgNS = 'http://www.w3.org/2000/svg';
  T.el = el;
  T.html = (markup, tag) => el(tag || 'div', { html: T.rich(markup || '') });
  T.button = (label, fn, cls) => el('button', { type: 'button', className: 'button ' + (cls || ''), onclick: fn }, label);
  T.card = (title, content, cls) => el('div', { className: 'card ' + (cls || '') }, title ? el('h3', { text: title }) : null, typeof content === 'string' ? T.html(content) : content);
  T.feedback = (node, message, good) => { node.innerHTML = T.rich(message); node.className = 'feedback ' + (good ? 'good' : 'bad'); };
  T.stage = (left, right) => el('div', { className: 'stage' }, left, el('div', { className: 'panel' }, right));
  T.url = path => new URL(path, ROOT).href;
  // Only pages with editing practice need the Edit workspace. Classic scripts
  // keep a fully extracted classroom copy usable from a file: URL.
  const loadedAssets = new Map();
  function asset(path) {
    if (!loadedAssets.has(path)) loadedAssets.set(path, new Promise((resolve, reject) => {
      const css = path.endsWith('.css'), url = T.url(path)+'?v=20261214-visual-edition';
      if ([...document.querySelectorAll(css ? 'link[rel="stylesheet"]' : 'script[src]')]
          .some(n => (css ? n.href : n.src) === url)) return resolve();
      const node = css ? el('link', { rel:'stylesheet', href:url }) : el('script', { src:url });
      if (!css) node.async = false;
      node.onload = resolve;
      node.onerror = () => reject(new Error('Could not load ' + path));
      document.head.append(node);
    }));
    return loadedAssets.get(path);
  }
  T.editorAssets = () => Promise.all([
    'shared/editor/nle.css', 'shared/editor-exercise.css', 'shared/editor/nle.js', 'shared/editor-exercise.js',
    ...['source.css','media.css','mixer.css','workspace.css','tutorials.css','replay.css',
      'waves.js','media.js','mixer.js','source.js','filmstrips.js','tutorials.js','replay.js','troubleshoot.js','workspace.js']
      .map(file => 'practice-editor/' + file),
    'shared/lesson-editor.js'
  ].map(asset));
  function editorPractice(page, part, type, topic) {
    if (![6,8,9,10,11,12].includes(part.number)) return;
    const key = topic?.id || part.number;
    Promise.all(['shared/editor-practice.js','shared/lesson-editor.js'].map(asset)).then(() => {
      const practice = T.editorPractice[type][key];
      if (practice) return Promise.all(['practice-editor/tutorials.js','practice-editor/troubleshoot.js'].map(asset))
        .then(() => T.lessonEditor.addPractice(page, type, practice));
    }).catch(error => console.error(error));
  }
  T.stopPlayers = except => T.players.forEach(p => { if (p !== except && p.stop) p.stop(); });
  T.uid = (p => () => p + Math.random().toString(36).slice(2, 8))('tb-');
  T.svg = (markup, cls, label) => {
    for (const m of markup.matchAll(/data-plate="([^"]+)"/g)) T.mediaUsed.add(m[1]);
    const wrap = el('div', { html: markup });
    const s = wrap.firstElementChild;
    if (s) { s.classList.add(cls || 'illus'); if (label) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); } }
    return s || wrap;
  };

  /* ------------------------------------------------------------------ Table of contents */
  T.toc = TOC;
  T.findTopic = slug => {
    const all = [];
    TOC.parts.forEach(p => p.topics.forEach(t => all.push({ part: p, topic: t })));
    const i = all.findIndex(x => x.topic.slug === slug);
    if (i < 0) return null;
    const built = x => x && x.topic.built;
    let prev = null, next = null;
    for (let j = i - 1; j >= 0; j--) if (built(all[j])) { prev = all[j]; break; }
    for (let j = i + 1; j < all.length; j++) if (built(all[j])) { next = all[j]; break; }
    return { part: all[i].part, topic: all[i].topic, prev, next };
  };
  T.findPart = slug => TOC.parts.find(p => p.slug === slug);
  T.topicURL = t => T.url('topics/' + t.slug + '/index.html');
  T.partURL = p => T.url('parts/' + p.slug + '/index.html');
  T.testURL = p => T.url('tests/' + p.slug + '/index.html');

  const MODE_ICON = {
    read: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 3.5c2-.8 4-.8 6 .6 2-1.4 4-1.4 6-.6v9c-2-.8-4-.8-6 .6-2-1.4-4-1.4-6-.6z"/><path d="M8 4.1v9"/></svg>',
    explore: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 2.5v8.2l2.2-2 1.7 3.8 1.6-.8-1.7-3.7h3z"/></svg>',
    watch: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1.8" y="3" width="12.4" height="10" rx="1.5"/><path d="M6.5 6v4l3.5-2z" fill="currentColor"/></svg>',
    practice: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 8.4 3 3 7-7"/></svg>'
  };
  const MODE_LABEL = { read: 'Read', explore: 'Explore', watch: 'Watch', practice: 'Practice' };
  T.modes = modes => el('span', { className: 'modes' }, (modes || []).map(m => el('span', { className: 'mode', title: MODE_LABEL[m] }, el('span', { html: MODE_ICON[m] }), MODE_LABEL[m])));

  /* ------------------------------------------------------------------ Vocabulary (V1–V3) */
  const byId = {}, byWord = {};
  GLOSSARY.forEach(g => { byId[g.id] = g; byWord[g.term.toLowerCase()] = g; if (g.plural) byWord[g.plural.toLowerCase()] = g; });
  T.term = id => byId[id];
  T.usedTerms = new Set();
  T.missingTerms = [];
  // [[term]] or [[shown words|glossary-id]] -> a bold, tappable term.
  T.rich = s => String(s ?? '').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, shown, id) => {
    const g = id ? byId[id.trim()] : byWord[shown.trim().toLowerCase()];
    if (!g) { T.missingTerms.push(m); console.error('Unknown vocabulary term: ' + m); return '<span class="term-missing">' + shown + '</span>'; }
    T.usedTerms.add(g.id);
    return '<button type="button" class="term" data-term="' + g.id + '">' + shown + '</button>';
  });
  let pop = null, popFor = null;
  function closePop(returnFocus) { if (pop) { pop.remove(); pop = null; if (returnFocus && popFor) popFor.focus(); popFor = null; } }
  function openPop(btn) {
    closePop();
    const g = byId[btn.dataset.term];
    if (!g) return;
    const found = T.findTopic(g.introducedIn);
    const here = document.body.dataset.topic === g.introducedIn;
    pop = el('div', { className: 'term-pop', role: 'dialog', 'aria-label': g.term },
      el('strong', { text: g.term }), el('span', { text: g.def }),
      found && !here ? (found.topic.built ? el('a', { href: T.topicURL(found.topic), text: 'Learn it in ' + found.topic.id + ' →' }) : el('div', { className: 'muted', style: 'font-size:13px;margin-top:6px', text: 'Taught in ' + found.topic.id + ' ' + found.topic.title + ' (coming later)' })) : null);
    document.body.append(pop);
    const r = btn.getBoundingClientRect();
    const left = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - 316);
    pop.style.left = Math.max(8, left) + 'px';
    pop.style.top = (window.scrollY + r.bottom + 8) + 'px';
    popFor = btn;
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest && e.target.closest('button.term');
    if (btn) { e.preventDefault(); if (popFor === btn) closePop(); else openPop(btn); return; }
    if (pop && !pop.contains(e.target)) closePop();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(true); });

  /* ------------------------------------------------------------------ Media (M1–M3) */
  const mediaBase = new URL(CFG.mediaBase || 'media/', ROOT);
  T.mediaRecord = id => MEDIA[id];
  // 16:9 media fills the frame; older 4:3 films are letterboxed rather than cropped.
  T.fit = rec => rec && rec.w && rec.h && rec.w / rec.h < 1.6 ? 'contain' : 'cover';
  T.mediaURL = rec => new URL(rec.file, mediaBase).href;
  T.preloadCamera = id => {
    const body = window.TEXTBOOK_CAMERA_BODIES?.[id];
    if (!body) return;
    for (const view of [body.defaultView, 'top']) {
      const record = MEDIA[body.views[view]?.media];
      if (!record) continue;
      const link = el('link', { rel: 'preload', as: 'image', href: T.mediaURL(record) });
      if (record.src800) link.imageSrcset = T.mediaURL({ file: record.src800 }) + ' 800w, ' + link.href + ' 1600w';
      document.head.append(link);
    }
  };
  T.placeholderBox = (rec,small) => el('div',{className:'placeholder'+(small?' small':'')},
    el('strong',{text:'Try the example with your own material'}),
    el('span',{text:rec.alt || 'Use the task below and ask a partner to compare the results.'}),DEBUG ? el('code',{text:rec.file}):null);
  function missingBox(rec) {
    return el('div',{className:'placeholder',role:'status'},
      el('strong',{text:'This example could not load.'}),
      el('span',{text:rec.alt || 'Try reopening this lesson. If the problem continues, tell your teacher the topic number.'}),
      DEBUG ? el('code',{text:rec.file}):null);
  }
  T.missingBox=missingBox;
  T.standinTag = () => el('span',{className:'standin-tag',title:'This example models a production choice.'},'Simulation');
  // A crop of a photo (v1 F6). frame = [x, y, w] in as-seen source pixels; mirror flips left to right.
  T.crop = (rec, frame, mirror) => {
    const box = el('div', { className: 'crop' });
    const img = el('img', { src: T.mediaURL(rec), alt: '', draggable: 'false' });
    const [x, y, w] = frame, h = w * 9 / 16;
    Object.assign(img.style, { width: (rec.w / w * 100) + '%', left: (-x / w * 100) + '%', top: (-y / h * 100) + '%', transform: mirror ? 'scaleX(-1)' : '' });
    img.addEventListener('error', () => box.replaceWith(missingBox(rec)));
    box.append(img);
    return box;
  };
  // Render any media reference: 'id' or { id, t, mirror, crop, small }.
  T.media = (ref, opts) => {
    const r = typeof ref === 'string' ? { id: ref } : Object.assign({}, ref);
    Object.assign(r, opts || {});
    const rec = MEDIA[r.id];
    if (!rec) { console.error('Unknown media id: ' + r.id); return el('div', { className: 'placeholder' }, el('strong', { text: 'Unknown media: ' + r.id })); }
    T.mediaUsed.add(r.id);
    if (rec.status === 'placeholder') return T.placeholderBox(rec, r.small);
    let node;
    const mirror = r.mirror != null ? r.mirror : rec.mirror;
    if (rec.type === 'video') {
      node = el('div', { className: 'still' });
      const v = el('video', { muted: true, playsinline: true, preload: 'auto', 'aria-hidden': 'true', src: T.mediaURL(rec) + '#t=' + (r.t || 0).toFixed(2) });
      v.muted = true;
      v.style.objectFit = T.fit(rec);
      if (mirror) v.style.transform = 'scaleX(-1)';
      v.addEventListener('error', () => node.replaceChildren(missingBox(rec)));
      node.append(v);
      node.setAttribute('role', 'img');
      node.setAttribute('aria-label', r.alt || rec.alt || '');
    } else if (r.crop) {
      node = T.crop(rec, r.crop, mirror);
      node.setAttribute('role', 'img');
      node.setAttribute('aria-label', r.alt || rec.alt || '');
    } else {
      node = el('div', { className: 'still' });
      const img = el('img', { src: T.mediaURL(rec), alt: r.alt || rec.alt || '', style: 'width:100%;height:100%;object-fit:cover;display:block' + (mirror ? ';transform:scaleX(-1)' : '') });
      img.addEventListener('error', () => node.replaceChildren(missingBox(rec)));
      node.append(img);
      if (rec.cameraFrame) {
        const [x, y, w, h] = rec.cameraFrame;
        node.append(el('span', { className: 'camera-frame-guide', 'aria-hidden': 'true',
          style: 'left:' + x + '%;top:' + y + '%;width:' + w + '%;height:' + h + '%' }));
      }
    }
    if (r.filter) node.querySelectorAll('img,video').forEach(n => { n.style.filter = r.filter; });
    if (rec.status === 'standin') { node.style.position = 'relative'; node.append(T.standinTag()); }
    return node;
  };
  // Place a real frame under guides, readouts or live type. SVG is only the layout layer.
  // Track these assets in the same way as ordinary pictures for print and the offline inventory.
  T.plate = (id, x=0, y=0, width=320, height=180, extra='') => {
    const record = MEDIA[id];
    if (!record || record.type !== 'photo') throw new Error('Missing photo plate ' + id);
    const url = T.mediaURL(record).replace(/&/g,'&amp;').replace(/"/g,'&quot;');
    return '<image data-plate="'+id+'" href="'+url+'" x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" preserveAspectRatio="xMidYMid slice" '+extra+'/>';
  };
  // A sequence is read by row. Captions stay out of the image area.
  T.contact = (rows, columns=rows.length, width=320) => {
    const gap=4, w=(width-(columns-1)*gap)/columns, h=w*9/16;
    const labelHeight=rows.some(a=>a[1])?24:0, band=h+labelHeight;
    const panels=rows.map(([id,caption,mirror],i)=>{
      const x=(i%columns)*(w+gap),y=Math.floor(i/columns)*(band+gap);
      const picture=T.plate(id,0,0,w,h,mirror?'transform="translate('+w+' 0) scale(-1 1)"':'');
      const label=caption ? '<text x="'+(w/2)+'" y="'+(h+16)+'" font-size="'+Math.min(12,(w-6)/(caption.length*.59))+'" text-anchor="middle" fill="#fff">'+caption+'</text>':'';
      return '<g transform="translate('+x+' '+y+')">'+picture+label+'</g>';
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+width+' '+(Math.ceil(rows.length/columns)*(band+gap)-gap)+'" font-family="Arial,sans-serif" font-weight="600"><rect width="100%" height="100%" fill="#182531"/>'+panels.join('')+'</svg>';
  };
  T.monitor = label => el('div', { className: 'monitor' }, label ? el('span', { className: 'pill', text: label }) : null);

  /* ------------------------------------------------------------------ Page shell (B4) */
  /* Plain-language symptoms. Each repair gives the student a first action and a way to verify it.
     References below are resolved against the course catalog. No search or progress is sent anywhere. */
  const proofQuestions = {
    "select-open-and-close": "Can you find the same file after closing the player?",
    "right-click-and-drag": "Can you rename the folder without changing what’s inside?",
    "file-explorer-navigation": "Can someone reach the take using your path alone?",
    "create-and-find-folders": "Could another editor tell where the original, the edit and the playable file belong?",
    "copy-versus-move": "Can you open both copies after the transfer?",
    "storage-locations": "Which copy can you reach at a different workstation?",
    "organize-source-project-and-export-files": "Which file would you play for the class, and which one would you use to keep editing?",
    "audience-purpose-and-project-type": "Can your partner name both the viewer and the intended action?",
    "examples-and-requirements": "At what second does the viewer first know what to do?",
    "concept-treatment-and-script": "Do the rows add up to the time you were given?",
    "teamwork-and-individual-understanding": "Do two crew members describe the same ending?",
    "camera-readiness": "Did the test clip capture all five seconds and every spoken number?",
    "record-and-verify-a-take": "Can you see and hear the clap with time on both sides?",
    "shot-sizes": "Which frame proves the lace broke?",
    "common-shot-types": "Which view puts us in the reader’s place?",
    "rule-of-thirds": "Where did your viewer look first?",
    "headroom": "What do you lose if you crop the frame tighter?",
    "lead-room": "Can you point to the space the walker is about to enter?",
    "camera-height-and-angles": "How did the same person look different when camera height changed?",
    "focus": "Can you see the sharp edge move from the object to the person?",
    "depth-of-field": "Where does the background start to lose detail?",
    "layered-composition-and-deep-focus": "What is happening in the front, middle and back of the frame?",
    "apparent-motion-and-optical-devices": "How did the same drawings look different the second time?",
    "motion-photography-and-muybridge": "Which neighboring frames prove you found the top of the jump?",
    "frame-rate-and-shutter-speed": "Does a viewer see more time, more blur or both?",
    "locked-shot-pan-and-tilt": "Was the camera still, turning sideways or tilting up and down?",
    "early-cinema": "What changed without a cut?",
    "zoom-versus-camera-movement": "What happened to the background when the face stayed the same size?",
    "shot-purpose": "Can a viewer tell why the student changed course?",
    "camera-judgment": "What would make you call for another take?",
    "exposure": "Can you still see detail in the face?",
    "light-direction": "Which shadow tells you where the light was?",
    "lotte-reiniger-and-silhouette-animation": "Can a partner identify the action from the outline alone?",
    "hard-and-soft-light": "Where is the shadow edge easiest to see?",
    "fill-shadows-and-contrast": "Which side of the face changed when you added the card?",
    "three-point-lighting": "Can you point to one visible job for each light?",
    "white-balance-and-color-temperature": "Does the same white object look neutral in both places?",
    "color-consistency-between-shots": "Is the color shift visible when the angle changes?",
    "color-and-mood": "Which detail made your partner describe that mood?",
    "backgrounds": "What stopped competing with the person’s face?",
    "visual-contrast-and-balance": "What balances the person on the other side of the frame?",
    "emphasis-and-visual-hierarchy": "Did the viewer notice the thing you intended first?",
    "build-a-frame-for-a-purpose": "Which change improved the picture most?",
    "sound-layers": "Can a listener separate the page turn from the room?",
    "sound-and-synchronization-history": "Do both claps match the picture?",
    "microphone-placement": "Which take has less room sound compared with the voice?",
    "gain-levels-and-headphone-monitoring": "Which recording preserves the loudest word cleanly?",
    "sound-clarity": "Which noise disappeared when you moved?",
    "establishing-shots-and-locations": "Can a viewer place the action before the close-up?",
    "screen-direction": "Does the person keep moving the same way on screen?",
    "180-degree-rule": "Can you point out where each person is looking after the cut?",
    "exits-and-entrances": "Which edges of the two frames connect the walk?",
    "eyeline-matching": "Can a viewer tell what caught the person’s eye?",
    "early-cuts-and-connected-spaces": "What connects the two places in the viewer’s mind?",
    "match-action": "Does one movement happen exactly once?",
    "action-coverage": "Where could you switch angles without missing part of the action?",
    "stop-motion-and-constructed-action": "Which change affected speed, and which created the trick?",
    "continuity-check": "Which detail gives the change away?",
    "storyboard-and-shot-list": "Does every panel point to a shot someone can actually film?",
    "plan-sound-and-music": "Does the cue land when the viewer sees contact?",
    "roles-locations-props-and-equipment": "Who will check the problem before you roll?",
    "alice-guy-blach-and-production-work": "Which decision did you associate with each credit?",
    "schedule-rehearse-and-prepare": "Can everyone finish and put the gear away on time?",
    "check-picture-and-sound": "Would you keep this take after hearing it on headphones?",
    "record-coverage-and-takes": "Can someone find your chosen take without asking you?",
    "interview-setup": "Can a viewer tell where the interviewer is sitting?",
    "portable-video-and-access": "Which fact did the report check independently?",
    "continuity-notes-pickups-and-handoff": "Can the next crew name what still needs to be recorded?",
    "file-types-and-relationships": "Which file opens the edit and which one plays the result?",
    "file-properties": "Which values describe the image, time and motion?",
    "ingest-and-verify-media": "Can you play every copy from its destination?",
    "editor-layout": "Can you point to the source, the current picture and the edited sequence?",
    "tape-workflows-and-nonlinear-editing": "Which pieces had to move when you changed the order?",
    "import-and-place-clips": "Did the original files stay where you put them?",
    "playback-scrubbing-and-frame-stepping": "Is this the first frame with daylight between hand and ball?",
    "timeline-zoom-and-sizing": "Did the view change while the running time stayed the same?",
    "move-and-reorder-clips": "What does a viewer know sooner?",
    "trim-beginnings-and-endings": "Did the trim leave the entire action visible?",
    "split-remove-and-close-gaps": "Can you hear both sentences without the tap or a clipped word?",
    "ripple-trimming": "What happened to the clips that came after the deletion?",
    "insert-versus-overwrite": "Which version replaced the original frames?",
    "linked-video-and-audio": "Do the first and last claps still line up?",
    "layers-and-b-roll-tracks": "Can you hear the whole voice while the picture changes?",
    "opacity-picture-fades-and-keyframes": "How does the longer fade change the feeling of the ending?",
    "restore-and-relink-media": "Can you play the restored shot at two points in the edit?",
    "reading-waveforms": "Which part of the waveform matches the pause?",
    "music-and-voice-balance": "Can the listener repeat the words and still hear the music?",
    "volume-between-clips": "Can you hear a distracting jump with your eyes closed?",
    "audio-fades-and-crossfades": "Did the click disappear without losing part of the sound?",
    "music-choice": "Where did you find the permission and credit terms?",
    "performance-synchronization": "Do both the first clap and a later word line up?",
    "mute-unwanted-performance-audio": "Can you hear a single performance with no doubled sound?",
    "sound-judgment": "Can your partner hear the improvement at the time you marked?",
    "shot-order-and-meaning": "What did a new viewer think caused the glance?",
    "kuleshov-effect": "Which detail changed the meaning of the same face?",
    "montage-and-context": "What idea appeared only when the two pictures played together?",
    "j-cuts": "What do you know before you see the next room?",
    "l-cuts": "Can a listener repeat the last word over the reaction?",
    "cuts-dissolves-and-effects": "Which version suggests that more time passed?",
    "shot-length-and-new-information": "At what point could the viewer read the whole title?",
    "pace-and-rhythm": "Which shot lengths changed the pace?",
    "editing-on-the-beat": "Can a viewer tap the two picture changes without seeing the timeline?",
    "performance-a-b-editing": "Does the gesture continue on beat three?",
    "b-roll-relevance": "Which picture proves the actual words?",
    "openings-and-endings": "What question did each opening put in the viewer’s mind?",
    "performance-story-and-conceptual-balance": "Can you name what each of the three shots adds?",
    "edit-judgment": "Can the editor find the exact moment and try one fix?",
    "add-and-edit-titles": "Does every letter match the approved spelling?",
    "position-and-resize-graphics": "Can you see all four edges without covering an important detail?",
    "stack-text-and-track-order": "Which track needs to be on top?",
    "opening-titles-lower-thirds-and-credits": "Can you identify the film, the speaker and the people who made it?",
    "title-timing": "Can a new viewer read each title once at playback speed?",
    "text-size-and-readability": "Which words survived both screen sizes?",
    "text-contrast": "Can you read every word at the brightest frame?",
    "text-placement": "What did moving the name protect?",
    "information-on-screen": "Can a viewer still tell where and when to go?",
    "caption-accuracy-and-timing": "Do the cue changes match the words without covering important action?",
    "graphics-judgment": "Can your partner see the difference at the same timestamp?",
    "assemble-refine-and-finish": "Which change most improved what the viewer understands?",
    "feedback-revision-and-final-checks": "Which note led to a change your viewer can see or hear?",
    "rights-privacy-and-representation": "What is the widest audience you can confirm is approved?",
    "accessibility-and-audience-access": "What information is now available in both passes?",
    "export-and-watch-back": "Do both saved files start and end where you intended?",
    "sharing-and-approvals": "Who has to approve this audience before you share?",
    "backup-and-handoff": "Does every shot play from the restored copy?",
    "reflect-and-archive": "Could someone identify the approved cut without asking you?"
  };
  const repairs = [
    ['8.06', 'I have no footage to practice with', 'Use The Note practice files. Extract the ZIP first, then import clips from Source into a new practice project. Match the sit across shots 04 and 05. Keep these classroom files in the approved workspace.', 'no footage practice files zip sample footage download no clips need pack','files'],
    ['8.17', 'My clips say “Media Offline”', 'Open the folder that holds your original clips. If it moved, reconnect the missing clips to that folder using Relink. Check one frame near the start and one near the end before you keep cutting.', 'offline red disconnected missing files relink cant find video red screen resolve'],
    ['8.11', 'There’s a flash of black between clips', 'Zoom in at the flash. Check the lowest visible video track for a gap. Close it, then play across the join and check that the sound still lines up.', 'black screen gap space empty blank middle deleted'],
    ['9.02', 'I can’t hear the voice over the music', 'Play the sentence with music muted. If the words are clear, bring the music back lower under the voice. Have someone repeat the last few words without reading captions.', 'voice quiet music loud too low buried narration ducking background song volume cant hear talking'],
    ['6.07', 'The person does the same move twice', 'Stop on the last frame before the cut. In the next shot, find the same hand or body position. Start just after it. Play both shots. The move should happen once.', 'jumps sits twice choppy repeats double action match moving jerk weird cut'],
    ['3.09', 'My subject looks blurry', 'Hold the camera still and choose the part that must be sharp, usually the near eye. Set focus there. Play a short test back and check the eye against the background.', 'out of focus soft fuzzy blurry blur auto focus not sharp'],
    ['9.06', 'The sound is out of sync', 'Match a visible clap to the peak in the audio. Play a word near the end too. If it drifts again, check which take and recording you paired before making more cuts.', 'mouth lips voice delay late early lag off sync drift music video'],
    ['1.03', 'I can’t find my footage', 'Start in the shared class folder. Find your shoot and take number. Open the clip there, then copy it to your project’s Source folder. Keep the original where it is.', 'lost footage shared drive file explorer class folder find files windows where'],
    ['1.05', 'I need a copy without losing the original', 'Choose Copy on the source file, open your destination folder and choose Paste. Open the new file, then return to the first folder to check that both copies exist.', 'copy move drag drop paste duplicate'],
    ['1.07', 'Which file do I turn in?', 'For a finished video, open the exported movie away from the editor and watch it. If your teacher asks for the editable project, include the project and its source material too.', 'submit turn in project versus video upload classroom deliver export file'],
    ['2.01', 'I don’t know what my video should say', 'Finish the sentence “After seeing this, I want ___ to ___.” Choose one viewer and one thing they should know or do. Name one shot that will make that clear.', 'ideas brainstorm message purpose audience start idea'],
    ['7.01', 'I don’t know what to film next', 'Sketch what happens just before and just after the important moment. Number the frames. For each one, label the shot size and the one change we need to see.', 'storyboard shot list shotlist plan what shots next script draw preproduction'],
    ['7.03', 'Who needs to do what on set?', 'Name the person checking the frame, the person listening and the person directing the action. Before recording, each person names one thing that could spoil this take.', 'crew roles jobs team camera operator director group'],
    ['3.01', 'The camera won’t record', 'Read the screen. Check the battery and remaining card space. Keep recorded clips intact. If the card is full, missing or locked, take the camera to your teacher for a checked card.', 'memory full battery sd card storage error cannot record wont turn on'],
    ['3.02', 'Did we get the take?', 'Stop recording. Play the last clip on the camera. Check the first frame, the end of the action and a spoken line on headphones. Get another take if anything is missing.', 'playback record check camera red light recorded'],
    ['3.03', 'Which shot size should I use?', 'Need the place? Go wide. Need the action? Try a medium. Need a small clue? Move closer. Ask a viewer to name what the shot showed them.', 'shot type close up wide medium ws ms cu ecu framing size'],
    ['3.06', 'There’s too much space above the head', 'Tilt down slightly or move closer while keeping the eyes in view. Recheck the top edge when your subject sits up.', 'space above head cut off headroom'],
    ['3.07', 'The person looks crowded', 'Leave more space in the direction they face or move. Play a few seconds to see whether they have room to keep going.', 'looking lead room nose space walks edge frame cramped'],
    ['3.15', 'My shot is shaky', 'Set the camera on steady support. Record a locked version first, with a pause before and after the action. Compare a fixed background edge during playback.', 'wobbly jitter shake pan tilt tripod unstable shaky camera'],
    ['4.01', 'The face is too dark or too bright', 'If a bright window is behind the person, turn them toward the light or change the angle. Check for detail in the face before you adjust exposure. Record a short test.', 'dark backlit silhouette exposure washed out overexposed underexposed bright window'],
    ['4.04', 'The shadows look harsh', 'Try a larger or bounced light source. Keep the face in place and compare the shadow edge under the nose before and after.', 'hard shadows soft light soften face harsh'],
    ['4.07', 'Everything looks orange or blue', 'Check a white object under the same light as your subject. Match white balance to that light. Keep the setting consistent for both angles and compare the shots.', 'colour color temperature tint blue yellow white balance warm orange'],
    ['4.10', 'The background is distracting', 'Look at the edges and directly behind the head. Shift the camera or move one object. Have someone point to the first thing they see.', 'background messy distraction distracting composition pole head'],
    ['5.03', 'The voice sounds far away or echoey', 'Move the microphone closer and keep it clear of clothing. Record the same line at both distances. Compare the words and room sound on headphones.', 'echo hollow distant far away muffled voice mic placement quiet room'],
    ['5.04', 'The voice sounds crunchy', 'Have the speaker say the loudest line. If the meter hits the top, lower recording gain and record again. Play the new take on headphones. Lower playback volume alone cannot restore clipped words.', 'distortion distorted clipping crackle red loud gain fuzzy audio peak'],
    ['5.05', 'There is a fan, hum or hiss in the recording', 'Listen in silence before rolling. Move away from the noise, move the mic closer and record a test sentence. Capture a stretch of the quieter room, too.', 'background noise noisy buzz hiss hum wind ac air conditioner fan'],
    ['6.02', 'It looks like they turned around', 'Watch which edge the person exits. If they walk off screen right, show them entering from the left and continuing right unless the story shows a turn.', 'direction wrong way walks backwards left right screen flip reverse'],
    ['6.08', 'I don’t have enough shots to edit', 'Film the whole action once in a wide shot. Repeat it closer, then get the detail that matters. Leave extra time either side so you can choose where to cut.', 'coverage what to shoot cutaway extra angles master takes'],
    ['6.09', 'My stop motion is too fast or too slow', 'Keep the playback rate fixed. For slower movement, take more pictures with smaller moves over the same distance. For faster movement, space the positions farther apart. Play both.', 'stopmotion stop motion pictures photos animation frames speed slow fast fps'],
    ['6.10', 'Something changes between takes', 'Freeze the two frames around the cut. Check hands, props and body position. Find a matching take or film a close-up that covers the mismatch.', 'continuity mistake bottle cup bag prop clothing changes'],
    ['7.08', 'Where should the interview subject look?', 'Place the interviewer just beside the lens for an off-camera answer. Leave room on the side the speaker faces. Check their eyes, the background and the mic with one test line.', 'interview setup look at camera eyeline sit question profile'],
    ['8.03', 'How do I get class footage into my project?', 'Copy the assigned takes from the class share to your Source folder. Compare the number of files and play a copy before you import. Leave the camera card with your teacher.', 'ingest import media usb sd shared folder footage download transfer'],
    ['8.04', 'I’m lost in the editor', 'Find your source clips, the viewer and the timeline. Click a clip, then play the timeline. Check which picture changes so you know what you are watching.', 'davinci resolve layout editing timeline media pool viewer start panel disappeared'],
    ['8.06', 'My clips are in the bin but won’t play in order', 'Put the clips on the timeline from left to right in story order. Move the playhead to the beginning of the first clip and play through the next cut.', 'place append drag import clips in order bin media pool timeline'],
    ['8.08', 'I can’t see the whole timeline', 'Use the timeline zoom control to fit the sequence. Select the cut you need and zoom back in. Check that your running time stays the same.', 'zoom timeline too small tiny track fit view lost'],
    ['8.10', 'I need to cut off the beginning or end', 'Drag the edge of the clip toward the part you want to keep. Play from just before the action. Leave enough time to see the move start and finish.', 'trim crop shorten beginning head tail ends cut length clip too long'],
    ['8.11', 'I need to remove the middle of a clip', 'Split just before and just after the unwanted moment. Select only the middle piece. Remove it, close the gap and replay both the picture and sound.', 'cut out middle razor blade split delete remove mistake'],
    ['8.14', 'Moving the video also moves the audio', 'Check whether the picture and sound are linked. If you only need a different picture, leave the voice linked and cover it on V2. Recheck sync after any separate move.', 'unlink linked sound detached audio video together separate'],
    ['8.15', 'How do I put B-roll over someone talking?', 'Keep the speaking clip on V1 with its voice on A1. Place the detail on V2 over the words it explains. Play across both ends and listen for an uninterrupted sentence.', 'b roll broll overlay insert cutaway narration voice over voiceover talking cover'],
    ['8.16', 'I need the picture to fade to black', 'Fade the end of the shot over black. Check the track underneath. If another picture shows through, move the end to a place with no image below.', 'fade out fade in black opacity dissolve transition'],
    ['9.01', 'I can’t hear any sound', 'Play a clip you know has sound. Check headphones, output, track mute and solo. Watch the meters. If only one clip is silent, check that the source actually contains audio.', 'no audio sound silent muted cant hear headphones volume nothing missing audio'],
    ['9.03', 'One clip is much louder than the next', 'Play the end of one line and the beginning of the next. Adjust the louder clip first. Replay without looking at the meters and listen for a jump.', 'uneven volumes levels normalize balance loudness'],
    ['9.04', 'The sound clicks at the cut', 'Find the click with headphones. Try a short audio fade or crossfade. Play the join again and check that you kept both words intact.', 'pop click crossfade fade music audio'],
    ['9.07', 'I hear two copies of the song', 'Listen to each sound track alone. Keep the clean master and mute the camera copy. Check the performer still lines up with the beat.', 'echo double music duplicated tracks mute performance song'],
    ['10.04', 'I want to hear the next scene early', 'Start the incoming sound under the outgoing picture. Replay it and notice whether you can predict the next setting before you see it.', 'j cut jcut sound before video split edit'],
    ['10.05', 'I want the voice to continue over a reaction', 'Let the speaker’s last words carry over the listener’s face. Watch the cut and check that you hear the whole thought.', 'l cut lcut audio after video split edit reaction'],
    ['10.07', 'The scene feels too slow', 'Watch for the moment each shot finishes giving new information. Shorten one pause and replay. Keep the time a viewer needs to read the clue.', 'boring pacing pace drags slow too long rhythm'],
    ['10.09', 'How do I cut to the beat?', 'Tap along to the track, mark two clear accents and switch to a different picture on each mark. Play without looking at the timeline and check the accents.', 'song edit beat music rhythm markers'],
    ['10.11', 'What B-roll should I get?', 'Listen for a specific claim in the interview. Film the action or detail that shows it. Say the line while watching the shot and check they belong together.', 'relevant broll b roll interview detail ideas cover'],
    ['11.01', 'How do I add text?', 'Put a title on a video track above your picture. Edit the words, then play the shot to check spelling, size and timing.', 'add title text letters words typography'],
    ['11.02', 'My logo or title is cut off', 'Select the graphic above the shot. Reduce the size and move every edge inside the safe area. Play the full shot and check that the logo stays clear of the action.', 'add logo png corner resize move graphic crop off screen safe area'],
    ['11.04', 'What goes in my intro and credits?', 'For the class opening, show the production name, then “presents,” then the film title. Identify speakers when they first appear. Finish with one credit sequence.', 'opening intro titles end credits lower third name speaker presents'],
    ['11.05', 'The title moves too fast to read', 'Give the title more time or shorten the wording. Have someone read it once at normal speed without pausing. Check the last credit, too.', 'scroll scrolling speed titles credits timing slow'],
    ['11.10', 'My captions don’t match', 'Play one sentence. Match the text to the actual words, align the cue to the voice and replay muted. Check that the last word stays long enough to read.', 'subtitles captions timing closed cc words transcript'],
    ['12.05', 'How do I export and check my video?', 'Choose the finished timeline and confirm the start and end. Export to your Exports folder with a clear version name. Open the saved movie outside the editor. Check the start, a middle cut, sound and the last frame.', 'davinci resolve render deliver mp4 export watch upload save video file'],
    ['7.02', 'How do I record a voiceover?', 'Write one line per action. Find a quiet space and position the mic close to the speaker. Record a test sentence, listen on headphones, then record the full line with a pause at both ends. Import that file and line it up with the action.', 'record voiceover voice over narration microphone talking instructions'],
    ['8.04', 'I need to save or open my Part 8 timeline', 'In The Note project, choose Download timeline. Keep the JSON file in your school folder. Next time, open that same project and choose Open timeline. Replay your edit and download a new copy after each change. Individual practice exercises reset.', 'save my timeline open timeline file json project the note download reopen day two', 'project'],
    ['12.07', 'Will this project open on another computer?', 'Keep the editable project and its source media together. Check a backup on a second computer. A rendered movie alone will not restore your timeline.', 'save project backup handoff restore transfer computer file reopen']
  ];

  const routes = [
    ['Silent film', 'Make the story clear with the sound off.', [
      ['7.01','Draw the action','Number each change the viewer needs to see.'],
      ['6.02','Keep direction','Mark the exits and entrances on your boards.'],
      ['6.07','Match the move','Cut between two angles so the action happens once.'],
      ['8.10','Trim the waits','Show a partner the scene without explaining it.']]],
    ['Stop motion', 'Make one object move on purpose.', [
      ['3.12','Test a short loop','Keep the camera fixed and play a few frames.'],
      ['6.09','Change the spacing','Try the same distance with bigger and smaller steps.'],
      ['10.07','Time the reveal','Hold the important pose long enough to see it.'],
      ['9.04','Add a sound','Line up a sound with contact and smooth its edges.']]],
    ['Video profile', 'Let one answer lead the pictures.', [
      ['7.08','Set up the interview','Check the eyes, light and listening position.'],
      ['5.03','Test the voice','Listen to a sentence before recording the answer.'],
      ['8.15','Cover the words','Keep the voice and show a detail that proves the point.'],
      ['9.02','Mix under the voice','Ask someone to repeat the last sentence.'],
      ['11.10','Caption the answer','Watch once on mute and check the meaning.']]],
    ['Music video', 'Switch pictures while one performance stays in sync.', [
      ['7.07','Get two takes','Repeat the same section with a common cue.'],
      ['9.06','Line up the cue','Check the first beat and a beat near the end.'],
      ['9.07','Keep one song','Mute the camera copies.'],
      ['10.10','Switch angles','Check the gesture across the cut.'],
      ['10.13','Add a story shot','Choose the moment when the lyric needs a new picture.']]],
    ['How-to video', 'Show the steps a beginner needs to follow.', [
      ['2.03','Plan the steps','Write one action per row and say the instruction aloud.'],
      ['3.03','Choose the size','Show the setup first, then hands and small details.'],
      ['6.08','Cover each action','Film a whole pass before you move closer.'],
      ['11.09','Label the steps','Ask someone to follow along without your help.']]],
    ['News segment', 'Give viewers the fact and the evidence.', [
      ['2.01','Name the audience','Decide what viewers need to learn.'],
      ['7.09','Check the source','Verify the recording and its context.'],
      ['10.11','Show the evidence','Match a visual to the speaker’s exact claim.'],
      ['11.04','Identify the speaker','Confirm the name and role before adding a lower third.'],
      ['12.06','Check approval','Confirm the audience before anything goes out.']]],
    ['PSA', 'Give the audience one action they can take.', [
      ['2.02','Compare the examples','Find the moment you understand the message.'],
      ['7.01','Plan the shots','Fit the action into the assigned running time.'],
      ['7.10','Log each take','Make it easy for a different editor to find the shot.'],
      ['10.12','End on the ask','Check what a new viewer remembers.']]],
    ['Final delivery', 'Check the actual file before handing it in.', [
      ['11.04','Check names and credits','Confirm spelling and every contribution.'],
      ['12.03','Confirm permission','Check people and music for this audience.'],
      ['12.04','Check access','Run a silent pass, then listen without looking.'],
      ['12.05','Watch the export','Open it outside your editor and watch to the end.'],
      ['12.07','Keep a working copy','Reopen the project from its backup.']]]
  ];

  const plain = value => String(value || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const bookTopics = TOC.parts.flatMap(p => p.topics.filter(t => t.built));
  const topicsById = new Map(bookTopics.map(t => [t.id, t]));
  const stopWords = new Set('i me my we our the this an a how can do is it on to too in that with and are does for at you why there its when wont will of want need make looks like fix problem help bad so im have get video what should where put working go'.split(' '));
  const queryWords = input => plain(input).split(' ').filter(w => w && !stopWords.has(w));
  const vocabByLesson = {};
  for (const g of GLOSSARY) (vocabByLesson[g.introducedIn] ||= []).push(g.term);
  const entries = bookTopics.map(t => {
    const words = (vocabByLesson[t.slug] || []).join(' ');
    return { t, title: plain(t.title), words: plain(words), tags: plain(t.bigIdea) };
  });
  const symptoms = repairs.map(([id, title, action, tags, special]) => ({
    t: topicsById.get(id), title: plain(title), words: plain(tags), tags: plain(action), problem: title, action, special
  })).filter(e => e.t);
  const practiceTools = [
    ['Windows desktop', 'desktop/index.html', '1.03', /^(?:windows(?: desktop)?|desktop|files?|file explorer)(?: sim(?:ulator)?| practice)?$/, 'Explore File Explorer, folders and drives. All files are practice copies.'],
    ['Practice Editor', 'practice-editor/index.html', '8.06', /^(?:nle(?: editor)?|practice editor|editor|(?:davinci )?resolve(?: edit(?: page|or)?)?|editing timeline|timeline simulator|edit(?:ing|or)? sim(?:ulator)?|video editor)(?: practice)?$/, 'Explore the Edit page, follow a tutorial or troubleshoot a broken edit.'],
    ['Camera simulators', 'cameras/index.html', '3.02', /^cameras? (?:controls|practice|sim(?:ulator)?s?|lab)$/, 'Choose a camera, frame a subject, record a short take and check playback.'],
    ['Production Studio', 'production-studio/index.html', '5.03', /^(?:production room|production studio|studio|studio practice|sound simulator|microphone simulator|mixer|mixing board|(?:3d|live|live 3d|lighting)(?: room| studio| simulator| sim| lab)?)$/, 'Frame a shot, aim a light or turn on Sound to mix microphones. Save a setup, change one thing and swap to compare.']
  ];
  function findHelp(raw) {
    const q = plain(raw);
    const number = String(raw).trim().match(/^(?:topic\s*)?(\d{1,2})[. -](\d{1,2})$/i);
    if (number) {
      const id = Number(number[1]) + '.' + number[2].padStart(2, '0');
      return entries.filter(e => e.t.id === id);
    }
    if (!q) return [];
    const tool = practiceTools.find(([, , , match])=>match.test(q.replace(/^(?:open |try |practice )(?!(editor)$)/,'')));
    if (tool) return [{t:topicsById.get(tool[2]),problem:tool[0],action:tool[4],toolPath:tool[1]}];
    const tokens = [...new Set(queryWords(q))];
    if (!tokens.length) tokens.push(q);
    const matches = [];
    for (const e of [...symptoms, ...entries]) {
      const words = (e.title + ' ' + e.words).split(' ');
      const match = (text, term) => term.length<3 ? text.split(' ').includes(term) : (' ' + text).includes(' ' + term);
      let score = 0, hits = 0;
      for (const term of tokens) {
        let points = match(e.title,term) ? 9 : match(e.words,term) ? 7 : match(e.tags,term) ? 2 : 0;
        // Allow a single mistyped character in a longer word.
        if (!points && term.length >= 5 && words.some(w => {
          if (Math.abs(w.length-term.length)>1) return false;
          let i=0; while (i<w.length && w[i]===term[i]) i++;
          return w.slice(i+1)===term.slice(i+1) || w.slice(i)===term.slice(i+1) ||
            w.slice(i+1)===term.slice(i) || (w[i]===term[i+1] && w[i+1]===term[i] && w.slice(i+2)===term.slice(i+2));
        })) points=4;
        if (points) hits++;
        score += points;
      }
      if (!hits || hits < Math.ceil(tokens.length*0.48)) continue;
      if (e.title === q) score += 45;
      else if (e.title.includes(q)) score += 13;
      if (e.words.includes(q)) score += 6;
      if (e.action) score += 3;
      if(e.special==='files' && !tokens.some(x=>['zip','sample','practice','pack','download','no'].includes(x))) continue;
      if(e.special==='files' && /\b(shot|file|clip|footage|files|clips|zip|pack)\b/.test(q) && (tokens.includes('no')||tokens.includes('practice')||tokens.includes('sample')))score+=14;
      if(e.special==='project' && !tokens.some(x=>['json','timeline','save','saving','reopen','download','open','project'].includes(x))) continue;
      if (hits === tokens.length) score += 12;
      matches.push({ e, score });
    }
    const shown = new Set();
    return matches.sort((a,b) => b.score-a.score).map(m=>m.e)
      .filter(e => !shown.has(e.t.id) && shown.add(e.t.id))
      .map(e=>e.action?e:(symptoms.find(a=>a.t===e.t&&!a.special)||e));
  }
  T.findHelp = findHelp;
  T.productionGuides = routes;

  const iconSearch = () => el('span', { className: 'find-icon', 'aria-hidden':'true', html:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/></svg>' });
  function finder(inDialog) {
    const input=el('input',{type:'search', placeholder:'Try “media offline”, “blurry” or “6.07”', 'aria-label':'Search by problem, word or topic number', autocomplete:'off', maxlength:'120'});
    const status=el('span',{className:'sr-only',role:'status'});
    const hits=el('div',{className:'find-results'});
    const reset=el('button',{className:'find-reset',type:'button',hidden:true,text:'Clear',onclick:()=>{input.value=''; draw();input.focus();}});
    const prompts=el('div',{className:'find-samples'}, ['Media offline','Voice too quiet','Choppy cut','B-roll'].map(word=>
      el('button',{type:'button',text:word,onclick:()=>{input.value=word; draw(); input.focus();}})));
    const wrap=el('div',{className:'finder'},el('div',{className:'find-box'},iconSearch(),input,reset),status,prompts,hits);
    function draw(showAll=false) {
      const q=input.value.trim();
      reset.hidden = !q;
      hits.replaceChildren();
      prompts.hidden = !!q;
      if (!q && !inDialog) { status.textContent='';return; }
      const results=q ? findHelp(q) : symptoms.slice(0,6);
      status.textContent=q ? results.length+' results' : 'Common questions';
      if (!results.length) {
        hits.append(el('p',{className:'find-empty',text:'Try a shorter phrase like “sound” or a topic number like 3.03.'}),
          el('a',{href:T.url('glossary/index.html'),text:'Browse the glossary',target:inDialog?'_blank':null,rel:'noopener'}));
        return;
      }
      const lessonLink=(t,text,hash='')=>el('a',{href:T.topicURL(t)+hash,text,
        target:inDialog?'_blank':null,rel:'noopener'});
      const rows=el('ul',{className:'find-list'});
      results.slice(0,showAll?results.length:6).forEach(({t,action,problem,special,toolPath},i)=>{
        const title=t.id+'  '+t.title;
        const row=el('li');
        if(action) {
          const details=el('details',{open:!!q&&i===0},el('summary',{},el('span',{text:problem})),
            el('p',{text:action}),toolPath ? el('a',{href:T.url(toolPath),text:'Open '+problem+' →',target:inDialog?'_blank':null,rel:'noopener'}) :
            special==='files' ? practiceLink() : special==='project' ?
              el('a',{href:T.partURL(T.findTopic(t.slug).part).replace('index.html','project.html#project-editor'),text:'Open The Note project →',target:inDialog?'_blank':null,rel:'noopener'}) :
              lessonLink(t,'See '+title+' →','#example'));
          row.append(details);
        } else {
          row.append(lessonLink(t,title+' →'),el('p',{text:String(t.bigIdea||'').replace(/\[\[([^|\]]+)(?:\|[^\]]+)?\]\]/g,'$1')}));
        }
        rows.append(row);
      });
      hits.append(rows);
      if(!showAll && results.length>6) hits.append(T.button('Show all '+results.length+' matches',()=>{
        draw(true);hits.querySelectorAll('li')[6]?.querySelector('summary, a')?.focus();
      },'small more-matches'));
    }
    input.addEventListener('input',()=>draw());
    input.addEventListener('keydown',e=>{
      if(e.key==='Escape' && input.value) {e.stopPropagation();e.preventDefault();reset.click();}
      if(e.key==='Enter'||e.key==='ArrowDown'){
        e.preventDefault();
        const first=hits.querySelector('li details');
        if(first) first.open=true;
        (hits.querySelector('li a')||hits.querySelector('a'))?.focus();
      }
    });
    if(inDialog) draw();
    return {wrap,input};
  }

  function helpButton() {
    const btn=el('button',{className:'find-launch',type:'button','aria-haspopup':'dialog'},iconSearch(),'Quick help');
    btn.addEventListener('click',()=>{
      const search=finder(true);
      const dlg=el('dialog',{className:'help-dialog','aria-label':'Quick help'},
        el('div',{className:'find-title'},el('h2',{text:'What’s going wrong?'}),T.button('Close',()=>dlg.close(),'small')),
        el('p',{className:'find-info',text:'Open a lesson in a new tab to keep your place here.'}),search.wrap);
      document.body.append(dlg);
      dlg.addEventListener('close',()=>{dlg.remove();btn.focus({preventScroll:true});},{once:true});
      dlg.addEventListener('click',e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dlg.close();}});
      T.stopPlayers();
      dlg.showModal();search.input.focus();
    });
    return btn;
  }
  T.helpButton = helpButton;

  function practiceLink() {
    return el('a',{className:'practice-files', href:T.url('practice-editor/index.html#sample'),text:'Open practice footage in the editor'});
  }
  function projectGuide() {
    const select=el('select',{id:'route-choice','aria-label':'Choose a project'},routes.map(([name],i)=>el('option',{value:String(i),text:name})));
    const intro=el('p',{className:'guide-aim'});
    const list=el('ol',{className:'route-steps'});
    const slug=name=>plain(name).replace(/ /g,'-');
    const initial=routes.findIndex(([name])=>slug(name)===new URLSearchParams(location.search).get('project'));
    if(initial>=0) select.value=String(initial);
    function draw(){
      const [name,aim,steps]=routes[Number(select.value)||0];intro.textContent=aim;
      list.replaceChildren(...steps.map(([id,label,hint])=>{
        const t=topicsById.get(id);
        if(!t)return null;
        const dest=new URL(T.topicURL(t));dest.searchParams.set('project',slug(name));
        return el('li',{},el('a',{href:dest.href},el('span',{className:'route-item'},el('strong',{text:label}),el('span',{className:'route-num',text:id+' →'})),el('span',{className:'route-hint',text:hint})));
      }).filter(Boolean));
    }
    select.addEventListener('change',()=>{
      const url=new URL(location.href);url.searchParams.set('project',slug(routes[Number(select.value)][0]));
      try { history.replaceState(null,'',url); } catch {} draw();
    });
    draw();
    return el('section',{className:'route-panel',id:'projects'},
      el('label',{for:'route-choice',text:'What are you making?'}),select,intro,list);
  }
  function routeStep(topic) {
    const key=new URLSearchParams(location.search).get('project');
    const route=routes.find(([name])=>plain(name).replace(/ /g,'-')===key);
    if(!route)return null;
    const [name,,steps]=route, i=steps.findIndex(([id])=>id===topic.id);
    if(i<0)return null;
    const next=steps[i+1], target=next&&topicsById.get(next[0]);
    const home=T.url('index.html?project='+key+'#projects');
    const nextURL=target ? T.topicURL(target)+'?project='+key : home;
    return {
      crumb:el('a',{className:'guide-back',href:home,text:name+' · Step '+(i+1)+' of '+steps.length}),
      next:el('a',{className:'button primary',href:nextURL,text:target?name+' · '+next[1]+' →':'Back to '+name})
    };
  }

  function topbar(part) {
    const toggle = el('button', { type: 'button', className: 'button small sidebar-toggle', 'aria-expanded': 'false' }, 'Topics');
    const bar = el('header', { className: 'topbar' },
      toggle,
      el('a', { className: 'book', href: T.url('index.html'), text: CFG.title || TOC.title }),
      part ? el('span', { className: 'sep', text: '/' }) : null,
      part ? el('a', { className: 'crumb', href: T.partURL(part), text: 'Part ' + part.number + ' · ' + part.title }) : null,
      el('span', { className: 'spacer' }),
      part || /glossary/.test(location.pathname) ? helpButton() : null,
      el('a', { className: 'crumb', href: T.url('glossary/index.html'), text: 'Glossary' }));
    return { bar, toggle };
  }
  function sidebar(part, currentSlug) {
    const list = el('ol');
    part.topics.forEach(t => list.append(el('li', {}, t.built
      ? el('a', { href: T.topicURL(t), 'aria-current': t.slug === currentSlug ? 'page' : null }, el('span', { className: 'num', text: t.id }), el('span', { text: t.title }))
      : el('span', {}, el('span', { className: 'num', text: t.id }), el('span', { text: t.title })))));
    return el('nav', { className: 'sidebar', 'aria-label': 'Topics in Part ' + part.number },
      el('h2', {}, el('a', { href: T.partURL(part), text: 'Part ' + part.number + ' · ' + part.title })), list,
      el('div', { className: 'test-link' },
        el('a', { className: 'side-extra', href: T.partURL(part).replace('index.html', 'review.html'), text: 'Review before the test' }),
        el('a', { className: 'side-extra', href: T.partURL(part).replace('index.html', 'project.html'), text: 'Part ' + part.number + ' project' }),
        el('a', { className: 'side-extra', href: T.url('notes/index.html?part=' + part.slug), text: 'All guided notes (print)' }),
        el('a', { className: 'button small', style: 'margin-top:8px', href: T.testURL(part) }, 'Part ' + part.number + ' test (print)')));
  }
  T.shell = (part, currentSlug) => {
    const root = document.getElementById('app') || document.body;
    const { bar, toggle } = topbar(part);
    root.append(el('a',{className:'skip-main',href:'#main',text:'Skip to content'}));
    const page = el('main', { className: 'page', id: 'main' });
    if (part) {
      const side = sidebar(part, currentSlug);
      side.id='part-nav'; toggle.setAttribute('aria-controls',side.id);
      side.addEventListener('focusout',e=>{
        if(side.classList.contains('open') && e.relatedTarget && !side.contains(e.relatedTarget) && e.relatedTarget!==toggle){
          side.classList.remove('open');toggle.setAttribute('aria-expanded','false');
        }
      });
      root.addEventListener('click',e=>{
        if(side.classList.contains('open')&&!side.contains(e.target)&&!toggle.contains(e.target)){
          side.classList.remove('open');toggle.setAttribute('aria-expanded','false');
        }
      });
      toggle.addEventListener('click', () => { const open = side.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && side.classList.contains('open')) { side.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); } });
      root.append(bar, el('div', { className: 'layout' }, side, page));
      const current=side.querySelector('a[aria-current="page"]');
      if(current) side.scrollTop=Math.max(0,current.offsetTop-side.clientHeight/2);
    } else {
      toggle.remove();
      root.append(bar, page);
    }
    return page;
  };

  /* ------------------------------------------------------------------ Blocks (T5) */
  T.blocks.text = b => ({ el: T.html(b.html, 'div') , cls: 'text' });
  T.blocks.figure = b => ({ el: el('figure', { className: 'fig' },
    b.body && b.view ? T.cameraPlate(b) : b.svg ? T.svg(b.svg, 'illus', b.alt) : T.media(b.media),
    b.caption ? el('figcaption', { html: T.rich(b.caption) }) : null), wide: b.wide });
  T.blocks['figure-row'] = b => {
    const row = el('div', { className: 'fig-row' });
    row.style.setProperty('--n', b.items.length);
    b.items.forEach(it => row.append(el('figure', {}, it.body && it.view ? T.cameraPlate(it) : it.svg ? T.svg(it.svg, 'illus', it.alt) : T.media(it.media || it), it.caption ? el('figcaption', { html: T.rich(it.caption) }) : null)));
    return { el: el('div', {}, row, b.caption ? el('p', { className: 'caption', style: 'margin-top:8px', html: T.rich(b.caption) }) : null), wide: b.wide };
  };
  T.blocks.steps = b => ({ el: el('ol', { className: 'text' }, b.items.map(s => el('li', { html: T.rich(s) }))) });
  const CALLOUT = { try: 'Try this', consider: 'Consider this', onset: 'On set', mistake: 'Watch out', history: 'History' };
  T.blocks.callout = b => ({ el: el('aside', { className: 'callout ' + b.kind }, el('div', { className: 'label', text: b.title || CALLOUT[b.kind] }), el('div', { html: T.rich(b.html) }), b.link ? el('a', { href: b.link.href, text: b.link.label, style: 'display:inline-block;margin-top:6px' }) : null), callout: true });
  T.blocks['quick-check'] = b => ({ el: quickCheck(b) });
  // A multi-question practice quiz in the Check yourself style (used for Name it rounds).
  T.blocks.quiz = b => { const host = el('div'); T.quiz(host, b.items, { label: b.label }); return { el: el('div', {}, b.label ? el('p', { className: 'label', style: 'margin-bottom:6px', text: b.label }) : null, host), wide: true, interactive: true }; };

  T.renderBlock = b => {
    const make = T.blocks[b.type];
    if (!make) { console.error('Unknown block type: ' + b.type); return { el: el('div', { className: 'placeholder' }, 'Unknown block: ' + b.type) }; }
    const out = make(b) || {};
    const node = el('div', { className: 'blk' + (out.cls ? ' ' + out.cls : '') + (out.wide ? ' wide' : '') + (out.callout ? ' callout' : '') + (out.interactive ? ' interactive' : '') });
    node.append(out.el);
    if (out.interactive) node.append(el('p', { className: 'print-only muted', text: out.printNote || 'Interactive activity: open this topic online to try it.' }));
    return { node, out };
  };

  // Sections are laid out in rows (FOUNDATION T2, revised): reading text sits beside its picture or clip,
  // callouts tuck under the text (or beside it when there is no media), and wide tools take the full width.
  const TEXT_BLOCKS = { text: 1, steps: 1 };
  // Hands-on sections get the "Your turn" band. A section counts as practice when its data says so
  // (practice: true/false), its title starts with "Practice", it opens straight into a full-width tool,
  // or (after the first section) it embeds the studio or a camera simulator.
  const HANDS_ON = { 'studio-room': 1, 'camera-sim': 1 };
  function isPractice(s, i, firstWide) {
    if (typeof s.practice === 'boolean') return s.practice;
    if (/^practice\b/i.test(String(s.title || ''))) return true;
    if (firstWide) return true;
    return i > 0 && s.blocks.some(b => HANDS_ON[b.type]);
  }
  function renderSection(s, i) {
    // The number only shows in the 'card' section style, the default (data.sectionStyle: 'plain' turns it off).
    const head = el('div', { className: 'section-head' }, el('span', { className: 'sec-num', 'aria-hidden': 'true', text: String(i + 1) }),
      el('div', {}, el('h2', { html: T.rich(s.title) }), s.intro ? el('p', { className: 'intro', html: T.rich(s.intro) }) : null));
    const sec = el('section', { className: 'section', id: s.id }, head);
    const body = el('div', { className: 'section-body' });
    let row = null, firstWide = null;
    const start = () => (row = { text: [], media: [], more: [], callouts: [] });
    s.blocks.forEach(b => {
      const { node, out } = T.renderBlock(b);
      if (firstWide === null) firstWide = !!out.wide;
      if (out.wide) { flushRow(body, row); row = null; body.append(el('div', { className: 'row row-wide' }, node)); return; }
      if (out.callout) { (row || start()).callouts.push(node); return; }
      if (TEXT_BLOCKS[b.type]) { if (!row || row.media.length || row.callouts.length) { flushRow(body, row); start(); } row.text.push(node); return; }
      if (!row) start();
      if (row.text.length && row.media.length) row.more.push(node); else row.media.push(node);
    });
    flushRow(body, row);
    sec.append(body);
    if (isPractice(s, i, firstWide)) sec.classList.add('practice');
    return sec;
  }
  function flushRow(body, r) {
    if (!r) return;
    const col = (cls, nodes) => el('div', { className: 'col ' + cls }, nodes);
    if (r.text.length && r.media.length) body.append(el('div', { className: 'row row-split' }, col('col-read', r.text.concat(r.callouts)), col('col-media', r.media)));
    else if (r.text.length && r.callouts.length) body.append(el('div', { className: 'row row-note' }, col('col-read', r.text), col('col-side', r.callouts)));
    else if (r.text.length) body.append(el('div', { className: 'row row-text' }, col('col-read', r.text)));
    else if (r.media.length && r.callouts.length) body.append(el('div', { className: 'row row-note row-media' }, col('col-read', r.media), col('col-side', r.callouts)));
    else if (r.media.length) body.append(el('div', { className: 'row row-gallery n' + Math.min(r.media.length, 2) }, r.media));
    else if (r.callouts.length) body.append(el('div', { className: 'row row-callouts' }, r.callouts));
    if (r.more.length) body.append(el('div', { className: 'row row-gallery n' + Math.min(r.more.length, 2) }, r.more));
  }

  /* ------------------------------------------------------------------ Questions (T7) */
  function optionText(o) { return typeof o === 'string' ? o : o.text; }
  function optionClue(o) { return typeof o === 'string' ? '' : (o.clue || ''); }
  function stemMedia(q) {
    if (q.svg) return T.svg(q.svg, 'illus', q.alt);
    if (q.media) return T.media(q.media);
    if (q.pair) { const row = el('div', { className: 'pair' }); q.pair.forEach(m => row.append(el('figure', { className: 'fig' }, m.svg ? T.svg(m.svg, 'illus', m.alt) : T.media(m.media || m), m.caption ? el('figcaption', { text: m.caption }) : null))); return row; }
    return null;
  }
  function askOne(q, host, onRight, opts) {
    const answers = el('div', { className: 'answers', role: 'group', 'aria-label': 'Answers' });
    const fb = el('div', { 'aria-live': 'polite', 'aria-atomic':'true',id:T.uid() });
    answers.setAttribute('aria-describedby',fb.id);
    let missed = false, done = false;
    // Show options in a stable shuffled order (seeded by the question text) so the right answer isn't always first.
    let seed = 0; String(q.q || '').split('').forEach(ch => { seed = (seed * 31 + ch.charCodeAt(0)) >>> 0; });
    const random = () => {
      seed += 0x6D2B79F5;
      let t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const order = q.options.map((_, i) => i);
    if (!q.keepOrder) for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
    const btns = [];
    order.forEach(i => { const o = q.options[i]; btns[i] = make(o, i); });
    function make(o, i) {
      const b = T.button(optionText(o), () => {
        if (done || b.disabled) return;
        if (i === q.answer) {
          done = true; b.classList.add('good'); btns.forEach(x => { x.disabled = true; });
          T.feedback(fb, 'Yes. ' + (q.explain || ''), true);
          onRight(!missed);
        } else {
          missed = true; b.classList.add('bad'); b.disabled = true;
          T.feedback(fb, 'Not quite. ' + (optionClue(o) ? optionClue(o) + ' ' : '') + 'Try another answer.', false);
          const another=answers.querySelector('button:not(:disabled)');
          if(another) another.focus({preventScroll:true});
        }
      });
      answers.append(b);
      return b;
    }
    host.append(el('p', { className: 'q', html: T.rich(q.q) }), answers, fb);
    return { focus: () => answers.firstElementChild?.focus({preventScroll:true}) };
  }
  function quickCheck(b) {
    const ask = el('div', { className: 'qc-ask' }, el('div', { className: 'label', text: 'Quick check' }));
    const m = stemMedia(b);
    askOne(b, ask, () => {});
    // Media beside the question when the box is wide enough (container query in textbook.css).
    return el('div', { className: 'quick-check' }, el('div', { className: 'qc-grid' + (m ? '' : ' no-media') }, m ? el('div', { className: 'qc-media' }, m) : null, ask));
  }
  T.quiz = (host, items, opts) => {
    opts = opts || {};
    let index = 0, score = 0;
    const revisit = new Map();
    const keepInView = node => {
      const box=node.getBoundingClientRect();
      if(box.top<68 || box.bottom>innerHeight-12) node.scrollIntoView({block:'start'});
    };
    function render(focus) {
      host.replaceChildren();
      const q = items[index];
      const media = stemMedia(q);
      const right = el('div', {}, el('p', { className: 'label', text: 'Question ' + (index + 1) + ' of ' + items.length }));
      const next = T.button(index === items.length - 1 ? 'See your result' : 'Next →', () => { if (index === items.length - 1) showScore(); else { index++; render(true); } }, 'primary next');
      next.hidden = true;
      const asked = askOne(q,right,firstTry=>{
        if(firstTry) score++;
        else if(q.reviewTopic) revisit.set(q.reviewTopic.id,q.reviewTopic);
        next.hidden=false; next.focus({preventScroll:true});
        const b=next.getBoundingClientRect();
        if(b.bottom>innerHeight-12 || b.top<64)next.scrollIntoView({block:'nearest'});
      });
      right.append(next);
      host.append(el('div', { className: 'quiz' + (media ? '' : ' no-media') }, media ? el('div', {}, media) : null, right));
      if (focus) { asked.focus();keepInView(host.firstElementChild); }
    }
    function showScore() {
      host.replaceChildren(el('div', { className: 'quiz-score',tabindex:'-1',role:'status' },
        el('div', { className: 'big', text: score + ' of ' + items.length }),
        el('p', { text: 'right on the first try.' + (score === items.length ? ' Perfect.' : '') }),
        revisit.size ? el('div',{className:'review-again'},el('strong',{text:'Worth another look'}),Array.from(revisit.values(),t=>el('a',{href:T.topicURL(t),text:t.id+' '+t.title}))) : null,
        el('div', { className: 'actions' }, T.button('Try again', () => { index = 0; score = 0; revisit.clear(); render(true); }), opts.nextHref ? el('a', { className: 'button primary', href: opts.nextHref, text: opts.nextLabel || 'Next topic →' }) : null)));
      host.firstElementChild.focus({preventScroll:true});
      keepInView(host.firstElementChild);
    }
    render(false);
  };

  /* ------------------------------------------------------------------ Topic page (T1) */
  // T.mode: 'page' (default) renders the topic; 'notes' renders printable guided notes; 'collect' only stores the data.
  T.mode = T.mode || 'page';
  T.collected = [];
  // Each prompt needs a term that appears in this sheet’s word bank.
  const notePrompts = {
    "ingest-and-verify-media": { "2": "If you cannot [[verify|verify]] a copy, tell your teacher and leave the card and originals alone." },
    "lotte-reiniger-and-silhouette-animation": { "2": "In [[silhouette animation|silhouette-animation]], backlighting can separate a dark cutout from its background." },
    "camera-readiness": {
      "2": "Play a short test clip to confirm the camera can record to the [[memory card|memory-card]]."
    },
    "shot-sizes": {
      "2": "Choose your [[framing|framing]] around the detail the viewer needs to see."
    },
    "headroom": {
      "1": "After zooming in, check the [[headroom|headroom]] above the person again."
    },
    "lead-room": {
      "2": "When a walker turns around, move the [[lead room|lead-room]] to the new direction of travel."
    },
    "camera-height-and-angles": {
      "2": "To look up at a subject from below, choose a [[low angle|low-angle]]."
    },
    "layered-composition-and-deep-focus": {
      "2": "An action in the [[background|background]] can change how we read the person nearest us."
    },
    "motion-photography-and-muybridge": {
      "2": "Play a [[sequence|sequence]] of still pictures quickly to create the impression of motion."
    },
    "locked-shot-pan-and-tilt": {
      "2": "Start and end a sideways [[pan|pan]] with a moment of stillness."
    },
    "three-point-lighting": {
      "1": "A fill light reveals detail in the shadows left by the [[key light|key-light]]."
    },
    "backgrounds": {
      "0": "Scan behind the subject for a [[distraction|distraction]] before recording."
    },
    "screen-direction": {
      "1": "Keep the same [[screen direction|screen-direction]] across a cut unless we see the person turn."
    },
    "180-degree-rule": {
      "1": "Keep both cameras on one side of the [[axis of action|axis-of-action]] to preserve left and right.",
      "2": "When [[crossing the line|crossing-the-line]], show the camera moving to the other side."
    },
    "exits-and-entrances": {
      "2": "After leaving on the right, [[enter the frame|enter-the-frame]] from the left to keep moving right."
    },
    "eyeline-matching": {
      "2": "Match each speaker’s [[eyeline|eyeline]] to the other person’s position and height."
    },
    "early-cuts-and-connected-spaces": {
      "0": "A single view can show a room. Several views can suggest one [[connected space|connected-space]]."
    },
    "stop-motion-and-constructed-action": {
      "2": "A [[substitution splice|substitution-splice]] can make a prop appear in a single instant."
    },
    "continuity-check": {
      "2": "Check the position of each [[prop|prop]] across a cut, even when the action matches."
    },
    "file-types-and-relationships": {
      "2": "Keep every linked [[video file|video-file]] with the project so its pictures still load."
    },
    "move-and-reorder-clips": {
      "1": "In [[selection mode|selection-mode]], drag the body of the clip to move it."
    },
    "split-remove-and-close-gaps": {
      "2": "Play across the [[split|split]] to check what you see and hear at the cut."
    },
    "ripple-trimming": {
      "0": "Use [[ripple delete|ripple-delete]] to close the space as you remove a clip."
    },
    "insert-versus-overwrite": {
      "2": "After an [[insert edit|insert-edit]], check how far later clips moved."
    },
    "layers-and-b-roll-tracks": {
      "2": "After adding a picture to an upper [[video track|video-track]], listen for unwanted sound."
    },
    "reading-waveforms": {
      "1": "A narrow spike in the [[waveform|waveform]] can mark a clap."
    },
    "accessibility-and-audience-access": {
      "1": "Test [[accessibility|accessibility]] by watching silently with captions on."
    },
    "export-and-watch-back": {
      "2": "Check the [[export settings|export-settings]] against the brief, then play the saved file."
    },
    "backup-and-handoff": {
      "2": "Include opening instructions with the [[backup|backup]] so another editor can restore it."
    }
  };
  function withNotePrompts(data) {
    const prompts = notePrompts[data.slug];
    if (!prompts) return data;
    const ids = data.vocab?.length ? data.vocab : data.review || [];
    return { ...data, remember: data.remember.map((line, index) => {
      const prompt = prompts[index];
      if (!prompt) return line;
      const hasTerm = s => Array.from(s.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g))
        .some(([, shown, id]) => ids.includes(id ? id.trim() : byWord[shown.trim().toLowerCase()]?.id));
      return !hasTerm(line) && hasTerm(prompt) ? prompt : line;
    }) };
  }

  // Concrete examples that accompany a specific step. The original exercises
  // and the order of assessed items are independent of this illustration list.
  function withVisualExamples(data) {
    const row=(...pairs)=>({type:'figure-row',wide:true,items:pairs.map(([media,caption])=>({media,caption}))});
    const still=(media,caption)=>({type:'figure',media,caption});
    const frames=(pairs,alt,caption,columns)=>({type:'figure',wide:true,svg:T.contact(pairs,columns),alt,caption});
    const examples={
      'storage-locations':()=>[0,row(['storage-1','Left to right, a memory card, a USB stick and a portable drive. Which can you take to another computer?'],['storage-2','Two copies, one bag. Which files could you still reach if the bag disappeared?'])],
      'audience-purpose-and-project-type':()=>[1,row(['lunch-2','What does the student in yellow want her friend to notice?'],['lunch-4','Write a request that could get your own lunch table from the first picture to this one.'])],
      'concept-treatment-and-script':()=>[1,row(['lunch-1','0–4 s · Start wide. We hear the cafeteria.'],['lunch-3','4–12 s · Cut in close. Time the phone tap to the moment it hits the table.'])],
      'record-and-verify-a-take':()=>[0,frames([['studio-3','Before'],['studio-4','Action'],['p7-note-insert','Detail']],'An empty seat, a reader at the table and a detail of the falling note.','Planning frames for two setups. Roll before the reader sits. On the detail take, keep recording after the paper lands.')],
      'depth-of-field':()=>[1,row(['moves-3','Wide opening · A low f-number lets more light through the lens.'],['moves-4','Small opening · A high f-number helps keep more distances in focus. Compare the opening between the blades.'])],
      'gain-levels-and-headphone-monitoring':()=>[1,still('storage-3','The meter can show a healthy signal even when the mic is picking up a fan. Put on headphones and listen while someone speaks.')],
      'sound-clarity':()=>[0,still('storage-4','Outside, look for the furry windscreen around the mic. Record a short test and listen for low bursts under the words.')],
      'storyboard-and-shot-list':()=>[0,frames([['board-1','1   Set the scene'],['board-2','2   Open the book'],['board-3','3   Find the note'],['board-4','4   React']],'Four drawn panels move from a reader at a table to hands, the slip of paper and the look up.','Cover panel 3. What would the viewer have to guess about the look in panel 4?',2)],
      'plan-sound-and-music':()=>[0,row(['p7-note-insert','Early cue · Bring the music in as the paper drops.'],['p3-note-pov','Late cue · Wait until the audience can read the message. Which detail gets more attention?'])],
      'alice-guy-blach-and-production-work':()=>[1,row(['swap-3','Classroom rehearsal · The producer gets the doll and space ready.'],['swap-4','Same camera position · The director decides how high the performer should lift the doll. Where would you hide the hand?'])],
      'schedule-rehearse-and-prepare':()=>[1,row(['still-hall-mid','Hall wide · Pick a door for the reader to pass.'],['still-hall-medium','Hall medium · Repeat the crossing in the same direction before the crew moves rooms.'])],
      'record-coverage-and-takes':()=>[0,frames([['still-room-wide','Wide'],['still-medium-seated','Medium'],['p7-note-insert','Detail']],'The classroom, reader at the desk and note falling from a book.','These are three setups. A second attempt from the same position adds a take to that setup.')],
      'tape-workflows-and-nonlinear-editing':()=>[1,{type:'figure',svg:T.draw.editorLayout(false),alt:'Two source clips in the Media Pool. The viewer shows the shot under the orange playhead on V1.',caption:'Follow the orange line up to the viewer. You can move that clip on the timeline and keep both original files.'}],
      'move-and-reorder-clips':()=>[0,frames([['still-hall-mid','Hall'],['p6-reader-look-up','React'],['p7-note-insert','Open'],['still-medium-sit','Sit']],'Current order is hallway, reaction, book opening and sitting.','These frames follow the problem timeline. Which action should the audience see just before the reaction?',2)],
      'opacity-picture-fades-and-keyframes':()=>[0,{type:'figure',wide:true,svg:T.draw.svg([0,.5,1].map((v,i)=>'<g transform="translate('+i*108+' 0)"><rect width="104" height="82" fill="#112232"/><rect width="104" height="58.5" fill="black"/>'+T.plate('p7-note-insert',0,0,104,58.5,'opacity="'+v+'"')+'<text x="52" y="74" fill="white" text-anchor="middle" font-size="11">'+100*v+'%</text></g>').join(''),'0 0 320 82'),alt:'Black, half-visible and fully visible views of the same note.',caption:'Read left to right for a fade in over black. Read right to left for a fade out.'}],
      'layers-and-b-roll-tracks':()=>[0,frames([['p7-note-insert','2 s   Detail'],['p8-interview','4 s   Interview'],['still-hall-mid','6 s   Hall']],'A book, the interview and a hallway are visible at three successive times.','Read each instant from the highest occupied picture track. The interview voice continues underneath.')],
      'performance-synchronization':()=>[0,frames([['clap-1','Ready'],['clap-2','Before'],['clap-3','Contact'],['clap-4','After']],'The hands approach, meet and separate.','Match the first frame of contact with the short audio spike. The two recorders started at different times.',2)],
      'feedback-revision-and-final-checks':()=>[0,{type:'audio',media:'p9-mix-mask',label:'A · First mix. Which words are hardest to hear?'},{type:'audio',media:'p9-mix-clear',label:'B · Revised mix. Check those same words again.'}],
      'rights-privacy-and-representation':()=>[0,still('mural-4','Only the artist agreed to be in the public version. Check behind her. Whose permission is still missing, and how could you reframe?')],
      'export-and-watch-back':()=>[1,{type:'video-segments',media:'p12-note-final-captioned',label:'Export check · The Note',caption:'Watch this eight-second export through the last frame. Read it muted, then enable sound and compare the words with the voice.'}],
      'sharing-and-approvals':()=>[0,row(['mural-4','Class review · The crew can see the whole setup. Two bystanders are identifiable.'],['mural-1','Proposed public edit · A different angle keeps the artist alone in frame. Check approval for this version and audience before posting.'])],
      'backup-and-handoff':()=>[0,still('storage-2','Find the USB stick next to the laptop. What single loss would take both copies? Choose a second location, then test the file from there.')],
      'reflect-and-archive':()=>[0,row(['jump-before','Before · The note is down at the desk.'],['jump-after','Next frame after the cut · The note has jumped into the air. Which insert could cover the missing action? Save a note explaining the edit.'])]
    };
    if(!examples[data.slug]) return data;
    const [index,...blocks]=examples[data.slug]();
    const target=data.sections[index];
    const at=target.blocks.findIndex(b=>['quiz','quick-check','callout'].includes(b.type));
    target.blocks.splice(at<0?target.blocks.length:at,0,...blocks);
    return data;
  }

  T.topic = data => {
    data = withNotePrompts(withVisualExamples(data));
    const found = T.findTopic(data.slug);
    if (!found) throw new Error('Topic not in toc.js: ' + data.slug);
    if (T.mode === 'collect') { T.collected.push(Object.assign({ _topic: found.topic, _part: found.part }, data)); return; }
    if (T.mode === 'notes') { T.notesPage(data, found); return; }
    const { part, topic, next } = found;
    document.body.dataset.topic = topic.slug;
    document.title = topic.id + ' ' + topic.title + ' · ' + (CFG.title || TOC.title);
    const page = T.shell(part, topic.slug);
    page.classList.add('wide-page');

    page.append(el('header', { className: 'topic-header' },
      el('a', { className: 'eyebrow', href: T.partURL(part), text: 'Part ' + part.number + ' · ' + part.title }),
      el('h1', {}, el('span', { className: 'tnum', text: topic.id }), topic.title),
      el('p', { className: 'big-idea', html: T.rich(data.bigIdea || topic.bigIdea) }),
      el('div', { className: 'meta' }, el('span', { text: 'About ' + data.minutes + ' minutes' }), topic.optional ? el('span', { className: 'label', text: 'Optional primer' }) : null, T.modes(topic.modes),
        el('a', { className: 'notes-link', href: T.url('notes/index.html?t=' + topic.slug), text: 'Guided notes (print)' }))));
    if (data.hook) page.append(hookCard(data.hook));

    // Words to know (V2)
    const dl = el('dl');
    (data.vocab || []).forEach(id => {
      const g = byId[id];
      if (!g) { console.error('Unknown vocab id: ' + id); T.missingTerms.push(id); return; }
      dl.append(el('div', { className: 'item' }, el('dt', { text: g.term }), el('dd', { text: g.def })));
    });
    const vocab = el('section', { className: 'vocab', 'aria-labelledby': 'words-to-know' }, el('h2', { id: 'words-to-know', text: 'Words to know' }), dl);
    if (data.review && data.review.length) vocab.append(el('p', { className: 'review' }, el('span', { className: 'label', text: 'Review' }), data.review.map(id => el('span', { html: T.rich('[[' + (byId[id] ? byId[id].term : id) + '|' + id + ']]') + ' ' }))));
    const objectives = el('section', { className: 'objectives' }, el('h2', { text: 'By the end, you can' }), el('ul', {}, (data.objectives || []).map(o => el('li', { html: T.rich(o) }))));
    page.append(el('div', { className: 'lesson-start' }, vocab, objectives));
    page.classList.add('sections-' + (data.sectionStyle || 'card'));
    const sections=(data.sections || []).map(renderSection);
    page.append(...sections);
    const linkTo=(id,text)=>el('a',{href:'#'+id,text});
    const example=sections[0];
    const practice=sections.find(s=>s.classList.contains('practice')) ||
      Array.from(sections).reverse().find(s=>s.querySelector('.quick-check, .answers, input, .controls, .editor-exercise'));
    // Keep any authored anchors intact, including external links into a topic.
    if(example) example.id=example.id||'example';
    if(practice && practice!==example) practice.id=practice.id||'practice';
    const step=routeStep(topic);
    const jumps=el('nav',{className:'lesson-jumps no-print','aria-label':'Jump within this lesson'},
      step?.crumb, example ? linkTo(example.id,'Example') : null,
      practice && practice!==example ? linkTo(practice.id,'Practice') : null,
      linkTo('check','Check yourself'),linkTo('apply','Use it'));
    page.querySelector('.topic-header').append(jumps);
    const check=el('section',{className:'check',id:'check','aria-labelledby':'check-yourself'},
      el('h2',{id:'check-yourself',text:'Check yourself'}),
      el('p',{className:'intro',text:'Try '+data.check.length+' questions. Your first try counts for practice. No score is saved.'}));
    const quizHost=el('div');
    check.append(quizHost);page.append(check);
    T.quiz(quizHost,data.check,{nextHref:'#apply',nextLabel:'Apply it to your work ↓'});
    const task=el('section',{id:'apply',className:'real-camera',tabindex:'-1'},
      el('h2',{text:'Use it in your work'}),
      el('p',{html:T.rich(data.realCamera||data.objectives.at(-1))}),
      el('p',{className:'proof'},el('strong',{text:'Show or explain'}),proofQuestions[topic.slug] || 'What did you change, and what happened?'));
    page.append(el('div',{className:'lesson-end'},task,
      el('section',{className:'remember'},el('h2',{text:'Remember'}),el('ul',{},(data.remember||[]).map(r=>el('li',{html:T.rich(r)}))))));
    const same=next?.part===part;
    const partPath=T.partURL(part).replace('index.html','');
    page.append(el('nav',{className:'next-nav','aria-label':'After this lesson'},
      el('a',{href:T.url('index.html'),text:'Find another topic'}),
      same ? null : el('a',{className:'button',href:partPath+'review.html',text:'Review Part '+part.number}),
      !same ? el('a',{className:'button'+(step?'':' primary'),href:partPath+'project.html',text:'Part '+part.number+' project →'}) : null,
      step?.next || (same ? el('a',{className:'button',href:T.topicURL(next.topic),text:'Next · '+next.topic.id+' '+next.topic.title+' →'}) : null)));
    if (DEBUG) page.append(debugPanel());
    try { localStorage.setItem('textbook:last', topic.slug); } catch {}
    T.page = {part,topic,data};
    editorPractice(page, part, 'topics', topic);
  };

  /* ------------------------------------------------------------------ Think first (hook, T1 item 2) */
  // A short puzzle before the vocabulary: show something, ask one question, reveal after any answer.
  function hookCard(h) {
    let media = null;
    if (h.sequence) media = T.sequence(h.sequence, { label: h.playLabel || '▶ Play' }).el;
    else if (h.svg || h.media || h.pair) media = stemMedia(h);
    const sounds = (h.audioExamples || []).map(example => {
      const record = T.mediaRecord(example.media);
      T.mediaUsed.add(example.media);
      if (!record || record.status === 'placeholder') return T.placeholderBox(record || { file: example.media }, true);
      const audio = el('audio', { controls: true, preload: 'metadata', src: T.mediaURL(record), 'aria-label': example.label });
      const player = { stop: () => audio.pause() };
      T.players.add(player);
      audio.addEventListener('play', () => T.stopPlayers(player));
      return el('figure',{className:'hook-audio'},audio,el('figcaption',{text:example.label}),
        record.transcript ? el('details',{className:'hook-transcript'},el('summary',{text:'Transcript'}),el('p',{text:record.transcript})):null);
    });
    const reveal = el('div', { className: 'hook-reveal', hidden: true, 'aria-live': 'polite' });
    const answers = el('div', { className: 'answers' });
    const btns = (h.options || []).map((o, i) => {
      const b = T.button(o, () => {
        btns.forEach(x => { x.disabled = true; });
        b.classList.add(h.answer == null || h.answer === i ? 'selected' : 'bad');
        const verdict = h.answer == null ? '' : (h.answer === i ? '<strong>Good eye.</strong> ' : '<strong>Not quite, and that’s fine.</strong> ');
        reveal.innerHTML = T.rich(verdict + h.reveal);
        reveal.append(el('a', { className: 'button small', href: '#words-to-know', text: 'Start the lesson ↓' }));
        reveal.hidden = false;
        reveal.querySelector('a.button')?.focus({preventScroll:true});
        if(reveal.getBoundingClientRect().bottom > innerHeight-10)reveal.scrollIntoView({block:'nearest'});
      });
      answers.append(b);
      return b;
    });
    return el('section', { className: 'hook', 'aria-labelledby': 'think-first' },
      el('div', { className: 'hook-media' }, media, sounds),
      el('div', { className: 'hook-ask' }, el('p', { className: 'label', id: 'think-first', text: 'Think first' }), el('p', { className: 'q', html: T.rich(h.question) }), answers, reveal));
  }
  T.stemMedia = q => stemMedia(q);

  /* ------------------------------------------------------------------ Printable guided notes (notes mode) */
  T.notesPage = (data, found) => {
    const { part, topic } = found;
    const root = document.getElementById('notes') || document.getElementById('app');
    if (!T._notesTitled) { document.title = 'Guided notes · ' + (T._notesPart ? 'Part ' + part.number : topic.id + ' ' + topic.title); T._notesTitled = true; }
    const terms = (data.vocab?.length ? data.vocab : (data.review || [])).map(id => byId[id]).filter(Boolean);
    const frames = data.notes?.frames || 2;
    const blankTerms = new Set(terms.map(g => g.id));
    // Remember lines become fill-ins: this topic's vocabulary words turn into blanks, listed in a word bank.
    const fill = s => String(s).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, shown, id) => { const g = id ? byId[id.trim()] : byWord[shown.trim().toLowerCase()]; return g && blankTerms.has(g.id) ? '<span class="fill-blank">&nbsp;</span>' : shown; });
    const sheet = el('article', { className: 'notes-sheet' },
      el('header', { className: 'test-head' },
        el('div', {}, el('div', { className: 'eyebrow', text: 'Guided notes · Part ' + part.number + ' · ' + part.title }), el('h1', {}, topic.id + ' ' + topic.title), el('div', { className: 'notes-big', html: T.rich(data.bigIdea || topic.bigIdea).replace(/<button[^>]*>|<\/button>/g, '') })),
        el('div', { className: 'who' }, ['Name', 'Date', 'Period'].map(w => el('span', {}, w, el('i'))))),
      el('h2', { text: 'Words to know: write each one in your own words' }),
      el('div', { className: 'notes-terms' }, terms.map(g => el('div', { className: 'nt' }, el('strong', { text: g.term }), el('div', { className: 'lines' }, el('div'), el('div'))))),
      el('h2', { text: 'Key ideas: fill in the blanks' }),
      el('p', { className: 'word-bank' }, el('strong', { text: 'Word bank: ' }), terms.map(g => g.term).sort().join(' · ')),
      el('ol', { className: 'notes-fill' }, (data.remember || []).map(r => el('li', { html: fill(r) }))),
      data.notes && data.notes.sketch ? el('div', {}, el('h2', { text: 'Sketch it' }), el('p', { html: T.rich(data.notes.sketch).replace(/<button[^>]*>|<\/button>/g, '') }), el('div', { className: 'sketch', 'data-frames': frames }, Array.from({ length: frames }, (_, i) => el('div', {}, el('span', { text: (data.notes.frameLabels || [])[i] || 'Shot ' + (i + 1) }))))) : null,
      data.notes && data.notes.think ? el('div', {}, el('h2', { text: 'Think about it' }), el('p', { html: T.rich(data.notes.think).replace(/<button[^>]*>|<\/button>/g, '') }), el('div', { className: 'lines' }, el('div'), el('div'), el('div'))) : null,
      data.realCamera ? el('div', {}, el('h2', { text: (data.realCameraTitle || 'Try it with a real camera') }), el('p', { className: 'check-row' }, el('span', { className: 'box' }), el('span', { html: T.rich(data.realCamera).replace(/<button[^>]*>|<\/button>/g, '') }))) : null);
    root.append(sheet);
  };

  function debugPanel() {
    const rows = Array.from(T.mediaUsed).map(id => { const r = MEDIA[id] || {}; return id + ' · ' + (r.status || '?') + ' · ' + (r.file || '') + (r.events ? ' · ' + Object.entries(r.events).map(([k, v]) => k + ' ' + v.toFixed(2)).join(', ') : ''); });
    return el('div', { className: 'debug-panel', style: 'margin-top:30px' }, el('strong', { text: 'Debug · media on this page' }), el('div', { html: rows.map(r => r.replace(/</g, '&lt;')).join('<br>') }),
      el('div', { text: 'Terms used: ' + Array.from(T.usedTerms).join(', ') }), T.missingTerms.length ? el('div', { style: 'color:#a8442a', text: 'Missing terms: ' + T.missingTerms.join(', ') }) : null);
  }

  /* ------------------------------------------------------------------ Course home, part home, glossary (B4, V4) */
  T.home = () => {
    document.title = (CFG.title || TOC.title) + ' · Student textbook';
    const page = T.shell(null);
    page.classList.add('handbook');
    let recent;
    try { recent=T.findTopic(localStorage.getItem('textbook:last'))?.topic; } catch {}
    const search=finder(false);
    const start=el('section',{className:'help-home','aria-labelledby':'home-heading'},
      el('h1',{id:'home-heading',text:'What are you stuck on?'}),search.wrap);
    const links=el('div',{className:'find-shortcuts'},
      el('a',{href:'#contents',text:'Browse all topics'}),
      ...practiceTools.map(([text,path])=>el('a',{href:T.url(path),text})));
    if(recent?.built) start.append(el('a',{className:'resume',href:T.topicURL(recent)},el('span',{text:'Last opened'}),recent.id+'  '+recent.title+' →'));
    start.append(links);
    const kit=el('section',{className:'practice-kit'},
      el('div',{className:'kit-frames','aria-hidden':'true'}, ['still-room-sit','still-medium-sit','still-book-close'].map(id=>
        el('img',{src:T.mediaURL(MEDIA[id]),alt:'',width:160,height:90}))),
      el('div',{},el('h2',{text:'Need footage?'}),el('p',{text:'Edit The Note in Resolve. Extract the ZIP to get the footage, sound and captions. Start a new project.'}),practiceLink()));
    start.append(kit);
    const contents=el('section',{className:'catalog',id:'contents','aria-label':'Textbook contents'});
    contents.append(el('h2',{text:'All topics'}));
    const list=el('div',{className:'parts'});
    for (const p of TOC.parts) {
      const d=el('details',{className:'part-card'},
        el('summary',{},el('span',{className:'pnum',text:String(p.number).padStart(2,'0')}),
          el('span',{className:'ptitle',text:p.title}),el('span',{className:'pmeta',text:p.topics.length+' topics'})),
        el('div',{className:'part-menu'},
          el('a',{href:T.partURL(p),text:'Overview'}),
          el('a',{href:T.partURL(p).replace('index.html','project.html'),text:'Project'}),
          el('a',{href:T.partURL(p).replace('index.html','review.html'),text:'Review'}),
          el('a',{href:T.url('notes/index.html?part='+p.slug),text:'Guided notes'})),
        topicList(p));
      list.append(d);
    }
    contents.append(list);
    page.append(start,projectGuide(),contents);
  };
  function topicList(p) {
    return el('ol', { className: 'topic-list' }, p.topics.map(t => el('li', { className: t.built ? '' : 'soon' },
      el('span', { className: 'tn', text: t.id }),
      t.built ? el('a', { href: T.topicURL(t), text: t.title + (t.optional ? ' (optional)' : '') }) : el('span', { text: t.title + (t.history ? ' (history)' : '') }),
      T.modes(t.modes))));
  }
  T.partHome = (slug, info) => {
    const p = T.findPart(slug);
    document.title = 'Part ' + p.number + ' · ' + p.title + ' · ' + (CFG.title || TOC.title);
    const page = T.shell(p, null);
    page.classList.add('wide-page');
    page.append(el('header', { className: 'topic-header' }, el('span', { className: 'eyebrow', text: 'Part ' + p.number }), el('h1', { text: p.title }), el('p', { className: 'part-intro', html: T.rich((info && info.intro) || '') })));
    const first = p.topics.find(t => t.built);
    page.append(el('div', { className: 'actions', style: 'margin-top:20px' },
      first ? el('a', { className: 'button primary', href: T.topicURL(first), text: 'Start with ' + first.id + ' ' + first.title + ' →' }) : null));
    page.append(el('div', { className: 'part-tools' },
      [['Guided notes', 'One printable page per topic, to fill in as you go.', T.url('notes/index.html?part=' + p.slug)],
       ['Review', 'Flashcards and mixed practice from every topic.', 'review.html'],
       ['Project', 'Apply this part’s skills in a project.', 'project.html'],
       ['Part test', 'Printable test, Version A or B.', T.testURL(p)]].map(([t, d, h]) => el('a', { className: 'card tool-card', href: h }, el('strong', { text: t }), el('span', { text: d })))));
    page.append(el('div', { className: 'part-main' },
      el('section', { className: 'part-card ready part-topics' }, el('h2', { text: 'Topics' }), topicList(p)),
      info && info.storyline ? el('div', { className: 'card warm part-story' }, el('h3', { text: 'The story in this part' }), el('p', { html: T.rich(info.storyline) })) : null));
    const terms = GLOSSARY.filter(g => p.topics.some(t => t.slug === g.introducedIn));
    editorPractice(page, p, 'parts');
    if (terms.length) page.append(el('section', { className: 'part-words' }, el('h2', { text: 'Words in this part' }), el('dl', { className: 'word-grid' }, terms.map(g => el('div', {}, el('dt', { text: g.term }), el('dd', { text: g.def }))))));
  };
  /* ------------------------------------------------------------------ Loading topic data for notes and review */
  T.loadScripts = (srcs, done) => {
    const next = i => { if (i >= srcs.length) { done(); return; } const s = document.createElement('script'); s.src = srcs[i] + (srcs[i].includes('?') ? '&' : '?') + 'v=20261214-visual-edition'; s.onload = () => next(i + 1); s.onerror = () => {
      const dest=document.getElementById('app');
      if(dest && !dest.querySelector('.load-warning')) dest.prepend(el('p',{className:'load-warning',role:'alert',text:'Some topics could not load. Reopen this page before continuing or printing.'}));
      console.error('Could not load ' + srcs[i]); next(i + 1);
    }; document.body.append(s); };
    next(0);
  };
  const builtTopics = p => p.topics.filter(t => t.built);
  // notes/index.html?t=<slug> or ?part=<slug>
  T.notesIndex = () => {
    const q = new URLSearchParams(location.search), app = document.getElementById('app');
    let topics = [];
    if (q.get('part')) { const p = T.findPart(q.get('part')); if (p) { topics = builtTopics(p); T._notesPart = true; } }
    else if (q.get('t')) { const f = T.findTopic(q.get('t')); if (f) topics = [f.topic]; }
    const back = topics.length ? (T._notesPart ? T.partURL(T.findTopic(topics[0].slug).part) : T.topicURL(topics[0])) : T.url('index.html');
    app.append(el('div', { className: 'test-tools no-print' }, el('a', { className: 'button small', href: back, text: '← Back' }), T.button('Print', () => window.print(), 'primary small'), el('span', { className: 'muted', style: 'font-size:14px', text: 'One page per topic. Prints on US Letter.' })), el('main', { id: 'notes', className: 'notes-wrap' }));
    if (!topics.length) { app.append(el('p', { text: 'No topic chosen.' })); return; }
    T.mode = 'notes';
    T.loadScripts(topics.map(t => T.url('topics/' + t.slug + '/topic.js')), () => {});
  };
  T.collectPart = (p, done) => { T.mode = 'collect'; T.collected = []; T.loadScripts(builtTopics(p).map(t => T.url('topics/' + t.slug + '/topic.js')), () => { T.mode = 'page'; done(T.collected); }); };

  /* ------------------------------------------------------------------ Part review: flashcards + mixed practice */
  T.reviewPage = slug => {
    const p = T.findPart(slug);
    document.title = 'Review · Part ' + p.number + ' · ' + (CFG.title || TOC.title);
    const page = T.shell(p, null);
    page.classList.add('wide-page');
    page.append(el('header', { className: 'topic-header' }, el('a', { className: 'eyebrow', href: T.partURL(p), text: 'Part ' + p.number + ' · ' + p.title }), el('h1', { text: 'Review before the test' }), el('p', { className: 'part-intro', text: 'Flip through the words, then try mixed questions from every topic. Nothing is saved or graded.' })));
    const cardsHost = el('section', { className: 'section' }, el('h2', { text: 'Flashcards' }));
    const quizHost = el('section', { className: 'section' }, el('h2', { text: 'Mixed practice' }), el('p', { className: 'intro', text: 'Questions from across the part, in a random order.' }));
    page.append(el('div', { className: 'review-grid' }, cardsHost, quizHost), el('nav', { className: 'next-nav' }, el('a', { className: 'button', href: T.partURL(p), text: '← Part ' + p.number }), el('a', { className: 'button primary', href: T.testURL(p), text: 'Part ' + p.number + ' test →' })));
    const terms = GLOSSARY.filter(g => p.topics.some(t => t.slug === g.introducedIn));
    cardsHost.append(flashcards(terms));
    T.collectPart(p, list => {
      const first = [], remaining = [];
      function shuffle(items) {
        for (let i = items.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [items[i], items[j]] = [items[j], items[i]];
        }
      }
      list.forEach(d => {
        const qs = (d.check || []).map(q => Object.assign({}, q, {
          reviewTopic:d._topic,
          q: '<span class="muted" style="font-size:13px;font-weight:600">' + d._topic.id + ' ' + d._topic.title + '</span><br>' + q.q
        }));
        shuffle(qs);
        if (qs.length) first.push(qs.shift());
        remaining.push(...qs);
      });
      shuffle(first);
      shuffle(remaining);
      const host=el('div');quizHost.append(host);
      if(!first.length) {host.append(el('p',{text:'The questions could not load. Reopen the review and try again.'}));return;}
      const total=Math.min(Math.max(first.length,14),first.length+remaining.length);
      quizHost.querySelector('.intro').textContent=total+' questions in mixed order. You’ll get a link back to any topic you miss.';
      T.quiz(host, first.concat(remaining).slice(0, total), { nextHref: T.testURL(p), nextLabel: 'Go to the Part ' + p.number + ' test →' });
    });
  };
  function flashcards(terms) {
    let order = terms.slice(), i = 0, flipped = false, defFirst = false;
    const face = el('button', { type: 'button', className: 'flashcard', 'aria-live': 'polite' });
    const count = el('span', { className: 'time' });
    function draw() { const g = order[i]; const showTerm = defFirst ? flipped : !flipped; face.replaceChildren(el('span', { className: 'label', text: showTerm ? 'Word' : 'Meaning' }), el('span', { className: showTerm ? 'fc-term' : 'fc-def', text: showTerm ? g.term : g.def }), el('span', { className: 'muted', style: 'font-size:13px', text: 'Click or press Space to flip' })); count.textContent = (i + 1) + ' of ' + order.length; }
    face.addEventListener('click', () => { flipped = !flipped; draw(); });
    const go = d => { i = (i + d + order.length) % order.length; flipped = false; draw(); };
    const shuffle = T.button('Shuffle', () => { for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; } i = 0; flipped = false; draw(); }, 'small');
    const mode = el('button', { type: 'button', className: 'chip', 'aria-pressed': 'false', text: 'Show meanings first' });
    mode.addEventListener('click', () => { defFirst = !defFirst; mode.setAttribute('aria-pressed', String(defFirst)); flipped = false; draw(); });
    draw();
    return el('div', { className: 'flash-wrap' }, face, el('div', { className: 'controls' }, T.button('← Previous', () => go(-1), 'small'), T.button('Next →', () => go(1), 'small'), count, shuffle, mode));
  }

  /* ------------------------------------------------------------------ Part project (printable brief, plan sheets and rubric) */
  // Keep sample solutions optional. The printable brief, planning space and rubric stand alone.
  function projectExample(n) {
    const cards={
      1:[['storage-1','Identify the drive'],['storage-2','Find the shared risk'],'Where could a partner recover the project if this bag were lost?'],
      2:[['lunch-2','The problem'],['lunch-3','The action'],'Pitch the change in one sentence. Which sound tells us the decision has been made?'],
      3:[['mural-1','Interview'],['mural-3','Evidence'],'What could the artist say that the second frame would help us understand?'],
      4:[['p4-fill-none','Key only'],['p4-fill-middle','Fill added'],'Compare the shadow cheek. Which version suits the tone of your answer?'],
      5:[['storage-3','Monitor'],['storage-4','Protect the mic'],'Listen for background noise before recording. How would you handle a change of location?'],
      6:[['walk-2','Leave the frame'],['walk-3','Enter the next shot'],'Follow the direction across the cut. Apply the same test to the object changing hands.'],
      7:[['lunch-1','Establish'],['lunch-2','Notice'],['lunch-3','Decide'],['lunch-4','Reconnect'],'Which shot needs a second take if the phones are already down when you start?'],
      8:[['p7-note-insert','Discovery'],['p6-reader-look-up','Reaction'],'Try a longer hold on the clue. Does it change what you think the reader knows?'],
      9:[['clap-2','Before contact'],['clap-3','Sync point'],'Align the clap before balancing the interview and music. Replay the last line too.'],
      10:[['music-1','First phrase'],['music-4','Gesture'],'What would be lost if the angle changed after the pointing hand left the frame?'],
      11:[['mural-1','Name placement'],['mural-2','Caption placement'],'Find space for a name and a caption without covering the mouth. Try it at phone size.'],
      12:[['mural-4','Review copy'],['mural-1','Alternate angle'],'What needs a permission check before an audience outside class sees this interview?']
    };
    const card=cards[n]; if(!card)return null;
    const question=card.pop();
    return el('details',{className:'project-example no-print'},el('summary',{text:'See the project example'}),T.renderBlock({type:'figure-row',items:card.map(([media,caption])=>({media,caption})),caption:question}));
  }
  T.projectPage = data => {
    const p = T.findPart(data.part);
    document.title = 'Project · Part ' + p.number + ' · ' + (CFG.title || TOC.title);
    const app = document.getElementById('app');
    app.append(el('div', { className: 'test-tools no-print' }, el('a', { className: 'button small', href: T.partURL(p), text: '← Part ' + p.number }), T.button('Print', () => window.print(), 'primary small'), data.editor ? el('a', { className: 'button small', href: '#project-editor', text: 'Open the exercise' }) : null, el('span', { className: 'muted', style: 'font-size:14px', text: 'Brief, planning sheets and rubric. Prints on US Letter.' })));
    app.querySelector('.test-tools').append(helpButton());
    if(p.number===8) app.querySelector('.test-tools').append(el('details',{className:'project-download'},
      el('summary',{text:'Using Resolve instead?'}),el('p',{text:'The browser exercise below already has the clips. For a separate Resolve edit, extract the practice folder and import the takes from Source. A timeline JSON file reopens only in the browser exercise.'}),practiceLink()));
    const pg = el('main', { className: 'test-page project' });
    app.append(pg);
    pg.append(el('header', { className: 'test-head' }, el('div', {}, el('div', { className: 'eyebrow', text: 'Part ' + p.number + ' project · ' + p.title }), el('h1', { text: data.title }), el('div', { className: 'muted', style: 'font-size:13px', text: data.time })), el('div', { className: 'who' }, ['Name', 'Team', 'Due'].map(w => el('span', {}, w, el('i'))))));
    pg.append(el('section', { className: 'test-section' }, el('h2', { text: 'The brief' }), el('div', { className: 'text', html: T.rich(data.brief).replace(/<button[^>]*>|<\/button>/g, '') })));
    pg.append(el('section', { className: 'test-section' }, el('h2', { text: data.requirementsTitle || 'Your sequence must' }), el('ul', { className: 'check-list' }, data.requirements.map(r => el('li', {}, el('span', { className: 'box' }), el('span', { html: T.rich(r).replace(/<button[^>]*>|<\/button>/g, '') }))))));
    pg.append(projectExample(p.number));
    const sheet = data.taskSheet || { title: 'Shot list', columns: data.shotListColumns, rows: data.shotListRows };
    pg.append(el('section', { className: 'test-section page-break' }, el('h2', { text: sheet.title }), el('table', { className: 'plan-table' }, el('thead', {}, el('tr', {}, sheet.columns.map(c => el('th', { text: c })))), el('tbody', {}, Array.from({ length: sheet.rows }, (_, i) => el('tr', {}, sheet.columns.map((c, j) => el('td', { text: j === 0 ? String(i + 1) : '' }))))))));
    if (data.storyboardFrames) {
      pg.append(el('section', { className: 'test-section' }, el('h2', { text: 'Storyboard' }), el('div', { className: 'board' }, Array.from({ length: data.storyboardFrames }, (_, i) => el('div', {}, el('div', { className: 'frame' }), el('span', { text: 'Shot ' + (i + 1) }), el('div', { className: 'lines' }, el('div'), el('div')))))));
    }
    pg.append(el('section', { className: 'test-section page-break' }, el('h2', { text: 'Before you hand it in' }), el('ul', { className: 'check-list' }, data.checklist.map(r => el('li', {}, el('span', { className: 'box' }), el('span', { text: r }))))));
    pg.append(el('section', { className: 'test-section' }, el('h2', { text: 'Rubric' }), el('table', { className: 'plan-table rubric' }, el('thead', {}, el('tr', {}, el('th', { text: 'Criteria' }), data.rubricLevels.map(l => el('th', { text: l })))), el('tbody', {}, data.rubric.map(r => el('tr', {}, el('th', { text: r.criterion }), r.levels.map(t => el('td', { text: t }))))))));
    pg.append(el('section', { className: 'test-section' }, el('h2', { text: 'Reflect' }), data.reflection.map(q => el('div', { style: 'margin-top:10px' }, el('p', { text: q }), el('div', { className: 'lines' }, el('div'), el('div'), el('div'))))));
    if (data.editor) {
      const exercise = T.renderBlock(Object.assign({ type: 'editor-exercise' }, data.editor));
      app.append(el('section', { id: 'project-editor', className: 'project-editor no-print' }, el('h2', { text: 'Edit your sequence' }), exercise.node));
    }
    editorPractice(app, p, 'projects');
  };

  T.glossaryPage = () => {
    document.title = 'Glossary · ' + (CFG.title || TOC.title);
    const page = T.shell(null);
    page.append(el('header', { className: 'topic-header' }, el('span', { className: 'eyebrow', text: 'Glossary' }), el('h1', { text: 'Words to know' }), el('p', { className: 'part-intro', text: 'Every vocabulary word in the book, A to Z.' })));
    const input = el('input', { type: 'search', className: 'glossary-filter', placeholder: 'Filter words…', 'aria-label': 'Filter words' });
    const list = el('div', { className: 'glossary' });
    const sorted = GLOSSARY.slice().sort((a, b) => a.term.localeCompare(b.term));
    function draw() {
      const q = input.value.trim().toLowerCase();
      list.replaceChildren(...sorted.filter(g => !q || g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)).map(g => {
        const f = T.findTopic(g.introducedIn);
        return el('div', { className: 'g' }, el('div', {}, el('strong', { text: g.term }), f ? el('small', {}, f.topic.built ? el('a', { href: T.topicURL(f.topic), text: f.topic.id + ' ' + f.topic.title }) : f.topic.id + ' ' + f.topic.title) : null), el('span', { text: g.def }));
      }));
    }
    input.addEventListener('input', draw);
    page.append(input, list);
    draw();
  };
})();
