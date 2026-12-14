/* Shops and office blocks. All addresses share four draw calls, including a
 * window atlas, a sign atlas and a view-dependent reflection.
 * No fetches, per-building materials or extra rendering passes. */
RT.createArchitecture = function ({ scene, quality, solid, map, glazing }) {
  const T = THREE, B = RT.Build;
  const random = RT.U.seeded(4383);
  const pick = (items) => items[Math.floor(random() * items.length)];
  const brick = new B.Batch(), trim = new B.Batch(), glass = new B.Batch(), lettering = new B.Batch();
  const pale = 0xe7ddc7, iron = 0x2c373e, bronze = 0xb58b55;
  const dusk = { value: 0 };
  const skylineBlocks=[];
  const shops = [
    'Elm Street Deli', 'KITE CYCLES', 'Bluebird Bakery', 'FIELD RECORDS',
    'Penny Stationery', 'CUT & SEW', 'Sparrow Coffee', 'PIER  FIVE',
    'Brook & Bloom', 'RIDGE MARKET', 'The Little Press', 'LOOP MUSIC',
    'Northstar Books', 'JUNO BAGELS', 'Atlas Camera', 'STACKS  PIZZA',
    'Oak & Olive', 'CORNER CUTS', 'Ember Kitchen', 'DAYBREAK',
    'Finch Goods', 'WESTWARD', 'Fig Tree Café', 'MONO  SOUND'
  ];
  const towers = ['MERIDIAN', 'The Exchange', 'BELL  TOWER', 'Lakeview Hotel',
    'NORTH  BANK', 'Grand Arcade', 'UNION  HALL', 'The Carlton'];
  const colors = [0x294a43, 0x994935, 0x294358, 0x483a47, 0x275f68, 0x854f30, 0x344a37, 0x37414b];
  const masonry = [0xc47756, 0xfff5dd, 0xc7aa84, 0xa06250, 0xe9bb90, 0x909fa3];
  const storefronts = RT.U.shuffle(shops.map((_, i) => i), random);
  const offices = RT.U.shuffle(towers.map((_, i) => i + shops.length), random);
  let shopIndex = 0, towerIndex = 0;

  function signColor(i) { return i >= shops.length ? [0x293644, 0x453b32, 0x324346, 0x493337][i%4] : colors[i % colors.length]; }

  function signAtlas() {
    const size = quality.pbr ? 384 : 256;
    const [canvas, g] = B.canvas(size * 4, size * 2);
    g.scale(size / 384, size / 384);
    [...shops, ...towers].forEach((text, i) => {
      g.save();
      g.translate((i % 4) * 384, Math.floor(i / 4) * 96);
      const color = '#' + signColor(i).toString(16).padStart(6, '0');
      const ink = i >= shops.length ? '#f3d89b' : '#fff6db';
      g.fillStyle = color; g.fillRect(0, 0, 384, 96);
      const upper = text === text.toUpperCase();
      if (!upper) {
        g.strokeStyle = '#d6b378'; g.lineWidth = 1.6;
        g.strokeRect(8, 8, 368, 80);
      } else {
        g.fillStyle = '#d6b378'; g.fillRect(16, 16, 3, 64); g.fillRect(365, 16, 3, 64);
      }
      g.fillStyle = ink;
      g.font = upper ? 'bold 48px Arial, sans-serif' : 'bold 51px Georgia, serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(text, 192, 51, 326);
      g.restore();
    });
    return B.toTexture(canvas);
  }

  // Curtain walls, punched windows, entrance doors and display cases. Each
  // cell holds a complete bay. Its night mask lights the interior behind
  // the mullions, keeping the metal and dark rooms unlit.
  function windowAtlas() {
    const r = RT.U.seeded(818);
    const size = quality.pbr ? 256 : 128;
    const [color, g] = B.canvas(size * 4, size * 4);
    const [light, glow] = B.canvas(512, 512);
    glow.fillStyle = '#000'; glow.fillRect(0, 0, 512, 512);
    g.scale(size / 256, size / 256); glow.scale(.5, .5);
    for (let i = 0; i < 16; i++) {
      for (const ctx of [g, glow]) {
        ctx.save(); ctx.translate(i % 4 * 256, Math.floor(i / 4) * 256);
        ctx.beginPath(); ctx.rect(0, 0, 256, 256); ctx.clip();
      }
      function rect(x, y, w, h, fill, lit = '#000') {
        g.fillStyle = fill; g.fillRect(x, y, w, h);
        glow.fillStyle = lit; glow.fillRect(x, y, w, h);
      }
      const shades = g.createLinearGradient(0, 0, 0, 256);
      shades.addColorStop(0, '#1d2932'); shades.addColorStop(.22, '#57707f');
      shades.addColorStop(.85, '#313e4b'); shades.addColorStop(1, '#202832');
      rect(0, 0, 256, 256, shades, ['#222', '#dec6a2', '#555', '#111', '#000', '#8a7767'][i % 6]);
      if (i < 10) {
        // Fixtures and the darker lower edge of the room sit behind blinds.
        const tint = i % 3 ? '#1b252f' : '#273743';
        rect(4, 189, 248, 50, tint, '#2b221d');
        if (i % 2) {
          rect(60, 169, 173, 20, '#283341', '#44362a');
          rect(50, 163, 195, 7, '#4b5252', '#71543c');
          rect(145, 128, 53, 34, tint, '#1c1611');
        }
        const blind = [0, 0, 45, 89, 180, 28, 150, 0, 55, 0][i];
        if (blind) {
          rect(4, 0, 248, blind, '#888c88', '#34312e');
          for (let j = 6; j < blind; j += 5) rect(4, j, 248, 1.5, '#585d62', '#272421');
          rect(4, blind, 248, 4, '#464846');
        }
        if (i % 3 === 1) rect(25, 26, 65, 5, '#dacdac', '#fff');
        if (i < 6) {
          rect(0, 219, 256, 37, '#415465');
          rect(0, 219, 256, 4, '#263946');
        } else {
          rect(0, 2, 25, 252, '#807f79', '#342c26');
          rect(231, 2, 25, 252, '#797a76', '#342c26');
        }
      } else {
        rect(0, 0, 256, 256, '#302e2e', '#342d22');
        rect(6, 12, 244, 189, '#69584a', '#615248');
        for (let x = 18; x < 250; x += 40) rect(x, 12, 3, 186, '#4c423e', '#231c16');
        if (i === 12) {
          const stock = ['#c38549', '#717d7b', '#e3c38c', '#84463d', '#394b50', '#af9a71'];
          for (let j = 0; j < 3; j++) {
            const y = 109 + j * 37;
            for (let x = 16; x < 232; x += 11) {
              const h = 12 + r() * 21;
              rect(x, y - h, 9, h, stock[Math.floor(r() * stock.length)], '#483524');
            }
            rect(11, y, 234, 5, '#bea37c', '#ad865a');
          }
        } else if (i === 15 || i === 10) {
          // Slatted lobby walls with glimpses of lit hallways.
          rect(4, 8, 248, 191, '#2a3438', '#1e1917');
          rect(68, 58, 124, 133, '#4a5052', '#573931');
          rect(84, 71, 88, 110, '#30363c', '#25191c');
          for (let x = 0; x < 255; x += 8) {
            if (x > (i === 15 ? 35 : 100) && x < (i === 15 ? 185 : 246)) continue;
            rect(x, 47, 5, 154, '#966f52', '#57412c');
          }
          rect(70, 161, 186, 43, '#453d35', '#1e1915');
          rect(64, 154, 192, 8, '#d7c6a4', '#ba9e70');
          rect(115, 128, 44, 22, '#232a31');
          rect(134, 150, 6, 4, '#232a31');
        } else if (i === 14) {
          // A row of hanging foliage.
          for (let x=31; x<252; x+=47) {
            const y = 95 + 57 * r();
            rect(x, 8, 1.8, y-8, '#171f22');
            rect(x-13, y, 26, 21, '#c9976b', '#886049');
            for (let j = 0; j < 20; j++) {
              g.fillStyle = j%2 ? '#687748' : '#344735';
              g.beginPath(); g.ellipse(x-19+38*r(), y-r()*29, 5, 14, r()*3, 0, 6.29); g.fill();
            }
          }
        } else {
          rect(36, 76, 76, 54, '#cab292', '#a68d6d');
          rect(40, 80, 68, 46, i === 13 ? '#648185' : '#8c5740', '#4b4034');
          rect(22, 159, 168, 40, '#3b3230', '#19110f');
          rect(20, 152, 176, 7, '#c29a72', '#ab8b69');
          for (const x of [154, 221]) {
            rect(x - 8, 163, 16, 37, '#a4644a', '#482d23');
            for (let j = 0; j < 14; j++) {
              g.beginPath(); g.ellipse(x - 10 + 20*r(), 157 - 41*r(), 7, 15, r() - .5, 0, Math.PI*2);
              g.fillStyle = j % 2 ? '#516039' : '#374431'; g.fill();
            }
          }
        }
        rect(0, 199, 256, 57, '#776756', '#554639');
        for (const x of i === 10 || i === 15 ? [78] : [54, 200]) {
          rect(x, 0, 2, 64, '#272423'); rect(x - 14, 61, 30, 7, '#ccb482', '#ffa');
          rect(x - 11, 68, 24, 4, '#fff5bc', '#fff');
        }
      }
      const frame = i < 6 ? '#829098' : i < 10 ? '#c3bcb0' : '#2b353d';
      const edge = i < 6 ? 5 : 8;
      for (const x of [0, 128 - edge / 2, 256 - edge]) rect(x, 0, edge, 256, frame);
      for (const y of [0, i < 6 ? 49 : i < 10 ? 93 : 41, 256-edge]) rect(0, y, 256, edge, frame);
      if (i === 11) {
        rect(0, 223, 256, 33, '#303638');
        for (const x of [111, 140]) rect(x, 124, 5, 53, '#d1ac77', '#785834');
      }
      g.restore(); glow.restore();
    }
    return { map: B.toTexture(color), emissiveMap: B.toTexture(light) };
  }

  // A continuous row across the street, projected onto the glass as if it
  // were 19 m away. The reflected buildings slide as the driver passes.
  function skyline() {
    const [c, g] = B.canvas(1024, 512);
    const r = RT.U.seeded(574);
    const sky = g.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#5385ad'); sky.addColorStop(.69, '#d8e8e8');
    sky.addColorStop(.75, '#555f65'); sky.addColorStop(1, '#282c32');
    g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 12; i++) {
      const x = i * 86, roof = Math.floor(130 + r() * 203);
      g.fillStyle = i % 2 ? '#465768' : '#636e77'; g.fillRect(x, roof, 86, 382 - roof);
      g.fillRect(x + 33, roof - 6, 23, 7);
      for (let y = roof + 8; y < 365; y += 17) for (let j = 6; j < 80; j += 13) {
        g.fillStyle = r() > .95 ? '#ac9a84' : '#35404d'; g.fillRect(x+j, y, 7, 11);
      }
      g.fillStyle = '#272f36'; g.fillRect(x, 370, 86, 12);
    }
    for (let i = 0; i < 23; i++) {
      const x = r() * 1024;
      g.fillStyle = '#35403d'; g.fillRect(x, 346, 2, 36);
      for (let j = 0; j < 14; j++) {
        g.fillStyle = j % 2 ? '#425449' : '#344642';
        g.beginPath(); g.arc(x + (r()-.5)*30, 348-r()*15, 7+r()*7, 0, Math.PI*2); g.fill();
      }
    }
    const reflection = B.toTexture(c);
    reflection.wrapS = T.RepeatWrapping;
    return reflection;
  }

  function glassMaterial() {
    const mat = B.M({ vertexColors: true, ...windowAtlas(), emissive: 0xffbf7c, emissiveIntensity: .08 },
      { roughness: .24, metalness: .17 });
    const panorama = skyline();
    if(glazing) {
      // Keep the street-level displays visible. Upstairs, the glass reflects
      // the opposite skyline and a few rooms light up in the evening.
      glazing.onBeforeCompile=shader=>{
        shader.uniforms.shopSky={value:panorama};
        shader.uniforms.shopDusk=dusk;
        const varying='varying vec3 shopPosition,shopNormal;\n';
        shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          shopPosition=(modelMatrix*vec4(position,1.)).xyz;
          shopNormal=normalize(mat3(modelMatrix)*normal);
        `);
        shader.fragmentShader=varying+'uniform sampler2D shopSky; uniform float shopDusk;\n'+
          shader.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 viewRay=normalize(shopPosition-cameraPosition);
            vec3 refl=reflect(viewRay,shopNormal);
            vec3 samplePt=shopPosition+refl*(22./max(.16,abs(dot(shopNormal,refl))));
            float side=dot(samplePt.xz,vec2(shopNormal.z,-shopNormal.x));
            vec3 street=texture2D(shopSky,vec2(side/112.,.25+samplePt.y/65.)).rgb;
            float upper=step(4.,shopPosition.y);
            float pane=sin(floor(shopPosition.y/3.5)*42.+floor((shopPosition.x+shopPosition.z+1.7)/3.42)*51.76);
            vec3 tint=mix(vec3(.68,.94,1.25),vec3(1.2,.69,.54),shopDusk);
            outgoingLight=outgoingLight*vec3(.11,.19,.24)+street*tint*(.54+upper*.37);
            outgoingLight+=upper*shopDusk*step(.47,pane)*vec3(.62,.29,.075);
            diffuseColor.a=mix(.23+.16*abs(dot(refl.xz,shopNormal.zx)),.86-.28*shopDusk,upper);
            #include <opaque_fragment>
          `);
      };
    }
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.reflectionStrip = { value: panorama };
      shader.uniforms.sundown = dusk;
      const varying = 'varying vec3 panePosition, paneNormal;\n';
      shader.vertexShader = varying + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n panePosition = position; paneNormal = normal;');
      shader.fragmentShader = varying + 'uniform sampler2D reflectionStrip; uniform float sundown;\n'
        + shader.fragmentShader.replace('#include <opaque_fragment>', `
          vec3 eye = panePosition - cameraPosition;
          float facing = max(-dot(eye, paneNormal), 0.15);
          vec3 projection = panePosition + eye * (19.0 / facing);
          float along = dot(projection.xz, vec2(paneNormal.z, -paneNormal.x));
          vec2 strip = vec2(along / 156.0, 0.25 + projection.y / 78.0);
          vec3 reflection = texture2D(reflectionStrip, strip).rgb;
          float edge = 1.0 - clamp(facing / length(eye), 0., 1.);
          reflection *= mix(vec3(.76, .88, 1.), vec3(1., .59, .34), sundown);
          outgoingLight += reflection * (.17 + .34 * edge * edge) * vColor.rgb;
          #include <opaque_fragment>`);
    };
    return mat;
  }

  // Local facade coordinates are right, up, out. Cut to a whole number
  // of bays so windows and doorways never wrap around building corners.
  function elevation(x, z, w, d, dir) {
    const { x: nx, z: nz } = RT.U.DIRS[dir];
    const width = nx ? d : w;
    const offset = (nx ? w : d) / 2;
    const point = (u, y, out) => [x + nx * (offset + out) + nz*u, y, z + nz * (offset + out) - nx*u];
    function panel(batch, u, y, out, span, h, color, slot) {
      const a = u-span/2, b = u+span/2;
      const p = point(a, y, out), q = point(b, y, out), r = point(b, y+h, out), s = point(a, y+h, out);
      let uv;
      if (slot !== undefined) {
        const rows = batch === glass ? 4 : 8;
        const x0 = (slot % 4 + .008) / 4, x1 = x0 + .984/4;
        const y1 = 1 - (Math.floor(slot / 4) + .012) / rows, y0 = y1 - .976/rows;
        uv = [[x0,y0], [x1,y0], [x1,y1], [x0,y0], [x1,y1], [x0,y1]];
      }
      batch.addTris([p,q,r,p,r,s], color, uv, [ .77, .77, 1, .77, 1, 1 ]);
    }
    function bar(u, y, out, span, h, depth, color) {
      // The back is inside the wall. Horizontal trim needs a top and
      // underside, vertical trim needs its left and right returns.
      const a = u-span/2, b = u+span/2, back = out-depth/2, front = out+depth/2;
      panel(trim, u, y, front, span, h, color);
      if (span > h) {
        const p = point(a,y+h,front), q = point(b,y+h,front), r = point(b,y+h,back), s = point(a,y+h,back);
        const l = point(a,y,front), m = point(b,y,front), n = point(b,y,back), o = point(a,y,back);
        trim.addTris([p,q,r,p,r,s, l,n,m,l,o,n], color);
        if (depth > .25) trim.addTris([l,p,s,l,s,o,m,n,r,m,r,q], color);
      } else {
        for (const k of [-1, 1]) {
          const pos = u + k*span/2;
          const l = point(pos,y,out+k*depth/2), m = point(pos,y,out-k*depth/2);
          const n = point(pos,y+h,out-k*depth/2), o = point(pos,y+h,out+k*depth/2);
          trim.addTris([l,m,n,l,n,o], color);
        }
      }
    }
    return { width, point, panel, bar, dir };
  }
  const sides = (x, z, w, d) => ['N','E','S','W'].map((dir) => elevation(x, z, w, d, dir));

  function canvasAwning(side, span, color, stripes) {
    const { point } = side;
    const n = stripes ? Math.floor(span / .68)*2+1 : 1;
    for (let i = 0; i < n; i++) {
      const left = span * (i/n - .5), right = span * ((i+1)/n - .5);
      const a = point(left, 2.94, 1.66), b = point(right, 2.94, 1.66);
      const c = point(right, 3.42, .1), d = point(left, 3.42, .1);
      const e = point(left, 2.69, 1.66), f = point(right, 2.69, 1.66);
      const fabric = i % 2 ? pale : color;
      trim.addTris([a,b,c,a,c,d,e,f,b,e,b,a], fabric);
      // A visible underside as well as a sunlit top.
      trim.addTris([a,c,b,a,d,c], fabric, null, [.7,.7,.7,.7,.7,.7]);
      if (!i) trim.addTris([d,point(left,2.94,.1),a], fabric);
      if (i === n-1) trim.addTris([c,b,point(right,2.94,.1)], fabric);
    }
  }

  function balcony(side, u, y, span) {
    // Narrow iron galleries above the canvas awnings. The floor projects
    // far enough to cast a shadow across the display glass below.
    const { bar, point } = side;
    bar(u, y, .54, span, .13, 1.12, iron);
    bar(u, y+.98, 1.055, span, .065, .065, iron);
    bar(u, y+.36, 1.055, span, .044, .044, iron);
    const posts = Math.round(span / .27);
    for (let i=0; i<=posts; i++) {
      const x = u + span * (i/posts-.5);
      side.panel(trim, x, y+.12, 1.05, .045, .88, iron);
    }
    for (const x of [u-span/2, u+span/2]) {
      const [cx,,cz] = point(x,y+.98,.54);
      const alongX = side.dir === 'E' || side.dir === 'W';
      trim.box(cx, y+.98, cz, alongX ? 1 : .07, .065, alongX ? .07 : 1, iron);
      bar(x, y+.08, 1.05, .075, .93, .075, iron);
      bar(x, y+.08, .54, .06, .93, .06, iron);
    }
  }

  function streetLevel(side, id, office, entrance) {
    const { width, bar, panel } = side;
    const frame = signColor(id);
    const span = width - .66, cols = 2 * Math.floor(span / 7) + 1, bay = span / cols;
    bar(0, .17, .1, width, .27, .24, iron);
    bar(0, 3.24, .1, width, 1.04, .28, frame);
    bar(0, 4.25, .14, width, .07, .34, bronze);
    for (let k = 0; k < cols; k++) {
      const u = (k - (cols-1)/2) * bay;
      const door = !u && entrance;
      const base = door ? .2 : .44;
      const slot = door ? 11 : office ? [10, 2, 15, 14, 3, 13][(k+id)%6] : 12 + (id + k) % 3;
      panel(glass, u, base, .025, bay, 3.25-base, office ? 0xdbe3eb : 0xffffff, slot);
      bar(u-bay/2, .16, .095, .13, 3.12, .23, frame);
    }
    bar(span/2, .16, .095, .13, 3.12, .23, frame);
    for (const sign of [-1, 1]) bar(sign*(width/2-.18), .16, .16, .36, 4.12, .38, office ? pale : frame);
    if (!entrance) return;
    const signW = office ? 4.65 : Math.min(5.1, width-2);
    const canopy = office || (id % 4 === 3);
    if (canopy) {
      const span = office ? 7.3 : width - 1;
      bar(0, 3.05, 1.02, span, .25, 2.08, frame);
      bar(0, 3.25, 1.02, span+.06, .06, 2.13, bronze);
    } else canvasAwning(side, width - .98, frame, id % 3 === 1);
    panel(lettering, 0, 3.4, .26, signW, .82, 0xffffff, id);
    if (!office && id % 3 === 0) {
      // Double-sided blade signs are readable from the lane on approach.
      const u = width / 2 - .82;
      bar(u, 4.12, 1, .084, .08, 2, iron);
      bar(u, 3.53, 1.14, .13, .6, 1.62, frame);
      const [cx,,cz] = side.point(u, 0, 1.14);
      const dirs = side.dir === 'N' || side.dir === 'S' ? ['W','E'] : ['N','S'];
      for (const dir of dirs) elevation(cx, cz, .15, .15, dir).panel(lettering, 0, 3.57, 0, 1.61, .51, 0xffffff, id);
    }
    if (office) {
      for (let i = 1; i < cols; i+=2) {
        const u = (i-cols/2)*bay;
        if (Math.abs(u) < signW*.5 + .46) continue;
        const stone = [pale, bronze, 0xadbbc0, 0xb59981][id%4];
        bar(u, .2, .28, .49, 4.08, .5, stone);
        bar(u, .2, .28, .55, .46, .53, iron);
      }
    }
  }

  function masonryWindows(side, start, floors, office, gallery = false) {
    const { width, bar, panel } = side;
    const cols = Math.max(2, Math.round(width / 3.5));
    const pitch = width / cols, span = pitch * (office ? .62 : .51);
    const height = 3.45;
    for (let i = 0; i < cols; i++) {
      const u = (i + .5) * pitch - width / 2;
      for (let j = 0; j < floors; j++) {
        const base = start + j * height + .68;
        panel(glass, u, base, .026, span, 2.16, 0xf7f9fc, 6 + Math.floor(random()*4));
        // Projecting stonework on the floors seen from the sidewalk.
        if (j < (quality.pbr ? 2 : 1)) {
          bar(u, base-.11, .075, span+.24, .13, .21, pale);
          bar(u, base+2.15, .045, span+.23, .17, .14, office ? 0xc8b397 : pale);
        }
      }
    }
    if (office) for (let i = 0; i <= cols; i+=2) {
      bar(i*pitch - width/2 + (i===0 ? .24 : i===cols ? -.24 : 0), start, .09, .48, height*floors, .26, 0xb99676);
    }
    if (gallery) {
      const center = (1 - cols%2) * pitch/2;
      balcony(side, center, start+.51, pitch*.86);
      if (floors > 1) balcony(side, center, start+height+.51, pitch*.86);
    }
  }

  function cornice(cx, cz, w, d, top, color) {
    trim.box(cx, top-.27, cz, w+.21, .3, d+.21, color);
    trim.box(cx, top+.03, cz, w+.54, .11, d+.54, pale, { top: 0x626162 });
  }

  function shop(lot) {
    const x = (lot.x0+lot.x1)/2, z = (lot.z0+lot.z1)/2;
    const w = lot.x1-lot.x0-.68, d = lot.z1-lot.z0-.68;
    const id = storefronts[shopIndex++ % storefronts.length];
    const floors = pick([1,1,2,2,2,3]), top = 4.46 + 3.45*floors;
    const wall = pick(masonry);
    skylineBlocks.push([x,z,w,d,top,wall]);
    brick.box(x, .16, z, w, top-.16, d, wall, { tileU: 2.15, tileV: 2.15, ao: .36 });
    trim.box(x, 4.3, z, w+.37, .15, d+.37, pale);
    cornice(x,z,w,d,top, signColor(id));
    for (const side of sides(x,z,w,d)) {
      const front = side.dir === lot.face;
      const [px,,pz] = side.point(0,0,5);
      const facingStreet = front || map.isDrivable(px,pz);
      if (facingStreet) streetLevel(side, id, false, front);
      if (facingStreet || side.dir === RT.U.OPPOSITE[lot.face]) masonryWindows(side, 4.46, floors, false, front && id%2===1);
    }
    if (id % 3 === 0) trim.box(x+w*.26, top, z+d*.25, .89, 1.77, .8, wall);
  }

  function curtain(side, base, floors, style, tint, fins) {
    const { width, bar, panel } = side;
    const cols = Math.round(width / 3.25), bay = width / cols;
    for (let i = 0; i < cols; i++) {
      const u = (i+.5)*bay-width/2;
      for (let j = 0; j < floors; j++) {
        const slot = Math.floor(random()*6);
        panel(glass, u, base + j*3.55, .015, bay, 3.55, tint, slot);
      }
    }
    const vertical = style === 'stone';
    const count = vertical ? cols : Math.round(cols/3);
    for (let i = 0; i <= count; i++) {
      const u = (i/count-.5) * (width-.34);
      const cap = vertical ? 1.1 + (i % 2) * .68 : .28;
      bar(u, base, .14, vertical ? .68 : .22, 3.55*floors + cap, .38, fins);
    }
    for (let i = 1; i <= floors; i++) {
      if (vertical && i !== floors && i%4) continue;
      bar(0, base+i*3.55-.22, .09, width, .23, .21, vertical ? bronze : fins);
    }
  }

  function rooftop(x, z, w, d, top, historic) {
    if (historic) {
      // Riveted tank with two iron hoops, a pitched cap and supporting legs.
      const tx = x + w * .19;
      for (const dx of [-1.1,1.1]) for (const dz of [-1.1,1.1]) {
        trim.box(tx+dx, top, z+dz, .17, 2.5, .17, iron);
      }
      trim.cyl(tx, top+2.45, z, 1.84, 3.55, 0x996044, 14);
      for (const h of [2.7, 5.7]) trim.cyl(tx, top+h, z, 1.88, .12, iron, 14);
      trim.cyl(tx, top+6, z, 2.06, .94, iron, 14, .06);
    } else {
      trim.box(x, top, z, w*.44, 1.9, d*.38, 0x7c858a);
      trim.box(x, top+1.9, z, w*.44+.2, .18, d*.38+.2, iron);
      if (top > 45) {
        trim.cyl(x, top+2, z, .35, 8.6, 0x85919c, 6, .075);
        trim.cyl(x, top+10.6, z, .085, 4.1, 0xcac9bd, 5, .032);
      }
    }
  }

  function tower(x0, z0, x1, z1) {
    const x = (x1+x0)/2, z = (z1+z0)/2;
    let w = x1-x0, d = z1-z0;
    const id = offices[towerIndex++ % offices.length];
    const style = pick(['stone','brick','curtain','curtain','brick']);
    const wall = pick(masonry), fins = pick([0xe6ddcb, 0xb6c2c5, 0x475c60, 0xc2a47b]);
    const tint = pick([0xc5ecff, 0xcae8dc, 0xeef4ff, 0xc8dbf7]);
    const historic = style === 'brick';
    const floors = historic ? pick([3,4,5,7]) : pick([5,7,9,10,12,15]);
    const tall = floors >= 9, storey = historic ? 3.45 : 3.55;
    // The arcade stays at grade. Only sides facing a street get a marquee.
    solid.box(x, .18, z, w, 4.27, d, iron);
    for (const side of sides(x,z,w,d)) {
      const [px,,pz] = side.point(0,0,6);
      if (map.isDrivable(px,pz)) streetLevel(side, id, true, true);
      else {
        const cols = Math.round(side.width/4);
        const span = (side.width-.4)/cols;
        for (let k = 0; k < cols; k++) side.panel(glass, (k-(cols-1)/2)*span, .44, .018, span, 3.26, tint, k%5);
      }
    }
    trim.box(x, 4.32, z, w+.68, .24, d+.68, historic ? pale : fins);
    let top = 4.56;
    const tiers = tall ? [3, floors-5, 2] : historic || floors===5 ? [floors] : [4, floors-4];
    for (const count of tiers) {
      const height = count*storey;
      skylineBlocks.push([x,z,w,d,height,historic?wall:0x758eac,top]);
      if (historic) brick.box(x, top, z, w, height, d, wall, { tileU: 2.15, tileV: 2.15, ao: .22 });
      else solid.box(x, top, z, w, height, d, iron);
      for (const side of sides(x,z,w,d)) {
        if (historic) {
          const [px,,pz] = side.point(0,0,6);
          masonryWindows(side, top, count, true, id%3===0 && map.isDrivable(px,pz));
        }
        else curtain(side, top, count, style, tint, style === 'stone' ? pale : fins);
      }
      top += height;
      if (historic) cornice(x,z,w,d,top, wall);
      else trim.box(x, top, z, w+.24, .42, d+.24, fins, { top: 0x52606b });
      top += historic ? .14 : .42;
      w *= .78; d *= .78;
    }
    rooftop(x,z,w,d,top,historic && id%2===0);
  }

  let paneMat, signMat;
  function finish() {
    paneMat = glassMaterial();
    const signs = signAtlas();
    signMat = B.M({ map: signs, emissiveMap: signs, emissive: 0xffe0b5, emissiveIntensity: .28 });
    const maple = RT.ASSETS?.maple;
    const masonryTexture = maple?.textures.painted_brick_color || B.concreteTexture();
    const wallMat = B.M({ vertexColors: true, map: masonryTexture },
      maple ? { normalMap: maple.textures.brick_normal, normalScale: new T.Vector2(.56,.56) } : {});
    function mount(batch, material, casts, name) {
      if (!batch.pos.length) return;
      const mesh = batch.build(material);
      mesh.name = name; mesh.receiveShadow = true;
      mesh.castShadow = quality.shadows && casts;
      scene.add(mesh);
      // Release construction buffers. Three.js owns the typed arrays.
      batch.pos = batch.nor = batch.uv = batch.col = null;
    }
    mount(brick, wallMat, true, 'Commercial masonry');
    mount(trim, B.M({ vertexColors: true }, { roughness: .67 }), true, 'Architectural details');
    mount(glass, paneMat, false, 'Commercial windows');
    mount(lettering, signMat, false, 'Shop and office names');
  }
  function setDusk(f) {
    dusk.value = f;
    paneMat.emissiveIntensity = .08 + f*.97;
    signMat.emissiveIntensity = .28 + f*.86;
  }
  return { shop, tower, finish, setDusk, skylineBlocks };
};
