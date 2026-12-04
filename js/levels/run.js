// YEAR 4 · CHOOSE YOUR PATH: 3-lane runner. Grab what builds a career, dodge what wastes 4 years.
import { E, THREE, clearWorld, showStage, mesh, mat, textCanvas, label, makeCharacter, setMode, burst, shake, toScreen, pick, BRAND, FONT } from '../engine.js';
import { hud, floatText, centerPop, show, hide, onTap, esc } from '../ui.js';
import { sfx, vibrate } from '../audio.js';
import { CONFIG } from '../config.js';

const LANES = [-1.8, 0, 1.8];
const DURATION = 28;
const GOOD = [['🎮', 'Shipped game'], ['🧑‍🏫', 'Industry mentor'], ['📁', 'Portfolio piece'], ['⚡', 'Game jam'], ['🏢', 'Studio visit'], ['🏆', 'Award']];
const BAD = ['THEORY\nONLY', 'NO\nPORTFOLIO', 'OUTDATED\nSYLLABUS', 'ZERO\nPROJECTS', 'NO\nMENTOR'];

function roadTexture() {
  const { tex } = textCanvas((g, w, h) => {
    g.fillStyle = '#17141f'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ec1923'; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    [w / 3, (2 * w) / 3].forEach((x) => { for (let y = 0; y < h; y += 64) g.fillRect(x - 3, y, 6, 34); });
    g.fillStyle = 'rgba(255,255,255,0.04)';
    for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 1);
  }, 256, 256);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  return tex;
}

function barrierTex(text) {
  return textCanvas((g, w, h) => {
    g.fillStyle = '#1b1820'; g.fillRect(0, 0, w, h);
    for (let x = -h; x < w; x += 48) { g.fillStyle = '#ec1923'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 24, h); g.lineTo(x + 24 + h * 0.25, h * 0.75); g.lineTo(x + h * 0.25, h * 0.75); g.fill(); }
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 46px ${FONT}`;
    text.split('\n').forEach((ln, i, a) => g.fillText(ln, w / 2, h * 0.38 + (i - (a.length - 1) / 2) * 48));
  }, 384, 256).tex;
}

export async function play(ctx) {
  clearWorld();
  showStage(false);
  const bonus = ctx.role.bonus === 'run' ? 1.25 : 1;

  const roadTex = roadTexture();
  const road = mesh(new THREE.PlaneGeometry(5.8, 120), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.8 }), 0, 0, -50);
  road.rotation.x = -Math.PI / 2;
  E.world.add(road);

  // side posts that stream past
  const posts = [];
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1;
    const p = new THREE.Group();
    p.add(mesh(new THREE.BoxGeometry(0.25, 3, 0.25), mat(0x2a2635), 0, 1.5, 0));
    const c = i % 4 < 2 ? BRAND.red : 0x4d7cff;
    p.add(mesh(new THREE.BoxGeometry(0.3, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: c }), 0, 3.05, 0));
    p.add(mesh(new THREE.BoxGeometry(0.06, 2.6, 0.06), new THREE.MeshBasicMaterial({ color: c }), side * -0.14, 1.5, 0.14));
    p.position.set(side * 3.6, 0, -Math.floor(i / 2) * 10);
    E.world.add(p); posts.push(p);
  }

  const hero = makeCharacter({ hoodie: ctx.role.hoodie, prop: ctx.role.prop === 'vr' ? 'vr' : null });
  hero.rotation.y = Math.PI;
  hero.scale.setScalar(0.85);
  E.world.add(hero);
  setMode(hero, 'run');

  // a wider lens so all three lanes fit on a portrait phone
  E.camera.fov = E.camera.aspect < 0.8 ? 72 : 55; E.camera.updateProjectionMatrix();
  E.cam.goalPos.set(0, 4.6, 7.2); E.cam.goalLook.set(0, 0.4, -8); E.cam.ease = 4;

  let lane = 1, x = 0, hearts = 3, inv = 0, score = 0, got = 0, speed = 15, elapsed = 0, rowZ = 0;
  const items = [];

  function spawnRow(z) {
    const r = Math.random();
    const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
    if (r < 0.4) { // one barrier, one pickup
      addBarrier(lanes[0], z); addPickup(lanes[1], z);
    } else if (r < 0.7 && elapsed > 4) { // two barriers, pickup in the gap
      addBarrier(lanes[0], z); addBarrier(lanes[1], z); if (Math.random() < 0.7) addPickup(lanes[2], z);
    } else if (r < 0.85) { // a run of pickups
      for (let k = 0; k < 3; k++) addPickup(lanes[0], z - k * 2.4);
    } else {
      addBarrier(lanes[0], z);
    }
  }
  function addBarrier(l, z) {
    const tex = barrierTex(pick(BAD));
    const side = mat(0x1b1820);
    const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: 0x220000 });
    const m = mesh(new THREE.BoxGeometry(1.6, 1.1, 0.3), [side, side, side, side, front, side], LANES[l], 0.55, z);
    E.world.add(m);
    items.push({ m, lane: l, kind: 'bad' });
  }
  function addPickup(l, z) {
    const [emo, name] = pick(GOOD);
    const g = new THREE.Group();
    const gem = mesh(new THREE.OctahedronGeometry(0.32, 0), mat(0xffc23a, { metalness: 0.6, roughness: 0.25, emissive: 0x553300 }), 0, 0.5, 0);
    g.add(gem);
    const s = label(`${emo} ${name}`, { scale: 0.42, size: 58, bg: 'rgba(255,255,255,0.95)', color: '#14121a', w: 640, h: 140 });
    s.position.y = 1.15;
    g.add(s);
    g.position.set(LANES[l], 0, z);
    E.world.add(g);
    items.push({ m: g, gem, tag: s, lane: l, kind: 'good', name, emo });
  }

  // input: swipe or tap left/right half, arrow keys
  const canvas = E.renderer.domElement;
  let sx = 0, sy = 0, st = 0;
  const move = (d) => { const n = Math.max(0, Math.min(2, lane + d)); if (n !== lane) { lane = n; sfx.tap(); } };
  const onDown = (e) => { sx = e.clientX; sy = e.clientY; st = performance.now(); };
  const onUp = (e) => {
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1);
    else if (performance.now() - st < 300) move(e.clientX < E.w / 2 ? -1 : 1);
  };
  const onKey = (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') move(-1); if (e.key === 'ArrowRight' || e.key === 'd') move(1); };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  window.addEventListener('keydown', onKey);

  const heartsHtml = () => `<span class="hearts">${'❤️'.repeat(hearts)}${'🖤'.repeat(3 - hearts)}</span>`;
  hud.right(heartsHtml() + (bonus > 1 ? '<span class="bonus">XR ×1.25</span>' : ''));
  hud.mid('<span class="combo">📁 0 collected</span>');

  const anim = (dt) => hero.userData.animate(dt);
  E.updaters.add(anim);

  // an easy opening: a line of pickups straight ahead, then a first barrier
  [0, 1, 2].forEach((k) => addPickup(1, -22 - k * 2.4));
  addBarrier(0, -40); addPickup(2, -40);

  await new Promise((resolve) => {
    const loop = (dt) => {
      elapsed += dt;
      speed = 15 + elapsed * 0.28;
      hud.time(1 - elapsed / DURATION);
      const dz = speed * dt;
      roadTex.offset.y += dz / (120 / 14);
      posts.forEach((p) => { p.position.z += dz; if (p.position.z > 8) p.position.z -= 70; });

      // spawn a new row every `gap` units of distance
      rowZ -= dz;
      if (rowZ <= 0 && elapsed < DURATION - 2.6) { spawnRow(-60); rowZ = Math.max(9, 13.5 - elapsed * 0.15); }

      // hero
      x += (LANES[lane] - x) * Math.min(1, dt * 14);
      hero.position.x = x;
      hero.rotation.z = (LANES[lane] - x) * -0.12;
      if (inv > 0) { inv -= dt; hero.visible = Math.floor(inv * 12) % 2 === 0; } else hero.visible = true;
      E.cam.goalPos.x = x * 0.35; E.cam.goalLook.x = x * 0.2;

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.m.position.z += dz;
        if (it.gem) { it.gem.rotation.y += dt * 4; it.gem.position.y = 0.5 + Math.sin(elapsed * 6 + i) * 0.1; it.tag.visible = it.m.position.z < -4; }
        const z = it.m.position.z;
        const near = Math.abs(z) < (it.kind === 'bad' ? 0.45 : 0.7) && Math.abs(it.m.position.x - x) < 0.9;
        if (near && !it.done) {
          it.done = true;
          if (it.kind === 'good') {
            got++;
            const pts = Math.round(120 * bonus);
            score += pts; ctx.addScore(pts);
            sfx.pickup(got); vibrate(12);
            const s = toScreen(it.m.position.clone().add(new THREE.Vector3(0, 1.4, 0)));
            floatText(s.x, s.y, `${it.emo} +${pts}`, 'gold');
            burst(it.m.position.clone().add(new THREE.Vector3(0, 0.6, 0)), { color: [0xffc23a, 0xffffff], n: 12, speed: 4 });
            E.world.remove(it.m); items.splice(i, 1);
            hud.mid(`<span class="combo">📁 ${got} collected</span>`);
            continue;
          } else if (inv <= 0) {
            hearts--; inv = 1.1;
            sfx.bad(); vibrate(90); shake(0.6);
            centerPop('OUCH!', 'bad');
            document.body.classList.add('hurt'); setTimeout(() => document.body.classList.remove('hurt'), 250);
            hud.right(heartsHtml() + (bonus > 1 ? '<span class="bonus">XR ×1.25</span>' : ''));
          }
        }
        if (z > 9) { E.world.remove(it.m); items.splice(i, 1); }
      }
      if (elapsed >= DURATION || hearts <= 0) { E.updaters.delete(loop); resolve(); }
    };
    E.updaters.add(loop);
  });

  canvas.removeEventListener('pointerdown', onDown);
  canvas.removeEventListener('pointerup', onUp);
  window.removeEventListener('keydown', onKey);
  hero.visible = true;
  const survived = hearts > 0;
  if (survived) {
    const b = hearts * 100;
    score += b; ctx.addScore(b);
    centerPop(`FINISH! +${b}`, 'good'); sfx.win();
  } else { centerPop('OUT OF LIVES', 'bad'); }
  setMode(hero, survived ? 'cheer' : 'idle');
  hero.rotation.set(0, 0, 0);
  E.cam.goalPos.set(x * 0.3, 2.4, 5); E.cam.goalLook.set(x, 1.2, 0); E.cam.ease = 2;
  hud.time(null); hud.mid(''); hud.right('');
  await new Promise((r) => setTimeout(r, 1200));
  E.camera.fov = 50; E.camera.updateProjectionMatrix();

  // the comparison
  const el = show(`
    <div class="card compare">
      <div class="kicker">YEAR 4 COMPLETE · ${got} career boosts collected</div>
      <h2>Same 4 years.<br>Two very different paths.</h2>
      <div class="cmp-legend"><span class="o">A general degree</span><span class="b">Backstage Pass</span></div>
      <div class="cmp">${CONFIG.compare.map((c, i) => `
        <div class="cmp-row" style="animation-delay:${0.15 + i * 0.22}s">
          <div class="k">${esc(c.k)}</div>
          <div class="cells"><div class="o">${esc(c.other)}</div><div class="b">${esc(c.bsp)}</div></div>
        </div>`).join('')}</div>
      <button class="btn primary next">Launch Day 🚀</button>
    </div>`, 'center scroll');
  await new Promise((r) => onTap(el.querySelector('.next'), r));
  await hide();
  E.updaters.delete(anim);
  return { score, stars: got >= 12 && survived ? 3 : got >= 6 ? 2 : 1, detail: `${got} career boosts · ${hearts} ❤️ left` };
}
