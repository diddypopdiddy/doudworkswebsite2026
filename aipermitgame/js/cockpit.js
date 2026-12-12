/* First-person instruments for the student hatch. Camera-local geometry
 * uses real depth, with layout in fractions of the view height. */
RT.createCockpit = function (scene, camera, quality) {
  const T = THREE, B = RT.Build, U = RT.U;
  const body = new T.Group();
  body.name = 'Driver interior';
  body.visible = false;
  scene.add(body);
  const pi = Math.PI;
  const black = 0x0c1116, coal = 0x20272d, leather = 0x363c41, silver = 0xbcc4c7;
  const teal = 0x20aeae, gold = 0xffba46;
  const dialY = .869, dialX = .166, radius = .074;
  const wheelDepth = .63, rim = .315;
  const cluster = new T.Group(), wheel = new T.Group(), dialHands = [];
  const supports = [];
  let readout, built = false, roll = 0, lift = 0, lastReading = '';
  const digits = B.canvas(512, 416);
  const coords = (x,y,d) => [x*d, (.5-y)*d, -d];

  // A small studio reflection map keeps the cabin readable in street
  // shadows, in direct sun and on hardware without environment lighting.
  function interiorMaterial() {
    const [canvas,g] = B.canvas(256,256);
    const shade = g.createLinearGradient(0,0,0,256);
    [[0,'#586775'], [.065,'#f8fcff'], [.16,'#cfd7de'], [.27,'#8897a4'],
      [.37,'#e4edf4'], [.47,'#c4cdd2'], [.54,'#9ba7af'], [.72,'#687681'],
      [.88,'#45505a'], [.98,'#829099'], [1,'#253345']].forEach(([t,c])=>shade.addColorStop(t,c));
    g.fillStyle = shade; g.fillRect(0,0,256,256);
    const rimLight = g.createRadialGradient(128,128,74,128,128,126);
    rimLight.addColorStop(0,'#c8e1ff00'); rimLight.addColorStop(.83,'#c8e1ff33');
    rimLight.addColorStop(1,'#f3f8ffcc');
    g.fillStyle = rimLight; g.fillRect(0,0,256,256);
    const mat = new T.MeshMatcapMaterial({vertexColors:true, matcap:B.toTexture(canvas), fog:false});
    // A fine leather grain, stable on moving surfaces and at oblique angles.
    mat.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        outgoingLight = outgoingLight * 1.36 + vec3(.0045, .0052, .0056);
        float grain = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
        outgoingLight *= 1. + .18 * grain;
        #include <opaque_fragment>`);
    };
    return mat;
  }

  function quad(batch,a,b,c,d,color) {
    batch.addTris([a,b,c,a,c,d],color);
  }
  function panel(batch,x0,x1,y0,y1,d,color) {
    quad(batch,coords(x0,y1,d),coords(x1,y1,d),coords(x1,y0,d),coords(x0,y0,d),color);
  }
  function band(batch,x0,x1,y0,y1,d0,d1,color) {
    quad(batch,coords(x0,y1,d1),coords(x1,y1,d1),coords(x1,y0,d0),coords(x0,y0,d0),color);
  }
  function geometry(batch, geo, pos, color, rot=0) {
    const matrix = new T.Matrix4().makeRotationZ(rot).setPosition(...pos);
    batch.addGeometry(geo,matrix,color);
    geo.dispose();
  }
  function ring(batch, pos, r, tube, color, start=0, length=2*pi, segments=56) {
    geometry(batch, new T.TorusGeometry(r,tube,quality.pbr ? 12 : 7,segments,length),pos,color,start);
  }
  function disk(batch,pos,r,color) {
    geometry(batch,new T.CircleGeometry(r,48),pos,color);
  }
  function decal(parent, x,y,d,w,h,map) {
    const mesh = new T.Mesh(new T.PlaneGeometry(w*d,h*d),new T.MeshBasicMaterial({map, fog:false, toneMapped:false}));
    mesh.position.set(...coords(x,y,d)); parent.add(mesh);
    return mesh;
  }

  function dashboard(batch) {
    // Glossy painted hood, windshield gasket, wiper recess, curved dash cap.
    const hood = new B.Batch();
    const xs = [-1.35,-.63,-.51,-.41,-.34,-.15,.26,.41,.53,.58,.78,1.35];
    for (let i=0; i<xs.length-1; i++) {
      const a=xs[i], b=xs[i+1];
      const edge = x => .714 + .085*(x-.16)**2 - (x===-.41 || x===.53 ? .011 : 0);
      quad(hood,coords(a,.788,1.01),coords(b,.788,1.01),coords(b,edge(b),1.56),coords(a,edge(a),1.56),0x159b9e);
    }
    body.add(hood.build(B.M({vertexColors:true,side:T.DoubleSide},{metalness:.34, roughness:.23})));
    band(batch,-2.5,2.5,.753,.773,1.07,1.04,black);
    band(batch,-2.5,2.5,.763,.806,1.045,.905,0x465362);
    band(batch,-2.5,2.5,.806,.817,.905,.87,0x52606b);
    band(batch,-2.5,2.5,.817,.824,.87,.859,0x58656f);
    band(batch,-2.5,2.5,.824,.837,.859,.855,0x343d48);
    band(batch,-2.5,2.5,.837,1.24,.855,.84,coal);
    for(let x=-1.24; x<1.24; x+=.015) {
      if(Math.abs(x)<.33)continue;
      panel(batch,x,x+.009,.811,.8125,.853,0x77848e);
    }
    panel(batch,-2.5,2.5,.867,.873,.834,silver);
    panel(batch,-2.5,2.5,.874,.88,.834,black);
    panel(batch,-2.5,2.5,.88,.886,.834,teal);
    // Twin wipers parked at the bottom of the windshield.
    for (const x of [-.57,.115]) {
      quad(batch,coords(x,.761,1.073),coords(x+.49,.751,1.089),
        coords(x+.49,.746,1.099),coords(x,.754,1.079),black);
      quad(batch,coords(x+.235,.75,1.08),coords(x+.42,.771,1.04),
        coords(x+.43,.77,1.042),coords(x+.235,.745,1.08),coal);
    }
    // Air outlets with silver rims, inset vanes, sliders and a center switch.
    function vent(x,w) {
      const bezel = (width, y0, y1, z, color) => {
        const r=.013;
        const pts = [[-width+r,y1],[width-r,y1],[width,y1-r],[width,y0+r],
          [width-r,y0],[-width+r,y0],[-width,y0+r],[-width,y1-r]];
        for(let i=0; i<8; i++){
          const [u,v]=pts[i], [a,b]=pts[(i+1)%8];
          batch.addTris([coords(x,.895,z),coords(x+u,v,z),coords(x+a,b,z)],color);
        }
      };
      bezel(w,.833,.957,.831,0x384048);
      bezel(w-.003,.836,.954,.829,silver);
      bezel(w-.007,.841,.949,.824,0x060a10);
      for (let i=0; i<6; i++) {
        const y=.849+i*.0165;
        band(batch,x-w+.012,x+w-.012,y,y+.005,.822,.816,0x414d54);
        panel(batch,x-w+.012,x+w-.012,y+.005,y+.007,.815,0x303840);
      }
      panel(batch,x-.011,x+.011,.845,.944,.812,coal);
      panel(batch,x-.013,x+.013,.882,.909,.809,0x75828d);
      panel(batch,x-.013,x+.013,.884,.889,.807,silver);
    }
    vent(-.476,.101);
    vent(.44,.087);
    vent(.676,.087);
    panel(batch,.537,.579,.838,.949,.826,black);
    panel(batch,.54,.576,.869,.913,.812,0x353c44);
    const triangle = (size,d,col) => batch.addTris([
      coords(.558-size,.891+size*.65,d),coords(.558+size,.891+size*.65,d),
      coords(.558,.891-size,d)],col);
    triangle(.012,.808,0xff664c); triangle(.007,.804,0x40282a);
    // Two short rubber control stalks emerge behind the wheel.
    for (const s of [-1,1]) {
      const cylinder = (x,r,length,col) => {
        const geo = new T.CylinderGeometry(r,r,length,12);
        geometry(batch,geo,coords(s*x,.957-(x-.295)*.13,.681),col,pi*.5+s*.13);
      };
      cylinder(.295,.008,.117,coal);
      cylinder(.348,.014,.047,leather);
      cylinder(.381,.015,.003,silver);
      cylinder(.397,.015,.019,coal);
    }
    // Pod overhang. The curve tapers out into the flat dashboard.
    const arch = (x) => .736+.104*Math.pow(Math.abs(x/.347),3);
    for (let i=0;i<42;i++) {
      const a = -.347+.694*i/42, b = -.347+.694*(i+1)/42;
      const edge = (offset,d) => [coords(a,arch(a)+offset,d),coords(b,arch(b)+offset,d)];
      const strip = (u,v,col) => quad(batch,v[0],v[1],u[1],u[0],col);
      strip(edge(0,.86),edge(.012,.79),0x495966);
      strip(edge(.012,.79),edge(.017,.78),0x2a3943);
      strip(edge(.017,.78),edge(.021,.776),0x6b7a82);
      strip(edge(.021,.776),[coords(a,1.21,.77),coords(b,1.21,.77)],black);
    }
  }

  function pillar(sign,material) {
    const batch = new B.Batch();
    // Outer trim, charcoal post and a slim rubber gasket.
    const bar = (start,end,color) => {
      const point = (inset,y) => coords(sign*(inset-.16*(.81-y)), y, .92);
      const verts = [point(start,.858),point(end,.858),point(end,-.12),point(start,-.12)];
      quad(batch,...(sign===1 ? verts : verts.reverse()),color);
    };
    bar(-.027,.045,black);
    bar(-.021,.037,0x424d58);
    bar(-.013,.019,leather);
    const mesh = batch.build(material);
    body.add(mesh); supports.push({sign,mesh});
  }

  function scaleFace(tach) {
    const [canvas,g] = B.canvas(384,384);
    const arc = (radius,a,b,width,hex) => {
      g.lineWidth=width; g.strokeStyle=hex; g.beginPath(); g.arc(192,192,radius,a,b); g.stroke();
    };
    const fill = g.createRadialGradient(184,144,20,192,192,195);
    fill.addColorStop(0,'#243848'); fill.addColorStop(.62,'#0d1c29'); fill.addColorStop(1,'#04090f');
    g.fillStyle=fill;g.fillRect(0,0,384,384);
    const angle = t => (.75 + t*1.5)*pi;
    arc(172,angle(0),angle(1),6,'#637785');
    arc(166,angle(0),angle(tach ? .81 : 1),4,'#2ccac3');
    if(tach)arc(166,angle(.81),angle(1),9,'#fc6952');
    const steps = tach?8:7;
    g.textAlign='center';g.textBaseline='middle';
    for(let i=0;i<=steps*5;i++) {
      const t=i/(steps*5), a=angle(t), major=i%5===0;
      const c=Math.cos(a), s=Math.sin(a), r=major ? 136 : 151;
      g.lineWidth=major?6:2.5;g.strokeStyle=major?'#fcfaf6':'#b5cbd9';
      g.beginPath();g.moveTo(192+c*162,192+s*162);g.lineTo(192+c*r,192+s*r);g.stroke();
      if(major) {
        g.font='bold 32px Arial,sans-serif';g.fillStyle='#edf5ff';
        g.fillText(String(i/5*(tach?1:10)),192+c*106,192+s*106);
      }
    }
    g.fillStyle='#b5cede';g.font='bold 26px Arial,sans-serif';
    g.fillText(tach?'RPM':'MPH',192,248);
    if(tach) { g.font='bold 20px Arial';g.fillText('× 1,000',192,274); }
    return B.toTexture(canvas);
  }

  function gauges(batch) {
    for (const ix of [-1,1]) {
      const x=ix*dialX;
      const center=coords(x,dialY,.744);
      disk(batch,center,radius*.744,black);
      ring(batch,center,radius*.744,.0046,0x546572);
      ring(batch,coords(x,dialY,.735),radius*.732,.0014,silver);
      const face = new T.Mesh(new T.CircleGeometry(radius*.741,72),new T.MeshBasicMaterial({
        map:scaleFace(ix<0),fog:false,toneMapped:false
      }));
      face.position.set(...coords(x,dialY,.741));cluster.add(face);
      const hand = new B.Batch();
      const tip = radius*.731*.85;
      hand.addTris([[-.011,-.003,0],[tip,-.0008,0],[tip,.0008,0],
        [-.011,-.003,0],[tip,.0008,0],[-.011,.003,0]],gold);
      disk(hand,[0,0,.001],.0075,0x99aab6);
      disk(hand,[0,0,.002],.0062,0x192530);
      const needle = hand.build(new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false}));
      needle.position.set(...coords(x,dialY,.731));
      cluster.add(needle);dialHands.push(needle);
    }
    readout=B.toTexture(digits[0]);
    readout.generateMipmaps=false;readout.minFilter=T.LinearFilter;
    decal(cluster,0,.850,.745,.172,.14,readout);
  }

  function display(speed,limit,gear,blinker) {
    const mph = Math.round(speed);
    const fast = speed > limit + (window.ROAD_TEST_SETTINGS?.speedingTolerance || 0);
    const key = [mph,limit,gear,blinker,fast].join('/');
    if(key===lastReading)return;
    lastReading=key;
    const g=digits[1];
    g.fillStyle='#090f16';g.fillRect(0,0,512,416);
    g.textAlign='center';g.textBaseline='middle';
    function text(x,y,txt,size,color) {
      g.font='bold '+size+'px Arial,sans-serif';g.fillStyle=color;
      g.fillText(String(txt),x,y);
    }
    text(256,121,mph,224,fast?'#ff7566':'#f8fcff');
    for (const dir of [-1,1]) {
      g.save(); g.translate(256-dir*195,112);g.scale(-dir,1);
      g.fillStyle=blinker===dir?'#44ffa2':'#233540';
      g.beginPath();g.moveTo(-33,-12);g.lineTo(2,-12);g.lineTo(2,-37);g.lineTo(39,0);
      g.lineTo(2,37);g.lineTo(2,12);g.lineTo(-33,12);g.closePath();g.fill();g.restore();
    }
    g.fillStyle=fast?'#ff7566':'#e8eff2';
    g.beginPath();g.roundRect(320,224,153,170,19);g.fill();
    text(396,260,'LIMIT',39,'#131a22');
    text(396,340,limit,112,'#101923');
    text(171,249,'MPH',61,'#b3cad7');
    text(171,339,gear<0?'R':'D'+gear,89,'#6fe1dd');
    readout.needsUpdate=true;
  }

  function steering(material) {
    const batch=new B.Batch();
    const z=[0,0,0];
    ring(batch,z,rim,.026,leather,0,2*pi,96);
    // Grip collar, leather seam, top index and inlaid brightwork.
    ring(batch,[0,0,.015],rim-.020,.0024,0x738189,0,2*pi,96);
    if (quality.pbr) for(let i=0;i<156;i++) {
      const a=2*pi*i/156;
      const point=(r,t)=>[r*Math.cos(t),r*Math.sin(t),.023];
      quad(batch,point(rim-.017,a),point(rim-.013,a+.004),
        point(rim-.013,a+.026),point(rim-.017,a+.022),0x768891);
    }
    for(const sign of [-1,1]) {
      const angle=sign>0 ? -.30 : pi-.30;
      ring(batch,z,rim,.029,coal,angle,.60,24);
      for(const offset of [0,.58]) ring(batch,z,rim,.0297,silver,angle+offset,.02,3);
      const p = sign*.067, q = sign*.265;
      const points = [[p,.038,.012],[q,-.106,.011],[q,-.196,.01],[p,-.047,.012]];
      quad(batch,...(sign>0?points.reverse():points),coal);
      const trim=[[p,.030,.018],[q,-.114,.016],[q,-.126,.016],[p,.019,.018]];
      quad(batch,...(sign>0?trim.reverse():trim),silver);
    }
    ring(batch,z,rim,.0273,0xf5b944,pi/2-.055,.11,9);
    ring(batch,z,rim,.0277,black,pi/2-.063,.008,2);
    ring(batch,z,rim,.0277,black,pi/2+.055,.008,2);
    disk(batch,[0,0,.033],.103,coal);
    ring(batch,[0,0,.031],.104,.009,leather);
    ring(batch,[0,0,.036],.087,.0025,0x88959d);
    ring(batch,[0,.047,.037],.024,.0024,silver);
    for(const side of [-1,1]) {
      const line=[[.003,.056,.04],[.007,.056,.04],[.016,.038,.04],[.01,.038,.04]]
        .map(([x,y,z])=>[x*side,y,z]);
      quad(batch,...(side>0?line.reverse():line),teal);
    }
    const mesh=batch.build(material);wheel.add(mesh);
    wheel.position.set(...coords(0,1.013,wheelDepth));
    wheel.scale.setScalar(wheelDepth);
    cluster.add(wheel);
  }

  function build() {
    const material=interiorMaterial();
    const batch=new B.Batch();
    dashboard(batch);
    body.add(batch.build(material));
    body.add(cluster);
    const instruments=new B.Batch();
    gauges(instruments);
    cluster.add(instruments.build(material));
    pillar(-1,material);pillar(1,material);
    steering(material);
    built=true;
  }
  function update(dt,state,{visible,reduced,limit,rpm,gear}) {
    body.visible=!!visible;
    if(!visible){roll=lift=0;return;}
    if(!built) build();
    body.position.copy(camera.position);body.quaternion.copy(camera.quaternion);
    const height=2*Math.tan(camera.fov*pi/360);
    body.scale.set(height,height,1);
    // Narrow displays still see both needles. On wide displays the left
    // and right windshield posts stay at the margins of the view.
    for (const {sign,mesh} of supports) {
      mesh.visible=camera.aspect>1.1;
      mesh.position.x=.92*sign*camera.aspect/2;
    }
    cluster.scale.x=Math.min(1,camera.aspect/.58);
    const mph=U.mph(Math.abs(state.v));
    const lit=(state.blinkT%.8)<.45?state.blinker:0;
    display(mph,limit,gear||1,lit);
    dialHands[0].rotation.z=-(.75+1.5*U.clamp((rpm||850)/8000,0,1))*pi;
    dialHands[1].rotation.z=-(.75+1.5*U.clamp(mph/70,0,1))*pi;
    roll=reduced?0:U.damp(roll,U.clamp((state.yaw||0)*state.v*.0013,-.014,.014),6,dt);
    lift=reduced?0:U.damp(lift,state.braking ? .005*Math.min(Math.abs(state.v)*.22,1) : 0,7,dt);
    body.rotateZ(roll);
    body.translateY(lift);
    wheel.rotation.z=-state.steer*1.42;
  }
  return {update};
};
