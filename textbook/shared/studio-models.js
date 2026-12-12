/* The live studio loads glTF assets through classic scripts so local copies also work from file URLs. */
(function () {
  'use strict';
  const T = window.THREE;
  const METRE = 1 / 0.3048;
  const contracts = {
    subject: ['Subject', 'Subject_Head', 'Subject_Eyes', 'Subject_Hair', 'Subject_Body', 'Stool'],
    light: ['Stand_Base', 'Stand_Riser', 'Stand_Baby', 'Grid_Clamp', 'Head_Yoke', 'Head', 'Softbox', 'Sandbag', 'Power_Cable'],
    tripod: ['Tripod_Legs', 'Tripod_Column', 'Head_Pan', 'Head_Tilt', 'Camera_Mount'],
    camera: ['Panasonic_Lumix_G97', 'Zoom_Lens', 'Optical_Axis', 'Camera_Hotshoe'],
    microphones: ['CStand_Base', 'CStand_Riser', 'Boom_Arm', 'Shotgun_Mic', 'Camera_Shotgun', 'Lav_Mic', 'Lav_Cable', 'Lav_Pack', 'Desk_Mic', 'Phone', 'Mic_Stand', 'Pencil_Mic']
  };
  const requests = new Map();
  const payloads = Object.create(null);
  window.STUDIO_MODEL_PAYLOADS = payloads;

  function decode(encoded) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded).buffer;
    const bytes = atob(encoded);
    return Uint8Array.from(bytes, ch => ch.charCodeAt(0)).buffer;
  }
  function load(key, base, kind = key) {
    const address = new URL(key + '.js', base).href;
    if (requests.has(address)) return requests.get(address);
    const request = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = address;
      const cleanup = () => { delete payloads[key]; script.remove(); };
      script.onload = async () => {
        const encoded = payloads[key];
        cleanup();
        try {
          if (!encoded) throw new Error('Missing model payload');
          const { scene } = await new T.GLTFLoader().parseAsync(decode(encoded), '');
          for (const part of contracts[kind]) {
            if (!scene.getObjectByName(part)) throw new Error('Missing ' + part);
          }
          const skin = new Set();
          scene.traverse(object => {
            if (!object.isMesh) return;
            const material = object.material;
            object.castShadow = !material.transparent && !material.transmission
              && !['Light_Emitter', 'Softbox_Face'].includes(material.name);
            object.receiveShadow = !material.transparent;
            // Each cast member has different material names, but the head and eye nodes are shared.
            if (kind === 'subject' && object.name === 'Subject_Head' && material.isMeshStandardMaterial) {
              if (material.name !== 'Skin') material.userData.studioSkinCalibrated = true;
              skin.add(material);
            }
            if (kind === 'subject' && object.name === 'Subject_Eyes' && material.name !== 'Eyes') {
              portraitEyes(material);
            }
            if (kind === 'subject' && /eyebrow|eyelashes/i.test(material.name) && material.map) {
              // The painted hairs have partial coverage. A hard alpha cutoff turns these into black bars.
              material.alphaTest = .01;
              material.transparent = true;
              material.depthWrite = false;
              material.forceSinglePass = true;
              object.castShadow = false;
            }
            if (material.name === 'Cornea') catchLight(material);
            if (material.userData.studioEyeglassLens) {
              catchLight(material, .11, .14);
              material.opacity = .36;
              material.side = T.FrontSide;
            }
            if (material.userData.studioEyeglassFrame) {
              material.side = T.FrontSide;
              material.depthWrite = false;
            }
            // Fine fabric weave shimmers when it is smaller than a pixel. Keep the folds, calm the weave.
            if (material.name === 'Shirt' && material.normalScale) material.normalScale.multiplyScalar(.4);
          });
          for (const material of skin) {
            // A little warm grazing response gives the baked skin a readable edge without filling shadows.
            // The first portrait atlas needs an exposure lift. New portraits carry calibrated skin color.
            if (!material.userData.studioSkinCalibrated) material.color.setRGB(1.8, 2.0, 2.15);
            scatter(material);
            if (!material.isMeshPhysicalMaterial) continue;
            material.sheen = .14;
            material.sheenColor.setRGB(.30, .107, .064);
            material.sheenRoughness = .69;
          }
          resolve(scene);
        } catch (error) { reject(error); }
      };
      script.onerror = () => { cleanup(); reject(new Error('Could not load ' + key)); };
      document.head.append(script);
    });
    requests.set(address, request);
    request.catch(() => requests.delete(address));
    return request;
  }
  function portraitEyes(material) {
    // Keep the iris detail. Soften the red cast in the brown texture without tinting the whites.
    // A smoother surface lets the actual lamps create a small moving catchlight.
    material.roughness = .26;
    material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
        #include <map_fragment>
        float irisRed = max( diffuseColor.r - diffuseColor.g, 0.0 );
        diffuseColor.rgb += irisRed * vec3( -0.48, 0.18, 0.13 );`);
    };
    material.customProgramCacheKey = () => 'studio-portrait-eyes';
  }
  /* Skin is not a hard surface. Light enters, spreads a little under the surface and comes back out, red
     travelling furthest. So the edge of a shadow on a face is soft and slightly warm instead of a clean
     line. This adds that spread to the direct light: a wrapped falloff per colour channel, on top of the
     normal surface response. It only touches the band around the shadow edge. */
  function scatter(material) {
    material.onBeforeCompile = shader => {
      const lit = 'vec3 irradiance = dotNL * directLight.color;';
      const chunk = T.ShaderChunk.lights_physical_pars_fragment;
      if (!chunk.includes(lit)) { console.warn('Skin scattering is not available in this version of the 3D library.'); return; }
      if (material.userData.studioSkinCalibrated) {
        // A fixed shadow sampling angle keeps a screen-space dot pattern off the skin at close zoom.
        const shadows = T.ShaderChunk.shadowmap_pars_fragment.replace('interleavedGradientNoise( gl_FragCoord.xy ) * PI2', '1.17');
        shader.fragmentShader = shader.fragmentShader.replace('#include <shadowmap_pars_fragment>', shadows);
      }
      shader.fragmentShader = shader.fragmentShader.replace('#include <lights_physical_pars_fragment>', chunk.replace(lit, lit + `
        vec3 skinReach = vec3( 0.50, 0.24, 0.13 );
        vec3 skinWrap = saturate( ( vec3( dot( geometryNormal, directLight.direction ) ) + skinReach ) / ( 1.0 + skinReach ) );
        reflectedLight.directDiffuse += ( skinWrap - vec3( dotNL ) ) * directLight.color * material.diffuseContribution * RECIPROCAL_PI * 0.9;`));
    };
    material.customProgramCacheKey = () => material.userData.studioSkinCalibrated ? 'studio-portrait-skin' : 'studio-skin-scatter';
    material.needsUpdate = true;
  }
  /* A clear optical surface adds reflections of the lamps over the surfaces behind it. */
  function catchLight(material, roughness = .045, reflectivity = 1) {
    material.color.setRGB(0, 0, 0);
    material.roughness = roughness;
    material.metalness = 0;
    material.roughnessMap = material.metalnessMap = material.map = null;
    material.transparent = true;
    material.opacity = 1;
    material.blending = T.AdditiveBlending;
    material.depthWrite = false;
    if ('specularIntensity' in material) material.specularIntensity = reflectivity;
    material.needsUpdate = true;
  }
  const part = (scene, name) => scene.getObjectByName(name).clone(true);
  function scaled(...children) {
    const group = new T.Group();
    group.scale.setScalar(METRE);
    group.add(...children);
    return group;
  }
  function aimForward(object, from, to) {
    const d = to.clone().sub(from);
    object.rotation.set(-Math.atan2(d.y, Math.hypot(d.x, d.z)), Math.atan2(d.x, d.z), 0, 'YXZ');
  }
  function ownMaterial(object, name) {
    let owned;
    object.traverse(mesh => {
      if (!mesh.isMesh || mesh.material.name !== name) return;
      owned ||= mesh.material.clone();
      mesh.material = owned;
    });
    if (!owned) throw new Error('Missing ' + name + ' material');
    return owned;
  }

  function lightFixture(model) {
    const base = part(model, 'Stand_Base');
    const upper = part(model, 'Stand_Riser');
    const lower = part(model, 'Stand_Riser');
    upper.scale.set(.84, 1, .84);
    const baby = part(model, 'Stand_Baby');
    const clamp = part(model, 'Grid_Clamp');
    const yoke = part(model, 'Head_Yoke');
    const head = yoke.getObjectByName('Head');
    const axis = head.position.y;
    const softbox = part(model, 'Softbox');
    softbox.position.set(0, 0, 0);
    head.add(softbox);
    const bag = part(model, 'Sandbag');
    bag.position.set(.35, 0, -.015);
    const cable = part(model, 'Power_Cable');
    cable.position.set(-.92, 0, -.09);
    cable.scale.x = .70;
    const floor = new T.Group();
    floor.add(base, lower, upper, bag, cable);
    const emitter = ownMaterial(head, 'Light_Emitter');
    const diffusion = ownMaterial(softbox, 'Softbox_Face');
    // The spot starts at the emitting face. An opaque cloth surface here avoids a separate
    // screen-space refraction pass and keeps the same apparent diffuser in both views.
    diffusion.transmission = 0;
    const rig = scaled(floor, baby, clamp, yoke);

    function update(light, target) {
      const headM = light.height / METRE;
      const grid = light.mount === 'grid';
      const short = !grid && headM < .72;
      // The heads would otherwise sit above the yoke when hung from the pipe.
      yoke.rotation.z = grid ? Math.PI : 0;
      yoke.position.y = headM + (grid ? axis : -axis);
      floor.visible = !grid && !short;
      baby.visible = short;
      clamp.visible = grid;
      clamp.position.y = headM + axis + .25;
      clamp.rotation.y = light.rail === 'across' ? Math.PI / 2 : 0;
      const socket = headM - axis;
      const baseScale = Math.min(1, socket / .895);
      base.scale.y = baseScale;
      const needsRiser = socket > .895;
      lower.visible = needsRiser;
      upper.visible = socket > 1.52;
      lower.position.y = Math.min(socket, 1.52) - 1;
      upper.position.y = socket - 1;
      baby.scale.y = Math.max(.65, socket / .20);
      const d = target.clone().sub(new T.Vector3(light.x, light.height, light.z));
      const yaw = Math.atan2(d.x, d.z);
      const pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z));
      yoke.rotation.order = 'YXZ';
      yoke.rotation.y = yaw;
      head.rotation.x = grid ? -pitch : pitch;
      softbox.visible = light.soft;
      const power = light.on === false ? 0 : light.level / 100;
      emitter.emissiveIntensity = light.soft ? 0 : power * 3.8;
      diffusion.emissive.setRGB(1, .974, .93);
      diffusion.emissiveIntensity = light.soft ? power * 1.55 : 0;
    }
    return { rig, update, dispose: () => { emitter.dispose(); diffusion.dispose(); } };
  }

  function cameraFixture(tripodModel, cameraModel, setLayer) {
    const assembly = tripodModel.clone(true);
    const column = assembly.getObjectByName('Tripod_Column');
    const pan = assembly.getObjectByName('Head_Pan');
    const tilt = assembly.getObjectByName('Head_Tilt');
    const mount = assembly.getObjectByName('Camera_Mount');
    const body = part(cameraModel, 'Panasonic_Lumix_G97');
    body.position.set(0, 0, 0);
    const lens = body.getObjectByName('Zoom_Lens');
    const optical = body.getObjectByName('Optical_Axis');
    const hotshoe = body.getObjectByName('Camera_Hotshoe');
    mount.add(body);
    const rig = scaled(assembly);
    rig.traverse(o => o.layers.set(setLayer));
    // The lens sits a little to one side of the tripod pivot. Center the actual
    // optical axis before applying the operator's pan and tilt.
    const offset = tilt.worldToLocal(optical.getWorldPosition(new T.Vector3())).multiplyScalar(METRE);

    function update(camera, target, view) {
      const socketToLens = optical.position.y + lens.position.y;
      pan.position.y = camera.height / METRE - mount.position.y - tilt.position.y - socketToLens;
      column.position.y = pan.position.y - .75;
      const diff = target.clone().sub(new T.Vector3(camera.x, camera.height, camera.z));
      const distance = Math.hypot(diff.x, diff.z);
      const forward = Math.sqrt(distance ** 2 - offset.x ** 2);
      const rise = diff.y + offset.y;
      pan.rotation.y = Math.atan2(diff.x, diff.z) - Math.asin(offset.x / distance) - T.MathUtils.degToRad(camera.pan);
      tilt.rotation.x = Math.asin(offset.y / Math.hypot(rise, forward)) - Math.atan2(rise, forward) - T.MathUtils.degToRad(camera.tilt);
      lens.scale.z = 1 + (camera.focal - 12) / 48 * .47;
      const pos = optical.getWorldPosition(new T.Vector3());
      const direction = optical.getWorldQuaternion(new T.Quaternion());
      view.position.copy(pos);
      view.lookAt(pos.clone().add(new T.Vector3(0, 0, 1).applyQuaternion(direction)));
    }

    function attachMic(mic) {
      hotshoe.clear();
      if (!mic) return;
      mic.traverse(o => o.layers.set(setLayer));
      hotshoe.add(mic);
    }
    return { rig, update, attachMic };
  }

  const soundItems = {
    lav: { name: 'Lavalier', audio: 'p5-distance-lav-close' },
    boom: { name: 'Boom', audio: 'p5-distance-shotgun-close' },
    camera: { name: 'Camera shotgun', audio: 'p5-distance-shotgun-middle' },
    desk: { name: 'Desk mic', audio: 'p5-distance-close' },
    phone: { name: 'Phone', audio: 'p5-distance-middle' },
    room: { name: 'Room mic', audio: 'p5-distance-far' }
  };
  function microphones(model, face) {
    const m = (name, x, y, z) => {
      const o = part(model, name);
      o.position.set(x, y, z);
      return o;
    };
    const aim = face.clone().divideScalar(METRE);
    const kit = {};
    const lav = part(model, 'Lav_Mic');
    const cord = part(model, 'Lav_Cable');
    kit.lav = scaled(lav, cord, m('Lav_Pack', .14, .84, -.036));
    const base = m('CStand_Base', -1.24, 0, .92);
    const riser = part(model, 'CStand_Riser');
    const boom = part(model, 'Boom_Arm');
    const shotgun = part(model, 'Shotgun_Mic');
    kit.boom = scaled(base, riser, boom, shotgun);

    // Front of each shirt at the clip, in metres. The mic extends 49 mm above the clip.
    const shirts = {
      subject_amara: [.107, .124],
      subject_ellis: [.093, .145],
      subject_taylor: [.068, .151],
      subject_maya: [.066, .133]
    };
    function position(options = {}) {
      const low = options.lav === 'low';
      const shirt = shirts[options.subject] || shirts.subject_amara;
      lav.position.set(.04, low ? 1.04 : 1.20, shirt[low ? 1 : 0]);
      lav.rotation.x = low ? 0 : -.43;
      cord.position.copy(lav.position);
      cord.position.z += .006;
      cord.scale.y = (lav.position.y - .86) / .8;

      // Telescope the riser from the fixed foot. The arm ends at the shotgun's mounting screw.
      const high = options.boom === 'high';
      boom.position.copy(base.position);
      boom.position.y = high ? 2.47 : 2.04;
      riser.position.copy(boom.position);
      riser.position.y -= 1.06;
      shotgun.position.set(0, high ? 2.36 : 1.94, high ? .65 : .40);
      aimForward(boom, boom.position, shotgun.position);
      boom.scale.z = boom.position.distanceTo(shotgun.position) / 2.24;
      // Hang the mic upside down. Its barrel is 15 cm off the mount, aimed at the mouth.
      const drop = shotgun.position.y - (aim.y - .07);
      const reach = shotgun.position.z - aim.z;
      const tilt = Math.atan2(drop, reach) - Math.asin(.15 / Math.hypot(drop, reach));
      shotgun.rotation.set(tilt, Math.PI, Math.PI, 'YXZ');
    }
    position();
    const table = 2.05 / METRE;
    kit.desk = scaled(m('Desk_Mic', .65, table, .65));
    kit.desk.children[0].rotation.y = -2.1;
    kit.phone = scaled(m('Phone', .968, table, .69));
    kit.phone.children[0].rotation.y = -.39;
    const room = m('Mic_Stand', 2.31, 0, 2.58);
    const pencil = m('Pencil_Mic', room.position.x, 1.75, room.position.z);
    aimForward(pencil, pencil.position, aim);
    kit.room = scaled(room, pencil);
    for (const [key, item] of Object.entries(kit)) {
      item.name = soundItems[key].name;
      item.visible = false;
    }
    return { kit, camera: () => part(model, 'Camera_Shotgun'), position, shotgun };
  }

  window.StudioModels = { load, scaled, lightFixture, cameraFixture, microphones, soundItems };
})();
