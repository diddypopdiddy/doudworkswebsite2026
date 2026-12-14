/* Street finishes. One shared contact map is baked from actual lot footprints.
 * The markings, tree pits, paving seams and cast iron use a single static batch. */
RT.createStreets = function ({scene, map, quality, solid, flat, trees, upgradedBlock}) {
  const B = RT.Build, T = THREE, rand = RT.U.seeded(3172);
  const detail = new B.Batch(), lights = new B.Batch();
  const ink = 0x29313b, copper = 0xab7148, wood = 0xb67946;
  const size = quality.pbr ? 2048 : 1024;
  const [bake,g] = B.canvas(size,size);
  g.fillStyle='#fff'; g.fillRect(0,0,size,size);
  g.translate(size/2,size/2);g.scale(size/520,size/520);
  // Soft shade near walls, trunks, poles and parked cars, including on Low.
  const [spot,brush]=B.canvas(64,64);
  const grad=brush.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'#000');grad.addColorStop(.37,'#0009');grad.addColorStop(1,'#0000');
  brush.fillStyle=grad;brush.fillRect(0,0,64,64);
  function shade(x,z,w,d,a=.65){
    g.globalAlpha=a;g.drawImage(spot,x-w/2,z-d/2,w,d);g.globalAlpha=1;
  }
  function footprint(x,z,w,d,amount=.16) {
    for(const spread of [3.3,1.8,.8,.3,.06]){
      g.fillStyle='rgba(12,19,28,'+amount+')';
      g.fillRect(x-w/2-spread,z-d/2-spread,w+2*spread,d+2*spread);
    }
  }
  function paving(material) {
    // All four batches are in absolute metre coordinates and share this UV set.
    material.onBeforeCompile = shader=>{
      shader.uniforms.pavingBake={value:baked};
      shader.vertexShader='varying vec2 vGround;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n vGround = vec2(position.x,-position.z)/520.0 + .5;');
      shader.fragmentShader='uniform sampler2D pavingBake; varying vec2 vGround;\n'+shader.fragmentShader.replace('#include <map_fragment>',
        '#include <map_fragment>\n diffuseColor.rgb *= texture2D(pavingBake, vGround).rgb;');
    };
    return material;
  }
  function bench(x,z,r) {
    const sx=Math.sin(r),cz=Math.cos(r);
    function bar(u,y,v,w,h,d,color){detail.rbox(x+cz*u+sx*v,y,z-sx*u+cz*v,w,h,d,r,color);}
    for(const side of [-.69,.69]){
      bar(side,.44,0,.078,.49,.38,ink);
      bar(side,.84,-.215,.06,.68,.065,ink);
      bar(side,.865,.02,.061,.06,.53,ink);
      bar(side,.77,.25,.055,.23,.06,ink);
    }
    for(let k=0;k<5;k++)bar(0,.67,.22-k*.102,1.81,.056,.087,k%2?wood:copper);
    for(let k=0;k<3;k++)bar(0,.84+k*.13,-.205,1.81,.109,.06,k%2?copper:wood);
    shade(x,z,3.4-1.8*Math.abs(sx),1.6+1.8*Math.abs(sx));
  }
  function bin(x,z) {
    detail.cyl(x,.2,z,.27,.91,0x234b43,10,.305);
    detail.cyl(x,1.1,z,.327,.088,ink,12,.31);
    detail.cyl(x,1.185,z,.201,.011,0x11151a,10);
    for(const y of [.23,.94])detail.cyl(x,y,z,y>.5?.311:.283,.06,ink,10);
    shade(x,z,1.65,1.65);
  }
  function hydrant(x,z) {
    const red=0xc83220;
    detail.cyl(x,.16,z,.15,.77,red,10);
    for(const y of [.2,.81])detail.cyl(x,y,z,.183,.065,0x872923,10);
    detail.cyl(x,.915,z,.172,.125,red,10,.065);
    detail.cyl(x,1.03,z,.042,.055,ink,6);
    for(const side of [-1,1]){
      const geo=new T.CylinderGeometry(.097,.097,.118,8);
      detail.addGeometry(geo,new T.Matrix4().makeRotationZ(Math.PI/2).setPosition(x+.191*side,.66,z),red);
      geo.dispose();
    }
    shade(x,z,1.1,1.1);
  }
  function parking(x,z,r,onRoad) {
    const w=2.48,d=5.22;
    const along=Math.abs(Math.sin(r))>.5;
    shade(x,z,along?d*1.34:w*1.44,along?w*1.44:d*1.34,.92);
    shade(x,z,along?d:w,along?w:d,.93);
    // The two cars on the asphalt sit at street level, driveway cars on the slab.
    return onRoad ? .032 : .18;
  }
  function streets() {
    const L=map.lot;
    for(const s of map.segments) {
      const a=map.nodes[s.a],b=map.nodes[s.b], along=s.axis==='x';
      const start=along?a.x:a.z, axis=along?a.z:a.x;
      const n0=(along?a.halfX:a.halfZ)+map.CORNER, n1=map.SP-(along?b.halfX:b.halfZ)-map.CORNER;
      const half=s.width/2;
      function xz(u,v){return along?[start+u,axis+v]:[axis+v,start+u]}
      function slab(u0,u1,v,w,y,color){
        const [x,z]=xz(u0,v-w/2),[xx,zz]=xz(u1,v+w/2);
        detail.rect(x,z,xx,zz,y,color);
      }
      for(const side of [-1,1]){
        // Gutter, expansion joints and drains stop at driveways.
        const breaks=[n0,n1];
        if(along&&side>0&&axis===45&&a.x===-135)breaks.splice(1,0,L.x0-start,L.x1-start);
        if(!along&&side>0&&axis===225&&a.z===-45)breaks.splice(1,0,map.overlook.z0-start,map.overlook.z1-start);
        for(let k=0;k<breaks.length;k+=2){
          const begin=breaks[k],end=breaks[k+1];
          const v=side*(half-.165);
          slab(begin,end,v,.33,.042,0x87888b);
          slab(begin,end,side*(half-.32),.03,.046,0x484950);
          const [cx,cz]=xz((begin+end)/2,v);
          shade(cx,cz,along?end-begin:1.4,along?1.4:end-begin,.41);
          for(let u=begin+.7;u<end;u+=3.1){
            slab(u,u+.027,v,.32,.048,0x545456);
            if (u>begin+1 && u<end-2 && side*(along?-1:1)>0 && u<begin+5.8) {
              slab(u,u+.64,v,.355,.05,ink);
              for(let j=0;j<7;j++)slab(u+.035+j*.087,u+.069+j*.087,v,.28,.054,0x696c70);
            }
          }
        }
        // Subtle longitudinal tire wear. The crosswalk and the stop line stay clean.
        for(const offset of [-.745,.745]){
          const [cx,cz]=xz((n0+n1)/2,side*half*.5+offset);
          shade(cx,cz,along?n1-n0:.94,along?.94:n1-n0,.225);
        }
      }
      const [x,z]=xz(23+rand()*44,(rand()>.5?1:-1)*1.12);
      detail.cyl(x,.032,z,.34,.016,0x343437,18);
      detail.cyl(x,.046,z,.302,.006,0x575357,18);
      for(let i=-3;i<=3;i++){
        const edge=Math.sqrt(.068-i*i*.0049);
        detail.rect(x-edge,z+i*.07-.009,x+edge,z+i*.07+.009,.054,0x322e33);
      }
    }
    // Back line, stress joints and scuffs in the learning lot.
    flat.rect(L.x0+4,L.z1-.73,L.x1-3,L.z1-.58,.055,0xece9dd);
    for(let j=0;j<7;j++){
      const x=L.x0+6.5+j*5;
      for(const dx of [-.77,.77])shade(x+dx,L.z1-4.75,.88,9,.265);
      shade(x,L.z1-5,1.3,2.6,.17);
    }
    for(const x of [L.x0,L.x1]) {
      for(let k=0;k<5;k++)detail.rect(x-.18,L.z0+.5+k*.92,x+.18,L.z0+1.42+k*.92,.206,k%2?0x363942:0xf0b834);
    }
  }

  // Maple Street has its own hand-built block. Recessed shop windows get
  // suspended lamps, trim and street-level displays in front of the shelving.
  function mapleFronts() {
    if(!upgradedBlock)return;
    const {x0,x1}=upgradedBlock.block;
    const mx=(x0+x1)/2, corner=34.9;
    const [panel,ctx]=B.canvas(2048,512);
    const names=['ROOK & PINE','MAPLE STREET','CEDAR','HOPPER','MAPLE'];
    const sub=['BOOKS','BAKERY','COFFEE','HARDWARE','TAILOR'];
    const bg=['#18423b','#852e23','#173c50','#283441','#74472b'];
    const signs = new B.Batch();
    const add=(x,y,z,w,h,u0,v0,u1,v1)=>{
      const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;
      signs.addTris([[l,b,z],[r,b,z],[r,t,z],[l,b,z],[r,t,z],[l,t,z]],0xffffff,[[u0,v0],[u1,v0],[u1,v1],[u0,v0],[u1,v1],[u0,v1]]);
    };
    const fronts=[[-27.8,14.4],[-13.2,14.2],[0,11.9],[13.9,15.4],[28.8,13.8]];
    for(const [id,[offset,w]] of fronts.entries()){
      const x=mx+offset, y=id*100;
      ctx.fillStyle=bg[id];ctx.fillRect(0,y,2048,100);
      ctx.fillStyle='#ffe4aa';ctx.fillRect(0,y+5,2048,2);ctx.fillRect(0,y+93,2048,2);
      ctx.font='bold 68px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle='#fff4dc';ctx.fillText(names[id]+'   '+sub[id],1024,y+52);
      for(const side of [-1,1]){
        const dx=1024+side*608;
        ctx.fillStyle='#edc972';ctx.fillRect(dx-84,y+49,168,2);
        ctx.beginPath();ctx.arc(dx+side*102,y+50,6,0,Math.PI*2);ctx.fill();
      }
      add(x,3.64,35.083,w-.47,.592,.001,1-(y+98)/512,.999,1-(y+2)/512);
      const n=Math.round(w/3.35),step=w/n;
      for(let i=0;i<n;i++){
        const bx=x+(i+.5)*step-w/2;
        if(i===Math.floor(n/2)){
          detail.box(bx,.24,34.75,.077,2.05,.081,ink);
          detail.box(bx+.14,1.02,34.795,.037,.38,.048,0xe7ba6c);
          continue;
        }
        detail.box(bx,.84,34.395,step*.68,.14,.35,wood);
        for(let j=0;j<3;j++){
          const px=bx+step*.235*(j-1);
          detail.cyl(px,2.43,34.1,.014,.42,ink,5);
          detail.cyl(px,2.28,34.1,.175,.16,copper,8,.045);
          lights.cyl(px,2.256,34.1,.113,.032,0xffd594,8);
        }
        if (id===0 || id===3){
          for(let j=0;j<12;j++){
            const height=.17+rand()*.23;
            detail.box(bx+(j-5.5)*step*.051,.97,34.39,step*.045,height,.2,
              [0xffbc4c,0xd35740,0xf3e5ca,0x6d9c87,0xb09973][Math.floor(rand()*5)]);
          }
        } else {
          for(let j=-2;j<=2;j++)detail.cyl(bx+j*.37,.98,34.36,.119,.2+rand()*.22,j%2?0xe2b277:0xf0e9ce,8,.091);
        }
      }
      for(const side of [-1,1]){
        const px=x+side*(w*.5-.73),pz=corner+.47;
        detail.cyl(px,.17,pz,.29,.52,copper,9,.37);
        detail.cyl(px,.65,pz,.388,.104,0x82482b,9);
        bouquet(px,.74,pz,1.03,id);
      }
    }
    const tex=B.toTexture(panel);
    const sign=signs.build(B.M({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.48}));
    sign.name='Maple Street signboards'; scene.add(sign);
  }

  const flowers=[0xffc335,0xf47258,0xf5ecdb,0xda5473,0xf8a250];
  function bouquet(x,y,z,s,id) {
    for(let i=0;i<21;i++){
      const a=i*2.4,r=Math.sqrt(i/21);
      const tx=x+Math.sin(a)*r*s*.4,tz=z+Math.cos(a)*r*s*.4;
      const p=[tx,y+s*(.58-.3*r+.17*rand()),tz];
      const root=[x,y,z],edge=[tx+.13*s,y+s*.2,tz+.07*s];
      detail.addTris([root,p,edge,edge,p,root],i%2?0x588136:0x38592b);
      if(i%3!==0)detail.addTris([p,[tx-.08*s,p[1]-.08*s,tz+.09*s],[tx+.08*s,p[1]-.078*s,tz-.06*s],
        p,[tx+.081*s,p[1]-.08*s,tz+.061*s],[tx-.08*s,p[1]-.072*s,tz-.09*s]],flowers[id%5]);
    }
  }
  function plantings() {
    for(const t of trees){
      if(Math.abs(t.x)>252||Math.abs(t.z)>252)continue;
      const {x,z,s}=t;
      shade(x,z,s*7,s*7,.38);
      shade(x,z,s*2.1,s*2.1,.85);
      if(t.kind===2 || t.y!=null)continue;
      const onWalk=map.blocks.some(b=>b.type!=='office'&&Math.min(x-b.x0,b.x1-x,z-b.z0,b.z1-z)>0&&
        Math.min(x-b.x0,b.x1-x,z-b.z0,b.z1-z)<2);
      if(!onWalk)continue;
      detail.rect(x-.65,z-.65,x+.65,z+.65,.207,0x666259);
      detail.rect(x-.57,z-.57,x+.57,z+.57,.212,0x49382c);
      for(const sign of [-1,1])detail.rect(x+sign*.49-.04,z-.52,x+sign*.49+.04,z+.52,.217,0x323635);
    }
  }
  const lamps=[];
  function lamp(x,z,ax,az){
    lamps.push([x,z,ax,az]);
    detail.cyl(x,.17,z,.207,.54,ink,8,.152);
    detail.cyl(x,.7,z,.17,.078,0xb59962,8);
    detail.cyl(x,.76,z,.105,6.29,ink,8,.061);
    const p=new T.Vector3(ax,1.17,az);
    const arm=new T.CylinderGeometry(.049,.074,p.length(),6);
    const rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),p.normalize());
    detail.addGeometry(arm,new T.Matrix4().makeRotationFromQuaternion(rot).setPosition(x+ax*.5,6.37,z+az*.5),ink);
    arm.dispose();
    detail.box(x+ax,6.92,z+az,ax?.78:.36,.135,az?.78:.36,ink);
    lights.box(x+ax,6.858,z+az,ax?.71:.32,.065,az?.71:.32,0xffeed2);
    shade(x,z,1.52,1.52);
  }
  const baked=new T.CanvasTexture(bake);
  const shine=B.M({vertexColors:true,emissive:0xffc675,emissiveIntensity:.35});
  let animate;
  function finish(){
    streets();plantings();mapleFronts();
    animate=RT.createNeighborhood({scene,quality,detail,lights,shade,bouquet,upgradedBlock,lamps});
    const kit=detail.build(B.M({vertexColors:true},{roughness:.74}));
    kit.receiveShadow=true; kit.name='Curbs, ironwork and street furniture';
    scene.add(kit,lights.build(shine));
  }
  return {bench,bin,hydrant,lamp,footprint,shade,parking,finish,paving,bouquet,update:time=>animate(time),setDusk(f){shine.emissiveIntensity=.34+f*3.2;}};
};
