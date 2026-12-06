import * as THREE from "../vendor/three.module.js";

/* A real page turn for the ticket binder: the turning sheet is a bendable 3D sheet (three.js), not a
   flat card on a hinge. Each sheet is a strip of thin columns hinged at the spine; as it turns, the
   far edge trails behind so the sheet curves, and dragging from a corner lifts that corner first.
   Shading comes from each column's angle to the lamp (computed here, so it doesn't depend on
   three.js light units), and the sheet's two faces are pictures of the real pages drawn by
   rasterize() just before the turn, so nothing is drawn while it moves.

   createCurl(host) returns null when WebGL isn't available; the binder then uses its flat flip. */

const SEG_X = 44, SEG_Y = 10;
const LAMP = new THREE.Vector3(-0.35, 0.45, 1).normalize();

export function createCurl(host) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, premultipliedAlpha: true });
  } catch { return null; }
  if (!renderer.getContext()) return null;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const el = renderer.domElement;
  el.className = "tix-curl";
  el.setAttribute("aria-hidden", "true");
  host.append(el);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 20000);
  let W = 1, H = 1, hostRect = null;

  function fit() {
    hostRect = host.getBoundingClientRect();
    W = Math.max(1, hostRect.width); H = Math.max(1, hostRect.height);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(W, H, false);
    el.style.width = W + "px"; el.style.height = H + "px";
    camera.aspect = W / H;
    camera.position.set(0, 0, (H / 2) / Math.tan((camera.fov * Math.PI) / 360));   // 1 world unit = 1 CSS pixel at z = 0
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  const toWorld = (x, y) => [x - hostRect.left - W / 2, H / 2 - (y - hostRect.top)];

  function texture(canvas, mirror) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (mirror) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; }
    t.needsUpdate = true;
    return t;
  }

  /* One sheet. spec: { front, back (canvases), spine: [clientX, clientY of the top of the spine],
     length (page + tab margin, px), height, from: 0 | 1, to: 0 | 1, delay, ms, corner } */
  function makeSheet(spec) {
    const geo = new THREE.PlaneGeometry(spec.length, spec.height, SEG_X, SEG_Y);
    geo.translate(spec.length / 2, -spec.height / 2, 0);            // spine at x = 0, top at y = 0
    const n = geo.attributes.position.count;
    geo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    const base = geo.attributes.position.array.slice();
    const mk = (canvas, side, mirror) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      map: texture(canvas, mirror), vertexColors: true, side, transparent: true, alphaTest: 0.03,
    }));
    const front = mk(spec.front, THREE.FrontSide, false);
    const back = mk(spec.back, THREE.BackSide, true);
    const group = new THREE.Group();
    group.add(front, back);
    const [sx, sy] = toWorld(spec.spine[0], spec.spine[1]);
    group.position.set(sx, sy, 1);
    scene.add(group);
    return { spec, geo, base, group, p: spec.from, dir: Math.sign(spec.to - spec.from) || 1, bend: 1, corner: spec.corner || 0 };
  }

  // Bend the sheet for progress p (0 = flat on the right, 1 = flat on the left).
  function shape(s) {
    const { geo, base, spec } = s;
    const pos = geo.attributes.position.array, col = geo.attributes.color.array;
    const L = spec.length, rows = SEG_Y + 1, cols = SEG_X + 1;
    const lift = Math.sin(Math.PI * s.p);
    const k = 0.4 * s.bend;                                       // how far the outer edge trails
    for (let r = 0; r < rows; r++) {
      const yRel = r / SEG_Y - 0.5;                                // -0.5 top .. 0.5 bottom
      const cornerLag = 1 + s.corner * yRel * 1.2;                 // a dragged corner leads the turn
      let x = 0, z = 0, prevX = 0;
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const d = base[i * 3];
        const u = d / L;
        let th = Math.PI * s.p - s.dir * k * lift * u * u * cornerLag;
        th = Math.min(Math.PI, Math.max(0, th));
        if (c > 0) { const ds = d - prevX; x += Math.cos(th) * ds; z += Math.sin(th) * ds; }
        prevX = d;
        pos[i * 3] = x; pos[i * 3 + 1] = base[i * 3 + 1]; pos[i * 3 + 2] = z;
        // light: the column's normal is (−sin th, 0, cos th) facing the viewer side of the front
        const nx = -Math.sin(th), nz = Math.cos(th);
        const facing = Math.abs(nx * LAMP.x + nz * LAMP.z);
        const b = 0.5 + 0.5 * facing / (LAMP.z);                  // 1.0 when flat
        const v = Math.min(1.04, b);
        col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = v;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
    geo.computeBoundingSphere();
  }

  function dispose(s) {
    scene.remove(s.group);
    s.geo.dispose();
    for (const m of s.group.children) { m.material.map.dispose(); m.material.dispose(); }
  }

  const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const render = () => renderer.render(scene, camera);

  return {
    /** Turn several sheets (a riffle when there are more than one). onFrame(sheets) runs every frame. */
    run(specs, onFrame) {
      fit();
      el.style.display = "block";
      const sheets = specs.map(makeSheet);
      sheets.forEach(shape);
      render();
      return new Promise((done) => {
        const t0 = performance.now();
        const frame = (now) => {
          let busy = false;
          for (const s of sheets) {
            const t = Math.min(1, Math.max(0, (now - t0 - (s.spec.delay || 0)) / s.spec.ms));
            if (t < 1) busy = true;
            s.p = s.spec.from + (s.spec.to - s.spec.from) * ease(t);
            shape(s);
          }
          onFrame?.(sheets);
          render();
          if (busy) requestAnimationFrame(frame);
          else { sheets.forEach(dispose); render(); el.style.display = "none"; done(); }
        };
        requestAnimationFrame(frame);
      });
    },

    /** A sheet that follows the pointer. Returns { set(p, corner), release(to) -> Promise }. */
    drag(spec, onFrame) {
      fit();
      el.style.display = "block";
      const s = makeSheet({ ...spec, delay: 0, ms: 1 });
      s.bend = 1.35;
      shape(s); render();
      let raf = 0;
      const draw = () => { raf = 0; shape(s); onFrame?.([s]); render(); };
      return {
        set(p, corner = 0) {
          s.p = Math.min(1, Math.max(0, p)); s.corner = corner;
          if (!raf) raf = requestAnimationFrame(draw);
        },
        get p() { return s.p; },
        release(to, ms) {
          cancelAnimationFrame(raf);
          const from = s.p;
          s.dir = Math.sign(to - from) || s.dir;
          return new Promise((done) => {
            const t0 = performance.now();
            const frame = (now) => {
              const t = Math.min(1, (now - t0) / ms);
              const e = 1 - Math.pow(1 - t, 3);
              s.p = from + (to - from) * e;
              s.bend = 1.35 + (1 - 1.35) * e;
              shape(s); onFrame?.([s]); render();
              if (t < 1) requestAnimationFrame(frame);
              else { dispose(s); render(); el.style.display = "none"; done(); }
            };
            requestAnimationFrame(frame);
          });
        },
      };
    },

    dispose() { renderer.dispose(); el.remove(); },
  };
}

/* ---------- rasterize(): a picture of a laid-out page element, for the curl's faces ----------
   Draws the page as the CSS draws it: the black sleeve card (or coloured divider), the binding strip
   and holes, pocket seams, each ticket's canvas where it sits (with its tilt), the divider's
   handwritten index, the plastic glare, and any year tabs riding on that sheet.
   tabs: [{ el (a real tab button), side: "out" }]; tabRoom: px reserved past the outer edge. */
export function rasterize(page, { side, spineRoom = 0, tabGap = 0, tabW = 0, tabs = [], tabTop = () => 0, tabH = 0 }) {
  const r = page.getBoundingClientRect();
  const w = r.width, h = r.height;
  const tabRoom = tabs.length || tabW ? tabGap + tabW : 0;
  const total = spineRoom + w + tabRoom;
  const k = Math.min(2, window.devicePixelRatio || 1, 2048 / total);
  const c = document.createElement("canvas");
  c.width = Math.round(total * k); c.height = Math.round(h * k);
  const g = c.getContext("2d");
  g.scale(k, k);
  // front faces (side "right"): [spine room][page][tab room]; back faces (side "left") are the mirror image
  const ox = side === "left" ? tabRoom : spineRoom;
  const cs = getComputedStyle(page);
  const isDivider = page.classList.contains("is-divider"), isBlank = page.classList.contains("is-blank"), isTally = page.classList.contains("is-tally");
  const rel = (e) => { const b = e.getBoundingClientRect(); return { x: b.left - r.left + ox, y: b.top - r.top, w: b.width, h: b.height }; };

  // card
  if (!isBlank) {
    g.save();
    roundRect(g, ox, 0, w, h, 3); g.clip();
    if (isTally) {
      g.fillStyle = "#f3eee2"; g.fillRect(ox, 0, w, h);
      g.fillStyle = "rgba(70,110,170,.22)";
      for (let y = w * 0.12 + w * 0.0465; y < h; y += w * 0.0475) g.fillRect(ox, y, w, 1);
      g.fillStyle = "rgba(200,60,60,.3)"; g.fillRect(ox + w * 0.16, 0, 1, h);
    } else if (isDivider) {
      g.fillStyle = cs.getPropertyValue("--divider").trim() || "#d9c49a";
      g.fillRect(ox, 0, w, h);
      const lg = g.createLinearGradient(ox, 0, ox + w * 0.4, h);
      lg.addColorStop(0, "rgba(255,255,255,.18)"); lg.addColorStop(0.4, "rgba(255,255,255,0)"); lg.addColorStop(1, "rgba(0,0,0,.06)");
      g.fillStyle = lg; g.fillRect(ox, 0, w, h);
    } else {
      g.fillStyle = "#141416"; g.fillRect(ox, 0, w, h);
      g.fillStyle = "rgba(255,255,255,.035)";
      for (let y = 1; y < h; y += 4) for (let x = ox + ((y >> 2) % 2 ? 1 : 3); x < ox + w; x += 4) g.fillRect(x, y, 1, 1);
    }
    g.restore();
  }
  // binding strip and holes
  for (const strip of page.querySelectorAll(".tix-strip")) {
    const b = rel(strip);
    g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(b.x, b.y, b.w, b.h);
  }
  for (const hole of page.querySelectorAll(".tix-strip i, .tix-holes i")) {
    const b = rel(hole), cx = b.x + b.w / 2, cy = b.y + b.h / 2, rr = b.w / 2;
    g.fillStyle = isDivider ? "rgba(255,255,255,.75)" : "rgba(255,255,255,.16)";
    g.beginPath(); g.arc(cx, cy, rr * 1.38, 0, 7); g.fill();
    g.fillStyle = "#24242a"; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
  }
  // pocket seams and tickets
  for (const pocket of page.querySelectorAll(".tix-pocket")) {
    const b = rel(pocket);
    g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(b.x, b.y + b.h - 2, b.w, 1);
    g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(b.x, b.y + b.h - 1, b.w, 1);
  }
  for (const stub of page.querySelectorAll(".tix-stub")) {
    const cv = stub.querySelector("canvas");
    if (!cv) continue;
    const b = rel(stub), cw = parseFloat(cv.style.width), ch = parseFloat(cv.style.height);
    const rot = (parseFloat(stub.style.getPropertyValue("--r")) || 0) * Math.PI / 180;
    g.save();
    g.translate(b.x + b.w / 2, b.y + b.h / 2); g.rotate(rot);
    g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 2; g.shadowOffsetY = 1;
    g.drawImage(cv, -cw / 2, -ch / 2, cw, ch);
    g.restore();
  }
  // the divider's index, written by hand
  const year = page.querySelector(".tix-index-year");
  if (year) {
    const ys = getComputedStyle(year), b = rel(year);
    g.save();
    g.fillStyle = ys.color; g.font = `${ys.fontSize} ${ys.fontFamily}`; g.textBaseline = "top";
    g.translate(b.x, b.y + b.h * 0.08); g.rotate(-2 * Math.PI / 180);
    g.fillText(year.textContent, 0, 0);
    g.restore();
  }
  for (const btn of page.querySelectorAll(".tix-index button")) {
    const bs = getComputedStyle(btn), b = rel(btn), span = btn.querySelector("span");
    const sb = span ? rel(span) : null;
    g.save();
    g.font = `${bs.fontSize} ${bs.fontFamily}`; g.textBaseline = "middle"; g.fillStyle = bs.color;
    const mid = b.y + b.h / 2;
    let x = b.x;
    if (span) { g.globalAlpha = 0.6; g.fillText(span.textContent, sb.x, mid); g.globalAlpha = 1; x = sb.x + sb.w + parseFloat(bs.columnGap || bs.gap || 0); }
    const title = btn.lastChild?.textContent || "";
    g.fillText(fitText(g, title, b.x + b.w - x), x, mid);
    g.restore();
  }
  // the tally card's writing
  for (const tx of page.querySelectorAll(".tix-tally p, .tix-tally li span, .tix-tally li b, .tix-tally small")) {
    if (tx.tagName === "P" && tx.querySelector("small")) {
      // the big line: draw its own text node, then the small part
      const ts = getComputedStyle(tx), b = rel(tx);
      g.save(); g.font = `${ts.fontSize} ${ts.fontFamily}`; g.fillStyle = ts.color; g.textBaseline = "middle";
      g.fillText(tx.firstChild.textContent.trim(), b.x, b.y + b.h / 2); g.restore();
      continue;
    }
    const ts = getComputedStyle(tx), b = rel(tx);
    g.save(); g.font = `${ts.fontSize} ${ts.fontFamily}`; g.fillStyle = ts.color; g.globalAlpha = parseFloat(ts.opacity) || 1;
    g.textBaseline = "middle"; g.fillText(fitText(g, tx.textContent, b.w + 2), b.x, b.y + b.h / 2); g.restore();
  }
  // plastic glare over a sleeve page
  if (page.classList.contains("is-sleeves")) {
    const gl = g.createLinearGradient(ox, 0, ox + w, h * 0.32);
    gl.addColorStop(0.18, "rgba(255,255,255,0)"); gl.addColorStop(0.27, "rgba(255,255,255,.09)");
    gl.addColorStop(0.34, "rgba(255,255,255,.02)"); gl.addColorStop(0.46, "rgba(255,255,255,0)");
    gl.addColorStop(0.7, "rgba(255,255,255,0)"); gl.addColorStop(0.76, "rgba(255,255,255,.05)"); gl.addColorStop(0.84, "rgba(255,255,255,0)");
    g.fillStyle = gl; g.fillRect(ox, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,.14)"; g.lineWidth = 1; g.strokeRect(ox + 0.5, 0.5, w - 1, h - 1);
  }
  // year tabs riding on this sheet, sticking out past the outer edge
  for (const t of tabs) {
    const th = tabH, y = tabTop(t.el);
    const x0 = side === "left" ? ox - tabGap + 3 - tabW : ox + w + tabGap - 3;   // left edge of the tab
    const span = t.el.querySelector("span"), ss = getComputedStyle(span);
    g.save();
    if (side === "left") { g.translate(x0 + tabW, y); g.scale(-1, 1); } else g.translate(x0, y);
    roundRect(g, 0, 0, tabW, th, 7, true);
    g.fillStyle = "rgba(235,242,248,.72)"; g.fill();
    g.fillStyle = t.el.style.getPropertyValue("--tab"); g.fillRect(0, 0, 6, th);
    g.fillStyle = "#fbf8f0"; g.fillRect(9, 3, tabW - 13, th - 6);
    g.restore();
    g.save();
    g.fillStyle = "#1b1b1b"; g.font = `${ss.fontSize} ${ss.fontFamily}`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(span.textContent, side === "left" ? x0 + tabW / 2 - 2 : x0 + tabW / 2 + 2, y + th / 2 + 1);
    g.restore();
  }
  return c;
}

function fitText(g, s, max) {
  if (g.measureText(s).width <= max) return s;
  while (s.length > 1 && g.measureText(s + "…").width > max) s = s.slice(0, -1);
  return s + "…";
}
function roundRect(g, x, y, w, h, r, rightOnly = false) {
  g.beginPath();
  if (rightOnly) {
    g.moveTo(x, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x, y + h);
  } else {
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
  }
  g.closePath();
}
