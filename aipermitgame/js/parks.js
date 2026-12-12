/* Three public spaces. The water, fountain spray and boats share the game's
 * simulation clock. Each landmark has independent bounds for frustum culling. */
RT.createParks = function ({scene,map,quality,streets,addTree,flat,yard,bulbs}) {
  const T=THREE,B=RT.Build,rng=RT.U.seeded(81729);
  const tau=Math.PI*2, iron=0x243944, wood=0xad6a40, teal=0x1d6969, stone=0xe2d6be, brass=0xedb345;
  const lakeGeo=new B.Batch(), parkGeo=new B.Batch(), plazaGeo=new B.Batch();
  const clock={value:0}, sun={value:new T.Vector3()}, dusk={value:0};
  const boats=[];
  // Render only waterfront scenery into one small reflection texture when
  // a shore is nearby. Never draw the entire city again.
  const mirror=new T.Scene(), view=new T.PerspectiveCamera();
  const target=quality.pbr?new T.WebGLRenderTarget(quality.bloom?768:384,quality.bloom?384:192):null;
  const reflected=[], reflectedVP={value:new T.Matrix4()}, mirrorWeight={value:0};
  const aim=new T.Vector3(), normal=new T.Vector3(0,1,0);
  const key=new T.DirectionalLight(0xffedd9,2.85);
  const fill=new T.HemisphereLight(0xe0f0ff,0x8f9271,1.25);
  mirror.add(key,fill);
  function mirrorObject(mesh){
    if(!target)return;
    const reflectedMesh=new T.Mesh(mesh.geometry,mesh.material);
    mirror.add(reflectedMesh);
    reflected.push([mesh,reflectedMesh]);
  }
  function reflect(renderer,camera) {
    if(!target)return;
    const p=camera.position;
    const nearPond=Math.abs(p.x-145)<86 && Math.abs(p.z-181)<66;
    const nearLake=p.x>181 && Math.abs(p.z)<143;
    mirrorWeight.value=0;
    if(!nearPond && !nearLake)return;
    const height=nearPond?.204:.103;
    camera.getWorldDirection(aim);
    if(nearLake && aim.x<-.79)return;
    view.position.copy(p);view.position.y=2*height-p.y;
    view.up.set(0,-1,0);view.lookAt(aim.reflect(normal).add(view.position));
    view.projectionMatrix.copy(camera.projectionMatrix);view.updateMatrixWorld();
    reflectedVP.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
    for(const [source,copy] of reflected){
      copy.position.copy(source.position);copy.quaternion.copy(source.quaternion);copy.scale.copy(source.scale);
    }
    key.position.copy(sun.value);key.intensity=2.75-dusk.value*.75;
    mirror.fog=scene.fog;
    const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
    renderer.setClearAlpha(0);renderer.setRenderTarget(target);renderer.render(mirror,view);
    renderer.setRenderTarget(previous);renderer.setClearAlpha(alpha);mirrorWeight.value=1;
  }
  const unitY=new T.Vector3(0,1,0);
  function rod(b,p,q,r,color,sides=6) {
    const dir=new T.Vector3().fromArray(q).sub(new T.Vector3().fromArray(p));
    const geo=new T.CylinderGeometry(r,r,dir.length(),sides,1,true);
    const turn=new T.Quaternion().setFromUnitVectors(unitY,dir.normalize());
    b.addGeometry(geo,new T.Matrix4().makeRotationFromQuaternion(turn).setPosition((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2),color);
    geo.dispose();
  }
  function install(batch,name,casts=true) {
    const mesh=batch.build(B.M({vertexColors:true},{roughness:.75}));
    mesh.castShadow=casts&&quality.shadows;mesh.receiveShadow=true;
    mesh.name=name;scene.add(mesh);if(batch!==plazaGeo)mirrorObject(mesh);return mesh;
  }
  function board(b,x,y,z,width,title,caption,flip=false) {
    for(const dx of [-1,1]){
      b.box(x+dx*width*.45,.18,z,.21,y+.97,.31,iron);
      b.box(x+dx*width*.45,y+1.15,z,.255,.08,.36,brass);
    }
    b.box(x,y-1,z,width,2,.24,teal);
    b.box(x,y+1,z,width+.26,.13,.4,wood);
    const tex=B.signTexture('banner',[title,caption,'#15434a','#fff4d5']);
    const sign=new T.Mesh(new T.PlaneGeometry(width-.28,1.86),B.M({map:tex,emissive:0xffffff,emissiveIntensity:.24,emissiveMap:tex}));
    sign.position.set(x,y,z+(flip?-.126:.126));if(flip)sign.rotation.y=Math.PI;scene.add(sign);
    streets.shade(x,z,width*1.4,2.15);
  }

  // Filtered noise gives ripples different wavelengths without a reflection
  // render of the whole town. The glint follows the game's moving sun.
  const pixels=new Uint8Array(128*128*4);
  for(let i=0;i<pixels.length;i++)pixels[i]=rng()*256;
  const noise=new T.DataTexture(pixels,128,128);
  noise.wrapT=noise.wrapS=T.RepeatWrapping;
  noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;
  noise.generateMipmaps=true;noise.needsUpdate=true;
  function water(x,y,z,rx,rz,base) {
    const mat=new T.ShaderMaterial({
      defines:target && rx>8 ? { REFLECT_SHORE:1 } : {},
      uniforms:{clock,sun,dusk,mirrorWeight,reflectedVP,reflection:{value:target?.texture||null},noiseTex:{value:noise},base:{value:new T.Color(base)}},
      vertexShader:`
        varying vec3 wp;
        void main(){
          wp=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
        }`,
      fragmentShader:`
        varying vec3 wp;
        uniform vec3 sun,base;
        uniform float clock,dusk;
        uniform sampler2D noiseTex;
        #ifdef REFLECT_SHORE
        uniform mat4 reflectedVP;
        uniform sampler2D reflection;
        uniform float mirrorWeight;
        #endif
        void main(){
          vec3 eye=normalize(cameraPosition-wp);
          vec2 p=wp.xz;
          vec2 t=vec2(clock*.008,clock*.004);
          vec2 bump=texture2D(noiseTex,p*vec2(.047,.016)+t).rg-.5;
          bump+=.74*(texture2D(noiseTex,p*vec2(.019,.034)-t.yx).gb-.5);
          bump+=.47*(texture2D(noiseTex,p*.11+t*.71).ba-.5);
          vec3 n=normalize(vec3(bump.x*.21,1.,bump.y*.17));
          vec3 r=reflect(-eye,n);
          float shore=smoothstep(-.09,.16,r.y);
          float f=pow(1.-max(0.,dot(n,eye)),4.);
          vec3 sky=mix(vec3(.37,.68,.97),vec3(.99,.54,.26),dusk);
          vec3 color=mix(base*(1.-.34*dusk),mix(vec3(.05,.19,.2),sky,shore),.16+f*.55);
          #ifdef REFLECT_SHORE
          vec4 ndc=reflectedVP*vec4(wp,1.);
          vec2 uv=ndc.xy/ndc.w*.5+.5+bump*vec2(.008,.034);
          vec4 mirrorColor=texture2D(reflection,uv);
          color=mix(color,mirrorColor.rgb*.83+base*.17,mirrorColor.a*mirrorWeight*(.49+.38*f));
          #endif
          float spark=max(dot(sun,r),0.);
          color+=vec3(1.,.84,.56)*(pow(spark,86.)*.53+pow(spark,650.)*3.5);
          color+=smoothstep(.53,.76,bump.x)*.11;
          gl_FragColor=vec4(color,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const mesh=new T.Mesh(new T.CircleGeometry(1,96),mat);
    mesh.rotation.x=-Math.PI/2;mesh.scale.set(rx,rz,1);mesh.position.set(x,y,z);scene.add(mesh);
  }

  const rocks=new T.DodecahedronGeometry(1,0);
  function shore(b,x,z,rx,rz,n) {
    for(let i=0;i<n;i++){
      const a=tau*i/n, qx=x+rx*Math.cos(a),qz=z+rz*Math.sin(a);
      if (rx===38 && Math.abs(qx-(x-10))<2.6 && qz<z) continue;
      const r=.27+rng()*.58;
      b.addGeometry(rocks,new T.Matrix4().makeRotationY(a*4).scale(new T.Vector3(r,.16+r*.57,r*.92)).setPosition(qx,.09,qz),
        [0x949288,0x6c736b,0xb5aa95,0x766852][i%4]);
      if(i%4!==0)continue;
      for(let j=0;j<14;j++){
        const px=qx+(rng()-.5)*1.45,pz=qz+(rng()-.5)*1.45;
        const h=.44+rng()*.81;
        const v=[[px-.08,.14,pz],[px+(rng()-.5)*.59,h,pz+.17],[px+.08,.14,pz+.07]];
        b.addTris([...v,...v.reverse()],j%2?0x7f933b:0xb0b456);
      }
    }
  }
  function yacht(px,pz,scale,angle,color){
    const b=new B.Batch();
    b.cyl(0,.01,0,1,.88,0xeee7d1,12,1.34);
    b.cyl(0,.82,0,1.34,.135,iron,12);
    b.cyl(0,.96,0,1.31,.05,wood,12);
    b.cyl(0,1,0,.053,9.6,iron,6);
    for (const side of [1,-1]){
      const tip=side===1?10.46:8.9;
      const P=(u,v)=>[.33*Math.sin(u*Math.PI)*Math.sin((v+.05)*Math.PI),1.42+(tip-1.42)*v,side*(.045+u*1.16*(1-v))];
      for(let i=0;i<7;i++)for(let j=0;j<6;j++){
        const a=P(i/7,j/6),d=P(i/7,(j+1)/6),c=P((i+1)/7,(j+1)/6),e=P((i+1)/7,j/6);
        const q=[a,d,c,a,c,e];
        b.addTris([...q,...q.reverse()],(j===1||j===4)&&side===1?color:0xfff1d7);
      }
    }
    const boat=install(b,'Lakeview sailboat',false);
    boat.position.set(px,.13,pz);boat.scale.set(scale,scale,scale*3.1);boat.rotation.y=angle;
    boats.push({boat,px,pz});
  }
  function lake(ext,ov) {
    const b=lakeGeo;
    water(ext.x1+248,.103,0,221,256,0x12648a);
    shore(b,ext.x1+248,0,221,256,980);
    // Timber rail and stainless cables with a broad gap facing the water.
    for(let i=0;i<3;i++){
      const side=i===0, span=side ? ov.z1-ov.z0:ov.x1-ov.x0;
      const n=Math.ceil(span/2.85);
      const point=(k,h)=>side?[ov.x1+.34,h,ov.z0+span*k/n]:[ov.x0+k*span/n,h,i===1?ov.z0-.32:ov.z1+.32];
      for(let j=0;j<=n;j++){
        const [x,,z]=point(j,0);
        b.box(x,0,z,.17,1.04,.17,iron);b.box(x,.22,z,.22,.07,.22,0xb6a786);
      }
      for(const h of [.4,.68,.93])rod(b,point(0,h),point(n,h),.017,0xbab5ab,5);
      const [x,,z]=point(n*.5,0);
      b.box(x,1.035,z,side?.24:span+.24,.108,side?span+.24:.24,wood);
    }
    for(const z of [-14,14]){
      b.box(255,.03,z,2,.38,9,0x756658);
      for(let i=-3;i<=3;i++)addTree(255,z+i,.68,2,.35);
      addTree(255,z+3,1.5,1,.33);
    }
    // Low rocky island with a striped lighthouse, gallery and keeper's house.
    const x=350,z=-36;
    for(let i=0;i<140;i++){
      const a=rng()*tau,r=16*Math.sqrt(rng());
      b.addGeometry(rocks,new T.Matrix4().makeRotationY(a).scale(new T.Vector3(4.1,4.3-r*.2,5.1)).setPosition(x+Math.cos(a)*r,0,z+Math.sin(a)*r*1.95),i%2?0x777970:0x957c67);
    }
    b.cyl(x,2.2,z,4.3,2.3,stone,16,3.8);
    for(let j=0;j<5;j++)b.cyl(x,4.5+j*3.8,z,3.3-.21*j,3.8,j%2?0xb23425:0xfff2d4,18,3.09-.21*j);
    for(let j=0;j<4;j++)b.box(x-3.1+j*.19,6+j*4.4,z,.56,1.6,.91,iron);
    b.cyl(x,23.5,z,2.35,.93,iron,18,3.27);
    b.cyl(x,24.43,z,1.84,.8,iron,14);
    bulbs.cyl(x,25.23,z,1.82,2.51,0xffe4ad,12);
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      b.cyl(x+Math.cos(a)*1.84,25.16,z+Math.sin(a)*1.84,.09,2.7,iron,6);
      b.cyl(x+Math.cos(a)*3.08,24.36,z+Math.sin(a)*3.08,.056,1.08,iron,5);
      rod(b,[x+Math.cos(a)*3.08,25.42,z+Math.sin(a)*3.08],[x+Math.cos(a+tau/12)*3.08,25.42,z+Math.sin(a+tau/12)*3.08],.057,iron,4);
    }
    b.cyl(x,27.7,z,2.33,1.82,0x9b2722,16,.32);
    b.cyl(x,29.4,z,.098,2.17,iron,6);
    b.box(x-2,2,z+11,7,5.4,12,0xf4ddd1);
    b.gable(x-2,7.4,z+11,8.3,13.3,2.64,false,0x983a29);
    for(const d of [7,11,15])b.box(x-5.55,4.13,z+d,.26,2.02,1.38,iron);
    for(let k=0;k<25;k++)addTree(x+5+rng()*7,z-24+rng()*47,.68+rng()*.77,1,1.1);
    yacht(308,17,.98,.02,0xc95230);yacht(387,62,1.34,-.43,0x297586);yacht(344,-84,.79,.12,brass);
    // Irregular wooded ridges. Kept well below the skyline behind the town.
    for(let k=0;k<2;k++){
      for(let j=0;j<28;j++){
        const cz=-325+j*25,rr=50+rng()*41,cx=535+k*111+Math.sin(j)*46;
        b.addGeometry(rocks,new T.Matrix4().makeRotationY(j).scale(new T.Vector3(rr,(k?59:28)*(1.18+Math.sin(j*.65)*.4+rng()*.48),90)).setPosition(cx,-13,cz),k?0x557687:0x32665c);
      }
    }
    for(let i=0;i<166;i++){
      const a=tau*i/166;
      if(Math.cos(a)<-.74)continue;
      addTree(ext.x1+248+Math.cos(a)*225,Math.sin(a)*260,1.32+rng()*1.48,1,0);
    }
    // The timberline sits on the shore, with occasional rocky outcrops.
    for(let k=0;k<87;k++){
      const px=436+rng()*33,pz=(rng()-.5)*410;
      b.addGeometry(rocks,new T.Matrix4().makeRotationY(k).scale(new T.Vector3(22,2+rng()*5.5,32)).setPosition(px,-1,pz),k%2?0x526554:0x536456);
      for(let j=0;j<4;j++) addTree(px+(rng()-.5)*28,pz+(rng()-.5)*25,.81+rng()*1.77,1,2.2);
    }
    install(b,'Lakeview coast',false);
  }

  function park(cx,cz,inner) {
    const b=parkGeo, x=cx+10;
    water(x,.204,cz,38,22,0x126057);shore(b,x,cz,38,22,193);
    // Boardwalk and a copper-roofed gazebo.
    const gx=x-10,gz=cz-16;
    for(let i=0;i<51;i++)b.box(gx,.21,gz-i*.374,3.56,.206,.35,i%2?wood:0xb47749);
    flat.rect(gx-1.79,inner.z0,gx+1.79,gz-18.6,.187,0xcebfa6);
    b.cyl(gx,.24,gz,4.8,.42,wood,8);
    streets.shade(gx,gz-12,6.1,26,.9);
    for(let i=0;i<8;i++){
      const a=(i+.5)*tau/8;
      b.cyl(gx+Math.sin(a)*3.91,0,gz+Math.cos(a)*3.91,.29,.54,iron,8);
      if (i!==3) {
        const at=(angle,h)=>[gx+Math.sin(angle)*4,h,gz+Math.cos(angle)*4];
        for(const y of [.86,1.55,3.7])rod(b,at(a,y),at(a+tau/8,y),.058,stone);
        for(let j=1;j<7;j++){
          const u=j/7,p=at(a,.86),q=at(a+tau/8,.86);
          b.cyl(p[0]+(q[0]-p[0])*u,.86,p[2]+(q[2]-p[2])*u,.027,.69,stone,5);
        }
      }
      rod(b,[gx+Math.sin(a)*5.3,4.25,gz+Math.cos(a)*5.3],[gx+Math.sin(a)*.79,6.54,gz+Math.cos(a)*.79],.062,0x184442);
    }
    for(let i=0;i<8;i++){
      const a=(i+.5)*tau/8;
      b.cyl(gx+Math.sin(a)*4,.46,gz+Math.cos(a)*4,.14,3.66,stone,8);
    }
    b.cyl(gx,4,gz,5.1,.24,stone,8);
    b.cyl(gx,4.24,gz,5.29,2.27,teal,8,.8);
    b.cyl(gx,6.5,gz,.77,.72,stone,8);
    b.cyl(gx,7.2,gz,1.32,.92,teal,8,0);
    for(const sign of [-1,1]){
      for(let k=0;k<7;k++)b.cyl(gx+sign*1.68,.22,gz-4-k*2.4,.072,1.23,wood,6);
      b.box(gx+sign*1.68,1.42,gz-11.2,.105,.106,14.6,wood);
    }
    // Open play tower, inclined slide with rails, ladder and swings.
    const sx=cx-62,sz=cz-10;
    flat.rect(sx-8,sz-6,sx+8,sz+6,.201,0xb18758);
    for(const side of [-1,1]){
      for(const dx of [-1,1])b.cyl(sx+dx*1.18,.2,sz+side*1.18,.102,4.28,0xa7422f,8);
      const p=[sx+1,2.48,sz+side*.54],q=[sx+5.1,.57,sz+side*.54];
      rod(b,p,q,.092,brass,8);
      for(const dx of [-7,-2.7])rod(b,[sx+dx,.22,sz+side*1.53],[sx+dx,3.3,sz],.089,teal,7);
    }
    b.box(sx,2.02,sz,2.62,.23,2.64,wood);
    b.cyl(sx,4.43,sz,2.18,1.24,teal,4,.08);
    const slide=new T.BoxGeometry(4.53,.095,1.12);
    b.addGeometry(slide,new T.Matrix4().makeRotationZ(-.435).setPosition(sx+3.05,1.359,sz),brass);
    slide.dispose();
    for(let i=0;i<6;i++)b.box(sx,.43+i*.31,sz-1.42,1,.084,.18,brass);
    b.box(sx-4.85,3.26,sz,4.58,.16,.18,teal);
    for(const dx of [-5.76,-3.99]){
      b.box(sx+dx,.79,sz,.84,.09,.41,0xa7422f);
      for(let side of [-1,1])b.cyl(sx+dx+side*.34,.84,sz,.018,2.45,iron,5);
    }
    board(b,85,1.68,inner.z0+2.5,7.8,'POND PARK','Lakeview trail',true);
    install(b,'Pond Park pavilion and playground');
  }

  function plaza(b) {
    const kit=plazaGeo;
    // Stone fountain with a bronze armillary sphere. Arcs are parabolic
    // trajectories, with spray travelling along those same paths.
    for(const [y,r,h,c,top] of [[.2,8,.21,0xa19686],[.41,7.5,.2,stone],[.61,7,.39,0xb49c76],[1,7.17,.14,stone],
      [1.14,2.12,.22,0xb8aa8b],[1.36,1.77,1.8,stone,.81],[3.16,1.1,.69,stone,2.8],
      [3.85,2.85,.21,0xad8355],[4.06,.78,.62,iron,.54]])kit.cyl(0,y,0,r,h,c,48,top);
    water(0,1.158,0,6.84,6.84,0x208294);
    for(const [tilt,yaw,r] of [[0,.7,2.4],[.67,-.57,2.5],[-1.04,.1,2.66]]){
      const ring=new T.TorusGeometry(r,.083,6,52);
      const rot=new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,yaw,.27));
      kit.addGeometry(ring,rot.setPosition(0,7.13,0),brass);ring.dispose();
    }
    const gem=new T.IcosahedronGeometry(1.24,1);
    kit.addGeometry(gem,new T.Matrix4().setPosition(0,7.13,0),teal);gem.dispose();
    rod(kit,[-.97,4.46,-.86],[.97,9.8,.86],.079,brass);
    const jets=new B.Batch();
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      const coord=t=>[(5.94-3.99*t)*Math.sin(a),1.17+4*t*(1-t)*(i%2?2:3.65),(5.94-3.99*t)*Math.cos(a)];
      const [x,,z]=coord(0);
      kit.cyl(x,1.13,z,.165,.14,0x957451,8,.09);
      for(let j=0;j<18;j++)rod(jets,coord(j/18),coord((j+1)/18),.044,0xb5efff,5);
    }
    const stream=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.74,depthWrite:false});
    stream.onBeforeCompile=s=>{
      s.uniforms.tFlow=clock;
      s.vertexShader='varying float radial;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nradial=length(position.xz);');
      s.fragmentShader='varying float radial; uniform float tFlow;\n'+s.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\n diffuseColor.a *= .73 + .25*sin(radial*22. + tFlow*34.);');
    };
    scene.add(jets.build(stream));
    // Four garden rooms frame the sightlines down the crossing paths.
    for(const s of [-1,1])for(const t of [-1,1]){
      const x=s*18,z=t*18;
      yard.rectUV(x-9,z-9,x+9,z+9,.23,0xffffff,6);
      for(const off of [-9,9]){
        kit.box(x,.21,z+off,18,.19,.26,stone);kit.box(x+off,.21,z,.26,.19,18,stone);
      }
      for(const [dx,dz] of [[4,4],[-4,-4],[4,-4],[-4,4]])addTree(x+dx,z+dz,1.18,0,.22);
      for(let i=0;i<7;i++){
        addTree(x-7.74*s,z-6*t+2*i*t,.56,2,.23);
        addTree(x-6*s+2*i*s,z-7.74*t,.53,2,.23);
      }
      for(const dz of [11,22,33]) {
        const px=s*6.95,pz=t*dz;
        kit.cyl(px,.21,pz,.162,.58,iron,8,.12);kit.cyl(px,.79,pz,.086,3.44,iron,8,.058);
        bulbs.cyl(px,4.23,pz,.198,.52,0xfff9e0,8,.29);
        kit.cyl(px,4.75,pz,.364,.32,iron,8,.07);
        streets.shade(px,pz,1.3,1.3);
      }
      // Patio umbrellas with individual fabric gores.
      for(const pos of [13,22]){
        const qx=s*31.4,qz=t*pos;
        kit.cyl(qx,.22,qz,.19,.86,iron,8);
        kit.cyl(qx,1.02,qz,1.14,.095,wood,16);
        kit.cyl(qx,1.1,qz,.053,2.19,iron,6);
        for(let i=0;i<12;i++){
          const edge=k=>[qx+Math.sin(k*tau/12)*2.76,2.61,qz+Math.cos(k*tau/12)*2.76];
          const verts=[[qx,3.47,qz],edge(i),edge(i+1)];
          kit.addTris([...verts,...verts.reverse()],i%2?0xfff0cb:s===t?0xd7693d:teal);
        }
        for(let i=0;i<4;i++){
          const a=i*tau/4,dx=Math.sin(a)*1.54,dz=Math.cos(a)*1.54;
          kit.cyl(qx+dx,.2,qz+dz,.103,.49,iron,5);
          kit.cyl(qx+dx,.65,qz+dz,.378,.087,wood,8);
        }
        streets.shade(qx,qz,7,7);
      }
    }
    for(const dx of [-10,10])for(const dz of [-4,4])streets.bench(dx,dz,Math.PI/2*Math.sign(dx));
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      const r=new T.RingGeometry(8.6,8.87,9,1,a,.75);
      kit.addGeometry(r,new T.Matrix4().makeRotationX(-Math.PI/2).setPosition(0,.241,0),teal);
      r.dispose();
    }
    board(kit,12,1.61,b.z1-5.3,8.51,'PATHWAY PLAZA','Fountain gardens');
    for(let i=0;i<8;i++)streets.bouquet(8.5+i,.27,b.z1-4.69,1.35,i%2);
    install(kit,'Pathway Plaza and fountain');
  }

  function update(time,dir){
    clock.value=time;sun.value.copy(dir);
    for(const [i,{boat,px,pz}] of boats.entries()){
      boat.rotation.z=.035*Math.sin(time*1.41+i);
      boat.position.set(px+Math.sin(time*.052+i)*2.8,.147+.053*Math.sin(time*2+i),pz+Math.sin(time*.09+i)*6);
    }
  }
  return {plaza,park,lake,update,reflect,setDusk(f){dusk.value=f;}};
};
