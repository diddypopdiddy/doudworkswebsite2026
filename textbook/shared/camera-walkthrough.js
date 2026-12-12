/* One physical action at a time. The lab supplies the same camera, controls,
   recorded practice sound, transport and scene engine used by free practice. */
(() => {
  'use strict';
  const T = window.Textbook, el = T.el;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const url = file => T.mediaURL({ file: 'cameras/turns/' + file + '.webp' });
  const routes = {
    g97: ['top-rear','rear-left'],
    fz300: ['left-top','top-rear','rear-left'],
    elph180: ['top-rear'],
    hcx1600: ['closed-lcd','lcd-rear','rear-grip'],
    phone: [],
  };
  T.walkthroughSetup = (b, id) => ({
    ...b, scene: 'interview-window', callAction: true, sleepAfter: Infinity,
    start: {
      power: id === 'phone', cap: id === 'fz300' || id === 'hcx1600',
      mode: {phone:'PHOTO',hcx1600:'AUTO',elph180:'Auto'}[id] || 'video',
      display: { open: id !== 'hcx1600' },
      settings: { sideways:true, airplane:true, meterOn:'reader', focusOn:id==='elph180'?'reader':'wall',
        ...(id==='phone' ? {zoom:0.5} : {}), redFrame:false },
    },
  });

  function lesson(id) {
    const hc = id === 'hcx1600', phone = id === 'phone', canon = id === 'elph180';
    const lumix = id === 'g97' || id === 'fz300';
    const back = hc ? 'lcd' : phone ? 'phone' : 'rear';
    const steps = [];
    function step(view,key,title,text,extra) { steps.push({view,key,title,text,...extra}); }
    if (id === 'fz300')
      step('left','cap','Remove the lens cap','Click the cap at the front of the lens. Take it off before switching on the camera.');
    if (hc) {
      step('closed','lens-cover','Open the lens cover','Slide the lever on the lens hood. The cover stays attached to this camcorder.');
      step('closed','monitor','Swing out the LCD','Pull the edge of the folded screen away from the body. Look for the controls behind it.');
    }
    if (phone) {
      step(back,'video','Switch to video','The phone is already sideways with the camera app open. Tap VIDEO. The shutter turns red.');
      step(back,'wide','Choose the 1× lens','Tap 1× for the regular view. Check what fits in the frame before recording.');
    } else {
      step(hc ? 'lcd' : 'top','power','Turn on the camera',
        hc ? 'The screen is still dark. Press the round power button below DISP/MODE CHK.' :
        canon ? 'Press ON/OFF on top. Watch the lens extend, then look at the back of the camera.' :
        'Click the small lever beside the mode dial. Watch it move from OFF to ON, then look at the screen on the back.');
      step(back,'check','Check the LCD',
        canon ? 'The screen is on. Check the battery and the time left on the card. This camera uses its built-in microphone.' :
        'The screen is on. Find the battery icon and the time left on the card. You have about 42 minutes.',
        {next: canon ? 'Set focus' : 'Set up sound', live:true});
    }
    if (lumix || hc) {
      const side = hc ? 'grip' : 'left';
      if (!hc) step(side,'mic-cover','Open the MIC cover',
        id === 'g97' ? 'Lift the small upper flap beside the strap loop. The larger flap below it covers other connections.' :
        'Lift the small MIC flap on the lens side to reveal the round socket.');
      step(side,'receiver','Pick up the receiver',
        'The speaker is wearing a paired transmitter. Choose the receiver that sends the speaker’s voice into the camera.',
        {item:'mic-wireless', next:'Wireless receiver'});
      step(side,'mic-socket','Connect the receiver',
        'The receiver sits on the shoe. Plug its short cable into the round MIC input' + (hc ? ' on the grip side.' : '.'));
      if (id === 'g97') step(side,'terminal-cover','Open the lower cover',
        'Follow the mic cable up to the receiver. Now lift the larger flap below the MIC input to find the headphone jack.');
      if (id !== 'fz300') {
        const view = hc ? 'rear' : side;
        step(view,'headset','Pick up the headphones',
          'The mic brings sound in. Headphones let you check what the camera is picking up.',
          {item:'headphones',next:'Headphones'});
        step(view,'headphone-socket','Plug in the headphones',
          hc ? 'Connect the plug to the headphone jack below HDMI on the back.' :
          'Find the headphones symbol under the open flap. Plug in here to listen while you record.');
      }
    }
    if (canon) step('top','shutter','Check focus','Half-press the large shutter button to focus. For this step, click once to practice a half-press.');
    else step(back,'focus','Focus on the face',
      (id === 'fz300' ? 'This model has no headphone jack. Check sound on playback. ' : '') +
      'Tap the speaker’s face on the screen. Watch the picture sharpen.');
    const recView = lumix ? 'top' : hc ? 'rear' : back;
    step(recView,'record','Start a test take',
      lumix ? 'The large shutter takes photos. Press the red button once to record video. Watch for REC on the monitor.' :
      hc ? 'Press the red REC button beside the battery. Watch the timer on the LCD.' :
      canon ? 'Press the Movie button with the red dot. The large shutter on top is for photos.' :
      'Tap the red circle once. It turns into a stop button while you record.');
    step(recView,'stop','Watch the timer',
      'Keep rolling for at least three seconds. Look for REC and the running time.', {live:!phone});
    step(back,'playback','Find your take',
      hc ? 'Press THUMBNAIL above the power button to see the clip you just recorded.' :
      phone ? 'Tap the last take beside the record button.' :
      'Press the Playback button marked with a triangle. Look for the take you just saved.');
    if (canon) step('rear','set','Open the movie options','Press FUNC./SET in the middle of the four arrows. Look for the Play symbol on the screen.');
    step(back,'play','Play it back',
      lumix ? 'Press the top of the four-way control to play. Watch the picture and listen for the voice.' :
      canon ? 'Play is selected. Press FUNC./SET again. Check that you can see and hear the speaker.' :
      hc ? 'Tap the thumbnail on the LCD. Check the picture and listen for the speaker.' :
      'Tap Play on the clip. Check the picture and listen for the speaker.');
    return steps;
  }

  T.cameraWalkthrough = ({root,id,name,views,body,engine,draw,act,update,activate,monitor,detail,rearCrop,openCover,openLCD,reset}) => {
    const steps = lesson(id), s = engine.s, phone = id === 'phone';
    const button = (text, cls, fn) => el('button',{type:'button',className:cls,onclick:fn,text});
    const counter = el('span'), track = el('progress',{max:steps.length,value:0,'aria-label':'Walkthrough progress'});
    const banner = el('div',{className:'cw-progress'},counter,track);
    const title = el('h2'), text = el('p'), message = el('div',{className:'cw-message','aria-live':'polite','aria-atomic':'true'},title,text);
    const detailBox = el('div',{className:'cw-detail-box'});
    const panel = el('div',{className:'cw-panel'});
    const restart = button('Start over','cw-restart',reset);
    const aside = el('aside',{className:'cw-guide'},banner,message,detailBox,panel,restart);
    const face = el('div',{className:'cw-face',inert:true,'aria-hidden':'true'});
    const glass = el('div',{className:'cw-glass'},face);
    const switcher = el('div',{className:'cw-turn',hidden:true,'aria-hidden':'true'});
    const label = el('span',{className:'cw-view-name'});
    const board = el('div',{className:'cw-board'},label,glass,switcher);
    const view = el('div',{className:'cw-lab'},board,aside);
    let index = 0, current, stage, hit, pose = '', busy = false, disposed = false, interrupted = false;
    let elapsed, playMarker, timer, turnFrame, stopReady = false, extraLCD;
    const images = new Map();
    function later(fn, delay) {
      clearTimeout(timer);
      timer = setTimeout(() => { if (!disposed) fn(); },delay);
    }
    function prepare(route) {
      if (!route || images.has(route) || reduced()) return;
      const img = new Image();
      img.src = url(id+'-'+route);
      images.set(route,img);
    }
    function turn(to, done) {
      const path = pose + '-' + to, rev = to + '-' + pose;
      const route = routes[id].find(r => r === path || r === rev);
      const img = images.get(route);
      if (!img?.naturalWidth || reduced()) return done();
      switcher.hidden = false;
      switcher.style.backgroundImage = 'url("' + img.src + '")';
      board.classList.add('cw-turning');
      const start = performance.now();
      function animate(now) {
        if (disposed) return;
        const t = Math.min(1, Math.max(0, (now-start)/565));
        const frame = Math.round(8 * (route === rev ? 1-t : t));
        switcher.style.backgroundPosition = (frame%3*50)+'% '+(Math.floor(frame/3)*50)+'%';
        if (t < 1) turnFrame = requestAnimationFrame(animate);
        else {
          done();
          switcher.hidden = true;
          board.classList.remove('cw-turning');
        }
      }
      animate(start);
    }
    function renderCamera(next) {
      const changed = pose !== next;
      if (changed || !stage) {
        pose = next;
        const real = next === 'closed' ? 'lcd' : next;
        label.textContent = name + ' · ' + (phone ? 'Camera app' : views[real]);
        stage = draw(real);
        face.replaceChildren(stage);
        glass.classList.toggle('cw-is-phone', phone);
        if (!phone) {
          const data = body.views[real];
          const rect = rearCrop(id, real, s.settings) ||
            ((real === 'left' || real === 'grip') ? {x:0,y:0,w:100,h:100} : data.defaultCrop);
          const aspect = data.aspect * rect.w / rect.h;
          glass.style.setProperty('--aspect',aspect);
          Object.assign(stage.style,{position:'absolute',width:10000/rect.w+'%',left:-100*rect.x/rect.w+'%',top:-100*rect.y/rect.h+'%'});
        }
        extraLCD = monitor();
        extraLCD.classList.add('cw-extra-lcd');
      }
      update();
      if (changed && !reduced()) glass.animate([{opacity:.4},{opacity:1}],{duration:155});
    }
    // The image and phone surface are inert. One large native button tracks the
    // actual control in screen coordinates, including on narrow touch devices.
    function target() {
      const {key} = current, actual = {playback:'play',stop:'record',play:id==='elph180'?'set':'up'}[key] || key;
      const box = body.views[stage.dataset.camStage]?.controls[actual];
      if (key === 'monitor') return {x:72,y:50,node:stage};
      if (key === 'cap') return {x:5,y:64,node:stage,actual,box};
      if (key === 'focus' || (key === 'play' && (phone || id==='hcx1600'))) {
        const node = stage.querySelector('[data-cam-monitor="main"]');
        return key === 'focus' ? {x:41.5,y:43,node} : {x:50,y:50,node};
      }
      if (phone) {
        const selector = {video:'[data-cam-mode="VIDEO"]',wide:'[data-cam-zoom="1"]'}[key] ||
          '[data-cam-control="'+actual+'"]';
        return {node:stage.querySelector(selector),x:50,y:50};
      }
      return {x:box.x+box.w/2,y:box.y+box.h/2,node:stage,box,actual};
    }
    function position() {
      if (!hit?.isConnected || !stage) return;
      const {node,x,y,box} = target();
      const area = glass.getBoundingClientRect(), rect = node.getBoundingClientRect();
      const w = box ? box.w * rect.width / 100 : 0, h = box ? box.h * rect.height / 100 : 0;
      const radius = Math.min(82,Math.max(44,Math.max(w,h)+12));
      Object.assign(hit.style,{left:(rect.left-area.left+rect.width*x/100)+'px',
        top:(rect.top-area.top+rect.height*y/100)+'px',width:radius+'px',height:radius+'px'});
    }
    const observer = new ResizeObserver(position);
    function showDetail(key, zoom) {
      const {actual} = target();
      const big = {cap:48, 'terminal-cover':50, monitor:56, shutter:30, 'lens-cover':17};
      const focus = key === 'monitor' ? [66,50] : key === 'power' && id === 'g97' ? [73,74] : undefined;
      detailBox.replaceChildren(detail(stage,actual, zoom || big[key] || (id==='hcx1600' ? 17 : 24), focus));
    }
    function focusButton(node) {
      node.dataset.cwTarget = current.key;
      node.setAttribute('aria-label',current.title + '. ' + current.text);
      if (!document.hidden) node.focus({preventScroll:true});
    }
    function next() {
      if (disposed || interrupted) return;
      index++;
      if (index === steps.length) return complete();
      turn(steps[index].view, () => {
        if (current.key === 'monitor') openLCD();
        present();
      });
    }
    function clearAction() {
      hit?.remove();
      hit = null;
      panel.replaceChildren();
      playMarker?.remove();
    }
    function present() {
      busy = true;
      clearAction();
      detailBox.replaceChildren();
      current = steps[index];
      renderCamera(current.view);
      const {key,item,next:cta,live} = current;
      view.dataset.step = key;
      view.dataset.position = index;
      title.textContent = current.title;
      text.textContent = current.text;
      counter.textContent = 'Step ' + (index+1) + ' of ' + steps.length;
      track.value = index+1;
      if (live) detailBox.append(extraLCD);
      if (key === 'check' && !reduced()) {
        stage.querySelector('.cam-monitor').animate([{filter:'brightness(0)'},{filter:'brightness(0)',offset:.27},{filter:'brightness(1)'}],{duration:860});
        extraLCD.animate([{opacity:0},{opacity:1}],{delay:420,duration:450,fill:'both'});
      }
      if (cta) {
        const action = button(cta,'cw-action',takeStep);
        if (item) {
          const rec = window.TEXTBOOK_MEDIA[body.kit[item]];
          action.prepend(el('img',{alt:'',src:T.mediaURL(rec)}));
        }
        panel.append(action);
        busy = false;
        focusButton(action);
      } else {
        if (key === 'play' && (phone || id==='hcx1600' || id==='elph180')) {
          playMarker = el('span',{className:'cw-play-marker',text:'▶'});
          stage.querySelector('.cam-monitor').append(playMarker);
        }
        hit = button('','cw-hit',takeStep);
        hit.dataset.control = key;
        glass.append(hit);
        position();
        if (!phone && !live && key !== 'focus') {
          if (key === 'play' && id === 'hcx1600') detailBox.append(extraLCD);
          else showDetail(key);
        }
        if (key === 'stop') {
          stopReady = false;
          hit.hidden = true;
          elapsed = el('strong',{className:'cw-count'});
          panel.append(elapsed);
        } else {
          panel.append(el('div',{className:'cw-hint',text:'Tap the highlighted spot.'}));
          focusButton(hit);
        }
        busy = false;
      }
      if (interrupted) return;
      if (index || document.hasFocus()) activate();
    }
    function takeStep() {
      if (busy || disposed || interrupted) return;
      const {key} = current;
      busy = true;
      if (hit) hit.hidden = true;
      panel.replaceChildren();
      let delay = 220;
      if (key === 'power') {
        act('power',true);
        if (['g97','fz300'].includes(id)) {
          const layer = stage.querySelector('[data-media$="power-on"]');
          const zoom = detailBox.querySelector('[data-media$="power-off"]');
          if (layer && zoom) {
            zoom.replaceWith(layer.cloneNode(false));
            for (const moving of stage.querySelectorAll('.cam-moving-lever,.cam-lever-shade')) {
              const copy = moving.cloneNode(false);
              detailBox.querySelector('.cam-detail-layers').append(copy);
              const animation = moving.getAnimations()[0];
              if (animation) copy.animate(animation.effect.getKeyframes(),{duration:390,fill:'forwards'});
              setTimeout(() => copy.remove(),390);
            }
          }
        }
        feedback('Power on. Watch the LCD.');
        delay = 930;
      } else if (key === 'lens-cover' || key === 'cap') {
        act('cap',false);
        if (key === 'cap') showDetail(key);
        feedback(key==='cap'?'Cap off.':'Lens cover open.');
        delay = 610;
      } else if (key === 'monitor') {
        // Keep the old folded pose until the opening sequence takes over.
        delay = 40;
      }
      else if (key.endsWith('-cover')) {
        openCover(key);
        showDetail(key);
        feedback('Cover open.');
        delay = 620;
      } else if (key === 'receiver') {
        root.classList.add('cw-mounted');
        update();
        feedback('Receiver mounted.');
        delay = 560;
      } else if (key === 'mic-socket' || key === 'headphone-socket') {
        const mic = key === 'mic-socket';
        act(mic?'mic':'headphones',mic?'wireless':true);
        root.classList.remove('cw-mounted');
        showDetail(key);
        feedback(mic ? 'Receiver connected to MIC.' : 'Headphones connected.');
        delay = 1080;
      } else if (key === 'video') act('mode','VIDEO');
      else if (key === 'wide') act('zoom',1);
      else if (key === 'focus' || key === 'shutter') {
        if (key === 'shutter') act('halfPress');
        else act('focus','reader');
        feedback('Focus set.');
        delay = 650;
      } else if (key === 'record') {
        if (!act(phone?'shutter':'record')) return retry();
        act('callAction');
        return next();
      } else if (key === 'stop') {
        if (!stopReady || !s.recording || !act('record') || !s.last) return retry();
        feedback(id === 'hcx1600' ? 'Take saved. Look for THUMBNAIL.' : 'Take saved. Look for Playback.');
        delay = 600;
      } else if (key === 'playback') act('playback',true);
      else if (key === 'play') {
        if (!act('play')) return retry();
        title.textContent = 'Watch and listen';
        text.textContent = 'Can you see the speaker clearly and hear their voice?';
        detailBox.replaceChildren(extraLCD);
        elapsed = el('strong',{className:'cw-count'});
        panel.append(elapsed);
        return;
      }
      later(next,reduced()?Math.min(delay,210):delay);
    }
    function feedback(note) {
      panel.replaceChildren(el('strong',{className:'cw-result',role:'status',text:note}));
    }
    function retry() {
      interrupted = true;
      clearAction();
      title.textContent = 'Try the take again';
      text.textContent = 'The take was interrupted. You can keep your setup and try again.';
      const again = button('Try again','cw-action',() => {
        if (s.playback.open) act('playback',false);
        interrupted = false;
        index = steps.findIndex(step=>step.key==='record');
        turn(steps[index].view,present);
      });
      panel.append(again);
      focusButton(again);
    }
    function complete() {
      busy = true;
      view.dataset.step = 'complete';
      clearAction();
      title.textContent = 'You checked your take';
      counter.textContent = 'Walkthrough complete';
      text.textContent = 'Now try it on your own. Record a second take and check both the picture and the sound.';
      const free = button('Try free practice','cw-action',() => root.dispatchEvent(new Event('camera-free')));
      panel.append(free);
      free.focus({preventScroll:true});
    }
    function tick() {
      if (disposed || interrupted || !current) return;
      if (current.key === 'stop' && !s.recording && !busy) return retry();
      if (current.key === 'stop' && s.recording && !busy) {
        const time = s.recording.length;
        if (time >= 3 && !stopReady) {
          stopReady = true;
          title.textContent = 'Stop recording';
          text.textContent = 'Press the same button again to save the take. Watch REC disappear.';
          hit.hidden = false;
          current = {...current,title:title.textContent,text:text.textContent};
          focusButton(hit);
        }
        const count = Math.floor(time) + (Math.floor(time) === 1 ? ' second recorded' : ' seconds recorded');
        if (elapsed.textContent !== count) elapsed.textContent = count;
      }
      if (current.key === 'play' && busy && s.playback.open && elapsed?.isConnected) {
        if (s.last?.reviewed && !s.playback.playing) return next();
        const progress = s.playback.time.toFixed(1) + ' of ' + s.last.duration.toFixed(1) + ' seconds';
        if (elapsed.textContent !== progress) elapsed.textContent = progress;
      }
    }
    return {
      start() {
        root.append(view);
        observer.observe(glass);
        routes[id].forEach(prepare);
        present();
      },
      tick,
      interrupt() {
        if (disposed) return;
        if (s.recording) retry();
        else if (s.playback.playing) {
          busy = false;
          const resume = button('Resume playback','cw-action',() => {
            busy = true;
            panel.replaceChildren(elapsed);
            act('play');
          });
          panel.replaceChildren(resume);
        }
      },
      dispose() {
        disposed = true;
        observer.disconnect();
        clearTimeout(timer);
        cancelAnimationFrame(turnFrame);
        root.classList.remove('cw-mounted');
        view.remove();
      },
    };
  };
})();
