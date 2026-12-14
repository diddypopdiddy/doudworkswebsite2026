/* Unit 07. Dress the town's existing sedan for close-up shots. The livery,
 * roof bar, lamps, plate and shadows are local, including in file:// mode. */
RT.buildCruiser = function () {
  const T=THREE, B=RT.Build, K=RT.Kit;
  const root=new T.Group(), parts=new B.Batch(), wheels=[];
  const navy=0x0a1b32, enamel=0x102747, gold=0xffbf38, steel=0x8291a3;
  root.name='Pathway Police • Unit 07';
  function add(geo, mat, x=0, y=0, z=0) {
    const m=new T.Mesh(geo,mat);
    m.position.set(x,y,z);
    root.add(m);
    return m;
  }
  function livery() {
    const [c,g]=B.canvas(2048,768);
    g.fillStyle='#102747';g.fillRect(0,0,2048,768);
    // Side doors, belt lines and reflective chevrons.
    g.fillStyle='#f3f6f4';g.fillRect(555,307,922,293);
    g.fillStyle='#071728';g.fillRect(0,578,2048,46);
    g.fillStyle='#e5ad3a';g.fillRect(0,538,2048,16);
    g.fillRect(0,307,2048,9);
    g.fillStyle='#2573ae';g.fillRect(0,554,2048,18);
    for(const x of [411,470,1520,1579]) {
      g.beginPath();g.moveTo(x,437);g.lineTo(x+36,437);g.lineTo(x+80,502);g.lineTo(x+44,502);
      g.closePath();g.fillStyle='#f1bd43';g.fill();
    }
    g.fillStyle='#112748';g.font='italic 1000 152px Arial';g.textAlign='center';
    g.fillText('POLICE',1070,505,621);
    g.fillStyle='#265488';g.font='bold 46px Arial';g.fillText('P A T H W A Y',1070,385);
    for(const [r,col] of [[88,'#0b2140'],[80,'#faba3b'],[71,'#102747']]) {
      g.beginPath();g.arc(669,429,r,0,Math.PI*2);g.fillStyle=col;g.fill();
    }
    g.beginPath();
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,r=i%2?32:66;
      g.lineTo(669+Math.sin(a)*r,429-Math.cos(a)*r);
    }
    g.closePath();g.fillStyle='#ffc74c';g.fill();
    g.fillStyle='#fff';g.font='bold 67px Arial';g.fillText('07',236,429);
    return B.toTexture(c);
  }
  const shell=RT.ASSETS?.vehicles && K.find(RT.ASSETS.vehicles,'car_sedan');
  if (shell) {
    const film=livery();
    for(const {geometry,material} of K.mergeAtOrigin(shell,o=>!K.isUnder(o,'wheel_'))) {
      const name=material.name;
      let m=K.convert(material);
      if (name==='Seam' || name==='Paint') {
        const {position:p,normal:n}=geometry.attributes,uv=[];
        // Project each triangle as a unit so text never wraps over the hood.
        for(let i=0;i<p.count;i+=3) {
          const side=n.getX(i)+n.getX(i+1)+n.getX(i+2);
          const near=Math.abs(side)>1.28;
          for(let j=i;j<i+3;j++) uv.push(near ? .5-Math.sign(side)*p.getZ(j)/4.6 : .5,near ? p.getY(j)/1.5 : .94);
        }
        geometry.setAttribute('uv', new T.Float32BufferAttribute(uv,2));
        m=B.M({map:film},{roughness:.25,metalness:.22});
      } else if(name==='Headlight') m=new T.MeshBasicMaterial({color:0xfff5de});
      else if(name==='Glass') m=B.M({color:0x1c3246},{roughness:.15,metalness:.48});
      else if(name==='Trim') {
        const p=geometry.attributes.position;
        for(let i=0;i<p.count;i++) if(p.getY(i)<.235)p.setY(i,.235);
      }
      const mesh=add(geometry,m);
      mesh.castShadow=true;
    }
    for(const suffix of ['fl','fr','rl','rr']) {
      const wheel=K.find(shell,'car_sedan_wheel_'+suffix);
      const position=wheel.position.clone().applyAxisAngle(new T.Vector3(0,1,0),Math.PI);
      const rim=new T.Group();
      rim.position.copy(position);
      root.add(rim);wheels.push(rim);
      for (const {geometry,material} of K.mergeAtOrigin(shell,o=>K.isUnder(o,'wheel_'+suffix))) {
        geometry.translate(-position.x,-position.y,-position.z);
        const m=material.name==='Rim'?B.M({color:0x374152},{metalness:.65,roughness:.38}):K.convert(material);
        rim.add(new T.Mesh(geometry,m));
      }
    }
  } else {
    root.add(RT.Vehicles.mergedMesh('sedan',enamel,0xf3f4f2).mesh);
    for(const d of [-1,1]){
      const m=add(new T.PlaneGeometry(2.06,.64), B.M({map:livery()}), d*.945,.66,0);
      m.rotation.y=d*Math.PI/2;
    }
  }
  // Front push bumper, lower intake, light-bar feet, aerial and trim.
  for(const s of [-1,1]) {
    parts.box(s*.9,1.012,1.122,.234,.052,.072,navy);
    parts.box(s*.822,.969,1.122,.074,.092,.084,navy);
    parts.box(s*.414,.286,2.46,.083,.624,.128,navy);
    parts.box(s*.414,.35,2.529,.034,.512,.012,steel);
    parts.box(s*.44,1.425,-.08,.11,.149,.22,navy);
    parts.box(s*.651,.41,2.381,.175,.074,.024,steel);
    parts.box(s*.635,.405,2.403,.123,.052,.022,0xfff6de);
  }
  parts.box(0,.253,2.321,1.53,.082,.16,navy);
  parts.box(0,.536,2.475,.89,.062,.095,navy);
  parts.box(0,.786,2.475,.89,.062,.095,navy);
  parts.box(0,.794,2.528,.79,.022,.014,steel);
  parts.box(0,1.50,-.08,1.55,.054,.27,navy);
  parts.box(0,1.673,-.08,1.53,.024,.248,steel);
  parts.cyl(-.41,.946,-1.78,.012,.923,navy,6,.006);
  parts.cyl(-.41,.929,-1.78,.045,.091,navy,8,.022);
  const kit=parts.build(B.M({vertexColors:true},{metalness:.36,roughness:.38}));
  kit.castShadow=true;root.add(kit);
  const [plate,g]=B.canvas(512,128);
  g.fillStyle='#ffc333';g.fillRect(0,0,512,128);g.fillStyle='#071a30';
  g.font='900 87px Arial';g.textAlign='center';g.fillText('PD  07',256,96);
  const plateMat=B.M({map:B.toTexture(plate)});
  for(const s of [-1,1])add(new T.PlaneGeometry(.53,.135),plateMat,0,s>0 ? .419 : .51,s*2.419).rotation.y=s>0?0:Math.PI;
  const [hood,h]=B.canvas(512,160);
  h.fillStyle='#ffd062';h.textAlign='center';h.font='italic 900 103px Arial';h.fillText('POLICE',256,118);
  const decal=add(new T.PlaneGeometry(1.18,.37),B.M({map:B.toTexture(hood),transparent:true,depthWrite:false}),0,.937,1.691);
  decal.rotation.x=-Math.PI/2+.107;
  // Local falloff textures keep the lights legible without bloom or real-time
  // point lights. They do not change the shaders on the rest of the city.
  function falloff(shadow) {
    const [c,g]=B.canvas(128,128);
    const fade=g.createRadialGradient(64,64,0,64,64,64);
    for(const [at,a] of (shadow?[[0,.9],[.57,.79],[1,0]]:[[0,1],[.09,.86],[.27,.43],[.6,.11],[1,0]]))
      fade.addColorStop(at,'rgba('+(shadow?'0,0,0':'255,255,255')+','+a+')');
    g.fillStyle=fade;g.fillRect(0,0,128,128);
    return B.toTexture(c);
  }
  const glow=falloff(false);
  add(new T.PlaneGeometry(3.47,6.45).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:falloff(true),transparent:true,depthWrite:false}),0,.055,0);
  const lights=[], peak=new T.Color(.98,.98,1);
  for(const s of [-1,1]) {
    const color=s>0?0xff1637:0x146aff;
    const led=new T.MeshBasicMaterial({color,toneMapped:false});
    const white=new T.MeshBasicMaterial({color:0xfff8e6,toneMapped:false});
    const halo=new T.SpriteMaterial({map:glow,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false});
    const pool=new T.MeshBasicMaterial({map:glow,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false});
    for(const x of [.174,.545]){
      add(new T.BoxGeometry(.361,.135,.233),led,x*s,1.611,-.08);
      for(let j=-1;j<=1;j++)add(new T.BoxGeometry(.076,.04,.241),white,(x+.1*j)*s,1.615,-.08);
    }
    add(new T.BoxGeometry(.243,.088,.066),led,.216*s,.671,2.362);
    for(const [x,y,z,w] of [[.51,1.61,.061,1.65],[.21,.68,2.418,.75]]) {
      const haloMesh=new T.Sprite(halo);
      haloMesh.position.set(x*s,y,z);haloMesh.scale.set(w,w*.72,1);haloMesh.renderOrder=5;root.add(haloMesh);
    }
    add(new T.PlaneGeometry(4,5).rotateX(-Math.PI/2),pool,1.07*s,.068,2.65);
    lights.push({s,led,white,halo,pool,color:new T.Color(color)});
  }
  function update(t,travel,reduced) {
    for(const wheel of wheels) wheel.rotation.x+=travel/.34;
    for(const l of lights) {
      // A slow crossfade with no full-frame flashing. Steady in Reduce motion.
      const v=reduced ? .76 : .5+.5*Math.sin(t*6.4)*l.s;
      l.led.color.copy(l.color).multiplyScalar(.58+v*1.7);
      l.white.color.copy(l.color).lerp(peak,v*.9);
      l.halo.opacity=.25+.74*v;
      l.pool.opacity=.09+.33*v;
    }
  }
  return {root,update};
};
