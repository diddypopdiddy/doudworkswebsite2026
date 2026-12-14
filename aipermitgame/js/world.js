/* Builds the 3D town from the map data. */
RT.buildWorld = function (map, quality) {
  const T = THREE, U = RT.U, B = RT.Build;
  const rnd = U.seeded(20261120);
  const scene = new T.Scene();
  scene.background = new T.Color(0xcfe6fb);
  scene.fog = new T.FogExp2(0xcfe6fb, 0.00325);

  // ---------- light (colours and angle are driven by sky.js) ----------
  const hemi = new T.HemisphereLight(0xdcefff, 0x6a8a4a, 1.35);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff1d6, 2.3);
  sun.position.set(-60, 110, 40);
  sun.castShadow = quality.shadows;
  if (quality.shadows) {
    sun.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
    const c = sun.shadow.camera;
    const reach = quality.bloom ? 65 : 55;
    c.left = -reach; c.right = reach; c.top = reach; c.bottom = -reach; c.near = 10; c.far = 420;
    sun.shadow.bias = -0.00015;
    sun.shadow.normalBias = 0.085;
    sun.shadow.radius = 1.65;
  }
  scene.add(sun); scene.add(sun.target);

  const maple = RT.ASSETS?.maple;
  const upgradedBlock = maple && RT.Maple.mount(maple, map, scene, quality);
  const materials = (name) => maple ? RT.Maple.surface(maple, name, quality.pbr) : {};

  // ---------- ground ----------
  const grassMap = maple?.textures.grass_color;
  const grassTex = grassMap ? grassMap.clone() : B.grassTexture();
  grassTex.repeat.set(260, 260);
  grassTex.needsUpdate = true;
  const ground = new T.Mesh(new T.PlaneGeometry(3200, 3200), B.M({ map: grassTex }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // ---------- batches (each becomes one mesh / one draw call) ----------
  const road = new B.Batch();     // asphalt, world-textured
  const flat = new B.Batch();     // paint, paths, plazas
  const paint = maple ? new B.Batch() : flat;
  const walk = new B.Batch();     // concrete sidewalks
  const yard = new B.Batch();     // lawns
  const solid = new B.Batch();    // props, roofs, poles
  const parked = new B.Batch();   // parked cars
  const bulbs = new B.Batch();    // streetlight bulbs (glow at dusk)
  const fac = { glass: new B.Batch(), brick: new B.Batch(), siding: new B.Batch(), store: new B.Batch() };

  const PAINT_W = 0xf4f4ef, PAINT_Y = 0xf2c230;
  const WALK = 0xe2ddd3, PLAZA = 0xeee3cf;
  const RY = 0.03, PY = 0.06;

  // ---------- roads ----------
  const roadTile = maple ? 3.8 : 11, lotTile = maple ? roadTile : 7;
  for (const r of map.drive) road.rectUV(r.x0, r.z0, r.x1, r.z1, RY, 0xd8e6f6, roadTile);
  road.rectUV(map.lot.x0, map.lot.z0 + 0.6, map.lot.x1, map.lot.z1, RY + 0.004, 0xe1eaf4, lotTile);
  road.rectUV(map.overlook.x0 + 0.6, map.overlook.z0, map.overlook.x1, map.overlook.z1, RY + 0.004, 0xe1eaf4, lotTile);
  const mark = (x0, z0, x1, z1, color) => paint.rectUV(x0, z0, x1, z1, PY, color, 1.25);

  const markings = [];
  for (const s of map.segments) {
    const a = map.nodes[s.a], b = map.nodes[s.b];
    const along = s.axis === 'x';
    const startOff = (along ? a.halfX : a.halfZ) + (a.degree >= 3 ? map.CROSSWALK : 0);
    const endOff = (along ? b.halfX : b.halfZ) + (b.degree >= 3 ? map.CROSSWALK : 0);
    const p0 = (along ? a.x : a.z) + startOff, p1 = (along ? b.x : b.z) - endOff;
    const c = along ? a.z : a.x;
    const line = (off, w, color, dash, gap) => {
      if (!dash) {
        if (along) mark(p0, c + off - w / 2, p1, c + off + w / 2, color);
        else mark(c + off - w / 2, p0, c + off + w / 2, p1, color);
        return;
      }
      for (let q = p0 + 1; q < p1 - 1; q += dash + gap) {
        const q1 = Math.min(q + dash, p1 - 1);
        if (along) mark(q, c + off - w / 2, q1, c + off + w / 2, color);
        else mark(c + off - w / 2, q, c + off + w / 2, q1, color);
      }
    };
    if (s.type === 'avenue') {
      line(-0.22, 0.12, PAINT_Y); line(0.22, 0.12, PAINT_Y);
      line(-(s.width / 2 - 0.7), 0.12, PAINT_W); line(s.width / 2 - 0.7, 0.12, PAINT_W);
    } else {
      line(0, 0.12, PAINT_Y, 3, 5);
    }
    markings.push(s);
  }

  // crosswalks + stop lines
  for (const n of map.nodes) {
    if (n.degree < 3) continue;
    for (const k of ['N', 'E', 'S', 'W']) {
      if (n.exits[k] === null) continue;
      const seg = map.segments[n.exits[k]];
      const d = U.DIRS[k]; // pointing away from the node along this arm
      const hw = seg.width / 2;
      const inner = map.halfAlong(n, k) + 0.4, outer = map.halfAlong(n, k) + map.CROSSWALK - 0.4;
      // zebra stripes run parallel to traffic
      for (let q = -hw + 0.8; q < hw - 0.5; q += 1.3) {
        if (d.x !== 0) {
          const x0 = n.x + d.x * inner, x1 = n.x + d.x * outer;
          mark(Math.min(x0, x1), n.z + q, Math.max(x0, x1), n.z + q + 0.6, PAINT_W);
        } else {
          const z0 = n.z + d.z * inner, z1 = n.z + d.z * outer;
          mark(n.x + q, Math.min(z0, z1), n.x + q + 0.6, Math.max(z0, z1), PAINT_W);
        }
      }
      // stop line across the incoming lane (cars arriving travel opposite to d)
      const travel = U.OPPOSITE[k];
      const td = U.DIRS[travel], tr = U.rightOf(td);
      const sl = map.halfAlong(n, travel) + map.CROSSWALK;
      const cx = n.x - td.x * (sl + 0.3), cz = n.z - td.z * (sl + 0.3);
      const lx0 = cx, lz0 = cz, lx1 = cx + tr.x * (hw - 0.3), lz1 = cz + tr.z * (hw - 0.3);
      if (td.x !== 0) mark(cx - 0.3, Math.min(lz0, lz1), cx + 0.3, Math.max(lz0, lz1), PAINT_W);
      else mark(Math.min(lx0, lx1), cz - 0.3, Math.max(lx0, lx1), cz + 0.3, PAINT_W);
    }
  }

  // parking stalls in the Permit Office lot
  {
    const L = map.lot;
    for (let x = L.x0 + 4; x <= L.x1 - 3; x += 5) mark(x - 0.08, L.z1 - 9, x + 0.08, L.z1 - 0.6, PAINT_W);
  }

  // ---------- helpers for blocks ----------
  const trees = [];
  const addTree = (x, z, s = 1, kind = 0, y) => trees.push({ x, z, s, kind, y });
  const SW = 3.5;
  const CUT = map.CORNER;
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

  // interior: 'grass' | 'walk' | 'plaza' | 'lot' | null
  function sidewalkRing(b, interior) {
    const o = { topUV: 3.5, ao: 0 };
    walk.box((b.x0 + b.x1) / 2, 0, b.z0 + SW / 2, b.x1 - b.x0 - CUT * 2, 0.2, SW, WALK, o);
    walk.box((b.x0 + b.x1) / 2, 0, b.z1 - SW / 2, b.x1 - b.x0 - CUT * 2, 0.2, SW, WALK, o);
    walk.box(b.x0 + SW / 2, 0, (b.z0 + b.z1) / 2, SW, 0.2, b.z1 - b.z0 - SW * 2, WALK, o);
    walk.box(b.x1 - SW / 2, 0, (b.z0 + b.z1) / 2, SW, 0.2, b.z1 - b.z0 - SW * 2, WALK, o);
    const x0 = b.x0 + SW, x1 = b.x1 - SW, z0 = b.z0 + SW, z1 = b.z1 - SW;
    if (interior === 'grass') yard.rectUV(x0, z0, x1, z1, 0.16, 0xffffff, 6);
    else if (interior === 'walk') walk.rectUV(x0, z0, x1, z1, 0.2, WALK, 3.5);
    else if (interior === 'plaza') walk.rectUV(x0, z0, x1, z1, 0.2, PLAZA, 5);
    else if (interior === 'lot') road.rectUV(x0, z0, x1, z1, 0.17, 0xf0f0f0, 7);
  }
  function streetTrees(b, spacing = 16) {
    for (let x = b.x0 + 8; x < b.x1 - 6; x += spacing) { addTree(x, b.z0 + 1.6, 0.8); addTree(x, b.z1 - 1.6, 0.8); }
    for (let z = b.z0 + 8 + spacing / 2; z < b.z1 - 6; z += spacing) { addTree(b.x0 + 1.6, z, 0.8); addTree(b.x1 - 1.6, z, 0.8); }
  }
  // Lots along the inside of a block's four edges, each facing its street.
  function frontageLots(r, depth, minW, maxW) {
    const lots = [];
    const run = (a0, a1, make) => {
      let a = a0;
      while (a1 - a > minW) {
        let w = minW + rnd() * (maxW - minW);
        if (a1 - a - w < minW) w = a1 - a;
        lots.push(make(a, a + w)); a += w;
      }
    };
    run(r.x0, r.x1, (a, b2) => ({ x0: a, x1: b2, z0: r.z0, z1: r.z0 + depth, face: 'N' }));
    run(r.x0, r.x1, (a, b2) => ({ x0: a, x1: b2, z0: r.z1 - depth, z1: r.z1, face: 'S' }));
    run(r.z0 + depth, r.z1 - depth, (a, b2) => ({ x0: r.x0, x1: r.x0 + depth, z0: a, z1: b2, face: 'W' }));
    run(r.z0 + depth, r.z1 - depth, (a, b2) => ({ x0: r.x1 - depth, x1: r.x1, z0: a, z1: b2, face: 'E' }));
    return lots;
  }
  // a parked car (merged into one batch)
  const parkedColors = [0xc0392b, 0xf5f5f5, 0x2c3e50, 0x7f8c8d, 0x2471a3, 0xd4ac0d, 0x1e8449, 0x34495e];
  const parkedTypes = ['sedan', 'hatch', 'suv', 'sedan', 'pickup'];
  const parkedList = [], houseList = [];
  function parkCar(x, z, rotY) {
    const y = streets.parking(x,z,rotY,x >= map.lot.x0 && x <= map.lot.x1 && z >= map.lot.z0 && z <= map.lot.z1);
    if (RT.useModels) { parkedList.push({ type: pick(parkedTypes), color: pick(parkedColors), x, y, z, rotY }); return; }
    const { mesh } = RT.Vehicles.mergedMesh(pick(parkedTypes), pick(parkedColors));
    parked.addColored(mesh.geometry, new T.Matrix4().makeRotationY(rotY).setPosition(x, y, z));
    mesh.geometry.dispose();
  }
  const streets = RT.createStreets({scene, map, quality, solid, flat, trees, upgradedBlock});
  const {bench,bin,hydrant} = streets;
  const parks = RT.createParks({scene,map,quality,streets,addTree,flat,yard,bulbs});
  const architecture = RT.createArchitecture({ scene, quality, fac, solid, flat, map, glazing:upgradedBlock?.glazing });
  const civic = RT.createCivic({ scene, quality, map, solid, flat, walk, yard, fac, bulbs, addTree, bench, bin });
  const houseColors = [0xf4e3c1, 0xcfe1e8, 0xe8c7c8, 0xd6e5c3, 0xf7d9a8, 0xbdd3e6, 0xeedfcc, 0xd9c2e9];
  const roofColors = [0x7a3e2b, 0x4a4e57, 0x5b6b3a, 0x8a4f3a, 0x3c4a5c];

  function house(l) {
    const cx = (l.x0 + l.x1) / 2, cz = (l.z0 + l.z1) / 2;
    const alongX = l.face === 'N' || l.face === 'S';
    // Blender houses come in three footprints (width x depth): a 10x8.5, b 9x8, c 13x8.5
    const variant = RT.useModels ? pick(['house_a', 'house_a', 'house_b', 'house_b', 'house_c']) : null;
    const vw = variant === 'house_c' ? 13 : variant === 'house_b' ? 9 : 10, vd = variant === 'house_b' ? 8 : 8.5;
    const hw = variant ? (alongX ? vw : vd) : (alongX ? Math.min(11, l.x1 - l.x0 - 6) : 9);
    const hd = variant ? (alongX ? vd : vw) : (alongX ? 9 : Math.min(11, l.z1 - l.z0 - 6));
    let hx = cx, hz = cz;
    if (l.face === 'N') hz = l.z0 + 5 + hd / 2;
    if (l.face === 'S') hz = l.z1 - 5 - hd / 2;
    if (l.face === 'W') hx = l.x0 + 5 + hw / 2;
    if (l.face === 'E') hx = l.x1 - 5 - hw / 2;
    streets.footprint(hx,hz,hw,hd);
    const col = pick(houseColors);
    architecture.skylineBlocks.push([hx,hz,hw,hd,6.4,col]);
    if (variant) {
      const rot = { S: 0, N: Math.PI, W: -Math.PI / 2, E: Math.PI / 2 }[l.face];
      houseList.push({ variant, x: hx, z: hz, rot, wall: col, roof: pick(roofColors) });
    } else {
      const wallH = rnd() < 0.35 ? 6.4 : 3.6;
      fac.siding.box(hx, 0.16, hz, hw, wallH, hd, col, { tileU: 4.5, tileV: 3.2, vOff: 0.08, noTop: true, ao: 0.22 });
      solid.gable(hx, 0.16 + wallH, hz, hw + 0.9, hd + 0.9, 2.6, alongX, pick(roofColors));
      if (rnd() < 0.5) solid.box(hx + (alongX ? hw * 0.25 : 0), 0.16 + wallH + 1, hz + (alongX ? 0 : hd * 0.25), 0.7, 2.4, 0.7, 0x8a4f3a); // chimney
    }
    // The Blender fronts face local +Z. Keep entries, driveways and fence gates
    // aligned in that same space even on the opposite side of the street.
    const d = U.DIRS[l.face], depth = alongX ? hd : hw;
    const width = alongX ? l.x1 - l.x0 : l.z1 - l.z0;
    const sideYard = (width - (alongX ? hw : hd)) / 2;
    const point = (u, out) => [hx + d.z*u + d.x*(depth/2 + out), hz - d.x*u + d.z*(depth/2 + out)];
    function pave(u, w, start, color) {
      const [x0,z0] = point(u - w/2, start), [x1,z1] = point(u + w/2, 5);
      flat.rect(Math.min(x0,x1), Math.min(z0,z1), Math.max(x0,x1), Math.max(z0,z1), .18, color);
    }
    function box(u, out, y, w, h, length, color) {
      const [x,z] = point(u, out);
      solid.box(x,y,z,alongX ? w : length,h,alongX ? length : w,color);
    }
    const garage = variant === 'house_c', entry = garage ? -.7 : 0;
    const driveway = garage ? 4.5 : sideYard > 3.75 && rnd() < .6 ? width/2 - 2 : null;
    if (!variant) box(0,.05,.16,1.1,2.1,.12,0x6b4226);
    pave(entry,1.4,0,0xd8cfbd);
    if (driveway !== null) {
      pave(driveway,3.24,garage ? -.34 : -depth,0xcfcac1);
      if (!garage && rnd() < .75) parkCar(...point(driveway,.45),Math.atan2(d.x,d.z));
    }
    if (garage) addTree(...point(-4.2,1.6),.6,2);
    else for (const side of [-1,1]) {
      addTree(...point(side*3.4,variant === 'house_b' ? 2.9 : 1.05),.5+rnd()*.2,2);
    }
    const [mx,mz] = point(entry+1.65,4.3);
    solid.cyl(mx,.16,mz,.05,1.05,0x5b4636,4);
    box(entry+1.65,4.3,1.2,.28,.26,.45,pick([0x2b2d33,0xe9e9e9,0x3d5a80]));
    if (rnd() < .4) {
      const end = driveway === null ? width/2 - .9 : driveway - 1.83;
      for (const [a,b] of [[-width/2+.9,entry-1],[entry+1,end]]) {
        box((a+b)/2,4.7,.71,b-a,.08,.05,0xfbfbf8);
        for (let u=a; u<b; u+=.45) box(u,4.7,.16,.08,.9,.04,0xfbfbf8);
      }
    }
    if (rnd() < .75) {
      const spot = sideYard > 3.4 ? point(-width/2+1.82,-3) : point((rnd()-.5)*5,-depth-3.6);
      addTree(...spot,.9+rnd()*.4);
    }
  }

  // ---------- blocks ----------
  let schoolEntry;
  for (const b of map.blocks) {
    if (upgradedBlock?.block === b) continue;
    const inner = { x0: b.x0 + SW, x1: b.x1 - SW, z0: b.z0 + SW, z1: b.z1 - SW };
    if (b.type === 'downtown') {
      sidewalkRing(b, 'walk');
      const nx = 2, nz = 2 + (rnd() < 0.5 ? 1 : 0);
      const gw = (inner.x1 - inner.x0) / nx, gd = (inner.z1 - inner.z0) / nz;
      for (let a = 0; a < nx; a++) for (let c = 0; c < nz; c++) {
        if (rnd() < 0.14) { // pocket plaza
          const px = inner.x0 + a * gw, pz = inner.z0 + c * gd;
          walk.rectUV(px + 1, pz + 1, px + gw - 1, pz + gd - 1, 0.22, PLAZA, 5);
          addTree(px + gw / 2, pz + gd / 2, 1.1);
          bench(px + gw / 2 - 4, pz + gd / 2, 0); bench(px + gw / 2 + 4, pz + gd / 2, Math.PI);
          continue;
        }
        streets.footprint(inner.x0 + (a+.5)*gw,inner.z0 + (c+.5)*gd,gw-2.4,gd-2.4);
        architecture.tower(inner.x0 + a * gw + 1.2, inner.z0 + c * gd + 1.2, inner.x0 + (a + 1) * gw - 1.2, inner.z0 + (c + 1) * gd - 1.2);
      }
      for (let x = b.x0 + 10; x < b.x1 - 8; x += 22) { addTree(x, b.z0 + 1.6, 0.7); addTree(x, b.z1 - 1.6, 0.7); }
      for (let x = b.x0 + 21; x < b.x1 - 8; x += 22) { bin(x, b.z0 + 1.2); bench(x + 3, b.z1 - 1.2, Math.PI); }
    } else if (b.type === 'shops') {
      sidewalkRing(b, 'lot');
      for (const l of frontageLots({x0: inner.x0+.7,x1: inner.x1-.7,z0: inner.z0+.7,z1: inner.z1-.7}, 15, 10, 16)) {
        streets.footprint((l.x0+l.x1)*.5,(l.z0+l.z1)*.5,l.x1-l.x0,l.z1-l.z0,.13);
        architecture.shop(l);
      }
      // parked cars in the shared lot behind the shops
      for (let k = 0; k < 6; k++) parkCar(inner.x0 + 20 + (k % 3) * 6, inner.z0 + 28 + Math.floor(k / 3) * 12, k % 2 ? 0 : Math.PI);
      streetTrees(b, 20);
    } else if (b.type === 'homes') {
      sidewalkRing(b, 'grass');
      for (const l of frontageLots(inner, 22, 16, 21)) house(l);
      streetTrees(b, 15);
      for (let k = 0; k < 5; k++) addTree(inner.x0 + 26 + rnd() * (inner.x1 - inner.x0 - 52), inner.z0 + 26 + rnd() * (inner.z1 - inner.z0 - 52), 1 + rnd() * 0.5, rnd() < 0.3 ? 1 : 0);
    } else if (b.type === 'school') {
      sidewalkRing(b, 'grass');
      civic.school(b, inner);
      architecture.skylineBlocks.push([inner.x0+31,inner.z0+18,56,22,13,0x874533]);
      // Keep a view of the clock and entrance from the arrival lane.
      schoolEntry = { x:inner.x0+30, z:b.z0+1.6, r:18 };
      streetTrees(b, 18);
    } else if (b.type === 'plaza') {
      sidewalkRing(b, 'plaza');
      parks.plaza(b);
    } else if (b.type === 'park') {
      sidewalkRing(b, 'grass');
      const cx = (inner.x0 + inner.x1) / 2, cz = (inner.z0 + inner.z1) / 2;
      parks.park(cx,cz,inner);
      flat.rect(inner.x0, cz + 27, inner.x1, cz + 30, 0.19, 0xd9c9a3);
      flat.rect(cx - 48, inner.z0, cx - 45, inner.z1, 0.19, 0xd9c9a3);
      for (let k = 0; k < 50; k++) {
        const x = inner.x0 + 4 + rnd() * (inner.x1 - inner.x0 - 8), z = inner.z0 + 4 + rnd() * (inner.z1 - inner.z0 - 8);
        if (((x - cx - 10) / 44) ** 2 + ((z - cz) / 28) ** 2 < 1) continue;
        if ((Math.abs(x-cx)<6 && z<cz) || (Math.abs(x-85)<7 && z<inner.z0+6)) continue;
        if (Math.abs(x - cx + 62) < 8 && Math.abs(z - cz + 10) < 8) continue;
        addTree(x, z, 0.9 + rnd() * 0.8, rnd() < 0.3 ? 1 : 0);
      }
      for (const dx of [-30, -10, 10, 30]) bench(cx + dx, cz + 31.6, Math.PI);
      for(let x=b.x0+8; x<b.x1-6; x+=16){
        if(Math.abs(x-85)>8 && Math.abs(x-cx)>10)addTree(x,b.z0+1.6,.85);
        addTree(x,b.z1-1.6,.85);
      }
      for(let z=b.z0+12;z<b.z1-5;z+=16){
        addTree(b.x0+1.6,z,.85);addTree(b.x1-1.6,z,.85);
      }
    } else if (b.type === 'office') {
      const L = map.lot;
      const o = { topUV: 3.5 };
      walk.box((b.x0 + CUT + L.x0) / 2, 0, (b.z0 + b.z1) / 2, L.x0 - b.x0 - CUT, 0.2, b.z1 - b.z0, WALK, o);
      walk.box((L.x1 + b.x1 - CUT) / 2, 0, (b.z0 + b.z1) / 2, b.x1 - L.x1 - CUT, 0.2, b.z1 - b.z0, WALK, o);
      walk.box(b.x0 + CUT / 2, 0, (b.z0 + b.z1) / 2, CUT, 0.2, b.z1 - b.z0 - CUT * 2, WALK, o);
      walk.box(b.x1 - CUT / 2, 0, (b.z0 + b.z1) / 2, CUT, 0.2, b.z1 - b.z0 - CUT * 2, WALK, o);
      walk.box((L.x0 + L.x1) / 2, 0, (L.z1 + b.z1) / 2, L.x1 - L.x0, 0.2, b.z1 - L.z1, WALK, o);
      yard.rectUV(L.x1 + 3, b.z0 + SW, b.x1 - SW, b.z1 - SW, 0.21, 0xffffff, 6);
      yard.rectUV(b.x0 + SW, b.z0 + SW, L.x0 - 3, b.z1 - SW, 0.21, 0xffffff, 6);
      const ox = (L.x0 + L.x1) / 2, oz = L.z1 + 15;
      civic.office(b, L, ox, oz);
      architecture.skylineBlocks.push([ox,oz,51,20,10,0xcaa884]);
      // a few cars already parked at the office (leave the spawn stall and the drop-off circle clear)
      for (const k of [5, 6]) { const px = L.x0 + 6.5 + k * 5, pz = L.z1 - 4.6; parkCar(px, pz, Math.PI); map.obstacles.push({ x0: px - 1.1, x1: px + 1.1, z0: pz - 2.5, z1: pz + 2.5 }); }
      for (let x = b.x0 + 8; x < L.x0 - 2; x += 12) addTree(x, b.z0 + 1.6, 0.8);
      addTree(L.x1 + 14.2, b.z0 + 1.6, 0.8);
      for (let z = b.z0 + 14; z < b.z1 - 4; z += 14) { addTree(b.x0 + 1.6, z, 0.8); addTree(b.x1 - 1.6, z, 0.8); }
    }
    // a hydrant near one corner of every block
    hydrant(b.x0 + CUT + 1.2, b.z0 + 1.2);
  }

  // ---------- streetlights along avenues ----------
  const poleClearance = schoolEntry ? [schoolEntry] : [];
  for (const s of map.segments) {
    if (s.type !== 'avenue') continue;
    const a = map.nodes[s.a], b = map.nodes[s.b];
    const along = s.axis === 'x';
    const p0 = (along ? a.x : a.z) + 14, p1 = (along ? b.x : b.z) - 14;
    for (let q = p0; q <= p1; q += 25) {
      for (const side of [-1, 1]) {
        const off = side * (s.width / 2 + 0.9);
        const x = along ? q : a.x + off, z = along ? a.z + off : q;
        if (map.isDrivable(x,z)) continue;
        streets.lamp(x,z,along ? 0 : -side*1.42,along ? -side*1.42 : 0);
        poleClearance.push({x,z,r:1.7});
      }
    }
  }

  // ---------- edge of town: split rails, countryside, overlook, lake ----------
  const ext = { x0: map.colX(0) - map.colW(0) / 2, x1: map.colX(map.N - 1) + map.colW(map.N - 1) / 2,
    z0: map.rowZ(0) - map.rowW(0) / 2, z1: map.rowZ(map.N - 1) + map.rowW(map.N - 1) / 2 };
  const ov = map.overlook;
  // Follow the playable boundary without blocking the turn into the overlook.
  function fence(x,z,dx,dz) {
    const n = Math.ceil(Math.hypot(dx,dz)/3.7);
    for (let k=0; k<=n; k++) {
      solid.box(x+dx*k/n,0,z+dz*k/n,.17,1.12,.17,0x79583d);
      solid.box(x+dx*k/n,1.12,z+dz*k/n,.19,.055,.19,0x413b33);
    }
    for (const y of [.38,.87]) solid.box(x+dx/2,y,z+dz/2,dx||.117,.16,dz||.117,0xaf8157);
  }
  for (const z of [ext.z0-1.5,ext.z1+1.5]) fence(ext.x0-1.5,z,ext.x1-ext.x0+3,0);
  fence(ext.x0-1.5,ext.z0-1.5,0,ext.z1-ext.z0+3);
  fence(ext.x1+1.5,ext.z0-1.5,0,ov.z0-ext.z0+1.5);
  fence(ext.x1+1.5,ov.z1,0,ext.z1-ov.z1+1.5);

  parks.lake(ext,ov);
  {
    const tex = B.signTexture('overlook');
    const mat = B.M({ map: tex });
    // one sign for each direction of Ridge Rd, placed before the pull-off
    for (const [z, rot] of [[ov.z1 + 16, 0], [ov.z0 - 16, Math.PI]]) {
      const sgn = new T.Mesh(new T.PlaneGeometry(2.4, 2.4), mat);
      sgn.position.set(ext.x1 + 3, 3, z); sgn.rotation.y = rot; scene.add(sgn);
      solid.cyl(ext.x1 + 3, 0, z - Math.cos(rot) * 0.05, 0.07, 1.9, 0x777777, 6);
    }
  }

  // Separate patches of woodland with meadows on the three landward sides.
  // Height is sampled from the same function for the terrain and the trees.
  const country = U.seeded(74329);
  function hillside(x,z) {
    const r = Math.max(Math.abs(z),-x)-ext.z1;
    if (r < 9) return 0;
    const rise = Math.min(1,(r-9)/90);
    const rolling = 1 + .43*Math.sin(.034*x+.012*z) + .24*Math.cos(.053*z-.016*x)
      + .19*Math.sin(.09*x+.07*z);
    return (17 + .18*Math.max(0,r-94))*rise*rolling;
  }
  const meadow = new T.PlaneGeometry(710,940,100,134).rotateX(-Math.PI/2).translate(-115,0,0);
  const vertices = meadow.attributes.position, colors = [];
  for(let k=0;k<vertices.count;k++){
    const x = vertices.getX(k), z = vertices.getZ(k), y = hillside(x,z);
    vertices.setY(k,y-.19);
    const blend = U.clamp(.41+.3*Math.sin(.071*x+.008*z)+.26*Math.cos(.047*z)+y*.01,0,1);
    const c = new T.Color(0xa0ae5d).lerp(new T.Color(0x386a55),blend);
    colors.push(c.r,c.g,c.b);
    meadow.attributes.uv.setXY(k,x/12,z/12);
  }
  meadow.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  meadow.computeVertexNormals();
  const grassland = new T.Mesh(meadow,B.M({map:grassMap || B.grassTexture(), vertexColors:true}));
  grassland.name='Wooded hills';scene.add(grassland);
  for (const side of ['N','S','W']) {
    for (let i=0;i<59;i++) {
      const deep = 32+country()*162, u = (country()-.5)*573;
      for (let k=0;k<8;k++) {
        const q = u+(country()-.5)*45, out = ext.z1+deep+(country()-.5)*31;
        const x = side==='W' ? -out : q, z = side==='W' ? q : side==='S' ? out : -out;
        if (x>227) continue;
        addTree(x,z,.79+country()*1.45,i%3 ? 1 : 0,hillside(x,z)-.45);
      }
    }
  }
  for (let z=-213; z<=213; z+=9) {
    if (z<ov.z0-22 || z>ov.z1+22) addTree(239+country()*10,z+country()*3,1+country()*.65,1,0);
  }
  // rolling hills and far mountains
  const hillMat = B.M({ color: 0x7aa95e, flatShading: true });
  const farMat = B.M({ color: 0x8fa9b8, flatShading: true });
  for (let k = 0; !upgradedBlock?.ridge && k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + rnd() * 0.2, r = 620 + rnd() * 120;
    const h = new T.Mesh(new T.SphereGeometry(1, 10, 6), hillMat);
    h.scale.set(130 + rnd() * 80, 40 + rnd() * 40, 110 + rnd() * 60);
    h.position.set(Math.cos(a) * r, -8, Math.sin(a) * r); scene.add(h);
  }
  for (let k = 0; !upgradedBlock?.ridge && k < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + 0.3, r = 1000 + rnd() * 120;
    const m = new T.Mesh(new T.ConeGeometry(150 + rnd() * 80, 160 + rnd() * 120, 6), farMat);
    m.position.set(Math.cos(a) * r, 60, Math.sin(a) * r); scene.add(m);
  }

  // ---------- traffic signals ----------
  const lampHeads = [];
  const levelColors = ['red', 'yellow', 'green'];
  const rim = new T.RingGeometry(0.94, 1.16, 24);
  const lampMatrix = new T.Matrix4();
  const lampPosition = new T.Vector3(), lampScale = new T.Vector3(), up = new T.Vector3(0, 1, 0);

  function addSignalHead(node, travel, x, y, z, scale) {
    const { x: dx, z: dz } = U.DIRS[travel];
    const yaw = Math.atan2(-dx, -dz);
    const rotation = new T.Quaternion().setFromAxisAngle(up, yaw);
    const height = 1.72 * scale, radius = 0.254 * scale, step = 0.55 * scale;
    // The matte face and yellow surround make the head readable against sky and trees.
    solid.rbox(x + dx * 0.18, y, z + dz * 0.18, 1.02 * scale, height + 0.22 * scale, 0.05, yaw, 0xdcae50);
    solid.rbox(x + dx * 0.14, y, z + dz * 0.14, 0.91 * scale, height + 0.11 * scale, 0.07, yaw, 0x222831);
    solid.rbox(x, y, z, 0.67 * scale, height, 0.43, yaw, 0x262c32);
    const head = { node: node.id, axis: U.axisOf(travel), x, y, z, dx, dz, radius, step, rotation, state: null };
    for (let k = 0; k < levelColors.length; k++) {
      setLampMatrix(head, k, radius, 0.232);
      solid.addGeometry(rim, lampMatrix, 0x0e1319);
    }
    lampHeads.push(head);
  }

  function setLampMatrix(head, level, radius, depth) {
    lampPosition.set(head.x - head.dx * depth, head.y + (1 - level) * head.step, head.z - head.dz * depth);
    lampScale.set(radius, radius, 1);
    lampMatrix.compose(lampPosition, head.rotation, lampScale);
  }

  for (const n of map.nodes) {
    if (n.kind !== 'signal') continue;
    for (const from of ['N', 'E', 'S', 'W']) {
      if (n.exits[from] === null) continue;
      const travel = U.OPPOSITE[from];
      const d = U.DIRS[travel], r = U.rightOf(d);
      const ha = map.halfAlong(n, travel), hs = map.halfSide(n, travel);
      const approachW = map.segments[n.exits[from]].width;
      const px = n.x + d.x * (ha + 1.2) + r.x * (hs + map.CORNER + 0.9), pz = n.z + d.z * (ha + 1.2) + r.z * (hs + map.CORNER + 0.9);
      const hx = n.x + d.x * (ha + 1.2) + r.x * (approachW / 4), hz = n.z + d.z * (ha + 1.2) + r.z * (approachW / 4);
      solid.cyl(px, 0.2, pz, 0.16, 6.2, 0x3a3f46, 8);
      const armLen = Math.hypot(px - hx, pz - hz);
      solid.box((px + hx) / 2, 5.9, (pz + hz) / 2, Math.abs(r.x) * armLen + 0.16, 0.16, Math.abs(r.z) * armLen + 0.16, 0x3a3f46);
      addSignalHead(n, travel, hx, 5.45, hz, 1);
      // a second, lower head on the near-right pole helps drivers see the light when stopped close
      const nx = n.x - d.x * (ha + map.CROSSWALK + 1.2) + r.x * (approachW / 2 + 1.4), nz = n.z - d.z * (ha + map.CROSSWALK + 1.2) + r.z * (approachW / 2 + 1.4);
      solid.cyl(nx, 0.2, nz, 0.12, 3.2, 0x3a3f46, 8);
      poleClearance.push({x:nx,z:nz,r:5});
      addSignalHead(n, travel, nx, 3.15, nz, 0.86);
    }
  }
  rim.dispose();
  function signalTexture(stops) {
    const [canvas, ctx] = B.canvas(64, 64);
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (const [at, color] of stops) gradient.addColorStop(at, color);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return B.toTexture(canvas);
  }
  const lensMap = signalTexture([[0, '#ffffff'], [0.76, '#fcfcfc'], [1, '#b9b9b9']]);
  const haloMap = signalTexture([
    [0, 'rgba(255,255,255,0.42)'], [0.35, 'rgba(255,255,255,0.19)'],
    [0.63, 'rgba(255,255,255,0.056)'], [1, 'rgba(255,255,255,0)']
  ]);
  const lenses = new T.InstancedMesh(new T.CircleGeometry(1, 24),
    new T.MeshBasicMaterial({ map: lensMap, toneMapped: false }), lampHeads.length * 3);
  const halos = new T.InstancedMesh(new T.PlaneGeometry(2, 2), new T.MeshBasicMaterial({
    map: haloMap, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false
  }), lampHeads.length);
  lenses.name = 'traffic_signal_lenses';
  halos.name = 'traffic_signal_halos';
  halos.frustumCulled = false;
  halos.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const signalColors = [0xff311c, 0xffcd28, 0x20ff61].map(c => new T.Color(c));
  const litColors = signalColors.map(c => c.clone().multiplyScalar(quality.bloom ? 2.6 : 1));
  const darkColors = [0x2a1614, 0x2b2414, 0x142717].map(c => new T.Color(c));
  lampHeads.forEach((head, i) => {
    levelColors.forEach((_, k) => {
      setLampMatrix(head, k, head.radius, 0.246);
      lenses.setMatrixAt(i * 3 + k, lampMatrix);
      lenses.setColorAt(i * 3 + k, darkColors[k]);
    });
    halos.setColorAt(i, signalColors[0]);
  });
  lenses.instanceColor.setUsage(T.DynamicDrawUsage);
  halos.instanceColor.setUsage(T.DynamicDrawUsage);
  scene.add(lenses, halos);

  function updateLamps(lightFor) {
    let dirty = false;
    lampHeads.forEach((head, i) => {
      const level = levelColors.indexOf(lightFor(head.node, head.axis));
      if (head.state === level) return;
      head.state = level;
      for (let k = 0; k < levelColors.length; k++) {
        lenses.setColorAt(i * 3 + k, k === level ? litColors[k] : darkColors[k]);
      }
      setLampMatrix(head, level, head.radius * 2.9, 0.264);
      halos.setMatrixAt(i, lampMatrix);
      halos.setColorAt(i, signalColors[level]);
      dirty = true;
    });
    if (dirty) {
      lenses.instanceColor.needsUpdate = true;
      halos.instanceMatrix.needsUpdate = halos.instanceColor.needsUpdate = true;
    }
  }

  // ---------- stop signs + speed limit signs (instanced faces) ----------
  const stopSpots = [], speedSpots = {}, plaqueSpots = [];
  for (const n of map.nodes) {
    if (n.kind !== 'stop') continue;
    for (const from of ['N', 'E', 'S', 'W']) {
      if (n.exits[from] === null) continue;
      const travel = U.OPPOSITE[from];
      if (!map.stopsFor(n, U.axisOf(travel))) continue;
      const d = U.DIRS[travel], r = U.rightOf(d);
      const w = map.segments[n.exits[from]].width;
      const back = map.halfAlong(n, travel) + map.CROSSWALK + 0.8;
      const x = n.x - d.x * back + r.x * (w / 2 + 1.3), z = n.z - d.z * back + r.z * (w / 2 + 1.3);
      solid.cyl(x, 0.2, z, 0.06, 2.4, 0x8a8f96, 6);
      stopSpots.push({ x, z, rot: Math.atan2(-d.x, -d.z) });
      poleClearance.push({x,z,r:4.5});
      if (!n.allWay) plaqueSpots.push({ x, z, rot: Math.atan2(-d.x, -d.z) });
    }
  }
  for (const s of map.segments) {
    for (const dirSign of [1, -1]) {
      const startNode = map.nodes[dirSign > 0 ? s.a : s.b];
      const travel = s.axis === 'x' ? (dirSign > 0 ? 'E' : 'W') : (dirSign > 0 ? 'S' : 'N');
      const d = U.DIRS[travel], r = U.rightOf(d);
      const off = map.halfAlong(startNode, travel) + 16;
      const x = startNode.x + d.x * off + r.x * (s.width / 2 + 1.3), z = startNode.z + d.z * off + r.z * (s.width / 2 + 1.3);
      if (map.isDrivable(x,z)) continue; // never place a pole inside a driveway
      poleClearance.push({x,z,r:3.2});
      solid.cyl(x, 0.2, z, 0.06, 2.6, 0x8a8f96, 6);
      (speedSpots[s.limit] = speedSpots[s.limit] || []).push({ x, z, rot: Math.atan2(-d.x, -d.z) });
    }
  }
  function instancedSigns(spots, tex, w, h, y, backColor) {
    const front = new T.InstancedMesh(new T.PlaneGeometry(w, h), B.M({ map: tex, alphaTest: 0.5, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .34 }), spots.length);
    const back = new T.InstancedMesh(h === 1 ? new T.CircleGeometry(0.49, 8, Math.PI / 8) : new T.PlaneGeometry(w, h), B.M({ color: backColor }), spots.length);
    const m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1);
    spots.forEach((s, k) => {
      q.setFromAxisAngle(up, s.rot);
      m.compose(new T.Vector3(s.x + Math.sin(s.rot) * 0.09, y, s.z + Math.cos(s.rot) * 0.09), q, one); front.setMatrixAt(k, m);
      q.setFromAxisAngle(up, s.rot + Math.PI);
      m.compose(new T.Vector3(s.x + Math.sin(s.rot) * 0.074, y, s.z + Math.cos(s.rot) * 0.074), q, one); back.setMatrixAt(k, m);
    });
    scene.add(front); scene.add(back);
  }
  instancedSigns(stopSpots, B.signTexture('stop'), 1.0, 1.0, 2.35, 0x9aa0a6);
  if (plaqueSpots.length) instancedSigns(plaqueSpots, B.signTexture('plaque'), 1.0, 0.4, 1.6, 0x9aa0a6);
  for (const lim of Object.keys(speedSpots)) instancedSigns(speedSpots[lim], B.signTexture('speed', String(lim)), 0.75, 0.95, 2.4, 0x9aa0a6);

  // Keep the near signal and roadside signs clear. Remove their tree pits
  // and contact shadows too, before the pavement is built.
  for (let i=trees.length-1; i>=0; --i) {
    const t=trees[i];
    if (t.kind===2 || Math.abs(t.x)>240 || Math.abs(t.z)>240) continue;
    if (poleClearance.some(p => (p.x-t.x)**2+(p.z-t.z)**2 < p.r*p.r)) trees.splice(i,1);
  }
  const foliage = RT.Foliage.mount(RT.ASSETS?.foliage, scene, trees, quality);
  streets.finish();
  architecture.finish();
  civic.finish();

  // ---------- finalize batches ----------
  const mk = (batch, mat, cast, recv) => { if ([road,walk,yard,flat].includes(batch)) streets.paving(mat); const mesh = batch.build(mat); mesh.castShadow = cast && quality.shadows; mesh.receiveShadow = recv; scene.add(mesh); return mesh; };
  mk(road, B.M({ ...(maple ? materials('asphalt') : { map: B.asphaltTexture() }), vertexColors: true }, { roughness: 0.92 }), false, true);
  const painted = { vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 };
  mk(flat, B.M(painted, { roughness: 0.8 }), false, true);
  if (maple) mk(paint, B.M({ ...painted, map: maple.textures.paint }, { roughness: 0.8 }), false, true);
  mk(walk, B.M({ ...(maple ? materials('concrete') : { map: B.concreteTexture() }), vertexColors: true }, { roughness: 0.88 }), false, true);
  mk(yard, B.M({ map: grassMap || B.grassTexture(), vertexColors: true, color: 0xacf4ac }, { roughness: 1 }), false, true);
  mk(solid, B.M({ vertexColors: true }, { roughness: 0.75 }), true, true);
  if (parked.pos.length) mk(parked, B.M({ vertexColors: true }, { roughness: 0.38, metalness: 0.25 }), true, false);
  // facades: glass towers are shiny and reflect the sky; every window can glow warm at sunset
  const duskMats = [];
  const looks = { glass: { roughness: 0.16, metalness: 0.45 }, brick: { roughness: 0.82 }, siding: { roughness: 0.78 }, store: { roughness: 0.45, metalness: 0.1 } };
  for (const style of Object.keys(fac)) {
    if (!fac[style].pos.length) continue;
    const f = RT.useModels && RT.ASSETS.facades[style];
    const params = f
      ? { map: f.map, normalMap: f.normal, aoMap: f.ao, aoMapIntensity: 0.9, vertexColors: true, emissive: 0xffbf6b, emissiveMap: f.mask, emissiveIntensity: 0 }
      : { map: B.facade(style), vertexColors: true, emissive: 0xffbf6b, emissiveMap: B.facadeMask(style), emissiveIntensity: 0 };
    const mat = B.M(params, looks[style]);
    duskMats.push(mat);
    mk(fac[style], mat, true, true);
  }
  // Blender houses and parked cars (instanced)
  const parkedModels = [], houseModels = [];
  if (RT.useModels) {
    const houseMaps = { Wall: B.houseSurface(false), Roof: B.houseSurface(true) };
    for (const variant of ['house_a', 'house_b', 'house_c']) {
      const list = houseList.filter((h) => h.variant === variant);
      if (!list.length) continue;
      const kit = RT.Kit.instanced(scene, RT.Kit.mergeAtOrigin(RT.Kit.find(RT.ASSETS.town, variant)), list.length, { dynamic: true, tint: { Wall: true, Roof: true }, shadows: quality.shadows, shadowMaterials: ['Wall', 'Roof'], receive: true, looks: { Window: { roughness: 0.06, metalness: 0.5 }, Roof: { roughness: 0.85 }, Wall: { roughness: 0.8 } } });
      const spots = list.map(h => ({
        matrix: new T.Matrix4().makeRotationY(h.rot).setPosition(h.x,.16,h.z),
        bounds: new T.Sphere(new T.Vector3(h.x,4,h.z),12),
        wall: new T.Color(h.wall), roof: new T.Color(h.roof)
      }));
      houseModels.push({ spots, kit, visible: [] });
      // Use the local model coordinates for siding courses and roof shingles.
      for (const {im,name} of kit.parts) {
        if (name !== 'Wall' && name !== 'Roof') continue;
        const geo = im.geometry, pos = geo.attributes.position, normal=geo.attributes.normal, uv = [];
        for(let i=0;i<pos.count;i++){
          const side = Math.abs(normal.getX(i)) > (name === 'Wall' ? .7 : Math.abs(normal.getZ(i)));
          uv.push((side ? pos.getZ(i) : pos.getX(i))*.4,
            (name==='Wall' ? pos.getY(i) : side ? pos.getX(i) : pos.getZ(i))*.4);
        }
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        im.material.map = houseMaps[name];
      }
      kit.setCount(0);
      const win = kit.material('Window');
      if (win) { win.emissive = new T.Color(0xffbf6b); win.emissiveIntensity = 0; duskMats.push(win); }
    }
    for (const type of new Set(parkedList.map((p) => p.type))) {
      const list = parkedList.filter((p) => p.type === type);
      const mesh = RT.Kit.find(RT.ASSETS.vehicles, 'car_' + type);
      const glass = { roughness: 0.12, metalness: 0.35 };
      const kit = RT.Kit.instanced(scene, RT.Vehicles.trafficParts(mesh), list.length, {
        tint: { Paint: true }, shadows: quality.traffic >= 16, shadowMaterials: ['Paint', 'Rubber'],
        dynamic: true, looks: { Paint: { roughness: 0.32, metalness: 0.25 }, Glass: glass, HeroGlass: glass }
      });
      const proxy = RT.Vehicles.mergedMesh(type, 0xffffff).mesh;
      const far = new T.InstancedMesh(proxy.geometry, proxy.material, list.length);
      far.frustumCulled = false;
      far.instanceMatrix.setUsage(T.DynamicDrawUsage);
      scene.add(far);
      const spots = list.map((p) => ({ ...p, matrix: new T.Matrix4().makeRotationY(p.rotY).setPosition(p.x, p.y, p.z), tint: new T.Color(p.color) }));
      parkedModels.push({ spots, kit, far });
    }
  }
  // streetlight bulbs switch on at dusk
  const bulbMat = B.M({ color: 0xfff4cf, emissive: 0xffe2a8, emissiveIntensity: 0 });
  if (bulbs.pos.length) mk(bulbs, bulbMat, false, false);
  function setDusk(f, skyTime) {
    for (const m of duskMats) m.emissiveIntensity = f * 0.75;
    bulbMat.emissiveIntensity = f * 3.5;
    upgradedBlock?.setDusk(f);
    foliage.setDusk(f);
    architecture.setDusk(f);
    civic.setDusk(f, skyTime);
    streets.setDusk(f);
    parks.setDusk(f);
  }
  const lastArt = new T.Vector3(Infinity, Infinity, Infinity);
  const view = new T.Frustum(), viewProjection = new T.Matrix4();
  function updateArt(camera, time, sunDir) {
    const pos = camera.position;
    // Keep nearby shadow casters, including those just behind the camera.
    // Only upload changed instance lists as the camera moves or turns.
    if (houseModels.length) {
      camera.updateMatrixWorld();
      view.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (const { spots, kit, visible } of houseModels) {
        let count = 0, changed = false;
        for (const h of spots) {
          if (pos.distanceToSquared(h.bounds.center) > 100*100 && !view.intersectsSphere(h.bounds)) continue;
          if (visible[count] !== h) {
            visible[count] = h;
            kit.setMatrix(count,h.matrix);
            kit.setColor(count,'Wall',h.wall);
            kit.setColor(count,'Roof',h.roof);
            changed = true;
          }
          count++;
        }
        if (changed || visible.length !== count) {
          visible.length = count;
          kit.setCount(count);
          if (changed) kit.commit();
        }
      }
    }
    upgradedBlock?.update(pos);
    foliage.update(pos, time);
    streets.update(time);
    parks.update(time, sunDir);
    if (lastArt.distanceToSquared(pos) < 36) return;
    lastArt.copy(pos);
    const nearLimit = quality.traffic >= 16 ? 88 : 58;
    for (const { spots, kit, far } of parkedModels) {
      let n = 0, f = 0;
      for (const p of spots) {
        const distance = Math.hypot(pos.x - p.x, pos.z - p.z);
        if (distance < nearLimit) {
          kit.setMatrix(n, p.matrix);
          kit.setColor(n++, 'Paint', p.color);
        } else if (distance < 245) {
          far.setMatrixAt(f, p.matrix);
          far.setColorAt(f++, p.tint);
        }
      }
      kit.setCount(n);
      if (n) kit.commit();
      far.count = f;
      far.visible = f > 0;
      if (f) { far.instanceMatrix.needsUpdate = true; far.instanceColor.needsUpdate = true; }
    }
  }

  // ---------- goal markers ----------
  function beacon(color, radius) {
    const g = new T.Group();
    const ring = new T.Mesh(new T.RingGeometry(radius - 0.5, radius, 80), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.12; g.add(ring);
    const [canvas,ctx] = B.canvas(8,128);
    const fade = ctx.createLinearGradient(0,0,0,128);
    fade.addColorStop(0,'#ffffff00');fade.addColorStop(.68,'#ffffff36');fade.addColorStop(1,'#ffffffff');
    ctx.fillStyle=fade;ctx.fillRect(0,0,8,128);
    const col = new T.Mesh(new T.CylinderGeometry(radius, radius, 6, 48, 1, true),
      new T.MeshBasicMaterial({ color, map:B.toTexture(canvas), transparent:true, opacity:.39, side:T.DoubleSide, depthWrite:false }));
    col.position.y = 3; g.add(col);
    g.userData.ring = ring; g.userData.col = col;
    scene.add(g);
    return g;
  }
  const finishBeacon = beacon(0xffc233, map.finishSpot.r);
  finishBeacon.position.set(map.finishSpot.x, 0, map.finishSpot.z);
  finishBeacon.visible = false;
  const overlookBeacon = beacon(0x37c3c3, 5);
  overlookBeacon.position.set(map.overlookSpot.x, 0, map.overlookSpot.z);
  overlookBeacon.userData.col.material.opacity = 0.1;

  return { scene, sun, hemi, reflect: parks.reflect, updateLamps, finishBeacon, overlookBeacon, beacon, setDusk, updateArt, upgradedBlock, foliage,
    surroundings:{buildings:architecture.skylineBlocks,trees} };
};
