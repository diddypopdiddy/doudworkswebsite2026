/* The hatch reflects a small, shadow-free version of the streets around it.
 * The six views share one batch, the town sky and the exterior dimensions
 * of the buildings. No second pass through the main scene or its lights. */
RT.createCoachwork = function(car,world,sky,quality,renderer) {
  const T=THREE, B=RT.Build;
  if(!car.setPaint) return ()=>{};
  const high=quality.bloom, low=!quality.pbr;
  const town=new T.Scene(), batch=new B.Batch();
  const {buildings,trees}=world.surroundings;
  const addBlock=([x,z,w,d,h,c,y=0])=>batch.box(x,y,z,w,h,d,c,{tileU:3.3,tileV:3.55,ao:.52});
  for(const block of buildings) addBlock(block);
  // The hand-modeled storefronts have a continuous facade on Maple.
  if(world.upgradedBlock) {
    for(const [i,c] of [0x773f36,0xcec1ad,0x824136,0xbba684,0x65352a].entries())
      addBlock([-118+14.3*i,27,14.3,15,i%2?10:13,c]);
    addBlock([-90,-6,67,37,17,0x776460]);
  }
  const crown=new T.IcosahedronGeometry(1), matrix=new T.Matrix4();
  for (const {x,z,s,kind,y} of trees) {
    if(kind===2 || y || Math.abs(x)>237 || Math.abs(z)>237)continue;
    batch.box(x,0,z,.23,4.3*s,.23,0x38291c,{noTop:true});
    batch.addGeometry(crown,matrix.makeScale(2.75*s,3.8*s,2.75*s).setPosition(x,5.75*s,z),
      kind===1?0x234232:0x3b613b);
  }
  crown.dispose();
  batch.rect(-500,-500,500,500,0,0x494954);
  const m=new T.MeshBasicMaterial({map:B.windowTexture(),vertexColors:true});
  town.add(batch.build(m));
  const dome=new T.Mesh(sky.dome.geometry,sky.dome.material);
  town.add(dome);
  const rt=new T.WebGLCubeRenderTarget(high?128:low?32:64,{minFilter:T.LinearFilter,generateMipmaps:false});
  const probe=new T.CubeCamera(.28,1900,rt);
  const origin=new T.Vector3(1e4,0,0);
  let lastTime=-1;
  function enamel(material,glass) {
    material.customProgramCacheKey=()=>glass?'hatch-glass':'hatch-paint';
    material.onBeforeCompile=shader=>{
      shader.uniforms.townView={value:rt.texture};
      shader.uniforms.townOrigin={value:origin};
      // Project the view ray from the panel, not the car origin. This lets
      // the world slide over the clear coat between capture positions.
      shader.fragmentShader='uniform samplerCube townView; uniform vec3 townOrigin;\n'+
        shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 eyeDir=normalize(vViewPosition);
          vec3 ray=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
          vec3 point=cameraPosition-(vec4(vViewPosition,0.0)*viewMatrix).xyz;
          vec3 corrected=ray+(point-townOrigin)*(.057*(1.0-abs(ray.y)));
          vec3 townLight=textureCube(townView,corrected).rgb;
          float edge=1.0-clamp(dot(normal,eyeDir),0.,1.);
          float facing=edge*edge;
          ${glass ? `
            outgoingLight=outgoingLight*.69+townLight*vec3(.55,.74,.86)*(.29+.56*facing);
          ` : `
            outgoingLight=outgoingLight*.97+townLight*(.042+.29*facing);
          `}
          #include <opaque_fragment>`);
    };
  }
  car.root.traverse(o=>{
    if(!o.isMesh)return;
    const label=o.userData.finish;
    if (label==='Paint' || label==='Seam' || label==='HeroGlass')enamel(o.material,label==='HeroGlass');
  });
  const lamps=paintLight();
  const reset=()=>{lastTime=-1;};
  renderer.domElement.addEventListener('webglcontextrestored',reset);
  return function update(){
    if(!car.root.visible)return;
    const p=car.root.position;
    const stride=low?4.4:high?1.6:2.45;
    if((origin.x-p.x)**2+(origin.z-p.z)**2>stride*stride || Math.abs(sky.time-lastTime)>.067) {
      lastTime=sky.time;
      origin.set(p.x,1.17,p.z);
      dome.position.copy(origin);
      probe.position.copy(origin);
      const dusk=RT.U.clamp((sky.time-.73)*4,0,1);
      m.color.setRGB(.84+.14*dusk,.86-.25*dusk,.89-.45*dusk);
      probe.update(renderer,town);
    }
    lamps();
  };

  // Small additive halos stay attached to the lenses. The wider road pools
  // follow the heading, with the brake wash visible in the evening.
  function paintLight(){
    const [c,g]=B.canvas(96,96);
    const falloff=g.createRadialGradient(48,48,0,48,48,48);
    for (const [r,a] of [[0,1],[.17,.67],[.38,.25],[.7,.055],[1,0]])
      falloff.addColorStop(r,'rgba(255,255,255,'+a+')');
    g.fillStyle=falloff;g.fillRect(0,0,96,96);
    const map=B.toTexture(c);
    function pair(x,y,z,w,h,ground,col) {
      const geo=new T.PlaneGeometry(w,h);
      if(ground)geo.rotateX(-Math.PI/2);else geo.rotateY(Math.PI);
      const pair=new B.Batch();
      for (const side of [-1,1]) pair.addGeometry(geo,matrix.makeTranslation(side*x,y,z),0xffffff);
      geo.dispose();
      const mesh=pair.build(new T.MeshBasicMaterial({map,color:col,blending:T.AdditiveBlending,
        transparent:true,depthWrite:false,toneMapped:false,fog:false}));
      mesh.renderOrder=1;
      (ground?car.root:car.root.children[0]).add(mesh);
      return mesh;
    }
    const running=pair(.61,.79,-2.095,.91,.52,false,0xff2311);
    const rear=pair(.68,.064,-2.38,1.9,3.05,true,0xff240d);
    const forward=pair(.68,.064,4.95,4.28,9.6,true,0xffebbe);
    return ()=>{
      const on=car.lamps.tail.color.r>1;
      const dusk=RT.U.clamp((sky.time-.71)*4.1,0,1);
      running.material.opacity=on?.26+.3*dusk:.055+.12*dusk;
      rear.visible=on || dusk>.07;
      rear.material.opacity=on?.135+.46*dusk:.11*dusk;
      forward.visible=dusk>.03;
      forward.material.opacity=.23*dusk;
    };
  }
};
