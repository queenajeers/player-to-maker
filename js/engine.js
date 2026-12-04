// Shared 3D engine: renderer, stage, camera rig, low-poly models, labels, particles.
import * as THREE from 'three';
export { THREE };

export const BRAND = { red: 0xec1923, yellow: 0xffc107, blue: 0x2db7f5, dark: 0x0b0b10 };

export const E = {
  renderer: null, scene: null, camera: null, clock: new THREE.Clock(),
  world: null,          // the current level's group (cleared between levels)
  stage: null,          // the round stage (hidden by some levels)
  updaters: new Set(),  // functions (dt, t) called every frame
  cam: { pos: new THREE.Vector3(0, 3, 9), look: new THREE.Vector3(0, 1.2, 0), goalPos: new THREE.Vector3(0, 3, 9), goalLook: new THREE.Vector3(0, 1.2, 0), ease: 3, shake: 0 },
  w: 1, h: 1,
};

// ---------- boot ----------
export function initEngine(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  E.renderer = r;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0c0b12);
  scene.fog = new THREE.Fog(0x0c0b12, 16, 48);
  E.scene = scene;

  E.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);

  scene.add(new THREE.HemisphereLight(0xfff4f0, 0x1a1626, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 8, 6);
  scene.add(key);
  const rim = new THREE.DirectionalLight(BRAND.red, 2.2);
  rim.position.set(-4, 4, -6);
  scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0x4d7cff, 1.0);
  rim2.position.set(5, 2, -4);
  scene.add(rim2);

  buildEnvironment();

  E.world = new THREE.Group();
  scene.add(E.world);

  const onResize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    E.w = w; E.h = h;
    r.setSize(w, h, false);
    E.camera.aspect = w / h;
    E.camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', onResize);
  onResize();

  r.setAnimationLoop(() => {
    const dt = Math.min(E.clock.getDelta(), 0.05);
    const t = E.clock.elapsedTime;
    for (const fn of [...E.updaters]) fn(dt, t);
    updateCamera(dt, t);
    updateParticles(dt);
    r.render(scene, E.camera);
  });
}

// ---------- environment: backstage stage, beams, dust ----------
function buildEnvironment() {
  const s = E.scene;
  const env = new THREE.Group();

  const floor = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ color: 0x121019, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.26;
  env.add(floor);
  const grid = new THREE.GridHelper(80, 40, 0x2a2238, 0x1c1828);
  grid.position.y = -0.25;
  grid.material.transparent = true; grid.material.opacity = 0.5;
  env.add(grid);

  const stage = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 0.5, 40), new THREE.MeshStandardMaterial({ color: 0x1d1a26, roughness: 0.55, metalness: 0.2, flatShading: true }));
  disc.position.y = -0.25;
  stage.add(disc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(4.25, 0.05, 6, 64), new THREE.MeshBasicMaterial({ color: BRAND.red }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.01;
  stage.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.02, 4, 64), new THREE.MeshBasicMaterial({ color: 0x5a2030 }));
  ring2.rotation.x = Math.PI / 2;
  ring2.position.y = 0.01;
  stage.add(ring2);
  env.add(stage);
  E.stage = stage;

  // light beams from the rig above
  const beamMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beams = [];
  [[-5, BRAND.red, 0.09], [5, 0x6a7bff, 0.06], [0, 0xffffff, 0.035]].forEach(([x, c, o], i) => {
    const g = new THREE.ConeGeometry(2.6, 16, 24, 1, true);
    g.translate(0, -8, 0);
    const m = new THREE.Mesh(g, beamMat(c, o));
    m.position.set(x, 14, -2 - i);
    m.rotation.z = x * -0.045;
    env.add(m);
    beams.push(m);
  });
  E.updaters.add((dt, t) => beams.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.4 + i * 2) * 0.22 + (i - 1) * -0.2; }));

  // floating dust
  const n = 240, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 30; pos[i * 3 + 1] = Math.random() * 14; pos[i * 3 + 2] = (Math.random() - 0.5) * 30; }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffd9d9, size: 0.06, transparent: true, opacity: 0.55, depthWrite: false }));
  env.add(dust);
  E.updaters.add((dt) => { dust.rotation.y += dt * 0.02; });

  s.add(env);
  E.env = env;
}

export function showStage(v) { E.stage.visible = v; }

// ---------- camera rig ----------
// Place the camera so a region `halfWidth` wide around `look` fits on screen.
export function frame(look, halfWidth, { height = 0.35, side = 0, ease = 3, minDist = 5 } = {}) {
  const vfov = THREE.MathUtils.degToRad(E.camera.fov);
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * E.camera.aspect);
  const dist = Math.max(minDist, halfWidth / Math.tan(hfov / 2));
  const dir = new THREE.Vector3(side, height, 1).normalize();
  E.cam.goalLook.copy(look);
  E.cam.goalPos.copy(look).addScaledVector(dir, dist);
  E.cam.ease = ease;
}
export function snapCamera() { E.cam.pos.copy(E.cam.goalPos); E.cam.look.copy(E.cam.goalLook); }
export function shake(a = 0.25) { E.cam.shake = Math.max(E.cam.shake, a); }

function updateCamera(dt, t) {
  const c = E.cam, k = 1 - Math.exp(-c.ease * dt);
  c.pos.lerp(c.goalPos, k);
  c.look.lerp(c.goalLook, k);
  E.camera.position.copy(c.pos);
  if (c.shake > 0.001) {
    E.camera.position.x += (Math.random() - 0.5) * c.shake;
    E.camera.position.y += (Math.random() - 0.5) * c.shake;
    c.shake *= Math.exp(-8 * dt);
  }
  E.camera.lookAt(c.look);
}

// world <-> screen
export function toScreen(v3) {
  const v = v3.clone().project(E.camera);
  return { x: (v.x * 0.5 + 0.5) * E.w, y: (-v.y * 0.5 + 0.5) * E.h, behind: v.z > 1 };
}

export function clearWorld() {
  E.world.traverse((o) => {
    if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach((m) => { if (m.map && !m.map.userData.shared) m.map.dispose(); if (!m.userData.shared) m.dispose(); });
    }
  });
  E.world.clear();
}

// ---------- helpers ----------
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.05, flatShading: true, ...o });
export function mesh(geo, material, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); return m; }
export const lerp = (a, b, k) => a + (b - a) * k;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

// tween: animate fn(k) over seconds, resolves when done
export function tween(seconds, fn, ease = (x) => x) {
  return new Promise((res) => {
    let t = 0;
    const u = (dt) => {
      t += dt;
      const k = Math.min(1, t / seconds);
      fn(ease(k));
      if (k >= 1) { E.updaters.delete(u); res(); }
    };
    E.updaters.add(u);
  });
}
export const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

// ---------- canvas text textures ----------
export function textCanvas(draw, w = 512, h = 256) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, canvas: c, g };
}

export function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

const FONT = '"Montserrat", "Segoe UI", system-ui, sans-serif';
export { FONT };

// A billboard text label. opts: {size, color, bg, w, h, bold, scale}
export function label(text, opts = {}) {
  const { color = '#fff', bg = null, w = 512, h = 160, weight = 800, size = 70, scale = 1.6, stroke = null, font = FONT } = opts;
  const { tex, canvas, g } = textCanvas(() => {}, w, h);
  const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sp = new THREE.Sprite(spriteMat);
  sp.scale.set(scale * (w / h), scale, 1);
  sp.renderOrder = 10;
  sp.userData.set = (txt, o2 = {}) => {
    const c = o2.color || color;
    g.clearRect(0, 0, w, h);
    if (bg) { g.fillStyle = bg; roundRect(g, 6, 6, w - 12, h - 12, h * 0.3); g.fill(); }
    g.font = `${weight} ${o2.size || size}px ${font}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const lines = String(txt).split('\n');
    const lh = (o2.size || size) * 1.1;
    lines.forEach((ln, i) => {
      const y = h / 2 + (i - (lines.length - 1) / 2) * lh;
      if (stroke) { g.lineWidth = 10; g.strokeStyle = stroke; g.strokeText(ln, w / 2, y); }
      g.fillStyle = c; g.fillText(ln, w / 2, y);
    });
    tex.needsUpdate = true;
  };
  sp.userData.set(text);
  return sp;
}

// ---------- low-poly models ----------
const SKINS = [0xc68e64, 0xe0ac80, 0x8d5a3b, 0xf1c6a0, 0xa86f4c];

export function makeCharacter({ hoodie = BRAND.blue, skin = SKINS[0], hair = 0x1a1210, prop = null, pants = 0x2a2d3a, shoes = 0xf5f5f5 } = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const H = mat(hoodie), S = mat(skin), P = mat(pants), D = mat(0x16141c), W = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const legGeo = new THREE.CapsuleGeometry(0.14, 0.42, 3, 6);
  const mkLeg = (x) => {
    const pivot = new THREE.Group(); pivot.position.set(x, 0.78, 0);
    const leg = mesh(legGeo, P, 0, -0.33, 0); pivot.add(leg);
    const shoe = mesh(new THREE.BoxGeometry(0.26, 0.14, 0.38), mat(shoes), 0, -0.68, 0.06); pivot.add(shoe);
    body.add(pivot); return pivot;
  };
  const legL = mkLeg(-0.17), legR = mkLeg(0.17);

  const torso = mesh(new THREE.CapsuleGeometry(0.38, 0.42, 3, 8), H, 0, 1.18, 0);
  torso.scale.set(1, 1, 0.78);
  body.add(torso);
  const pocket = mesh(new THREE.BoxGeometry(0.42, 0.14, 0.05), mat(new THREE.Color(hoodie).multiplyScalar(0.75)), 0, 1.0, 0.29);
  body.add(pocket);
  const hood = mesh(new THREE.TorusGeometry(0.26, 0.09, 5, 10), H, 0, 1.56, -0.08);
  hood.rotation.x = Math.PI / 2.3;
  body.add(hood);

  const mkArm = (x, s) => {
    const pivot = new THREE.Group(); pivot.position.set(x, 1.5, 0);
    pivot.add(mesh(new THREE.CapsuleGeometry(0.11, 0.42, 3, 6), H, 0, -0.3, 0));
    pivot.add(mesh(new THREE.SphereGeometry(0.11, 8, 6), S, 0, -0.6, 0));
    pivot.rotation.z = s * 0.12;
    body.add(pivot); return pivot;
  };
  const armL = mkArm(-0.48, -1), armR = mkArm(0.48, 1);

  const head = new THREE.Group(); head.position.set(0, 1.98, 0);
  head.add(mesh(new THREE.SphereGeometry(0.42, 14, 10), S));
  const hairCap = mesh(new THREE.SphereGeometry(0.45, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(hair), 0, 0.05, -0.02);
  hairCap.rotation.x = -0.25;
  head.add(hairCap);
  const fringe = mesh(new THREE.BoxGeometry(0.62, 0.13, 0.2), mat(hair), 0.04, 0.27, 0.3);
  fringe.rotation.z = -0.15;
  head.add(fringe);
  [-0.15, 0.15].forEach((x) => {
    head.add(mesh(new THREE.SphereGeometry(0.065, 8, 6), D, x, 0.02, 0.38));
    head.add(mesh(new THREE.SphereGeometry(0.022, 6, 4), W, x + 0.02, 0.05, 0.43));
  });
  const smile = mesh(new THREE.TorusGeometry(0.08, 0.018, 4, 10, Math.PI), D, 0, -0.12, 0.38);
  smile.rotation.z = Math.PI;
  head.add(smile);
  [-0.42, 0.42].forEach((x) => head.add(mesh(new THREE.SphereGeometry(0.08, 6, 5), S, x, 0, 0)));
  body.add(head);

  // props
  if (prop === 'laptop') {
    const lap = new THREE.Group();
    lap.add(mesh(new THREE.BoxGeometry(0.62, 0.04, 0.42), mat(0xc9ccd6, { metalness: 0.5 })));
    const scr = new THREE.Group(); scr.position.set(0, 0.02, -0.2); scr.rotation.x = -0.35;
    scr.add(mesh(new THREE.BoxGeometry(0.62, 0.4, 0.03), mat(0xc9ccd6, { metalness: 0.5 }), 0, 0.2, 0));
    scr.add(mesh(new THREE.PlaneGeometry(0.54, 0.32), new THREE.MeshBasicMaterial({ color: 0x2db7f5 }), 0, 0.2, 0.017));
    lap.add(scr);
    lap.position.set(0, 1.0, 0.5);
    body.add(lap);
    armL.rotation.x = -1.0; armR.rotation.x = -1.0;
    root.userData.typing = true;
  } else if (prop === 'brush') {
    const br = new THREE.Group();
    br.add(mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.7, 6), mat(0x8b5a2b), 0, 0.35, 0));
    br.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 6), mat(0xd0d0d0, { metalness: 0.6 }), 0, 0.73, 0));
    br.add(mesh(new THREE.ConeGeometry(0.06, 0.2, 6), mat(BRAND.red), 0, 0.88, 0));
    br.position.set(0, -0.62, 0.05);
    br.rotation.x = 0.4;
    armR.add(br);
    armR.rotation.x = -0.6; armR.rotation.z = 0.5;
    const pal = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 10), mat(0xe8d5b0), 0, -0.6, 0.1);
    pal.rotation.x = Math.PI / 2.4;
    armL.add(pal);
    [[0.08, BRAND.red], [-0.06, BRAND.blue], [0.0, BRAND.yellow]].forEach(([dx, c], i) => armL.add(mesh(new THREE.SphereGeometry(0.04, 5, 4), mat(c), dx, -0.6 + i * 0.05 - 0.05, 0.2)));
    armL.rotation.x = -0.7;
  } else if (prop === 'vr') {
    const vr = new THREE.Group();
    vr.add(mesh(new THREE.BoxGeometry(0.62, 0.26, 0.26), mat(0xf2f2f6)));
    vr.add(mesh(new THREE.BoxGeometry(0.56, 0.18, 0.02), new THREE.MeshBasicMaterial({ color: 0x9b5cff }), 0, 0, 0.135));
    vr.add(mesh(new THREE.TorusGeometry(0.44, 0.03, 4, 16), mat(0x2b2b33), 0, 0.02, -0.2));
    vr.children[2].rotation.x = Math.PI / 2;
    vr.position.set(0, 0.04, 0.32);
    head.add(vr);
  }

  root.userData = { ...root.userData, body, head, armL, armR, legL, legR, mode: 'idle', t: Math.random() * 10 };
  root.userData.animate = (dt) => animateCharacter(root, dt);
  return root;
}

function animateCharacter(ch, dt) {
  const u = ch.userData; u.t += dt;
  const t = u.t;
  if (u.mode === 'run') {
    const s = Math.sin(t * 14);
    u.legL.rotation.x = s * 0.9; u.legR.rotation.x = -s * 0.9;
    u.armL.rotation.x = -s * 0.8; u.armR.rotation.x = s * 0.8;
    u.body.position.y = Math.abs(Math.cos(t * 14)) * 0.12;
    u.body.rotation.x = 0.12;
  } else if (u.mode === 'cheer') {
    u.armL.rotation.set(0, 0, -2.6 + Math.sin(t * 12) * 0.25);
    u.armR.rotation.set(0, 0, 2.6 - Math.sin(t * 12) * 0.25);
    u.body.position.y = Math.abs(Math.sin(t * 7)) * 0.35;
    u.legL.rotation.x = 0; u.legR.rotation.x = 0;
  } else if (u.mode === 'wave') {
    u.armR.rotation.set(0, 0, 2.4 + Math.sin(t * 9) * 0.35);
    u.body.position.y = Math.sin(t * 2) * 0.03;
    u.head.rotation.z = Math.sin(t * 2) * 0.06;
  } else {
    u.body.position.y = Math.sin(t * 2.2) * 0.035;
    u.head.rotation.y = Math.sin(t * 0.7) * 0.25;
    u.head.rotation.z = Math.sin(t * 1.1) * 0.04;
    if (u.typing) { u.armL.rotation.x = -1.0 + Math.sin(t * 18) * 0.06; u.armR.rotation.x = -1.0 + Math.cos(t * 17) * 0.06; }
  }
}
export function setMode(ch, mode) {
  const u = ch.userData;
  if (u.mode === mode) return;
  u.mode = mode;
  [u.legL, u.legR].forEach((l) => l.rotation.set(0, 0, 0));
  u.body.rotation.set(0, 0, 0);
  u.body.position.y = 0;
  if (mode !== 'cheer' && mode !== 'wave') {
    u.armL.rotation.set(u.typing ? -1 : 0, 0, -0.12);
    u.armR.rotation.set(u.typing ? -1 : 0, 0, 0.12);
  }
}

// Gold coin (shared geometry/material so towers can use many)
const coinGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.16, 22); coinGeo.userData.shared = true;
const coinMat = new THREE.MeshStandardMaterial({ color: 0xffc23a, metalness: 0.75, roughness: 0.28, emissive: 0x4a2a00, flatShading: true }); coinMat.userData.shared = true;
export function makeCoinTower(max = 40) {
  const im = new THREE.InstancedMesh(coinGeo, coinMat, max);
  im.count = 0;
  im.userData.max = max;
  return im;
}
export function makeCoin() { return new THREE.Mesh(coinGeo, coinMat); }

export function makeBug(golden = false) {
  const g = new THREE.Group();
  const shell = golden ? mat(0xffc23a, { metalness: 0.7, roughness: 0.25, emissive: 0x3a2000 }) : mat(BRAND.red);
  const b = mesh(new THREE.SphereGeometry(0.42, 10, 8), shell, 0, 0.32, 0);
  b.scale.set(1, 0.7, 1.25);
  g.add(b);
  const line = mesh(new THREE.BoxGeometry(0.03, 0.05, 1.0), mat(0x1a1016), 0, 0.58, 0);
  g.add(line);
  [[-0.18, 0.15], [0.16, -0.12], [-0.12, -0.3], [0.2, 0.25]].forEach(([x, z]) => g.add(mesh(new THREE.SphereGeometry(0.07, 6, 4), mat(0x1a1016), x, 0.56, z)));
  const head = mesh(new THREE.SphereGeometry(0.24, 10, 8), mat(0x1a1016), 0, 0.3, 0.55);
  g.add(head);
  [-0.1, 0.1].forEach((x) => {
    g.add(mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), x, 0.4, 0.72));
    g.add(mesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: 0x000000 }), x, 0.4, 0.79));
    const ant = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 4), mat(0x1a1016), x * 1.6, 0.62, 0.68);
    ant.rotation.x = 0.7; ant.rotation.z = -x * 3;
    g.add(ant);
  });
  const legs = [];
  [-1, 1].forEach((s) => [-0.25, 0.05, 0.35].forEach((z) => {
    const l = mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.5, 4), mat(0x1a1016), s * 0.42, 0.15, z);
    l.rotation.z = s * 1.1;
    g.add(l); legs.push(l);
  }));
  g.userData.legs = legs;
  return g;
}

export function makeFeatureCube() {
  const g = new THREE.Group();
  const { tex } = textCanvas((c, w, h) => {
    c.fillStyle = '#18c26a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#fff'; c.lineWidth = 28; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(w * 0.24, h * 0.52); c.lineTo(w * 0.43, h * 0.7); c.lineTo(w * 0.77, h * 0.3); c.stroke();
  }, 256, 256);
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  g.add(mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), m, 0, 0.45, 0));
  return g;
}

export function makeRocket() {
  const g = new THREE.Group();
  const white = mat(0xf1f1f4, { roughness: 0.4 }), red = mat(BRAND.red);
  g.add(mesh(new THREE.CylinderGeometry(0.62, 0.7, 2.4, 14), white, 0, 1.7, 0));
  g.add(mesh(new THREE.ConeGeometry(0.62, 1.2, 14), red, 0, 3.5, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.72, 0.55, 0.4, 14), mat(0x3a3a44), 0, 0.35, 0));
  const win = mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.1, 14), new THREE.MeshBasicMaterial({ color: 0x6fd3ff }), 0, 2.3, 0.6);
  win.rotation.x = Math.PI / 2; g.add(win);
  const winRim = mesh(new THREE.TorusGeometry(0.27, 0.05, 6, 14), mat(0xb0b0bc, { metalness: 0.6 }), 0, 2.3, 0.62); g.add(winRim);
  for (let i = 0; i < 3; i++) {
    const fin = mesh(new THREE.BoxGeometry(0.1, 0.9, 0.7), red, 0, 0.8, 0);
    const p = new THREE.Group(); p.rotation.y = (i / 3) * Math.PI * 2; fin.position.set(0, 0.8, 0.75); p.add(fin); g.add(p);
  }
  const stripe = mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.18, 14), red, 0, 1.2, 0); g.add(stripe);
  const flame = new THREE.Group();
  const f1 = mesh(new THREE.ConeGeometry(0.45, 1.6, 10), new THREE.MeshBasicMaterial({ color: 0xffb03a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), 0, -0.6, 0);
  f1.rotation.x = Math.PI;
  const f2 = mesh(new THREE.ConeGeometry(0.25, 1.0, 10), new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), 0, -0.3, 0);
  f2.rotation.x = Math.PI;
  flame.add(f1, f2); flame.visible = false;
  g.add(flame);
  g.userData.flame = flame;
  return g;
}

// A boxed game (the student's own game), cover drawn on a canvas.
export const GENRES = {
  racing: { label: 'Racing', emoji: '🏎️', hue: 8, nouns: ['Rush', 'Drift', 'Rally', 'Racer', 'Nitro'] },
  fantasy: { label: 'Fantasy', emoji: '🐉', hue: 270, nouns: ['Legends', 'Realm', 'Quest', 'Kingdom', 'Saga'] },
  puzzle: { label: 'Puzzle', emoji: '🧩', hue: 190, nouns: ['Blocks', 'Maze', 'Logic', 'Link', 'Tiles'] },
  horror: { label: 'Horror', emoji: '👻', hue: 150, nouns: ['Haveli', 'Night', 'Whispers', 'Asylum', 'Shadows'] },
  scifi: { label: 'Sci-fi', emoji: '🚀', hue: 215, nouns: ['Odyssey', 'Colony', 'Frontier', 'Orbit', 'Protocol'] },
  sports: { label: 'Sports', emoji: '🏏', hue: 120, nouns: ['League', 'Strikers', 'Champions', 'Arena', 'Premier'] },
};
const ADJ = ['Neon', 'Chai', 'Cyber', 'Monsoon', 'Pixel', 'Turbo', 'Midnight', 'Cosmic', 'Masala', 'Rogue', 'Thunder', 'Mango', 'Galaxy', 'Desi', 'Iron'];
export function randomGameName(genre) {
  const g = GENRES[genre] || GENRES.racing;
  return `${pick(ADJ)} ${pick(g.nouns)}`;
}

export function drawCover(c, w, h, name, genre) {
  const gd = GENRES[genre] || GENRES.racing;
  const grad = c.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, `hsl(${gd.hue},85%,55%)`);
  grad.addColorStop(1, `hsl(${(gd.hue + 40) % 360},80%,22%)`);
  c.fillStyle = grad; c.fillRect(0, 0, w, h);
  c.globalAlpha = 0.18; c.fillStyle = '#fff';
  for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w * Math.random(), h * Math.random(), 10 + Math.random() * 60, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  c.font = `${Math.round(w * 0.42)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(gd.emoji, w / 2, h * 0.42);
  c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(0, h * 0.7, w, h * 0.3);
  c.fillStyle = '#fff';
  let fs = Math.round(w * 0.13);
  c.font = `900 ${fs}px ${FONT}`;
  while (c.measureText(name.toUpperCase()).width > w * 0.9 && fs > 20) { fs -= 2; c.font = `900 ${fs}px ${FONT}`; }
  c.fillText(name.toUpperCase(), w / 2, h * 0.81);
  c.font = `700 ${Math.round(w * 0.045)}px ${FONT}`;
  c.fillStyle = '#ffc107';
  c.fillText('A BACKSTAGE PASS STUDENT GAME', w / 2, h * 0.93);
}

export function makeGameBox(name, genre) {
  const g = new THREE.Group();
  const { tex, canvas } = textCanvas((c, w, h) => drawCover(c, w, h, name, genre), 512, 640);
  const side = mat(0x111116);
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 0.24), [side, side, side, side, front, side]);
  g.add(box);
  g.userData.redraw = (n, gn) => { const c = canvas.getContext('2d'); c.clearRect(0, 0, 512, 640); drawCover(c, 512, 640, n, gn); tex.needsUpdate = true; };
  return g;
}

export function makeController() {
  const g = new THREE.Group();
  const body = mat(0x24222c, { roughness: 0.5 });
  g.add(mesh(new THREE.BoxGeometry(1.6, 0.32, 0.8), body));
  [-0.75, 0.75].forEach((x) => { const s = mesh(new THREE.SphereGeometry(0.42, 10, 8), body, x, -0.05, 0.12); s.scale.set(1, 0.6, 1.15); g.add(s); });
  [-0.4, 0.4].forEach((x) => g.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 10), mat(0x444455), x, 0.2, 0.15)));
  [[0.75, 0.1, BRAND.red], [0.9, -0.05, BRAND.yellow], [0.6, -0.05, BRAND.blue], [0.75, -0.2, 0x18c26a]].forEach(([x, z, c]) => g.add(mesh(new THREE.SphereGeometry(0.07, 6, 5), mat(c, { emissive: c, emissiveIntensity: 0.4 }), x, 0.2, z)));
  const dp = mat(0x101014);
  g.add(mesh(new THREE.BoxGeometry(0.34, 0.08, 0.1), dp, -0.75, 0.18, 0));
  g.add(mesh(new THREE.BoxGeometry(0.1, 0.08, 0.34), dp, -0.75, 0.18, 0));
  return g;
}

export function makeTrophy() {
  const g = new THREE.Group();
  const gold = mat(0xffc23a, { metalness: 0.8, roughness: 0.25, emissive: 0x3a2000 });
  g.add(mesh(new THREE.BoxGeometry(0.7, 0.2, 0.7), mat(0x24222c), 0, 0.1, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.5, 8), gold, 0, 0.45, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.45, 0.15, 0.7, 12, 1, true), gold, 0, 1.0, 0));
  [-1, 1].forEach((s) => { const h = mesh(new THREE.TorusGeometry(0.2, 0.05, 6, 10), gold, s * 0.47, 1.05, 0); h.rotation.y = Math.PI / 2; g.add(h); });
  return g;
}

// ---------- particles ----------
const parts = [];
const partGeo = new THREE.TetrahedronGeometry(0.12); partGeo.userData.shared = true;
const confGeo = new THREE.PlaneGeometry(0.16, 0.1); confGeo.userData.shared = true;
export function burst(pos, { color = 0xffc107, n = 14, speed = 4, life = 0.8, gravity = 9, size = 1, confetti = false } = {}) {
  const colors = Array.isArray(color) ? color : [color];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(confetti ? confGeo : partGeo, new THREE.MeshBasicMaterial({ color: pick(colors), transparent: true, side: THREE.DoubleSide }));
    m.position.copy(pos);
    m.scale.setScalar(size * rand(0.6, 1.3));
    const v = new THREE.Vector3(rand(-1, 1), rand(0.3, 1.4), rand(-1, 1)).normalize().multiplyScalar(speed * rand(0.5, 1.2));
    E.scene.add(m);
    parts.push({ m, v, life, t: 0, gravity, spin: new THREE.Vector3(rand(-8, 8), rand(-8, 8), rand(-8, 8)) });
  }
}
function updateParticles(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.t += dt;
    p.v.y -= p.gravity * dt;
    p.m.position.addScaledVector(p.v, dt);
    p.m.rotation.x += p.spin.x * dt; p.m.rotation.y += p.spin.y * dt;
    p.m.material.opacity = 1 - p.t / p.life;
    if (p.t >= p.life) { E.scene.remove(p.m); p.m.material.dispose(); parts.splice(i, 1); }
  }
}
