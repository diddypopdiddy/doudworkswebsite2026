/* Data rules shared by live drives, older saves and the local regression tests.
   The sixth hour belongs to the signed log. Extra destinations have their own counter. */
RT.createProgress = function (categories, goal, questions, notes, reflections) {
  const hours = 6;
  const question = new Map(questions.map(q => [q.id, q]));
  const ids = list => new Set(list.map(item => item.id));
  const noteIds = ids(notes), reflectionIds = ids(reflections);
  const count = (value, max = 1e7) => Number.isFinite(value) ? Math.max(0, Math.min(Math.floor(value), max)) : 0;
  const list = value => Array.isArray(value) ? value : [];
  const known = (value, allowed) => [...new Set(list(value).filter(id => allowed.has(id)))];
  const nickname = value => typeof value === 'string' ? value.trim().slice(0, 28) : '';
  const total = p => categories.reduce((n, c) => n + Math.min(goal, p.credits[c.id]), 0);
  const complete = p => categories.every(c => p.credits[c.id] >= goal);
  const returning = p => complete(p) && p.hours === hours - 1 && !p.finished;
  const patrolState = () => ({ misses: [], faults: [], lastFault: null, clean: 0, pending: null });
  const incident = key => typeof key === 'string' && Object.hasOwn(window.ROAD_TEST_INCIDENTS || {}, key);
  // Contacts in a single scrape or crash still affect the driving score, but
  // they should not count as three separate reasons to pull somebody over.
  function dispatch(p, kind, topic = null) {
    const a = p.patrol;
    if (a.pending) return;
    a.pending = {kind, topic, faults:kind === 'driving' ? a.faults.slice() : [],
      variant: p.stats.patrolStops % 3, flip: Math.random() < .5, parked:false, answer:null};
    a.misses = []; a.faults = []; a.lastFault = null; a.clean = 0;
    p.stats.patrolStops++;
  }
  function fault(p, type) {
    const a = p.patrol;
    if (!incident(type) || a.pending) return;
    a.clean = 0;
    if (a.lastFault !== null && p.stats.time - a.lastFault < 4-1e-8) return;
    a.lastFault = p.stats.time;
    a.faults.push(type);
    if (a.faults.length === 3) dispatch(p, 'driving');
  }
  function driveClean(p,dt) {
    const a=p.patrol;
    if (a.pending || !Number.isFinite(dt) || dt<=0) return false;
    a.clean+=dt;
    if(a.clean<45-1e-8) return false;
    a.clean=0;
    a.lastFault=null;
    a.faults=[];
    return true;
  }
  function answerPatrol(p, correct) {
    const stop = p.patrol.pending;
    if (!stop || stop.kind === 'red' || !stop.parked || stop.answer !== null || typeof correct!=='boolean') return false;
    stop.answer = correct;
    p.stats.roadsideChecks++;
    if (correct) p.stats.roadsideCorrect++;
    return true;
  }
  function restorePatrol(p, data) {
    if (!data || p.finished) return;
    const a = p.patrol;
    a.misses = [...new Set(list(data.misses).filter(n => Number.isInteger(n) && n > 0 &&
      n <= p.answered && p.answered - n < 4))].slice(-2);
    a.faults = list(data.faults).filter(incident).slice(-2);
    if (a.faults.length && Number.isFinite(data.lastFault)) a.lastFault = Math.max(0, Math.min(data.lastFault, p.stats.time));
    if (Number.isFinite(data.clean)) a.clean = Math.min(45, Math.max(0, data.clean));
    const stop = data.pending;
    if (!stop || p.checkpoint?.pending) return;
    const faults = list(stop.faults).filter(incident).slice(-3);
    const topic = categories.find(c => c.id === stop.topic)?.id;
    if (stop.kind === 'red' || (stop.kind === 'answers' && topic) || (stop.kind === 'driving' && faults.length === 3)) {
      const answer=stop.kind!=='red' && typeof stop.answer==='boolean' ? stop.answer : null;
      Object.assign(a,patrolState());
      a.pending = {kind:stop.kind, topic:stop.kind==='answers' ? topic : null, faults:stop.kind==='driving' ? faults : [],
        variant:count(stop.variant,2), flip:stop.flip === true, parked:stop.parked===true || answer!==null, answer};
      if(stop.kind==='red') {
        p.redWarning=false;
        a.pending.cost=count(stop.cost,10);
      }
    }
  }
  function fresh(name) {
    return {
      v: 1, name: nickname(name), credits: Object.fromEntries(categories.map(c => [c.id, 0])),
      usedQ: [], missed: [], answered: 0, firstTry: 0, firstTryAsked: 0, lastCat: null,
      byTopic: Object.fromEntries(categories.map(c => [c.id, {asked: 0, correct: 0}])),
      seenNotes: [], noteCursor: 0, seenRefl: [], score: 100, extraStops: 0,
      hours: 0, tips: {}, checkpoint: null, signedAt: null, redWarning: false, patrol:patrolState(),
      stats: { patrolStops:0, roadsideChecks:0, roadsideCorrect:0, perfectStops: 0, cleanBonus: 0, redStops: 0, fullStops: 0, redRun: 0, rolled: 0, speeding: 0, wrongSide: 0, crashes: 0, curbs: 0, turns: 0, signaled: 0, distance: 0, time: 0, questions: 0, correct: 0, reflections: 0 },
      complete: false, finished: false, freeDrive: false
    };
  }
  function restore(raw) {
    if (!raw || raw.v !== 1 || !raw.credits || typeof raw.credits !== 'object' || !raw.stats || typeof raw.stats !== 'object') return null;
    const p = fresh(raw.name);
    for (const c of categories) p.credits[c.id] = count(raw.credits[c.id], goal);
    p.complete = complete(p);
    p.finished = raw.finished === true && p.complete && count(raw.hours) >= hours;
    p.hours = p.finished ? hours : count(raw.hours, hours - 1);
    p.extraStops = Math.max(count(raw.extraStops), count(raw.hours) - p.hours);
    if (RT.roadworkSites?.includes(raw.roadwork)) p.roadwork = raw.roadwork;
    p.score = count(raw.score ?? 100, 100);
    // Counts logged by older versions never issued a warning.
    p.redWarning = raw.redWarning === true && !p.finished;
    for (const key of Object.keys(p.stats)) {
      const val = raw.stats[key];
      p.stats[key] = ['distance', 'time'].includes(key) && Number.isFinite(val) ? Math.max(0, val) : count(val);
    }
    p.answered = count(raw.answered, p.stats.questions);
    p.firstTryAsked = count(raw.firstTryAsked, p.answered);
    p.firstTry = count(raw.firstTry, p.firstTryAsked);
    let asked = 0, correct = 0;
    for (const c of categories) {
      const topic = p.byTopic[c.id], data = raw.byTopic?.[c.id];
      topic.asked = count(data?.asked, p.firstTryAsked);
      topic.correct = count(data?.correct, topic.asked);
      asked += topic.asked;
      correct += topic.correct;
    }
    // Older saves only have the overall result. Never guess a student's topic results.
    if (asked !== p.firstTryAsked || correct !== p.firstTry) p.byTopic = null;
    p.usedQ = known(raw.usedQ, question);
    p.lastCat = categories.find(c => c.id === raw.lastCat)?.id || null;
    for (const m of list(raw.missed)) {
      const q = question.get(m?.id);
      if (q && !p.missed.some(item => item.id === q.id)) p.missed.push({ id: q.id, cat: q.category, at: count(m.at, p.answered) });
    }
    p.seenNotes = known(raw.seenNotes, noteIds);
    p.seenRefl = known(raw.seenRefl, reflectionIds);
    p.noteCursor = count(raw.noteCursor);
    for (const k of ['green','red','yellow','stop']) if (raw.tips?.[k] === true) p.tips[k] = true;
    const cp = raw.checkpoint;
    if (cp && [cp.x,cp.z,cp.heading].every(Number.isFinite) && Math.abs(cp.heading) <= Math.PI) {
      p.checkpoint = { x: cp.x, z: cp.z, heading: cp.heading, cleared: typeof cp.cleared === 'string' ? cp.cleared.slice(0, 12) : null,
        reflected: cp.reflected === true };
      if (!p.finished && !p.checkpoint.cleared && question.has(cp.pending?.id) && typeof cp.pending.key === 'string') {
        p.checkpoint.pending = { key: cp.pending.key.slice(0,12), id: cp.pending.id };
      }
    }
    if (p.finished && typeof raw.signedAt === 'string' && Number.isFinite(Date.parse(raw.signedAt))) p.signedAt = raw.signedAt;
    p.stats.roadsideChecks = Math.min(p.stats.patrolStops, p.stats.roadsideChecks);
    p.stats.roadsideCorrect = Math.min(p.stats.roadsideChecks, p.stats.roadsideCorrect);
    restorePatrol(p, raw.patrol);
    return p;
  }
  function recordAnswer(p, q, correct, retry) {
    p.answered++;
    p.stats.questions++;
    if (correct) p.stats.correct++;
    if (!p.usedQ.includes(q.id)) {
      p.usedQ.push(q.id);
      if (!retry) {
        p.firstTryAsked++;
        if (correct) p.firstTry++;
        if (p.byTopic) {
          const t = p.byTopic[q.category];
          t.asked++;
          if (correct) t.correct++;
        }
      }
    }
    p.lastCat = q.category;
    p.missed = p.missed.filter(m => m.id !== q.id);
    if (!correct) p.missed.push({id: q.id, cat: q.category, at: p.answered});
    // Include this answer in a five-question window. Only keep the last
    // four positions afterwards, since the oldest then expires.
    const a = p.patrol;
    if (!correct) a.misses.push(p.answered);
    if (a.misses.length >= 3) dispatch(p, 'answers', q.category);
    a.misses = a.misses.filter(n => p.answered - n < 4);
  }
  function runRed(p) {
    const pulledOver = p.redWarning;
    p.redWarning = !pulledOver;
    p.patrol.clean = 0;
    const cost = p.freeDrive ? 0 : Math.min(p.score, 10);
    if (pulledOver && !p.patrol.pending) {
      dispatch(p, 'red');
      p.patrol.pending.cost = cost;
    }
    if (!p.freeDrive) {
      p.stats.redRun++;
      p.score -= cost;
    }
    return { pulledOver, cost };
  }
  function arrive(p) {
    if (p.hours < hours - 1 && !p.finished) { p.hours++; return true; }
    if (!returning(p)) p.extraStops++;
    return false;
  }
  function sign(p) {
    if (!returning(p)) return false;
    p.hours = hours;
    p.finished = true;
    p.signedAt = new Date().toISOString();
    return true;
  }
  return { fresh, restore, recordAnswer, runRed, fault, driveClean, answerPatrol, patrolState, total, complete, returning, arrive, sign, hours };
};
