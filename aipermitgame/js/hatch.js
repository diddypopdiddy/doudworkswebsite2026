/* Finish the Blender hatchback in local car space. The livery is projected
 * onto the original body panels so it follows their curvature in turns. */
RT.finishHatch = function (model) {
  const T = THREE, B = RT.Build, body = model.body;
  const trim = new B.Batch(), lens = new B.Batch(), stops = new B.Batch();
  const navy = 0x101e29, alloy = 0xc8d6dd, white = 0xf6f5eb;
  // Coordinates on the sides of the vehicle, in metres, rear to front.
  const [film, g] = B.canvas(2048, 768);
  g.scale(512,-512); g.translate(2,-1.5);
  const paint = g.createLinearGradient(0,.26,0,1);
  for (const [at, color] of [[0,'#004553'],[.26,'#007e8a'],[.68,'#00a0a6'],[.9,'#19bfba'],[1,'#007980']])
    paint.addColorStop(at,color);
  g.fillStyle = paint; g.fillRect(-2,0,4,1.55);
  const line = (path,color,width,fill=false) => {
    g.beginPath();
    for (const [x,y] of path) g.lineTo(x,y);
    if (fill) { g.closePath(); g.fillStyle=color; g.fill(); }
    else { g.strokeStyle=color; g.lineWidth=width; g.stroke(); }
  };
  const dark = '#10202a';
  line([[-2,.88],[-1.9,1],[-1.65,1.46],[.34,1.55],[1.02,1.02],[.9,.97],[-1.6,.96]],dark,0,true);
  line([[-1.72,.946],[.88,.946]],'#c5e6df',.014);
  line([[-2,.78],[-1.38,.78],[-.76,.497],[1.16,.497],[1.22,.32],[-1.55,.32]],'#123245',0,true);
  for (const [x,color] of [[-1.17,'#fff4d5'],[-.99,'#f6b62a'],[-.81,'#f6b62a']])
    line([[x,.76],[x+.134,.76],[x+.405,.545],[x+.271,.545]],color,0,true);
  line([[-.50,.76],[-.06,.76],[.012,.701],[1.69,.701],[1.69,.68],[-.396,.68]],'#fff1c3',0,true);
  line([[-.22,.651],[1.54,.651]],'#efad28',.021);
  for(const z of [-1.25,1.25]){
    g.beginPath(); g.arc(z,.33,.416,0,Math.PI*2);
    g.strokeStyle=dark; g.lineWidth=.049; g.stroke();
  }
  for(const z of [-1.16,-.602,.78]) {
    const end = z < -1 ? .754 : .392;
    line([[z+.021,.977],[z,.92],[z+.015,end+.042],[z+.037,end]],'#063742',.012);
  }
  line([[-.85,.37],[.815,.37]],'#4d6a70',.017);
  const sideMap=B.toTexture(film);
  for(const mesh of body.children) {
    if (!mesh.isMesh) continue;
    const label=mesh.userData.finish;
    if (label === 'Paint' || label === 'Seam') {
      const m=mesh.material;
      m.color.set(0xffffff);
      // Use simple projected coordinates on side faces, a solid swatch
      // for narrow end panels, and a white roof between the glass sections.
      const verts=mesh.geometry.attributes.position, uv=[];
      for(let i=0;i<verts.count;i++){
        const x=Math.abs(verts.getX(i)), y=verts.getY(i), z=verts.getZ(i);
        const end=(Math.abs(z)>1.79 && x<.735) || x> .945;
        uv.push(end ? .72 : (z+2)/4,end ? .53 : y/1.5);
      }
      mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      m.map=sideMap;
      if (m.isMeshStandardMaterial) {m.roughness=.21; m.metalness=.27; m.envMapIntensity=1.65;}
    }
    if(label==='HeroGlass') {
      mesh.material.color.set(0x173648); mesh.material.opacity=.78;
      if(mesh.material.isMeshStandardMaterial) mesh.material.envMapIntensity=2;
    }
  }
  // Chamfered edges catch daylight on the bumper, spoiler and lamp bezels.
  function rounded(batch,x,y,z,w,h,d,r,color,angle=0) {
    const geo = new T.BoxGeometry(w,h,d,6,6,6);
    const p=geo.attributes.position, n=geo.attributes.normal;
    const a=new T.Vector3(), b=new T.Vector3(), hsz=[w/2,h/2,d/2];
    for(let i=0;i<p.count;i++){
      a.fromBufferAttribute(p,i);
      for(let j=0;j<3;j++){
        const u=a.getComponent(j)/hsz[j], s=Math.sign(u);
        b.setComponent(j, s*(hsz[j]-r)*Math.min(1,Math.abs(u)*3));
        a.setComponent(j,s*Math.max(0,(Math.abs(u)*3-1)*.5));
      }
      a.normalize(); n.setXYZ(i,a.x,a.y,a.z);
      b.addScaledVector(a,r); p.setXYZ(i,b.x,b.y,b.z);
    }
    batch.addGeometry(geo,new T.Matrix4().makeRotationX(angle).setPosition(x,y,z),color);
    geo.dispose();
  }
  // Rear hatch, wiper, high-mounted stop light, roof lip and sill.
  rounded(trim,0,1.438,-1.47,1.47,.082,.295,.038,navy,-.09);
  rounded(trim,0,1.478,-1.46,1.47,.056,.303,.027,white,-.09);
  stops.box(0,1.415,-1.627,.56,.032,.017,white);
  trim.box(.175,1.02,-1.865,.56,.024,.035,navy);
  trim.box(0,.982,-1.876,.087,.056,.035,navy);
  rounded(trim,0,.758,-1.986,1.681,.282,.119,.058,navy);
  rounded(trim,0,.941,-1.869,1.56,.051,.127,.024,0x075763);
  rounded(trim,0,.455,-2.043,1.795,.19,.128,.062,0x14313c);
  trim.box(0,.326,-2.055,1.34,.031,.062,alloy);
  trim.box(0,.413,-2.085,.566,.171,.048,navy);
  trim.box(0,.588,-2.017,.33,.024,.015,alloy);
  for (const side of [-1,1]){
    // Raised light pipes, dark dividers and inset reverse/indicator lenses.
    rounded(lens,.609*side,.788,-2.05,.368,.135,.027,.013,0x7c0d1a);
    for(const y of [.757,.809]) stops.box(.611*side,y,-2.069,.328,.026,.02,white);
    stops.box(.771*side,.765,-2.069,.022,.052,.02,white);
    trim.box(.584*side,.396,-2.11,.221,.036,.014,0xd52b22);
    trim.box(side*.954,1.003,.925,.171,.044,.07,navy);
    trim.box(side*.898,.865,-.957,.03,.03,.154,alloy);
  }
  for (const m of [model.mats.reverse,model.mats.blinkL,model.mats.blinkR]){
    for(const o of body.children) if(o.material===m) {
      const p=o.geometry.attributes.position;
      for(let k=0;k<p.count;k++) if(p.getZ(k)<0)p.setZ(k,p.getZ(k)-.051);
    }
  }
  // School crest with the same double chevron as the route.
  const [c,ctx]=B.canvas(512,96);
  ctx.fillStyle='#101e29';ctx.fillRect(0,0,512,96);
  for(let dx of [0,24]){
    ctx.beginPath();ctx.moveTo(210+dx,27);ctx.lineTo(241+dx,27);ctx.lineTo(264+dx,51);ctx.lineTo(234+dx,51);
    ctx.fillStyle=dx?'#ffc23b':'#fff5da';ctx.fill();
  }
  ctx.fillStyle='#eef7f6';ctx.font='bold 23px Arial';ctx.textAlign='center';
  ctx.fillText('P  A  T  H  W  A  Y',256,85);
  const emblem=new T.Mesh(new T.PlaneGeometry(.666,.125),B.M({map:B.toTexture(c)}));
  emblem.position.set(0,.764,-2.048);emblem.rotation.y=Math.PI;body.add(emblem);
  const trimMesh=trim.build(B.M({vertexColors:true},{roughness:.31,metalness:.25}));
  body.add(trimMesh,lens.build(B.M({vertexColors:true})),stops.build(model.mats.tail));
  // Wheel covers rotate with each axle. Machined rings and swept paired spokes.
  const [disc, brush]=B.canvas(256,256);
  brush.translate(128,128);
  for(const [r,col] of [[128,'#151923'],[120,'#c1cbd4'],[111,'#394452'],[104,'#101926'],[75,'#676769'],[66,'#3b4144']]){
    brush.fillStyle=col;brush.beginPath();brush.arc(0,0,r,0,Math.PI*2);brush.fill();
  }
  for(let i=0;i<8;i++){
    for (const [start,end,col] of [[-18,8,'#ccd6dd'],[11,20,'#8a969b']]){
      brush.beginPath();brush.moveTo(start,-21);brush.lineTo(start+16,-109);
      brush.lineTo(end+12,-109);brush.lineTo(end,-22);brush.closePath();brush.fillStyle=col;brush.fill();
    }
    brush.rotate(Math.PI/4);
  }
  for(const [r,col] of [[34,'#1b2633'],[18,'#ffc852']]){
    brush.fillStyle=col;brush.beginPath();brush.arc(0,0,r,0,Math.PI*2);brush.fill();
  }
  const rims=B.M({map:B.toTexture(disc)},{roughness:.31,metalness:.34});
  for (const {wheel,pivot} of model.wheels) {
    const side = -Math.sign(pivot.position.x);
    const face=new T.Mesh(new T.CircleGeometry(.204,40),rims);
    face.rotation.y=side*Math.PI/2;face.position.x=side*.168;
    wheel.add(face);
  }
};
