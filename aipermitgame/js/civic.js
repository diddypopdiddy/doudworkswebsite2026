/* Two landmarks, drawn in metres. Each site has its own culled geometry and
 * shares one small, locally painted atlas. No network or extra asset pass. */
RT.createCivic = function ({ scene, quality, walk, yard, bulbs, addTree, bench, bin }) {
  const B = RT.Build, T = THREE;
  const random = RT.U.seeded(74921);
  const stone = 0xe3d4b8, cream = 0xf7ebd1, slate = 0x4a5559, trim = 0x233340;
  const navy = 0x163452, gold = 0xe4ac4b, copper = 0x42776f, black = 0x191e21;
  const scale = quality.pbr ? 1 : 0.5;
  const [canvas, g] = B.canvas(2048 * scale, 1024 * scale);
  g.scale(scale, scale);
  const tiles = {};
  // Keep a little padding for the mipmaps on distant signs.
  function tile(id, x, y, w, h, color, paint) {
    g.save(); g.translate(x, y);
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.beginPath(); g.rect(0, 0, w, h); g.clip();
    paint(w, h);
    tiles[id] = [(x + 3) / 2048, 1 - (y + h - 3) / 1024, (x + w - 3) / 2048, 1 - (y + 3) / 1024];
    g.restore();
  }
  function text(s, x, y, size, width, color, family = 'Arial') {
    g.font = 'bold ' + size + 'px ' + family;
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(s, x, y, width);
  }
  function disc(x, y, r, color) {
    g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill();
  }
  function compass(x, y, r) {
    disc(x, y, r, '#eec774'); disc(x, y, r * .94, '#102d4f');
    g.save(); g.translate(x, y);
    for (let i = 0; i < 8; ++i) {
      g.rotate(Math.PI / 4);
      const height = (i % 2 ? 1.05 : .56) * r;
      for (const side of [-1, 1]) {
        g.beginPath(); g.moveTo(0, .06 * r); g.lineTo(0, -height);
        g.lineTo(side * .2 * r, -.2 * r); g.closePath();
        g.fillStyle = side < 0 ? '#fff7db' : '#dda047'; g.fill();
      }
    }
    g.restore();
  }
  function masonry(unitWidth, unitHeight, variance) {
    return (w, h) => {
      for (let row = 0; row * unitHeight < h; row++) {
        for (let x = -(row % 2) * unitWidth / 2; x < w; x += unitWidth) {
          const y = row * unitHeight;
          const v = Math.round(250 - random() * variance);
          g.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; g.fillRect(x, y, unitWidth - 1, unitHeight - 1);
          g.fillStyle = 'rgba(30,16,10,.12)'; g.fillRect(x, y, unitWidth, 1);
        }
      }
      for (let i = 0; i < w * h / 8; ++i) {
        g.fillStyle = random() < .5 ? 'rgba(34,20,11,.12)' : 'rgba(255,252,247,.17)';
        g.fillRect(random() * w, random() * h, random() * 2 + 1, 1);
      }
    };
  }
  tile('brick', 0, 0, 768, 512, '#cecbbe', masonry(32, 12.8, 58));
  tile('stone', 0, 512, 768, 256, '#c7beac', masonry(192, 64, 16));
  // Each glazed bay has a high reflection, a dark room behind it, ceiling
  // battens, lights and varying blinds. Physical mullions project in front.
  for (let k = 0; k < 3; k++) tile('glass' + k, k * 256, 768, 256, 256, '#284253', (w, h) => {
    const grad = g.createLinearGradient(0, 0, 20, h);
    grad.addColorStop(0, '#142535'); grad.addColorStop(.17, '#6e92a7');
    grad.addColorStop(.56, '#3a5361'); grad.addColorStop(1, '#12252b');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = '#bbcdd26e'; g.fillRect(44, 56, 64, 4); g.fillRect(151, 56, 49, 4);
    g.fillStyle = '#11223062'; g.fillRect(128, 77, 13, 197); g.fillRect(10, 72, 245, 4);
    g.fillRect(12, 154 + k * 12, 97, 88); g.fillRect(175, 175 - k * 10, 60, 77);
    g.fillStyle = '#bdd4de1d'; g.beginPath(); g.moveTo(66, 0); g.lineTo(154, 0);
    g.lineTo(0, 208); g.lineTo(0, 108); g.fill();
    for (let i = 0; i < [0, 6, 13][k]; i++) {
      g.fillStyle = '#b7b6a99e'; g.fillRect(4, 4 + i * 8, 248, 6.7);
    }
    g.strokeStyle = '#0e1b28'; g.lineWidth = 13; g.strokeRect(0, 0, w, h);
    g.fillStyle = '#162c38'; g.fillRect(125, 0, 6, h); g.fillRect(0, 62, w, 5);
  });
  tile('school', 768, 0, 832, 152, '#152f50', w => {
    for (const y of [7, 141]) { g.fillStyle = '#e0b561'; g.fillRect(0, y, w, 4); }
    text('PATHWAY SCHOOL', w / 2, 80, 83, w - 62, '#fff5d6', 'Georgia, serif');
  });
  tile('office', 768, 152, 832, 180, '#163451', w => {
    text('PERMIT OFFICE', w / 2, 71, 92, w - 36, '#fff9e9');
    text('AI Permit & License Center', w / 2, 141, 39, w - 50, '#eac483');
  });
  tile('gym', 768, 332, 832, 156, '#112b49', w => {
    compass(84, 78, 60);
    text('HOME OF THE', 495, 44, 41, 620, '#ffeabb');
    text('NAVIGATORS', 495, 106, 74, 620, '#ffffff');
  });
  tile('bus', 768, 488, 512, 66, '#f8bb29', w => text('PATHWAY SCHOOL', w / 2, 36, 52, w - 18, '#1a1a19'));
  tile('busFront', 1280, 488, 320, 66, '#f8bb29', w => text('SCHOOL BUS', w / 2, 36, 54, w - 24, '#1a1a19'));
  tile('score', 768, 554, 632, 284, '#102b48', (w, h) => {
    g.strokeStyle = '#d6aa57'; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
    text('N A V I G A T O R S', w / 2, 55, 50, w - 66, '#f8cb71');
    for (const [x, name, value] of [[112, 'HOME', '2'], [316, 'TIME', '8:34'], [520, 'GUEST', '1']]) {
      text(name, x, 112, 35, 148, '#ffffff');
      g.fillStyle = '#10191f'; g.fillRect(x - 86, 140, 172, 106);
      text(value, x, 196, 82, 162, '#ffa54a', 'monospace');
    }
  });
  tile('navigator', 1400, 554, 200, 470, '#102d4f', () => {
    compass(100, 161, 84);
    for (const y of [24, 416, 440]) { g.fillStyle = '#e6ae4d'; g.fillRect(0, y, 200, 9); }
    text('P', 100, 342, 132, 135, '#fff5cf', 'Georgia, serif');
  });
  tile('clock', 1600, 0, 448, 448, '#e6d2a8', () => {
    disc(224, 224, 215, '#213840'); disc(224, 224, 197, '#d1a157');
    disc(224, 224, 188, '#fff4cd');
    g.save(); g.translate(224, 224);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = '#233441';
      const major = i % 5 === 0;
      g.fillRect(major ? -7 : -2, -178, major ? 14 : 4, major ? 30 : 12); g.rotate(Math.PI / 30);
    }
    disc(0, 0, 18, '#99642e');
    g.restore();
  });
  tile('crest', 1600, 448, 448, 448, '#163451', () => {
    disc(224, 224, 194, '#e5b760'); disc(224, 224, 182, '#163451');
    g.fillStyle = '#fff8df';
    g.beginPath(); g.moveTo(191, 105); g.lineTo(257, 105); g.lineTo(350, 330); g.lineTo(98, 330); g.fill();
    g.fillStyle = '#163451';
    for (let i = 0; i < 4; i++) g.fillRect(218 - i, 109 + i * 53, 12 + i * 2, 24 + i * 5);
  });
  tile('coach', 1600, 896, 448, 128, '#192930', (w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#162c38'); grad.addColorStop(.25, '#607988');
    grad.addColorStop(.72, '#334350'); grad.addColorStop(1, '#18262c');
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 5; j++) {
      g.fillStyle = '#141d26aa'; g.fillRect(j * 96, 81, 55, 48);
      g.save(); g.transform(1, 0, -.42, 1, 0, 0);
      g.fillStyle = '#c1e0e624'; g.fillRect(42 + j * 111, 0, 33, h); g.restore();
    }
    g.strokeStyle = '#192631'; g.lineWidth = 11; g.strokeRect(2, 2, w - 4, h - 4);
  });

  const atlas = B.toTexture(canvas);
  const walls = B.M({ map: atlas, vertexColors: true }, { roughness: .8 });
  const glazing = B.M({ map: atlas, vertexColors: true, emissiveMap: atlas, emissive: 0xffbb74, emissiveIntensity: .08 },
    { roughness: .19, metalness: .25 });
  const opaque = B.M({ vertexColors: true }, { roughness: .64 });
  const shadowMat = new T.MeshBasicMaterial({ vertexColors: true, blending: T.MultiplyBlending,
    transparent: true, premultipliedAlpha: true, fog: false, depthWrite: false, toneMapped: false });
  const all = [];
  let solid, surface, glass, shade;
  function begin(name) {
    solid = new B.Batch(); surface = new B.Batch(); glass = new B.Batch(); shade = new B.Batch();
    all.push({ name, batches: [[solid, opaque], [surface, walls], [glass, glazing], [shade, shadowMat]] });
  }
  function finish() {
    for (const site of all) for (const [batch, mat] of site.batches) {
      if (!batch.pos.length) continue;
      const mesh = batch.build(mat);
      mesh.name = site.name;
      mesh.castShadow = quality.shadows && mat === opaque;
      mesh.receiveShadow = mat !== shadowMat;
      scene.add(mesh);
      // Bake once and release the JS staging arrays.
      batch.pos = batch.nor = batch.uv = batch.col = null;
    }
    all.length = 0;
  }
  let setClock;
  function setDusk(f, daylight) {
    glazing.emissiveIntensity = .08 + f * 1.1;
    if (setClock && Number.isFinite(daylight)) setClock(daylight);
  }
  // Facing directions. Coordinates always move left to right as read from outside.
  const N = [-1, 0], S = [1, 0], W = [0, 1], E = [0, -1];
  // Keep all four faces together in a single draw. The dial follows the
  // simulated daylight from 8 am to 6 pm, independent of driving speed.
  function towerClock(cx, cy, cz) {
    const hands = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial({ color: trim }), 8);
    hands.name = 'School clock hands';
    hands.position.set(cx, cy, cz);
    hands.boundingSphere = new T.Sphere(new T.Vector3(), 4);
    hands.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(hands);
    const mat = new T.Matrix4();
    let lastMinute = -1;
    setClock = daylight => {
      const minute = Math.round(480 + Math.min(1, Math.max(0, daylight)) * 600);
      if (minute === lastMinute) return;
      lastMinute = minute;
      let index = 0;
      for (const [dx, dz] of [N, S, W, E]) {
        for (const [period, length, width, offset] of [[720, 1.2, .15, 3.37], [60, 1.57, .1, 3.41]]) {
          const angle = 2 * Math.PI * minute / period;
          const x = Math.sin(angle), y = Math.cos(angle), center = length / 2 - .2;
          mat.set(
            dx * y * width, dx * x * length, -dz * .032, dx * x * center - dz * offset,
            -x * width, y * length, 0, y * center,
            dz * y * width, dz * x * length, dx * .032, dz * x * center + dx * offset,
            0, 0, 0, 1
          );
          hands.setMatrixAt(index++, mat);
        }
      }
      hands.instanceMatrix.needsUpdate = true;
    };
    setClock(0);
  }
  function panel(tileName, x, y, z, w, h, face = N, tint = 0xffffff, batch = surface) {
    const [u, v, U, V] = tiles[tileName];
    const dx = w * face[0] / 2, dz = w * face[1] / 2;
    const a = [x - dx, y, z - dz], b = [x + dx, y, z + dz];
    const c = [x + dx, y + h, z + dz], d = [x - dx, y + h, z - dz];
    batch.addTris([a,b,c,a,c,d], tint, [[u,v],[U,v],[U,V],[u,v],[U,V],[u,V]]);
  }
  function shadow(x, z, w, d, y, spread = .65) {
    const a = w / 2, b = d / 2;
    const inner = [[x-a,y,z-b],[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b]];
    const outer = [[x-a-spread,y,z-b-spread],[x-a-spread,y,z+b+spread],
      [x+a+spread,y,z+b+spread],[x+a+spread,y,z-b-spread]];
    const dark = .24;
    shade.addTris([inner[0],inner[1],inner[2],inner[0],inner[2],inner[3]], 0xffffff, null, Array(6).fill(dark));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      shade.addTris([outer[i],outer[j],inner[j],outer[i],inner[j],inner[i]], 0xffffff, null, [1,1,dark,1,dark,dark]);
    }
  }
  function building(x, z, width, depth, h, color, tileName) {
    solid.box(x, .14, z, width - .08, h - .14, depth - .08, color, { top: slate });
    for (const f of [N, S, E, W]) {
      const len = f[0] ? width : depth, offset = (f[0] ? depth : width) / 2;
      const nx = Math.ceil(len / 8), ny = Math.round(h / (tileName === 'brick' ? 4 : 3));
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const delta = len * ((i + .5) / nx - .5);
        panel(tileName, x + f[0] * delta - f[1] * offset, .15 + (h - .15) * j / ny,
          z + f[1] * delta + f[0] * offset, len / nx, (h - .15) / ny, f, color);
      }
    }
    solid.box(x, .15, z, width + .18, .48, depth + .18, 0x8e8c81);
    solid.box(x, .6, z, width + .28, .13, depth + .28, stone);
    solid.box(x, h - .34, z, width + .21, .3, depth + .21, slate);
    solid.box(x, h - .12, z, width + .48, .27, depth + .48, cream, { top: 0x646463 });
  }
  // Windows and doors share the same base geometry, with frames extruded off
  // the wall to catch light from the side even when shadows switch off.
  function windows(cx, z, y, length, h, bays, f, doors = false) {
    const trimH = doors ? .06 : .115;
    const dz = f[0], dx = -f[1];
    const rail = (u, bottom, w, height, d, color, offset) =>
      solid.box(cx + f[0] * u + dx * offset, bottom, z + f[1] * u + dz * offset,
        dz ? w : d, height, dz ? d : w, color);
    rail(0, y, length + .15, h, .16, trim, .06);
    rail(0, y + h, length + .36, trimH, .44, cream, .15);
    rail(0, y - trimH, length + .32, trimH, .43, stone, .15);
    const w = length / bays;
    for (let j = 0; j < bays; j++) {
      const p = -.5 * length + (j + .5) * w;
      const t = 'glass' + (doors ? 0 : Math.floor(random() * 3));
      panel(t, cx + f[0] * p + dx * .16, y, z + f[1] * p + dz * .16, w, h, f, 0xffffff, glass);
      if (doors) {
        rail(p, y, .075, h, .085, slate, .19);
        for (const side of [-1, 1]) rail(p + side * .13, y + .85, .035, .64, .075, gold, .24);
      }
    }
    for (let j = 0; j <= bays; j++) rail(j * w - .5 * length, y, .08, h, .15, slate, .18);
  }
  function planter(x, z, length, base) {
    shadow(x, z, length, 1.2, base + .013, .35);
    solid.box(x, base, z, length, .45, 1.25, 0x968979, { ao: .35 });
    solid.box(x, base + .42, z, length + .14, .13, 1.38, stone);
    solid.box(x, base + .55, z, length - .25, .026, 1.05, 0x523f32);
    const count = Math.floor(length / 1.25);
    for (let i = 0; i < count; ++i) addTree(x - length / 2 + (i + .5) * length / count, z,
      .48 + random() * .14, 2, base + .56);
  }
  function lantern(x, z, base) {
    solid.cyl(x, base, z, .17, .38, trim, 8, .11);
    solid.cyl(x, base + .38, z, .085, 2.55, trim, 8, .061);
    solid.cyl(x, base + 2.92, z, .11, .13, navy, 8, .24);
    bulbs.cyl(x, base + 3.05, z, .18, .42, 0xffe5ba, 8, .23);
    solid.cyl(x, base + 3.47, z, .31, .21, trim, 8, .05);
  }
  function airHandler(x, z, y) {
    solid.box(x, y, z, 4.6, .25, 2.6, slate);
    solid.box(x, y + .25, z, 4.24, 1.2, 2.14, 0x98a2a6, { ao: .23 });
    solid.box(x, y + 1.45, z, 4.37, .09, 2.25, 0xc3c7c5);
    for (const side of [-1, 1]) {
      solid.cyl(x + side * 1.01, y + 1.54, z, .79, .11, slate, 12);
      solid.cyl(x + side * 1.01, y + 1.65, z, .63, .03, trim, 12);
      for (let j = 0; j < 5; ++j)
        solid.box(x, y + .39 + .19 * j, z + side * 1.1, 3.92, .084, .08, slate);
    }
  }

  function school(b, inner) {
    begin('Pathway School');
    const cx = inner.x0 + 30, front = inner.z0 + 11;
    const brick = 0xb4634b;
    // Limestone string courses tie the classroom wings to the clock tower.
    for (const s of [-1, 1]) {
      const px = cx + s * 16.8;
      building(px, front + 10, 21.6, 20, 10.9, brick, 'brick');
      airHandler(px + s * 2, front + 12.75, 11.05);
      shadow(px, front + 10, 21.6, 20, .175);
      for (let r = 0; r < 3; r++) {
        const y = 1.03 + r * 3.32;
        for (let i = -1; i <= 1; i++) {
          windows(px + i * 7.2, front, y, 5.45, 2.22, 3, N);
          windows(px + s * 10.8, front + 10 + i * 6.55, y, 4.75, 2.22, 2, s < 0 ? W : E);
        }
        windows(px, front + 20, y, 18.6, 2.22, 9, S);
      }
      for (const x of [-10.55,-3.6,3.6,10.55]) {
        solid.box(px + x, .7, front - .15, .54, 9.95, .45, brick, { ao: .22 });
        solid.box(px + x, 9.94, front - .15, .73, .45, .58, stone);
      }
      for (const y of [3.62,6.94,10.26])
        solid.box(px, y, front + 10, 21.96, .14, 20.87, stone);
      planter(cx + s * 16.8, front - 1.5, 14, .16);
      const plazaX = cx + s * 11.44;
      walk.rectUV(plazaX - 6.74, front - 7.48, plazaX + 6.74, front - 4.73, .195, 0xf3e8d7, 3);
      if (s < 0) {
        bench(cx + s * 13.8, front - 5.4, Math.PI);
        shadow(cx + s * 13.8, front - 5.4, 1.52, .36, .21, .36);
      }
      // Low dressed-stone bookends frame the wide entrance walk.
      const pierX = cx + s * 5.35;
      solid.box(pierX, .16, front - 8.9, .94, .78, .94, brick, { ao: .42 });
      solid.box(pierX, .94, front - 8.9, 1.04, .13, 1.04, cream);
      shadow(pierX, front - 8.9, .92, .92, .173, .33);
      lantern(pierX, front - 8.9, 1.07);
      addTree(cx + s * 21.25, front - 6, .79);
      // Deep stone piers, inset navigator banners and lamp brackets.
      solid.box(cx + s * 5.31, .18, front - 1.85, 1.24, 11.8, .9, stone, { ao: .23 });
      panel('navigator', cx + s * 5.31, 5.91, front - 2.34, 1.12, 2.65);
      solid.box(cx + s * 5.31, 8.55, front - 2.32, 1.43, .09, .14, gold);
    }
    building(cx, front + 9.15, 12, 21.7, 12.1, 0xa55341, 'brick');
    shadow(cx, front + 9.15, 12, 21.7, .18);
    walk.rectUV(cx - 4.7, inner.z0, cx + 4.7, front, .2, 0xf3e8d7, 3);
    windows(cx, front - 1.7, .75, 7.68, 3.2, 3, N, true);
    for (let i = 0; i < 4; i++) {
      solid.box(cx, .2 + .13 * i, front - 3.94 + i * .54, 9.12, .13, 1.2, stone, { top: cream });
    }
    solid.box(cx, 4.05, front - 3.13, 9.64, .34, 3, navy);
    solid.box(cx, 4.35, front - 3.15, 9.75, .095, 3.11, gold);
    panel('school', cx, 4.51, front - 1.81, 9.32, 1.63, N, 0xffffff, glass);
    windows(cx, front - 1.7, 6.6, 8.48, 3.51, 4, N);
    for (const s of [-1, 1]) {
      solid.box(cx + s * 4.23, .2, front - 4.1, .32, 3.85, .32, navy);
      solid.box(cx + s * 4.23, .2, front - 4.1, .55, .78, .55, stone);
      bulbs.box(cx + s * 2, 4.01, front - 3.29, 1.7, .06, .18, 0xffefd3);
    }
    solid.box(cx, 10.75, front - 1.95, 12.2, .46, 1, cream);
    const towerZ = front + 1.96;
    building(cx, towerZ, 6.6, 6.6, 17.43, brick, 'brick');
    towerClock(cx, 14.865, towerZ);
    // The tower extends through the roof. Its base must stay behind the entry.
    for (const f of [N,S,E,W]) {
      panel('clock', cx - f[1] * 3.34, 12.94, towerZ + f[0] * 3.34, 3.85, 3.85, f, 0xffffff, glass);
      for (const s of [-1, 1]) solid.box(cx - f[1] * 3.3 + s * f[0] * 2.82, 12.11,
        towerZ + f[0] * 3.3 + s * f[1] * 2.82, .44, 5.33, .44, stone);
    }
    solid.box(cx, 17.59, towerZ, 6.92, .51, 6.92, copper);
    solid.box(cx, 18.08, towerZ, 7.29, .19, 7.29, navy);
    const pyramid = new T.CylinderGeometry(1.07, 5.24, 3.82, 4, 1, false, Math.PI / 4);
    solid.addGeometry(pyramid, new T.Matrix4().setPosition(cx, 20.15, towerZ), copper);
    pyramid.dispose();
    solid.box(cx, 22.02, towerZ, 1.55, .18, 1.55, trim);
    solid.cyl(cx, 22.2, towerZ, .21, 2.1, gold, 8, .035);

    const gymX = cx - 13, gymZ = front + 35;
    building(gymX, gymZ, 23.2, 27.8, 10.35, 0xac634d, 'brick');
    airHandler(gymX + 4.62, gymZ + 2.6, 10.5);
    airHandler(gymX + 4.62, gymZ - 2.6, 10.5);
    shadow(gymX, gymZ, 23.2, 27.8, .175);
    for (let i = -1; i <= 1; ++i) {
      windows(gymX - 11.6, gymZ + i * 8.89, 5.8, 7.81, 3.58, 4, W);
      windows(gymX + 11.6, gymZ + i * 8.89, 5.8, 7.81, 3.58, 4, E);
    }
    windows(gymX, gymZ + 13.9, .26, 7.78, 3.34, 3, S, true);
    walk.rectUV(gymX - 5.6, gymZ + 13.9, gymX + 5.6, inner.z1 - 12.5, .197, 0xdacfc1, 3);
    panel('gym', gymX, 5.55, gymZ + 13.98, 15.4, 2.98, S);
    solid.box(gymX, 3.85, gymZ + 14.9, 11.2, .31, 2.6, navy);
    for (const x of [cx + 5, cx + 20]) for (const z of [front + 26, front + 38]) addTree(x, z, .84);
    planBuses(cx, inner.z1, front);
    sportsField(inner);
  }

  // Rear coaches face Dartmouth. The pickup faces the other way so its
  // passenger side opens onto the Summit St forecourt, clear of traffic.
  function planBuses(cx, edge, front) {
    walk.rectUV(cx - 28, edge - 12.5, cx + 32, edge, .195, 0x7e8994, 4.8);
    const amber = 0xf6b329, rubber = 0x191c21, chrome = 0xabb3b4;
    walk.rectUV(cx + 4.7, front - 10.5, cx + 20.35, front - 2.84, .202, 0xe1ded3, 3);
    walk.rectUV(cx + 7.4, front - 6.75, cx + 20.35, front - 2.84, .208, 0x8a939a, 4.8);
    solid.rect(cx + 7.53, front - 6.81, cx + 20.33, front - 6.72, .214, gold);
    for (let bus = 0; bus < 4; ++bus) {
      const pickup = bus === 3;
      const x = pickup ? cx + 14 : cx - 15 + bus * 15;
      const z = pickup ? front - 5.18 : edge - 5.64;
      const ranges = pickup && [solid,surface,glass,shade].map(batch => [batch,batch.pos.length]);
      const box = (u, v, w, dx, dy, dz, color) => solid.box(x + u, v, z + w, dx, dy, dz, color);
      shadow(x, z, 10.25, 2.24, .21, .43);
      if (pickup) {
        // Cut the stairwell all the way into the chassis. Keep the back wall,
        // a dark interior, a lit ceiling and three visible, edged treads.
        box(-1.55, .56, 0, 7.64, .54, 2.22, rubber);
        box(4.51, .56, 0, 1.75, .54, 2.22, rubber);
        box(-2.36, .92, 0, 6.08, 2.44, 2.48, amber);
        for (const wall of [-1,1]) {
          box(1.55, .92, 1.17*wall, 1.74, 2.44, .14, amber);
          box(1.4, .92, .76*wall, .28, 1.08, .54, 0x202933);
        }
        box(1.55, 3.03, 0, 1.74, .33, 2.48, amber);
        box(3.61, .56, 0, .13, 2.8, 2.48, amber);
        box(3.00, .56, -1.17, 1.29, 2.74, .14, 0x1c2631);
        box(3.00, 3.03, 0, 1.3, .33, 2.48, amber);
        box(3.00, 3.012, .58, .58, .026, .27, 0xffe3a5);
        for (let i = 0; i < 3; i++) {
          box(2.99,.21,1.06 - i*.35,1.14,.23*(i+1),.36,rubber);
          box(2.99,.41+i*.23,1.242-i*.35,1.14,.044,.034,0xffd760);
        }
        box(2.99,.21,-.51,1.14,.70,1.38,slate);
      } else {
        box(0, .56, 0, 10.74, .54, 2.22, rubber);
        box(-.86, .92, 0, 9.07, 2.44, 2.48, amber);
      }
      box(-.86, 3.35, 0, 9.12, .12, 2.36, 0xf8e6c8);
      box(-.86, 3.47, 0, 9.07, .075, 1.96, 0xf8e6c8);
      box(-1.53, 3.54, 0, 1, .085, 1.12, chrome);
      box(4.52, .89, 0, 1.74, .95, 2.17, amber);
      box(4.52, 1.84, 0, 1.74, .2, 1.26, 0xffc03a);
      box(3.69, 1.95, 0, .1, 1.02, 2.24, 0x223341);
      panel('coach', x + 3.755, 1.97, z, 2.19, .98, E);
      box(3.76, 1.97, 0, .08, 1.05, .061, black);
      box(5.41, .87, 0, .1, 1.01, 1.13, rubber);
      box(-5.411, 1.02, 0, .08, 1.94, 1.24, black);
      box(-5.46, 1.07, 0, .08, 1.84, 1.13, amber);
      panel('coach', x - 5.51, 1.95, z, 1.04, .89, W);
      box(-5.52, 1.68, .39, .045, .07, .21, chrome);
      for (let j = 0; j < 6; j++) box(5.47, .96 + j * .15, 0, .084, .043, 1.14, chrome);
      for (const s of [-1, 1]) {
        box(4.47, 1.01, 1.103 * s, 1.69, .33, .26, 0xe59e21);
        box(5.4, 1.24, .84 * s, .12, .21, .31, 0xfff8d1);
        box(3.81, 2.22, 1.39 * s, .22, .46, .11, black);
        box(3.64, 2.33, 1.26 * s, .35, .055, .26, black);
        const entry = pickup && s > 0;
        box(entry ? -1.47 : -.86, 1.99, 1.245 * s, entry ? 7.7 : 8.92, .99, .04, 0x233a46);
        for (const dx of [-3.52,.04]) panel('coach', x + dx, 2, z + s * 1.274, 3.55, .965, s > 0 ? S : N);
        box(entry ? -1.47 : -.86, 2.51, 1.27 * s, entry ? 7.7 : 8.92, .041, .04, chrome);
        for (let i = 0; i <= (entry ? 8 : 10); i++) box(-5.29 + .89 * i, 1.97, 1.27 * s, .071, 1.07, .04, amber);
        for (const y of [1.36,1.82,2.99]) box(entry ? -1.49 : -.86, y, 1.246 * s, entry ? 7.82 : 9.07, .09, .064, rubber);
        panel('bus', x - .4, 1.458, z + s * 1.29, 2.65, .35, s > 0 ? S : N);
        if (!entry) {
          box(3.01, .77, 1.31 * s, .94, 2.23, .04, black);
          box(3.01, .91, 1.335 * s, .78, 1.96, .04, 0x354955);
          box(3.01, .87, 1.36 * s, .047, 2.06, .04, black);
        }
        box(-5.42, 1.99, .92 * s, .09, .99, .46, 0x1d303d);
        for (const y of [1.16,1.46,3.09]) box(-5.47, y, .99 * s, .11, .19, .17, 0xb13524);
        for (const u of [-3.33,4.28]) {
          for (const [r, len, lateral, col] of [[.54,.42,1.096,rubber],[.31,.1,1.28,chrome],[.18,.082,1.35,slate]]) {
            const drum = new T.CylinderGeometry(r, r, len, quality.pbr ? 16 : 10);
            solid.addGeometry(drum, new T.Matrix4().makeRotationX(Math.PI / 2)
              .setPosition(x + u, .735, z + lateral * s), col);
            drum.dispose();
          }
        }
        for (const u of [.78,1.03]) box(3.77, 3.09, u * s, .08, .18, .19, u < 1 ? 0xe06921 : 0xa52c1f);
      }
      panel('busFront', x + 3.8, 3.03, z, 1.28, .28, E);
      panel('busFront', x - 5.49, 3.03, z, 1.28, .28, W);
      for (const s of [-1, 1]) box(s * 5.4, .64, 0, .21, .27, 2.45, rubber);
      if (pickup) {
        // Half-turn the complete coach in the existing static batches.
        for (const [batch,start] of ranges) for (let k = start; k < batch.pos.length; k += 3) {
          batch.pos[k] = 2*x - batch.pos[k]; batch.pos[k+2] = 2*z - batch.pos[k+2];
          batch.nor[k] *= -1; batch.nor[k+2] *= -1;
        }
        schoolDoors(x - 2.99, z - 1.285);
      }
    }
  }

  function schoolDoors(x, z) {
    const doors = [-1,1].map(side => {
      const b = new B.Batch();
      b.box(-side*.293,.412,0,.583,2.59,.063,black);
      for (const [y,h] of [[.503,.89],[1.49,1.43]]) {
        b.box(-side*.294,y,0,.482,h,.074,0x304753);
        b.box(-side*.294,y+h-.085,-.04,.48,.046,.012,0x597987);
      }
      b.box(-side*.53,1.16,-.047,.04,.47,.032,0xc4c5ba);
      const door = b.build(opaque);
      door.name = 'School bus entrance';
      door.position.set(x + .588*side,0,z);
      door.castShadow = door.receiveShadow = quality.shadows;
      scene.add(door);
      return door;
    });
    scene.userData.schoolPickup = { x, z, open(amount) {
      doors[0].rotation.y = -1.52 * amount;
      doors[1].rotation.y = 1.52 * amount;
    }};
  }

  function sportsField(inner) {
    const x = inner.x1 - 48, z = (inner.z0 + inner.z1) / 2;
    const paint = 0xf3eee0;
    const line = (x0, z0, x1, z1, y = .232) => solid.rect(x + x0, z + z0, x + x1, z + z1, y, paint);
    // A four-lane track with continuous corner markings.
    function loop(y, amount, thickness, color) {
      const vertices = [];
      for (let k = 0; k < 4; k++) {
        const cx = x + (k === 0 || k === 3 ? 33 : -33), cz = z + (k < 2 ? 18 : -18);
        for (let i = 0; i <= 12; ++i) {
          const a = (k + i / 12) * Math.PI / 2;
          const point = r => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
          vertices.push([point(amount), point(amount + thickness)]);
        }
      }
      for (let i = 0; i < vertices.length; ++i) {
        const [a,b] = vertices[i], [c,d] = vertices[(i + 1) % vertices.length];
        solid.addTris([a,c,d,a,d,b], color);
      }
    }
    loop(.19, 6, 5.25, 0xb85e44);
    for (let lane = 0; lane <= 4; ++lane) loop(.214, 6 + lane * 1.29, .079, 0xf4cdb3);
    for (let j = 0; j < 14; j++) {
      yard.rectUV(x - 35 + 5 * j, z - 20, x - 30 + 5 * j, z + 20, .19, j % 2 ? 0xd7e7b6 : 0xb7dcbb, 7);
    }
    line(-.08, -20, .08, 20);
    const ring = new T.RingGeometry(5.85, 6, 48);
    solid.addGeometry(ring, new T.Matrix4().makeRotationX(-Math.PI / 2).setPosition(x, .23, z), paint);
    ring.dispose();
    for (const s of [-1, 1]) {
      line(-35, s * 20 - .075, 35, s * 20 + .075);
      line(s * 35 - .075, -20, s * 35 + .075, 20);
      const post = x + 35 * s;
      for (const [w, d] of [[10.8,9.5],[5.65,4.41]]) {
        const end = (35 - d) * s;
        line(end - .075, -w, end + .075, w);
        for (const v of [-w, w]) line(Math.min(end, 35 * s), v - .075, Math.max(end, 35 * s), v + .075);
      }
      for (const side of [-1, 1]) {
        solid.cyl(post, .2, z + 3.6 * side, .076, 2.4, paint, 8);
        solid.box(post + .83 * s, .2, z + 3.6 * side, 1.67, .072, .072, paint);
        solid.box(post + 1.65 * s, .2, z + 3.6 * side, .07, 2.4, .07, slate);
        const px = x + s * 35.5, pz = z + side * 30;
        solid.cyl(px, .16, pz, .24, 13, 0x848b8d, 8, .12);
        solid.box(px, 12.71, pz, 3.36, 1.29, .31, slate);
        for (let j = 0; j < 5; j++) for (let k = 0; k < 2; k++)
          bulbs.box(px + .63 * (j - 2), 12.83 + k * .56, pz - .19 * side, .5, .42, .09, 0xfff4df);
      }
      solid.box(post, 2.55, z, .14, .13, 7.35, paint);
      // Fine mesh at the back of the goal.
      for (let j = -12; j <= 12; j++) solid.box(post + 1.65 * s, .2, z + .3 * j, .017, 2.4, .017, 0xc9cabb);
      for (let j = 0; j <= 8; j++) solid.box(post + 1.65 * s, .2 + .3 * j, z, .02, .02, 7.2, 0xc9cabb);
    }
    // Bleachers and double-faced scoreboard, legible from Dartmouth Avenue.
    const edge = z + 31;
    for (const side of [-1, 1]) {
      const seatX = x + side * 17;
      for (let j = 0; j < 4; j++) solid.box(seatX, .16, edge + j * .9, 17.12, .49 + .39 * j, .88, slate, { top: 0xb7c5c8 });
      solid.box(seatX, .54, edge + 3.27, 17.12, 1.12, .32, navy);
      solid.box(seatX, 1.66, edge + 3.27, 17.12, .11, .32, gold);
      solid.box(x + side * 3.9, .16, edge, .32, 6.24, .32, slate);
    }
    solid.box(x, 2.44, edge, 10.83, 4.93, .52, navy);
    for (const f of [N,S]) panel('score', x, 2.46, edge + f[0] * .3, 10.8, 4.89, f, 0xffffff, glass);
  }

  function office(b, L, cx) {
    begin('Permit Office');
    // Set the main façade past the far chase camera at the starting space.
    const front = L.z1 + 18;
    const whiteStone = 0xf7ecd6, wood = 0xb77948;
    for (const s of [-1, 1]) {
      const x = cx + s * 16.1;
      building(x, front + 11.3, 16.2, 20.6, 9.2, whiteStone, 'stone');
      airHandler(x, front + 12.5, 9.35);
      shadow(x, front + 11.3, 16.2, 20.6, .22, 1);
      for (const y of [1.05,5.15]) {
        windows(x, front + 1, y, 14.9, 2.93, 7, N);
        windows(x, front + 21.6, y, 14.9, 2.93, 7, S);
        windows(x + s * 8.1, front + 11.3, y, 19.26, 2.93, 9, s < 0 ? W : E);
      }
      for (let j = -3; j <= 3; ++j) {
        solid.box(x + j * 2.13, 1, front + .63, .18, 7.5, .86, wood);
        solid.box(x + j * 2.13, 1, front + .18, .21, 7.5, .072, gold);
      }
      for (const y of [4.21,8.53]) {
        solid.box(x, y, front + 11, 16.97, .44, 22.28, navy);
        solid.box(x, y + .41, front + 11, 17.1, .15, 22.47, cream);
      }
      planter(x, front - .99, 13.14, .2);
      planter(cx + s * 9, front - 8.24, 6.99, .2);
      bench(cx + s * 8.8, front - 9.5, Math.PI);
      shadow(cx + s * 8.8, front - 9.5, 1.55, .37, .218, .38);
      bin(cx + s * 11.15, front - 9.5);
      for (const z of [front - 4.03, front - 11.03]) lantern(cx + s * 5.35, z, .2);
      // Inlaid lawns on the forecourt and taller planting behind the office.
      yard.rectUV(x - 3.08, front - 13.6, x + 3.08, front - 3.89, .223, 0xeef2d4, 6);
      addTree(x, front - 8.75, .83, 0, .22);
      for (const dx of [5,15,24]) addTree(cx + s * dx, b.z1 - 11, .92, 0, .21);
      for (let j = 0; j < 3; j++) addTree(cx + s * 30, front - 2 + 12 * j, .86, 0, .21);
    }
    building(cx, front + 10.8, 16, 21.6, 12.16, whiteStone, 'stone');
    shadow(cx, front + 10.8, 16, 21.6, .224, .85);
    windows(cx, front, .27, 10.1, 4.2, 4, N, true);
    windows(cx, front, 8.76, 12.53, 2.53, 6, N);
    windows(cx, front + 21.6, 2.05, 13.4, 5.11, 7, S);
    for (const s of [-1, 1]) {
      solid.box(cx + s * 7.31, .2, front - .23, .86, 12.1, .76, 0xe0ccb2, { ao: .25 });
      solid.box(cx + s * 7.31, .2, front - .66, .35, 11.82, .13, 0xac7749);
      solid.box(cx + s * 5.88, .2, front - 3.66, .61, 4.43, .61, slate);
      solid.box(cx + s * 5.88, .2, front - 3.66, .85, .83, .85, stone);
      bulbs.box(cx + s * 2.4, 4.56, front - 3.3, 2.86, .08, .28, 0xffebc5);
    }
    solid.box(cx, 4.6, front - 2.21, 14.05, .53, 4.78, navy);
    solid.box(cx, 5.12, front - 2.21, 14.23, .14, 4.91, gold);
    solid.box(cx, 5.42, front - .2, 13.49, 3, .52, navy);
    panel('office', cx, 5.55, front - .51, 13, 2.8, N, 0xffffff, glass);
    solid.box(cx, 12.31, front + .15, 16.74, .19, 2, navy);
    solid.box(cx, 12.48, front + 5, 11, 1.04, 8.5, 0x64747b);
    // Roofline emblem and double-sided wayfinding monument on the east lawn.
    solid.box(cx, 11.71, front - 1, 3.29, 3.29, .55, navy);
    panel('crest', cx, 11.72, front - 1.31, 3.27, 3.27, N, 0xffffff, glass);
    const mx = L.x1 + 8.4, mz = L.z0 + 6.8;
    shadow(mx, mz, 8.4, 1.56, .223, .53);
    solid.box(mx, .21, mz, 8.27, .75, 1.52, stone, { ao: .34 });
    solid.box(mx, .92, mz, 7.92, 1.94, .81, navy);
    solid.box(mx, 2.86, mz, 8.1, .096, 1, gold);
    for (const side of [-1, 1]) panel('office', mx, 1.06, mz + side * .43, 7.69, 1.67, side < 0 ? N : S, 0xffffff, glass);
    for (const dx of [-3.45,-2.21,-1.14,0,1.14,2.21,3.45]) addTree(mx + dx, mz - 1.28, .31, 2, .21);
    planter(cx, front + 23.01, 12, .2);
  }

  return { school, office, finish, setDusk };
};
