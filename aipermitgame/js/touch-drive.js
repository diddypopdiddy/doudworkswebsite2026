/* Two independent thumbs, or one contact anywhere on the road. Each
 * finger keeps its role until release, even when it slides over a menu.
 * The only throttle is a live, captured contact. No sticky gas. */
RT.createTouchDrive = function (surface, car, tilt, handling, canDrive, onStart, audio) {
  const $=id=>document.getElementById(id), clamp=RT.U.clamp;
  const left=$('driveLeft'), right=$('driveRight'), wheel=$('wheelPad');
  const hub=$('steeringWheel'), hint=$('turnHint'), dot=$('roadContact');
  const go=$('gasPedal'), stop=$('footBrake'), gear=$('quickShift'), reverse=$('reverseBtn');
  const signals=[$('signalLeftBtn'),$('signalRightBtn')];
  const app=$('app');
  let gas=null, brake=null, hand=null, active=false, reversing=false;
  let lastWheel=0, lastTilt=0, shown=0, highlighted=0, armed=0;
  const sideways=()=>app.classList.contains('sideways');
  const at=e=>sideways() ? {x:e.clientY,y:app.clientHeight-e.clientX} : {x:e.clientX,y:e.clientY};
  const toggle=(el,name,on)=>{if(el.classList.contains(name)!==on)el.classList.toggle(name,on);};
  const finger=(e,role)=>{
    const origin=at(e);
    return {id:e.pointerId,el:e.currentTarget,role,origin,steer:0,boost:0,swiped:false,
      span:clamp(app.clientWidth*.123,43,77)};
  };
  function hold(e) {
    if (!canDrive() || e.button!==0) return false;
    e.preventDefault();
    // A physically released pointer can race a delayed event on a busy frame.
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {return false;}
    active=true; onStart();
    return true;
  }
  function pressed(el,v){toggle(el,'held',v);}
  function down(e) {
    const el=e.currentTarget;
    if (el===go || el===surface) {
      if(gas || brake || el===surface && !['touch','pen'].includes(e.pointerType) || !hold(e))return;
      gas=finger(e,el===surface?'road':'pedal');
      pressed(go,true);
      if(gas.role==='road' && tilt.state!=='ready'){
        dot.style.left=gas.origin.x+'px';dot.style.top=gas.origin.y+'px';
        dot.style.setProperty('--slide','0px');dot.classList.add('active');
      } else if(el===go)audio.sfx.press?.();
    } else if(el===stop) {
      if(brake || !hold(e))return;
      brake=finger(e,'brake');pressed(stop,true);
      // A brake press takes precedence. Lifting it cannot restart a still-held pedal.
      if(gas) release(gas.id);
      audio.sfx.press?.();
    } else {
      if(hand || !hold(e))return;
      hand=finger(e,el===wheel?'wheel':'arrow');
      pressed(el,true);
      if(el===wheel) {
        handling.cancelTurn();
      } else {
        const side=el===left?-1:1;
        if(reversing || !handling.requestTurn(side))hand.steer=side;
        else hand.role='turn';
      }
    }
  }
  function move(e) {
    const g=hand?.id===e.pointerId?hand:gas?.id===e.pointerId?gas:null;
    if(!g)return;
    if(!canDrive()){cancel();return;}
    const p=at(e), dx=p.x-g.origin.x, dy=g.origin.y-p.y;
    if(g.role==='pedal') {
      g.boost=reversing?0:clamp((dy-35)/62,0,1);
      toggle(go,'boost',g.boost>.15);
      return;
    }
    if(g.role==='wheel' || g.role==='road' && tilt.state!=='ready') {
      const strength=clamp((Math.abs(dx)-5)/(g.span-5),0,1);
      g.steer=Math.sign(dx)*strength**1.28;
      if(g.role==='wheel') {
        if(strength>.1)handling.cancelTurn();
      } else {
        dot.style.setProperty('--slide',clamp(dx,-36,36)+'px');
        if(strength<.2)g.swiped=false;
        if(!hand && !reversing && !g.swiped && strength>.84 && handling.assist) {
          g.swiped=true;
          const dir=Math.sign(dx);
          if(handling.turn?.side===dir || handling.requestTurn(dir))g.picked=true;
        }
        if(g.picked) {
          if(strength<.2)g.picked=false;
          else g.steer=0;
        }
      }
    }
  }
  function release(id) {
    if(gas?.id===id){gas=null;pressed(go,false);go.classList.remove('boost');dot.classList.remove('active');}
    if(brake?.id===id){brake=null;pressed(stop,false);}
    if(hand?.id===id){pressed(hand.el,false);hand=null;}
  }
  function cancel() {
    for(const g of [gas,brake,hand])if(g)release(g.id);
    lastTilt=0;
  }
  for(const el of [surface,go,stop,left,right,wheel]){
    el.addEventListener('pointerdown',down);
    el.addEventListener('pointermove',move);
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      el.addEventListener(type,e=>release(e.pointerId));
    el.addEventListener('contextmenu',e=>{if(canDrive())e.preventDefault();});
  }
  surface.addEventListener('touchstart',e=>{if(canDrive())e.preventDefault();},{passive:false});
  // Keyboard and switch clicks on the turn buttons.
  for(const [el,side] of [[left,-1],[right,1],[wheel,0]])el.addEventListener('click',e=>{
    if(e.detail || !canDrive())return;
    active=true;
    if(!side)handling.cancelTurn();
    else if(!reversing)handling.requestTurn(side);
  });
  function setReverse(v) {
    reversing=v;
    for(const el of [gear,reverse]){
      el.setAttribute('aria-pressed',String(v));
      el.setAttribute('aria-label',v?'Shift to drive':'Shift to reverse');
    }
    reverse.textContent=v?'Shift to drive':'Shift to reverse';
    go.querySelector('b').textContent=v?'Back':'Go';
    go.setAttribute('aria-label',v?'Hold to reverse. Release to stop.':'Hold to drive. Release to brake.');
    toggle(go,'back',v);
  }
  const canShift=()=>!gas && !hand && Math.abs(car.state.v)<.05;
  for (const b of [gear,reverse]) b.addEventListener('click',e=>{
    if(!canShift() || b===gear&&!canDrive())return;
    if(b===gear && e.detail){
      // Aim for D or R directly. Keep the center seam and keyboard activation
      // as a single toggle so the control still has a broad target.
      const box=gear.getBoundingClientRect();
      const at=sideways() ? (e.clientY-box.top)/box.height : (e.clientX-box.left)/box.width;
      if(at<.41 && !reversing || at>.59 && reversing)return;
    }
    active=true;
    handling.reset();
    setReverse(!reversing);
    audio.sfx.shift?.();
  });
  signals.forEach((el,i)=>el.addEventListener('click',()=>{
    const dir=i?-1:1, off=car.state.blinker===dir;
    handling.cancelTurn();
    if(!off)car.setBlinker(dir);else if(car.state.blinker===dir)car.setBlinker(dir);
  }));
  function sync(guide) {
    const disabled=!canShift();
    if (reverse.disabled!==disabled) reverse.disabled=disabled;
    if (gear.disabled!==disabled) gear.disabled=disabled;
    const dir=car.state.blinker;
    if(dir!==shown){
      shown=dir;
      signals.forEach((el,i)=>el.setAttribute('aria-pressed',String(dir===(i?-1:1))));
    }
    const angle=Math.round(car.state.steer / car.maxWheelAngle(Math.abs(car.state.v))*90);
    if(angle!==lastWheel){lastWheel=angle;hub.style.transform='rotate('+angle+'deg)';}
    if(!app.classList.contains('touch-layout'))return;
    const chosen=handling.turn?.side||0;
    const possible=(!reversing && !chosen) ?
      (handling.opening(-1)?1:0) + (handling.opening(1)?2:0) : 0;
    const aim=guide?.icon==='↰'?-1:guide?.icon==='↱'?1:0;
    const suggested=!chosen && aim && guide.dist<35 && (possible & (aim<0?1:2)) ? aim:0;
    const blink=car.state.blinker && car.state.blinkT%0.8<.45;
    const key=[possible,chosen,suggested,blink,dir,reversing,tilt.state,handling.assist].join();
    if(key!==highlighted) {
      highlighted=key;
      for(const [el,side,bit] of [[left,-1,1],[right,1,2]]){
        toggle(el,'available',!!(possible&bit));
        toggle(el,'suggested',suggested===side);
        toggle(el,'chosen',chosen===side);
        toggle(el,'blinking',!!blink && dir===-side);
        el.setAttribute('aria-pressed',String(chosen===side));
        const name=side<0?'left':'right';
        el.setAttribute('aria-label',chosen===side?'Cancel '+name+' turn':(possible&bit?'Signal and turn ':'Steer ')+name);
      }
      const msg=chosen?(chosen<0?'Left turn':'Right turn'):
        suggested?(suggested<0?'Tap left':'Tap right'):
        reversing?'Reverse':tilt.state==='ready'?'Tilt':'Steer';
      if (hint.textContent!==msg)hint.textContent=msg;
      toggle(hint,'selected',!!chosen);
      toggle(hint,'guide',!!suggested);
      if(chosen!==armed){armed=chosen;if(chosen)audio.sfx.press?.();}
    }
  }
  function reset() {cancel();handling.reset();active=false;setReverse(false);}
  function read(dt=1/60) {
    if(!active && tilt.state!=='ready')return null;
    let steer=hand?.steer ?? gas?.steer ?? 0;
    if(!hand && tilt.state==='ready') {
      lastTilt=RT.U.damp(lastTilt,tilt.read(),14,dt);
      steer=Math.abs(lastTilt)<.01?0:lastTilt;
    }
    return handling.update({gas:!!gas,brake:!!brake,reverse:reversing,steer,boost:gas?.boost||0},dt);
  }
  return {read,cancel,reset,sync,get active(){return active;},get reversing(){return reversing;},
    get holding(){return !!gas;},get braking(){return !!brake;}};
};
