/* Traffic signals and AI traffic. */
RT.createSignals = function (map) {
  const GREEN = 13, YELLOW = 3, ALLRED = 1.4;
  const rnd = RT.U.seeded(99);
  const other = (a) => (a === 'ns' ? 'ew' : 'ns');
  const sigs = new Map();
  for (const n of map.nodes) {
    if (n.kind === 'signal') sigs.set(n.id, { green: rnd() < 0.5 ? 'ns' : 'ew', stage: 'green', t: rnd() * GREEN, lock: null, fast: false, walk: 0 });
  }

  function light(nodeId, axis) {
    const s = sigs.get(nodeId);
    if (!s) return 'green';
    if (s.green !== axis) return 'red';
    return s.stage === 'green' ? 'green' : s.stage === 'yellow' ? 'yellow' : 'red';
  }

  // A walk can extend an existing all-red interval. It must never truncate
  // yellow or change which driver will get green when the crosswalk clears.
  let clearToWalk = () => true;
  function setCrossingGuard(check) { clearToWalk = check; }
  function beginCrossing(id, seconds) {
    const s = sigs.get(id);
    if (!s || s.stage !== 'allred' || s.walk > 0 || !Number.isFinite(seconds) ||
        seconds <= 0 || seconds > 12 || !clearToWalk(map.nodes[id])) return false;
    s.walk = seconds;
    return true;
  }
  function crossing(id) { return sigs.get(id)?.walk || 0; }

  function update(dt) {
    for (const s of sigs.values()) {
      s.t += dt;
      if (s.lock) s.lock.t += dt;
      if (s.walk > 0) {
        s.walk = Math.max(0, s.walk - dt);
        if (s.walk > 0) continue;
      }
      const Y = s.fast ? 2.2 : YELLOW, R = s.fast ? 0.9 : ALLRED;
      const target = s.lock ? s.lock.greenAxis : null;
      if (s.stage === 'green') {
        if (target) {
          if (s.green === target) s.t = 0; else { s.stage = 'yellow'; s.t = 0; }
        } else if (s.t > GREEN) { s.stage = 'yellow'; s.t = 0; }
      } else if (s.stage === 'yellow') {
        if (s.t > Y) { s.stage = 'allred'; s.t = 0; }
      } else if (s.t > R) {
        s.green = target || other(s.green); s.stage = 'green'; s.t = 0; s.fast = false;
      }
    }
  }

  // Hold a signal so `greenAxis` gets (or keeps) the green. `fast` shortens the change.
  function lock(nodeId, greenAxis, fast) {
    const s = sigs.get(nodeId);
    if (!s) return;
    s.lock = { greenAxis, t: 0 };
    s.fast = !!fast;
  }
  function unlock(nodeId) { const s = sigs.get(nodeId); if (s) { s.lock = null; } }
  function lockAge(nodeId) { const s = sigs.get(nodeId); return s && s.lock ? s.lock.t : 0; }

  return { light, update, lock, unlock, lockAge, other, sigs, beginCrossing, crossing, setCrossingGuard };
};

RT.createTraffic = function (scene, map, signals, count) {
  const T = THREE, U = RT.U, B = RT.Build;
  const rnd = Math.random;
  const cars = [];
  const SP = map.SP;
  const travelKey = (seg, dir) => (seg.axis === 'x' ? (dir > 0 ? 'E' : 'W') : (dir > 0 ? 'S' : 'N'));
  const endNodeOf = (seg, dir) => map.nodes[dir > 0 ? seg.b : seg.a];
  const startNodeOf = (seg, dir) => map.nodes[dir > 0 ? seg.a : seg.b];
  const carColors = [0xb72e37, 0xf1f4f6, 0x427496, 0x1d3557, 0xe9a220, 0x8d99ae, 0x2b2d42, 0x517662, 0x882730, 0xce6138, 0x584362, 0xd9d9d9, 0x264653];

  const TYPES = ['sedan', 'hatch', 'suv', 'sedan', 'pickup', 'hatch', 'van', 'sedan'];
  let traffic_kits = [];
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0), ONE = new T.Vector3(1, 1, 1), P3 = new T.Vector3();
  function makeMesh(color, k) {
    const type = TYPES[k % TYPES.length];
    const roof = type === 'van' || type === 'pickup' ? null : (k % 4 === 1 ? 0xf2f2f2 : null);
    const { mesh, spec } = RT.Vehicles.mergedMesh(type, color, roof);
    scene.add(mesh);
    return { mesh, len: spec.L };
  }

  function lanePoint(seg, dir, s) {
    const n = startNodeOf(seg, dir), k = travelKey(seg, dir), d = U.DIRS[k], r = U.rightOf(d);
    const off = seg.width / 4;
    return { x: n.x + d.x * s + r.x * off, z: n.z + d.z * s + r.z * off, h: Math.atan2(d.x, d.z) };
  }
  const sMinOf = (seg, dir) => map.halfAlong(startNodeOf(seg, dir), travelKey(seg, dir));
  const sMaxOf = (seg, dir) => SP - map.halfAlong(endNodeOf(seg, dir), travelKey(seg, dir));
  const sStopOf = (seg, dir) => {
    const n = endNodeOf(seg, dir);
    return SP - map.halfAlong(n, travelKey(seg, dir)) - (n.degree >= 3 ? map.CROSSWALK : 0);
  };

  function chooseNext(car) {
    const n = endNodeOf(car.seg, car.dir);
    const inKey = travelKey(car.seg, car.dir);
    const options = [];
    for (const k of ['N', 'E', 'S', 'W']) {
      const si = n.exits[k];
      if (si === null || k === U.OPPOSITE[inKey] || map.segments[si] === map.closedSegment) continue;
      const w = k === inKey ? 2.2 : 1;
      options.push({ k, si, w });
    }
    let total = options.reduce((a, o) => a + o.w, 0), r = rnd() * total;
    let o = options[0];
    for (const c of options) { r -= c.w; if (r <= 0) { o = c; break; } }
    const seg = map.segments[o.si];
    const dir = seg.a === n.id ? 1 : -1;
    car.next = { seg, dir, key: o.k };
  }

  function buildTurn(car) {
    const n = endNodeOf(car.seg, car.dir);
    const din = travelKey(car.seg, car.dir), dout = car.next.key;
    const d1 = U.DIRS[din], r1 = U.rightOf(d1), d2 = U.DIRS[dout], r2 = U.rightOf(d2);
    const off1 = car.seg.width / 4, off2 = car.next.seg.width / 4;
    const h1 = map.halfAlong(n, din), h2 = map.halfAlong(n, dout);
    const p0 = { x: n.x - d1.x * h1 + r1.x * off1, z: n.z - d1.z * h1 + r1.z * off1 };
    const p2 = { x: n.x + d2.x * h2 + r2.x * off2, z: n.z + d2.z * h2 + r2.z * off2 };
    let p1;
    if (din === dout) p1 = { x: (p0.x + p2.x) / 2, z: (p0.z + p2.z) / 2 };
    else { const k = (p2.x - p0.x) * d1.x + (p2.z - p0.z) * d1.z; p1 = { x: p0.x + d1.x * k, z: p0.z + d1.z * k }; }
    let len = 0, prev = p0;
    for (let i = 1; i <= 8; i++) { const p = bez(p0, p1, p2, i / 8); len += Math.hypot(p.x - prev.x, p.z - prev.z); prev = p; }
    car.turn = { node: n, p0, p1, p2, t: 0, len: Math.max(len, 0.01), straight: din === dout, din };
  }
  function bez(a, b, c, t) { const u = 1 - t; return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, z: u * u * a.z + 2 * u * t * b.z + t * t * c.z }; }
  function bezTan(a, b, c, t) { return { x: 2 * (1 - t) * (b.x - a.x) + 2 * t * (c.x - b.x), z: 2 * (1 - t) * (b.z - a.z) + 2 * t * (c.z - b.z) }; }

  function spawn(car, player) {
    // If random picks keep hitting a closure or traffic, visit all open lanes.
    for (let tries = 0; tries < 60 + map.segments.length * 2; tries++) {
      const seg = map.segments[tries < 60 ? Math.floor(rnd() * map.segments.length) : Math.floor((tries - 60) / 2)];
      if (seg === map.closedSegment) continue;
      const dir = (tries < 60 ? rnd() : tries % 2) < 0.5 ? 1 : -1;
      const s = tries < 60 ? sMinOf(seg, dir) + 6 + rnd() * Math.max(1, sStopOf(seg, dir) - sMinOf(seg, dir) - 16) : SP / 2;
      const p = lanePoint(seg, dir, s);
      if (player && Math.hypot(p.x - player.x, p.z - player.z) < 50) continue;
      if (cars.some((c) => c !== car && c.state === 'lane' && c.seg === seg && c.dir === dir && Math.abs(c.s - s) < 14)) continue;
      Object.assign(car, { seg, dir, s, v: 0, state: 'lane', turn: null, wait: 0, stopDone: false, idle: 0, braking: false });
      chooseNext(car);
      return;
    }
  }

  const nodeQueues = new Map();
  if (RT.useModels) {
    // Blender cars: one instanced set per car type, painted per car
    const kits = {}, used = {};
    for (let i = 0; i < count; i++) { const ty = TYPES[i % TYPES.length]; used[ty] = (used[ty] || 0) + 1; }
    for (const ty of Object.keys(used)) {
      const src = RT.Kit.find(RT.ASSETS.vehicles, 'car_' + ty);
      kits[ty] = { kit: RT.Kit.instanced(scene, RT.Vehicles.trafficParts(src,true), used[ty], {
        tint: { Paint: true }, dynamic:true, shadows: count >= 16, shadowMaterials: ['Paint', 'Rubber'],
        looks: { Paint: { roughness: 0.32, metalness: 0.25 }, Glass: { roughness: 0.12, metalness: 0.35 }, HeroGlass: { roughness: 0.12, metalness: 0.35 } }
      }), n: 0 };
    }
    for (let i = 0; i < count; i++) {
      const ty = TYPES[i % TYPES.length], k = kits[ty];
      const car = { id: i, kit: k.kit, idx: k.n++, len: RT.Vehicles.TYPES[ty].L, x: 0, z: 0, h: 0 };
      k.kit.setColor(car.idx, 'Paint', carColors[i % carColors.length]);
      cars.push(car);
    }
    traffic_kits = Object.values(kits).map((k) => k.kit);
  } else {
    for (let i = 0; i < count; i++) {
      const m = makeMesh(carColors[i % carColors.length], i);
      const car = { id: i, mesh: m.mesh, len: m.len, x: 0, z: 0, h: 0 };
      cars.push(car);
    }
  }

  let driver;
  function reset(player) {
    driver = player;
    nodeQueues.clear();
    for (const c of cars) c.state = 'reset';
    for (const c of cars) spawn(c, player);
    for (const c of cars) place(c);
    commitKits();
    // A car reset doesn't cut short a pedestrian's all-red protection.
  }

  function place(c) {
    let p;
    if (c.state === 'lane') p = lanePoint(c.seg, c.dir, c.s);
    else {
      const q = bez(c.turn.p0, c.turn.p1, c.turn.p2, c.turn.t), tg = bezTan(c.turn.p0, c.turn.p1, c.turn.p2, Math.min(0.999, c.turn.t));
      p = { x: q.x, z: q.z, h: Math.atan2(tg.x, tg.z) };
    }
    c.x = p.x; c.z = p.z; c.h = p.h;
    if (c.kit) { Q.setFromAxisAngle(UP, p.h); M4.compose(P3.set(p.x, 0, p.z), Q, ONE); c.kit.setMatrix(c.idx, M4); }
    else { c.mesh.position.set(p.x, 0, p.z); c.mesh.rotation.y = p.h; }
  }
  function commitKits() { for (const k of traffic_kits) k.commit(); }

  const beforeLine = c => sStopOf(c.seg, c.dir) - c.s - c.len / 2;
  const leftTurn = (c, key) => {
    const right = U.rightOf(U.DIRS[key]), next = U.DIRS[c.next.key];
    return next.x * right.x + next.z * right.z < 0;
  };

  // Check both bumpers, including those of cars that have just left the
  // intersection. Their rear wheels may still be on the far crosswalk.
  function overCrosswalk(n, p, heading, halfLength) {
    const fx = Math.abs(Math.sin(heading)), fz = Math.abs(Math.cos(heading));
    return Math.abs(p.x - n.x) < n.halfX + map.CROSSWALK + halfLength * fx + .95 * fz &&
           Math.abs(p.z - n.z) < n.halfZ + map.CROSSWALK + halfLength * fz + .95 * fx;
  }
  signals.setCrossingGuard(n => {
    if (driver && overCrosswalk(n, driver, driver.heading || 0, 2)) return false;
    for (const c of cars) {
      if (overCrosswalk(n, c, c.h, c.len / 2)) return false;
      if (c.state === 'lane' && endNodeOf(c.seg, c.dir) === n && beforeLine(c) < c.v * c.v / 12) return false;
    }
    return true;
  });

  // A stopped queue is a continuous line from this signal back to the
  // driver's bumper. An unrelated car or a large empty gap doesn't qualify.
  function queuedAt(ap, player) {
    if (!ap?.seg || !ap.node || ap.crossed || ap.kind !== 'signal') return false;
    const d = U.DIRS[ap.travel], line = map.stopLine(ap.node, ap.travel);
    const dx = line.x - player.x, dz = line.z - player.z;
    const distance = dx * d.x + dz * d.z - 2;
    if (distance <= 0 || Math.abs(dx * d.z - dz * d.x - ap.seg.width / 4) > 2.5) return false;
    let rear = 0;
    // Cars are stored in spawn order, not lane order.
    for (let i = 0; i < cars.length; ++i) {
      let farthest = rear;
      for (const c of cars) {
        if (c.state !== 'lane' || c.seg !== ap.seg || c.v > .65 || travelKey(c.seg, c.dir) !== ap.travel) continue;
        const front = beforeLine(c);
        if (front >= -.5 && front <= rear + 5 && front + c.len <= distance + .6)
          farthest = Math.max(farthest, front + c.len);
      }
      if (farthest === rear) break;
      rear = farthest;
      if (distance - rear <= 7) return true;
    }
    return false;
  }

  // Reserve space for the entire car beyond the far crosswalk. This works
  // on turns as well as straight roads and doesn't impede a moving queue.
  function exitBlocked(c, n, player) {
    const next = c.next, d = U.DIRS[next.key];
    const room = map.halfAlong(n, next.key) + map.CROSSWALK + c.len + 1.8;
    const x = player.x - n.x, z = player.z - n.z, along = x * d.x + z * d.z;
    if (along > 0 && along < room + 2 && Math.abs(z * d.x - x * d.z - next.seg.width / 4) < 2.15 &&
        Math.abs(player.v || 0) < 2) return true;
    return cars.some(o => o !== c && o.state === 'lane' && o.seg === next.seg &&
      o.dir === next.dir && o.s < room + o.len / 2 && o.v < 2);
  }

  // Check likely conflicts before committing. A released stop-sign queue
  // head owns the crossing until clear, even while pulling off from rest.
  function shouldYield(c, n, key, toStop, player) {
    if (exitBlocked(c, n, player)) return true;
    const opposing = U.OPPOSITE[key], axis = U.axisOf(key), left = leftTurn(c, key);
    const sideRoad = map.stopsFor(n, axis) && !n.allWay;
    const eta = Math.max(0, toStop) / Math.max(c.v, 4);
    const horizon = Math.min(4.8, eta + (c.v < 3 ? 3.7 : 2.65));
    const px = player.x - n.x, pz = player.z - n.z;
    const fx = Math.sin(player.heading || 0), fz = Math.cos(player.heading || 0);
    const direction = U.DIRS[key];
    const heading = fx * direction.x + fz * direction.z;
    const oppositeLane = pz * direction.x - px * direction.z < -1.15;
    if (Math.abs(px) < n.halfX + 2 && Math.abs(pz) < n.halfZ + 2 &&
        !(heading < -.92 && oppositeLane && !left)) return true;
    const approach = -px * fx - pz * fz;
    if (approach>0 && Math.abs(px*fz-pz*fx)<5 && player.v>=0) {
      // At a four-way stop, leave the crossing to a driver already pulling
      // away from the line. A stationary driver doesn't reserve the junction.
      if(n.allWay && player.v>.2 && approach<map.halfSide(n,key)+map.CROSSWALK+5 &&
          (Math.abs(heading)<.45 || (left || player.blinker>0) && heading<-.82))return true;
      // A newly green light can put the player at rest just before they
      // accelerate into our left turn. Include that acceleration in the gap.
      const nearLine=approach<map.halfAlong(n,key)+map.CROSSWALK+5;
      const incomingLeft=left && heading<-.82 && (player.v>.65 || n.kind==='signal' && nearLine);
      if (incomingLeft || sideRoad && Math.abs(heading)<.45 && player.v>.65) {
        const gap=incomingLeft?Math.max(horizon,3.9):horizon;
        const avgSpeed=Math.min(player.v+1.8*gap,Math.max(player.v,U.fromMph(c.seg.limit)));
        if (approach < avgSpeed*gap+6) return true;
      }
    }
    let oppositeCar;
    for (const o of cars) {
      if (o === c || !o.seg || endNodeOf(o.seg, o.dir) !== n) continue;
      const other = travelKey(o.seg, o.dir);
      if (other === key) continue;
      const dist = beforeLine(o);
      if (o.state === 'turn' || o.stopDone || dist < 0) {
        if (other !== opposing || left || leftTurn(o, other)) return true;
        continue;
      }
      if (sideRoad && U.axisOf(other) !== axis && o.v > .5 && dist < o.v * horizon) return true;
      if (other === opposing && (!oppositeCar || dist < beforeLine(oppositeCar))) oppositeCar = o;
    }
    if (!left || !oppositeCar || map.stopsFor(n, axis)) return false;
    // If two drivers both want a left, grant one priority deterministically.
    if (leftTurn(oppositeCar, opposing) && c.id < oppositeCar.id) return false;
    return beforeLine(oppositeCar) < Math.max(4, oppositeCar.v * horizon);
  }

  // Match the leader's speed with a rolling time gap. The second cap leaves
  // enough room to brake if a slow or stationary queue comes into view.
  function followingSpeed(c, player) {
    let gap = Infinity, lead = 0;
    const fx = Math.sin(c.h), fz = Math.cos(c.h);
    for (const o of cars) {
      if (o === c) continue;
      const dx = o.x - c.x, dz = o.z - c.z;
      const along = dx * fx + dz * fz;
      if (along <= 0 || along > 40) continue;
      const lat = Math.abs(-dx * fz + dz * fx);
      if (lat > 1.9) continue;
      const room = along - (c.len + o.len) / 2;
      if (room < gap) { gap = room; lead = Math.max(0, o.v * Math.cos(c.h - o.h)); }
    }
    const dx = player.x - c.x, dz = player.z - c.z;
    const along = dx * fx + dz * fz, lat = Math.abs(-dx * fz + dz * fx);
    const room = along - (c.len + 4.3) / 2;
    if (along > 0 && along < 40 && lat < 2.4 && room < gap) {
      gap = room;
      lead = Math.max(0, (player.v || 0) * Math.cos(c.h - (player.heading || 0)));
    }
    if (gap === Infinity) return Infinity;
    const free = Math.max(0, gap - 2);
    return Math.min(Math.sqrt(lead * lead + 7.2 * free), Math.max(0, lead + (free - lead * 1.1) * .78));
  }

  // Blender wheel centres in metres. Keep the original tires and render the
  // moving wheel faces for the entire fleet with a single instanced draw.
  const axles = {
    sedan:[.92,.34,1.375], hatch:[.9,.33,1.25], suv:[.96,.41,1.425],
    pickup:[.99,.42,1.6], van:[.98,.37,1.5]
  };
  const rims = RT.useModels ? makeRims() : null;
  function makeRims() {
    const face = new B.Batch();
    function disc(radius,depth,z,color){
      const geo = new T.CylinderGeometry(radius,radius,depth,18).rotateX(Math.PI/2);
      face.addGeometry(geo,new T.Matrix4().makeTranslation(0,0,z),color);
      geo.dispose();
    }
    disc(.63,.09,.008,0xb9c3c9);
    disc(.548,.055,.042,0x222a34);
    disc(.148,.075,.071,0x8c969f);
    const spoke = new T.BoxGeometry(.105,.44,.043).translate(0,.339,.086);
    for (let i=0;i<7;i++) face.addGeometry(spoke,new T.Matrix4().makeRotationZ(i*Math.PI*2/7),0xc9d1d9);
    spoke.dispose();
    const mat = B.M({vertexColors:true},{metalness:.45,roughness:.35});
    const mesh = new T.InstancedMesh(face.build(mat).geometry,mat,4*count);
    mesh.name = 'Traffic wheels';
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }
  let flasher=0;
  function update(dt, player) {
    driver = player;
    flasher += dt;
    for (const c of cars) {
      const limit = U.fromMph(c.seg.limit) * 0.85;
      let vT = Math.min(limit, followingSpeed(c, player));

      if (c.state === 'lane') {
        const n = endNodeOf(c.seg, c.dir);
        const key = travelKey(c.seg, c.dir);
        const toStop = beforeLine(c);
        let mustStop = false;
        if (toStop >= 0 && toStop < 38) {
          if (n.kind === 'signal') {
            const L = signals.light(n.id, U.axisOf(key));
            if (L === 'red') mustStop = true;
            else if (L === 'yellow' && (c.v < 1.5 || toStop > c.v * c.v / 10 + 1)) mustStop = true;
            else if (shouldYield(c, n, key, toStop, player)) mustStop = true;
          } else if (map.stopsFor(n, U.axisOf(key)) && !c.stopDone) {
            mustStop = true;
            if (toStop < 1.6 && c.v < 0.3) {
              c.wait += dt;
              let q = nodeQueues.get(n.id); if (!q) nodeQueues.set(n.id, (q = []));
              if (!q.includes(c.id)) q.push(c.id);
              if (c.wait > 1.1 && q[0] === c.id) {
                if (!shouldYield(c, n, key, toStop, player)) {
                  c.stopDone = true; q.shift();
                } else if (q.length > 1 && c.wait > 2 && exitBlocked(c,n,player)) {
                  // One backed-up exit must not starve the other approaches.
                  q.push(q.shift()); c.wait = 1.1;
                }
              }
            }
          } else if (!c.stopDone && n.degree >= 3) mustStop = shouldYield(c, n, key, toStop, player);
        }
        if (mustStop) vT = Math.min(vT, Math.sqrt(Math.max(0, 2 * 3.5 * (toStop - 0.4))));
        // Approach the bend progressively and take tighter right turns slower.
        if (c.next.key !== key) {
          const corner = leftTurn(c, key) ? 6.5 : 4.8;
          vT = Math.min(vT, Math.sqrt(corner * corner + 5.2 * Math.max(0, toStop)));
        }

        accelerate(c, vT, dt);
        if (mustStop && c.v * dt >= toStop) c.v = 0;
        c.s += c.v * dt;
        if (c.s >= sMaxOf(c.seg, c.dir)) {
          buildTurn(c);
          if (c.turn.len < 0.5) enterNext(c); else c.state = 'turn';
        }
      } else {
        vT = Math.min(vT, c.turn.straight ? limit : leftTurn(c,c.turn.din) ? 6.5 : 4.8);
        accelerate(c, vT, dt);
        c.turn.t += (c.v * dt) / c.turn.len;
        if (c.turn.t >= 1) enterNext(c);
      }
      // Allow a full signal cycle plus a pedestrian phase and a slow turn.
      // Only recover a genuinely stalled car away from the player's street.
      c.idle = c.v < 0.05 ? (c.idle || 0) + dt : 0;
      if (c.idle > 48 && Math.hypot(c.x - player.x, c.z - player.z) > 100) {
        if (c.state === 'lane') { const q = nodeQueues.get(endNodeOf(c.seg, c.dir).id); if (q) { const k = q.indexOf(c.id); if (k >= 0) q.splice(k, 1); } }
        spawn(c, player); c.idle = 0;
      }
      c.distance = (c.distance || 0) + c.v*dt;
      place(c);
    }
    commitKits();
  }
  function accelerate(c, vT, dt) {
    c.braking = c.v > vT + .09 || vT < .3;
    if (c.v < vT) c.v = Math.min(vT, c.v + 2.8 * dt);
    else c.v = Math.max(vT, c.v - (vT < 0.5 ? 9 : 6) * dt);
  }
  function enterNext(c) {
    c.seg = c.next.seg; c.dir = c.next.dir;
    c.s = sMinOf(c.seg, c.dir);
    c.state = 'lane'; c.turn = null; c.wait = 0; c.stopDone = false;
    chooseNext(c);
  }

  // Returns the impact speed if the player is touching an AI car (and pushes them apart).
  function collide(player, pv) {
    let hit = 0;
    for (const c of cars) {
      const fx = Math.sin(c.h), fz = Math.cos(c.h);
      const pfx = Math.sin(player.heading), pfz = Math.cos(player.heading);
      for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) {
        const ax = c.x + fx * a * c.len * 0.33, az = c.z + fz * a * c.len * 0.33;
        const bx = player.x + pfx * b * 1.4, bz = player.z + pfz * b * 1.4;
        const d = Math.hypot(ax - bx, az - bz);
        if (d < 1.9) {
          hit = Math.max(hit, Math.abs(pv - c.v * (fx * pfx + fz * pfz)));
          const push = (1.9 - d) / 2 + 0.02, ux = (bx - ax) / (d || 1), uz = (bz - az) / (d || 1);
          player.x += ux * push; player.z += uz * push;
        }
      }
    }
    return hit;
  }

  // Readable cues from the same lane plan that actually moves each vehicle.
  // Draw once per frame, even when a scripted drive advances many steps.
  const lamps = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), count*4);
  const [shadowCanvas,g] = B.canvas(64,64);
  g.fillStyle='rgba(0,0,0,.72)';g.shadowBlur=7;g.shadowColor='black';g.fillRect(12,10,40,44);
  const shade = new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas), transparent:true, depthWrite:false}), count);
  for (const mesh of [lamps,shade]) {
    mesh.frustumCulled=false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(mesh);
  }
  lamps.name='Traffic brake lights and indicators';
  const roll=new T.Matrix4(), scale=new T.Vector3(), amber=new T.Color(0xffaa0c).multiplyScalar(2.1);
  const stopped=new T.Color(0xff1915).multiplyScalar(2.45), running=new T.Color(0x981522);
  function updateLights(){
    let n=0, wheel=0;
    for (const c of cars) {
      if (!c.seg || !c.next) continue;
      Q.setFromAxisAngle(UP,c.h);
      const type=TYPES[c.id % TYPES.length], spec=RT.Vehicles.TYPES[type];
      const fx=Math.sin(c.h),fz=Math.cos(c.h);
      const din=travelKey(c.seg,c.dir),next=U.DIRS[c.next.key],right=U.rightOf(U.DIRS[din]);
      const turn=next.x*right.x+next.z*right.z;
      const announce=turn && (c.state==='turn'||sStopOf(c.seg,c.dir)-c.s<22) && (flasher+c.id*.18)%.82<.44;
      const half=RT.useModels && spec===RT.Vehicles.TYPES.sedan ? 2.3 : c.len*.5;
      const high = RT.useModels && spec.bed ? .75 : spec.belt-.2;
      const tail = -half - (RT.useModels ? .042 : .13);
      const nose = half + (RT.useModels ? .015 : .13);
      function lamp(side,z,y,w,h,color){
        const lateral=side*spec.W*.35;
        M4.compose(P3.set(c.x+fx*z+fz*lateral,y,c.z+fz*z-fx*lateral),Q,scale.set(w,h,.041));
        lamps.setMatrixAt(n,M4); lamps.setColorAt(n++,color);
      }
      for(const side of [-1,1]){
        lamp(side,tail,high,.311,.095,c.braking||c.v<.3?stopped:running);
        if (announce && side===-turn){
          lamp(side,tail-.009,high-.105,.204,.075,amber);
          lamp(side,nose,.617,.197,.071,amber);
        }
      }
      if (rims) {
        const [width,radius,axle] = axles[type];
        for (const side of [-1,1]) {
          for (const z of [-axle,axle]) {
            M4.makeRotationY(c.h+side*Math.PI/2)
              .multiply(roll.makeRotationZ(side*(c.distance||0)/radius))
              .scale(scale.setScalar(radius))
              .setPosition(c.x+fx*z+fz*side*width,radius,c.z+fz*z-fx*side*width);
            rims.setMatrixAt(wheel++,M4);
          }
        }
      }
      M4.compose(P3.set(c.x,.047,c.z),Q,scale.set(3.05,1,c.len*1.34));
      shade.setMatrixAt(c.id,M4);
    }
    if (rims) { rims.count=wheel; rims.instanceMatrix.needsUpdate=true; }
    lamps.count=n;lamps.instanceMatrix.needsUpdate=shade.instanceMatrix.needsUpdate=true;
    if(n)lamps.instanceColor.needsUpdate=true;
  }
  return { cars, update, reset, collide, updateLights, queuedAt };
};
