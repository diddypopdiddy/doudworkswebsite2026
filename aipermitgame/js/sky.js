/* Sky dome, clouds and time of day. The sun moves from morning toward golden hour as
 * the driver logs practice hours. */
RT.createSky = function (scene, sun, hemi, photo) {
  const T = THREE;
  const C = (h) => new T.Color(h);

  const uniforms = {
    topColor: { value: C(0x4f97e0) }, horizonColor: { value: C(0xcfe8ff) }, groundColor: { value: C(0xa9b8a0) },
    sunDir: { value: new T.Vector3(0, 1, 0) }, sunColor: { value: C(0xfff3d6) },
    skyPhoto: { value: photo || null }, skyBalance: { value: new T.Vector3(1, 1, 1) }
  };
  const mat = new T.ShaderMaterial({
    defines: photo ? { MAPLE_PHOTO_SKY: 1 } : {},
    uniforms, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform vec3 topColor, horizonColor, groundColor, sunDir, sunColor; varying vec3 vDir;
      uniform sampler2D skyPhoto;
      uniform vec3 skyBalance;
      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 col = h > 0.0 ? mix(horizonColor, topColor, pow(smoothstep(0.0, 0.62, h), 0.8)) : mix(horizonColor, groundColor, smoothstep(0.0, 0.2, -h));
        #ifdef MAPLE_PHOTO_SKY
        vec2 uv = vec2(atan(d.z, d.x) * 0.15915494 + 0.5, asin(clamp(h, -1.0, 1.0)) * 0.31830989 + 0.5);
        vec3 sky = texture2D(skyPhoto, uv).rgb;
        // Deep blue overhead, warm scattered light at the horizon.
        float blue = smoothstep(0.04,0.29,sky.b-sky.r);
        sky *= mix(vec3(1.26,1.28,1.28), vec3(0.52,1.01,1.37), blue) * skyBalance;
        col = mix(col, sky, smoothstep(-0.018, 0.22, h) * 0.9);
        #endif
        float s = max(dot(d, normalize(sunDir)), 0.0);
        col += sunColor * (pow(s, 7200.0) * 6.0 + pow(s, 110.0) * 0.74 + pow(s, 10.0) * 0.28);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const dome = new T.Mesh(new T.SphereGeometry(1500, 32, 16), mat);
  // a small copy of the sky (same shader) used to bake reflections / ambient light
  const envScene = new T.Scene();
  envScene.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), mat));
  let pmrem = null, envRT = null, envAt = -1, ambientScale = 1;
  dome.renderOrder = -2;
  scene.add(dome);

  // clouds
  const cloudTex = RT.Build.cloudTexture();
  const clouds = new T.Group();
  const rnd = RT.U.seeded(77);
  const cloudMats = [];
  for (let k = 0; !photo && k < 28; k++) {
    const m = new T.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: 0.75 + rnd() * 0.2 });
    cloudMats.push(m);
    const sp = new T.Sprite(m);
    const a = rnd() * Math.PI * 2, r = 650 + rnd() * 550;
    sp.position.set(Math.cos(a) * r, 190 + rnd() * 170, Math.sin(a) * r);
    const sc = 220 + rnd() * 260;
    sp.scale.set(sc, sc * (0.32 + rnd() * 0.15), 1);
    clouds.add(sp);
  }
  scene.add(clouds);

  // keyframes across the drive (t = 0 morning ... 1 golden hour)
  const KEYS = [
    { t: 0.0, el: 28, az: 123, sun: 0xffe3c0, si: 3.65, hs: 0xcae4ff, hg: 0xb7a48a, hi: 1.56, top: 0x5699ed, hor: 0xffe1be, ground: 0xb7b39c, cloud: 0xfff1e2 },
    { t: 0.35, el: 60, az: 154, sun: 0xfff6eb, si: 3.18, hs: 0xdcefff, hg: 0xbfb29a, hi: 1.58, top: 0x4b93df, hor: 0xcfe6fb, ground: 0xa9b8a0, cloud: 0xffffff },
    { t: 0.7, el: 38, az: 229, sun: 0xffebd4, si: 3.75, hs: 0xc6e1ff, hg: 0xb3a08a, hi: 1.48, top: 0x5698dd, hor: 0xe0eaf0, ground: 0xaab39a, cloud: 0xfffaf2 },
    { t: 1.0, el: 10, az: 260, sun: 0xffa151, si: 4.4, hs: 0xabbcf8, hg: 0x9e7367, hi: 1.16, top: 0x735bbd, hor: 0xff925a, ground: 0xb59a7e, cloud: 0xffd2b0 }
  ];
  const sunDir = new T.Vector3();
  const tmpA = new T.Color(), tmpB = new T.Color();
  const lerpC = (a, b, f) => tmpA.set(a).lerp(tmpB.set(b), f).clone();
  let current = -1;
  let environmentIntensity = 0;

  function setTime(t) {
    t = Math.max(0, Math.min(1, t));
    if (Math.abs(t - current) < 0.0005) return;
    current = t;
    let i = 0;
    while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
    const a = KEYS[i], b = KEYS[i + 1];
    const f = (t - a.t) / (b.t - a.t);
    const el = (a.el + (b.el - a.el) * f) * Math.PI / 180, az = (a.az + (b.az - a.az) * f) * Math.PI / 180;
    sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    sun.color.copy(lerpC(a.sun, b.sun, f));
    sun.intensity = a.si + (b.si - a.si) * f;
    hemi.color.copy(lerpC(a.hs, b.hs, f));
    hemi.groundColor.copy(lerpC(a.hg, b.hg, f));
    hemi.intensity = (a.hi + (b.hi - a.hi) * f) * ambientScale;
    uniforms.topColor.value.copy(lerpC(a.top, b.top, f));
    uniforms.horizonColor.value.copy(lerpC(a.hor, b.hor, f));
    uniforms.groundColor.value.copy(lerpC(a.ground, b.ground, f));
    uniforms.sunDir.value.copy(sunDir);
    uniforms.sunColor.value.copy(lerpC(a.sun, b.sun, f));
    if (photo) {
      const late = Math.max(0, (t - 0.65) / 0.35);
      const noon = Math.sin(t * Math.PI);
      uniforms.skyBalance.value.set(0.94 + noon * 0.18 + late * 0.46, 1.02 - late * 0.46, 1.09 - late * 0.64);
      if (environmentIntensity) scene.environmentIntensity = environmentIntensity * (1 - late * 0.32);
    }
    if (scene.fog) scene.fog.color.copy(uniforms.horizonColor.value).lerp(uniforms.topColor.value, .33);
    scene.background = uniforms.horizonColor.value.clone();
    const cc = lerpC(a.cloud, b.cloud, f);
    for (const m of cloudMats) m.color.copy(cc);
  }

  // Turn on sky reflections for physically based materials.
  function enableEnvironment(renderer, intensity) {
    pmrem = new T.PMREMGenerator(renderer);
    ambientScale = photo ? 0.56 : 0.4;
    environmentIntensity = intensity;
    scene.environmentIntensity = environmentIntensity;
    const c = current; current = -1; setTime(c);
    if (photo) {
      // Give car paint and storefront glass a city to reflect. Work on a copy
      // of the sky, retaining HDR highlights, then prefilter only once at boot.
      const streets = photo.clone(), { width, height, data } = photo.image;
      const pixels = data.slice(), rng = RT.U.seeded(5127);
      streets.source = new T.Source({ width, height, data: pixels });
      for (let left = 0; left < width;) {
        const span = Math.ceil(width * (.012 + .064*rng()));
        const levels = 2 + Math.floor(rng() * 8);
        const base = rng() > .3 ? [.065,.089,.12] : [.34,.30,.24];
        for (let x = left; x < Math.min(width, left+span); x++) {
          const bay = (x-left) / width * 138;
          for (let y = Math.floor(height*.43); y < height*(.5+levels*.025); y++) {
            const row = (y / height - .5) * 40;
            const glass = row>0 && row%1>.22 && bay%1>.13;
            const skyStrip = x-left > span*.91;
            const rgb = row < 0 ? [.065,.06,.057] : glass ? [.16,.23,.37] : base;
            if (row>0 && skyStrip) continue;
            for(let i=0;i<3;i++) pixels[(y*width+x)*4+i]=T.DataUtils.toHalfFloat(rgb[i]);
          }
        }
        left += span;
      }
      streets.needsUpdate = true;
      envRT = pmrem.fromEquirectangular(streets);
      streets.dispose();
      scene.environment = envRT.texture;
      pmrem.dispose();
      pmrem = null;
      return;
    }
    rebakeEnv(true);
  }
  function rebakeEnv(force) {
    if (!pmrem || (!force && Math.abs(current - envAt) < 0.03)) return;
    envAt = current;
    const old = envRT;
    envRT = pmrem.fromScene(envScene, 0.02, 0.1, 200);
    scene.environment = envRT.texture;
    if (old) old.dispose();
  }

  function update(dt, cameraPos) {
    rebakeEnv(false);
    dome.position.copy(cameraPos);
    clouds.position.set(cameraPos.x * 0.9, 0, cameraPos.z * 0.9);
    clouds.rotation.y += dt * 0.004;
  }

  setTime(0);
  return { setTime, update, enableEnvironment, sunDir, dome, get time() { return current; } };
};
