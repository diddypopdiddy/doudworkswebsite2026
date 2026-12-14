/* The player's student-driver car: model and driving physics. */
RT.createPlayerCar = function (scene, map) {
  const T = THREE, U = RT.U, B = RT.Build;
  const LENGTH = 4.0, WIDTH = 1.8, WHEELBASE = 2.5;
  const BRAKE = 8.8, FIRM_BRAKE = 13.5;
  // Shift points in metres per second. Overlapping bands avoid hunting at a steady speed.
  const upshift = [0, 6.9, 12.1, 17.8, 23.2], ratios = [0, 450, 260, 180, 134, 110];
  let shiftTime = 0, keyTime = 0, keyDir = 0, throttle = 0, pressure = 0;

  // ---------- model (built facing +z) ----------
  const detailed = !!RT.ASSETS?.vehicles;
  const model = detailed ? RT.Vehicles.playerCarFromModel(0x16a3a8, 0xf4f4ef) : RT.Vehicles.playerCar(0x16a3a8, 0xf4f4ef);
  const root = model.root, body = model.body;
  const tailMat = model.mats.tail, blinkL = model.mats.blinkL, blinkR = model.mats.blinkR;
  const wheels = model.wheels;
  const setStickers = RT.createHatchStickers?.(model);
  if (detailed) {
    RT.finishHatch(model);
    // A fixed school plate on the modeled bumper. Never put a player's name on it.
    const [plate, g] = B.canvas(384, 96);
    g.fillStyle = '#102642'; g.fillRect(0,0,384,96);
    g.fillStyle = '#ffc233'; g.fillRect(5,5,374,86);
    g.fillStyle = '#102642'; g.font = '900 76px Arial'; g.textAlign = 'center';
    g.fillText('AI 101',192,76);
    for (const x of [23,361]) { g.beginPath(); g.arc(x,48,6,0,Math.PI*2); g.fill(); }
    const face = new T.Mesh(new T.PlaneGeometry(.51,.126), B.M({map:B.toTexture(plate)}));
    face.position.set(0,.5,-2.115);
    face.rotation.y = Math.PI;
    body.add(face);
  }
  // "STUDENT DRIVER" roof topper, readable from the chase camera
  {
    const white = B.M({ color: 0x142637 });
    const topMat = new T.MeshBasicMaterial({ map: B.signTexture('student') });
    const topper = new T.Mesh(new T.BoxGeometry(1.1, 0.3, 0.22), [white, white, white, white, topMat, topMat]);
    topper.position.set(0, model.spec.roof + 0.16, -0.25);
    topper.castShadow = true;
    body.add(topper);
    const foot=new T.Mesh(new T.BoxGeometry(1.17,.045,.29),white);
    foot.position.set(0,model.spec.roof+.003,-.25);
    body.add(foot);
  }
  // soft blob shadow keeps the car grounded even when real shadows are off
  {
    const [c, g] = B.canvas(64, 64);
    const grad = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    grad.addColorStop(0, 'rgba(0,0,0,0.78)'); grad.addColorStop(0.58, 'rgba(0,0,0,0.5)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    g.shadowBlur=4; g.fillStyle='rgba(0,0,0,.83)';g.shadowColor='#000000';
    g.fillRect(14,12,36,40);
    for(const x of [15,49])for(const z of [18,46])g.fillRect(x-3,z-2,6,4);
    const blob = new T.Mesh(new T.PlaneGeometry(3.1, 5.7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.05; root.add(blob);
  }
  scene.add(root);

  // ---------- physics state ----------
  const s = {
    x: map.spawn.x, z: map.spawn.z, heading: map.spawn.heading,
    v: 0, steer: 0, blinker: 0, blinkT: 0, braking: false, reversing: false,
    bump: 0, lastBumpSpeed: 0, rpm: 850, gear: 1, yaw: 0, throttle: 0, brakePressure: 0, roll: 0
  };
  const forward = () => ({ x: Math.sin(s.heading), z: Math.cos(s.heading) });

  function corners(x, z, h, pad = 0) {
    const fx = Math.sin(h), fz = Math.cos(h), rx = -fz, rz = fx;
    const hl = LENGTH / 2 + pad, hw = WIDTH / 2 + pad;
    return [
      [x + fx * hl + rx * hw, z + fz * hl + rz * hw], [x + fx * hl - rx * hw, z + fz * hl - rz * hw],
      [x - fx * hl + rx * hw, z - fz * hl + rz * hw], [x - fx * hl - rx * hw, z - fz * hl - rz * hw],
      [x + fx * hl, z + fz * hl], [x - fx * hl, z - fz * hl]
    ];
  }
  const fits = (x, z, h) => corners(x, z, h).every(([cx, cz]) => map.isDrivable(cx, cz));

  // Taper the assist continuously with steering error. Never translate the
  // car sideways, turn it onto another road or steer it out of a parking spot.
  function laneAssist(dt, steering) {
    if (steering || s.v < 2) return;
    const q = Math.PI / 2, diff = U.wrapAngle(Math.round(s.heading / q) * q - s.heading);
    const blend = U.clamp((.37 - Math.abs(diff)) / .23, 0, 1);
    if (blend <= 0 || !map.locate(s.x,s.z).seg) return;
    const next = s.heading + diff * (1 - Math.exp(-3.45 * blend * blend * (3 - 2*blend) * dt));
    if (fits(s.x,s.z,next)) s.heading = next;
  }

  function drivetrain(dt, speed, backing) {
    shiftTime = Math.max(0,shiftTime-dt);
    const gear = s.gear;
    if (backing) s.gear = -1;
    else if (gear < 0 || speed < 1) s.gear = 1;
    else if (!shiftTime) {
      if (gear < 5 && speed > upshift[gear]) s.gear++;
      if (gear > 1 && speed < upshift[gear-1] - 1.75) s.gear--;
    }
    if (gear !== s.gear && gear > 0 && s.gear > 0) shiftTime = .22;
    const rpm = Math.max(850 + throttle*620, 880 + speed*(ratios[s.gear] || 430) + throttle*240);
    s.rpm = U.damp(s.rpm, Math.min(6200,rpm), 12, dt);
  }

  // Allow for the short pedal take-up. Use the same model for the driving cues.
  function brakeDistance(firm = false) {
    const speed = Math.abs(s.v);
    return speed*speed / (2*((firm ? FIRM_BRAKE : BRAKE)+.65+.003225*speed*speed)) + speed*(1-pressure)*.045;
  }

  function maxWheelAngle(speed) {
    return U.lerp(.64,.125,U.clamp(speed/21,0,1));
  }

  function update(dt, input) {
    const speed = Math.abs(s.v);
    const opposing = (input.reverse > 0 && s.v > 0) || (input.throttle > 0 && s.v < 0);
    const brake = input.brake || (opposing ? 1 : 0);
    const backing = input.reverse > 0 && s.v <= 0;
    const demand = brake ? 0 : (backing ? input.reverse : input.throttle || 0);
    throttle = demand > 0 ? U.damp(throttle,demand,10,dt) : 0;
    pressure = brake ? Math.min(brake,pressure+dt*8) : 0;
    drivetrain(dt,speed,backing || (s.v < -.1 && !input.throttle));
    s.braking = brake > 0;
    s.throttle = throttle;
    s.brakePressure = pressure;
    const drag = .43 + .0043*speed*speed;
    const shift = shiftTime ? 1 - .24*Math.sin(Math.PI*shiftTime/.22) : 1;
    const accel = throttle * (backing ? -2.75 : (4.45 - speed*.103)*shift);
    const loss = pressure*(input.firmBrake ? FIRM_BRAKE : BRAKE) + drag*(throttle ? .65 : 1.5);
    const v = s.v + accel*dt;
    s.v = U.clamp(Math.sign(v) * Math.max(0, Math.abs(v)-loss*dt), -4.5, 26);
    if (Math.abs(s.v) < .05 && !demand) s.v = 0;
    s.reversing = s.v < -.04;

    // A short keyboard tap trims the line. A sustained press gets full lock.
    // Thumb and tilt already supply proportional steering.
    let steer = input.steer || 0;
    const key = input.keyboard ? Math.sign(steer) : 0;
    keyTime = key ? (key === keyDir ? keyTime+dt : dt) : 0;
    keyDir = key;
    if (key) {
      const t = U.clamp(keyTime/.34,0,1);
      const initial = U.lerp(.67,.22,U.clamp((speed-2)/8,0,1));
      steer *= initial + (1-initial)*t*t*(3-2*t);
    }
    const maxSteer = maxWheelAngle(speed);
    s.steer = U.damp(s.steer,steer*maxSteer,steer ? 8.3 : 13,dt);
    const yaw = s.v / WHEELBASE * Math.tan(s.steer);
    const nh = s.heading - yaw * dt;
    const mid = s.heading - yaw*dt*.5;
    const nx = s.x + Math.sin(mid)*s.v*dt, nz = s.z + Math.cos(mid)*s.v*dt;

    s.bump = 0;
    if (fits(nx, nz, nh)) { s.x = nx; s.z = nz; s.heading = nh; }
    else {
      // slide along the curb: try each axis on its own, then rotation only
      const impact = Math.abs(s.v);
      if (fits(nx, s.z, nh)) { s.x = nx; s.heading = nh; s.v *= 0.92; }
      else if (fits(s.x, nz, nh)) { s.z = nz; s.heading = nh; s.v *= 0.92; }
      else if (fits(s.x, s.z, nh)) { s.heading = nh; s.v = 0; }
      else s.v = 0;
      s.bump = impact;
    }
    laneAssist(dt, steer !== 0);
    s.heading = U.wrapAngle(s.heading);

    // blinkers
    s.blinkT += dt;
    const on = s.blinker !== 0 && (s.blinkT % 0.8) < 0.45;
    blinkL.color.setHex(on && s.blinker > 0 ? 0xffb020 : 0x5a3d0a);
    blinkR.color.setHex(on && s.blinker < 0 ? 0xffb020 : 0x5a3d0a);
    tailMat.color.setHex(s.braking || (Math.abs(s.v) < 0.1) ? 0xff2226 : 0x9d0b17);
    if (s.braking || Math.abs(s.v)<.1) tailMat.color.multiplyScalar(2.5);
    model.mats.reverse?.color.setHex(s.reversing ? 0xfff7e3 : 0x5d6465);
    if (model.steering) model.steering.rotation.y = -s.steer * 3;

    // model
    root.position.set(s.x, 0, s.z);
    root.rotation.y = s.heading;
    // weight transfer: nose dips under braking, lifts on the gas; body leans out of turns
    const pitch = s.braking ? pressure * 0.034 * U.clamp(s.v/3,-1,1) : -U.clamp(accel * .004, -.02, .02);
    body.rotation.x = U.damp(body.rotation.x, pitch, 6, dt);
    body.rotation.z = U.damp(body.rotation.z, U.clamp(-yaw * s.v * 0.0042, -0.06, 0.06), 5, dt);
    s.yaw = yaw;
    s.roll = body.rotation.z;
    for (const w of wheels) {
      w.wheel.rotation.x += (w.rollSign || 1) * (s.v / model.spec.wheel) * dt;
      if (w.front) w.pivot.rotation.y = -s.steer;
    }
  }

  function setBlinker(dir) { // dir: 1 = left, -1 = right, 0 = off
    s.blinker = s.blinker === dir ? 0 : dir; s.blinkT = 0;
  }

  function place(x, z, heading) {
    s.x = x; s.z = z; s.heading = heading; s.v = 0; s.steer = 0;
    s.yaw = s.blinker = s.blinkT = s.bump = 0;
    s.reversing = s.braking = false;
    s.rpm=850; s.gear=1; s.throttle=s.brakePressure=s.roll=0;
    throttle=pressure=shiftTime=keyTime=keyDir=0;
    body.rotation.x = body.rotation.z = 0;
    for (const w of wheels) if (w.front) w.pivot.rotation.y = 0;
    root.position.set(x, 0, z); root.rotation.y = heading;
  }

  function frontPoint() { const f = forward(); return { x: s.x + f.x * LENGTH / 2, z: s.z + f.z * LENGTH / 2 }; }
  function firmBrakeDistance() { return brakeDistance(true); }

  // The roadside camera shows the same student car. Pose the body and wheels
  // without advancing the physics, route, odometer, or saved checkpoint.
  function pullOverPose(p, travel, steer, braking, signal) {
    root.position.set(p.x, 0, p.z);
    root.rotation.y = p.heading;
    body.rotation.x = braking;
    body.rotation.z = 0;
    blinkL.color.setHex(0x5a3d0a);
    blinkR.color.setHex(signal ? 0xffb020 : 0x5a3d0a);
    tailMat.color.setHex(braking ? 0xff2226 : 0x9d0b17);
    if (braking) tailMat.color.multiplyScalar(2.5);
    if (model.steering) model.steering.rotation.y = -steer * 3;
    for (const w of wheels) {
      w.wheel.rotation.x += (w.rollSign || 1) * travel / model.spec.wheel;
      if (w.front) w.pivot.rotation.y = -steer;
    }
  }

  function setDusk(f) { model.mats.headlight?.color.setRGB(0.94 + 2.6 * f, 0.94 + 2.0 * f, 0.94 + f); }

  return { state: s, root, update, setBlinker, place, pullOverPose, forward, frontPoint, brakeDistance, firmBrakeDistance, maxWheelAngle, setDusk, setStickers,
    setPaint:model.setPaint, lamps:model.mats, LENGTH, WIDTH, corners };
};
