/* Distance-driven Blender walks, sidewalk paths and wardrobe. */
RT.createPedestrians = function (scene, map, quality) {
  const T = THREE, U = RT.U, B = RT.Build;
  const count = quality.traffic >= 16 ? 60 : quality.traffic >= 12 ? 40 : 24;
  const reach = quality.traffic >= 16 ? 105 : quality.traffic >= 12 ? 86 : 61;
  const rnd = U.seeded(4242);
  const loops = map.blocks.filter(b => b.type !== 'office').map(makeLoop);
  const maple = loops.find(path => path.special);
  const looks = new Map();
  for (const root of RT.ASSETS?.people?.children || []) {
    const clip = RT.ASSETS.peopleClips.find(a => a.name === root.userData.walkClip);
    const stride = root.userData.strideMeters;
    if (!clip || !(stride > 0)) continue;
    const materials = new Map();
    root.traverse(mesh => {
      if (!mesh.isSkinnedMesh || materials.has(mesh.material)) return;
      const source = mesh.material;
      if (source.map) source.map.anisotropy = quality.pbr ? 4 : 2;
      materials.set(source, B.M({
        map: source.map, color: source.color, alphaTest: source.alphaTest || 0.42,
        side: source.side, vertexColors: true,
      }, { roughness: 0.84 }));
    });
    if (materials.size) looks.set(root.name, { root, clip, stride, materials });
  }
  const defaultLook = looks.values().next().value;
  if (!defaultLook) return { update() {}, step() {}, active: 0, riggedLooks: 0 };

  // Each row begins with the base dye of the baked shirt, followed by local variants.
  const wardrobe = {
    denim:      [0xb5bbac, 0xc2693f, 0x4a7583, 0xb5bbac, 0x4d665a],
    bookshop:   [0xa98a50, 0xe2ab48, 0x406e78, 0xb54f43, 0xede1bb],
    navy:       [0x43566d, 0x37536c, 0x5c7374, 0x6c373f, 0x988562],
    runner:     [0x476a60, 0x397364, 0xa65a60, 0x425682, 0xca8553],
    market:     [0x984641, 0x984641, 0x464f60, 0x624532, 0x7b5350],
    terracotta: [0xa56258, 0xa85143, 0x478382, 0xbd8333, 0x6c6081],
  };
  const styles = Object.keys(wardrobe);
  const caps = {navy:[1.773,0.051],runner:[1.578,0.041],market:[1.663,0.044]};
  const clothes = new Map(), gear = new Map(), people = [];
  const priority = ['school', 'plaza', 'park', 'downtown', 'shops', 'homes'];
  const districts = priority.flatMap(type => U.shuffle(loops.filter(l => l !== maple && l.block.type === type), rnd));

  // Spread people across the route instead of randomly clustering them on one block.
  // Each block has a walking direction and pace. Companions share motion, not a gait phase.
  if (maple) {
    maple.dir = -1;
    place(maple, 0.30, true);
    place(maple, 0.63, false);
    if (quality.pbr) place(maple, 0.06, false);
  }
  for (let i = 0; people.length < count; i++) {
    const path = districts[i % districts.length];
    const friends = (i % 5 === 0 || path.block.type === 'plaza') && people.length + 1 < count;
    place(path, null, friends);
  }
  // These small groups occupy the furniture strip or a paved forecourt,
  // outside both the walking lane and the protected crossing paths.
  const neighbors=[];
  function stay(x,z,y,facing,style,variant,activity,phase) {
    const look=looks.get('walker_'+style)||defaultLook;
    neighbors.push({x,z,y,facing,style,variant,look,activity,glance:phase,phase:0,scale:1});
  }
  if (maple) {
    stay(-93.1,38.32,.18,1.25,'market',0,'coffee',0);
    stay(-91.78,38.35,.18,-1.23,'terracotta',2,'chat',Math.PI);
    stay(-76.7,35.25,.18,2.76,'denim',1,'window',2.4);
  }
  stay(-6.8,-213.4,.2,1.94,'denim',2,'chat',.5);
  stay(-5.42,-213.6,.2,-1.92,'bookshop',1,'chat',Math.PI+.5);
  stay(3.85,-214.28,.204,2.87,'navy',2,'wave',1.4);
  stay(-34.8,-5.6,.2,-.53,'bookshop',2,'chat',1.3);
  stay(-35.6,-4.38,.2,-2.97,'market',1,'coffee',Math.PI+1.3);
  stay(96.85,146.7,.187,-2.28,'navy',0,'wave',4.2);
  stay(135.8,154,.42,2.98,'runner',0,'chat',2);
  stay(135.3,152.7,.42,.33,'terracotta',3,'chat',Math.PI+2);
  // A second pair along the long return leg gives the far sidewalk some life.
  stay(-50.55,-96,.2,-.3,'denim',0,'chat',4);
  stay(-50.54,-94.65,.2,-2.8,'navy',0,'coffee',4+Math.PI);
  const events = RT.createCrossings?.(scene, map) || { actors: [], step() {} };
  for (const actor of events.actors) {
    actor.look = looks.get('walker_' + actor.style) || defaultLook;
    actor.glance = rnd() * 8;
  }
  const shadows = makeContactShadows();
  const matrix = new T.Matrix4(), rotation = new T.Quaternion();
  const up = new T.Vector3(0, 1, 0), position = new T.Vector3(), scale = new T.Vector3();
  let active = 0, clock = 0;

  function place(path, frontage, friends) {
    const start = frontage === null ? path.start : path.south.end - path.south.length * frontage;
    path.start = (path.start + path.length * 0.382) % path.length;
    for (const side of friends ? [-1, 1] : [0]) {
      const index = people.length;
      const style = styles[index % styles.length], variant = Math.floor(index / styles.length) % 4;
      const look = looks.get('walker_' + style) || defaultLook;
      people.push({
        path, d: start + side * 0.43, dir: path.dir, travel: 0,
        offset: side ? side * 0.38 : (rnd() - 0.5) * 0.42,
        phase: rnd(), scale: 0.964 + rnd() * 0.072, side, style, variant,
        glance: rnd() * 8, look, visual: null,
      });
    }
  }

  // The outer edges carry lamps, trees, bins and benches. Round the cutbacks
  // inside the sidewalk and pass on the shop side of Maple's wider planting strip.
  function makeLoop(block) {
    const { x0, z0, x1, z1 } = block;
    const special = Boolean(RT.ASSETS?.maple && block.bi === 1 && block.bj === 2);
    const points = [];
    const v = (x, z) => new T.Vector2(x, z);
    const bend = special
      ? new T.CubicBezierCurve(v(9,4.06), v(6,4.06), v(4.48,3.13), v(3.7,3.7)).getPoints(12)
          .concat(new T.CubicBezierCurve(v(3.7,3.7), v(3.06,4.17), v(2.7,5), v(2.7,7)).getPoints(10).slice(1))
      : new T.QuadraticBezierCurve(v(6.75,2.7), v(2.7,2.7), v(2.7,6.75)).getPoints(18);
    function corner(x, z, sx, sz, reverse) {
      for (const a of reverse ? bend.slice().reverse() : bend) points.push([x + sx * a.x, z + sz * a.y]);
    }
    corner(x0, z0, 1, 1, true);
    corner(x1, z0, -1, 1, false);
    corner(x1, z1, -1, -1, true);
    corner(x0, z1, 1, -1, false);
    let distance = 0;
    const segments = points.map(([x, z], i) => {
      const [nextX, nextZ] = points[(i + 1) % points.length];
      const dx = nextX - x, dz = nextZ - z, length = Math.hypot(dx, dz);
      distance += length;
      return { x, z, dx: dx / length, dz: dz / length, length, end: distance };
    });
    const south = segments.find(s => s.dx === -1 && s.length > 10);
    return { block, special, segments, length: distance, south, start: rnd() * distance,
      dir: rnd() < 0.5 ? 1 : -1, pace: 0.98 + rnd() * 0.24, phase: rnd() * 6.28 };
  }

  function point(path, distance, offset = 0) {
    const d = ((distance % path.length) + path.length) % path.length;
    let lo = 0, hi = path.segments.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (path.segments[mid].end <= d) lo = mid + 1; else hi = mid;
    }
    const s = path.segments[lo], step = d - (s.end - s.length);
    // Walk in single file through narrow corners. Separate again on the straight.
    const spread = U.clamp(Math.min(step, s.length - step) / 3.5, 0, 1);
    const ease = spread * spread * (3 - 2 * spread);
    const lane = offset * ease * (path.special ? 0.9 : 1);
    // Companions fall in beside each other once the full path is clear.
    const along = Math.abs(offset) > 0.3 ? step - Math.sign(offset) * ease * 0.21 : step;
    return [s.x + s.dx * along - s.dz * lane, s.z + s.dz * along + s.dx * lane];
  }

  function ground(path, x, z) {
    const b = path.block;
    const du = Math.min(x - b.x0, b.x1 - x), dv = Math.min(z - b.z0, b.z1 - z);
    const cut = map.CORNER;
    if (!path.special) {
      const intoCorner = U.clamp((Math.min(du, dv) - cut) / 0.21, 0, 1);
      const drop = b.type === 'shops' ? 0.03 : ['homes', 'school', 'park'].includes(b.type) ? 0.04 : 0;
      return 0.20 - intoCorner * drop;
    }
    // Sample the curb ramp envelope used by the Maple Street Blender pavement.
    if (du <= cut && dv <= cut) return 0.047;
    const inside = Math.max(0, Math.min(dv <= cut ? du - cut : du, du <= cut ? dv - cut : dv));
    const near = U.clamp((cut + 1.6 - Math.max(du, dv)) / 1.6, 0, 1);
    return 0.18 - (0.18 - 0.047) * near * Math.max(0, 1 - inside / 1.65);
  }

  // Share the original UV, skinning and mesh buffers. Only the garment tint varies.
  function outfit(source, person) {
    const key = source.uuid + ':' + (person.officer ? 'patrol' : person.variant);
    if (clothes.has(key)) return clothes.get(key);
    const geo = new T.BufferGeometry().setIndex(source.index);
    for (const [name, attr] of Object.entries(source.attributes)) geo.setAttribute(name, attr);
    const { uv, position } = geo.attributes;
    const fitCap = person.style === 'navy' && person.variant < 2;
    // The swept-up fringe on this rig otherwise protrudes through the cap.
    // Compress just the hair above the band. Keep the base rig untouched.
    if (fitCap) {
      const vertices = position.clone(), [band, center] = caps.navy;
      for (let i = 0; i < vertices.count; i++) {
        if (uv.getX(i) >= 0.5 || uv.getY(i) <= 0.5 || position.getY(i) < band) continue;
        const x = position.getX(i), y = position.getY(i)-band, z = position.getZ(i)-center;
        const f = Math.max(1, Math.hypot(x/0.09,y/0.095,z/0.106));
        vertices.setXYZ(i, x/f, band+y/f, center+z/f);
      }
      geo.setAttribute('position', vertices);
    }
    if (person.style === 'runner') {
      // Tuck the lower edge of the torso just inside the waistband.
      const vertices = position.clone();
      for (let i = 0; i < vertices.count; i++) {
        if (uv.getX(i) < 0.5 || uv.getY(i) > 0.5 || position.getZ(i) < 0.04) continue;
        const depth = U.clamp((0.94 - position.getY(i)) / 0.06, 0, 1);
        if (depth && Math.abs(position.getX(i)) < 0.17) vertices.setZ(i, position.getZ(i) - depth * 0.008);
      }
      geo.setAttribute('position', vertices);
    }
    const colors = new Float32Array(3 * position.count).fill(1);
    const palette = wardrobe[person.style], base = new T.Color(palette[0]), dye = new T.Color(palette[1 + person.variant]);
    if (person.officer) dye.setHex(0x344e76);
    const pants = [1, 0.54, 0.76, 0.4][person.variant];
    for (let i = 0; i < position.count; i++) {
      // Atlas upper-left is clothing only. No skin, hair or eye color changes.
      if (uv.getX(i) >= 0.5 || uv.getY(i) >= 0.5) continue;
      const y = position.getY(i);
      const shirt = y > 1.09 || (person.style === 'market'
        ? y > 0.91 && uv.getY(i) > 0.21
        : uv.getY(i) < 0.21);
      if (shirt) {
        colors[i*3] = dye.r / base.r;
        colors[i*3+1] = dye.g / base.g;
        colors[i*3+2] = dye.b / base.b;
      } else if (person.officer) colors.set([.18,.35,.66],i*3);
      else colors.fill(pants, i*3, i*3+3);
    }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3));
    clothes.set(key, geo);
    return geo;
  }

  // Accessories are modeled in the character's rest pose and mounted to a bone.
  // One batched mesh per item, shared by everyone with the same fit.
  function accessory(style, variant) {
    const pack = style === 'denim' || style === 'navy' && variant === 2;
    const cap = !pack && (style === 'navy' || style === 'runner' || style === 'market' && variant === 1);
    const shades = style === 'market' && variant === 0;
    if ((!pack && !cap && !shades) || variant === 3) return null;
    const key = style + ':' + variant;
    if (gear.has(key)) return gear.get(key);
    const batch = new B.Batch(), dark = 0x222d38;
    const cloth = pack ? [0x253f51,0x8b4e30,0x486759][variant]
      : [0xb53f2f,0x274356,0x99704a][(variant + (style === 'runner' ? 1 : 0)) % 3];
    const thread = 0xe4b976;
    function add(geometry, color) { batch.addGeometry(geometry, new T.Matrix4(), color); geometry.dispose(); }
    function cord(points, radius, color) {
      const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
      add(new T.TubeGeometry(curve, points.length * 2, radius, 5), color);
    }
    if (pack) {
      const top = style === 'navy' ? 1.60 : 1.535;
      const pocket = (y, z, width, height, depth, color) => {
        // A bevel around the cloth panels softens the silhouette.
        const shape = new T.Shape();
        const x = width / 2, h = height / 2, r = 0.044;
        shape.moveTo(-x+r,-h).lineTo(x-r,-h).quadraticCurveTo(x,-h,x,-h+r).lineTo(x,h-r)
          .quadraticCurveTo(x,h,x-r,h).lineTo(-x+r,h).quadraticCurveTo(-x,h,-x,h-r).lineTo(-x,-h+r)
          .quadraticCurveTo(-x,-h,-x+r,-h);
        const g = new T.ExtrudeGeometry(shape, { depth, curveSegments: 3, bevelThickness: 0.017, bevelSize: 0.016, bevelSegments: 2 });
        add(g.translate(0,top+y,z), color);
      };
      pocket(-0.263,-0.255,0.278,0.40,0.153,cloth);
      pocket(-0.337,-0.292,0.234,0.144,0.032,cloth);
      batch.box(0,top-0.303,-0.31,0.228,0.012,0.006,dark);
      batch.box(-0.074,top-0.329,-0.315,0.013,0.036,0.007,thread);
      batch.box(0,top-0.17,-0.274,0.069,0.042,0.007,thread);
      cord([[-0.055,top-0.06,-0.144],[0,top-0.015,-0.158],[0.055,top-0.06,-0.144]],0.011,dark);
      for (const s of [-1,1]) {
        const strap = [[0.107,-0.10,-0.14],[0.129,0,0.005],[0.144,-0.059,0.116],
          [0.144,-0.172,0.154],[0.162,-0.305,0.121],[0.176,-0.391,0.03],[0.139,-0.43,-0.126]];
        cord(strap.map(([x,y,z]) => [s*x,top+y,z]),0.024,dark);
        batch.box(s*0.144,top-0.207,0.165,0.053,0.029,0.016,cloth);
      }
    } else if (shades) {
      for (const s of [-1,1]) {
        const lens = new T.SphereGeometry(1,14,7).scale(0.029,0.021,0.005)
          .rotateY(s * 0.18).translate(s*0.036,1.628,0.148);
        add(lens,0x232a30);
        cord([[s*0.061,1.634,0.144],[s*0.074,1.634,0.116],[s*0.082,1.633,0.05],[s*0.082,1.615,0.022]],0.0035,dark);
      }
      batch.box(0,1.634,0.154,0.025,0.006,0.005,dark);
    } else {
      const [y, z] = caps[style];
      add(new T.SphereGeometry(1,16,7,0,Math.PI*2,0,Math.PI*0.52)
        .scale(0.096,0.102,0.116).translate(0,y,z),cloth);
      add(new T.SphereGeometry(1,16,5).scale(0.091,0.007,0.064).rotateX(0.105).translate(0,y,z+0.126),cloth);
      add(new T.SphereGeometry(0.009,7,4).translate(0,y+0.101,z),dark);
      cord([[-0.014,y+0.046,z+0.105],[0,y+0.023,z+0.114],[0.014,y+0.046,z+0.105]],0.004,thread);
    }
    const item = batch.build(B.M({ vertexColors: true, side: T.DoubleSide }, { roughness: 0.91 }));
    item.name = pack ? 'Canvas daypack' : shades ? 'Sunglasses' : 'Ball cap';
    item.receiveShadow = item.castShadow = quality.shadows;
    item.matrixAutoUpdate = false;
    const fit = { item, joint: pack ? 'spine_03' : 'head' };
    gear.set(key, fit);
    return fit;
  }

  function copyActor(person) {
    const { look } = person;
    const root = look.root.clone(true);
    const copies = new Map(), sourceMeshes = [], feet = [];
    let head, item;
    function pair(source, clone) {
      copies.set(source, clone);
      if (source.isSkinnedMesh) sourceMeshes.push(source);
      source.children.forEach((child, i) => pair(child, clone.children[i]));
    }
    pair(look.root, root);
    for (const src of sourceMeshes) {
      const mesh = copies.get(src);
      const skeleton = new T.Skeleton(src.skeleton.bones.map(b => copies.get(b)), src.skeleton.boneInverses);
      mesh.geometry = outfit(src.geometry, person);
      mesh.bind(skeleton, src.bindMatrix);
      mesh.material = look.materials.get(src.material);
      mesh.receiveShadow = mesh.castShadow = quality.shadows;
      // Conservative envelope for all poses, including arm swing and caps.
      mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.95, 0), 1.15);
      const fit = accessory(person.style, person.variant);
      skeleton.bones.forEach((bone, i) => {
        // The loader suffixes duplicate bone names with the rig index.
        const name = bone.name.replace(/_[1-9]\d*$/, '');
        if (name === 'head') head = bone;
        if (name === 'ball_l' || name === 'ball_r') feet.push(bone);
        if (name === fit?.joint) {
          item = fit.item.clone();
          item.matrix.multiplyMatrices(skeleton.boneInverses[i], src.bindMatrix);
          bone.add(item);
        }
      });
    }
    const mixer = new T.AnimationMixer(root);
    const action = mixer.clipAction(look.clip).play();
    const visual={ root, mixer, action, head, base: head?.quaternion.clone(), feet, item };
    if(person.activity)visual.social=standingPose(visual,person);
    return visual;
  }

  // Blend two opposing footsteps into a planted stance on this particular
  // skeleton. Work in character space so the shorter and taller rigs use
  // the same gestures without stretching any bones.
  function standingPose({root,action,mixer},p) {
    const bones=[],byName={};
    let rig;
    root.traverse(o=>{
      if(o.isSkinnedMesh)rig=o.skeleton;
      if(!o.isBone)return;
      bones.push(o);byName[o.name.replace(/_[1-9]\d*$/,'')]=o;
    });
    action.time=0;mixer.update(0);root.updateMatrixWorld(true);
    const rest=bones.map(b=>[b.quaternion.clone(),b.position.clone()]);
    const bind=b=>rig.boneInverses[rig.bones.indexOf(b)].clone().invert();
    const floor=bind(byName.ball_l).elements[13];
    action.time=p.look.clip.duration*.5;mixer.update(0);
    for(const [i,b] of bones.entries()) {
      const [q,pos]=rest[i];
      b.quaternion.slerp(q,.5);b.position.lerp(pos,.5);
    }
    const {spine_03:chest,head,pelvis,ball_l:toe}=byName;
    const side=p.activity==='coffee'?'l':'r', sign=side==='l'?1:-1;
    const arm=byName['upperarm_'+side], elbow=byName['lowerarm_'+side], hand=byName['hand_'+side];
    const stand=q=>q.map(b=>b.quaternion.clone());
    const limbs=[arm,elbow,hand],base=stand(limbs),body=stand([chest,head]);
    function aim(b,x,y,z) {
      const q=b.getWorldQuaternion(new T.Quaternion());
      const dir=new T.Vector3(0,1,0).applyQuaternion(q);
      const rotation=new T.Quaternion().setFromUnitVectors(dir,new T.Vector3(x,y,z).normalize());
      const parent=b.parent.getWorldQuaternion(new T.Quaternion()).invert();
      b.quaternion.copy(parent.multiply(rotation).multiply(q));
    }
    // The walk clip rolls onto the toes. Restore a level sole and place
    // both ankles under the hips before blending the upper body.
    for(const [name,s] of [['l',1],['r',-1]]){
      const foot=byName['foot_'+name];
      aim(byName['thigh_'+name],s*.076,-1,.079+s*.078);
      aim(byName['calf_'+name],s*.01,-1,-.084+s*.081);
      const planted=new T.Quaternion().setFromRotationMatrix(bind(foot));
      planted.premultiply(new T.Quaternion().setFromAxisAngle(up,s*.08));
      foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(planted));
    }
    root.updateMatrixWorld(true);
    pelvis.position.y+=floor-toe.matrixWorld.elements[13]-.002;
    const wave=p.activity==='wave', cup=p.activity==='coffee';
    aim(arm,sign*(wave?.65:.21),wave?-.29:-.94,wave?.73:.31);
    aim(elbow,sign*(wave?.14:cup?-.28:.25),wave?1:cup?.42:.26,wave?.18:1);
    aim(hand,sign*(wave?.31:cup?-.62:-.08),wave?1:.23,wave?.11:1);
    const raised=stand(limbs);
    if(cup){
      const mug=new B.Batch();
      mug.cyl(0,-.066,0,.038,.132,0xfff2db,12,.047);
      mug.cyl(0,-.039,0,.043,.069,0x146961,12,.046);
      mug.cyl(0,.062,0,.051,.017,0x332822,12,.048);
      const obj=mug.build(B.M({vertexColors:true}));
      obj.name='Coffee to go';
      const inv=hand.getWorldQuaternion(new T.Quaternion()).invert();
      obj.position.set(-.078,.031,.062).applyQuaternion(inv);
      obj.quaternion.copy(inv);hand.add(obj);
    }
    return (t,near)=>{
      const beat=t*1.14+p.glance, nod=Math.sin(beat), phrase=U.clamp(.35+nod*1.14,0,1);
      const weight=cup?.96+.038*Math.sin(t*2.5):wave?near*phrase:p.activity==='window'?0:phrase*.86;
      limbs.forEach((b,i)=>b.quaternion.copy(base[i]).slerp(raised[i],weight));
      if(wave)hand.rotateZ(.39*weight*Math.sin(beat*6.4));
      else if(!cup)elbow.rotateZ(.16*weight*Math.sin(t*3+p.glance));
      chest.quaternion.copy(body[0]);
      chest.rotateX(.027*Math.sin(beat*1.17));chest.rotateY(.06*nod);
      head.quaternion.copy(body[1]);
      head.rotateY((p.activity==='window'?.4:.19)*Math.sin(beat*.63));
      head.rotateX(.034*nod+(cup?.08:.068*(1-phrase)*Math.sin(4*beat)));
    };
  }

  // The patrol officer has a private skeleton and a distance-driven walk.
  // At the window blend opposite, planted steps to settle into a neutral stance.
  function makeOfficer() {
    const look = looks.get('walker_navy');
    if (!look) return null;
    const {root, mixer, action, head} = copyActor({look, style:'navy', variant:1, officer:true});
    root.name = 'Patrol officer';
    const torso = new B.Batch();
    const cloth = 0x152940, gold = 0xf7b631;
    // Shoulder radio, reflective back band and badge. Fit them like the other
    // clothing, in the rest pose of this particular character.
    torso.box(.129,1.37,.154,.071,.123,.051,cloth);
    torso.box(.144,1.481,.152,.012,.069,.012,cloth);
    torso.box(.129,1.44,.183,.052,.021,.006,0x7398ab);
    torso.box(-.107,1.413,.161,.056,.069,.023,gold);
    torso.box(-.107,1.428,.174,.035,.037,.004,cloth);
    torso.box(0,1.34,-.151,.315,.125,.031,cloth);
    torso.box(0,1.304,-.17,.3,.014,.008,gold);
    const patch = torso.build(B.M({vertexColors:true}));
    const [c,g]=B.canvas(256,96);
    g.fillStyle='#10233a'; g.fillRect(0,0,256,96);
    g.fillStyle='#fcf4d4'; g.font='bold 62px Arial'; g.textAlign='center';g.fillText('POLICE',128,70);
    const tag = new T.Mesh(new T.PlaneGeometry(.31,.117),B.M({map:B.toTexture(c)}));
    tag.position.set(0,1.402,-.168);
    tag.rotation.y=Math.PI;
    patch.add(tag);
    let owner;
    root.traverse(o => { if (o.isSkinnedMesh) owner = o; });
    if (owner) {
      const sk = owner.skeleton;
      const i = sk.bones.findIndex(b => /^spine_03(_|$)/.test(b.name));
      if (i >= 0) {
        patch.matrixAutoUpdate=false;
        patch.matrix.multiplyMatrices(sk.boneInverses[i],owner.bindMatrix);
        sk.bones[i].add(patch);
      }
    }
    const bones=[];
    root.traverse(o=>{ if(o.isBone) bones.push(o); });
    action.time=0; mixer.update(0);
    const rest=bones.map(b=>b.quaternion.clone());
    action.time=look.clip.duration*.5; mixer.update(0);
    bones.forEach((bone,i)=>rest[i].slerp(bone.quaternion,.5));
    for(const [i,bone] of bones.entries()) {
      if(/^thigh_[lr](_|$)/.test(bone.name)) {
        const side = bone.position.x>0 ? 1 : -1;
        rest[i].multiply(new T.Quaternion().setFromEuler(new T.Euler(side*.058,0,-side*.054)));
      }
    }
    const contact=new T.Mesh(new T.PlaneGeometry(.95,.94).rotateX(-Math.PI/2),shadows.material);
    contact.position.y=.046;
    root.add(contact);
    function pose(distance, standing, nod) {
      action.time = ((distance / look.stride) % 1)*look.clip.duration;
      mixer.update(0);
      bones.forEach((bone,i)=>bone.quaternion.slerp(rest[i],standing));
      if(head) head.rotateX((.18+nod)*standing);
    }
    return {root,pose};
  }

  function makeContactShadows() {
    const [canvas, ctx] = B.canvas(48, 48);
    const fade = ctx.createRadialGradient(24, 24, 1, 24, 24, 23);
    fade.addColorStop(0, 'rgba(26,22,14,0.48)');
    fade.addColorStop(0.38, 'rgba(26,22,14,0.23)');
    fade.addColorStop(1, 'rgba(26,22,14,0.0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 48, 48);
    const g = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const m = new T.MeshBasicMaterial({ map: B.toTexture(canvas), transparent: true, depthWrite: false });
    const batch = new T.InstancedMesh(g, m, (count + neighbors.length + events.actors.length) * 3);
    batch.count = 0;
    batch.frustumCulled = false;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(batch);
    return batch;
  }

  function update(dt, camera, reduced=false) {
    active = shadows.count = 0;
    clock += dt;
    for (const p of people) {
      const { path } = p;
      const step = dt * path.pace * (1 + 0.056 * Math.sin(clock * 0.79 + path.phase));
      p.travel += step;
      const d = p.d + p.travel * p.dir;
      const [x,z] = point(path, d, p.offset);
      const distSq = (x - camera.x)**2 + (z - camera.z)**2 + camera.y**2;
      if (distSq > reach**2) {
        p.visual?.root.removeFromParent();
        continue;
      }
      const [ax, az] = point(path, d - 0.24, p.offset);
      const [bx, bz] = point(path, d + 0.24, p.offset);
      const y = ground(path, x, z);
      const facing = Math.atan2((bx-ax)*p.dir, (bz-az)*p.dir);
      const [tx,tz] = point(path, d + 1.7 * p.dir, p.offset);
      const turn = U.wrapAngle(Math.atan2(tx-x,tz-z) - facing);
      drawActor(p,x,y,z,facing,distSq,step,turn);
    }
    for (const p of neighbors) {
      const distSq=(p.x-camera.x)**2+(p.z-camera.z)**2+camera.y**2;
      if(distSq>Math.min(reach,quality.pbr?76:44)**2){p.visual?.root.removeFromParent();continue;}
      drawActor(p,p.x,p.y,p.z,p.facing,distSq,0,0,reduced);
    }
    for (const p of events.actors) {
      const distSq = (p.x-camera.x)**2 + (p.z-camera.z)**2 + camera.y**2;
      if (!p.visible || distSq > reach**2) {
        p.visual?.root.removeFromParent();
        continue;
      }
      drawActor(p,p.x,p.y,p.z,p.facing,distSq,0,0);
    }
    shadows.instanceMatrix.needsUpdate = true;
  }

  function drawActor(p,x,y,z,facing,distSq,step,turn,reduced) {
    active++;
    rotation.setFromAxisAngle(up, facing);
    p.visual ||= copyActor(p);
    const { root, mixer, action, head, base, feet, item } = p.visual;
    const strideStep = root.parent ? Math.hypot(x-root.position.x,z-root.position.z) : step;
    if (!root.parent) scene.add(root);
    root.position.set(x, y, z);
    root.quaternion.copy(rotation);
    root.scale.setScalar(p.scale);
    // Advance by distance on the actual lane, including side steps on bends.
    p.phase = (p.phase + strideStep / (p.look.stride * p.scale)) % 1;
    action.time = p.phase * p.look.clip.duration;
    if(p.visual.social) p.visual.social(reduced?0:clock,reduced?0:U.clamp((40-Math.sqrt(distSq))*.08,0,1));
    else {
      if (head) head.quaternion.copy(base);
      mixer.update(0);
    }
    if (item) item.visible = distSq < (item.name === 'Sunglasses' ? 26 : 52)**2;
    if (head && !p.activity) {
      base.copy(head.quaternion);
      // Look into the next bend, toward a walking partner, or into a shop.
      const attention = U.clamp((Math.sin(clock * 0.98 + p.glance) - 0.20) * 1.25, 0, 1);
      const gaze = attention * attention * (3 - 2 * attention);
      head.rotateY(U.clamp(turn * 0.46 + (p.side ? p.side * 0.57 : -0.28) * (p.dir ?? 1) * gaze, -0.66, 0.66));
      head.rotateX(gaze * (0.031 + 0.035 * Math.sin(clock * 5.1 + p.glance)));
    }
    matrix.compose(position.set(x, y + 0.004, z), rotation, scale.set(0.77*p.scale, 1, 0.97*p.scale));
    shadows.setMatrixAt(shadows.count++, matrix);
    if (distSq < 25**2) {
      root.updateMatrixWorld(true);
      for (const foot of feet) {
        position.setFromMatrixPosition(foot.matrixWorld);
        position.x -= Math.sin(facing) * 0.075;
        position.z -= Math.cos(facing) * 0.075;
        position.y = (p.path ? ground(p.path, position.x, position.z) : y) + 0.005;
        matrix.compose(position, rotation, scale.set(0.26*p.scale, 1, 0.44*p.scale));
        shadows.setMatrixAt(shadows.count++, matrix);
      }
    }
  }
  update(0, {x: 0, y: 0, z: 0});
  return { update, step:events.step, makeOfficer, get active() { return active; }, riggedLooks: looks.size };
};
