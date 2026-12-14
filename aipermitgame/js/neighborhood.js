/* Small places to stop. Market furniture, hand-painted placards and
 * banners live outside of the car and pedestrian paths. */
RT.createNeighborhood = function({scene,quality,detail,lights,shade,bouquet,upgradedBlock,lamps}) {
  const T=THREE,B=RT.Build,tau=Math.PI*2,random=RT.U.seeded(1492);
  const iron=0x1c2d3a, gold=0xf0b95a, white=0xfff3cf, timber=0xa56138;
  const cloth=new B.Batch(), decals=new B.Batch(), flex=[];
  const [sheet,g]=B.canvas(1024,1024);
  const clock={value:0};
  function tile(k,bg,draw){
    g.save();g.translate(k%4*256,Math.floor(k/4)*512);
    g.beginPath();g.rect(0,0,256,512);g.clip();
    g.fillStyle=bg;g.fillRect(0,0,256,512);draw();g.restore();
  }
  function text(label,y,size,c,font='Arial'){
    g.font='900 '+size+'px '+font;g.fillStyle=c;g.textAlign='center';g.fillText(label,128,y,221);
  }
  function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill();}
  function chevrons(y,c){
    g.fillStyle=c;
    for(const x of [-24,50,124,198]) {
      g.beginPath();g.moveTo(x,y);g.lineTo(x+46,y);g.lineTo(x+98,y+66);g.lineTo(x+52,y+66);g.fill();
    }
  }
  tile(0,'#122d56',()=>{
    chevrons(0,'#edb547');disk(128,225,105,'#ffc649');disk(128,225,94,'#17345c');
    text('P',283,173,'#fff4d8','Georgia');text('PATHWAY',394,41,'#fff4d8');
    chevrons(446,'#edb547');
  });
  tile(1,'#0f464b',()=>{
    disk(128,186,116,'#ffbd58');
    for(let i=0;i<4;i++){
      g.fillStyle=['#e57851','#318e8f','#226465','#163d50'][i];
      g.beginPath();g.moveTo(-12,480);for(let x=-12;x<=280;x+=4)g.lineTo(x,178+i*42+Math.sin(x*.021+i*2.3)*29);g.lineTo(280,480);g.fill();
    }
    text('POND',371,64,'#fff2da');text('P A R K',421,36,'#fff2da');
    g.fillStyle='#f4b63c';g.fillRect(0,480,256,32);
  });
  tile(2,'#913335',()=>{
    g.fillStyle='#f6ba54';g.fillRect(0,0,256,28);g.fillRect(0,480,256,32);
    text('PATHWAY',96,38,'#fff4ce');text('FM',238,135,'#fff4ce');
    for(let i=0;i<17;i++){
      const h=[1,3,8,5,2,4,9,4,2,8,12,7,2,5,7,2,1][i]*13;
      g.fillStyle='#ffd16d';g.fillRect(18+i*13,348-h/2,7,h);
    }
  });
  tile(3,'#14375a',()=>{
    for(let i=0;i<6;i++){
      g.fillStyle=['#ffd058','#ef6743','#68dfd5'][i%3];
      g.beginPath();g.moveTo(0,37+i*60);g.lineTo(256,105+i*60);g.lineTo(256,141+i*60);g.lineTo(0,73+i*60);g.fill();
    }
    text('PLAZA',466,63,'#fff5dd');
  });
  for(const [k,title,subtitle] of [[4,'CEDAR','COFFEE'],[5,'MAPLE','BAKERY']])tile(k,'#162d31',()=>{
    g.strokeStyle='#ffdfab';g.lineWidth=5;g.strokeRect(14,12,228,486);
    text(title,98,57,'#ffe8bf','Georgia');text(subtitle,148,41,'#ffcc6f','Georgia');
    g.lineWidth=9;
    if(k===4){
      g.beginPath();g.arc(123,278,59,0,Math.PI);g.lineTo(64,253);g.lineTo(182,253);g.lineTo(182,278);g.stroke();
      g.beginPath();g.arc(184,276,20,-1.6,1.6);g.stroke();
      for(const x of [90,124,158]){
        g.beginPath();g.moveTo(x,230);g.bezierCurveTo(x+23,215,x-13,214,x,185);g.stroke();
      }
    } else {
      g.save();g.translate(131,267);g.rotate(-.52);
      g.beginPath();g.ellipse(0,0,97,50,0,0,tau);g.stroke();
      for(const x of [-40,0,40]){g.beginPath();g.moveTo(x-17,-38);g.lineTo(x,4);g.stroke();}g.restore();
    }
    text(k===4?'LATTE':'FRESH',414,41,'#fff7df');text(k===4?'COLD BREW':'BREAD',460,29,'#ffd797');
  });
  // Both faces read the right way around when driving the other direction.
  function poster(x,y,z,yaw,w,h,id,mobile=false){
    const cx=Math.cos(yaw),cz=Math.sin(yaw),count=mobile?6:1;
    const u0=(id%4*256+2)/1024,v0=1-(Math.floor(id/4)*512+2)/1024;
    for (const sign of (mobile?[-1,1]:[1])) for(let i=0;i<count;i++){
      const a=i/count,b=(i+1)/count;
      const pos=(u,t)=>{
        const du=(u-.5)*w*sign,curve=mobile?.05*Math.sin(t*3.2+u*1.4):0;
        return [x+du*cx+curve*cz,y-t*h,z-du*cz+curve*cx];
      };
      const uv=(u,t)=>[u0+u*252/1024,v0-t*508/1024];
      const panel=mobile?cloth:decals;
      panel.addTris([pos(0,b),pos(1,b),pos(1,a),pos(0,b),pos(1,a),pos(0,a)],0xffffff,
        [uv(0,b),uv(1,b),uv(1,a),uv(0,b),uv(1,a),uv(0,a)]);
      if(mobile)flex.push(b,b,a,b,a,a);
    }
  }
  function pole(x,z,dx,dz,id,add=true) {
    if(add) {
      detail.cyl(x,.18,z,.083,5.46,iron,7,.05);
      detail.cyl(x,.18,z,.185,.39,iron,8,.128);
      detail.cyl(x,5.64,z,.091,.14,gold,8,.04);
      shade(x,z,1,1);
    }
    detail.box(x+.6*dx,5.43,z+.6*dz,dx?1.44:.061,.072,dz?1.44:.061,iron);
    detail.cyl(x,5.35,z,.104,.14,gold,7);
    poster(x+.675*dx,5.4,z+.675*dz,dx?0:Math.PI*.5,1.06,2.25,id,true);
  }
  for(const [x,z,ax,az] of lamps){
    if (Math.abs(z-135)<9 && x>52 && x<213 && z>135) pole(x,z,0,1,1,false);
    else if (Math.abs(x)<134 && Math.abs(z)<141 && (Math.abs(x)+Math.abs(z))%3<.96)
      pole(x,z,-Math.sign(ax),-Math.sign(az),2,false);
  }
  for (const x of [-27,-18,11,24])pole(x,-219.53,0,1,0);
  for (const x of [-39.36,39.36])for(const z of [-29,-12,12,29])pole(x,z,-Math.sign(x),0,Math.abs(z)>20?2:3);
  for(const x of [-28,-13,13,28])pole(x,39.44,0,-1,3);
  // Shaded cafe tables on the curbside edge. Keep a clear strip by the windows.
  function cafe(x,z,base,col){
    const top=base+.81;
    detail.cyl(x,base,z,.28,.063,iron,12,.19);
    detail.cyl(x,base+.05,z,.042,.74,iron,7);
    detail.cyl(x,top-.045,z,.475,.051,timber,16);
    detail.cyl(x,top,z,.485,.016,0xf2cb93,16);
    detail.cyl(x,top,z,.026,1.95,iron,7);
    detail.cyl(x,base+2.72,z,.074,.093,0xb58249,7,.04);
    for(const s of [-1,1]){
      const px=x+s*.78;
      for(const a of [-1,1])for(const b of [-1,1])
        detail.cyl(px+.162*a,base,z+.15*b,.017,.488,iron,5);
      for(const b of [-1,1])detail.cyl(px+s*.17,base+.47,z+.15*b,.016,.43,iron,5);
      detail.box(px,base+.435,z,.38,.047,.39,col);
      for (const y of [.72,.828])detail.box(px+s*.18,base+y,z,.043,.08,.413,col);
    }
    for (let i=0;i<12;i++){
      const point=(n,y)=>[x+1.28*Math.sin(n*tau/12),base+y,z+1.28*Math.cos(n*tau/12)];
      const p=point(i,2.26),q=point(i+1,2.26),a=point(i,2.14),b=point(i+1,2.14);
      const color=i%2?white:col,center=[x,base+2.77,z];
      detail.addTris([p,q,center,center,q,p,a,b,q,a,q,p],color,null,[.86,.85,1,.51,.56,.54,.66,.68,.89,.68,.87,.86]);
    }
    detail.cyl(x+.23,top+.01,z,.055,.125,0x8e422d,8,.081);
    detail.cyl(x+.23,top+.12,z,.083,.11,0x426832,6,.064);
    shade(x,z,3.8,3.5);
  }
  function chalkboard(x,z,id){
    detail.box(x,.42,z,.78,.992,.104,timber);
    for(const s of [-1,1]){
      detail.box(x+.34*s,.18,z,.064,1.25,.1,timber);
      detail.box(x+.34*s,.18,z-.37,.05,1.11,.056,iron);
      detail.box(x+.34*s,1.18,z-.17,.052,.06,.422,iron);
    }
    poster(x,1.367,z+.055,0,.66,.895,id);
    shade(x,z,1.42,1.32);
  }
  if(upgradedBlock) {
    cafe(-89.44,38.54,.18,0x007b78);
    cafe(-104.76,38.47,.18,0xca4130);
    chalkboard(-90.95,38.68,4);chalkboard(-101.94,38.61,5);
    // Catenary light strings and fabric pennants along the shop fronts.
    const z=38.93;
    const colors=[0xff7650,0xf5bb37,0x27b4ba,0xf9f2cd,0x246890];
    const posts=[-122,-107,-87,-73,-57];
    for(let k=0;k<posts.length;k++){
      const x=posts[k];
      detail.cyl(x,.18,z,.059,5.64,iron,7,.041);
      detail.cyl(x,5.82,z,.081,.094,gold,8);
      detail.cyl(x,.18,z,.136,.28,iron,7);
      const length=posts[k+1]-x;
      if(!length) break;
      const y=t=>5.72-.86*(1-(t*2/length-1)**2);
      for(let i=0;i<length;i++){
        const a=x+i,b=a+1;
        const p=[a,y(i),z],q=[b,y(i+1),z];
        detail.addTris([p,[a,y(i)-.035,z],[b,y(i+1)-.035,z],p,[b,y(i+1)-.035,z],q],iron);
        lights.cyl(a+.99,y(i+1)-.175,z,.061,.112,0xffe19e,6,.045);
        detail.cyl(b,y(i+1)-.08,z,.032,.096,iron,5);
        const color=colors[(i+2*k)%5];
        const l=[a+.178,y(i+.178),z],r=[a+.83,y(i+.83),z];
        const tip=[a+.53,y(i+.5)-.8,z+(random()-.5)*.24];
        cloth.addTris([l,tip,r,r,tip,l],color,Array(6).fill([.83,.25]));
        flex.push(0,1,0,0,1,0);
      }
    }
  }
  // Small planted borders at the park and office. Keep the sidewalk open.
  for(const [x,z] of [[61,145.4],[78,145.5],[107,145.9],[123,145.7],[147,145.7],[163,145.6],[194,145.8],[-120,54.15],[-66,53.7]]) {
    detail.box(x,.18,z,5,.24,1.11,0x936447);
    detail.box(x,.397,z,5.05,.074,1.16,0xd2ba8e);
    detail.box(x,.465,z,4.8,.035,.963,0x37271b);
    shade(x,z,7,2.6);
    for(let k=0;k<6;k++) bouquet(x-1.925+k*.77,.49,z,1.07,k%2);
  }
  // The unprinted region of the atlas lets the pennants use vertex colors.
  g.fillStyle='white';g.fillRect(512,512,512,512);
  const map=B.toTexture(sheet);
  const emblem=B.M({map,vertexColors:true,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.17});
  if(decals.pos.length)scene.add(decals.build(emblem));
  const fabric=B.M({map,vertexColors:true},{roughness:.87});
  fabric.onBeforeCompile=shader=>{
    shader.uniforms.windClock=clock;
    shader.vertexShader='attribute float flex; uniform float windClock;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float wave=sin(windClock*2.4+position.x*.87+position.z-.9*position.y);
        transformed+=abs(normal)*wave*(.082*flex*flex);
        transformed.y+=flex*.019*wave*wave;
      `);
  };
  const banners=cloth.build(fabric);
  banners.geometry.setAttribute('flex',new T.Float32BufferAttribute(flex,1));
  banners.name='District banners and market flags';banners.receiveShadow=quality.shadows;
  scene.add(banners);
  const flock=RT.createFlock(scene,quality);
  return time=>{clock.value=time;flock(time);};
};

/* Swifts over the main streets and gulls by the water. Each wing has
 * separate shoulder and wrist arcs and folds slightly on the upstroke.
 * Every flock uses a single shared buffer. */
RT.createFlock = function(scene,quality) {
  const T=THREE, r=RT.U.seeded(589);
  const birds=[];
  for(const [x,z,y,radius,count] of [[-98,14,20,32,6],[-11,-92,36,49,5],[127,165,16,29,7],[270,4,11,24,8],[22,-217,25,52,6]]) {
    for(let i=0;i<(quality.pbr?count:count-3);i++){
      const water=z>110||x>240;
      birds.push({x,z,y:y+r()*4,phase:i*.14+r()*.16,radius:radius+(r()-.5)*14,speed:6.2+r()*1.21,
        roll:(r()-.5)*.28,span:(water?.68:.49)*(.86+r()*.21),flap:17+r()*6,water});
    }
  }
  const geom=new T.BufferGeometry(), total=birds.length*30;
  const points=new T.BufferAttribute(new Float32Array(total*3),3).setUsage(T.DynamicDrawUsage);
  const colors=[];
  for(const bird of birds)for(let i=0;i<30;i++){
    const c=new T.Color(bird.water?(i<6?0xa2a6a1:0xe6e0cb):0x232f39);
    if(i%12>8)c.multiplyScalar(.44);
    colors.push(c.r,c.g,c.b);
  }
  geom.setAttribute('position',points);
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const flock=new T.Mesh(geom,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  flock.name='Swifts and lake gulls';flock.frustumCulled=false;scene.add(flock);
  let last=-1;
  return time=>{
    if(time-last<1/36)return;
    last=time;
    let k=0;
    for(const bird of birds) {
      const {phase,radius,speed,span}=bird;
      const angle=phase+time*speed/radius;
      const dx=Math.sin(angle),dz=Math.cos(angle);
      const x=bird.x+dx*radius,z=bird.z+dz*radius;
      const y=bird.y+1.63*Math.sin(time*.64+phase*3.5);
      const bank=bird.roll+Math.atan(speed*speed/(9.8*radius));
      function put(u,h,v){
        const across=u*Math.cos(bank)-h*Math.sin(bank);
        points.setXYZ(k++,x+(dx*across+dz*v)*span,y+(h*Math.cos(bank)+u*Math.sin(bank))*span,
          z+(dz*across-dx*v)*span);
      }
      put(0,0,.47);put(.101,-.05,-.34);put(-.101,-.05,-.34);
      put(0,.063,.41);put(-.07,-.03,-.2);put(.07,-.03,-.2);
      const beat=time*bird.flap+phase*10, strength=RT.U.clamp(Math.sin(time*1.64+phase*1.4)*1.65,0,1);
      const upper=.19+.6*Math.sin(beat)*strength;
      const outer=upper-.28+.57*Math.sin(beat-.99)*strength;
      for(const side of [-1,1]){
        const elbow=side*.466*Math.cos(upper),lift=.466*Math.sin(upper);
        const tip=elbow+side*.56*Math.cos(outer),h=lift+.56*Math.sin(outer);
        put(0,0,.18);put(elbow,lift,.25);put(0,0,-.19);
        put(elbow,lift,.25);put(elbow,lift,-.07);put(0,0,-.19);
        put(elbow,lift,.25);put(tip,h,-.14);put(elbow,lift,-.07);
        put(elbow,lift,-.07);put(tip,h,-.14);put(.63*tip,h*.8,-.147);
      }
    }
    points.needsUpdate=true;
  };
};
