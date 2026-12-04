// YEAR 2 · CODE IT: whack the bugs, spare the features.
import { E, THREE, clearWorld, showStage, frame, makeBug, makeFeatureCube, mesh, mat, textCanvas, toScreen, burst, shake, rand, BRAND } from '../engine.js';
import { hud, floatText, centerPop } from '../ui.js';
import { sfx, vibrate } from '../audio.js';

const DURATION = 25;

function codeTexture() {
  return textCanvas((g, w, h) => {
    g.fillStyle = '#0e1220'; g.fillRect(0, 0, w, h);
    const cols = ['#ff6b81', '#2db7f5', '#ffc107', '#7bed9f', '#a29bfe', '#dfe6e9'];
    for (let y = 14; y < h; y += 18) {
      let x = 12 + Math.floor(Math.random() * 4) * 16;
      const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n && x < w - 20; i++) {
        const len = 20 + Math.random() * 70;
        g.fillStyle = cols[Math.floor(Math.random() * cols.length)];
        g.fillRect(x, y, len, 7);
        x += len + 10;
      }
    }
  }, 256, 256).tex;
}

export async function play(ctx) {
  clearWorld();
  showStage(true);
  const bonus = ctx.role.bonus === 'bugs' ? 1.25 : 1;

  // desk with 3×3 ports (glowing screens set into the desk)
  const desk = mesh(new THREE.BoxGeometry(6.6, 0.4, 6.6), mat(0x23202d, { roughness: 0.7 }), 0, 0.2, 0);
  E.world.add(desk);
  const edge = mesh(new THREE.BoxGeometry(6.8, 0.08, 6.8), mat(BRAND.red, { emissive: BRAND.red, emissiveIntensity: 0.6 }), 0, 0.02, 0);
  E.world.add(edge);
  const ports = [];
  for (let i = 0; i < 9; i++) {
    const x = (i % 3 - 1) * 2.1, z = (Math.floor(i / 3) - 1) * 2.1;
    const scr = mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: codeTexture() }), x, 0.41, z);
    scr.rotation.x = -Math.PI / 2;
    E.world.add(scr);
    const rim = mesh(new THREE.BoxGeometry(1.86, 0.06, 1.86), mat(0x3a3548), x, 0.4, z);
    E.world.add(rim);
    ports.push({ x, z, busy: false, scr });
  }
  frame(new THREE.Vector3(0, 0.2, 0.4), 4.0, { height: 1.25, minDist: 8 });

  let score = 0, combo = 0, bestCombo = 0, smashed = 0, missed = 0;
  const live = [];

  function spawn(elapsed) {
    const free = ports.filter((p) => !p.busy);
    if (!free.length) return;
    const p = free[Math.floor(Math.random() * free.length)];
    const roll = Math.random();
    const kind = elapsed > 3 && roll < 0.17 ? 'feature' : roll > 0.9 ? 'gold' : 'bug';
    const obj = kind === 'feature' ? makeFeatureCube() : makeBug(kind === 'gold');
    obj.position.set(p.x, 0.4, p.z);
    obj.rotation.y = rand(-0.6, 0.6) + (kind === 'feature' ? 0 : Math.PI * 0.0);
    obj.scale.setScalar(0.001);
    E.world.add(obj);
    p.busy = true;
    const speed = Math.max(0.75, 1.45 - elapsed * 0.03);
    live.push({ obj, p, kind, t: 0, life: kind === 'feature' ? speed * 1.2 : speed, state: 'up' });
  }

  function remove(e) {
    E.world.remove(e.obj);
    e.p.busy = false;
    live.splice(live.indexOf(e), 1);
  }

  function hit(e, sx, sy) {
    if (e.state !== 'up') return;
    if (e.kind === 'feature') {
      const pen = Math.min(80, score);
      combo = 0; score -= pen; ctx.addScore(-pen);
      sfx.bad(); vibrate(70); shake(0.4);
      floatText(sx, sy, 'That was a feature! −80', 'bad');
      e.state = 'squash'; e.t = 0;
      return;
    }
    combo++; bestCombo = Math.max(bestCombo, combo); smashed++;
    const mult = Math.min(2.5, 1 + combo * 0.15);
    const pts = Math.round((e.kind === 'gold' ? 75 : 25) * mult * bonus);
    score += pts; ctx.addScore(pts);
    sfx.squash(combo); vibrate(15); shake(e.kind === 'gold' ? 0.3 : 0.12);
    floatText(sx, sy, `+${pts}`, e.kind === 'gold' ? 'gold' : '');
    burst(e.obj.position.clone().add(new THREE.Vector3(0, 0.4, 0)), { color: e.kind === 'gold' ? [0xffc23a, 0xffffff] : [0x7bed9f, 0x2ecc71, 0xffffff], n: 14, speed: 4.5 });
    if (combo > 0 && combo % 5 === 0) { centerPop(`COMBO ×${mult.toFixed(1)}`, 'good'); sfx.perfect(combo / 5); }
    e.state = 'squash'; e.t = 0;
    hud.mid(`<span class="combo">${combo > 1 ? `COMBO ×${mult.toFixed(1)}` : ''}</span>`);
  }

  // input: nearest live object to the tap in screen space
  const canvas = E.renderer.domElement;
  const onDown = (ev) => {
    const r = canvas.getBoundingClientRect();
    const sx = ev.clientX - r.left, sy = ev.clientY - r.top;
    let best = null, bd = Math.max(56, Math.min(E.w, E.h) * 0.13);
    for (const e of live) {
      if (e.state !== 'up' || e.obj.scale.x < 0.5) continue;
      const s = toScreen(e.obj.position.clone().add(new THREE.Vector3(0, 0.45, 0)));
      const d = Math.hypot(s.x - sx, s.y - sy);
      if (d < bd) { bd = d; best = e; }
    }
    if (best) hit(best, sx, sy); else sfx.tap();
  };
  canvas.addEventListener('pointerdown', onDown);

  hud.right(bonus > 1 ? '<span class="bonus">Coder bonus ×1.25</span>' : '');
  hud.mid('');

  await new Promise((resolve) => {
    let elapsed = 0, nextSpawn = 0.3;
    const loop = (dt) => {
      elapsed += dt;
      hud.time(1 - elapsed / DURATION);
      nextSpawn -= dt;
      if (nextSpawn <= 0 && elapsed < DURATION - 0.6) {
        spawn(elapsed);
        if (elapsed > 8 && Math.random() < 0.35) spawn(elapsed);
        nextSpawn = Math.max(0.36, 0.95 - elapsed * 0.025);
      }
      for (const e of [...live]) {
        e.t += dt;
        if (e.state === 'up') {
          const k = Math.min(1, e.t / 0.12);
          e.obj.scale.setScalar(k < 1 ? k * 1.15 : 1);
          if (e.kind !== 'feature') e.obj.userData.legs.forEach((l, i) => { l.rotation.x = Math.sin(e.t * 30 + i) * 0.4; });
          else e.obj.rotation.y += dt * 2;
          e.obj.position.y = 0.4 + Math.abs(Math.sin(e.t * 9)) * 0.08;
          if (e.t > e.life) {
            e.state = 'down'; e.t = 0;
            if (e.kind !== 'feature') { missed++; if (combo > 2) floatText(toScreen(e.obj.position).x, toScreen(e.obj.position).y, 'escaped!', 'bad'); combo = 0; hud.mid(''); }
          }
        } else if (e.state === 'down') {
          e.obj.scale.setScalar(Math.max(0.001, 1 - e.t / 0.15));
          if (e.t > 0.15) remove(e);
        } else if (e.state === 'squash') {
          e.obj.scale.set(1 + e.t * 2, Math.max(0.05, 1 - e.t * 8), 1 + e.t * 2);
          if (e.t > 0.22) remove(e);
        }
      }
      if (elapsed >= DURATION) { E.updaters.delete(loop); resolve(); }
    };
    E.updaters.add(loop);
  });

  canvas.removeEventListener('pointerdown', onDown);
  live.slice().forEach(remove);
  hud.time(null); hud.mid(''); hud.right('');
  return { score, stars: smashed >= 24 ? 3 : smashed >= 14 ? 2 : 1, detail: `${smashed} bugs fixed · best combo ${bestCombo}` };
}
