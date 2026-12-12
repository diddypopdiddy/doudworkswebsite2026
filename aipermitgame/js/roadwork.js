/* One short work zone per new route. Position, map, traffic and navigation
 * all reference the same segment. Legacy saves keep their open roads. */
RT.roadworkSites = ['h:3:3','h:4:3','v:5:3'];
RT.createRoadwork = function(scene,map) {
  const T=THREE, B=RT.Build, sites=RT.roadworkSites;
  const zone=new T.Group(), batch=new B.Batch(), lamps=new B.Batch();
  zone.name='Street repairs'; zone.visible=false; scene.add(zone);
  const orange=0xf36515, black=0x252d36, white=0xf6f1df, alloy=0x91a1af;
  // Model the 90 m block along local Z. Leave the two crosswalks open.
  const [face,g]=B.canvas(768,384);
  g.fillStyle='#f8f4e6';g.fillRect(0,0,768,384);
  g.fillStyle='#162733';g.fillRect(12,12,744,360);
  g.fillStyle='#f9f6e9';g.fillRect(22,22,724,340);
  g.fillStyle='#111e2b';g.font='900 148px Arial';g.textAlign='center';
  g.fillText('ROAD',384,161);g.fillText('CLOSED',384,322);
  const tex=B.toTexture(face);
  const sign=new T.MeshBasicMaterial({map:tex});
  const panel=new T.PlaneGeometry(2.25,1.125);
  function cone(x,z){
    batch.box(x,.04,z,.52,.064,.52,black);
    for(const [h,r,y,r2,c] of [[.27,.21,.1,.143,orange],[.16,.143,.37,.106,white],[.25,.106,.53,.041,orange]])
      batch.cyl(x,y,z,r,h,c,10,r2);
  }
  for(const end of [-1,1]){
    const at=31*end;
    for(const x of [-3.65,-1.22,1.22,3.65]){
      for (const dx of [-.82,.82]){
        batch.box(x+dx,.045,at,.36,.095,.79,black);
        batch.box(x+dx,.14,at,.077,1.09,.091,alloy);
      }
      for(const y of [.38,.87]){
        batch.box(x,y,at,2.37,.28,.14,white);
        for (let k=0;k<5;k++){
          const u=x-1.16+k*.46, z=at+end*.072;
          const q=[[u,y,z],[u+.23,y,z],[u+.44,y+.28,z],[u,y,z],[u+.44,y+.28,z],[u+.21,y+.28,z]];
          batch.addTris(end===1?q:q.reverse(),orange);
        }
      }
      batch.cyl(x,1.15,at,.117,.09,black,8);
      lamps.cyl(x,1.24,at,.095,.18,0xffaa0d,10,.078);
    }
    for (const x of [-1.55,1.55]) {
      batch.box(x,.05,at-end*.16,.106,2,.097,alloy);
      batch.box(x,1.55,at-end*.14,2.28,1.15,.08,black);
      const m=new T.Mesh(panel,sign);
      m.position.set(x,2.125,at-.078*end);m.rotation.y=end<0?Math.PI:0;zone.add(m);
    }
    for(const x of [-3.9,-.38,.38,3.9])cone(x,at+end*1.28);
    for(let z=3;z<29;z+=4)cone(end*2.1,end*z);
    batch.box(0,.044,12*end,3.3,.035,20,0x514339);
    for(let i=0;i<8;i++)batch.cyl(-.9+i%4*.54,.073,7*end+Math.floor(i/4)*1.3,.25,.29,0x696664,7,.16);
  }
  // A compact road roller with steel drums and a glazed cabin.
  for (const z of [-1.39,1.39]) {
    const drum=new T.CylinderGeometry(.71,.71,2.37,20).rotateZ(Math.PI/2);
    batch.addGeometry(drum,new T.Matrix4().makeTranslation(0,.75,z),0x667078);drum.dispose();
    for (const x of [-1.19,1.19]) batch.box(x,.59,z,.12,.47,1.16,0xef9b12);
  }
  batch.box(0,.74,0,2.1,.83,2.31,0xe79422);
  batch.box(0,1.53,-.48,2.06,.22,1.84,black);
  batch.box(0,1.75,-.48,1.95,1.57,1.76,0x264250);
  for(const x of [-.95,.95]) for(const z of [-1.36,.39])batch.box(x,1.74,z,.09,1.59,.09,black);
  batch.box(0,3.29,-.48,2.2,.2,2,0xf4aa20);
  lamps.cyl(.82,3.49,-1.05,.098,.21,0xffb015,10);
  const body=batch.build(B.M({vertexColors:true}));
  body.receiveShadow=true;
  const beacons=new T.MeshBasicMaterial({vertexColors:true});
  zone.add(body,lamps.build(beacons));
  let barrier=null, site=null, warned=false;
  function install(id) {
    if(barrier)map.obstacles.splice(map.obstacles.indexOf(barrier),1);
    barrier=null; warned=false;
    site=sites.includes(id)?map.segments.find(s=>s.id===id):null;
    map.closedSegment=site;
    zone.visible=!!site;
    if (!site) return;
    const a=map.nodes[site.a], b=map.nodes[site.b], horizontal=site.axis==='x';
    const x=(a.x+b.x)/2,z=(a.z+b.z)/2,w=site.width/2;
    zone.position.set(x,0,z);zone.rotation.y=horizontal?Math.PI/2:0;
    const hx=horizontal?32.6:w,hz=horizontal?w:32.6;
    barrier={x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz};
    map.obstacles.push(barrier);
  }
  function update(time,reduced,s) {
    if (!site) return;
    beacons.color.setScalar(reduced || time%1.22<.6 ? 2.2 : .52);
    if (warned) return;
    const a=map.nodes[site.a], b=map.nodes[site.b];
    if (Math.min(Math.hypot(a.x-s.x,a.z-s.z),Math.hypot(b.x-s.x,b.z-s.z))>57) return;
    warned=true;
    return site.name+' closed ahead. Follow the blue arrows.';
  }
  return { install, update };
};
