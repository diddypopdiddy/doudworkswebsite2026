/* Parking camera. The rails follow the rear axle's turning circle, with
 * crossbars at one, three and five metres from the rear bumper. */
RT.createParkingCamera = function(scene, camera, canvas) {
  const T = THREE, span = 30, width = 1.02;
  const geo = new T.BufferGeometry(), pts = [], colors = [], tint = new T.Color();
  for(let k=0; k<2*span+3; ++k) {
    const stripe = k<2*span ? k%span : (k-2*span)*10+4;
    tint.set(stripe<5 ? 0xff594c : stripe<15 ? 0xffcc33 : 0x47edbc);
    for (let i=0;i<6;++i) { pts.push(0,0,0); colors.push(tint.r,tint.g,tint.b); }
  }
  const xyz=new T.Float32BufferAttribute(pts,3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',xyz);
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const rails=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.93,depthWrite:false}));
  rails.name='Parking guides';rails.frustumCulled=false;rails.visible=false;rails.renderOrder=4;
  scene.add(rails);
  let lastSteer=Infinity;
  function paint(steer) {
    let n=0;
    const curve=Math.tan(steer)/2.5;
    function pt(x,d){
      const angle=d*curve;
      const side = Math.abs(curve)<.0001 ? 0 : (Math.cos(angle)-1)/curve;
      const back = Math.abs(curve)<.0001 ? d : Math.sin(angle)/curve;
      xyz.setXYZ(n++,side+x*Math.cos(angle)-.75*Math.sin(angle),.1,-1.25-back-x*Math.sin(angle)-.75*Math.cos(angle));
    }
    function quad(a,b,d,e){pt(a,d);pt(b,d);pt(b,e);pt(a,d);pt(b,e);pt(a,e);}
    for(const sign of [-1,1]) for(let i=0;i<span;i++)quad(sign*width-.045,sign*width+.045,i*.2,(i+1)*.2);
    for(const d of [1,3,5])quad(-width,width,d,d+.075);
    xyz.needsUpdate=true;
  }
  return function parkingCamera(active,s) {
    if(active!==rails.visible){
      canvas.classList.toggle('reverse-view',active);
      rails.visible=active;
    }
    if(!active) return;
    const fx=Math.sin(s.heading),fz=Math.cos(s.heading);
    camera.position.set(s.x-1.96*fx,1.4,s.z-1.96*fz);
    camera.lookAt(s.x-9*fx,-.92,s.z-9*fz);
    rails.position.set(s.x,0,s.z);
    rails.rotation.y=s.heading;
    if(Math.abs(lastSteer-s.steer)>.0001) {paint(s.steer);lastSteer=s.steer;}
  };
};
