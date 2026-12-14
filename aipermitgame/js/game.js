/* The conductor: game loop, camera, input, progress, cards and saving. */
RT.startGame = function (savedPrefs, store, cockpitDemo) {
  const U = RT.U, T = THREE;
  const settings = window.ROAD_TEST_SETTINGS;
  const cats = window.ROAD_TEST_CATEGORIES;
  const kinds = window.ROAD_TEST_NOTE_KINDS;
  const STANDARD = settings.includeKnowItCards ? window.ROAD_TEST_QUESTIONS.concat(window.ROAD_TEST_KNOW_IT) : window.ROAD_TEST_QUESTIONS;
  const QUESTIONS = STANDARD.concat(window.ROAD_TEST_DISPATCH);
  const NOTES = window.ROAD_TEST_NOTES;
  const REFLECTIONS = window.ROAD_TEST_REFLECTIONS;
  const GOAL = settings.creditsPerCategory;
  const SAVE_KEY = 'aiRoadTest.permitDrive.v1', PREF_KEY = 'aiRoadTest.permitDrive.prefs';

  // ---------- preferences ----------
  const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  document.getElementById('app').classList.toggle('touch-layout', !!isTouch);
  const prefs = { quality: isTouch ? 'normal' : 'high', camera: 'chase', sound: true, engine: true, music:false, signals: settings.turnSignalReminders, ...savedPrefs };
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (typeof prefs.motion !== 'boolean') prefs.motion = motionQuery.matches;
  if (!['chase','far','hood'].includes(prefs.camera)) prefs.camera = 'chase';
  const savePrefs = () => {
    if (!store) return false;
    try { store.setItem(PREF_KEY, JSON.stringify(prefs)); return true; } catch { return false; }
  };
  const PRESETS = {
    high: { pixelRatio: Math.min(window.devicePixelRatio || 1, 2), shadows: true, shadowSize: 2048, traffic: 16, aa: true, pbr: true, bloom: true, paint: 'clearcoat' },
    normal: { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.25), shadows: true, shadowSize: 1024, traffic: 12, aa: true, pbr: true, bloom: false, paint: 'standard' },
    low: { pixelRatio: 1, shadows: false, shadowSize: 512, traffic: 8, aa: false, pbr: false, bloom: false, paint: 'standard' }
  };
  const quality = PRESETS[prefs.quality] || PRESETS.normal;

  // ---------- setup ----------
  const app = document.getElementById('app');
  const canvas = document.getElementById('scene');
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: quality.aa, powerPreference: 'high-performance' });
  } catch (e) {
    document.body.innerHTML = '<div style="font-family:sans-serif;padding:40px;max-width:560px;margin:auto"><h1>3D graphics are turned off</h1><p>This game needs WebGL. Try Chrome, Edge, Firefox or Safari, and make sure hardware acceleration is on.</p></div>';
    return;
  }
  renderer.setPixelRatio(quality.pixelRatio);
  renderer.shadowMap.enabled = quality.shadows;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;

  RT.Build.setPBR(quality.pbr);
  RT.useModels = !!(RT.ASSETS && quality.pbr); // detailed Blender models on High / Normal
  RT.Build.paintQuality = quality.paint;
  const map = RT.buildMap();
  const world = RT.buildWorld(map, quality);
  const scene = world.scene;
  const photo = RT.ASSETS?.maple?.sky;
  const sky = RT.createSky(scene, world.sun, world.hemi, photo);
  if (quality.pbr) {
    sky.enableEnvironment(renderer, photo ? 0.68 : 0.65);
    renderer.toneMappingExposure = photo ? 1.06 : 0.9;
  }

  // Post-processing on High: soft bloom (sun, traffic lights, glowing windows) and a gentle vignette.
  let composer = null, bloomPass = null;
  function setupComposer() {
    if (!quality.bloom || !T.EffectComposer) return;
    const rt = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 });
    composer = new T.EffectComposer(renderer, rt);
    composer.addPass(new T.RenderPass(scene, camera));
    bloomPass = new T.UnrealBloomPass(new T.Vector2(256, 256), 0.19, 0.38, 1.46);
    composer.addPass(bloomPass);
    const vig = new T.ShaderPass(T.VignetteShader);
    vig.uniforms.offset.value = 0.86; vig.uniforms.darkness.value = 1.0;
    composer.addPass(vig);
    composer.addPass(new T.OutputPass());
  }
  const props = RT.createProps(scene, map, quality);
  const lessons = RT.createLessons(scene, map, world);
  let skyT = 0.57;
  const camera = new T.PerspectiveCamera(60, 1, 0.5, 2200);
  const car = RT.createPlayerCar(scene, map);
  const updateCoachwork=RT.createCoachwork(car,world,sky,quality,renderer);
  const cockpit = RT.createCockpit(scene, camera, quality);
  const parkingCamera = RT.createParkingCamera(scene, camera, canvas);
  const roadwork = RT.createRoadwork(scene, map);
  const signals = RT.createSignals(map);
  const trafficLayer = new T.Group();
  scene.add(trafficLayer);
  const traffic = RT.createTraffic(trafficLayer, map, signals, quality.traffic);
  const audio = RT.createAudio();
  const ui = RT.createUI(map, cats, kinds, isTouch, audio.setSpeaking);
  audio.setEnabled(prefs.sound);
  audio.setEngineOn(prefs.engine);
  traffic.reset(car.state);
  const roadside = RT.createPatrolScene(scene,map,camera,car,props,trafficLayer,app);

  function resize() {
    const w = app.clientWidth, h = app.clientHeight;
    renderer.setSize(w, h, false);
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
    camera.aspect = w / h;
    camera.fov = w < h ? 72 : 60;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  setupComposer();
  resize();

  // ---------- progress ----------
  const progress = RT.createProgress(cats, GOAL, QUESTIONS, NOTES, REFLECTIONS);
  const patrol = RT.createPatrol({scene:roadside,ui,audio,progress,prefs,mobile:isTouch,save,onLeave:leavePatrol,
    invalidate:()=>{dirty=true;}});
  const HOURS = progress.hours;
  let P = progress.fresh(), signedLog = null, storageOK = !!store, unreadableSave = false;
  const totalCredits = () => progress.total(P);
  const isReturning = () => progress.returning(P);
  function loadSave() {
    try {
      const raw = store?.getItem(SAVE_KEY);
      if (!raw) return null;
      const p = progress.restore(JSON.parse(raw));
      unreadableSave = !p;
      return p;
    } catch { unreadableSave = true; return null; }
  }
  function saveStatus(ok) {
    if (storageOK && !ok) ui.toast('Saving unavailable. Keep this tab open.', null, true);
    storageOK = ok;
    const label = ui.$('saveState');
    label.textContent = !ok ? 'Progress cannot be saved. Keep this tab open.' :
      cockpitDemo ? 'Test drive saved in this tab only' :
      P.freeDrive ? 'Your game log stays unchanged.' : 'Saved in this browser';
    label.classList.toggle('error', !ok);
  }
  function checkpoint() {
    const { x, z, heading } = car.state;
    const ap = rules.approach;
    // An unanswered card must be offered again on resume. An earned stop must not pay twice.
    const cleared = ap && (ap.stoppedDone || (ap.answered && !questionOpen) || (ap.kind === 'signal' && ap.crossed)) ? ap.key : rules.resumeStop;
    const id = questionOpen || (!ap?.answered && ap?.retryId);
    const pending = id && ap ? {id, key: ap.key} : rules.resumePending;
    return { x, z, heading, cleared, pending, reflected: rules.reflected };
  }
  function save() {
    if (!store) { saveStatus(false); return false; }
    P.checkpoint = checkpoint();
    try {
      store.setItem(SAVE_KEY, JSON.stringify(signedLog || P));
      saveStatus(true);
      return true;
    } catch { saveStatus(false); return false; }
  }

  // ---------- practice hours ----------
  function currentDest() {
    if (isReturning()) return 'office';
    if (P.hours < HOURS - 1 && !P.finished) return lessons.LESSONS[P.hours].dest;
    return lessons.EXTRA[P.extraStops % lessons.EXTRA.length];
  }
  function lessonTitle() {
    const target = lessons.DESTS[currentDest()].name;
    if (isReturning()) return 'Hour 6 · Permit Office';
    if (P.freeDrive) return 'Free drive · ' + target;
    if (P.hours < HOURS - 1) return 'Hour ' + (P.hours + 1) + ' · ' + target;
    const left = GOAL * cats.length - totalCredits();
    return 'Extra practice · ' + left + (left === 1 ? ' credit left' : ' credits left');
  }
  function startLesson(announce) {
    lessons.setDestination(currentDest());
    world.finishBeacon.visible = isReturning();
    if (!announce) return;
    // Phones name the lesson in one short line instead of the instructor bubble.
    if (isTouch) { ui.toast(lessonTitle(), '#34e2ff'); return; }
    if (isReturning()) ui.say('Follow the blue arrows back to the Permit Office. Park in the gold circle to log hour six.', 'good', 8);
    else if (P.hours < HOURS - 1 && !P.freeDrive) ui.say(lessons.LESSONS[P.hours].intro + ' Follow the blue arrows on the road.', 'info', 7);
    else ui.say('Next stop: ' + lessons.DESTS[currentDest()].name + '. Red lights still bring questions.', 'info', 5);
  }
  function onArrive() {
    if (isReturning()) return;
    const earned = progress.arrive(P);
    if (earned) {
      audio.sfx.stamp();
      ui.toast('Hour ' + P.hours + ' of ' + HOURS + ' logged', '#2f6fa3');
      ui.setHours(P.hours, HOURS);
    }
    // Start routing immediately so the driver never coasts past a turn without arrows.
    const extra = P.hours === HOURS - 1 && !P.complete;
    startLesson(!extra && (isTouch || isReturning()));
    if (extra) {
      const remaining = GOAL * cats.length - totalCredits();
      ui.say('Stop at red lights for the last ' + remaining + (remaining === 1 ? ' credit.' : ' credits.') +
        ' Hour six is the drive back to the Permit Office.', 'good', 6);
      if (!earned || isTouch) ui.toast(lessonTitle(), '#34e2ff');
    } else if (!isTouch && !isReturning() && !P.freeDrive) ui.say(lessons.LESSONS[P.hours].intro, 'good', 5);
    save();
  }

  // ---------- rewards ----------
  let streak = 0;
  function praiseStop(ap) {
    if (ap && !ap.badTurn && ap.dlPrev <= 2.5 && ap.dlPrev >= -0.8) {
      P.stats.perfectStops++;
      ap.cleanStop = true;
    }
  }
  function showStopPraise(ap) {
    if (!ap.cleanStop) return;
    ui.toast('Perfect stop!', '#1fae64');
    audio.sfx.smooth();
  }
  function cleanDriving(dt) {
    if (Math.abs(car.state.v) < 1 || P.patrol.pending || !rules.cleanNow) return;
    if (progress.driveClean(P,dt)) {
      if (P.freeDrive) return;
      if (P.score < 100) { const bonus = Math.min(2, 100 - P.score); P.score += bonus; P.stats.cleanBonus += bonus; ui.setScore(P.score); ui.toast('Clean driving  +' + bonus, '#1fae64'); }
      else ui.toast('45 seconds of clean driving', '#1fae64');
    }
  }

  // ---------- game mode ----------
  let mode = 'title'; // title | drive | card | patrol | pause | map | notes | log | finish
  let route = null, questionOpen = null;
  let pendingGreen = null;
  let saveT = 0;

  const rules = RT.createRules(map, signals, car, settings, {
    isReturning,
    queuedAt: traffic.queuedAt,
    needsFirstQuestion: () => !P.freeDrive && P.answered === 0,
    needsPractice: () => P.hours === HOURS - 1 && !P.complete,
    say: (t, tone, secs) => ui.say(t, tone, secs),
    street: (seg) => ui.setStreet(seg.name + ' · ' + seg.limit + ' mph'),
    stopSign: onStopSign,
    redLight: onRedLight,
    overlook: onOverlook,
    violation: onViolation,
    turn: onTurn,
    finish: onFinish
  });

  // ---------- question selection ----------
  function nextCategory() {
    const needed = cats.filter((c) => P.credits[c.id] < GOAL);
    const retry = P.missed.find(m => P.answered - m.at >= 4 && (!needed.length || P.credits[m.cat] < GOAL));
    if (retry) return { cat: cats.find(c => c.id === retry.cat), practice: !needed.length };
    if (!needed.length) return { cat: cats[Math.floor(Math.random() * cats.length)], practice: true };
    const min = Math.min(...needed.map((c) => P.credits[c.id]));
    let pool = needed.filter((c) => P.credits[c.id] === min);
    if (pool.length > 1) pool = pool.filter((c) => c.id !== P.lastCat);
    return { cat: pool[Math.floor(Math.random() * pool.length)], practice: false };
  }
  function pickQuestion(catId) {
    // a missed question comes back for a second look after a few others
    const retry = P.missed.find((m) => m.cat === catId && P.answered - m.at >= 4);
    if (retry) {
      const q = QUESTIONS.find((x) => x.id === retry.id);
      if (q) return { q, secondLook: true };
    }
    // One local radio job for the final credit in each topic. A second
    // look still takes precedence, and a miss never locks the topic.
    if (!P.complete && P.credits[catId] === GOAL-1) {
      const calls = window.ROAD_TEST_DISPATCH.filter(q=>q.category===catId);
      if (calls.length && !calls.some(q=>P.usedQ.includes(q.id))) {
        return { q:calls[Math.floor(Math.random()*calls.length)], secondLook:false };
      }
    }
    const deck = STANDARD.filter((q) => q.category === catId);
    let fresh = deck.filter((q) => !P.usedQ.includes(q.id));
    if (!fresh.length) {
      // Keep the first-try history even after exhausting a category.
      fresh = deck.filter(q => !P.missed.some(m => m.id === q.id));
      if (!fresh.length) fresh = deck;
    }
    let pool = fresh;
    if (P.credits[catId] === 0) { const l1 = fresh.filter((q) => q.level === 1); if (l1.length) pool = l1; }
    else if (Math.random() < 0.5) { const l2 = fresh.filter((q) => q.level === 2); if (l2.length) pool = l2; }
    return { q: pool[Math.floor(Math.random() * pool.length)], secondLook: false };
  }

  function openCardMode() { mode = 'card'; clearDriveInput(); audio.setEngine(0, 0, false); }

  function onRedLight(ap, release) {
    const previous = ap.retryId && QUESTIONS.find(q => q.id === ap.retryId);
    if (!previous) { P.stats.redStops++; praiseStop(ap); }
    openCardMode();
    const { cat, practice } = previous ? {cat: cats.find(c => c.id === previous.category), practice: P.complete} : nextCategory();
    const { q, secondLook } = previous ? {q: previous, secondLook: P.missed.some(m => m.id === previous.id)} : pickQuestion(cat.id);
    if (q.dispatch) audio.sfx.radio(); else audio.sfx.card();
    questionOpen = q.id;
    save();
    const order = U.shuffle([0, 1, 2, 3].slice(0, q.options.length));
    const credited = practice ? false : P.credits[cat.id] < GOAL;
    let justCompleted = false;
    ui.showQuestion({
      q, order, secondLook, credited, goal:GOAL, earned:P.credits[cat.id],
      onAnswer(correct) {
        questionOpen = null;
        progress.recordAnswer(P, q, correct, secondLook);
        streak = correct ? streak + 1 : 0;

        if (correct) {
          audio.sfx.correct();
          if (credited) {
            P.credits[cat.id]++;
            setTimeout(() => audio.sfx.stamp(), 250);
            justCompleted = !P.complete && progress.complete(P);
            P.complete = progress.complete(P);
            ui.setPermit(P.credits, GOAL, cat.id);
            car.setStickers(P.credits,GOAL);
            save();
            const sticker=P.credits[cat.id]===GOAL;
            return {sticker, title: sticker ? cat.label+' sticker earned!' :
              '+1 ' + cat.label + ' credit (' + P.credits[cat.id] + ' of ' + GOAL + ')' };
          }
          save();
          return { title: practice ? 'Correct! Nice practice.' : 'Correct!' };
        }
        audio.sfx.wrong();
        save();
        return { title: 'Take another look', review: true, patrol:P.patrol.pending?.kind==='answers',
          closeCall:P.patrol.misses.length===2 };
      },
      onClose() {
        if (P.patrol.pending) { release(); beginPatrol(); return; }
        if (!justCompleted) showStopPraise(ap);
        if (streak >= 3 && !justCompleted) ui.toast(streak + ' right in a row!', '#e3a514');
        release();
        pendingGreen = { node: ap.node.id, axis: ap.axis, since: 0 };
        mode = 'drive';
        syncSteering();
        if (justCompleted) celebrateComplete();
        else ui.say('Wait for the green light...', 'tip', 3);
      }
    });
  }

  function celebrateComplete() {
    audio.sfx.finish();
    ui.toast('All ' + GOAL * cats.length + ' game credits earned!', '#e3a514');
    ui.confetti();
    if (P.hours >= HOURS - 1) { ui.say('That is every game credit! Drive back to the Permit Office and park in the gold circle to finish your game log.', 'good', 8); startLesson(isTouch); }
    else ui.say('That is every game credit! Finish your practice hours, then you will head back to finish your game log. Red lights are practice now.', 'good', 8);
  }

  function onStopSign(ap) {
    P.stats.fullStops++;
    praiseStop(ap);
    const unseen = NOTES.filter((n) => !P.seenNotes.includes(n.id));
    let note, review = false;
    if (unseen.length) {
      // interleave kinds so consecutive stops feel different
      const lastKind = P.seenNotes.length ? (NOTES.find((n) => n.id === P.seenNotes[P.seenNotes.length - 1]) || {}).kind : null;
      const diff = unseen.filter((n) => n.kind !== lastKind);
      const pool = diff.length ? diff : unseen;
      // Give beginners a concrete model of how a chatbot can be wrong.
      // Use later stops to connect a missed decision to a useful concept.
      const related = { prompting:'w-purpose', verification:'w-hallucination', privacy:'m-private', ethics:'m-neutral' };
      const followup = related[P.missed.at(-1)?.cat];
      const intro = P.seenNotes.length===0 && unseen.find(n=>n.id==='w-predict');
      note = intro || pool.find(n=>n.id===followup) || pool[Math.floor(Math.random()*pool.length)];
      P.seenNotes.push(note.id);
    } else {
      note = NOTES[P.noteCursor % NOTES.length]; P.noteCursor++; review = true;
    }
    ui.setNotes(P.seenNotes.length);
    save();
    openCardMode();
    audio.sfx.note();
    ui.showNote({
      note, review, index: P.seenNotes.length, total: NOTES.length,
      onClose() {
        mode = 'drive';
        syncSteering();
        showStopPraise(ap);
        if (!ap.cleanStop && Math.random() < 0.35) ui.say(U.shuffle(['Nice full stop. Look both ways, then go.', 'Good stop. Remember: stop, look, then go.', 'That is how you handle a stop sign.'])[0], 'good', 3);
      }
    });
  }

  function onOverlook() {
    openCardMode();
    audio.sfx.note();
    const unseen = REFLECTIONS.filter((r) => !P.seenRefl.includes(r.id));
    const r = (unseen.length ? unseen : REFLECTIONS)[Math.floor(Math.random() * (unseen.length || REFLECTIONS.length))];
    if (!P.seenRefl.includes(r.id)) P.seenRefl.push(r.id);
    P.stats.reflections++;
    // The learning stop and the route checkpoint can occur in the same simulation step.
    const dest = lessons.dest;
    if (dest === lessons.DESTS.overlook && Math.hypot(car.state.x - dest.x, car.state.z - dest.z) < dest.r) onArrive();
    save();
    ui.showReflection({ r, onClose() { mode = 'drive'; syncSteering(); } });
  }

  const VIOLATIONS = {
    'rolled-stop': { pts: 6, stat: 'rolled', toast: 'Rolling stop', say: 'You rolled through that stop sign. Come to a full stop. You also missed a Road Note!' },
    speeding: { pts: 4, stat: 'speeding', toast: 'Speeding', say: (lim) => 'That counts as speeding. Keep it at or under ' + lim + ' mph.' },
    'wrong-side': { pts: 4, stat: 'wrongSide', toast: 'Wrong side of the road', say: 'Stay on the right side of the road, inside your lane.' },
    crash: { pts: 8, stat: 'crashes', toast: 'Collision', say: 'Whoa! Leave more space between you and other cars.' },
    curb: { pts: 2, stat: 'curbs', toast: 'Bumped the curb', say: 'Easy. You bumped the curb. Slow down before you turn.' }
  };
  function beginPatrol(resume=false) {
    mode='patrol';
    clearDriveInput();
    car.state.v=0;
    pendingGreen=null;
    audio.start();
    audio.setEngine(0,0,false);
    ui.resetMessages();
    lessons.hide();
    world.finishBeacon.visible=false;
    patrol.begin(P,rules.approach,resume);
    save();
  }
  function leavePatrol(site,kind) {
    const backToOffice=kind==='red';
    // Keep a completed light cleared while the traffic signal changes.
    // The red-light pair is the only stop that returns to the office.
    const cp=checkpoint();
    const cleared=cp.cleared===site.key ? cp.cleared : null;
    const combo=streak;
    placeAtStart(backToOffice ? null : {...site.spot,cleared});
    streak=combo;
    mode='drive';
    ui.show('hud',true);
    applyProgressToHud();
    startLesson(backToOffice);
    syncSteering();
    if (!backToOffice) ui.toast(cleared?'Wait for green':'Follow the blue arrows','#34e2ff');
    save();
  }
  function onRedRun() {
    const { pulledOver, cost } = progress.runRed(P);
    car.state.v = 0;
    ui.setScore(P.score);
    if (pulledOver) { beginPatrol(); return; }
    openCardMode();
    const ap = rules.approach;
    pendingGreen = { node: ap.node.id, axis: ap.axis, since: 0 };
    audio.sfx.warn();
    save();
    ui.showTrafficStop({ pulledOver, cost, onClose() {
      mode = 'drive';
      syncSteering();
    } });
  }
  function onViolation(type, extra) {
    if (rules.approach) rules.approach.badTurn = true;
    if (type === 'red-light') return onRedRun();
    const v = VIOLATIONS[type];
    if (!v) return;
    progress.fault(P,type);
    if (P.freeDrive) { ui.say(typeof v.say === 'function' ? v.say(extra) : v.say, 'warn', 4); return; }
    P.stats[v.stat]++;
    if (!prefs.motion && (type === 'crash' || type === 'curb')) shake = 0.35;
    const cost = Math.min(P.score, v.pts);
    P.score -= cost;
    ui.setScore(P.score);
    const warning=P.patrol.faults.length===2;
    ui.toast(v.toast + (cost ? '  −' + cost : '') + (warning ? ' · Patrol warning' : ''), null, true);
    ui.say(warning ? 'One more driving mistake brings patrol. Drive clean for 45 seconds to clear the warning.' :
      typeof v.say === 'function' ? v.say(extra) : v.say, 'warn', 5);
    if (type === 'crash' || type === 'curb') audio.sfx.bump(type, extra || car.state.bump);
    else audio.sfx.warn();
    save();
  }

  let lastSignalTip = -99;
  function onTurn(signaled, dir) {
    P.stats.turns++;
    if (signaled) {
      P.stats.signaled++;
      const ap = rules.approach;
      if (ap && !ap.badTurn && ap.peakTurnLoad < 7 && car.state.v > 1 && car.state.v < 9.5) {
        ui.toast('Smooth ' + dir + ' turn', '#1fae64');
        audio.sfx.smooth();
      }
      return;
    }
    if (P.stats.time - lastSignalTip < 40) return;
    lastSignalTip = P.stats.time;
    if (prefs.signals) {
      const prompt = usesTouch() ? `Tap the ${dir} signal before you turn.` : `Remember to signal before you turn ${dir}: press ${dir === 'left' ? 'Q' : 'E'}.`;
      ui.say(prompt, 'tip', 4);
    }
  }

  function onFinish() {
    if (!progress.sign(P)) return;
    ui.setHours(P.hours, HOURS);
    P.checkpoint = checkpoint();
    signedLog = JSON.parse(JSON.stringify(P));
    save();
    mode = 'finish';
    clearDriveInput();
    audio.sfx.finish();
    world.finishBeacon.visible = false;
    lessons.setDestination(null);
    ui.confetti();
    showLog(true);
  }

  function showLog(final) {
    const d = signedLog || P;
    ui.renderLog({ final: d.finished, fromPause: !final, hours: d.hours, hoursGoal: HOURS, name: d.name,
      credits: d.credits, goal: GOAL, stats: d.stats, score: d.score, firstTry: d.firstTry, firstTryAsked: d.firstTryAsked, byTopic: d.byTopic,
      notesSeen: d.seenNotes.length, notesTotal: NOTES.length, missed: d.missed.length, signedAt: d.signedAt, storageOK });
    ui.show('finishScreen', true);
    $('logPrint').onclick = () => window.print();
    if ($('logReview')) $('logReview').onclick = () => openReview(d);
    if (final) {
      $('logFree').onclick = () => {
        ui.show('finishScreen', false);
        audio.start();
        P.freeDrive = true;
        P.redWarning = false;
        P.patrol=progress.patrolState();
        mode = 'drive';
        ui.show('hud', true);
        applyProgressToHud();
        syncSteering();
        if (isTouch && steerChoice === 'tilt' && tilt.state !== 'ready') beginTilt();
        startLesson(false);
        ui.say('Free drive! Keep practicing. Your game log stays unchanged.', 'good', 5);
      };
      $('logNew').onclick = requestRestart;
    } else $('logBack').onclick = backToPause;
  }

  let reviewFrom;
  function openReview(record) {
    reviewFrom = mode;
    ui.renderReview(record.missed, QUESTIONS);
    ui.show(mode === 'pause' ? 'pauseScreen' : 'finishScreen', false);
    mode = 'review';
    ui.show('reviewScreen');
  }
  function closeReview() {
    ui.show('reviewScreen', false);
    mode = reviewFrom;
    ui.show(mode === 'pause' ? 'pauseScreen' : 'finishScreen');
  }

  // ---------- input ----------
  const keys = new Set();
  let brakingWithS = false;
  const KEYMAP = { KeyW: 'gas', ArrowUp: 'gas', KeyS: 'reverse', ArrowDown: 'reverse', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'brake' };
  const $ = ui.$;
  if (car.setPaint) {
    const choices=$('paintChips');
    choices.hidden=false;
    function paintCar(id) {
      prefs.paint=car.setPaint(id);
      for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.paint===prefs.paint));
    }
    paintCar(prefs.paint);
    choices.addEventListener('click',e=>{
      const id=e.target.closest('button')?.dataset.paint;
      if(!id || mode!=='title')return;
      paintCar(id);savePrefs();dirty=true;
      audio.sfx.press?.();
    });
  }
  let sideways = false, steeringBlocked = false;
  const landscape = window.matchMedia('(orientation: landscape)');
  const screenAngle = () => (Number(screen.orientation?.angle ?? window.orientation ?? (landscape.matches ? 90 : 0)) + (sideways ? 90 : 0) + 360) % 360;
  const tilt = RT.createTiltSteering(screenAngle, syncSteering);
  let lessonCue = false; // phones: name the lesson on the first press of the road, once steering is set up
  const handling=RT.createMobileHandling({car,map,rules,signals,traffic,lessons});
  handling.enable(prefs.assist!==false);
  const touchDrive = RT.createTouchDrive(canvas, car, tilt, handling, () => mode === 'drive' && !steeringBlocked && !document.hidden, () => {
    keys.clear();
    audio.start();
    if (lessonCue) { lessonCue = false; startLesson(true); }
  }, audio);
  const usesTouch = () => isTouch || touchDrive.active;
  function clearDriveInput() {
    keys.clear();
    touchDrive.cancel();
  }
  function syncSteering() {
    if (!isTouch) return;
    const touch = tilt.state === 'touch', ready = tilt.state === 'ready';
    if (touch || landscape.matches) sideways = false;
    if (app.classList.contains('sideways') !== sideways) {
      app.classList.toggle('sideways', sideways);
      resize();
    }
    const rotate = ready && !landscape.matches && !sideways;
    const blocked = !touch && (!ready || rotate);
    if (blocked !== steeringBlocked) {
      clearDriveInput();
      if (blocked) { car.state.v = 0; audio.setEngine(0, 0, false); }
      else tilt.recenter();
    }
    steeringBlocked = blocked;
    const gate = mode === 'drive' && blocked;
    const opening = gate && $('mobileSetup').hidden;
    $('mobileSetup').hidden = !gate;
    $('hud').inert = gate || mode !== 'drive';
    app.classList.toggle('tilting',ready);
    $('tiltSteerBtn').setAttribute('aria-pressed', String(ready));
    $('touchSteerBtn').setAttribute('aria-pressed', String(touch));
    $('centerTiltBtn').hidden = !ready;
    $('steeringStatus').textContent = touch ? 'Hold GO and slide the wheel. Or hold the road and slide one finger.' : tilt.message;
    if (!gate) return;
    const checking = tilt.state === 'checking';
    $('setupTitle').textContent = rotate ? 'Turn your phone sideways' : checking ? 'Connecting tilt' : 'Tilt needs motion access';
    $('setupMessage').textContent = rotate ? 'If rotation is locked, hold the phone with its top on your left and tap Play sideways.' : tilt.message;
    $('sidewaysBtn').hidden = !rotate;
    $('retryTiltBtn').hidden = rotate || checking || tilt.state === 'unavailable';
    if (opening) $('setupTitle').focus({ preventScroll: true });
  }
  async function beginTilt() {
    prefs.steer = steerChoice = 'tilt'; savePrefs();
    // Ask for motion on the original tap, before fullscreen can consume user activation.
    tilt.request();
    if (!screen.orientation?.lock || tilt.state === 'unavailable') return;
    try {
      if (!document.fullscreenElement && document.fullscreenEnabled) await document.documentElement.requestFullscreen();
      if (tilt.state !== 'touch') await screen.orientation.lock('landscape');
    } catch { /* Manual rotation and the sideways layout also work in a regular browser tab. */ }
  }
  function useTouchSteering() {
    prefs.steer = steerChoice = 'touch'; savePrefs();
    clearDriveInput();
    tilt.useTouch();
    try { screen.orientation?.unlock?.(); } catch { /* No native lock. */ }
  }
  $('fallbackTouchBtn').onclick = $('touchSteerBtn').onclick = useTouchSteering;
  $('optAssist').checked=handling.assist;
  $('optAssist').onchange=e=>{
    prefs.assist=e.target.checked;
    handling.enable(prefs.assist); savePrefs();
  };
  $('retryTiltBtn').onclick = beginTilt;
  $('tiltSteerBtn').onclick = () => { if (tilt.state !== 'ready') { closePause(); beginTilt(); } };
  $('sidewaysBtn').onclick = () => { sideways = true; syncSteering(); };
  $('centerTiltBtn').onclick = () => { tilt.recenter(true); closePause(); };
  function onRotation() {
    if (!isTouch) return;
    clearDriveInput();
    tilt.recenter();
    syncSteering();
  }
  landscape.addEventListener('change', onRotation);
  window.addEventListener('orientationchange', onRotation);
  screen.orientation?.addEventListener?.('change', onRotation);
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    if (mode === 'title') {
      if (e.target === $('nameInput') && e.code === 'Enter' && !e.repeat) {
        e.preventDefault();
        (saved ? $('resumeBtn') : $('startBtn')).click();
      }
      if (e.code === 'Escape') document.querySelector('.controls').open = false;
      return;
    }
    if (mode === 'restart') { if (e.code === 'Escape') cancelRestart(); return; }
    if (e.code === 'Escape' && mode === 'review') { closeReview(); return; }
    if (e.code === 'Escape' && mode === 'log') { backToPause(); return; }
    if (e.target?.matches('select, input') && e.code !== 'Escape') return;
    if (steeringBlocked && mode === 'drive') return;
    audio.start();
    if (mode === 'patrol') { patrol.key(e); return; }
    if (mode === 'card') { ui.handleCardKey(e); return; }
    if (mode === 'drive') {
      if (e.code === 'Space' && e.target?.matches('button:focus-visible')) return;
      if (KEYMAP[e.code]) {
        if (e.target?.matches('button')) canvas.focus({preventScroll:true});
        if (!e.repeat && touchDrive.active) touchDrive.reset();
        if (!e.repeat && KEYMAP[e.code] === 'reverse' && !keys.has('reverse')) brakingWithS = car.state.v > .05;
        if (!e.repeat) keys.add(KEYMAP[e.code]);
        e.preventDefault();
      }
      if (e.repeat) return;
      if (e.code === 'KeyQ') car.setBlinker(1);
      if (e.code === 'KeyE') car.setBlinker(-1);
      if (e.code === 'KeyC' && !e.ctrlKey && !e.metaKey && !e.altKey) toggleCamera();
      if (e.code === 'KeyM') openMap();
      if (e.code === 'KeyR') resetCar();
      if (e.code === 'Escape' || e.code === 'KeyP') openPause();
    } else if (mode === 'map' && (e.code === 'KeyM' || e.code === 'Escape')) closeMap();
    else if (mode === 'pause' && (e.code === 'Escape' || e.code === 'KeyP')) closePause();
    else if (mode === 'help' && e.code === 'Escape') { ui.show('helpScreen', false); mode = 'pause'; ui.show('pauseScreen', true); }
    else if (mode === 'notes' && e.code === 'Escape') { ui.show('notesScreen', false); mode = 'pause'; ui.show('pauseScreen', true); }
  });
  window.addEventListener('keyup', (e) => { if (KEYMAP[e.code]) keys.delete(KEYMAP[e.code]); });
  window.addEventListener('blur', clearDriveInput);
  window.addEventListener('pagehide', () => { ui.stopSpeaking(); if (mode !== 'title' && mode !== 'restart') save(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearDriveInput();
      audio.suspend();
      if (mode === 'drive' && !steeringBlocked && !window.__rtTest) openPause();
      else if (mode === 'card' || mode === 'patrol') { ui.stopSpeaking(); save(); }
    } else audio.resume();
  });

  function readInput() {
    const touch = keys.size === 0 ? touchDrive.read() : null;
    const reverseHeld = keys.has('reverse');
    return touch ?? {
      keyboard: true,
      throttle: keys.has('gas') ? 1 : 0,
      reverse: reverseHeld && !brakingWithS ? 1 : 0,
      brake: keys.has('brake') || (reverseHeld && brakingWithS) ? 1 : 0,
      steer: (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0)
    };
  }

  // ---------- screens ----------
  function showPauseProgress() {
    $('pauseRoute').textContent = lessonTitle();
    const chips = [totalCredits() + '/' + GOAL * cats.length + ' credits', P.hours + '/' + HOURS + ' hrs',
      P.seenNotes.length + (P.seenNotes.length === 1 ? ' note' : ' notes'), 'Driving ' + Math.round(P.score) + '/100'];
    if (P.redWarning) chips.push('Red light warning active');
    if (P.patrol.faults.length) chips.push('Driving mistakes '+P.patrol.faults.length+'/3 · '+Math.ceil(45-P.patrol.clean)+'s clean to clear');
    if (P.patrol.misses.length===2) chips.push('Patrol · 2 recent misses');
    $('pauseProgress').replaceChildren(...chips.map(text => Object.assign(document.createElement('span'), { textContent: text })));
    $('reviewBtn').hidden = P.missed.length === 0;
    $('reviewBtn').textContent = 'Second look (' + P.missed.length + ')';
    $('logBtn').textContent = signedLog ? 'View game log' : isTouch ? 'Driving log' : 'Driving log so far';
  }
  function openPause() {
    if (mode !== 'drive' || steeringBlocked) return;
    mode = 'pause'; clearDriveInput(); save(); showPauseProgress();
    ui.show('pauseScreen'); audio.setEngine(0, 0, false);
  }
  function backToPause() {
    ui.show('finishScreen', false);
    mode = 'pause';
    ui.show('pauseScreen');
  }
  function closePause() { ui.show('pauseScreen', false); mode = 'drive'; syncSteering(); }
  let mapFromPause = false;
  function openMap() {
    if (mode !== 'drive' && mode !== 'pause') return;
    mapFromPause = mode === 'pause';
    ui.show('pauseScreen', false); mode = 'map'; clearDriveInput();
    audio.setEngine(0, 0, false);
    ui.drawBigMap(car.state, car.state.heading, route, lessons, P, lessonTitle());
    ui.show('mapScreen', true);
  }
  function closeMap() { ui.show('mapScreen', false); mode = mapFromPause ? 'pause' : 'drive'; ui.show('pauseScreen', mapFromPause); syncSteering(); }
  $('pauseBtn').onclick = openPause;
  // The second thumb doesn't generate a click on many touchscreens.
  $('pauseBtn').addEventListener('pointerdown', e=>{
    if (e.pointerType==='touch' && !e.isPrimary) {e.preventDefault();openPause();}
  });
  $('mapBtn').onclick = openMap;
  $('resetBtn').onclick = () => { if (mode === 'pause') closePause(); resetCar(); };
  $('closeMapBtn').onclick = closeMap;
  $('resumeDriveBtn').onclick = closePause;
  $('notesBtn').onclick = () => { ui.renderNotes(NOTES, P.seenNotes); ui.show('pauseScreen', false); ui.show('notesScreen', true); mode = 'notes'; };
  $('helpBtn').onclick = () => { ui.show('pauseScreen', false); ui.show('helpScreen', true); mode = 'help'; };
  $('closeHelpBtn').onclick = () => { ui.show('helpScreen', false); ui.show('pauseScreen', true); mode = 'pause'; };
  $('closeNotesBtn').onclick = () => { ui.show('notesScreen', false); ui.show('pauseScreen', true); mode = 'pause'; };
  $('logBtn').onclick = () => { ui.show('pauseScreen', false); mode = 'log'; showLog(false); };
  $('reviewBtn').onclick = () => openReview(P);
  $('closeReviewBtn').onclick = closeReview;
  let restartFrom, restartFocus;
  function requestRestart() {
    restartFrom = mode;
    restartFocus = document.activeElement;
    mode = 'restart';
    $('restartMessage').textContent = (signedLog || (restartFrom === 'title' && saved?.finished))
      ? 'This replaces your game log. Print it first if you want a copy.'
      : 'This replaces your saved drive, including credits, hours and Road Notes.';
    ui.show('restartScreen');
  }
  function cancelRestart() {
    mode = restartFrom;
    ui.show('restartScreen', false);
    restartFocus?.focus({preventScroll:true});
  }
  $('cancelRestart').onclick = cancelRestart;
  $('confirmRestart').onclick = () => {
    cancelRestart();
    if (mode === 'title') startDrive(false);
    else newDrive(P.name);
  };
  $('restartBtn').onclick = requestRestart;
  function motionSettings() {
    $('optMotion').checked = prefs.motion;
    app.classList.toggle('reduce-motion', prefs.motion);
    lessons.setMotion(!prefs.motion);
    if (prefs.motion) shake = 0;
  }
  $('optMotion').onchange = e => { prefs.motion = e.target.checked; motionSettings(); savePrefs(); };
  $('optSound').checked = prefs.sound;
  function syncMusic(){
    const button=$('musicBtn');
    audio.setMusic(prefs.music);
    button.setAttribute('aria-pressed',String(!!prefs.music));
    button.querySelector('span').textContent=!prefs.sound?'Music muted':prefs.music?'Music on':'Music off';
    button.disabled=!prefs.sound;
    button.title=prefs.sound?'Play Maple at Six on Pathway FM while driving':'Turn on Sound to play music';
  }
  $('musicBtn').onclick=()=>{
    audio.start();
    prefs.music=!prefs.music;
    syncMusic();savePrefs();
    if(prefs.music)audio.sfx.radio();
    else audio.sfx.press();
  };
  syncMusic();
  $('optSound').onchange = (e) => { prefs.sound = e.target.checked; audio.setEnabled(prefs.sound); syncMusic(); savePrefs(); };
  $('optEngine').checked = prefs.engine;
  $('optEngine').onchange = (e) => { prefs.engine = e.target.checked; audio.setEngineOn(prefs.engine); savePrefs(); };
  $('optSignals').checked = prefs.signals;
  $('optSignals').onchange = (e) => { prefs.signals = e.target.checked; savePrefs(); };
  const cameraBtn = $('cameraBtn');
  function setCamera(view) {
    const changed = prefs.camera !== view;
    prefs.camera = $('optCamera').value = view;
    const action = view === 'hood' ? 'Switch to chase view' : 'Switch to cockpit view';
    cameraBtn.title = action + ' (C)';
    cameraBtn.setAttribute('aria-label', action);
    if (changed) savePrefs();
  }
  function toggleCamera() {
    if (mode !== 'drive' || steeringBlocked) return;
    setCamera(prefs.camera === 'hood' ? 'chase' : 'hood');
    if (lookingBack()) ui.toast((prefs.camera === 'hood' ? 'Cockpit' : 'Chase') + ' when you return to drive', '#34e2ff');
  }
  // Like turn signals, accept a second contact while the first holds the gas.
  // Pointer activation is handled here, keyboard and assistive clicks below.
  cameraBtn.onpointerdown = e => { if (e.button === 0) toggleCamera(); };
  cameraBtn.onclick = e => { if (e.detail === 0) toggleCamera(); };
  $('optCamera').onchange = e => setCamera(e.target.value);
  setCamera(prefs.camera);
  $('optQuality').value = prefs.quality;
  $('optQuality').onchange = (e) => {
    const previous = prefs.quality;
    prefs.quality = e.target.value;
    if (!save() || !savePrefs()) {
      prefs.quality = previous;
      e.target.value = previous;
      $('saveState').textContent = 'Cannot save. Graphics unchanged to protect this drive.';
      return;
    }
    location.hash = 'resume'; location.reload();
  };

  // ---------- title ----------
  ui.buildPermit(GOAL);
  const saved = loadSave();
  let steerChoice = prefs.steer === 'tilt' ? 'tilt' : 'touch';
  function chooseSteer(choice) {
    steerChoice = choice;
    $('chooseTilt').setAttribute('aria-pressed', String(choice === 'tilt'));
    $('chooseTouch').setAttribute('aria-pressed', String(choice === 'touch'));
    document.querySelector('.mobile-intro .steering-copy').textContent = choice === 'tilt' ?
      'Turn sideways and tilt to steer. Hold GO. Lift to brake.' :
      (handling.assist ? 'Hold GO. Tap a turn or slide the wheel. Lift to brake.' :
      'Hold GO. Slide the wheel to steer. Lift to brake.');
  }
  $('chooseTilt').onclick = () => chooseSteer('tilt');
  $('chooseTouch').onclick = () => chooseSteer('touch');
  if (isTouch) chooseSteer(steerChoice);
  if (saved) {
    $('resumeBtn').hidden = false;
    $('resumeBtn').innerHTML = (saved.finished ? 'View game log' : 'Resume drive') + RT.icon('ArrowRight');
    $('nameInput').value = saved.name;
    $('startBtn').className = 'btn secondary';
    $('goalText').textContent = progress.total(saved) + '/' + GOAL * cats.length + ' credits · ' + saved.hours + '/6 practice hours';
  }
  if (!store || unreadableSave) {
    $('storageMessage').textContent = unreadableSave ? 'This save could not be read. Start over to replace it.' : 'Saving unavailable. Keep this tab open to play.';
    $('storageMessage').classList.add('error');
  }
  $('startBtn').onclick = () => (saved || unreadableSave) ? requestRestart() : startDrive(false);
  $('resumeBtn').onclick = () => startDrive(true);
  $('startBtn').innerHTML = saved || unreadableSave ? 'New drive' : 'Start driving' + RT.icon('ArrowRight');
  $('startBtn').disabled = false;
  if (isTouch) {
    $('closeMapBtn').textContent = 'Back';
    // Pause is the phone's control panel: the map sits with the other screens, reset with the car controls.
    for (const [id, label, place] of [['mapBtn', 'Town map', (b) => $('resumeDriveBtn').after(b)], ['resetBtn', 'Reset car', (b) => $('touchTools').append(b)]]) {
      const btn = $(id);
      btn.textContent = label; btn.className = 'btn';
      place(btn);
    }
  }

  function applyProgressToHud() {
    ui.setName(P.name);
    ui.setPermit(P.credits, GOAL);
    car.setStickers(P.credits,GOAL);
    ui.setNotes(P.seenNotes.length);
    ui.setScore(P.score);
    ui.setHours(P.hours, HOURS);
    world.finishBeacon.visible = isReturning();
  }

  function freshDrive(name) {
    const drive = progress.fresh(name);
    drive.roadwork = RT.roadworkSites[Math.floor(Math.random() * RT.roadworkSites.length)];
    return drive;
  }

  function placeAtStart(checkpoint) {
    roadwork.install(P.roadwork);
    $('closureKey').hidden = !map.closedSegment;
    mapDelay = 0;
    touchDrive.reset();
    streak = saveT = shake = lookSide = pitchLag = acc = 0;
    lastCamera='';
    pendingGreen = route = null;
    questionOpen = null;
    lastSignalTip = -99;
    ui.resetMessages();
    const cp = checkpoint;
    const valid = cp && car.corners(cp.x, cp.z, cp.heading).every(([x,z]) => map.isDrivable(x,z));
    const spot = valid ? cp : map.spawn;
    car.place(spot.x, spot.z, spot.heading);
    rules.reset(valid ? cp : null);
    traffic.reset(car.state);
    camPos.set(spot.x - Math.sin(spot.heading) * 8.6, 3.6, spot.z - Math.cos(spot.heading) * 8.6);
    camera.clearViewOffset();
    camera.fov = camera.aspect < 1 ? 72 : 60;
    camera.updateProjectionMatrix();
    ui.setStreet(map.locate(spot.x, spot.z).seg?.name || (map.locate(spot.x, spot.z).overlook ? 'Lakeview Overlook' : 'Permit Office lot'));
  }

  function startDrive(resume) {
    const name = $('nameInput').value.trim().slice(0, 28);
    signedLog = null;
    P = resume && saved ? saved : freshDrive(name);
    if (resume && !P.finished) P.name = name;
    ui.show('titleScreen', false);
    placeAtStart(P.checkpoint);
    applyProgressToHud();
    if (P.finished) {
      signedLog = JSON.parse(JSON.stringify(P));
      mode = 'finish';
      showLog(true);
      return;
    }
    audio.start();
    ui.show('hud', true);
    mode = 'drive';
    startLesson(resume && !isTouch);
    if (!resume) save();
    if (P.patrol.pending) {
      beginPatrol(true);
      if (isTouch) { if (steerChoice==='tilt') beginTilt(); else useTouchSteering(); }
      return;
    }
    audio.sfx.ignition();
    if (isTouch) {
      lessonCue = true;
      if (steerChoice === 'touch') useTouchSteering();
      else beginTilt();
      return;
    }
    if (!resume) ui.say('Hold W to go. Steer with A and D. Press Space to brake at the white line.', 'info', 10);
  }

  function newDrive(name) {
    ['finishScreen', 'pauseScreen', 'mapScreen', 'notesScreen'].forEach(id => ui.show(id, false));
    ui.closeCard();
    signedLog = null;
    P = freshDrive(name);
    placeAtStart();
    save();
    ui.show('hud');
    applyProgressToHud();
    mode = 'drive';
    startLesson(false);
    audio.start();
    audio.sfx.ignition();
    lessonCue = isTouch;
    syncSteering();
    if (isTouch && steerChoice === 'tilt' && tilt.state !== 'ready') beginTilt();
    ui.say('Follow the blue arrows to Pathway School.', 'info', 5);
  }

  // ---------- camera ----------
  const camPos = new T.Vector3(0, 120, 220);
  const camLook = new T.Vector3();
  let titleAngle = 0, lookSide = 0, shake = 0, lastCamera = '', pitchLag = 0;
  const want = new T.Vector3();
  // Shorten the boom as it backs into buildings. Sampling the block interiors
  // is much cheaper than raycasting individual panes, seats and tree branches.
  const occluders = map.blocks.filter(b=>['shops','downtown','homes'].includes(b.type));
  function clearView(s, target) {
    const dx=target.x-s.x,dz=target.z-s.z;
    const distance=Math.hypot(dx,dz);
    if(distance<3.6)return;
    for(let i=2.65;i<distance+.48;i+=.48) {
      const x=s.x+i*dx/distance,z=s.z+i*dz/distance;
      if(!occluders.some(b=>{
        const margin=b.type==='homes'?5.7:2.4;
        return x>b.x0+margin && x<b.x1-margin && z>b.z0+margin && z<b.z1-margin;
      }))continue;
      const ratio=Math.min(1,Math.max(2.76,i-.61)/distance);
      target.x=s.x+dx*ratio;target.z=s.z+dz*ratio;
      target.y=Math.max(3.18,target.y*ratio);
      return;
    }
  }
  const lookingBack = () => mode !== 'title' && (car.state.reversing || touchDrive.reversing);
  function updateCamera(dt) {
    const s = car.state, rear = lookingBack();
    if (mode==='patrol') {
      parkingCamera(false,s);
      cockpit.update(0,s,{visible:false});
      app.classList.remove('in-cockpit');
      patrol.draw();
      return;
    }
    const visible = mode !== 'title' && prefs.camera === 'hood' && !rear;
    positionCamera(dt, rear);
    parkingCamera(rear, s);
    car.root.visible = !visible && !rear;
    app.classList.toggle('in-cockpit', visible);
    cockpit.update(dt, s, { visible, reduced: prefs.motion, limit: rules.limit, rpm: s.rpm, gear: s.gear });
  }
  function positionCamera(dt, rear) {
    const s = car.state;
    const f = car.forward();
    if (mode === 'title') {
      // Frame the actual student's car and Maple Street beside the controls.
      const w = app.clientWidth, h = app.clientHeight;
      const portrait = w / h < 1.08;
      if (!prefs.motion) titleAngle += dt * 0.21;
      const theta = 0.81 + 0.048 * Math.sin(titleAngle);
      let distance = portrait ? 6 : isTouch && w/h<1.94 ? 7.95 : 7.15;
      camera.fov = portrait ? Math.max(57, 2 * Math.atan(0.48 * h / w) * 180 / Math.PI) : Math.max(39, 2 * Math.atan(0.595 * h / w) * 180 / Math.PI);
      let titleLift=.095;
      if (portrait && isTouch) {
        // The roof sign and tires fit between the copy and the paint picker.
        // Browser chrome, notches and wrapped text all change this gap.
        const title=$('titleScreen');
        const top=Math.max(title.querySelector('.lede').getBoundingClientRect().bottom,
          title.querySelector('.compact-intro').getBoundingClientRect().bottom)+9;
        const bottom=title.querySelector('.driver-options').getBoundingClientRect().top-9;
        const focal=h/(2*Math.tan(camera.fov*Math.PI/360));
        distance=U.clamp(2.5*focal/Math.max(1,bottom-top),6,11);
        const scale=focal/distance;
        const center=U.clamp(h*.405,top+.83*scale,bottom-1.65*scale);
        titleLift=.5-center/h;
      }
      camera.setViewOffset(w, h, portrait ? 0 : -w * (isTouch ? 0.239 : 0.197), portrait ? h * titleLift : -h * (isTouch ? 0.005 : 0.04), w, h);
      camera.position.set(s.x - Math.sin(theta) * distance, 2.22, s.z + Math.cos(theta) * distance);
      camera.lookAt(s.x, 1.03, s.z);
      return;
    }
    if (camera.view?.enabled) camera.clearViewOffset();
    const speed = Math.abs(s.v);
    const view = rear ? 'rear' : prefs.camera;
    const changed = lastCamera !== view;
    lastCamera = view;
    const wantFov = rear ? 78 : (camera.aspect < 1 ? 72 : 60) + (prefs.motion ? 0 : Math.min(6, speed * 0.32));
    if (Math.abs(camera.fov - wantFov) > 0.05) { camera.fov = changed ? wantFov : U.damp(camera.fov, wantFov, 2, dt); camera.updateProjectionMatrix(); }
    if (rear) return;
    let dist = 8.6 + speed * 0.06, height = 3.6 + speed * 0.02, ahead = 5, lookH = 1.3;
    if (isTouch && view==='chase' && camera.aspect>1.3) {
      dist-=.68; height-=.23; ahead=4.5; lookH=1.24;
    }
    if (view === 'far') { dist = 15; height = 7.5; ahead = 8; lookH = 0.8; }
    // A short, damped weight transfer on braking keeps the horizon stable.
    const reduced=prefs.motion;
    pitchLag = reduced ? 0 : U.damp(pitchLag, s.brakePressure*Math.min(speed/5,1) - .32*s.throttle, 6, dt);
    const ap = rules.approach;
    const glance = ap && !ap.crossed ? -s.blinker*.63*U.clamp(1-ap.dlPrev/18,0,1) : 0;
    const look = s.yaw*1.22 + glance*Math.max(0,1-Math.abs(s.yaw));
    lookSide = reduced ? 0 : U.damp(lookSide,U.clamp(look,-1.28,1.28),5,dt);
    if (view === 'hood') {
      // Left front seat. Keep the dashboard below the sightline in turns.
      camera.position.set(s.x+f.x*.42+f.z*.28,1.49-.017*pitchLag,s.z+f.z*.42-f.x*.28);
      camLook.set(s.x+f.x*30-f.z*lookSide*1.78,.89-.38*pitchLag,s.z+f.z*30+f.x*lookSide*1.78);
      camera.lookAt(camLook);
      return;
    }
    want.set(s.x-f.x*dist,height,s.z-f.z*dist);
    if (changed || camPos.distanceToSquared(want)>225 || reduced) camPos.copy(want);
    else camPos.lerp(want,1-Math.exp(-8.8*dt));
    camera.position.copy(camPos);
    camera.position.y = height + .075*pitchLag;
    clearView(s,camera.position);
    // Positive yaw here is a right turn. In the XZ plane right is (-z,x).
    camLook.set(s.x + f.x * ahead - f.z * lookSide, lookH-.086*pitchLag, s.z + f.z * ahead + f.x * lookSide);
    if (shake > 0) { shake = Math.max(0, shake - dt); camera.position.x += (Math.random() - 0.5) * shake * 0.8; camera.position.y += (Math.random() - 0.5) * shake * 0.5; }
    camera.lookAt(camLook);
  }

  // ---------- stop-ahead alert, glowing stop line, first-time coaching ----------
  const glowMat = new T.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.6, depthWrite: false, fog: false });
  const glowG = new T.PlaneGeometry(1, 1); glowG.rotateX(-Math.PI / 2);
  const glow = new T.Mesh(glowG, glowMat);
  glow.renderOrder = 3; glow.visible = false; scene.add(glow);
  const TIPS = {
    stop: 'Stop sign ahead! Slow down with S or Space and stop right at the white line. A full stop unlocks a Road Note about AI.',
    red: 'Red light! Stop at the white line. While you wait, you get an AI question. Right answers earn game credits.',
    green: 'Green light means go. Keep a steady speed and drive straight through.',
    yellow: 'Yellow light: stop if you safely can. If you are too close to stop, keep going carefully.'
  };
  function coach(kind) {
    if (isTouch) return;
    if (!P.tips) P.tips = {};
    if (P.tips[kind]) return;
    P.tips[kind] = true;
    const tip = kind === 'stop' && usesTouch() ? 'Stop sign ahead! Lift your thumb to brake at the white line. A full stop unlocks a Road Note about AI.' : TIPS[kind];
    ui.say(tip, kind === 'green' ? 'good' : 'tip', 7);
  }
  function updateAlert(guide) {
    const s = car.state, ap = rules.approach;
    let kind = null, text = '', cue=false;
    glow.visible = false;
    if (ap?.crossed && pendingGreen?.node === ap.node.id && signals.light(ap.node.id, ap.axis) !== 'green') {
      kind = 'red'; text = 'Wait for green';
    } else if (ap && !ap.crossed && (ap.kind === 'stop' || ap.kind === 'signal')) {
      const d = U.DIRS[ap.travel], line = map.stopLine(ap.node, ap.travel), f = car.frontPoint();
      const dl = (line.x - f.x) * d.x + (line.z - f.z) * d.z;
      const dist = Math.max(0, Math.round(dl / 5) * 5) + ' m';
      if (dl > -1 && dl < 55) {
        if (ap.kind === 'stop' && !ap.stoppedDone) {
          kind = 'stop'; text = dl < 9 && Math.abs(s.v) < 0.5 ? 'Hold still for a Road Note' : 'Stop sign · ' + dist;
        } else if (ap.kind === 'signal') {
          const L = signals.light(ap.node.id, ap.axis);
          if (ap.answered && L !== 'green') { kind = 'red'; text = 'Wait for the green light'; }
          else if (L === 'red') { kind = 'red'; text = 'Red light · ' + dist; }
          else if (L === 'yellow') { kind = 'yellow'; text = 'Yellow · stop if you safely can'; }
          else if (dl < 40) { kind = 'green'; text = ap.answered ? 'Green light · check both ways, then go' : 'Green light · go ahead'; }
        }
        if (kind && kind !== 'green') {
          const r = U.rightOf(d), w = ap.seg.width;
          glow.position.set(line.x + r.x * w / 4, 0.09, line.z + r.z * w / 4);
          glow.rotation.y = Math.atan2(d.x, d.z);
          glow.scale.set(w / 2 - 0.3, 1, 1.1);
          glowMat.color.setHex(kind === 'yellow' ? 0xffb020 : 0xff3b30);
          glowMat.opacity = prefs.motion ? 0.7 : 0.63 + Math.sin(performance.now() / 180) * 0.25;
          glow.visible = true;
        }
        if (isTouch && kind) {
          const speed = Math.abs(s.v);
          const liftDistance = handling.liftDistance();
          if (kind === 'green') text = 'Go';
          else if (kind === 'red' && ap.answered) text = 'Wait for green';
          else if (kind === 'yellow') text = 'Yellow · brake if safe';
          else if (speed < 0.4 && dl<12) text = dl < ap.stopRange ? 'Hold still' : 'Pull up to the line';
          else if (dl <= liftDistance) {
            cue=touchDrive.holding;
            text=cue ? 'Lift to brake' : 'Braking';
          }
          else text = (kind === 'stop' ? 'Stop sign' : 'Red light') + ' · ' + dist;
        } else if (kind && !(kind === 'red' && ap.answered)) {
          if (kind === 'stop' || kind === 'red') {
            const label = kind === 'stop' ? 'Stop sign' : 'Red light';
            const brakeAt = car.brakeDistance() + U.clamp(Math.abs(s.v) * .32 + 1, 1.3, 7);
            if (Math.abs(s.v) < 0.4) text = dl < ap.stopRange ? 'Hold still' : 'Pull closer to the line';
            else if (dl <= brakeAt && s.v > 0) { cue=true; text = label + ' · Brake now (Space)'; }
            else text = label + ' · Stop at the line · ' + dist;
          }
          coach(kind);
        }
      }
    }
    const trafficGap=isTouch ? handling.leadCar() : Infinity;
    if (ap && !ap.crossed && signals.crossing(ap.node.id) > 0) {
      kind = 'red'; text = isTouch ? 'Wait for walkers' : 'Pedestrians crossing · Wait';
    } else if (isTouch && handling.yielding && (!kind || kind==='green')) {
      kind='yellow'; text='Yielding to traffic';
    } else if (trafficGap < car.firmBrakeDistance()+3.2 && (!kind || kind==='green' || trafficGap < ap.dlPrev)) {
      kind='stop'; text=Math.abs(s.v)<.4 ? 'Wait for traffic' : touchDrive.holding ? 'Lift for traffic' : 'Braking';
    } else if (ap?.queued && kind === 'red' && Math.abs(s.v) < .4 && !ap.answered) {
      text = 'Hold behind traffic';
    }
    if (guide?.arrived && lessons.dest===lessons.DESTS.overlook && !rules.reflected) {
      kind='park'; text='Hold still for the reflection';
    } else if (isTouch && guide && !kind) {
      if (guide.icon==='◎' && guide.dist < lessons.dest.r*.6+car.brakeDistance()) {
        kind='park'; text=touchDrive.holding ? 'Lift to park' : 'Parking';
      } else if (handling.assist && lessons.plan?.exit && map.locate(s.x,s.z).overlook) {
        if (handling.turn?.kind==='loop') {kind='park'; text='Turning around';}
        else if (!handling.turn && Math.sin(s.heading)>.9) {
          kind='park'; text=s.x>=handling.loopLimit ? 'Back up to turn' : 'Tap an arrow to turn around';
        }
      }
    }
    if (lookingBack()) { glow.visible = false; kind = null; }
    if (mode==='drive' && kind && ap && !ap.cuePlayed && cue) {
      ap.cuePlayed=true;
      audio.sfx.brakeCue();
    }
    ui.setAlert(mode === 'drive' ? kind : null, text);
    if (isTouch) $('alert').classList.toggle('warn-now',text.startsWith('Lift'));
  }

  // ---------- "stuck? reset" ----------
  function resetCar() {
    if (mode !== 'drive') return;
    keys.clear();
    touchDrive.reset();
    const s = car.state;
    rules.reset(checkpoint()); pendingGreen = null; lastCamera='';lookSide=pitchLag=0;
    if (map.locate(s.x, s.z).lot) { car.place(map.spawn.x, map.spawn.z, map.spawn.heading); ui.say('Back in your parking spot. No points lost.', 'info', 3); return; }
    let best = null;
    for (const sg of map.segments) {
      if (sg === map.closedSegment) continue;
      const a = map.nodes[sg.a], b = map.nodes[sg.b], along = sg.axis === 'x';
      const lo = (along ? a.x : a.z) + map.halfAlong(a, along ? 'E' : 'S') + 8;
      const hi = (along ? b.x : b.z) - map.halfAlong(b, along ? 'W' : 'N') - 8;
      if (hi <= lo) continue;
      const q = U.clamp(along ? s.x : s.z, lo, hi);
      const px = along ? q : a.x, pz = along ? a.z : q;
      const d = Math.hypot(px - s.x, pz - s.z);
      if (!best || d < best.d) best = { sg, px, pz, d, along };
    }
    if (!best) return;
    const f = car.forward();
    const sign = best.along ? (f.x >= 0 ? 1 : -1) : (f.z >= 0 ? 1 : -1);
    const travel = best.along ? (sign > 0 ? 'E' : 'W') : (sign > 0 ? 'S' : 'N');
    const dd = U.DIRS[travel], r = U.rightOf(dd), off = best.sg.width / 4;
    car.place(best.px + r.x * off, best.pz + r.z * off, Math.atan2(dd.x, dd.z));
    ui.say('Back on the road in your lane. No points lost.', 'info', 3);
  }

  // ---------- HUD per frame ----------
  let blinkPrev = false, mapDelay = 0;
  function updateHud(dt) {
    const s = car.state;
    const mph = U.mph(Math.abs(s.v));
    const limit = rules.limit;
    ui.setSpeed(mph, limit, s.reversing || touchDrive.reversing, mph > limit + settings.speedingTolerance);
    ui.setPatrolWatch(P.patrol);
    const on = s.blinker !== 0 && (s.blinkT % 0.8) < 0.45;
    ui.setBlinker(s.blinker, on);
    if (on !== blinkPrev) { if (s.blinker) audio.sfx.tick(on); blinkPrev = on; }

    const message = roadwork.update(artTime, prefs.motion, s);
    const guide = mode === 'drive' && !steeringBlocked ? lessons.update(dt, car) : null;
    updateAlert(guide);
    touchDrive.sync(guide);
    if (message && !guide?.blocked && !lookingBack()) ui.toast(message, '#f28a26');
    if (guide) {
      const d = guide.blocked ? '' : guide.dist <= 4 ? 'Now' : (guide.dist <= 20 ? Math.round(guide.dist) : Math.round(guide.dist / 5) * 5) + ' m';
      const arrow = guide.blocked ? 'RotateCcw' : { '↰': 'CornerUpLeft', '↱': 'CornerUpRight', '↑': 'ArrowUp', '◎': 'Flag' }[guide.icon] || 'MapPin';
      // Phones get the next turn on its own in a small pill; bigger screens add the lesson title.
      const step = `<span class="obj-step"><span class="turn">${RT.icon(arrow)}</span><span class="txt">${U.escapeHtml(guide.text)}</span><em>${d}</em></span>`;
      if (!lookingBack()) ui.setObjective(isTouch ? step : `<span class="obj-title">${U.escapeHtml(lessonTitle())}</span>` + step, isReturning());
      // Let the overlook's full-stop timer finish before routing away from the reflection.
      if (guide.arrived && (lessons.dest !== lessons.DESTS.overlook || rules.reflected)) onArrive();
    }
    if (lookingBack()) ui.setObjective('<span class="obj-step">Reverse · Check behind you</span>', false);
    if (isReturning() && !prefs.motion) world.finishBeacon.userData.ring.rotation.z += dt;
    route = lessons.polyline;
    const t = totalCredits();
    ui.setCreditsBadge(t, GOAL * cats.length);
    if (!isTouch && (mapDelay -= dt) <= 0) {
      ui.drawMinimap(s, s.heading, route);
      mapDelay = 1 / 24;
    }

    if (mode === 'drive' && pendingGreen) {
      pendingGreen.since += dt;
      if (signals.light(pendingGreen.node, pendingGreen.axis) === 'green') { ui.say('Green light. Check both ways, then go.', 'good', 3); pendingGreen = null; }
      else if (pendingGreen.since > 16) pendingGreen = null;
    }
  }

  // ---------- main loop ----------
  const STEP = 1 / 60;
  function simStep(input) {
    if (mode === 'drive' && input) {
      const px = car.state.x, pz = car.state.z;
      const ap = rules.approach;
      props.step(STEP, car.state, traffic, signals, ap);
      // After an answer the signal still needs yellow and all-red time. Hold
      // the brake for an early press of the gas, never for an unearned stop.
      if (ap && !input.reverse && ((ap.answered && !ap.crossed) || pendingGreen?.node===ap.node.id) &&
          signals.light(ap.node.id,ap.axis)!=='green' && Math.abs(car.state.v)<.5) {
        input = { throttle:0, brake:1, firmBrake:true, steer:0 };
      }
      // Keep the stopped car behind the crosswalk throughout the protected phase.
      if (ap && !ap.crossed && signals.crossing(ap.node.id) > 0 && !input.reverse &&
          ap.dlPrev <= car.firmBrakeDistance() + 4.5) {
        input = { throttle: 0, brake: 1, firmBrake: true, steer: 0 };
      }
      car.update(STEP, input);
      if (ap && Math.hypot(px - ap.node.x, pz - ap.node.z) < 13) {
        ap.peakTurnLoad = Math.max(ap.peakTurnLoad || 0, Math.abs(car.state.yaw * car.state.v));
        if (car.state.bump) ap.badTurn = true;
      }
      const moving = Math.abs(car.state.v) >= 0.4;
      const hit = traffic.collide(car.state, car.state.v);
      if (hit > 0) {
        if (!car.corners(car.state.x, car.state.z, car.state.heading).every(([x, z]) => map.isDrivable(x, z))) { car.state.x = px; car.state.z = pz; }
        car.state.v *= 0.3;
        if (moving) rules.crash(hit);
      }
      if (!P.patrol.pending) rules.update(STEP);
      P.stats.distance += Math.abs(car.state.v) * STEP;
      P.stats.time += STEP;
      if (P.patrol.pending && mode==='drive') beginPatrol();
      cleanDriving(STEP);

    }
    traffic.update(STEP, car.state);
    signals.update(STEP);
  }
  let acc = 0, last = performance.now(), lastDraw = -Infinity, lastMode = '', dirty = true;
  window.addEventListener('resize', () => { dirty = true; });
  document.addEventListener('visibilitychange', () => { last = performance.now(); dirty = true; });
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    if (mode === 'drive' && !steeringBlocked) openPause();
    $('saveState').textContent = 'Graphics interrupted. Wait for the picture to return.';
  });
  canvas.addEventListener('webglcontextrestored', () => { dirty = true; saveStatus(storageOK); });
  let artTime = 0, fpsT = 0, fpsFrames = 0, fps = null;
  renderer.info.autoReset = false;
  function render() {
    renderer.info.reset();
    updateCoachwork();
    world.updateArt(camera, artTime, sky.sunDir);
    traffic.updateLights();
    world.reflect(renderer, camera);
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const idle = mode==='patrol' ? patrol.settled : (mode !== 'drive' && mode !== 'title') || steeringBlocked;
    // Keep the last 3D frame beneath a dialog. HTML still animates and accepts input.
    if (document.hidden || (!dirty && mode === lastMode &&
      (idle || (mode === 'title' && (prefs.motion || now - lastDraw < 1000 / 30 - 1))))) {
      if (idle || document.hidden || prefs.motion) last = now;
      return;
    }
    if (lastMode !== mode) { last = now; fpsT = fpsFrames = 0; }
    lastMode = mode; lastDraw = now; dirty = false;
    const elapsed = Math.max(0, (now - last) / 1000);
    const dt = Math.min(0.1, elapsed);
    last = now;
    if (mode==='patrol') patrol.advance(dt);
    if ((mode === 'drive' && !steeringBlocked) || mode === 'title') {
      acc += dt;
      let steps = 0;
      while (acc >= STEP && steps < 6 && (mode==='drive' || mode==='title')) {
        acc -= STEP; steps++;
        simStep(mode === 'drive' ? readInput() : null);
      }
      if (steps >= 6) acc = 0;
    }
    if (mode !== 'drive') { audio.setEngine(0, 0, false); ui.setAlert(null); glow.visible = false; }
    world.updateLamps(signals.light);
    if (!idle && mode === 'drive') audio.setEngine(car.state.v, car.state.throttle, true, car.state, traffic.cars);
    if (mode === 'drive') updateHud(dt);
    updateCamera(dt);
    if (!prefs.motion && !idle) artTime += dt;
    const sd = sky.sunDir;
    const fx = car.state.x, fz = car.state.z;
    world.sun.position.set(fx + sd.x * 200, sd.y * 200, fz + sd.z * 200);
    world.sun.target.position.set(fx, 0, fz);
    sky.update(dt, camera.position);
    props.update(dt, camera.position,prefs.motion);
    const skyTarget = mode === 'title' ? 0.57 : Math.min(1, (P.hours + (P.complete ? 0.6 : 0)) / HOURS);
    skyT = U.damp(skyT, skyTarget, 0.6, dt);
    sky.setTime(skyT);
    const dusk = U.clamp((skyT - 0.78) / 0.2, 0, 1);
    world.setDusk(dusk, skyT);
    car.setDusk(dusk);
    render();

    if (mode === 'drive') {
      saveT += dt;
      if (saveT > 10) { saveT = 0; save(); }
      // keep it smooth on slower machines
      fpsT += elapsed; fpsFrames++;
      if (fpsT > 4) {
        fps = fpsFrames / fpsT; fpsT = 0; fpsFrames = 0;
        if (fps < 40 && composer) {
          for (const pass of composer.passes) pass.dispose();
          composer.dispose();
          composer = null;
        } else if (fps < 32 && world.sun.castShadow) {
          world.sun.castShadow = false;
          renderer.shadowMap.enabled = false;
        } else if (fps < 30 && renderer.getPixelRatio() > 1) {
          renderer.setPixelRatio(1);
          resize();
        }
      }
    } else { fpsT = 0; fpsFrames = 0; }
  }
  placeAtStart();
  motionSettings();
  requestAnimationFrame(frame);

  // a quality change reloads the page; jump straight back in
  if (location.hash === '#resume' && saved) {
    history.replaceState(null, '', location.pathname + location.search);
    if (isTouch) $('resumeBtn').focus(); else startDrive(true);
  } else if (cockpitDemo) {
    startDrive(!!saved);
    if (mode === 'drive') ui.toast('Cockpit test drive · This tab only', '#34e2ff');
  }

  // expose for debugging / testing in the browser console
  window.__rt = {
    map, car, signals, traffic, rules, ui, lessons, sky, handling, touchDrive, skyNow(t) { skyT = t; sky.setTime(t); }, get progress() { return P; }, get mode() { return mode; },
    get patrolPhase() { return mode==='patrol' ? patrol.phase : null; },
    get graphics() {
      const { calls, triangles } = renderer.info.render;
      return { tier: prefs.quality, mapleStreet: !!world.upgradedBlock, fps, calls, triangles,
        shadows: renderer.shadowMap.enabled, bloom: !!composer, pixelRatio: renderer.getPixelRatio(),
        pedestrians: props.active, pedestrianLooks: props.riggedLooks, foliage: { ...world.foliage.stats } };
    },
    // Test hook: advance the simulation without relying on animation frames.
    // input is {throttle, reverse, brake, steer} or a function (t) => input. Stops early if a card opens.
    sim(seconds, input, draw = true) {
      const n = Math.round(seconds / STEP);
      if (mode==='patrol') {
        for(let k=0;k<n;k++) patrol.advance(STEP);
      } else {
        for (let k = 0; k < n && mode === 'drive'; k++) simStep(typeof input === 'function' ? input(k * STEP) : input);
      }
      world.updateLamps(signals.light);
      if (mode!=='patrol') updateHud(Math.max(STEP, seconds));
      if (draw) { updateCamera(1); render(); }
      return { x: +car.state.x.toFixed(1), z: +car.state.z.toFixed(1), v: +car.state.v.toFixed(2), heading: +car.state.heading.toFixed(2), mode };
    }
  };
};

// Load the Blender models first; if anything goes wrong, play with the built-in shapes.
(function () {
  // Use separate storage for the optional cockpit preview, including quality
  // reloads. If tab storage is blocked, never fall back to a player's save.
  const cockpitDemo = new URLSearchParams(location.search).get('demo') === 'cockpit';
  let saved = {}, store = null;
  try {
    store = cockpitDemo ? window.sessionStorage : RT.U.safeStorage();
    saved = JSON.parse(store?.getItem('aiRoadTest.permitDrive.prefs')) || {};
  } catch (e) { /* storage unavailable */ }
  if (cockpitDemo) saved = {steer:'touch', camera:'hood', ...saved};
  const onTouch = window.matchMedia?.('(pointer: coarse)').matches;
  const tier = ['high', 'normal', 'low'].includes(saved.quality) ? saved.quality : (onTouch ? 'normal' : 'high');
  const go = () => RT.startGame({ ...saved, quality: tier }, store, cockpitDemo);
  const p = RT.loadAssets ? RT.loadAssets(tier) : Promise.resolve(null);
  p.then(go, (e) => { console.warn('Model loading failed, using simple shapes.', e); RT.ASSETS = null; go(); });
})();
