/* Small, local scenes run on the fixed simulation clock. The same rigged
 * people and materials used for the sidewalks are rendered by pedestrians.js. */
RT.createCrossings = function (scene, map) {
  const U = RT.U, clamp = t => U.clamp(t,0,1);
  function ease(value) {
    const t = clamp(value);
    return t*t*(3-2*t);
  }
  const actors = [];
  function actor(style, variant, scale) {
    const p = { style, variant, scale, phase:.035, visible:false };
    actors.push(p);
    return p;
  }
  function pose(p,x,y,z,facing) {
    p.x = x; p.y = y; p.z = z; p.facing = facing; p.visible = true;
  }

  // At the first destination the coach stands in its own paved bay.
  // The queue follows the approach, rounds the turn and climbs into the aisle.
  // Restart only after leaving campus so no one reappears in front of the driver.
  const bus = scene.userData.schoolPickup;
  const queue = bus ? [actor('navy',2,.93), actor('bookshop',0,.95), actor('denim',1,.91)] : [];
  let boarding = -1;
  function pickup(dt, car) {
    if (!bus) return;
    const dist = (car.x-bus.x)**2 + (car.z-bus.z)**2;
    if (dist > 70**2) {
      if (boarding >= 0) {
        boarding = -1;
        bus.open(0);
        for (const p of queue) p.visible = false;
      }
      return;
    }
    if (boarding < 0) boarding = 0;
    if (dist < 42**2 || boarding > 0) boarding += dt;
    if (boarding >= 11) return;
    bus.open(ease((boarding-.4)/.86) * ease((10.55-boarding)/.86));
    const radius = 1.22, turn = radius * Math.PI / 2;
    for (let i = 0; i < queue.length; i++) {
      const p = queue[i];
      const distance = (boarding-.35)*1.19 - 2.08 - i*1.81;
      const arc = clamp(distance / turn) * Math.PI / 2;
      const stair = Math.max(0, distance-turn);
      if (stair > 2.34) { p.visible = false; continue; }
      const x = bus.x + Math.min(0,distance) + radius*(Math.sin(arc)-1) + Math.max(0,stair-1.36);
      const z = bus.z - radius*Math.cos(arc) + Math.min(stair,1.36);
      const y = .202 + .23*(ease((distance-turn+.1)/.25)+ease((stair-.23)/.25)+ease((stair-.58)/.25));
      pose(p,x,y,z,Math.PI/2 - arc + Math.PI/2*ease((stair-1.1)/.5));
    }
  }

  // Only interior nine-metre streets have the short, protected crossing.
  // On departure from a question, approach the far curb during the yellow.
  // Signal control makes the final decision about traffic and holds all red.
  const visitors = [actor('navy',0,1), actor('denim',2,1.03), actor('terracotta',2,1)];
  const duration = 5.7, curb = 5.1;
  let walk = null, last = null, cooldown = 0, next = 0;
  function begin(ap) {
    const d = U.DIRS[ap.travel], r = U.rightOf(d);
    const line = map.stopLine(ap.node, ap.travel);
    walk = { ap, id:ap.node.id, d, r, line, walker:visitors[next%visitors.length],
      approach:0, started:false, departure:0, retreat:0 };
    last = ap;
  }
  function placeAt(w, along, across, heading) {
    const x = w.line.x + w.d.x*along + w.r.x*across;
    const z = w.line.z + w.d.z*along + w.r.z*across;
    const block = map.blocks.find(b => x>b.x0 && x<b.x1 && z>b.z0 && z<b.z1);
    const sidewalk = RT.ASSETS?.maple && block?.bi === 1 && block.bj === 2 ? .18 : .2;
    const y = .042 + (sidewalk-.042)*ease((.12-along)/.44);
    pose(w.walker,x,y,z,Math.atan2(w.r.x,w.r.z) + heading);
  }
  function step(dt, car, traffic, signals, ap) {
    pickup(dt, car);
    cooldown = Math.max(0,cooldown-dt);
    if (!walk) {
      if (cooldown || !signals?.beginCrossing || !ap || ap === last || ap.kind !== 'signal' ||
          ap.seg.width !== 9 || ap.outcome !== 'red' || ap.resumed || ap.crossed ||
          ap.dlPrev < 0 || ap.dlPrev > 60 || ap.node.i === 0 || ap.node.j === 0 ||
          ap.node.i === map.N-1 || ap.node.j === map.N-1) return;
      begin(ap);
    }
    const w = walk, signal = signals.sigs.get(w.id);
    if (!w.started) {
      // If traffic prevents a walk, turn back to the sidewalk instead of
      // vanishing at the light change. Retire the actor once out of view.
      if (w.retreat || w.ap !== ap || ap.crossed || signals.light(w.id, ap.axis) === 'green' ||
          (ap.answered && (Math.abs(car.v) >= .4 || ap.dlPrev < 0 || ap.dlPrev > 24))) {
        w.retreat += dt;
        if (w.retreat > .55) w.approach = Math.max(0,w.approach-dt);
      } else if (ap.answered) w.approach = Math.min(2.17,w.approach+dt);
      const progress = w.approach/2.17;
      // At most the corner cutback, outside the traffic lanes, before WALK.
      placeAt(w,-1.18+progress*2.92,-6.86+(6.86-curb)*progress,
        .98*(1-ease((progress-.72)/.28)) + Math.PI*ease(w.retreat/.55));
      if (w.retreat) {
        if ((car.x-w.walker.x)**2+(car.z-w.walker.z)**2 > 62**2) {
          w.walker.visible = false;
          walk = null;
        }
        return;
      }
      if (!ap.answered || progress < 1 || signal.stage !== 'allred' || signal.t > .17 ||
          !signals.beginCrossing(w.id,duration)) return;
      w.started = true;
      next++;
      cooldown = 53;
    }
    const remaining = signals.crossing(w.id);
    if (remaining > 0) {
      // Derive position from the protected phase, including skipped render frames.
      const progress = clamp((duration-remaining+dt)/duration);
      placeAt(w,1.74,curb*(2*progress-1),0);
      return;
    }
    // Already clear of both lanes. Follow the sidewalk back past the driver.
    w.departure += dt;
    const s = w.departure*1.39;
    const radius = 7.18-curb, arc = Math.min(Math.PI/2,s/radius);
    placeAt(w,1.74-radius*(1-Math.cos(arc))-Math.max(0,s-Math.PI*radius/2),curb+radius*Math.sin(arc),-arc);
    if (s > 59 || (car.x-w.walker.x)**2+(car.z-w.walker.z)**2 > 62**2) {
      w.walker.visible = false;
      walk = null;
    }
  }
  return { actors, step };
};
