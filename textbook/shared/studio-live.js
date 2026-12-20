/* Live studio with one real-time scene and two cameras. Scene units are feet.
   The gear arrives as metre-scale Blender exports through shared/studio-models.js. */
(function () {
  'use strict';
  const T = window.THREE;
  const modelsAPI = window.StudioModels;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (tag, props, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'className') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(kid));
    return n;
  };

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs, ...kids) => {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null && v !== false) n.setAttribute(k, v);
    n.append(...kids);
    return n;
  };

  /* ---------- Constants ---------- */
  const FACE = new T.Vector3(0, 1.44 / .3048, .326);          // what lights and the camera aim at
  const ROOM = { x0: -11, x1: 11, z0: -6, z1: 13, h: 12 };
  const SENSOR_HALF_H = 4.865;                        // mm: half the height of a 16:9 frame on a Micro Four Thirds sensor
  const KEY_CANDELA = 205;                             // a bare light at 100%. Chosen so a softbox key at 6.3 ft exposes the face correctly.
  const SOFTBOX_LOSS = 0.62;                          // a softbox costs about two thirds of a stop
  const GRID_HEIGHT = 10.75;
  const GRID_HEAD = GRID_HEIGHT - (.25 + .18) / .3048;
  /* Named directions for one light: label, x, z, height, highest sensible dimmer level, mount.
     Front, side, top, under and back match the Blender proof renders. */
  const DIRECTIONS = {
    front: ['Front', -1.5, 7.8, 5.0, 100],
    angle: ['45°', -4.2, 4.2, 6.5, 100],
    side: ['Side', -4.75, .326, 4.76, 100],
    back: ['Back', .52, -4.4, 7.18, 100],
    top: ['Top', 0, 1.54, GRID_HEAD, 100, 'grid'],
    under: ['Under', 0, 1.16, 1.25, 50]
  };
  /* Where new lights go, in order: key, fill, back. x, z, height, dimmer, softbox. */
  const SPOTS = [[-4.2, 4.2, 6.5, 100, true], [4.2, 4.2, 6, 50, true], [4.8, -3.4, 7.5, 60, false]];
  const SETUPS = [['1 light', 1], ['Key + fill', 2], ['3-point', 3]];
  /* Lights are named by their job, with one letter and colour used everywhere the light appears
     (the set, the floor plan, the light list and the settings). One light on its own is named by
     where it is; with two or more, the strongest light in front of the subject is the key, other
     lights in front are fills, and lights behind the subject are back lights. */
  const SOLO = '#f2c065';
  const ROLES = {
    key: ['Key light', 'K', '#f2c065'], fill: ['Fill light', 'F', '#7fd6c8'], back: ['Back light', 'B', '#f3a0c4'],
    front: ['Front light', 'F', SOLO], side: ['Side light', 'S', SOLO], top: ['Top light', 'T', SOLO], under: ['Under light', 'U', SOLO]
  };
  /* Shot sizes under the monitor: the camera moves along the floor and the zoom changes with it. */
  const ROLE_JOBS = {
    key: 'The main light. It sets where the shadows fall.',
    fill: 'Lifts the shadows the key leaves on the far cheek.',
    back: 'Puts a rim on the hair and shoulders so they stand out from the wall.'
  };
  const SHOTS = [['wide', 'Wide', 11, 12], ['medium', 'Medium', 7.5, 20], ['mcu', 'Medium close-up', 6.67, 24], ['close', 'Close-up', 5, 30]];
  const DEFAULT_SUBJECT = 'subject_amara';
  const SUBJECTS = { [DEFAULT_SUBJECT]: 'Amara', subject_ellis: 'Ellis', subject_taylor: 'Taylor' };
  const MAX_LIGHTS = 3;
  const SOFTBOX_SIDE = 2;                             // feet: the softbox front is 2 ft square
  const AREA_SHARE = 0.4;                             // share of a softbox's light sent from its whole face (see addLight)
  const BOUNCE = 0.07;                                // room bounce as a share of the light reaching the subject: about 4 stops under
  const MONITOR_EXPOSURE = 0.92;                        // the camera's fixed exposure, set so the reference key exposes skin correctly
  const SET_LAYER = 1;                                // helpers the set view sees and the monitor does not

  // One optical axis drives the mesh, shadow camera, lamp, plan, aim guide and readout.
  // Pan is measured to the operator's right when standing behind the lamp.
  const headPoint = light => new T.Vector3(light.x, light.height, light.z);
  const power = light => light.on ? clamp(light.level, 0, 100) / 100 : 0;
  const beamAngle = light => light.soft ? 1.02 : .55;
  const penumbra = light => light.soft ? 1 : .3;
  const outputAtFull = light => KEY_CANDELA * (light.soft ? SOFTBOX_LOSS : 1);
  function aimPoint(light) {
    if (!light.pan && !light.tilt) return FACE.clone();
    const head = headPoint(light), d = FACE.clone().sub(head);
    // Work in the head's local frame so even a vertical grid lamp has two useful controls.
    const forward = d.clone().normalize();
    const right = forward.clone().cross(new T.Vector3(0, 1, 0));
    if (right.lengthSq() < 1e-8) right.set(1, 0, 0);
    right.normalize();
    const up = right.clone().cross(forward);
    const pan = T.MathUtils.degToRad(light.pan), tilt = T.MathUtils.degToRad(light.tilt);
    const axis = forward.multiplyScalar(Math.cos(pan) * Math.cos(tilt))
      .addScaledVector(right, Math.sin(pan) * Math.cos(tilt)).addScaledVector(up, Math.sin(tilt));
    // Stop the visual guide at the room boundary. Aiming never changes the stand position.
    const bounds = new T.Box3(new T.Vector3(ROOM.x0, 0, ROOM.z0), new T.Vector3(ROOM.x1, ROOM.h, ROOM.z1));
    const end = new T.Ray(head, axis).intersectBox(bounds, new T.Vector3());
    return head.addScaledVector(axis, Math.max(1.65, Math.min(d.length(), end ? head.distanceTo(end) : Infinity)));
  }
  function sourcePoint(light, target = aimPoint(light)) {
    const head = headPoint(light);
    const extension = light.fixture?.asset ? (light.soft ? 1.40 : .078) : (light.soft ? 1.55 : .30);
    return head.addScaledVector(target.clone().sub(head).normalize(), extension);
  }
  const distanceToFace = light => sourcePoint(light).distanceTo(FACE);
  // Incident estimate on a meter facing this lamp, before occlusion. The renderer uses feet,
  // so this remains a relative measure, not a claim about real-world lux or skin exposure.
  function luxAtFace(light) {
    const target = aimPoint(light), source = sourcePoint(light, target);
    const toFace = FACE.clone().sub(source), d2 = Math.max(.01, toFace.lengthSq());
    const cosine = target.sub(headPoint(light)).normalize().dot(toFace.normalize());
    const a = beamAngle(light);
    const direct = T.MathUtils.smoothstep(cosine, Math.cos(a), Math.cos(a * (1 - penumbra(light)))) / d2;
    const area = Math.max(0, cosine) / (d2 + SOFTBOX_SIDE ** 2 / Math.PI);
    return outputAtFull(light) * power(light) * (light.soft ? direct * (1 - AREA_SHARE) + area * AREA_SHARE : direct);
  }

  // Floor contact survives in the indirect light between the real cast shadows.
  function contactTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const g = canvas.getContext('2d'), gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(0,0,0,.42)');
    gradient.addColorStop(.5, 'rgba(0,0,0,.21)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(canvas);
  }

  const mat = (color, rough = 0.8, metal = 0, extra) => new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    return m;
  }
  function releaseGeometry(objects) {
    const geometry = new Set();
    for (const object of objects) object.traverse(o => { if (o.isMesh) geometry.add(o.geometry); });
    for (const data of geometry) data.dispose();
  }
  function releaseVisuals(...objects) {
    releaseGeometry(objects);
    const materials = new Set();
    for (const object of objects) object.traverse(o => { if (o.isMesh) materials.add(o.material); });
    for (const material of materials) material.dispose();
  }
  /* A straight bar between two points: stand legs, poles, table legs. */
  function bar(a, b, radius, material) {
    const from = new T.Vector3(...a), to = new T.Vector3(...b);
    const m = mesh(new T.CylinderGeometry(radius, radius, from.distanceTo(to), 10), material);
    m.position.copy(from).add(to).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), to.clone().sub(from).normalize());
    return m;
  }

  /* ---------- The room ---------- */
  /* Painted concrete: a flat grey with speckle and a few scuffs, drawn once so the floor is not a blank plane. */
  function floorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const g = canvas.getContext('2d');
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#54575b';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2400; i++) {
      g.fillStyle = random() < 0.5 ? 'rgba(255,255,255,' + (0.012 + random() * 0.03) + ')' : 'rgba(0,0,0,' + (0.02 + random() * 0.05) + ')';
      g.beginPath();
      g.arc(random() * 512, random() * 512, 0.6 + random() * random() * 16, 0, 7);
      g.fill();
    }
    g.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = random() * 512, y = random() * 512, a = random() * 7, length = 12 + random() * 70;
      g.strokeStyle = 'rgba(0,0,0,' + (0.04 + random() * 0.07) + ')';
      g.lineWidth = 0.6 + random() * 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * length, y + Math.sin(a) * length);
      g.stroke();
    }
    const texture = new T.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.repeat.set(4, 4);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }
  function buildRoom() {
    const room = new T.Group();
    const floor = mesh(new T.PlaneGeometry(ROOM.x1 - ROOM.x0 + 8, ROOM.z1 - ROOM.z0 + 8), mat('#ffffff', 0.7, 0, { map: floorTexture() }), 0, 0, (ROOM.z0 + ROOM.z1) / 2);
    floor.rotation.x = -Math.PI / 2;
    floor.castShadow = false;
    const wall = mat('#5b5e62', 0.95);
    const back = mesh(new T.PlaneGeometry(ROOM.x1 - ROOM.x0 + 8, ROOM.h), wall, 0, ROOM.h / 2, ROOM.z0);
    const left = mesh(new T.PlaneGeometry(ROOM.z1 - ROOM.z0 + 8, ROOM.h), wall, ROOM.x0, ROOM.h / 2, (ROOM.z0 + ROOM.z1) / 2);
    left.rotation.y = Math.PI / 2;
    const right = mesh(new T.PlaneGeometry(ROOM.z1 - ROOM.z0 + 8, ROOM.h), wall, ROOM.x1 + 3, ROOM.h / 2, (ROOM.z0 + ROOM.z1) / 2);
    right.rotation.y = -Math.PI / 2;
    back.castShadow = left.castShadow = right.castShadow = false;
    room.add(floor, back, left, right);

    // Seamless paper: down the wall, through a curve, and out along the floor under the subject.
    const profile = [[9.2, -5.85]];
    for (let i = 0; i <= 10; i++) {
      const a = i / 10 * Math.PI / 2;
      profile.push([1.6 - Math.sin(a) * 1.6 + 0.012, -5.85 + (1 - Math.cos(a)) * 1.6]);
    }
    profile.push([0.012, 3.4]);
    const half = 5, positions = [], index = [];
    profile.forEach(([y, z], i) => {
      positions.push(-half, y, z, half, y, z);
      if (i) index.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
    });
    const sweep = new T.BufferGeometry();
    sweep.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    sweep.setIndex(index);
    sweep.computeVertexNormals();
    const paper = mesh(sweep, mat('#8d8e89', 0.93, 0, { side: T.DoubleSide }));
    paper.castShadow = false;
    const roll = bar([-5.3, 9.3, -5.8], [5.3, 9.3, -5.8], 0.16, mat('#55575a', 0.6));
    room.add(paper, roll, bar([-5.6, 0, -5.6], [-5.6, 9.5, -5.6], 0.06, mat('#1b1c1e', 0.5, 0.6)), bar([5.6, 0, -5.6], [5.6, 9.5, -5.6], 0.06, mat('#1b1c1e', 0.5, 0.6)));

    const pipe = mat('#17181a', 0.45, 0.7);
    for (const z of [-2, 2, 6]) room.add(bar([ROOM.x0, 10.6, z], [ROOM.x1 + 3, 10.6, z], 0.08, pipe));
    for (const x of [-6, 0, 6]) room.add(bar([x, 10.75, ROOM.z0], [x, 10.75, ROOM.z1], 0.08, pipe));

    // Acoustic panels, skirting and the feet of the paper stands give the walls scale and depth.
    const panel = mat('#3b3e44', 1), skirting = mat('#26282b', 0.7);
    for (const z of [-3.2, 0.4, 4, 7.6, 11.2]) room.add(mesh(new T.BoxGeometry(0.22, 5.2, 2.9), panel, ROOM.x0 + 0.11, 5.6, z));
    for (const x of [-8.6, 8.6, 11.9]) room.add(mesh(new T.BoxGeometry(2.9, 5.2, 0.22), panel, x, 5.6, ROOM.z0 + 0.11));
    for (const z of [-3.2, 0.4, 4, 7.6, 11.2]) room.add(mesh(new T.BoxGeometry(0.22, 5.2, 2.9), panel, ROOM.x1 + 2.89, 5.6, z));
    room.add(mesh(new T.BoxGeometry(ROOM.x1 - ROOM.x0 + 3, 0.4, 0.1), skirting, 1.5, 0.2, ROOM.z0 + 0.05),
      mesh(new T.BoxGeometry(0.1, 0.4, ROOM.z1 - ROOM.z0), skirting, ROOM.x0 + 0.05, 0.2, (ROOM.z0 + ROOM.z1) / 2),
      mesh(new T.BoxGeometry(0.1, 0.4, ROOM.z1 - ROOM.z0), skirting, ROOM.x1 + 2.95, 0.2, (ROOM.z0 + ROOM.z1) / 2));
    const foot = mat('#1b1c1e', 0.5, 0.6);
    for (const x of [-5.6, 5.6]) room.add(bar([x - 0.9, 0.04, -5.2], [x, 0.04, -5.6], 0.05, foot), bar([x + 0.9, 0.04, -5.2], [x, 0.04, -5.6], 0.05, foot), bar([x, 0.04, -4.5], [x, 0.04, -5.6], 0.05, foot));

    return room;
  }
  /* A slim side table for the desk microphone and the phone. It only stands on the set while one of them is placed. */
  const SIDE_TABLE = { x: 2.65, z: 2.2, r: 0.88, top: 2.04 };
  function buildSideTable() {
    const g = new T.Group();
    const wood = mat('#6e5c49', 0.6), steel = mat('#2a2c2f', 0.4, 0.6);
    g.add(mesh(new T.CylinderGeometry(SIDE_TABLE.r, SIDE_TABLE.r, 0.07, 36), wood, 0, SIDE_TABLE.top - 0.035, 0));
    g.add(mesh(new T.CylinderGeometry(0.06, 0.06, SIDE_TABLE.top - 0.1, 12), steel, 0, (SIDE_TABLE.top - 0.1) / 2 + 0.03, 0));
    g.add(mesh(new T.CylinderGeometry(0.46, 0.5, 0.05, 28), steel, 0, 0.025, 0));
    g.position.set(SIDE_TABLE.x, 0, SIDE_TABLE.z);
    g.visible = false;
    return g;
  }

  /* ---------- Stand-in subject ---------- */
  function buildFallbackSubject() {
    const g = new T.Group();
    const skin = mat('#b9825f', 0.62), shirt = mat('#2a43b8', 0.85), trousers = mat('#22252b', 0.9), hair = mat('#17120f', 0.75), black = mat('#151617', 0.5, 0.3);
    const blob = (r, sx, sy, sz, m, x, y, z) => { const b = mesh(new T.SphereGeometry(r, 32, 24), m, x, y, z); b.scale.set(sx, sy, sz); return b; };
    // Stool
    g.add(mesh(new T.CylinderGeometry(0.62, 0.62, 0.14, 28), black, 0, 2.43, 0));
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      g.add(bar([Math.cos(a) * 0.45, 2.4, Math.sin(a) * 0.45], [Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72], 0.045, black));
    }
    const ring = mesh(new T.TorusGeometry(0.6, 0.035, 8, 28), black, 0, 0.9, 0);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
    // Body
    g.add(blob(0.62, 1.0, 1.4, 0.62, shirt, 0, 3.42, 0.02));                 // torso
    g.add(blob(0.24, 1.1, 0.9, 1, shirt, -0.66, 4.02, 0.02), blob(0.24, 1.1, 0.9, 1, shirt, 0.66, 4.02, 0.02));
    for (const s of [-1, 1]) {
      g.add(bar([s * 0.74, 3.95, 0.02], [s * 0.8, 3.1, 0.3], 0.15, shirt));  // upper arm
      g.add(bar([s * 0.82, 3.1, 0.3], [s * 0.5, 2.82, 1.05], 0.14, skin));    // forearm
      g.add(blob(0.16, 1, 0.7, 1.2, skin, s * 0.46, 2.8, 1.15));              // hand
      g.add(bar([s * 0.33, 2.62, 0.05], [s * 0.4, 2.62, 1.45], 0.25, trousers)); // thigh
      g.add(bar([s * 0.4, 2.55, 1.45], [s * 0.42, 0.3, 1.25], 0.19, trousers));  // shin
      g.add(blob(0.22, 0.9, 0.55, 1.7, black, s * 0.42, 0.14, 1.5));          // shoe
    }
    g.add(mesh(new T.CylinderGeometry(0.19, 0.22, 0.42, 20), skin, 0, 4.24, 0.04)); // neck
    // Head: enough relief (brow, nose, eye sockets, chin) for the direction of the light to read.
    const head = new T.Group();
    head.position.set(0, 4.78, 0.08);
    head.add(blob(0.37, 0.9, 1.16, 1, skin, 0, 0, 0));
    head.add(blob(0.3, 0.86, 0.6, 0.9, skin, 0, -0.26, 0.08));                 // jaw and chin
    head.add(blob(0.075, 0.9, 1.5, 1.25, skin, 0, -0.07, 0.36));               // nose
    head.add(blob(0.2, 1.5, 0.28, 0.5, skin, 0, 0.1, 0.27));                   // brow ridge
    for (const s of [-1, 1]) {
      head.add(blob(0.062, 1.25, 0.8, 0.6, mat('#f1ece6', 0.35), s * 0.135, 0.035, 0.305));
      head.add(blob(0.034, 1, 1, 0.6, mat('#2a1a12', 0.3), s * 0.135, 0.035, 0.345));
      head.add(blob(0.1, 0.45, 1, 0.8, skin, s * 0.335, -0.03, -0.02));        // ear
      head.add(blob(0.11, 1.2, 0.8, 0.5, skin, s * 0.17, -0.12, 0.27));        // cheek
    }
    head.add(blob(0.1, 1.3, 0.32, 0.5, mat('#8f5a48', 0.6), 0, -0.24, 0.31));  // mouth
    head.add(blob(0.4, 0.96, 0.98, 1.02, hair, 0, 0.13, -0.07));               // hair
    for (let i = 0; i < 26; i++) {                                             // curls, so a back light has an edge to catch
      const a = i * 2.4, r = 0.3 + (i % 3) * 0.03;
      head.add(blob(0.1 + (i % 4) * 0.012, 1, 1, 1, hair, Math.cos(a) * r * 0.95, 0.3 + Math.sin(i * 1.7) * 0.14, -0.06 + Math.sin(a) * r * 0.9));
    }
    g.add(head);
    return g;
  }

  /* ---------- Stand-in equipment ---------- */
  function buildFixture() {
    const g = new T.Group();
    const steel = mat('#1a1b1d', 0.45, 0.7), body = mat('#202225', 0.6, 0.2);
    const stand = new T.Group(), head = new T.Group(), softbox = new T.Group();
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + 0.5;
      stand.add(bar([0, 1.5, 0], [Math.cos(a) * 1.35, 0.04, Math.sin(a) * 1.35], 0.04, steel));
      stand.add(bar([0, 0.6, 0], [Math.cos(a) * 0.7, 0.78, Math.sin(a) * 0.7], 0.025, steel));
    }
    const pole = mesh(new T.CylinderGeometry(0.05, 0.06, 1, 12), steel);
    const sandbag = mesh(new T.SphereGeometry(0.34, 16, 12), mat('#4d3f2c', 0.95), Math.cos(0.5) * 0.85, 0.2, Math.sin(0.5) * 0.85);
    sandbag.scale.set(1.3, 0.5, 0.8);
    stand.add(pole, sandbag);
    // The head points along +z so `lookAt` aims it.
    head.add(mesh(new T.CylinderGeometry(0.3, 0.3, 0.75, 20).rotateX(Math.PI / 2), body, 0, 0, -0.1));
    const emitterMat = new T.MeshStandardMaterial({ color: '#111', emissive: '#fff4de', emissiveIntensity: 1 });
    const emitter = mesh(new T.CircleGeometry(0.26, 24), emitterMat, 0, 0, 0.285);
    emitter.castShadow = false;
    head.add(emitter, bar([-0.38, -0.42, -0.1], [-0.38, 0.02, -0.1], 0.03, steel), bar([0.38, -0.42, -0.1], [0.38, 0.02, -0.1], 0.03, steel), bar([-0.38, -0.42, -0.1], [0.38, -0.42, -0.1], 0.03, steel));
    for (const [x, y, rz] of [[0, 0.42, 0], [0, -0.42, 0], [0.42, 0, Math.PI / 2], [-0.42, 0, Math.PI / 2]]) {  // barn doors
      const door = mesh(new T.BoxGeometry(0.62, 0.02, 0.36), body, x, y, 0.42);
      door.rotation.z = rz;
      door.rotation[rz ? 'y' : 'x'] = (rz ? -Math.sign(x) : Math.sign(y)) * 0.5;
      head.add(door);
    }
    const shell = mesh(new T.CylinderGeometry(1.42, 0.36, 1.25, 4, 1, true).rotateY(Math.PI / 4).rotateX(Math.PI / 2), mat('#131415', 0.8, 0, { side: T.DoubleSide }), 0, 0, 0.9);
    const faceMat = new T.MeshStandardMaterial({ color: '#e9e6df', emissive: '#fff4de', emissiveIntensity: 1, roughness: 1 });
    const face = mesh(new T.PlaneGeometry(2, 2), faceMat, 0, 0, 1.53);
    face.castShadow = false;
    softbox.add(shell, face);
    head.add(softbox);
    const handle = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 1, 12), new T.MeshBasicMaterial({ visible: false }));  // easy to grab
    handle.layers.set(SET_LAYER);
    g.add(stand, head, handle);
    return { group: g, stand, pole, head, softbox, emitterMat, faceMat, handle };
  }
  function buildCameraRig() {
    const g = new T.Group();
    const steel = mat('#1a1b1d', 0.45, 0.7), body = mat('#1b1c1e', 0.55, 0.2);
    const legs = new T.Group(), top = new T.Group();
    const column = mesh(new T.CylinderGeometry(0.06, 0.06, 1, 12), steel);
    top.add(mesh(new T.BoxGeometry(0.42, 0.14, 0.42), steel, 0, -0.3, 0.1));                      // fluid head
    top.add(bar([0.1, -0.3, 0.2], [0.55, -0.62, 1.05], 0.03, steel));                              // pan handle
    top.add(mesh(new T.BoxGeometry(0.44, 0.3, 0.24), body, 0, -0.08, 0.14));                       // camera body
    top.add(mesh(new T.BoxGeometry(0.16, 0.12, 0.2), body, 0, 0.12, 0.14));                        // viewfinder hump
    const lens = mesh(new T.CylinderGeometry(0.12, 0.12, 1, 20).rotateX(Math.PI / 2), mat('#101112', 0.4, 0.3), 0, -0.08, -0.1);
    const glass = mesh(new T.CircleGeometry(0.1, 20).rotateY(Math.PI), mat('#1b2a44', 0.1, 0.6), 0, -0.08, 0);
    const tally = mesh(new T.SphereGeometry(0.03, 10, 8), new T.MeshStandardMaterial({ color: '#300', emissive: '#ff2a1c', emissiveIntensity: 0 }), 0.17, 0.02, 0.01);
    top.add(lens, glass, tally);
    const handle = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, 1, 12), new T.MeshBasicMaterial({ visible: false }));
    handle.layers.set(SET_LAYER);
    g.add(legs, column, top, handle);
    return { group: g, legs, column, top, lens, glass, tally, handle, steel };
  }

  /* ---------- App ---------- */
  function mount(host, opts) {
    opts = opts || {};
    const scene = new T.Scene();
    scene.background = new T.Color('#0b0c0e');
    let subject = buildFallbackSubject();
    const sideTable = buildSideTable();
    scene.add(buildRoom(), sideTable, subject);
    const contact = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ map: contactTexture(), transparent: true, depthWrite: false, toneMapped: false }));
    function ground(parent, width, depth) {
      const shadow = contact.clone();
      shadow.scale.set(width, 1, depth);
      shadow.position.y = .018;
      parent.add(shadow);
      return shadow;
    }
    ground(scene, 3.8, 3.5);
    ground(sideTable, 2.3, 2.3);
    // Faintly trace the selected beam on the teaching view only. No extra lights or shadow maps.
    const guide = new T.LineSegments(new T.BufferGeometry().setFromPoints(Array.from({ length: 10 }, () => new T.Vector3())),
      new T.LineBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }));
    guide.layers.set(SET_LAYER);
    guide.frustumCulled = false;
    scene.add(guide);
    function updateGuide() {
      guide.visible = selected?.kind === 'light' && !!power(selected) && !lesson;
      if (!guide.visible) return;
      const light = selected, start = light.spot.position, target = light.spot.target.position;
      const axis = target.clone().sub(start);
      const r = Math.tan(beamAngle(light) * (1 - penumbra(light) * .5)) * axis.length();
      const u = new T.Vector3(1, 0, 0).applyQuaternion(light.area.quaternion);
      const v = new T.Vector3(0, 1, 0).applyQuaternion(light.area.quaternion);
      const end = [target, target.clone().addScaledVector(u, r), target.clone().addScaledVector(u, -r),
        target.clone().addScaledVector(v, r), target.clone().addScaledVector(v, -r)];
      const pos = guide.geometry.attributes.position;
      end.forEach((pt, i) => {
        pos.setXYZ(2 * i, start.x, start.y, start.z);
        pos.setXYZ(2 * i + 1, pt.x, pt.y, pt.z);
      });
      pos.needsUpdate = true;
      guide.material.color.set(lightColor(light));
      guide.material.opacity = .10 + .23 * Math.sqrt(power(light));
    }
    scene.add(new T.HemisphereLight('#aab4c8', '#303139', 0.065));          // dim house light, so the room is never black
    // Bounce: light that has hit the floor, paper and walls and come back. A real room always has some, which
    // is why the shadow side of a face is dark but not black. It rises and falls with the lights (see refresh).
    const bounce = new T.HemisphereLight('#d9d4c8', '#8f8c86', 0);
    scene.add(bounce);
    // The set view gets its own soft fill, as if your eyes had adjusted to the room. The monitor does not see it.
    const viewFill = new T.HemisphereLight('#d7dfe9', '#8c919d', 1.24);
    const viewKey = new T.DirectionalLight('#ffffff', 1.55);
    viewKey.position.set(6, 12, 16);
    viewFill.layers.set(SET_LAYER);
    viewKey.layers.set(SET_LAYER);
    scene.add(viewFill, viewKey);
    for (const [x, z] of [[-10.6, 1], [-10.6, 6]]) {
      const work = new T.PointLight('#ffca8a', 2, 0, 2);
      work.position.set(x, 6, z);
      scene.add(work, mesh(new T.SphereGeometry(0.14, 12, 8), new T.MeshStandardMaterial({ color: '#221', emissive: '#ffca8a', emissiveIntensity: 2 }), x, 6, z));
    }

    let renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    } catch {
      host.replaceChildren(el('main', { className: 'lv-app lv-unavailable' },
        el('h1', { text: 'Production Studio' }),
        el('p', { text: 'This browser could not start 3D graphics.' }),
        opts.embed ? el('p', { text: 'Use the photos earlier in this lesson to compare the setups.' }) :
          el('a', { href: 'index.html?view=basic', text: 'Practice with photos' })));
      return null;
    }
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.toneMapping = T.NeutralToneMapping;
    T.RectAreaLightUniformsLib.init();
    // A dim studio for polished metal and lens glass to reflect. It lights nothing else.
    const reflections = new T.PMREMGenerator(renderer).fromScene(new T.RoomEnvironment(), 0.04).texture;
    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    function finishModel(key, model) {
      model.traverse(object => {
        if (!object.isMesh) return;
        const material = object.material;
        for (const slot of ['map', 'normalMap', 'roughnessMap']) {
          if (material[slot] && material[slot].anisotropy !== maxAnisotropy) { material[slot].anisotropy = maxAnisotropy; material[slot].needsUpdate = true; }
        }
        const eyewear = material.userData.studioEyeglassFrame || material.userData.studioEyeglassHardware || material.userData.studioEyeglassLens;
        const reflectiveEquipment = key !== 'subject' && (material.metalness > 0.4 || /glass/i.test(material.name));
        if ((eyewear || reflectiveEquipment) && !material.envMap) {
          material.envMap = reflections;
          material.envMapIntensity = eyewear ? .18 : .45;
          material.needsUpdate = true;
        }
      });
    }

    // The set view circles a point just in front of the subject. Walls are one-sided, so from outside the
    // room you look straight in, like a model with a wall removed.
    const setCamera = new T.PerspectiveCamera(40, 16 / 10, 1, 140);
    setCamera.layers.enable(SET_LAYER);
    const VIEW_TARGET = new T.Vector3(-0.12, 3.05, 2.05);
    const VIEW_HOME = { turn: 0.32, lift: 0.39, distance: 20.5 };
    const view = { ...VIEW_HOME };
    function applyView() {
      view.turn = clamp(view.turn, -1.25, 1.25);
      view.lift = clamp(view.lift, 0.1, 1.5);
      view.distance = clamp(view.distance, 8, 30);
      const flat = Math.cos(view.lift) * view.distance;
      setCamera.position.set(VIEW_TARGET.x + Math.sin(view.turn) * flat, VIEW_TARGET.y + Math.sin(view.lift) * view.distance, VIEW_TARGET.z + Math.cos(view.turn) * flat);
      setCamera.lookAt(VIEW_TARGET);
      viewKey.position.copy(setCamera.position).add(new T.Vector3(2, 4, 0));   // the viewer's fill comes from where you stand
      dirty = true;
    }
    const monitorCamera = new T.PerspectiveCamera(38, 16 / 9, .28, 120);

    const ring = new T.Mesh(new T.RingGeometry(1.25, 1.36, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75 }));
    ring.layers.set(SET_LAYER);
    scene.add(ring);

    /* State */
    let lights = [];
    let serial = 0;
    const CAMERA_HOME = { x: 0, z: 7, height: 4.7, focal: 24, pan: 0, tilt: 0, auto: true, focus: 6.65 };
    const cam = { ...CAMERA_HOME, rig: buildCameraRig() };
    cam.rig.group.traverse(o => o.layers.set(SET_LAYER));
    ground(cam.rig.group, 3.4, 3.4);
    scene.add(cam.rig.group);
    const models = {};
    const failures = [];
    let activeSubject, requestedSubject = DEFAULT_SUBJECT;
    let subjectRequest = 0;
    const mediaBase = new URL((window.TEXTBOOK_CONFIG || {}).mediaBase || 'media/', new URL('../', document.baseURI));
    const modelBase = new URL('studio/', mediaBase);
    let microphoneKit;
    let microphoneRequest;
    let cameraMic = false;
    let soundOn = false;
    const placedMics = new Set();
    const MIC_HOME = { lav: 'collar', boom: 'close' };
    const placement = { ...MIC_HOME };
    let selected = null;
    let dirty = true, shadowsDirty = true;
    applyView();

    function addLight(x, z, height, level, soft, mount = 'floor') {
      if (lights.length >= maxLights) return null;
      const fixture = buildFixture();
      fixture.contact = ground(fixture.group, 3, 3);
      attachFixtureModel(fixture);
      const spot = new T.SpotLight('#fff6e8', 1, 0, 0.6, 0.4, 2);
      spot.castShadow = true;
      spot.shadow.mapSize.set(1024, 1024);
      spot.shadow.camera.near = .15;
      spot.shadow.camera.far = 36;
      // A softbox is a wide source, not a point. Part of its light is sent from the whole 2 ft face, which
      // is what lets it reach around the nose and cheek and puts a square catch-light in the eyes. That part
      // casts no shadow of its own; the spot carries the rest and the shadow.
      const area = new T.RectAreaLight('#fff6e8', 0, SOFTBOX_SIDE, SOFTBOX_SIDE);
      scene.add(fixture.group, spot, spot.target, area);
      const light = { id: ++serial, kind: 'light', on: true, x, z, height, level, soft, pan: 0, tilt: 0, mount, rail: 'long', fixture, spot, area, pinned: !!kit.pinned };
      if (mount === 'grid') snapToGrid(light, x, z);
      fixture.handle.userData.item = light;
      lights.push(light);
      updateLight(light);
      return light;
    }
    function removeLight(light) {
      const fixture = light.fixture;
      scene.remove(fixture.group, light.spot, light.spot.target, light.area);
      light.spot.dispose();
      if (fixture.asset) fixture.asset.dispose();
      else releaseVisuals(fixture.stand, fixture.head);
      releaseVisuals(fixture.handle);
      lights = lights.filter(other => other !== light);
      if (selected === light) selected = lights.find(can) || (can(cam) ? cam : null);
    }
    function attachFixtureModel(fixture) {
      if (!models.light || fixture.asset) return;
      fixture.asset = modelsAPI.lightFixture(models.light);
      fixture.group.remove(fixture.stand, fixture.head);
      releaseVisuals(fixture.stand, fixture.head);
      fixture.group.add(fixture.asset.rig);
    }
    /* Position around the subject, seen from above: 0° is straight in front, negative is camera left. */
    const bearing = item => T.MathUtils.radToDeg(Math.atan2(item.x, item.z - FACE.z));
    const reach = item => Math.hypot(item.x, item.z - FACE.z);
    const aroundText = v => Math.abs(v) < 3 ? 'Front' : Math.abs(v) > 177 ? 'Behind' : Math.round(Math.abs(v)) + '° ' + (v < 0 ? 'left' : 'right');
    function describe(light) {
      const a = Math.abs(bearing(light)), rise = light.height - FACE.y;
      const where = reach(light) < 2.5 && rise > 3 ? 'Overhead' :
        (a < 10 ? 'In front of the subject' : a > 170 ? 'Behind the subject' :
          Math.round(a / 5) * 5 + '° to studio ' + (light.x < 0 ? 'left' : 'right') + (a > 100 ? ', behind the subject' : '')) +
        (rise > 1 ? ', above eye level' : rise < -1 ? ', below eye level' : ', at eye level');
      return where;
    }
    function directionOf(light) {
      const near = (a, b) => Math.abs(a - b) < .2;
      return Object.keys(DIRECTIONS).find(key => {
        const [, x, z, height, , mount = 'floor'] = DIRECTIONS[key];
        return light.mount === mount && near(Math.abs(light.x), Math.abs(x)) && near(light.z, z) && near(light.height, height);
      });
    }
    /* Move one light to a named direction. It stays on the side of the subject it was already on. */
    function applyDirection(light, key) {
      const [, x, z, height, level, mount = 'floor'] = DIRECTIONS[key];
      if (light.lowered != null && light.level === light.lowered[0]) light.level = light.lowered[1];   // undo an earlier automatic dim
      light.lowered = null;
      if (light.level > level) { light.lowered = [level, light.level]; light.level = level; }
      light.pan = light.tilt = 0;
      light.mount = mount;
      light.height = height;
      place(light, light.x > .5 && x < -1 ? -x : x, z);
    }
    function updateLight(light) {
      const { fixture, spot } = light;
      fixture.group.position.set(light.x, 0, light.z);
      const target = aimPoint(light);
      fixture.contact.visible = light.mount !== 'grid';
      fixture.contact.scale.setScalar(light.height < 2.36 ? 1.25 : 3);
      if (fixture.asset) fixture.asset.update(light, target);
      else {
        fixture.pole.scale.y = Math.max(.2, light.height - .45);
        fixture.pole.position.y = (light.height - .45) / 2 + .02;
        fixture.head.position.set(0, light.height, 0);
        fixture.head.lookAt(target);
        fixture.softbox.visible = light.soft;
        fixture.stand.visible = light.mount !== 'grid';
        const glow = power(light);
        fixture.emitterMat.emissiveIntensity = light.soft ? 0 : glow * 3.8;
        fixture.faceMat.emissiveIntensity = light.soft ? glow * 1.55 : 0;
      }
      fixture.handle.scale.y = light.height + 1.2;
      fixture.handle.position.y = (light.height + 1.2) / 2;
      // The lamp itself. Inverse-square falloff and the angle of the surface are worked out per pixel.
      spot.position.copy(sourcePoint(light, target));
      spot.target.position.copy(target);
      const output = outputAtFull(light) * power(light);
      spot.intensity = output * (light.soft ? 1 - AREA_SHARE : 1);
      // Luminance of the face = intensity / area, so both parts together still obey the inverse-square law.
      light.area.visible = light.soft;
      light.area.intensity = output * AREA_SHARE / (SOFTBOX_SIDE * SOFTBOX_SIDE);
      light.area.position.copy(spot.position);
      light.area.lookAt(target);
      spot.angle = beamAngle(light);
      spot.penumbra = penumbra(light);
      // A bigger source, or a closer one, gives a softer shadow edge.
      // Radius is in shadow texels. Compensate for the softbox's wider projection.
      const size = light.soft ? SOFTBOX_SIDE : .22;
      spot.shadow.radius = clamp(size * 42 / (Math.max(1.5, distanceToFace(light)) * Math.tan(spot.angle)), 1, 15);
      spot.shadow.normalBias = light.soft ? .013 : .007;
      spot.shadow.bias = -.00015;
      spot.shadow.camera.fov = T.MathUtils.radToDeg(spot.angle) * 2;
    }
    function updateCamera() {
      const { rig } = cam;
      rig.group.position.set(cam.x, 0, cam.z);
      const subjectDistance = new T.Vector3(cam.x, cam.height, cam.z).distanceTo(FACE);
      const frameTarget = FACE.clone();
      // Leave room for the tallest hair and the lens's offset from the tripod in a close-up.
      const halfHeight = Math.max(0, subjectDistance - .55) * SENSOR_HALF_H / cam.focal;
      frameTarget.y -= Math.min(.48, .36 * halfHeight, Math.max(0, halfHeight - .60));
      if (rig.asset) {
        rig.asset.update(cam, frameTarget, monitorCamera);
        rig.handle.scale.y = cam.height + 1;
        rig.handle.position.y = (cam.height + 1) / 2;
        monitorCamera.fov = 2 * T.MathUtils.radToDeg(Math.atan(SENSOR_HALF_H / cam.focal));
        monitorCamera.updateProjectionMatrix();
        return;
      }
      const hub = Math.min(cam.height - .75, 3.9);
      releaseGeometry(rig.legs.children);
      rig.legs.clear();
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3 + Math.PI / 2;
        rig.legs.add(bar([0, hub, 0], [Math.cos(a) * 1.5, 0.03, Math.sin(a) * 1.5], 0.05, rig.steel));
        rig.legs.add(bar([Math.cos(a) * 0.55, hub * 0.62, Math.sin(a) * 0.55], [0, hub * 0.45, 0], 0.025, rig.steel));
      }
      const columnLength = Math.max(0.3, cam.height - 0.4 - hub + 0.5);
      rig.column.scale.y = columnLength;
      rig.column.position.y = hub - 0.5 + columnLength / 2;
      const lensLength = 0.3 + (cam.focal - 12) / 48 * 0.45;      // the lens grows as it zooms
      rig.lens.scale.z = lensLength;
      rig.lens.position.z = -0.02 - lensLength / 2;
      rig.glass.position.z = -0.025 - lensLength;
      rig.top.position.set(0, cam.height + 0.08, 0);
      const dx = frameTarget.x - cam.x, dy = frameTarget.y - cam.height, dz = frameTarget.z - cam.z;
      rig.top.rotation.order = 'YXZ';
      rig.top.rotation.set(Math.atan2(dy, Math.hypot(dx, dz)) + T.MathUtils.degToRad(cam.tilt),
        Math.atan2(-dx, -dz) - T.MathUtils.degToRad(cam.pan), 0, 'YXZ');
      rig.handle.scale.y = cam.height + 1;
      rig.handle.position.y = (cam.height + 1) / 2;
      monitorCamera.position.set(cam.x, cam.height, cam.z);
      monitorCamera.quaternion.copy(rig.top.quaternion);
      monitorCamera.fov = 2 * T.MathUtils.radToDeg(Math.atan(SENSOR_HALF_H / cam.focal));
      monitorCamera.updateProjectionMatrix();
    }
    cam.kind = 'camera';
    cam.rig.handle.userData.item = cam;

    /* ---------- Page ---------- */
    /* Departments this studio teaches. A lesson embed can narrow it (index.html?dept=camera). */
    const allow = new Set(String(opts.dept || 'light,camera,sound').split(',').map(s => s.trim()).filter(Boolean));
    const can = item => !!item && !item.fixed && allow.has(item.kind === 'light' ? 'light' : 'camera');
    const startSound = !!(opts.dept || opts.startSound) && allow.has('sound');
    /* A lesson (production-studio/index.html?lesson=slug) narrows the kit and adds goals that tick off. */
    const lesson = opts.lesson || null;
    const lightStudy = !!lesson?.monitorPhoto;
    const cameraTools = lesson?.camera?.controls;
    const cameraAllows = key => allow.has('camera') && (!cameraTools || cameraTools.includes(key));
    const canSlide = item => can(item) && !item.pinned && (item !== cam || lesson?.camera?.move !== false);
    const movable = item => canSlide(item) || (item === cam && cameraAllows('height'));
    const soundStudy = lesson && allow.size === 1 && allow.has('sound');
    const interview = lesson && allow.size === 3;
    const kit = lesson?.light || {};
    const maxLights = kit.max || MAX_LIGHTS;
    const allowSoft = kit.softbox !== false, allowDimmer = kit.dimmer !== false, allowRemove = kit.removable !== false;
    /* Guided lighting exercises keep their controls focused:
       kit.height === false  the stand height is set by the position, so there is no height slider or lifting;
       kit.snap              a dragged light settles on the nearest of the lesson's positions (kit.marks);
       kit.pinned            lights stay where the lesson puts them. */
    const allowHeight = kit.height !== false, snapMarks = kit.snap ? (kit.marks || []).filter(key => DIRECTIONS[key]) : null;
    const showSetups = !lesson || !!(kit.setups && kit.setups.length);

    /* Where a light is, in the words the lessons use. */
    function zoneOf(light) {
      const a = Math.abs(bearing(light)), rise = light.height - FACE.y, r = reach(light);
      if ((light.mount === 'grid' && r < 3.5) || (r < 2.6 && rise > 2)) return 'top';
      if (rise < -1.8 && a < 70) return 'under';
      if (a > 105) return 'back';
      if (a > 65) return 'side';
      if (a > 22) return 'angle';
      return 'front';
    }
    // Keep job names stable when isolating a lamp with its switch.
    const strength = light => luxAtFace({ ...light, on: true });
    let roleOf = new Map(), roleKey = '', lastKey = null;
    function computeRoles() {
      roleOf = new Map();
      if (lights.length === 1) {
        const zone = zoneOf(lights[0]);
        roleOf.set(lights[0], lights[0].role || (zone === 'angle' ? 'key' : zone));
      } else {
        // A light a lesson set up keeps its job (light.role). The key only changes hands when another light in
        // front is clearly stronger, so names don't flicker while a dimmer is moving.
        const free = lights.filter(light => !light.role);
        const behind = free.filter(light => zoneOf(light) === 'back');
        const front = free.filter(light => !behind.includes(light));
        let key = lights.find(light => light.role === 'key') || null;
        if (!key) {
          key = front.includes(lastKey) ? lastKey : null;
          for (const light of front) if (!key || strength(light) > strength(key) * 1.25) key = light;
        }
        lastKey = key;
        for (const light of lights) if (light.role) roleOf.set(light, light.role);
        for (const light of front) roleOf.set(light, light === key ? 'key' : 'fill');
        for (const light of behind) roleOf.set(light, 'back');
      }
      const key = lights.map(light => roleOf.get(light)).join(',');
      const changed = key !== roleKey;
      roleKey = key;
      return changed;
    }
    const roleFor = light => roleOf.get(light) || (computeRoles(), roleOf.get(light)) || 'key';
    function lightName(light) {
      const role = roleFor(light);
      const same = lights.filter(other => roleFor(other) === role);
      return ROLES[role][0] + (same.length > 1 ? ' ' + (same.indexOf(light) + 1) : '');
    }
    const lightLetter = light => {
      const same = lights.filter(other => roleFor(other) === roleFor(light));
      return ROLES[roleFor(light)][1] + (same.length > 1 ? same.indexOf(light) + 1 : '');
    };
    const lightColor = light => lights.length > 1 ? ROLES[roleFor(light)][2] : SOLO;
    const lightBadge = (light, cls) => el('span', { className: 'lv-badge' + (cls ? ' ' + cls : ''), style: '--c:' + lightColor(light) }, lightLetter(light));
    const deptOf = item => item ? (item.kind === 'light' ? 'light' : 'camera') : '';
    const ACCENT = { light: '#f2c065', camera: '#7ea2ff' };

    /* Stroke icons, 24 px grid. */
    const ICONS = {
      camera: ['M3.5 8.5a1.5 1.5 0 0 1 1.5-1.5h8.5a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z', 'M15 10.5l5-2.5v8l-5-2.5'],
      light: ['M5 6.5l8.5-2.8 2 6-8.5 2.8z', 'M15.5 9.7l3.5 1.6', 'M15.9 6.4l3.6-.7', 'M10.6 11.6V20', 'M7 20h7.2'],
      power: ['M12 3.5v7.5', 'M6.6 6.8a7.5 7.5 0 1 0 10.8 0'],
      plus: ['M12 5.5v13', 'M5.5 12h13'],
      flip: ['M7 7h11l-3-3', 'M17 17H6l3 3'],
      reset: ['M4.5 12a7.5 7.5 0 1 0 2.2-5.3', 'M4.5 4.5v4h4'],
      mic: ['M9 4.5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z', 'M5.5 10.5a6.5 6.5 0 0 0 13 0', 'M12 17v3.5'],
      center: ['M12 3.5v4', 'M12 16.5v4', 'M3.5 12h4', 'M16.5 12h4', 'M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z']
    };
    const icon = (name, cls) => svg('svg', { class: 'lv-icon' + (cls ? ' ' + cls : ''), viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
      ...ICONS[name].map(d => svg('path', { d })));

    const setCanvas = el('canvas', { className: 'lv-canvas', 'aria-label': 'Studio. Drag a stand to move it, or drag a lamp or the camera up or down to change its height. Drag empty space to look around. With the keyboard, arrow keys move the selected item, Page Up and Page Down change its height, and Delete removes a light.' });
    const monitorCanvas = el('canvas', { className: 'lv-canvas', role: 'img', 'aria-label': 'Camera monitor' });
    const shot = el('span', { className: 'lv-shot' });
    const announcer = el('p', { className: 'lv-sr', 'aria-live': 'polite' });
    const controls = el('section', { className: 'lv-controls', 'aria-label': 'Adjust the selected equipment' });
    const rail = el('div', { className: 'lv-rail', role: 'group', 'aria-label': 'Equipment. Choose what to adjust.' });
    const notice = el('p', { className: 'lv-notice', role: 'status', text: 'Loading 3D models…' });
    const subjectStatus = el('span', { className: 'lv-subject-status', role: 'status' });
    const subjectButtons = Object.entries(SUBJECTS).map(([key, name]) =>
      el('button', { type: 'button', 'data-subject': key, 'aria-pressed': 'false', onclick: () => chooseSubject(key) }, name));
    const soundToggle = el('button', { type: 'button', className: 'lv-switch lv-switch-sound', role: 'switch', 'aria-checked': 'false',
      hidden: !allow.has('sound') || !!lesson, 'data-key': 'sound',
      onclick: () => {
        soundOn = !soundOn;
        if (soundOn) {
          if (!placedMics.size) placedMics.add('lav');
          loadMicrophones();
          selected = null;
        } else {
          selected = can(cam) ? cam : lights.find(can) || null;
        }
        updateSound();
        refresh(true);
      }
    }, el('span', { className: 'lv-switch-track', 'aria-hidden': 'true' }), icon('mic'), 'Sound');
    const micPanel = el('section', { className: 'lv-sound', 'aria-label': 'Microphones and mixing board', hidden: true });
    const micList = el('div', { className: 'lv-sound-mics', role: 'group', 'aria-label': 'Place microphones' });
    const micButtons = {};
    const mixHost = el('div', { className: 'lv-mix-host' });
    let takeReady = false, clipSeen = false;
    const mixer = window.StudioMix.mount(mixHost, {
      mediaBase,
      onChange: recordLessonProgress,
      onStart: () => { takeReady = !!interview && lessonState().ready; },
      onClip: () => { clipSeen = true; checkGoals(); },
      onTake: take => {
        if (!lesson && take.full && take.heard.includes('lav')) opts.onPracticeTake?.();
        if (!lesson) return;
        checkGoals({ ...take, interview: takeReady && take.throughout.includes('lav') && lessonState().ready });
      }
    });
    window.addEventListener('pagehide', () => mixer.stop());
    const soundMessage = el('p', { className: 'lv-sound-message', role: 'status' });
    const positions = {};
    const placementGroups = [];
    const availableMics = lesson?.sound?.mics.map(id => id === 'camera-mic' ? 'camera' : id);
    const fixedMix = ['interview', 'compare'].includes(lesson?.sound?.start);
    for (const [key, mic] of Object.entries(modelsAPI.soundItems)) {
      if (availableMics && !availableMics.includes(key)) continue;
      const button = el('button', { type: 'button', className: 'lv-chip', 'data-key': 'mic-' + key, 'aria-pressed': 'false', onclick: () => {
        if (placedMics.has(key)) placedMics.delete(key);
        else placedMics.add(key);
        updateSound();
        refresh(false);
      } }, mic.name);
      micButtons[key] = button;
      micList.append(button);
    }
    function positionButtons(key, title, options) {
      const buttons = options.map(([value, name]) => el('button', { type: 'button', 'data-key': key + '-' + value,
        onclick: () => { placement[key] = value; updateSound(); refresh(false); }
      }, name));
      const row = el('div', { className: 'lv-group-row' }, el('span', { className: 'lv-label', text: title }),
        el('div', { className: 'lv-seg', role: 'group', 'aria-label': title + ' position' }, buttons));
      positions[key] = () => {
        row.hidden = !placedMics.has(key);
        buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(options[i][0] === placement[key])));
      };
      placementGroups.push(row);
    }
    if (!fixedMix) {
      positionButtons('lav', 'Lavalier', [['collar','Collar'], ['low','Low on shirt']]);
      positionButtons('boom', 'Boom', [['close','Close'], ['high','Higher']]);
    }
    function micPreset(key, title, ids) {
      return el('button', { type: 'button', className: 'lv-chip lv-chip-sm', 'data-key': key, onclick: () => {
        placedMics.clear();
        ids.forEach(id => placedMics.add(id));
        Object.assign(placement, MIC_HOME);
        mixer.restore({ channels: Object.fromEntries(ids.map((id, i) => [id, { mute: i > 0 }])) });
        updateSound();
        refresh(false);
      } }, title);
    }
    micPanel.append(
      el('div', { className: 'lv-group lv-sound-body' },
        lesson ? null : el('div', { className: 'lv-group-row' }, el('span', { className: 'lv-label', text: 'Mic setups' }),
          micPreset('interview','Interview', ['lav','boom']), micPreset('distance','Near and far', ['desk','phone','room']),
          micPreset('clear-mics','Clear mics', [])),
        fixedMix ? null : micList,
        fixedMix ? null : el('div', { className: 'lv-group-row' }, placementGroups), soundMessage, mixHost));
    function syncMix() {
      // The mic rides the camera body. Extending the zoom lens cannot move it.
      const distance = Math.hypot(reach(cam), cam.height - FACE.y);
      const range = distance < 5.5 ? 'close' : distance < 8.5 ? 'middle' : 'far';
      const channels = soundOn ? [...placedMics].map(id => {
        let { name, audio } = modelsAPI.soundItems[id];
        if (id === 'camera') { audio = 'p5-distance-shotgun-' + range; }
        if (id === 'lav' && placement.lav === 'low') audio = 'p5-distance-lav-middle';
        if (id === 'boom' && placement.boom === 'high') audio = 'p5-distance-shotgun-middle';
        return { id, name, audio };
      }) : [];
      mixer.sync(channels);
      soundMessage.textContent = !channels.length ? (lesson ? 'Choose a microphone.' : 'Choose a microphone or start with Interview.') :
        failures.includes('microphones') ? 'The 3D microphones could not load. You can still compare the recordings.' :
        placedMics.has('camera') ? 'The mic moves with the tripod. Zoom alone keeps the same sound.' : '';
      soundMessage.hidden = !soundMessage.textContent;
    }
    function updateSound() {
      micPanel.hidden = !soundOn || !!selected;
      soundToggle.setAttribute('aria-checked', String(soundOn));
      Object.values(positions).forEach(sync => sync());
      microphoneKit?.position?.({ ...placement, subject: activeSubject });
      for (const [key, button] of Object.entries(micButtons)) {
        button.setAttribute('aria-pressed', String(placedMics.has(key)));
        if (microphoneKit?.kit[key]) microphoneKit.kit[key].visible = soundOn && placedMics.has(key);
      }
      const tableNeeded = soundOn && !!microphoneKit && (placedMics.has('desk') || placedMics.has('phone'));
      if (sideTable.visible !== tableNeeded) { sideTable.visible = tableNeeded; dirty = true; }
      planTable.style.display = tableNeeded ? '' : 'none';
      const attached = Boolean(soundOn && microphoneKit && cam.rig.asset && placedMics.has('camera'));
      if (attached !== cameraMic) {
        cam.rig.asset?.attachMic(attached ? microphoneKit.camera() : null);
        cameraMic = attached;
      }
      syncMix();
    }
    function addNext() {
      const free = SPOTS.find(([x, z]) => !lights.some(light => Math.hypot(light.x - x, light.z - z) < 2)) || SPOTS[0];
      const light = addLight(...free);
      // Where lights are pinned, each spot is one job, so the name can't change when another light is switched off.
      if (light && kit.pinned) light.role = ['key', 'fill', 'back'][SPOTS.indexOf(free)];
      if (light) select(light);
    }
    function setup(count) {
      [...lights].forEach(removeLight);
      const made = SPOTS.slice(0, count).map(spot => addLight(...spot));
      select(made[0]);
    }
    const setups = el('div', { className: 'lv-seg lv-seg-sm', role: 'group', 'aria-label': 'Start from a lighting setup. This replaces the lights on the set.' },
      SETUPS.map(([name, count]) => el('button', { type: 'button', 'data-count': count, 'data-key': 'setup-' + count, 'aria-pressed': 'false', onclick: () => setup(count) }, name)));
    const tags = el('div', { className: 'lv-tags', role: 'group', 'aria-label': 'Equipment on the floor' });
    const camTag = el('button', { type: 'button', tabindex: '-1', 'aria-label': 'Select camera', onclick: () => select(cam) }, icon('camera'));
    camTag.title = 'Select camera';
    const lightTags = el('div');
    tags.append(camTag, lightTags);

    /* ---------- Bird's-eye floor plan: an inset map in the corner of the set ---------- */
    const planHit = () => svg('circle', { class: 'lv-plan-hit', r: 1.8 });
    const planLights = svg('g');
    const planView = svg('path', { class: 'lv-plan-view' });
    const planCameraIcon = svg('g', null,
      svg('rect', { class: 'lv-plan-dot', x: -.75, y: -.7, width: 1.5, height: 1.1, rx: .2 }),
      svg('rect', { class: 'lv-plan-dot', x: -.35, y: .4, width: .7, height: .6, rx: .1 }));
    const planCameraHit = planHit();
    const planCamera = svg('g', { class: 'lv-plan-item lv-plan-cam', role: 'button' }, planCameraHit, planCameraIcon);
    planCamera.item = cam;
    const planTable = svg('circle', { class: 'lv-plan-table', cx: SIDE_TABLE.x, cy: SIDE_TABLE.z, r: SIDE_TABLE.r });
    const plan = svg('svg', { class: 'lv-plan', viewBox: '-11.6 -6.4 23.2 19.8', role: 'group', 'aria-label': 'Bird\'s-eye floor plan. Drag a light or the camera, or focus one and use the arrow keys.' },
      svg('rect', { class: 'lv-plan-room', x: ROOM.x0, y: ROOM.z0, width: ROOM.x1 - ROOM.x0, height: ROOM.z1 - ROOM.z0, rx: .4 }),
      ...[-6, 0, 6].map(x => svg('line', { class: 'lv-plan-rail', x1: x, y1: ROOM.z0, x2: x, y2: ROOM.z1 })),
      ...[-2, 2, 6].map(z => svg('line', { class: 'lv-plan-rail', x1: ROOM.x0, y1: z, x2: ROOM.x1, y2: z })),
      svg('line', { class: 'lv-plan-paper', x1: -5, y1: -5.5, x2: 5, y2: -5.5 }),
      planTable,
      ...[4, 8].map(r => svg('circle', { class: 'lv-plan-ring', cx: 0, cy: FACE.z, r })),
      planView,
      svg('circle', { class: 'lv-plan-subject', cx: 0, cy: .1, r: .85 }),
      svg('path', { class: 'lv-plan-subject', d: 'M-.32 .85 L0 1.45 L.32 .85Z' }),
      planLights, planCamera);
    function planLight() {
      return svg('g', { class: 'lv-plan-item', role: 'button' },
        svg('line', { class: 'lv-plan-beam' }), planHit(), svg('circle', { class: 'lv-plan-dot', r: 1 }), svg('text', { class: 'lv-plan-number' }));
    }
    function setMovable(node, item) {
      const free = canSlide(item);
      node.classList.toggle('is-fixed', !free);
      if (free) node.setAttribute('tabindex', '0');
      else node.removeAttribute('tabindex');
      node.setAttribute('aria-disabled', String(!free));
    }
    function updatePlan() {
      while (planLights.children.length > lights.length) planLights.lastChild.remove();
      lights.forEach((light, i) => {
        const node = planLights.children[i] || planLights.appendChild(planLight());
        const [beam, hit, dot, number] = node.children;
        node.item = light;
        setMovable(node, light);
        node.setAttribute('aria-label', lightName(light) + '. ' + describe(light) + '.');
        node.setAttribute('aria-pressed', String(selected === light));
        node.classList.toggle('off', !power(light));
        const aim = light.spot.target.position;
        for (const [k, v] of [['x1', light.x], ['y1', light.z], ['x2', aim.x], ['y2', aim.z]]) beam.setAttribute(k, v);
        for (const shape of [hit, dot]) { shape.setAttribute('cx', light.x); shape.setAttribute('cy', light.z); }
        number.setAttribute('x', light.x);
        number.setAttribute('y', light.z + .42);
        number.textContent = lightLetter(light);
        node.style.setProperty('--c', lightColor(light));
      });
      // The camera, and a wedge for what its lens takes in.
      const lens = monitorCamera.getWorldDirection(new T.Vector3());
      const yaw = Math.atan2(lens.x, lens.z);
      const half = Math.atan(SENSOR_HALF_H * 16 / 9 / cam.focal);
      const edge = a => (cam.x + Math.sin(a) * 9).toFixed(2) + ' ' + (cam.z + Math.cos(a) * 9).toFixed(2);
      planView.setAttribute('d', 'M' + cam.x.toFixed(2) + ' ' + cam.z.toFixed(2) + ' L' + edge(yaw - half) + ' L' + edge(yaw + half) + 'Z');
      planCameraIcon.setAttribute('transform', 'translate(' + cam.x + ' ' + cam.z + ') rotate(' + (-T.MathUtils.radToDeg(yaw)) + ')');
      planCameraHit.setAttribute('cx', cam.x);
      planCameraHit.setAttribute('cy', cam.z);
      setMovable(planCamera, cam);
      planCamera.setAttribute('aria-label', 'Camera, ' + reach(cam).toFixed(1) + ' feet from the subject.');
      planCamera.setAttribute('aria-pressed', String(selected === cam));
    }
    const mark = item => item.kind === 'light' ? { x: item.x, z: item.z, height: item.height, rail: item.rail } : { x: item.x, z: item.z, height: item.height };
    let planDrag = null;
    const planPoint = event => new DOMPoint(event.clientX, event.clientY).matrixTransform(plan.getScreenCTM().inverse());
    plan.addEventListener('pointerdown', event => {
      const node = event.target.closest('.lv-plan-item');
      if (!node || !canSlide(node.item)) return;
      const item = node.item, point = planPoint(event);
      planDrag = { item, start: mark(item), dx: item.x - point.x, dz: item.z - point.y };
      plan.setPointerCapture(event.pointerId);
      plan.classList.add('dragging');
      if (selected !== item) select(item);
    });
    plan.addEventListener('pointermove', event => {
      if (!planDrag) return;
      const point = planPoint(event);
      place(planDrag.item, point.x + planDrag.dx, point.y + planDrag.dz);
      refresh(false);
    });
    const endPlanDrag = event => {
      const item = planDrag?.item;
      const cancel = event.type !== 'pointerup';
      if (item && cancel) Object.assign(item, planDrag.start);
      planDrag = null; plan.classList.remove('dragging');
      if (item) { if (!cancel) snapLight(item); refresh(true); }
    };
    plan.addEventListener('pointerup', endPlanDrag);
    plan.addEventListener('pointercancel', endPlanDrag);
    plan.addEventListener('focusin', event => {
      const node = event.target.closest('.lv-plan-item');
      if (node && can(node.item) && selected !== node.item) select(node.item);
    });
    plan.addEventListener('keydown', event => {
      const node = event.target.closest('.lv-plan-item');
      if (node && canSlide(node.item)) moveKey(event, node.item);
    });
    /* Keyboard: arrow keys slide the selected item half a foot, Page Up / Page Down raise and lower it,
       Delete removes a light. Pointer users do all of this by grabbing the gear in the set. */
    const HEIGHTS = { light: [1.25, 10], camera: [3.5, 5.75] };
    function canLift(item) { return item === cam ? cameraAllows('height') : allowHeight && !item.pinned && item.mount !== 'grid'; }
    /* Settle a dragged light on the nearest lesson position, on the side of the subject it was dropped. */
    function snapLight(light) {
      if (!snapMarks || light.kind !== 'light' || snapMarks.includes(directionOf(light))) return;
      const zone = zoneOf(light), a = Math.abs(bearing(light));
      const around = ['front', 'angle', 'side', 'back'].filter(key => snapMarks.includes(key));
      const turn = { front: 0, angle: 45, side: 90, back: 180 };
      const key = snapMarks.includes(zone) && !around.includes(zone) ? zone
        : around.reduce((best, k) => Math.abs(turn[k] - a) < Math.abs(turn[best] - a) ? k : best, around[0]);
      const right = light.x > .5;
      applyDirection(light, key);
      if (right && light.x < 0) place(light, -light.x, light.z);
    }
    function setHeight(item, h) {
      const [lo, hi] = HEIGHTS[deptOf(item)];
      item.height = clamp(h, lo, hi);
      if (item.kind === 'light') place(item, item.x, item.z);   // a very low light may stand closer
    }
    function moveKey(event, item) {
      if ((event.key === 'Delete' || event.key === 'Backspace') && item.kind === 'light' && allowRemove) {
        event.preventDefault();
        removeLight(item);
        refresh(true);
        return;
      }
      if ((event.key === 'PageUp' || event.key === 'PageDown') && canLift(item)) {
        event.preventDefault();
        setHeight(item, item.height + (event.key === 'PageUp' ? .25 : -.25));
        refresh(false);
        return;
      }
      const step = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[event.key];
      if (!step || !canSlide(item) || (snapMarks && item.kind === 'light')) return;   // snapped lights move with the position buttons
      event.preventDefault();
      place(item, item.x + step[0], item.z + step[1]);
      refresh(false);
    }

    /* ---------- Layout ---------- */
    const setHint = el('p', { className: 'lv-set-hint' }, lesson ?
      (snapMarks ? 'Drag the light or choose a position below.' :
        cameraTools && lesson.camera.move ? 'Drag the tripod or choose Near, Middle or Far.' :
        'Drag empty space to look around.') :
      'Drag a stand to move it, a head to lift it, or empty space to look around.');
    const liftTag = el('span', { className: 'lv-lift', hidden: true });
    let viewBeforeAbove = null;
    const aboveButton = el('button', { type: 'button', 'aria-pressed': 'false', onclick: () => {
      if (viewBeforeAbove) { Object.assign(view, viewBeforeAbove); viewBeforeAbove = null; }
      else { viewBeforeAbove = { ...view }; Object.assign(view, { turn: 0, lift: 1.5, distance: 30 }); }
      aboveButton.setAttribute('aria-pressed', String(!!viewBeforeAbove));
      applyView();
    } }, 'From above');
    const planInset = el('figure', { className: 'lv-plan-inset', hidden: true }, plan);
    const planButton = el('button', { type: 'button', 'data-key': 'plan', 'aria-pressed': 'false', 'aria-label': 'Show the bird\'s-eye floor plan', onclick: () => {
      planInset.hidden = !planInset.hidden;
      planButton.setAttribute('aria-pressed', String(!planInset.hidden));
    } }, 'Plan');
    const viewBar = el('div', { className: 'lv-view', role: 'group', 'aria-label': 'Set view' },
      planButton,
      el('button', { type: 'button', 'aria-label': 'Move the view closer', onclick: () => { view.distance /= 1.18; applyView(); } }, '+'),
      el('button', { type: 'button', 'aria-label': 'Move the view back', onclick: () => { view.distance *= 1.18; applyView(); } }, '−'),
      aboveButton,
      el('button', { type: 'button', onclick: () => { viewBeforeAbove = null; aboveButton.setAttribute('aria-pressed', 'false'); Object.assign(view, VIEW_HOME); applyView(); } }, 'Reset view'));
    /* Presets move and zoom together. Isolated camera exercises use the individual controls. */
    const shotOf = key => SHOTS.find(s => s[0] === key);
    function setShot(key) {
      const [, , dist, focal] = shotOf(key);
      Object.assign(cam, { x: 0, z: FACE.z + dist, height: CAMERA_HOME.height, focal, pan: 0, tilt: 0 });
      refresh(true);
    }
    const shotButtons = SHOTS.map(([key, label, distance, focal]) => el('button', { type: 'button', 'data-shot': key,
      title: 'Set tripod to ' + distance + ' ft and lens to ' + focal + ' mm', 'aria-pressed': 'false', onclick: () => setShot(key) }, label));
    const shotBar = el('div', { className: 'lv-seg lv-seg-sm lv-shots', role: 'group', 'aria-label': 'Shot size' }, shotButtons);
    function syncShots() {
      for (const button of shotButtons) {
        const [, , dist, focal] = shotOf(button.dataset.shot);
        button.setAttribute('aria-pressed', String(Math.abs(cam.x) < .05 && Math.abs(cam.z - FACE.z - dist) < .05 && Math.abs(cam.height - CAMERA_HOME.height) < .025 && cam.focal === focal && !cam.pan && !cam.tilt));
      }
    }
    /* Lesson goals: one step at a time, ticked off as the student works. */
    const goals = lesson?.roomGoals || lesson?.goals || [];
    const TRIPOD = [[5, 'Near'], [7.5, 'Middle'], [11, 'Far']];
    const atMark = distance => Math.abs(cam.x) < .1 && Math.abs(cam.z - FACE.z - distance) < .1;
    let goalIndex = 0, lastWhy = '';
    const goalBar = el('section', { className: 'lv-goals', 'aria-label': 'Steps', 'aria-live': 'polite', 'aria-atomic': 'true', hidden: !goals.length });
    function renderGoals(retry = false) {
      if (!goals.length) return;
      const done = goalIndex >= goals.length;
      goalBar.replaceChildren(
        el('div', { className: 'lv-goal-now' },
          el('span', { className: 'lv-goal-step', text: done ? 'Done' : 'Step ' + (goalIndex + 1) + ' of ' + goals.length }),
          el('b', { className: 'lv-goal-text', text: done ? 'All steps complete.' : goals[goalIndex].text }),
          el('span', { className: 'lv-spacer' }),
          el('span', { className: 'lv-goal-dots', 'aria-hidden': 'true' }, goals.map((g, i) => el('i', { className: i < goalIndex ? 'is-done' : i === goalIndex ? 'is-now' : '' }))),
          done ? el('a', { href: 'index.html', target: window.top===window?'_self':'_top', text: 'Explore the full studio' }) : null,
          el('button', { type: 'button', className: 'lv-quiet', onclick: () => { goalIndex = 0; lastWhy = ''; reset(); renderGoals(); } }, 'Start over')),
        ...(lastWhy ? [el('p', { className: 'lv-goal-why' }, retry ? null : el('span', { 'aria-hidden': 'true', text: '✓ ' }), lastWhy)] : []));
    }
    function checkGoals(take) {
      const goal = goals[goalIndex];
      if (!goal || planDrag || drag?.item) return;
      // The active lamp must actually be emitting light before an adjustment earns credit.
      if (lightStudy && (!lights.length || (!kit.pinned && !power(lights[0])))) return;
      if (lightStudy && kit.pinned && maxLights === 3 && goalIndex < 3 &&
          lights.some(l => !power(l))) return;
      if (lightStudy && kit.pinned && maxLights < 3 && lights.some(l => !power(l))) return;
      if (!goal.test(lessonState(take))) {
        if (take && interview && goalIndex === goals.length - 1) {
          lastWhy = !take.full ? 'Let the take run for all 10 seconds.' : take.clipped ?
            'Lower Master and try another take.' : 'Keep all three lights on, the face sharp and the collar mic open for the entire take.';
          renderGoals(true);
        }
        return;
      }
      lastWhy = goal.why || '';
      goalIndex++;
      renderGoals();
    }
    // Read the monitor projection, not a guessed percentage based on the slider.
    // Heard channels belong to this take only. Changing a mic cannot reuse old audio.
    function lessonState(take) {
      const byRole = {}, marks = [];
      for (const light of lights) {
        const role = roleFor(light);
        if (!byRole[role]) byRole[role] = { level: light.on ? light.level : 0, soft: light.soft, on: light.on };
        if (power(light)) marks.push(role, zoneOf(light));
      }
      const point = FACE.clone().project(monitorCamera);
      const camera = {
        shot: shotName(), focal: cam.focal, pan: cam.pan, tilt: cam.tilt, grid: gridOn,
        faceX: 50 + 50 * point.x, eyesY: 50 - 50 * point.y, manual: !cam.auto, sharp: blurMM() <= .02,
        height: Math.abs(cam.height - FACE.y) < .15 ? 'eye' : cam.height < FACE.y ? 'low' : 'high',
        mark: TRIPOD.find(([distance]) => atMark(distance))?.[1].toLowerCase()
      };
      const mix = mixer.snapshot();
      const mics = Object.fromEntries([...placedMics].map(id => [id, { ...mix.channels[id], variant: placement[id] }]));
      const solo = Object.values(mics).some(m => m.solo);
      const open = Object.keys(mics).filter(id => soundOn && !mics[id].mute && (!solo || mics[id].solo) && mics[id].fader * mix.master > .05);
      const heard = new Set();
      for (const id of take?.heard || []) {
        heard.add(id);
        if (placement[id]) heard.add(id + '-' + placement[id]);
      }
      const boomInFrame = boomVisible();
      const lit = ['key','fill','back'].every(role => lights.some(l => roleFor(l) === role && luxAtFace(l) > .04));
      const framed = camera.sharp && camera.shot === 'Medium close-up' && camera.height === 'eye' &&
        camera.faceX > 10 && camera.faceX < 90 && camera.eyesY > 5 && camera.eyesY < 90;
      const ready = lit && framed && open.includes('lav') && placement.lav === 'collar' && !boomInFrame;
      return { lights: byRole, marks, lit, framed, ready, cam: camera, takes: take ? 1 : 0,
        sound: { mics, open, heard, boomInFrame, clipped: clipSeen, lastTake: take } };
    }
    function recordLessonProgress() {
      if (interview && mixer.rolling() && takeReady && !lessonState().ready) takeReady = false;
      checkGoals();
    }

    /* Save plain settings only. Re-create the lights so that the two setups never share a rig. */
    let saved = null, gridOn = false;
    const grid = el('div', { className: 'lv-thirds', 'aria-hidden': 'true', hidden: true });
    const gridButton = el('button', { type: 'button', className: 'lv-chip lv-chip-sm', 'data-key': 'grid',
      'aria-pressed': 'false', onclick: () => setGrid(!gridOn) }, 'Thirds grid');
    function setGrid(value) {
      gridOn = value;
      grid.hidden = !value;
      gridButton.setAttribute('aria-pressed', String(value));
      if (value) checkGoals();
    }
    const feedback = el('p', { className: 'lv-feedback', role: 'status' });
    const comparison = el('span', { className: 'lv-note', role: 'status' });
    const save = el('button', { type: 'button', className: 'lv-chip lv-chip-sm', 'data-key': 'save',
      onclick: () => {
        saved = capture();
        swap.disabled = false;
        comparison.textContent = 'Saved for this visit. Change one thing, then swap.';
      } }, 'Save setup');
    const swap = el('button', { type: 'button', className: 'lv-chip lv-chip-sm', 'data-key': 'swap', disabled: true,
      onclick: () => {
        if (!saved) return;
        const destination = saved;
        saved = capture();
        restoreSetup(destination);
        comparison.textContent = 'Swapped. Press again to go back.';
      } }, icon('flip'), 'Swap setups');
    function capture() {
      const camera = Object.fromEntries(Object.keys(CAMERA_HOME).map(k => [k, cam[k]]));
      const lamps = lights.map(({x,z,height,level,soft,on,pan,tilt,mount,rail,lowered}) =>
        ({x,z,height,level,soft,on,pan,tilt,mount,rail,lowered:lowered?.slice()}));
      return { camera, lamps, pick: selected === cam ? 'cam' : lights.indexOf(selected),
        soundOn, mics: [...placedMics], placement: {...placement}, mix: mixer.snapshot(),
        subject: requestedSubject, gridOn };
    }
    function restoreSetup(data) {
      mixer.stop();
      [...lights].forEach(removeLight);
      Object.assign(cam, data.camera);
      for (const lamp of data.lamps) {
        const {x,z,height,level,soft,mount} = lamp;
        Object.assign(addLight(x,z,height,level,soft,mount), lamp);
      }
      setGrid(data.gridOn);
      soundOn = data.soundOn;
      if (soundOn) loadMicrophones();
      placedMics.clear();
      data.mics.forEach(id => placedMics.add(id));
      Object.assign(placement, data.placement);
      selected = data.pick === 'cam' ? cam : lights[data.pick] || null;
      updateSound();
      mixer.restore(data.mix);
      if (requestedSubject !== data.subject) chooseSubject(data.subject);
      refresh(true);
    }
    const app = el('main', { className: 'lv-app' + (opts.embed ? ' lv-embed' : '') + (lesson ? ' lv-lesson' : '') },
      lesson && opts.embed ? null : el('header', { className: 'lv-bar' },
        el('div', { className: 'lv-title' }, el('h1', { text: 'Production Studio' }),
          opts.embed ? null : el('a', { href: '../index.html', text: 'Textbook' })),
        el('span', { className: 'lv-spacer' }),
        lesson ? null : el('div', { className: 'lv-cast' }, el('span', { className: 'lv-label', text: 'Subject' }),
          el('div', { className: 'lv-seg lv-seg-sm', role: 'group', 'aria-label': 'Subject' }, subjectButtons), subjectStatus),
        soundToggle,
        lesson ? null : [save, swap],
        goals.length ? null : el('button', { type: 'button', className: 'lv-quiet', 'data-key': 'reset', onclick: reset }, icon('reset'), 'Reset'),
        lesson ? null : comparison),
      goals.length ? goalBar : null,
      el('div', { className: 'lv-work' },
        el('div', { className: 'lv-pane' },
          el('div', { className: 'lv-pane-head' }, el('span', { className: 'lv-pane-tag', text: 'Studio floor' }), viewBar),
          el('div', { className: 'lv-set' }, setCanvas, tags, liftTag, planInset), setHint),
        el('div', { className: 'lv-pane' },
          el('div', { className: 'lv-pane-head' }, el('span', { className: 'lv-pane-tag lv-monitor-tag', text: 'Camera monitor' }),
            shot, cameraAllows('grid') ? gridButton : null),
          el('div', { className: 'lv-monitor' }, monitorCanvas, grid),
          el('div', { className: 'lv-monitor-foot' }, cameraAllows('shots') ? shotBar : null, feedback))),
      el('div', { className: 'lv-dock' }, rail, controls, micPanel),
      notice, announcer);
    host.replaceChildren(app);
    renderGoals();
    updateSound();
    const setContext = setCanvas.getContext('2d'), monitorContext = monitorCanvas.getContext('2d');

    /* ---------- Equipment rail: camera group and lights group ---------- */
    /* One row per piece of equipment: its marker, its name and where it is. The light's switch sits at the end. */
    const cardSubs = new Map();
    function cardText(item) {
      if (item === cam) return shotName() + ' · ' + cam.focal + ' mm';
      if (!item.on) return 'Switched off';
      const where = describe(item).split(',')[0].replace('to studio ', '').replace(' of the subject', '').replace('Behind the subject', 'Behind');
      return where + (allowDimmer ? ' · ' + item.level + '%' : '');
    }
    function railCard(item) {
      const isCam = item === cam;
      const sub = el('small', { className: 'lv-card-sub' });
      cardSubs.set(item, sub);
      const card = el('div', { className: 'lv-card' + (selected === item ? ' is-selected' : '') + (!isCam && !item.on ? ' is-off' : '') + (item.fixed ? ' is-fixed' : ''),
        style: isCam ? null : '--c:' + lightColor(item) },
        el('button', { type: 'button', className: 'lv-card-pick', 'data-key': 'pick-' + (isCam ? 'camera' : item.id),
          'aria-pressed': String(selected === item), disabled: !can(item), onclick: () => select(item),
          onkeydown: event => {
            if (!movable(item) || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','PageUp','PageDown'].includes(event.key)) return;
            if (item !== selected) select(item);
            moveKey(event, item);
          } },
          isCam ? el('span', { className: 'lv-badge lv-badge-cam' }, icon('camera')) : lightBadge(item),
          el('span', { className: 'lv-card-text' }, el('b', { text: isCam ? 'Camera' : lightName(item) + (item.fixed ? ' (set)' : '') }), sub)));
      if (!isCam && !item.fixed) card.append(el('button', { type: 'button', className: 'lv-card-power', role: 'switch', 'data-key': 'power-' + item.id,
        'aria-checked': String(item.on), 'aria-label': lightName(item) + ' power', title: item.on ? 'Switch off' : 'Switch on',
        onclick: () => { item.on = !item.on; refresh(true); } }, icon('power')));
      return card;
    }
    function syncCards() {
      for (const [item, sub] of cardSubs) {
        sub.textContent = cardText(item);
        if (item.kind !== 'light') continue;
        const card = sub.closest('.lv-card'), toggle = card?.querySelector('.lv-card-power');
        card?.classList.toggle('is-off', !power(item));
        if (toggle) {
          toggle.setAttribute('aria-checked', String(item.on));
          toggle.title = item.on ? 'Switch off' : 'Switch on';
        }
      }
    }
    function renderRail() {
      cardSubs.clear();
      const rows = [];
      if (allow.has('camera') && !cameraTools) rows.push(railCard(cam));
      if (allow.has('light')) {
        rows.push(...lights.map(railCard));
        if (lights.length < maxLights) rows.push(el('button', { type: 'button', className: 'lv-card-add', 'data-key': 'add', onclick: addNext },
          icon('plus'), kit.pinned ? ['Add key light', 'Add fill light', 'Add back light'][lights.length] : 'Add a light'));
      }
      if (soundOn && !soundStudy) rows.push(el('button', { type: 'button', className: 'lv-chip lv-sound-open',
        'data-key': 'open-mix', 'aria-pressed': String(!selected), onclick: () => select(null) }, icon('mic'), 'Microphones and mixer'));
      const foot = allow.has('light') && showSetups ? el('div', { className: 'lv-rail-foot' }, setups) : null;
      rail.hidden = !rows.length;
      rail.replaceChildren(el('div', { className: 'lv-rail-cards' }, rows), ...(foot ? [foot] : []));
    }

    /* ---------- Controls for the selected equipment ---------- */
    let syncers = [];
    function slider(key, label, min, max, step, get, format, onInput) {
      const out = el('output', { text: format(get()) });
      const input = el('input', { type: 'range', min, max, step, value: get(), 'aria-label': label, 'data-key': key });
      const paint = () => {
        input.style.setProperty('--p', clamp((+input.value - min) / (max - min), 0, 1) * 100 + '%');
        input.setAttribute('aria-valuetext', out.textContent);
      };
      input.addEventListener('input', () => {
        out.textContent = format(+input.value);
        paint();
        onInput(+input.value);
        // Keep pointer capture while a dimmer or aim change causes two lights to trade roles.
        refresh(false, true);
      });
      input.addEventListener('change', () => refresh(false));
      syncers.push(() => {
        if (document.activeElement !== input) { input.value = get(); out.textContent = format(+input.value); }
        paint();
      });
      paint();
      return el('label', { className: 'lv-field' }, el('span', { className: 'lv-field-top' }, el('span', { text: label }), out), input);
    }
    function seg(key, label, options, isOn, onPick) {
      const buttons = options.map(([value, text]) => el('button', { type: 'button', 'data-key': key + '-' + value, 'aria-pressed': 'false',
        onclick: () => { onPick(value); refresh(true); } }, text));
      syncers.push(() => buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(isOn(options[i][0])))));
      return el('div', { className: 'lv-seg', role: 'group', 'aria-label': label }, buttons);
    }
    const group = (title, ...kids) => el('section', { className: 'lv-group', 'aria-label': title }, el('h3', { text: title }), ...kids);
    const groupRow = (...kids) => el('div', { className: 'lv-group-row' }, ...kids);
    function inspectorHead(badge, title, sub, ...actions) {
      return el('div', { className: 'lv-insp-head' }, badge,
        el('div', { className: 'lv-insp-title' }, el('h2', { text: title }), sub), el('span', { className: 'lv-spacer' }), ...actions);
    }
    function renderLightControls(light) {
      const sub = el('p', { className: 'lv-insp-sub' });
      const job = ROLE_JOBS[roleFor(light)];
      syncers.push(() => {
        const distance = distanceToFace(light).toFixed(1);
        const relative = Math.round(luxAtFace(light) * 36 / KEY_CANDELA * 100);
        sub.textContent = !power(light) ? (light.on ? 'Dimmer is at zero.' : 'Switched off. Use the power button to turn it on.') :
          (job || describe(light)) + (lightStudy ? '' : ' · ' + distance + ' ft from face');
        sub.title = relative + '% estimated direct light before shadows. A bare lamp at full power, 6 ft away, reads 100%.';
      });
      const resetAim = el('button', { type: 'button', className: 'lv-chip lv-chip-sm', 'data-key': 'reset-aim',
        onclick: () => { light.pan = light.tilt = 0; refresh(false); } }, icon('center'), 'Aim at face');
      syncers.push(() => { resetAim.disabled = !light.pan && !light.tilt; });
      const degrees = v => (v > 0 ? '+' : '') + v + '°';
      const aimGroup = lesson ? null : group('Aim',
        slider('light-pan', 'Pan', -60, 60, 1, () => light.pan, degrees, v => { light.pan = v; }),
        slider('light-tilt', 'Tilt', -60, 60, 1, () => light.tilt, degrees, v => { light.tilt = v; }),
        groupRow(resetAim));
      const flip = el('button', { type: 'button', className: 'lv-chip lv-chip-sm', 'data-key': 'flip', onclick: () => { place(light, -light.x, light.z); refresh(true); } },
        icon('flip'), 'Other side');
      syncers.push(() => { flip.disabled = Math.abs(light.x) < .3; });
      // Jump to a classic position: a compact menu. It reads "Custom" once the light has been dragged elsewhere.
      const directionMenu = el('select', { className: 'lv-select', 'data-key': 'direction', 'aria-label': 'Jump to a position',
        onchange: () => { applyDirection(light, directionMenu.value); refresh(true); } },
        el('option', { value: '', disabled: true, text: 'Custom' }),
        Object.entries(DIRECTIONS).map(([key, [label]]) => el('option', { value: key, text: label })));
      syncers.push(() => { if (document.activeElement !== directionMenu) directionMenu.value = directionOf(light) || ''; });
      // Snap lessons show their few positions as buttons: one press, one place, one picture.
      const directionPicker = snapMarks ? seg('place', 'Light position', snapMarks.map(key => [key, key === 'angle' ? '45°' : DIRECTIONS[key][0]]),
        key => directionOf(light) === key, key => applyDirection(light, key)) : directionMenu;
      const dims = allowDimmer && (!kit.dimmerRoles || kit.dimmerRoles.includes(roleFor(light)));
      const lightGroup = allowSoft || dims ? group('Output',
        dims ? slider('dimmer', 'Dimmer', 0, 100, 5, () => light.level, v => v + '%', v => { light.level = v; light.lowered = null; if (v > 0) light.on = true; }) : null,
        allowSoft ? seg('soft', 'Light quality', [[false, 'Bare · hard'], [true, 'Softbox · soft']], v => light.soft === v, v => { light.soft = v; if (!light.pinned) place(light, light.x, light.z); }) : null) : null;
      controls.append(
        inspectorHead(lightBadge(light, 'lv-badge-lg'), lightName(light), sub,
          allowRemove ? el('button', { type: 'button', className: 'lv-quiet', 'data-key': 'remove', onclick: () => { removeLight(light); refresh(true); } }, 'Remove') : null),
        el('div', { className: 'lv-groups' },
          light.pinned ? null : group('Position',
            groupRow(directionPicker, flip),
            !allowHeight ? null : light.mount === 'grid' ? el('p', { className: 'lv-hint', text: 'Hung from the grid. Pick another position to put it back on a stand.' }) :
              slider('height', 'Height', ...HEIGHTS.light, .05, () => light.height, v => v.toFixed(1) + ' ft', v => setHeight(light, v))),
          lightGroup, aimGroup));
    }
    function renderCameraControls() {
      const sub = el('p', { className: 'lv-insp-sub' });
      syncers.push(() => { sub.textContent = 'Lumix G97 · lens ' + monitorCamera.position.distanceTo(FACE).toFixed(1) +
        ' ft from face · ' + monitorCamera.position.y.toFixed(1) + ' ft high'; });
      const faceFocus = el('button', { type: 'button', className: 'lv-chip', 'data-key': 'focus-face',
        onclick: () => { cam.auto = true; refresh(false); } }, 'Focus on face');
      const focusStatus = el('span', { className: 'lv-hint' });
      syncers.push(() => {
        faceFocus.setAttribute('aria-pressed', String(cam.auto));
        focusStatus.textContent = cam.auto ? 'Auto · follows the face' : 'Manual · holds this distance';
      });
      const center = el('button', { type: 'button', className: 'lv-chip lv-chip-sm', 'data-key': 'center', onclick: () => { cam.pan = cam.tilt = 0; refresh(true); } },
        icon('center'), 'Center');
      syncers.push(() => { center.disabled = !cam.pan && !cam.tilt; });
      const heightOnly = cameraTools?.length === 1 && cameraAllows('height');
      const lens = cameraAllows('zoom') ? group('Lens and tripod',
        slider('zoom', 'Zoom', 12, 60, 1, () => cam.focal, v => v + ' mm', v => { cam.focal = v; }),
        !cameraTools ? seg('focal', 'Zoom presets', [[12, 'Wide'], [25, 'Normal'], [60, 'Tele']], v => cam.focal === v, v => { cam.focal = v; }) : null,
        groupRow(el('span', {className: 'lv-label', text: 'Tripod'}),
          seg('tripod', 'Move tripod without zooming', TRIPOD, atMark, v => place(cam, 0, FACE.z + v))),
        cameraTools ? el('p', { className: 'lv-hint', text: 'Zoom changes the lens. Near, Middle and Far move the camera.' }) : null) : null;
      const focus = cameraAllows('focus') ? group('Focus',
        slider('focus', 'Focus distance', 1, 18, .05, () => cam.focus, v => v.toFixed(2) + ' ft',
          v => { cam.auto = false; cam.focus = v; }),
        groupRow(faceFocus), focusStatus) : null;
      const aim = cameraAllows('pan') || cameraAllows('height') ? group(heightOnly ? 'Tripod height' : cameraTools ? 'Aim' : 'Height and aim',
        cameraAllows('height') ? slider('cam-height', 'Height', ...HEIGHTS.camera, .05, () => cam.height, v => v.toFixed(1) + ' ft', v => setHeight(cam, v)) : null,
        heightOnly ? seg('angle', 'Camera height', [[3.5, 'Low'], [4.7, 'Eye level'], [5.75, 'High']],
          v => Math.abs(cam.height - v) < .025, v => setHeight(cam, v)) : null,
        cameraAllows('pan') ? slider('pan', 'Pan', -25, 25, 1, () => cam.pan, v => !v ? '0°' : Math.abs(v) + '° ' + (v < 0 ? 'left' : 'right'), v => { cam.pan = v; }) : null,
        cameraAllows('tilt') ? slider('tilt', 'Tilt', -15, 15, 1, () => cam.tilt, v => !v ? '0°' : Math.abs(v) + '° ' + (v < 0 ? 'down' : 'up'), v => { cam.tilt = v; }) : null) : null;
      controls.append(
        inspectorHead(el('span', { className: 'lv-badge lv-badge-lg lv-badge-cam' }, icon('camera')), 'Camera', sub,
          cameraAllows('pan') ? center : null,
          cameraTools ? null : el('button', { type: 'button', className: 'lv-quiet', 'data-key': 'cam-reset', onclick: () => { Object.assign(cam, CAMERA_HOME); refresh(true); } }, 'Reset camera')),
        el('div', { className: 'lv-groups' }, lens, focus, aim));
    }
    function renderControls() {
      const active = document.activeElement;
      const focusKey = active && (controls.contains(active) || rail.contains(active)) ? active.dataset.key : null;
      syncers = [];
      renderRail();
      controls.replaceChildren();
      controls.dataset.dept = deptOf(selected);
      controls.hidden = !selected;
      micPanel.hidden = !soundOn || !!selected;
      if (selected?.kind === 'light') renderLightControls(selected);
      else if (selected) renderCameraControls();
      syncers.push(syncCards);
      if (focusKey) app.querySelector('[data-key="' + focusKey + '"]')?.focus({ preventScroll: true });
    }
    // Thin-lens approximation. Sample an f/3.5 aperture without blurring the entire frame.
    // A point on the focus plane stays on the same pixel in every off-axis view.
    const focusDepth = () => -FACE.clone().applyMatrix4(monitorCamera.matrixWorldInverse).z;
    function blurMM() {
      const depth = Math.max(.1, focusDepth());
      return Math.abs(cam.focal * cam.focal * (depth - cam.focus) / (3.5 * depth * (cam.focus * 304.8 - cam.focal)));
    }
    const lensCamera = new T.PerspectiveCamera();
    function apertureView(dx, dy) {
      lensCamera.copy(monitorCamera, false);
      lensCamera.translateX(dx);
      lensCamera.translateY(dy);
      const projection = lensCamera.projectionMatrix;
      projection.elements[8] -= projection.elements[0] * dx / cam.focus;
      projection.elements[9] -= projection.elements[5] * dy / cam.focus;
      lensCamera.projectionMatrixInverse.copy(projection).invert();
      lensCamera.updateMatrixWorld();
      return lensCamera;
    }
    function boomVisible() {
      if (!soundOn || !placedMics.has('boom') || !microphoneKit?.shotgun) return false;
      const mic = microphoneKit.shotgun;
      mic.updateWorldMatrix(true, true);
      const projection = new T.Matrix4().multiplyMatrices(monitorCamera.projectionMatrix, monitorCamera.matrixWorldInverse);
      const frustum = new T.Frustum().setFromProjectionMatrix(projection);
      if (!frustum.intersectsBox(new T.Box3().setFromObject(mic, true))) return false;
      // A tilted mic's bounding box can extend into the image while the barrel itself clears it.
      const vertex = new T.Vector3();
      let inside = false;
      mic.traverse(mesh => {
        if (!mesh.isMesh || inside) return;
        const attr = mesh.geometry.attributes.position;
        for (let i = 0; i < attr.count; i++) {
          vertex.fromBufferAttribute(attr, i).applyMatrix4(mesh.matrixWorld);
          if (frustum.containsPoint(vertex)) { inside = true; break; }
        }
      });
      return inside;
    }
    function checkFrame() {
      const issues = [];
      if (shotName() === 'Face out of frame') issues.push('Face out of frame. Choose Center to bring it back.');
      else if (!cam.auto && blurMM() > .02 && !(interview && goalIndex === 0)) issues.push(cameraTools ? 'Face looks soft. Adjust focus distance.' : 'Face looks soft. Adjust focus or choose Focus on face.');
      if (boomVisible() && !fixedMix) issues.push(placement.boom === 'close' ?
        'Boom in frame. Raise it or tighten the shot.' : 'Boom still in frame. Tighten the shot or switch to a lavalier.');
      if (allow.has('light') && !lightStudy) {
        const lit = lights.filter(l => luxAtFace(l) > .04);
        if (!lit.length) issues.push(lights.length ? 'Check light power, dimmer and aim.' : 'Add a light to see the face.');
        else if (lit.every(l => Math.abs(bearing(l)) > 105 && zoneOf(l) !== 'top')) issues.push('Only back light reaches the subject. Add a key for detail on the face.');
      }
      feedback.textContent = issues[0] || '';
      feedback.hidden = !issues.length;
    }
    function shotName() {
      monitorCamera.updateMatrixWorld();
      const point = FACE.clone().project(monitorCamera);
      if (Math.abs(point.x) > 1 || Math.abs(point.y) > 1 || Math.abs(point.z) > 1) return 'Face out of frame';
      const depth = -FACE.clone().applyMatrix4(monitorCamera.matrixWorldInverse).z;
      const frameHeight = 2 * depth * Math.tan(T.MathUtils.degToRad(monitorCamera.fov / 2));
      return frameHeight > 5.2 ? 'Wide shot' : frameHeight > 3.1 ? 'Medium shot' : frameHeight > 1.9 ? 'Medium close-up' : frameHeight > 1 ? 'Close-up' : 'Extreme close-up';
    }
    function select(item) {
      if (item && !selected && soundOn) mixer.stop();
      selected = can(item) ? item : null;
      announcer.textContent = !selected ? '' : selected.kind === 'light' ? lightName(selected) + ' selected. ' + describe(selected) + '.' : 'Camera selected.';
      refresh(true);
    }
    /* Apply the state to the scene. `rebuild` also redraws the rail and the controls. */
    function refresh(rebuild, adjusting = false) {
      if (!adjusting && computeRoles()) rebuild = true;      // a light changed job (for example it moved behind the subject): rename it everywhere
      lights.forEach(updateLight);
      // Bounced energy follows lamp output, with a bounded local contribution. Moving a
      // softbox close to the subject must not wash out the entire studio.
      bounce.intensity = BOUNCE * lights.reduce((sum, light) =>
        sum + .55 * Math.min(10, luxAtFace(light)) + .45 * outputAtFull(light) * power(light) / 32, 0);
      updateGuide();
      updateCamera();
      monitorCamera.updateMatrixWorld();
      if (cam.auto) cam.focus = clamp(focusDepth(), 1, 18);
      if (soundOn && placedMics.has('camera')) syncMix();
      const at = selected ? (selected.kind === 'light' ? [selected.x, selected.z] : [cam.x, cam.z]) : null;
      ring.visible = !!at;
      if (at) {
        ring.position.set(at[0], 0.03, at[1]);
        ring.material.color.set(ACCENT[deptOf(selected)]);
      }
      if (rebuild) renderControls();
      for (const sync of syncers) sync();
      for (const button of setups.children) button.setAttribute('aria-pressed', String(isSetup(+button.dataset.count)));
      updatePlan();
      shot.textContent = shotName() + ' · ' + cam.focal + ' mm' +
        (cameraTools?.includes('focus') ? (blurMM() > .02 ? ' · Soft' : ' · Sharp') : '');
      syncShots();
      if (!adjusting) recordLessonProgress();
      checkFrame();
      shadowsDirty = dirty = true;
    }
    /* True while the lights still stand exactly where a setup put them. */
    function isSetup(count) {
      return lights.length === count && lights.every((light, i) => {
        const [x, z, height, level, soft] = SPOTS[i];
        return light.on && light.level === level && !light.pan && !light.tilt && light.mount === 'floor' && light.x === x && light.z === z && light.height === height && light.soft === soft;
      });
    }
    // Share the renderer and models, but give each mode a separate room,
    // saved comparison, mixer and view. Never carry playback across a switch.
    let parked, inTutorial = false;
    function switchPractice(tutorial) {
      const next = parked;
      parked = { setup:capture(), saved, note:comparison.textContent,
        view:{ ...view }, viewBeforeAbove, plan:!planInset.hidden };
      inTutorial = tutorial;
      if (!next) { reset(); return; }
      saved = next.saved;
      swap.disabled = !saved;
      comparison.textContent = next.note;
      Object.assign(view, next.view);
      viewBeforeAbove = next.viewBeforeAbove;
      aboveButton.setAttribute('aria-pressed', String(!!viewBeforeAbove));
      planInset.hidden = !next.plan;
      planButton.setAttribute('aria-pressed', String(next.plan));
      applyView();
      restoreSetup(next.setup);
    }
    function reset() {
      [...lights].forEach(removeLight);
      mixer.reset();
      placedMics.clear();
      Object.assign(placement, MIC_HOME);
      soundOn = !inTutorial && startSound;
      clipSeen = takeReady = false;
      if (soundOn) {
        const preset = lesson?.sound?.start;
        const ids = fixedMix ? availableMics : preset?.mics || ['lav'];
        ids.forEach(id => placedMics.add(id));
        if (fixedMix) mixer.restore({ channels: Object.fromEntries(ids.map((id, i) => [id, { mute: i > 0 }])) });
        loadMicrophones();
      }
      setGrid(false);
      saved = null;
      swap.disabled = true;
      comparison.textContent = '';
      if (requestedSubject !== DEFAULT_SUBJECT) chooseSubject(DEFAULT_SUBJECT);
      viewBeforeAbove = null;
      aboveButton.setAttribute('aria-pressed', 'false');
      Object.assign(view, VIEW_HOME);
      applyView();
      planInset.hidden = true;
      planButton.setAttribute('aria-pressed', 'false');
      Object.assign(cam, CAMERA_HOME);
      updateSound();
      if (lesson) { startLesson(); return; }
      const first = addLight(...SPOTS[0]);
      // Begin with an interview key and a gentler fill. Keep one stand free to try a back light.
      if (!opts.dept || !allow.has('light') || soundOn) addLight(...SPOTS[1]);
      select(soundOn ? null : allow.has('light') ? first : cam);
    }
    /* A lesson's starting lights: named directions (front, side, top, under, back) or jobs (key, fill, back),
       each with optional { soft, level }. Lights listed in kit.fixed are already set and cannot be moved. */
    function startLesson() {
      const { distance = 6.67, ...camera } = lesson.roomCamera || {};
      Object.assign(cam, { z: FACE.z + distance }, lightStudy ? { focal: 36 } : {}, camera);
      const start = kit.start || {}, fixed = kit.fixed || (allow.has('light') ? [] : ['key','fill']);
      const keys = [...new Set([...fixed, ...Object.keys(start)])];
      let first = null;
      for (const key of keys) {
        const o = start[key] || {};
        const spot = SPOTS[['key', 'fill', 'back'].indexOf(key)];
        let light;
        if (spot) light = addLight(spot[0], spot[1], spot[2], o.level ?? spot[3], o.soft ?? spot[4]);
        else if (DIRECTIONS[key]) {
          light = addLight(-4.2, 4.2, 6.5, o.level ?? 100, o.soft ?? false);
          if (light) applyDirection(light, key);
        }
        if (!light) continue;
        if (o.soft != null) light.soft = o.soft;
        if (!allowSoft && o.soft == null) light.soft = false;
        light.fixed = fixed.includes(key);
        if (light.fixed && ROLES[key]) light.role = key;
        if (!light.fixed && !first) first = light;
      }
      select(first || (allow.has('camera') ? cam : null));
    }

    /* ---------- Dragging on the floor ---------- */
    const ray = new T.Raycaster();
    ray.layers.set(SET_LAYER);
    const floorPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    let drag = null;
    function pointerRay(event) {
      const box = setCanvas.getBoundingClientRect();
      ray.setFromCamera(new T.Vector2((event.clientX - box.left) / box.width * 2 - 1, -((event.clientY - box.top) / box.height * 2 - 1)), setCamera);
    }
    function floorPoint(event) {
      pointerRay(event);
      return ray.ray.intersectPlane(floorPlane, new T.Vector3());
    }
    function snapToGrid(item, x, z) {
      const nearest = (v, bins) => bins.reduce((a, b) => Math.abs(v - a) < Math.abs(v - b) ? a : b);
      const rx = nearest(x, [-6, 0, 6]);
      const rz = nearest(z, [-2, 2, 6]);
      item.rail = Math.abs(x - rx) <= Math.abs(z - rz) ? 'long' : 'across';
      item.x = item.rail === 'long' ? rx : x;
      item.z = item.rail === 'across' ? rz : z;
      item.height = GRID_HEAD - (item.rail === 'across' ? .15 : 0);
    }
    function place(item, x, z) {
      x = clamp(x, ROOM.x0 + 1.5, ROOM.x1 - 0.5);      // anywhere in the room; turn the view to reach the far corners
      z = clamp(z, ROOM.z0 + 1, ROOM.z1 - 1.5);
      if (item.mount === 'grid') { snapToGrid(item, x, z); return; }
      const away = Math.hypot(x, z - FACE.z);
      const least = item.kind === 'light' ? (item.height < 2.36 ? .60 : item.soft ? 2.85 : 1.9) : 3;
      if (away < .002) z = FACE.z + least;
      else if (away < least) { x *= least / away; z = FACE.z + (z - FACE.z) * least / away; }
      item.x = x;
      item.z = z;
    }
    /* Only equipment this studio lets you move can be grabbed. */
    const handles = () => [cam, ...lights].filter(can).map(item => item === cam ? cam.rig.handle : item.fixture.handle);
    let hovered = null;
    function setHover(item) {
      if (item === hovered) return;
      hovered = item;
      setCanvas.classList.toggle('grab', !!item);
      if (!item) setCanvas.classList.remove('lift');
      paintTags();
    }
    /* Grabbing the top of a stand (the lamp head, or the camera on the tripod) lifts it; grabbing lower slides it. */
    function grabsHead(item, point) {
      if (!canLift(item) || viewBeforeAbove) return false;          // from straight above there is no up or down
      return !canSlide(item) || point.y >= Math.max(item.height - (item.kind === 'light' ? 1.0 : .75), item.height * .6);
    }
    const liftPlane = new T.Plane();
    function liftPoint(event, item) {
      const facing = setCamera.position.clone().sub(new T.Vector3(item.x, 0, item.z)).setY(0).normalize();
      liftPlane.setFromNormalAndCoplanarPoint(facing, new T.Vector3(item.x, 0, item.z));
      pointerRay(event);
      return ray.ray.intersectPlane(liftPlane, new T.Vector3());
    }
    function showLift(item) {
      liftTag.hidden = !item;
      if (!item) return;
      liftTag.textContent = item.height.toFixed(1) + ' ft high';
      const p = new T.Vector3(item.x, item.height, item.z).project(setCamera);
      liftTag.style.left = (p.x + 1) * 50 + '%';
      liftTag.style.top = (1 - p.y) * 50 + '%';
    }
    setCanvas.addEventListener('pointerdown', event => {
      pointerRay(event);
      const hit = ray.intersectObjects(handles(), false)[0];
      if (!hit) {      // empty space: look around the room
        drag = { orbit: true, x: event.clientX, y: event.clientY, turn: view.turn, lift: view.lift };
        setCanvas.setPointerCapture(event.pointerId);
        setCanvas.classList.add('dragging');
        return;
      }
      const item = hit.object.userData.item;
      if (selected !== item) select(item);
      if (!movable(item)) return;
      if (grabsHead(item, hit.point)) {
        const point = liftPoint(event, item);
        if (!point) return;
        drag = { item, start: mark(item), lift: true, dy: item.height - point.y };
        setCanvas.classList.add('lifting');
        showLift(item);
      } else if (canSlide(item)) {
        const point = floorPoint(event);
        if (!point) return;
        drag = { item, start: mark(item), dx: item.x - point.x, dz: item.z - point.z };
      } else return;
      setCanvas.setPointerCapture(event.pointerId);
      setCanvas.classList.add('dragging');
    });
    setCanvas.addEventListener('pointermove', event => {
      if (!drag) {
        pointerRay(event);
        const hit = ray.intersectObjects(handles(), false)[0];
        const item = hit?.object.userData.item || null;
        setHover(item);
        setCanvas.classList.toggle('lift', !!item && grabsHead(item, hit.point));
        return;
      }
      if (drag.orbit) {
        view.turn = drag.turn - (event.clientX - drag.x) * 0.006;
        view.lift = drag.lift + (event.clientY - drag.y) * 0.005;
        applyView();
        return;
      }
      if (drag.lift) {
        const point = liftPoint(event, drag.item);
        if (!point) return;
        setHeight(drag.item, Math.round((point.y + drag.dy) * 20) / 20);
        refresh(false);
        showLift(drag.item);
        return;
      }
      const point = floorPoint(event);
      if (!point) return;
      place(drag.item, point.x + drag.dx, point.z + drag.dz);
      refresh(false);
    });
    // Pinch on a trackpad (or Ctrl + wheel) moves the view in and out. A plain wheel still scrolls the page.
    setCanvas.addEventListener('wheel', event => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      view.distance *= Math.exp(event.deltaY * 0.01);
      applyView();
    }, { passive: false });
    const endDrag = event => {
      const item = drag?.item;
      const cancel = event.type !== 'pointerup';
      if (cancel && item) Object.assign(item, drag.start);
      if (cancel && drag?.orbit) { view.turn = drag.turn; view.lift = drag.lift; applyView(); }
      drag = null; setCanvas.classList.remove('dragging', 'lifting'); showLift(null);
      if (item) { if (!cancel) snapLight(item); refresh(true); }
    };
    setCanvas.addEventListener('pointerleave', () => { if (!drag) setHover(null); });
    setCanvas.addEventListener('pointerup', endDrag);
    setCanvas.addEventListener('pointercancel', endDrag);
    window.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (drag) endDrag(event);
      if (planDrag) endPlanDrag(event);
    });
    // Keyboard: arrow keys move the selected item half a foot.
    setCanvas.tabIndex = 0;
    setCanvas.addEventListener('keydown', event => {
      if (event.key === '+' || event.key === '=' || event.key === '-') {
        view.distance *= event.key === '-' ? 1.12 : 1 / 1.12;
        applyView();
        return;
      }
      if (selected && movable(selected)) moveKey(event, selected);
    });

    /* ---------- Drawing ---------- */
    function draw(canvas, context, camera, exposure) {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.25, 1040 / Math.max(1, canvas.clientWidth));
      const w = Math.max(2, Math.round(canvas.clientWidth * ratio)), h = Math.max(2, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      renderer.setSize(w, h, false);
      renderer.toneMappingExposure = exposure;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      context.drawImage(renderer.domElement, 0, 0, w, h);
    }
    // Spread aperture refinement over idle frames. Never block a drag with a burst of renders.
    let pass = 0;
    const samples = 14;
    function frame() {
      requestAnimationFrame(frame);
      if (!setCanvas.clientWidth) return;
      if (!dirty) {
        // A focused lens still softens a distant background. Skip imperceptible
        // subpixel blur on wide lenses, especially on slower classroom GPUs.
        const total = cam.auto ? 6 : samples;
        if (pass >= total || (cam.auto && cam.focal < 32)) return;
        const r = cam.focal / (2 * 3.5 * 304.8) * Math.sqrt((pass + .5) / total);
        const angle = pass++ * 2.39996323;
        renderer.render(scene, apertureView(r * Math.cos(angle), r * Math.sin(angle)));
        monitorContext.globalAlpha = 1 / (pass + 1);
        monitorContext.drawImage(renderer.domElement, 0, 0, monitorCanvas.width, monitorCanvas.height);
        monitorContext.globalAlpha = 1;
        return;
      }
      pass = 0;
      dirty = false;
      renderer.shadowMap.needsUpdate = shadowsDirty;
      shadowsDirty = false;
      draw(setCanvas, setContext, setCamera, 1);      // the set view is exposed a little brighter so the room reads
      updateTags();
      draw(monitorCanvas, monitorContext, monitorCamera, MONITOR_EXPOSURE);
    }
    /* The floor labels and the equipment list select the same controls. */
    function placeTag(tag, point) {
      const p = point.project(setCamera);
      tag.hidden = Math.abs(p.z) > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1;
      tag.style.left = clamp((p.x + 1) * 50, 8, 92) + '%';
      tag.style.top = clamp((1 - p.y) * 50, 8, 92) + '%';
    }
    function updateTags() {
      while (lightTags.children.length > lights.length) lightTags.lastChild.remove();
      lights.forEach((light, i) => {
        let tag = lightTags.children[i];
        if (!tag) {
          tag = lightTags.appendChild(el('button', { type: 'button', tabindex: '-1', onclick: () => { if (lights[i]) select(lights[i]); } }));
        }
        tag.title = 'Select ' + lightName(light).toLowerCase();
        tag.textContent = lightName(light).replace(' light', '');
        tag.style.setProperty('--c', lightColor(light));
        placeTag(tag, new T.Vector3(light.x, light.height + (light.mount === 'grid' ? -1.7 : 1.65), light.z));
        if (!can(light) || (lightStudy && maxLights === 1)) tag.hidden = true;
      });
      placeTag(camTag, new T.Vector3(cam.x, cam.height + 1.25, cam.z));
      if (!allow.has('camera') || cameraTools) camTag.hidden = true;
      paintTags();
    }
    function paintTags() {
      lights.forEach((light, i) => {
        const tag = lightTags.children[i];
        if (!tag) return;
        tag.className = 'lv-tag-light' + (selected === light ? ' selected' : '') + (hovered === light ? ' hover' : '') +
          (power(light) ? '' : ' off') + (can(light) ? '' : ' fixed');
      });
      camTag.className = 'lv-tag-cam' + (selected === cam ? ' selected' : '') + (hovered === cam ? ' hover' : '');
    }
    new ResizeObserver(() => { dirty = true; }).observe(app);

    function showSubject(key, model) {
      finishModel('subject', model);
      scene.remove(subject);
      // The stand-in is private to this scene. Loaded subjects share resources with the model cache.
      if (!activeSubject) releaseVisuals(subject);
      subject = modelsAPI.scaled(model.clone(true));
      scene.add(subject);
      models.subject = model;
      activeSubject = key;
      updateSound();
      for (const button of subjectButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.subject === key));
      }
      refresh(false);
    }

    async function chooseSubject(key) {
      requestedSubject = key;
      const request = ++subjectRequest;
      const name = SUBJECTS[key];
      subjectStatus.textContent = '';
      if (key === activeSubject) return;

      subjectStatus.textContent = 'Loading ' + name + '…';
      try {
        const model = await modelsAPI.load(key, modelBase, 'subject');
        if (request !== subjectRequest) return;
        showSubject(key, model);
        subjectStatus.textContent = '';
      } catch (error) {
        if (request !== subjectRequest) return;
        requestedSubject = activeSubject || DEFAULT_SUBJECT;
        subjectStatus.textContent = 'Could not load ' + name + '. Select again to retry.';
        console.warn('Live Studio model unavailable: ' + key, error);
      }
    }

    function applyModel(key, model) {
      finishModel(key, model);
      models[key] = model;
      if (key === 'light') {
        for (const { fixture } of lights) attachFixtureModel(fixture);
      } else if (key === 'microphones') {
        if (failures.includes(key)) failures.splice(failures.indexOf(key), 1);
        microphoneKit = modelsAPI.microphones(model, FACE);
        scene.add(...Object.values(microphoneKit.kit));
      }
      if (models.camera && models.tripod && !cam.rig.asset) {
        cam.rig.asset = modelsAPI.cameraFixture(models.tripod, models.camera, SET_LAYER);
        const { group, top, legs, column } = cam.rig;
        group.remove(top, legs, column);
        releaseVisuals(top, legs, column);
        group.add(cam.rig.asset.rig);
      }
      updateSound();
      refresh(false);
    }
    function loadMicrophones() {
      if (!microphoneRequest) {
        microphoneRequest = modelsAPI.load('microphones', modelBase)
          .then(model => applyModel('microphones', model))
          .catch(error => {
            if (!failures.includes('microphones')) failures.push('microphones');
            microphoneRequest = null;
            console.warn('Live Studio model unavailable: microphones', error);
            updateSound();
          });
      }
      return microphoneRequest;
    }
    async function loadModels() {
      for (const key of ['subject', 'tripod', 'camera', 'light']) {
        try {
          const asset = key === 'subject' ? DEFAULT_SUBJECT : key;
          const model = await modelsAPI.load(asset, modelBase, key);
          if (key !== 'subject') applyModel(key, model);
          else if (!activeSubject && requestedSubject === asset) showSubject(asset, model);
        }
        catch (error) {
          console.warn('Live Studio model unavailable: ' + key, error);
          failures.push(key);
        }
      }
      notice.hidden = !failures.length;
      notice.textContent = failures.length ? 'Some 3D models could not load. Check that the studio media folder is available.' : '';
      updateSound();
      app.dataset.models = failures.length ? 'partial' : 'loaded';
      return { loaded: Object.keys(models), failures: [...failures] };
    }
    reset();
    requestAnimationFrame(frame);
    const ready = loadModels();
    return { state: () => ({ lights, cam, selected, soundOn, microphones: [...placedMics], placement: {...placement},
        mix: mixer.snapshot(), gridOn, subject: activeSubject, boomVisible: boomVisible() }),
      switchPractice, stopAudio: () => mixer.stop(), scene, refresh, addLight, select, applyDirection, setup, luxAtFace, renderer, ready, views: { setCamera, monitorCamera, apertureView } };
  }

  window.LiveStudio = { mount };
})();
