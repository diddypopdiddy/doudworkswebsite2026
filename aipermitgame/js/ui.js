/* Everything on screen that is not the 3D world. */
RT.createUI = function (map, cats, noteKinds, mobile, onVoice) {
  const U = RT.U, esc = U.escapeHtml;
  const $ = (id) => document.getElementById(id);
  const icon = RT.icon;
  const topic = { prompting: 'MessageSquareText', privacy: 'LockKeyhole', verification: 'SearchCheck', ethics: 'Scale',
    history: 'History', 'how-ai-works': 'Settings2', myth: 'Lightbulb', 'around-you': 'MapPin' };
  const catById = Object.fromEntries(cats.map((c) => [c.id, c]));

  // ---------- permit tracker ----------
  function buildPermit(goal) {
    $('creditRows').innerHTML = cats.map((c) => `
      <li data-cat="${c.id}" style="--c:${c.color}">
        <span class="ic" aria-hidden="true">${icon(topic[c.id])}</span>
        <span class="lbl">${esc(c.label)}</span>
        <span class="boxes">${Array.from({ length: goal }, () => '<i class="box"></i>').join('')}</span>
      </li>`).join('');
    $('goalText').textContent = goal * cats.length + ' game credits · 6 practice hours';
    document.querySelectorAll('.help-goal').forEach(el => el.textContent = goal + ' credits in each category (' + goal * cats.length + ' total)');
  }
  function setPermit(credits, goal, pop) {
    for (const c of cats) {
      const li = document.querySelector(`#creditRows li[data-cat="${c.id}"]`);
      if (!li) continue;
      const boxes = li.querySelectorAll('.box');
      boxes.forEach((b, k) => {
        const on = k < credits[c.id];
        b.classList.toggle('on', on);
        if (!pop) b.classList.remove('pop');
        if (pop === c.id && k === credits[c.id] - 1) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
      });
      li.classList.toggle('done', credits[c.id] >= goal);
      li.setAttribute('aria-label', c.label + ': ' + Math.min(credits[c.id], goal) + ' of ' + goal + ' credits');
    }
  }
  const setName = (n) => { $('permitName').textContent = n || 'Driver'; $('permitName').title = n || 'Student Driver'; };
  const setNotes = (n) => { $('notesCount').textContent = n + (n === 1 ? ' note' : ' notes'); };
  const setScore = (s) => { $('safeScore').textContent = Math.round(s); };
  let lastCountdown=null;
  function setPatrolWatch(patrol) {
    const secs=patrol.faults.length===2 ? Math.max(1,Math.ceil(45-patrol.clean)) : 0;
    if (secs===lastCountdown) return;
    lastCountdown=secs;
    $('patrolWatch').hidden=!secs;
    $('patrolCountdown').textContent=secs ? 'Drive clean for '+secs+'s' : '';
    if (secs) $('mobileCredits').dataset.watch='Drive clean · '+secs+'s';
    else delete $('mobileCredits').dataset.watch;
  }
  const setHours = (h, goal) => { $('hoursCount').textContent = Math.min(h, goal) + '/' + goal + ' hrs'; };
  let lastBadge = '';
  const setCreditsBadge = (t, total) => { const v = t + '/' + total; if (v !== lastBadge) { $('creditBadge').textContent = v; $('mobileCredits').textContent = v + ' game credits'; lastBadge = v; } };
  function confetti() {
    if (mobile || $('app').classList.contains('reduce-motion')) return;
    const box = $('confetti');
    const colors = ['#ffc233', '#2f6fa3', '#1fae64', '#d7263d', '#6b4e9a', '#31c3c3'];
    for (let k = 0; k < 90; k++) {
      const p = document.createElement('i');
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.background = colors[k % colors.length];
      p.style.animationDelay = (Math.random() * 0.6) + 's';
      p.style.animationDuration = (2.2 + Math.random() * 1.6) + 's';
      p.style.setProperty('--drift', ((Math.random() - 0.5) * 200) + 'px');
      p.style.transform = 'rotate(' + Math.random() * 360 + 'deg)';
      box.appendChild(p);
      setTimeout(() => p.remove(), 4600);
    }
  }

  // ---------- dash ----------
  let lastSpeed = -1, lastLimit = -1;
  function setSpeed(mph, limit, reversing, over) {
    const v = Math.round(mph);
    if (v !== lastSpeed) { $('speedNum').textContent = v; lastSpeed = v; }
    if (limit !== lastLimit) { $('limitNum').textContent = limit; lastLimit = limit; }
    const gear = reversing ? 'R' : 'D';
    if ($('gear').textContent !== gear) $('gear').textContent = gear;
    $('dash').classList.toggle('over', over);
  }
  function setBlinker(dir, on) {
    $('blinkL').classList.toggle('on', dir > 0 && on);
    $('blinkR').classList.toggle('on', dir < 0 && on);
  }
  const setStreet = (t) => { $('street').textContent = t; };
  let objKey = '';
  function setObjective(html, gold) {
    const k = html + gold;
    if (k === objKey) return;
    objKey = k;
    $('objective').innerHTML = html;
    $('objective').classList.toggle('gold', !!gold);
    // Announce changes of direction without reading a new distance every frame.
    const direction = $('objective').querySelector('.txt')?.textContent || '';
    if ($('routeCue').textContent !== direction) $('routeCue').textContent = direction;
  }

  // ---------- "stop ahead" alert ----------
  let alertKey = '';
  function setAlert(kind, text) {
    const k = kind ? kind + text : '';
    if (k === alertKey) return;
    alertKey = k;
    const el = $('alert');
    const cue = kind ? text.replace(/ · [0-9]+ m$/, '') : '';
    if ($('stopCue').textContent !== cue) $('stopCue').textContent = cue;
    if (!kind) { el.className = ''; el.replaceChildren(); return; }
    const icon = kind === 'park' ? '<i class="parking" aria-hidden="true">P</i>' : kind === 'stop' ? '<i class="oct">STOP</i>' : kind === 'red' ? '<i class="lamp red"></i>' : kind === 'yellow' ? '<i class="lamp yellow"></i>' : '<i class="lamp green"></i>';
    el.className = 'show ' + kind;
    el.innerHTML = icon + '<span>' + esc(text) + '</span>';
  }

  // ---------- instructor ----------
  let sayTimer = null, sayPriority = 0, sayUntil = 0;
  function say(text, tone = 'info', secs = 4.5) {
    if (mobile) return;
    const pri = tone === 'warn' ? 3 : tone === 'good' ? 2 : 1;
    const now = performance.now();
    if (now < sayUntil && pri < sayPriority) return;
    sayPriority = pri; sayUntil = now + secs * 1000;
    const el = $('instructor');
    el.className = 'show ' + tone;
    $('instructorText').textContent = text;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { el.classList.remove('show'); sayPriority = 0; }, secs * 1000);
  }
  // Phones show one short line at a time under the top bar, and hold it back while a card is open.
  const toastQueue = [];
  let toastBusy = false;
  function nextMobileToast() {
    if (!$('cardLayer').hidden) { setTimeout(nextMobileToast, 300); return; }
    const t = toastQueue.shift();
    toastBusy = !!t;
    if (!t) return;
    $('toasts').replaceChildren(t);
    setTimeout(() => { t.remove(); nextMobileToast(); }, toastQueue.length ? 1900 : 3000);
  }
  function toast(text, color, bad) {
    const t = document.createElement('div');
    if (!mobile) while ($('toasts').childElementCount >= 2) $('toasts').firstElementChild.remove();
    t.className = 'toast' + (bad ? ' bad' : '');
    if (color) t.style.setProperty('--c', color);
    t.textContent = text;
    if (mobile) {
      if (toastQueue.length >= 3) toastQueue.shift();
      toastQueue.push(t);
      // Start on the next tick: a stop can open its card in the same step that praises it.
      if (!toastBusy) { toastBusy = true; setTimeout(nextMobileToast, 0); }
      return;
    }
    $('toasts').appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  function resetMessages() {
    clearTimeout(sayTimer);
    sayUntil = sayPriority = 0;
    $('instructor').className = '';
    $('instructorText').textContent = '';
    $('toasts').replaceChildren();
    toastQueue.length = 0;
    setAlert(null);
    setObjective('', false);
  }

  // ---------- cards ----------
  const ICONS = {
    patrol: `<svg aria-hidden="true" width="44" height="44" viewBox="0 0 48 48">
      <path stroke="#ff7080" stroke-width="2.6" stroke-linecap="round" d="M6 9l5 3m2-10 3 5"/>
      <path stroke="#79cdff" stroke-width="2.6" stroke-linecap="round" d="M42 9l-5 3M35 2l-3 5"/>
      <rect x="14" y="10" width="20" height="7" rx="2" fill="white"/>
      <path fill="#ea2446" d="M15 11h8v5h-8z"/><path fill="#1389ea" d="M25 11h8v5h-8z"/>
      <path fill="white" d="M8 26l4-9q1-2 4-2h16q3 0 4 2l4 9 4 4v12q0 2-2 2h-4q-2 0-2-2v-2H12v2q0 2-2 2H6q-2 0-2-2V30z"/>
      <path fill="#173659" d="M12 26l4-8h16l4 8zM16 32h16l-2 5H18z"/>
      <g fill="#ffbd30" stroke="#bb6800"><circle cx="10.5" cy="33" r="3"/><circle cx="37.5" cy="33" r="3"/></g>
    </svg>`,
    // The road light stays red until the driver closes the question and traffic clears.
    light: '<div class="signal" aria-hidden="true"><i></i><i></i><i></i></div>',
    stop: '<svg viewBox="0 0 40 40" width="40" height="40"><polygon points="13,2 27,2 38,13 38,27 27,38 13,38 2,27 2,13" fill="#fff"/><polygon points="14,4.5 26,4.5 35.5,14 35.5,26 26,35.5 14,35.5 4.5,26 4.5,14" fill="#c8102e"/><text x="20" y="24" font-size="10" font-weight="900" text-anchor="middle" fill="#fff" font-family="Arial">STOP</text></svg>',
    look: '<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="13" cy="24" r="8" fill="#fff"/><circle cx="27" cy="24" r="8" fill="#fff"/><rect x="13" y="14" width="14" height="9" fill="#fff"/><circle cx="13" cy="24" r="4" fill="#31777A"/><circle cx="27" cy="24" r="4" fill="#31777A"/></svg>'
  };
  let cardKeyHandler = null;
  let cardOpenedAt = 0;
  function openCard(html, color, light) {
    stopSpeaking();
    const card = $('card');
    card.className = 'card';
    card.style.setProperty('--c', color);
    card.style.setProperty('--cl', light || '#f5f7fb');
    card.innerHTML = html;
    $('cardLayer').hidden = false;
    $('hud').inert = true;
    cardOpenedAt = performance.now();
    card.scrollTop = 0;
  }
  function closeCard() {
    $('cardLayer').hidden = true;
    $('hud').inert = false;
    cardKeyHandler = null;
    stopSpeaking();
    $('scene').focus({ preventScroll: true });
  }
  // A card can appear under a thumb that was about to press the road. Ignore that first stray tap.
  if (mobile) $('cardLayer').addEventListener('click', (e) => {
    if (e.isTrusted && performance.now() - cardOpenedAt < 450) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  // ---------- on-demand narration ----------
  const reader = RT.createReader(onVoice);
  const stopSpeaking = reader.stop;
  function addReadAloud(getLines, chips = document.querySelector('#card .chips')) {
    const b = document.createElement('button');
    b.className = 'read-btn'; b.type = 'button';
    const state = (playing) => {
      b.setAttribute('aria-label', playing ? 'Stop reading' : 'Read this card aloud');
      b.setAttribute('aria-pressed', String(playing));
      b.innerHTML = icon(playing ? 'Square' : 'Volume2') + '<span>' + (playing ? 'Stop' : 'Read aloud') + '</span>';
    };
    state(false);
    b.onclick = () => b.getAttribute('aria-pressed')==='true' ? reader.stop() : reader.read(getLines(), state);
    chips.prepend(b);
  }
  // Give the listener the finished cut after seeing the evidence and the
  // correction. The spot and Read aloud share one interruptible player.
  function airCheck(q, button) {
    const slot=$('verdictSlot'), verdict=slot.querySelector('.verdict');
    const transcript=document.createElement('div');
    transcript.className='fm-transcript';
    transcript.innerHTML=`<b><i aria-hidden="true"></i> Final cut · AI voice</b><p>${esc(q.onAir)}</p>`;
    slot.append(transcript);
    button.removeAttribute('aria-expanded');
    button.removeAttribute('aria-keyshortcuts');
    button.id='playFM';
    button.setAttribute('aria-controls','verdictSlot');
    button.hidden=false;
    const state=playing=>{
      button.setAttribute('aria-pressed',String(playing));
      button.title=playing?'Stop the broadcast':'Play the corrected radio spot';
      button.innerHTML=icon(playing?'Square':'Play')+(playing?'Stop FM':'Play FM');
      transcript.hidden=!playing;
      verdict.hidden=playing;
    };
    state(false);
    button.onclick=()=>{
      if(!transcript.hidden) {stopSpeaking();return;}
      reader.read([q.onAir],state);
      transcript.scrollIntoView({block:'nearest'});
    };
  }
  function band(icon, kicker, title, chips = []) {
    return `<div class="card-band"><div class="trigger">${ICONS[icon]}</div>
      <div class="band-text"><div class="kicker">${esc(kicker)}</div><h2 id="cardTitle">${esc(title)}</h2></div>
      <div class="chips">${chips.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div></div>`;
  }

  function showTrafficStop({ pulledOver, cost, onClose }) {
    const { title, lead, detail } = RT.narration.trafficStop(pulledOver);
    const header = band(pulledOver ? 'patrol' : 'light', '', title);
    const html = header + `
      <div class="card-body traffic-stop">
        <p>${esc(lead)}</p>
        <p>${esc(detail)}</p>
        <div class="card-foot">
          ${cost ? `<span class="return-hint">−${cost} driving ${cost === 1 ? 'point' : 'points'}</span>` : ''}
          <button class="btn primary" id="cardContinue">${pulledOver ? 'Back to the start' : 'Got it'}</button>
        </div>
      </div>`;
    openCard(html, pulledOver ? '#183b68' : '#a51e33');
    $('card').classList.add('traffic-card');
    addReadAloud(() => RT.narration.violation(pulledOver));
    const cont = $('cardContinue');
    cont.onclick = () => { closeCard(); onClose(); };
    cont.focus({ preventScroll: true });
    cardKeyHandler = (e) => {
      if (['Enter','NumpadEnter','Space'].includes(e.code)) { e.preventDefault(); cont.click(); }
    };
  }

  // The thing a question is about (a prompt, a record, a post, a photo). "A • B • C" content becomes a short list.
  const EX_ICON = { prompt: 'MessageSquareText', record: 'FileText', headline: 'Newspaper', photo: 'Image',
    schedule:'Clock3', broadcast:'Volume2' };
  function exhibitHtml(ex) {
    if (!ex) return '';
    const kind = EX_ICON[ex.kind] ? ex.kind : 'record';
    const label = ex.label || 'Example';
    const parts = String(ex.content).split(/\s+•\s+/);
    const content = parts.length > 1
      ? `<ul class="ex-items">${parts.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`
      : `<div class="ex-content">${esc(ex.content)}</div>`;
    const typed = kind === 'prompt' && parts.length === 1 && /prompt/i.test(label) ? ' typed' : '';
    return `<div class="exhibit ${kind}${typed}"><div class="ex-label"><span aria-hidden="true">${icon(EX_ICON[kind])}</span>${esc(label)}</div>${content}</div>`;
  }

  /**
   * opts: { q, order (array of original option indexes), credited, secondLook,
   *         onAnswer(correct) -> { title }, onClose() }
   */
  function showQuestion(opts) {
    const { q } = opts;
    const cat = catById[q.category];
    const hint = window.ROAD_TEST_HINTS[cat.id];
    const heading = band('light', q.dispatch ? 'Pathway FM' : 'Red light · AI question', cat.label);
    const html = heading + `
      <div class="card-body question-body">
        <div class="question-context">
        ${opts.secondLook ? '<div class="second-look">Second look · Try this decision again</div>' : ''}
        ${exhibitHtml(q.exhibit)}
        <p class="question">${esc(q.question)}</p>
        <div id="hintText" role="status" aria-live="polite" hidden>${esc(hint)}</div>
        </div>
        <div class="answer-panel">
        <div class="opts" role="group" aria-label="Answer choices">
          ${opts.order.map((oi, k) => `<button class="opt" style="--i:${k}" data-k="${k}" data-oi="${oi}"><span class="key">${k + 1}</span><span>${esc(q.options[oi])}</span></button>`).join('')}
        </div>
        <div id="verdictSlot" role="status" aria-live="polite" aria-atomic="true"></div>
        </div>
      </div>`;
    openCard(html, cat.color, cat.light);
    let answered = false, spoken;
    const card=$('card'), title=$('cardTitle'), chips=card.querySelector('.chips');
    card.classList.add('ai-choice');
    if (q.dispatch) {
      card.classList.add('broadcast-card');
      card.querySelector('.kicker').insertAdjacentHTML('afterbegin',
        '<svg width="29" height="14" viewBox="0 0 29 14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M2 6v2m5-5v8m5-9v10m5-7v4m5-6v8m5-5v2"/></svg>');
    }
    function showProgress(earned) {
      if(!opts.credited || !opts.goal) return;
      title.querySelector('.credit-dots')?.remove();
      title.insertAdjacentHTML('beforeend',`<span class="credit-dots" role="img" aria-label="${earned} of ${opts.goal} game credits">${Array.from({length:opts.goal},(_,k)=>k<earned?'<i class="on"></i>':'<i></i>').join('')}</span>`);
    }
    showProgress(opts.earned);
    chips.insertAdjacentHTML('afterbegin',`<button class="coach-btn" id="hintBtn" aria-expanded="false" aria-controls="hintText" aria-keyshortcuts="H" title="Hint (H)">${icon('Lightbulb')}Hint</button>`);
    const hintBtn=$('hintBtn'), help=$('hintText');
    hintBtn.onclick=()=>{
      if(answered)return;
      stopSpeaking();
      help.hidden=!help.hidden;
      card.classList.toggle('hint-open',!help.hidden);
      hintBtn.setAttribute('aria-expanded',String(!help.hidden));
      if (!help.hidden && help.getBoundingClientRect().bottom > card.getBoundingClientRect().bottom)
        help.scrollIntoView({block:'nearest'});
    };
    const buttons = [...document.querySelectorAll('#card .opt')];
    const tag = (b, text) => { const t = document.createElement('em'); t.className = 'tag'; t.textContent = text; b.appendChild(t); };
    const choose = (k) => {
      if (answered) return;
      stopSpeaking();
      answered = true;
      hintBtn.hidden=help.hidden=true;
      card.classList.remove('hint-open');
      const oi = Number(buttons[k].dataset.oi);
      const correct = oi === q.answer;
      buttons.forEach((b) => {
        b.disabled = true;
        const boi = Number(b.dataset.oi);
        if (boi === q.answer) { b.classList.add('correct'); tag(b, correct ? 'Correct' : 'Best answer'); }
        else if (b === buttons[k]) { b.classList.add('wrong'); tag(b, 'Your pick'); }
        else { b.classList.add('faded'); b.setAttribute('aria-hidden','true'); }
      });
      const res = opts.onAnswer(correct);
      const best = esc(q.options[q.answer]);
      spoken = RT.narration.answer(q, correct, res);
      if(correct) showProgress(opts.earned+1);
      const alert = res.patrol || res.closeCall;
      const message = res.patrol ? 'Patrol is behind you. Time for a quick practice stop.' :
        res.closeCall ? 'Miss the next one and patrol will pull you over. Hint is free.' :
        'Review in Pause under Second look.';
      if (mobile) {
        const title = correct ? (opts.credited ? res.title : 'Correct') : 'Best answer';
        $('verdictSlot').innerHTML = correct
          ? `<div class="verdict good"><div><b>${esc(title)}</b><p>${esc(q.reason)}</p></div></div>`
          : `<div class="verdict bad"><div><b>${esc(title)}</b><p>${best}<br>${esc(q.reason)}</p><small>${esc(message)}</small></div></div>`;
      } else {
        // the stamp lands, the reason explains, and the category's big idea ties it back together
        const seal = correct
          ? (opts.credited ? '<div class="stamp seal"><span>+1</span><small>credit</small></div>' : '<div class="stamp seal"><span>✓</span></div>')
          : '<div class="stamp seal retry"><span>↻</span></div>';
        const rule = !alert && cat.blurb ? `<div class="v-rule">${icon(topic[cat.id])} ${esc(cat.blurb)}</div>` : '';
        $('verdictSlot').innerHTML = `<div class="verdict ${correct ? 'good' : 'bad'}">${seal}<div>
          <b>${esc(res.title)}</b><p>${esc(q.reason)}</p>
          ${correct ? '' : '<div class="v-note">'+esc(message)+'</div>'}${rule}</div></div>`;
      }
      if(res.sticker) {
        const verdict=$('verdictSlot').querySelector('.verdict');
        const decal=RT.topicSticker(cat);
        verdict.classList.add('sticker-earned');
        if (mobile) verdict.prepend(decal);
        else verdict.querySelector('.stamp').replaceWith(decal);
      }
      if(q.onAir) airCheck(q,hintBtn);
      $('card').classList.add('answered');
      $('verdictSlot').insertAdjacentHTML('afterend', `<div class="card-foot"><span class="return-hint">${res.patrol?'Credits kept':'Wait for green.'}</span><button class="btn primary" id="cardContinue">${res.patrol?'Check rear view':'Back to road'}</button></div>`);
      const cont = $('cardContinue');
      cont.focus({ preventScroll: true });
      requestAnimationFrame(() => {
        if (cont.isConnected && cont.getBoundingClientRect().bottom > $('card').getBoundingClientRect().bottom)
          $('card').scrollTop = $('card').scrollHeight;
      });
      cont.onclick = () => { closeCard(); opts.onClose(correct); };
    };
    buttons.forEach((b, k) => { b.onclick = () => choose(k); });
    addReadAloud(() => answered ? spoken : [...(help.hidden?[]:[hint]),...RT.narration.question(q, opts.order)]);
    const prompt = $('card').querySelector('.question');
    prompt.tabIndex = -1;
    prompt.focus({ preventScroll: true });
    cardKeyHandler = (e) => {
      if (performance.now() - cardOpenedAt < 350 || e.repeat) return;
      if (!answered && e.code==='KeyH' && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault();hintBtn.click();return; }
      if (!answered && /^Digit[1-4]$|^Numpad[1-4]$/.test(e.code)) { const k = Number(e.code.slice(-1)) - 1; if (buttons[k]) choose(k); e.preventDefault(); }
      else if (answered && (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space')) { e.preventDefault(); $('cardContinue').click(); }
    };
  }

  // A Road Note title like "1950: Can machines think?" or "Myth: AI is neutral" carries a tag worth showing on its own.
  function noteParts(note) {
    const year = /^(\d{4}s?):\s*(.+)$/.exec(note.title);
    if (year) return { tag: year[1], title: year[2], body: note.body };
    const myth = note.kind === 'myth' && /^Myth:\s*(.+)$/i.exec(note.title);
    const fact = myth && /^Fact:\s*([\s\S]+)$/i.exec(note.body);
    if (myth && fact) return { tag: 'Myth', title: myth[1], body: fact[1], myth: true };
    return { tag: '', title: note.title, body: note.body };
  }
  // First sentence leads; the rest follows in a lighter voice.
  function leadHtml(body) {
    const m = /^(.+?[.!?])\s+(?=[A-Z'"“‘])/.exec(body);
    return m ? `<span class="lead">${esc(m[1])}</span> ${esc(body.slice(m[0].length))}` : `<span class="lead">${esc(body)}</span>`;
  }

  function showNote(opts) {
    const { note, index, total, review } = opts;
    const k = noteKinds[note.kind] || noteKinds['how-ai-works'];
    const n = noteParts(note);
    const heading = band('stop', 'Stop sign · Road Note', k.label);
    const html = heading + `
      <div class="card-body note-page${n.myth ? ' myth' : ''}">
        <div class="note-head">
          <div class="note-glyph" aria-hidden="true">${icon(topic[note.kind])}</div>
          <div>${n.tag ? `<div class="note-tag">${esc(n.tag)}</div>` : ''}<h3 class="note-title">${esc(n.title)}</h3></div>
        </div>
        ${n.myth
          ? `<div class="note-fact"><div class="note-tag fact">Fact</div><p class="note-body">${leadHtml(n.body)}</p></div>`
          : `<p class="note-body">${leadHtml(n.body)}</p>`}
        ${note.source ? `<div class="note-source">Source: ${esc(note.source)}</div>` : ''}
        <div class="note-progress" role="img" aria-label="${index} of ${total} Road Notes collected">
          <span>${review ? 'Logbook' : 'Saved to your logbook'}</span><span class="np-bar"><i style="width:${Math.round(100 * index / Math.max(1, total))}%"></i></span><span class="np-count">${index} / ${total}</span>
        </div>
        <div class="card-foot"><button class="btn primary" id="cardContinue">Drive on</button></div>
      </div>`;
    openCard(html, k.color, k.light);
    $('card').classList.add('go');
    addReadAloud(() => RT.narration.note(note));
    const cont = $('cardContinue');
    cont.focus({ preventScroll: true });
    cont.onclick = () => { closeCard(); opts.onClose(); };
    cardKeyHandler = (e) => {
      if (performance.now() - cardOpenedAt < 500 || e.repeat) return;
      if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') { e.preventDefault(); cont.click(); }
    };
  }

  const VIEW = '<svg class="reflect-view" viewBox="0 0 760 92" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="rvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8e6"/><stop offset="1" stop-color="#fde9c4"/></linearGradient></defs><rect width="760" height="92" fill="url(#rvSky)"/><circle cx="610" cy="30" r="26" fill="#ffe7a8" opacity=".6"/><circle cx="610" cy="30" r="16" fill="#ffd166"/><path d="M0 70 Q120 34 250 62 T470 50 T760 60 V92 H0Z" fill="#7fb7a4"/><path d="M0 80 Q170 54 330 76 T620 68 T760 76 V92 H0Z" fill="#4f9a8c"/><path d="M0 92 V86 Q200 74 400 86 T760 84 V92Z" fill="#5aa0dc"/></svg>';
  function showReflection(opts) {
    const r = opts.r;
    const html = band('look', 'Scenic overlook · Think it over', 'AI & Society', ['No right answer']) + VIEW + `
      <div class="card-body">
        <p class="reflect-prompt">${esc(r.prompt)}</p>
        <div class="reflect-nudge"><small>Try this</small>${esc(r.nudge)}</div>
        <p class="muted" style="font-weight:700;margin:12px 0 0">Take a breath and enjoy the view. Talk it over with a partner, or just think it through. There is no wrong answer here.</p>
        <div class="card-foot"><span class="hint">Enter to head back</span><button class="btn primary" id="cardContinue">Back to the road</button></div>
      </div>`;
    openCard(html, '#31777A', '#DDEFF0');
    $('card').classList.add('go');
    addReadAloud(() => RT.narration.reflection(r));
    const cont = $('cardContinue');
    cont.focus({ preventScroll: true });
    cont.onclick = () => { closeCard(); opts.onClose(); };
    cardKeyHandler = (e) => {
      if (performance.now() - cardOpenedAt < 500 || e.repeat) return;
      if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') { e.preventDefault(); cont.click(); }
    };
  }
  const handleCardKey = e => {
    const action = ['Space','Enter','NumpadEnter'].includes(e.code);
    if (action && (e.repeat || performance.now() - cardOpenedAt < 350)) { e.preventDefault(); return; }
    if (action && e.target?.closest('.read-btn, .opt, .coach-btn')) return;
    if (cardKeyHandler) cardKeyHandler(e);
  };

  // ---------- maps ----------
  const W0 = -300, W1 = 520, Z0 = -300, Z1 = 300; // world window covered by the static map
  const PXM = 1.6; // pixels per metre on the static layer
  const staticMap = document.createElement('canvas');
  staticMap.width = Math.round((W1 - W0) * PXM); staticMap.height = Math.round((Z1 - Z0) * PXM);
  const toPx = (x, z) => [(x - W0) * PXM, (z - Z0) * PXM];
  (function drawStatic() {
    const g = staticMap.getContext('2d');
    g.fillStyle = '#8fbf73'; g.fillRect(0, 0, staticMap.width, staticMap.height);
    // lake
    g.fillStyle = '#e6d3a3'; g.beginPath(); g.ellipse(...toPx(map.colX(map.N - 1) + map.colW(map.N - 1) / 2 + 260, 20), 230 * PXM, 270 * PXM, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5aa0dc'; g.beginPath(); g.ellipse(...toPx(map.colX(map.N - 1) + map.colW(map.N - 1) / 2 + 260, 20), 220 * PXM, 260 * PXM, 0, 0, Math.PI * 2); g.fill();
    const blockCol = { downtown: '#d6d0c4', shops: '#e5c9a8', homes: '#b5d69a', school: '#d9b3a3', plaza: '#efe4cf', park: '#79b766', office: '#c9d9ec' };
    for (const b of map.blocks) {
      g.fillStyle = blockCol[b.type] || '#ccc';
      const [x0, z0] = toPx(b.x0, b.z0), [x1, z1] = toPx(b.x1, b.z1);
      g.fillRect(x0, z0, x1 - x0, z1 - z0);
      if (b.type === 'park') { g.fillStyle = '#5aa0dc'; const c = toPx((b.x0 + b.x1) / 2 + 10, (b.z0 + b.z1) / 2); g.beginPath(); g.ellipse(c[0], c[1], 34 * PXM, 19 * PXM, 0, 0, Math.PI * 2); g.fill(); }
    }
    g.fillStyle = '#5b6068';
    for (const r of map.drive) { const [x0, z0] = toPx(r.x0, r.z0), [x1, z1] = toPx(r.x1, r.z1); g.fillRect(x0, z0, x1 - x0, z1 - z0); }
    g.strokeStyle = 'rgba(255,214,90,.75)'; g.lineWidth = 1.2; g.setLineDash([5, 5]);
    for (const s of map.segments) {
      const a = map.nodes[s.a], b = map.nodes[s.b];
      g.beginPath(); g.moveTo(...toPx(a.x, a.z)); g.lineTo(...toPx(b.x, b.z)); g.stroke();
    }
    g.setLineDash([]);
    // landmarks
    const [ox, oz] = toPx(map.finishSpot.x, map.finishSpot.z);
    g.fillStyle = '#ffc233'; g.strokeStyle = '#8a5d00'; g.lineWidth = 2;
    g.beginPath(); g.arc(ox, oz, 9, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#5a3d00'; g.font = 'bold 11px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', ox, oz + 1);
    const [lx, lz] = toPx(map.overlookSpot.x, map.overlookSpot.z);
    g.fillStyle = '#37c3c3'; g.beginPath(); g.arc(lx, lz, 7, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#fff'; g.stroke();
  })();

  // Paint the intersection controls above the cyan route and below the
  // player. Drawing them into the base map hid stops on the selected route.
  const controls = map.nodes.filter(n => n.kind === 'signal' || n.kind === 'stop');
  function drawControls(g, tx, big) {
    function stop(x, z, radius) {
      g.fillStyle = '#c8102e'; g.strokeStyle = '#fff'; g.lineWidth = big ? 2 : 1.35;
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = Math.PI / 8 + i * Math.PI / 4;
        g.lineTo(x + Math.cos(a) * radius, z + Math.sin(a) * radius);
      }
      g.closePath(); g.fill(); g.stroke();
    }
    const closure=map.closedSegment;
    if (closure) {
      const a=map.nodes[closure.a],b=map.nodes[closure.b];
      const [x,z]=tx((a.x+b.x)/2,(a.z+b.z)/2);
      g.save();g.translate(x,z);if (closure.axis==='z') g.rotate(Math.PI/2);
      const half=big?35:21;
      g.strokeStyle='#632916';g.lineWidth=big?14:10;g.beginPath();g.moveTo(-half,0);g.lineTo(half,0);g.stroke();
      g.strokeStyle='#ff871d';g.lineWidth=big?10:6;g.stroke();
      g.strokeStyle='#fff';g.lineWidth=big?4:2.5;g.beginPath();
      for(let i=-half+4;i<=half;i+=big?11:7){g.moveTo(i-2,3);g.lineTo(i+2,-3);}
      g.stroke();g.restore();
    }
    for (const n of controls) {
      const [x,z] = tx(n.x, n.z);
      if (!big && x*x + z*z > (g.canvas.width / 2 + 16) ** 2) continue;
      if (n.kind === 'signal') {
        const r = big ? 9 : 6;
        g.fillStyle = '#ffc233'; g.fillRect(x-r, z-r, 2*r, 2*r);
        g.fillStyle = '#1d2733'; g.fillRect(x-r*.58, z-r*.58, r*1.16, r*1.16);
      } else if (n.allWay) {
        stop(x, z, big ? 10 : 7);
      } else {
        for (const k of ['N', 'E', 'S', 'W']) {
          if (n.exits[k] === null || !map.stopsFor(n, U.axisOf(k))) continue;
          const d = U.DIRS[k], offset = big ? 14 : 10;
          stop(x + d.x * offset, z + d.z * offset, big ? 7 : 5);
        }
      }
    }
  }

  function drawPlayerArrow(g, x, z, heading, size) {
    g.save(); g.translate(x, z); g.rotate(-heading + Math.PI);
    g.beginPath(); g.moveTo(0, -size); g.lineTo(size * 0.72, size * 0.8); g.lineTo(0, size * 0.4); g.lineTo(-size * 0.72, size * 0.8); g.closePath();
    g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#13294b'; g.stroke();
    g.restore();
  }
  function drawRoute(g, pts, tx) {
    if (!pts || pts.length < 2) return;
    const big = g.canvas.id === 'bigmap';
    g.strokeStyle = '#0b2b4c'; g.lineWidth = big ? 15 : 9; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); pts.forEach((p, k) => { const [x, z] = tx(p.x, p.z); if (k) g.lineTo(x, z); else g.moveTo(x, z); }); g.stroke();
    g.strokeStyle = '#35deff'; g.lineWidth = big ? 9 : 5; g.stroke();
  }

  const mini = $('minimap'), mg = mini.getContext('2d');
  function drawMinimap(player, heading, route) {
    const W = mini.width, H = mini.height;
    const viewM = 170; // metres shown across
    const scale = W / viewM;
    mg.clearRect(0, 0, W, H);
    mg.save();
    mg.beginPath(); mg.arc(W / 2, H / 2, W / 2 - 1, 0, Math.PI * 2); mg.clip();
    mg.fillStyle = '#8fbf73'; mg.fillRect(0, 0, W, H);
    // the map turns so "up" is always the way the car is facing
    mg.translate(W / 2, H / 2);
    mg.rotate(heading + Math.PI);
    const span = viewM * 1.45;
    mg.drawImage(staticMap, (player.x - span / 2 - W0) * PXM, (player.z - span / 2 - Z0) * PXM, span * PXM, span * PXM, -span * scale / 2, -span * scale / 2, span * scale, span * scale);
    const tx = (x,z) => [(x - player.x) * scale, (z - player.z) * scale];
    drawRoute(mg, route, tx);
    drawControls(mg, tx, false);
    mg.restore();
    drawPlayerArrow(mg, W / 2, H / 2, Math.PI, 10);
    // north marker on the rim
    const th = heading + Math.PI, nx = W / 2 + Math.sin(th) * (W / 2 - 13), ny = H / 2 - Math.cos(th) * (H / 2 - 13);
    mg.fillStyle = '#13294b'; mg.beginPath(); mg.arc(nx, ny, 9, 0, Math.PI * 2); mg.fill();
    mg.fillStyle = '#fff'; mg.font = 'bold 11px Arial'; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillText('N', nx, ny + 1);
    mg.strokeStyle = 'rgba(19,41,75,.35)'; mg.lineWidth = 2; mg.beginPath(); mg.arc(W / 2, H / 2, W / 2 - 1, 0, Math.PI * 2); mg.stroke();
  }
  function drawBigMap(player, heading, route, lessons, p, title) {
    const dest = lessons.dest;
    const target = dest ? dest.name.replace(/^the /, '') : 'Permit Office';
    const extra = p.hours >= 5 && !p.complete || p.freeDrive;
    $('mapGoal').textContent = extra && !p.freeDrive ? title + ' · ' + target : title;
    $('mapItinerary').innerHTML = lessons.LESSONS.map(({ dest: id }, i) => {
      const done = i < p.hours, current = !extra && !done && lessons.DESTS[id] === dest;
      const label = lessons.DESTS[id].name.replace(/^the /,'');
      return `<div class="${current ? 'current' : done ? 'visited' : ''}"${current ? ' aria-current="step"' : ''}>
        <span>${done ? icon('CircleCheck') : i + 1}</span>${esc(label)}</div>`;
    }).join('');
    $('bigmap').setAttribute('aria-label', 'Town map. Follow the blue route to ' + target + '. ' + $('objective').innerText);

    const c = $('bigmap'), g = c.getContext('2d');
    const W = c.width, H = c.height;
    const x0 = -262, x1 = 282, z0 = -272, z1 = 272;
    const scale = W / (x1 - x0);
    g.clearRect(0, 0, W, H);
    g.drawImage(staticMap, (x0 - W0) * PXM, (z0 - Z0) * PXM, (x1 - x0) * PXM, (z1 - z0) * PXM, 0, 0, W, H);
    const tx = (x, z) => [(x - x0) * scale, (z - z0) * scale];
    drawRoute(g, route, tx);
    drawControls(g, tx, true);
    // street labels
    g.font = 'bold 19px Arial'; g.fillStyle = 'rgba(19,41,75,.9)'; g.textAlign = 'center'; g.textBaseline = 'middle';
    // Keep labels away from the car, destination and the highlighted route.
    const streets = new Map();
    for (const s of map.segments) {
      const key = s.name + s.axis;
      if (!streets.has(key)) streets.set(key, []);
      streets.get(key).push(s);
    }
    const zone=map.closedSegment;
    const closed=zone && {x:(map.nodes[zone.a].x+map.nodes[zone.b].x)/2,z:(map.nodes[zone.a].z+map.nodes[zone.b].z)/2};
    const markers = [dest, player, closed].filter(Boolean).map(p => tx(p.x,p.z));
    for (const segments of streets.values()) {
      const {name,axis} = segments[0], horizontal = axis === 'x';
      const w = g.measureText(name).width + 10;
      const candidates = segments.map(s => {
        const a = map.nodes[s.a], b = map.nodes[s.b];
        const [x,z] = tx((a.x+b.x)/2, (a.z+b.z)/2);
        const blocked = markers.some(([mx,mz]) =>
          Math.abs(x-mx) < (horizontal ? w/2 : 12)+28 && Math.abs(z-mz) < (horizontal ? 12 : w/2)+28);
        const onRoute = route?.some((p,i) => {
          if (!i) return false;
          const prev = route[i-1], cx = (a.x+b.x)/2, cz = (a.z+b.z)/2;
          return cx >= Math.min(prev.x,p.x)-6 && cx <= Math.max(prev.x,p.x)+6 &&
                 cz >= Math.min(prev.z,p.z)-6 && cz <= Math.max(prev.z,p.z)+6;
        });
        return {x,z,rank:(blocked ? 2*W : onRoute ? W : 0) + Math.abs(horizontal ? x-W/2 : z-H*.3)};
      });
      const {x,z} = candidates.sort((a,b) => a.rank-b.rank)[0];
      g.save(); g.translate(x,z); if (!horizontal) g.rotate(-Math.PI/2);
      g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(-w/2,-12,w,24);
      g.fillStyle = '#13294b'; g.fillText(name,0,1); g.restore();
    }
    const [ox, oz] = tx(map.finishSpot.x, map.finishSpot.z);
    g.fillStyle = '#13294b'; g.font = 'bold 18px Arial'; g.fillText('Permit Office', ox, oz + 42);
    const [lx, lz] = tx(map.overlookSpot.x, map.overlookSpot.z);
    g.fillText('Overlook', lx - 16, lz + 38);
    if (dest) {
      const [x,z] = tx(dest.x, dest.z);
      g.fillStyle = dest === lessons.DESTS.office ? '#ffc233' : '#35deff';
      g.lineWidth = 5; g.strokeStyle = '#0b2948';
      g.beginPath(); g.arc(x,z,19,0,Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#0b2948'; g.font = '900 24px Arial';
      g.fillText(extra ? '•' : String(p.hours + 1), x,z+1);
    }
    const [px, pz] = tx(player.x, player.z);
    drawPlayerArrow(g, px, pz, heading, 18);
  }

  // ---------- screens ----------
  const layers = [...document.querySelectorAll('.screen.dim')];
  function activePanel() {
    if (!$('restartScreen').hidden) return $('restartScreen');
    if (!$('patrolLayer').hidden) return $('patrolLayer');
    if (!$('cardLayer').hidden) return $('cardLayer');
    return layers.filter(el => !el.hidden).at(-1);
  }
  function show(id, on = true) {
    const el = $(id);
    el.hidden = !on;
    const top = activePanel();
    for (const layer of layers) layer.inert = !!top && layer !== top;
    $('hud').inert = $('titleScreen').inert = !!top;
    if (on && el.querySelector('.sheet')) {
      el.querySelector('.sheet').scrollTop = 0;
      const h = el.querySelector('h2');
      if (h) {
        h.id ||= id + 'Heading';
        h.tabIndex = -1;
        el.setAttribute('role','dialog');
        el.setAttribute('aria-modal','true');
        el.setAttribute('aria-labelledby',h.id);
        (id === 'restartScreen' ? $('cancelRestart') : id === 'pauseScreen' ? $('resumeDriveBtn') : h).focus({preventScroll:true});
      }
    } else if (!top && !$('hud').hidden) $('scene').focus({preventScroll:true});
  }
  document.addEventListener('keydown', e => {
    const layer = activePanel();
    if (!layer || e.key !== 'Tab') return;
    const items = [...layer.querySelectorAll('button:not(:disabled),select,input,summary')].filter(el => el.getClientRects().length);
    const i = items.indexOf(document.activeElement);
    if (items.length && (i < 0 || (e.shiftKey ? i === 0 : i === items.length-1))) {
      e.preventDefault();
      items[e.shiftKey ? items.length-1 : 0].focus();
    }
  });
  function renderReview(misses, questions) {
    $('reviewList').innerHTML = misses.map(m => {
      const q = questions.find(q => q.id === m.id);
      if (!q) return '';
      const cat = catById[q.category];
      return `<article style="--c:${cat.color};--cl:${cat.light}">
        <b>${icon(topic[q.category])}${esc(cat.label)}</b>
        ${exhibitHtml(q.exhibit)}<p>${esc(q.question)}</p>
        <details><summary>Check your thinking</summary><strong>${esc(q.options[q.answer])}</strong>
        <p>${esc(q.reason)}</p></details></article>`;
    }).join('');
  }

  // The logbook: progress up top, topic chips that filter, then the notes dressed like their cards.
  function renderNotes(allNotes, seen, kind = '') {
    const kindOf = (n) => (noteKinds[n.kind] ? n.kind : 'how-ai-works');
    const got = seen.map((id) => allNotes.find((n) => n.id === id)).filter(Boolean);
    const count = (list, id) => list.filter((n) => !id || kindOf(n) === id).length;
    $('notesSummary').textContent = got.length >= allNotes.length
      ? 'Every Road Note is in your logbook.'
      : 'Make a full stop at a stop sign to collect a new Road Note.';
    const chip = (id, label, style) => `<button type="button" class="nf${id === kind ? ' on' : ''}" data-kind="${id}" aria-pressed="${id === kind}"${style}>${label}<em>${count(got, id)}/${count(allNotes, id)}</em></button>`;
    const head = `<div class="notes-progress">
        <div class="notes-count"><b>${got.length}</b><span>of ${allNotes.length} collected</span></div>
        <span class="np-bar"><i style="width:${Math.round(100 * got.length / Math.max(1, allNotes.length))}%"></i></span>
        <div class="notes-filters" role="group" aria-label="Show notes by topic">
          ${chip('', 'All', '')}${Object.keys(noteKinds).map((id) => chip(id, `<span aria-hidden="true">${icon(topic[id])}</span> ${esc(noteKinds[id].label)}`, ` style="--c:${noteKinds[id].color};--cl:${noteKinds[id].light}"`)).join('')}
        </div>
      </div>`;
    const tiles = got.filter((n) => !kind || kindOf(n) === kind).map((note) => {
      const k = noteKinds[kindOf(note)], n = noteParts(note);
      return `<article class="note-tile${n.myth ? ' myth' : ''}" style="--c:${k.color};--cl:${k.light}">
        <div class="nt-head"><span class="nt-glyph" aria-hidden="true">${icon(topic[note.kind])}</span><div><div class="k">${esc(k.label)}${n.tag && !n.myth ? ` · ${esc(n.tag)}` : ''}</div><b>${esc(n.title)}</b></div></div>
        <p>${n.myth ? '<span class="note-tag fact">Fact</span> ' : ''}${leadHtml(n.body)}</p>
        ${note.source ? `<div class="note-source">Source: ${esc(note.source)}</div>` : ''}</article>`;
    }).join('');
    // show which topics still have notes waiting, a few at a time
    const waiting = Object.keys(noteKinds).filter((id) => !kind || id === kind)
      .flatMap((id) => Array.from({ length: count(allNotes, id) - count(got, id) }, () => id));
    const more = waiting.length ? `<div class="notes-more">${waiting.length} ${waiting.length === 1 ? 'note' : 'notes'} left to collect${kind ? ' in this topic' : ''}</div>` : '';
    const list = $('notesList');
    list.innerHTML = head + tiles + more;
    list.querySelectorAll('.nf').forEach((b) => {
      b.onclick = () => { renderNotes(allNotes, seen, b.dataset.kind); const again = list.querySelector('.nf.on'); if (again) again.focus({ preventScroll: true }); };
    });
  }

  function rating(score) { const n = score >= 92 ? 5 : score >= 78 ? 4 : score >= 62 ? 3 : score >= 40 ? 2 : 1; return '★'.repeat(n) + '☆'.repeat(5 - n); }

  function renderLog(d) {
    const st = d.stats;
    const pct = st.questions ? Math.round((d.firstTry / Math.max(1, d.firstTryAsked)) * 100) : 0;
    const date = d.final && !d.signedAt ? 'Saved drive' : new Date(d.signedAt || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    const credits = `<table class="log-topics"><thead><tr><th scope="col">AI topic</th>
      ${d.byTopic ? '<th scope="col">First try</th>' : ''}<th scope="col">Credits</th></tr></thead>
      <tbody>${cats.map(c => {
        const t = d.byTopic?.[c.id];
        return `<tr><th scope="row">${icon(topic[c.id])}${esc(c.label)}</th>
          ${t ? '<td>'+(t.asked ? t.correct+' of '+t.asked : 'No tries')+'</td>' : ''}
          <td>${Math.min(d.credits[c.id], d.goal)} / ${d.goal}</td></tr>`;
      }).join('')}</tbody></table>`;
    const practice = {
      prompting: 'How would you improve “Help me study” for a quiz on Friday?',
      privacy: 'You want feedback on a group email. What would you remove before sharing it with AI?',
      verification: 'AI gives you a surprising number without a source. How would you check it?',
      ethics: 'AI suggested your poster layout. How would you explain what you and the tool each did?'
    };
    const revisit = cats.filter(c => {
      const t = d.byTopic?.[c.id];
      return t && t.correct < t.asked;
    }).sort((a,b) => {
      const x = d.byTopic[a.id], y = d.byTopic[b.id];
      return x.correct/x.asked - y.correct/y.asked;
    })[0];
    const discussion = practice[revisit?.id] || 'Which AI decision would you explain to a classmate, and why?';
    const row = (k, v) => `<div class="log-row"><span>${k}</span><b>${v}</b></div>`;
    $('logSheet').innerHTML = `
      <div class="log-head">
        <div><div class="kicker">Practice only · AI Road Test</div><h2>${d.final ? 'Practice drive complete' : 'Practice drive in progress'}</h2>
        <div style="opacity:.85;font-weight:700;margin-top:4px">${esc(d.name || 'Student Driver')} · ${date}</div></div>
      </div>
      <div class="log-body">
        <p class="log-notice">Practice only. Scores, credits and simulated hours never earn an AI Permit or License or give permission to use AI.</p>
        <div class="log-grid">
          <div class="log-box"><h4>AI practice</h4>${credits}
            ${row('Simulated hours', Math.min(d.hours, d.hoursGoal) + ' of ' + d.hoursGoal)}
            ${row('Questions answered', st.questions)}
            ${row('Correct on the first try', d.firstTryAsked ? d.firstTry + ' of ' + d.firstTryAsked + ' (' + pct + '%)' : 'No answers yet')}
          </div>
          <div class="log-box"><h4>Driving record</h4>
            <div class="log-row"><span>Driving rating</span><b class="rating" style="color:#e3a514">${rating(d.score)}</b></div>
            ${row('Safe-driving score', Math.round(d.score) + ' / 100')}
            ${row('Full stops at stop signs', st.fullStops)}
            ${row('Perfect stops at the line', st.perfectStops || 0)}
            ${row('Waited at red lights', st.redStops)}
            ${row('Turn signals used', st.signaled + ' of ' + st.turns + ' turns')}
            ${row('Red lights run', st.redRun)}
            ${row('Rolling stops', st.rolled)}
            ${row('Speeding', st.speeding)}
            ${row('Wrong side of the road', st.wrongSide)}
            ${row('Bumps and collisions', st.crashes + st.curbs)}
          </div>
          <div class="log-box"><h4>Road knowledge</h4>
            ${row('Road Notes collected', d.notesSeen + ' of ' + d.notesTotal)}
            ${row('Overlook reflections', st.reflections)}
          </div>
          <div class="log-box"><h4>Drive</h4>
            ${row('Time behind the wheel', st.time < 60 ? Math.floor(st.time) + ' sec' : Math.round(st.time / 60) + ' min')}
            ${row('Distance', (st.distance / 1609.34).toFixed(1) + ' mi')}
            ${row('Patrol stops', st.patrolStops || 0)}
            ${st.roadsideChecks ? row('Roadside practice (ungraded)', st.roadsideChecks + ' done') : ''}
          </div>
        </div>
        ${d.final ? `<div class="log-next">${icon('Flag')}<div><b>${esc(discussion)}</b>
          <span>Explain your reasoning. Your teacher decides readiness for the AI Permit or AI Production License.</span></div></div>` : ''}
        ${!d.storageOK ? '<p class="error">Saving is unavailable. Print this log before leaving.</p>' : ''}
        <div class="log-actions">
          <button class="btn" id="logPrint">Print log</button>
          ${d.missed ? `<button class="btn" id="logReview">Second look (${d.missed})</button>` : ''}
          ${d.fromPause ? '<button class="btn primary" id="logBack">Back</button>'
            : '<button class="btn" id="logNew">New drive</button><button class="btn primary" id="logFree">Free drive</button>'}
        </div>
      </div>`;
  }

  return {
    resetMessages, renderReview, buildPermit, setAlert, stopSpeaking, setPermit, setName, setNotes, setScore, setHours, setCreditsBadge, confetti, setSpeed, setBlinker, setStreet, setObjective, say, toast,
    setPatrolWatch, addReadAloud, showQuestion, showNote, showReflection, showTrafficStop, closeCard, handleCardKey, drawMinimap, drawBigMap, show, renderNotes, renderLog, $
  };
};
