/* Roadside reports. Use only game events and the fictional teaching deck.
 * The script builder uses this same function to package the spoken lines. */
RT.patrolReport = function(stop) {
  const incidents = window.ROAD_TEST_INCIDENTS;
  const {kind, faults, topic, variant, flip} = stop;
  if (kind === 'red') {
    const {title,lead,detail} = RT.narration.trafficStop(true);
    return {title, lead, detail, read:RT.narration.violation(true)};
  }
  let exercise, lead, tip;
  if (kind === 'driving') {
    const last = incidents[faults.at(-1)];
    const absent = Object.keys(incidents).filter(key => !faults.includes(key));
    lead = 'Three driving mistakes since your last clean stretch.';
    tip = last.tip;
    exercise = {
      label:'Patrol log', line:faults.map(key => incidents[key].label).join(' • '),
      ask:'AI wrote up your stop. Cross out the claim missing from the log.',
      fix:incidents[absent[variant % absent.length]].claim,
      other:last.claim,
      why:'The log is your source. AI can add a detail that sounds real even when there is no record of it.'
    };
  } else {
    const deck = window.ROAD_TEST_REPAIRS[topic];
    exercise = deck[variant % deck.length];
    lead = 'Three missed AI questions. Let’s try a quick fix.';
  }
  const cat = window.ROAD_TEST_CATEGORIES.find(c => c.id === (topic || 'verification'));
  const {label,line,ask,fix,other,why} = exercise;
  const options = flip ? [other,fix] : [fix,other];
  const sentence = s => /[.?!]$/.test(s) ? s : s + '.';
  const record = kind === 'driving' ? faults.map(key=>sentence(incidents[key].label)) : [label + '. ' + line];
  const read = [lead,...(tip ? [tip] : []),...record,ask,...options.flatMap((s,k)=>['Option '+(k+1)+'.',sentence(s)])];
  const feedback = [stop.answer ? 'Correct.' : (kind === 'driving' ? 'Cross out this claim.' : 'The best answer is'),sentence(fix),why];
  return {title:cat.label,lead,tip,label,line,ask,options,fix,why,read,feedback};
};

// The two assisted controls work with taps, mouse, keyboard or a switch.
// The normal simulation stays suspended until the report is put away.
RT.createPatrol = function({scene,ui,audio,progress,prefs,mobile,save,onLeave,invalidate}) {
  const $=ui.$, esc=RT.U.escapeHtml, icon=RT.icon;
  const layer=$('patrolLayer'), report=$('patrolSheet'), cue=$('patrolCue');
  let drive,stop,phase,time,age,signalTime,brakeTime;
  function stage(value) {
    invalidate();
    phase=value; age=0; layer.dataset.phase=phase;
    $('patrolView').textContent=phase==='signal'?'Rear view':phase==='report'?'':'Curbside';
  }
  function begin(p,ap,resume) {
    drive=p;stop=p.patrol.pending;
    const site=scene.start(ap);
    $('patrolStreet').textContent='Unit 07  ·  '+site.seg.name;
    time=0;signalTime=Infinity;brakeTime=Infinity;
    $('hud').hidden=$('hud').inert=true;
    layer.hidden=false;cue.hidden=false;report.hidden=true;
    if (resume && stop.parked) {
      signalTime=brakeTime=-4;
      showReport(); age=4;
    } else {
      stage('signal');
      if (!resume) audio.sfx.pullOver();
      const reason=stop.kind==='red'?'Second red light':stop.kind==='answers'?'Three missed questions':'Three driving mistakes';
      cue.innerHTML='<div><span class="patrol-kicker">'+reason+'</span><b>Pull over to the right</b></div>'+
        '<button class="patrol-act" id="patrolSignal">'+icon('CornerUpRight')+'Signal right'+(mobile?'':'<kbd>E</kbd>')+'</button>';
      $('patrolSignal').onclick=signal;
      $('patrolSignal').focus({preventScroll:true});
    }
  }
  function signal() {
    if(phase!=='signal')return;
    signalTime=time;stage('brake');
    audio.sfx.tick();
    cue.innerHTML='<div><span class="patrol-kicker">Right signal on</span><b>Stop at the curb</b></div>'+
      '<button class="patrol-act" id="patrolBrake">'+icon('CirclePause')+'Brake'+(mobile?'':'<kbd>Space</kbd>')+'</button>';
    $('patrolBrake').onclick=brake;
    $('patrolBrake').focus({preventScroll:true});
  }
  function brake() {
    if(phase!=='brake')return;
    brakeTime=time;stage('parking');
    cue.innerHTML='<div><span class="patrol-kicker">Signal on · Braking</span><b>Pulling over…</b></div>';
    if(prefs.motion)showReport();
  }
  function showReport() {
    stage('report');
    if (!stop.parked) {stop.parked=true;save();}
    cue.hidden=true;report.hidden=false;
    renderReport();
    audio.sfx.radio();
  }
  function renderReport() {
    invalidate();
    const doc=RT.patrolReport(stop);
    const red=stop.kind==='red', driving=stop.kind==='driving';
    const answered=stop.answer!==null;
    const label=red?'Traffic notice':driving?'Check the report':'Roadside practice';
    const title=red?'Pulled over':answered?(stop.answer?'Good catch!':'Here’s the fix'):doc.title;
    const next=red?'Return to Permit Office':'Back to the road';
    const serial=String(drive.stats.patrolStops).padStart(2,'0');
    const hero='<header><div><span class="patrol-kicker">'+label+' · '+serial+'</span>'+
      '<h2 id="reportTitle" tabindex="-1">'+esc(title)+'</h2></div><div id="patrolListen"></div></header>';
    let html;
    if(red) {
      html='<p class="patrol-lead">'+esc(doc.lead)+'</p><p class="patrol-record">'+esc(doc.detail)+'</p>';
    } else if(!answered) {
      html='<p class="patrol-lead">'+esc(doc.lead)+'</p>'+
        (doc.tip?'<p class="patrol-tip">'+esc(doc.tip)+'</p>':'')+
        '<div class="patrol-record"><small>'+esc(doc.label)+'</small>'+esc(doc.line)+'</div>'+
        '<p class="patrol-ask">'+esc(doc.ask)+'</p>'+
        '<div class="patrol-choices">'+doc.options.map((s,i)=>'<button class="patrol-choice" data-index="'+i+'"><span>'+(i+1)+'</span>'+esc(s)+'</button>').join('')+'</div>';
    } else {
      const action=driving?'Cross out':stop.answer?'Your fix':'Best choice';
      html=(driving?'<div class="patrol-record"><small>'+esc(doc.label)+'</small>'+esc(doc.line)+'</div>':'')+
        '<div class="patrol-record corrected"><small>'+esc(action)+'</small>'+
        (driving?'<s>'+esc(doc.fix)+'</s>':esc(doc.fix))+'</div>'+
        '<p class="patrol-why">'+esc(doc.why)+'</p>';
    }
    const close=red||answered;
    const points=stop.cost?'−'+stop.cost+' driving '+(stop.cost===1?'point':'points')+' · ':'';
    report.innerHTML=hero+'<div class="patrol-body">'+html+
      (close?'<button class="patrol-act" id="patrolContinue">'+next+icon('ArrowRight')+'</button>':'')+'</div>'+
      '<footer>'+icon('ShieldCheck')+(red?points+'Progress kept':'Practice only · No credits lost')+'</footer>';
    ui.addReadAloud(()=>answered&&!red?doc.feedback:doc.read,$('patrolListen'));
    for (const b of report.querySelectorAll('.patrol-choice')) {
      b.onclick=()=>choose(doc.options[+b.dataset.index]===doc.fix);
    }
    if (close) $('patrolContinue').onclick=leave;
    report.scrollTop=0;
    $('reportTitle').focus({preventScroll:true});
  }
  function choose(correct) {
    if (phase!=='report' || !progress.answerPatrol(drive,correct)) return;
    ui.stopSpeaking();
    save();
    if(correct)audio.sfx.correct();else audio.sfx.note();
    renderReport();
  }
  function leave() {
    if(phase!=='report' || (stop.kind!=='red' && stop.answer===null))return;
    ui.stopSpeaking();
    const site=scene.end(),kind=stop.kind;
    stage('off');
    layer.hidden=true;report.hidden=true;
    report.replaceChildren();cue.replaceChildren();
    drive.patrol.pending=null;
    onLeave(site,kind);
  }
  function key(e) {
    if (e.code==='Tab')return;
    if (e.repeat) {e.preventDefault();return;}
    const activate=['Enter','Space','NumpadEnter'].includes(e.code);
    if (activate && e.target?.closest('.read-btn,.patrol-choice')) return;
    if(phase==='signal' && (e.code==='KeyE' || activate)) {e.preventDefault();signal();}
    else if(phase==='brake' && (activate || e.code==='KeyS' || e.code==='ArrowDown')) {e.preventDefault();brake();}
    else if(phase==='report'){
      if (/^(Digit|Numpad)[12]$/.test(e.code)) {
        e.preventDefault();
        report.querySelectorAll('.patrol-choice')[Number(e.code.slice(-1))-1]?.click();
      } else if(activate) {e.preventDefault();$('patrolContinue')?.click();}
    }
  }
  function advance(dt) {
    time+=dt;age+=dt;
    if(phase==='brake' && age>=2.4) brake(); // help a hesitant driver without a penalty
    else if(phase==='parking' && age>=2.2) showReport();
  }
  function draw() {scene.draw({phase,time,age,signalTime,brakeTime,reduced:prefs.motion,report});}
  return {begin,advance,draw,key,get phase(){return phase;},get settled(){return (prefs.motion && phase!=='brake') || (phase==='report' && age>3.6);}};
};
