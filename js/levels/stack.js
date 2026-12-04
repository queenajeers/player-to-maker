// YEAR 3 · BUILD THE WORLD: one-tap stacker. Perfect drops keep the floor wide.
import { E, THREE, clearWorld, showStage, frame, mesh, burst, shake, makeCharacter, setMode, textCanvas, GENRES, BRAND, FONT } from '../engine.js';
import { hud, centerPop, floatText } from '../ui.js';
import { sfx, vibrate } from '../audio.js';

const H = 0.5, START = 3.2, MAX_FLOORS = 40;

export async function play(ctx) {
  clearWorld();
  showStage(true);
  const bonus = ctx.role.bonus === 'stack' ? 1.25 : 1;
  const hue0 = (GENRES[ctx.genre] || GENRES.racing).hue / 360;
  const color = (i) => new THREE.Color().setHSL((hue0 + i * 0.03) % 1, 0.85, 0.46);
  const blockMat = (i) => new THREE.MeshStandardMaterial({ color: color(i), roughness: 0.5, flatShading: true });

  const tower = new THREE.Group();
  E.world.add(tower);
  const base = mesh(new THREE.BoxGeometry(START, H * 2, START), new THREE.MeshStandardMaterial({ color: 0x2a2635, roughness: 0.6 }), 0, H, 0);
  tower.add(base);
  // the game's name painted on the front of the base
  const { tex: signTex } = textCanvas((g, w, h) => {
    g.fillStyle = '#ec1923'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 96; const t = ctx.gameName.toUpperCase();
    g.font = `900 ${fs}px ${FONT}`; while (g.measureText(t).width > w - 60 && fs > 30) { fs -= 4; g.font = `900 ${fs}px ${FONT}`; }
    g.fillText(t, w / 2, h / 2 + 4);
  }, 1024, 200);
  const sign = mesh(new THREE.PlaneGeometry(3.0, 0.58), new THREE.MeshBasicMaterial({ map: signTex }), 0, H, START / 2 + 0.01);
  tower.add(sign);
  const sign2 = sign.clone(); sign2.rotation.y = Math.PI / 2; sign2.position.set(START / 2 + 0.01, H, 0); tower.add(sign2);

  let top = { x: 0, z: 0, w: START, d: START, y: H * 2 };
  const placed = [base];
  const falling = [];
  let floor = 0, perfects = 0, combo = 0, score = 0, moving = null, dir = 1, over = false;

  const camAt = () => frame(new THREE.Vector3(0, top.y + 0.2, 0), 4.4, { height: 0.75, side: 0.8, ease: 2.5, minDist: 9 });
  camAt();

  function newBlock() {
    floor++;
    const axis = floor % 2 ? 'x' : 'z';
    const m = mesh(new THREE.BoxGeometry(top.w, H, top.d), blockMat(floor));
    const range = 4.2;
    m.position.set(axis === 'x' ? -range : top.x, top.y + H / 2, axis === 'z' ? -range : top.z);
    tower.add(m);
    const speed = Math.min(7.5, 3.4 + floor * 0.12);
    moving = { m, axis, range, speed, w: top.w, d: top.d };
    dir = 1;
  }

  function drop() {
    if (!moving || over) return;
    const mv = moving; moving = null;
    const { m, axis } = mv;
    const pos = axis === 'x' ? m.position.x : m.position.z;
    const prev = axis === 'x' ? top.x : top.z;
    const size = axis === 'x' ? top.w : top.d;
    let delta = pos - prev;
    const tol = 0.12 * (bonus > 1 ? 1.3 : 1);

    if (Math.abs(delta) < tol) {
      // perfect
      delta = 0;
      combo++; perfects++;
      if (axis === 'x') m.position.x = prev; else m.position.z = prev;
      if (combo >= 3) { // reward: grow back a little
        const grow = 0.15;
        if (axis === 'x') { top.w = Math.min(START, top.w + grow); } else { top.d = Math.min(START, top.d + grow); }
        m.geometry.dispose(); m.geometry = new THREE.BoxGeometry(top.w, H, top.d);
      }
      const pts = Math.round((40 + 60 * Math.min(combo, 5)) * bonus);
      score += pts; ctx.addScore(pts);
      sfx.perfect(combo); vibrate(18);
      ring(m.position, top.w, top.d);
      centerPop(combo > 1 ? `PERFECT ×${combo}` : 'PERFECT!', 'good');
    } else {
      const overlap = size - Math.abs(delta);
      if (overlap <= 0) {
        // miss: whole block falls
        falling.push({ m, v: new THREE.Vector3(0, 0, 0), spin: new THREE.Vector3(Math.random() * 2, 0, Math.random() * 2) });
        sfx.thud(); vibrate(80); shake(0.5);
        over = true;
        return;
      }
      combo = 0;
      const pts = Math.round(40 * bonus);
      score += pts; ctx.addScore(pts);
      sfx.place(floor);
      // cut
      const newCenter = prev + delta / 2;
      const chopSize = Math.abs(delta);
      const chopCenter = newCenter + Math.sign(delta) * (overlap / 2 + chopSize / 2);
      if (axis === 'x') { top.w = overlap; m.position.x = newCenter; } else { top.d = overlap; m.position.z = newCenter; }
      m.geometry.dispose(); m.geometry = new THREE.BoxGeometry(top.w, H, top.d);
      const chop = mesh(new THREE.BoxGeometry(axis === 'x' ? chopSize : top.w, H, axis === 'z' ? chopSize : top.d), m.material.clone());
      chop.position.copy(m.position);
      if (axis === 'x') chop.position.x = chopCenter; else chop.position.z = chopCenter;
      tower.add(chop);
      falling.push({ m: chop, v: new THREE.Vector3(axis === 'x' ? Math.sign(delta) * 1.5 : 0, 1, axis === 'z' ? Math.sign(delta) * 1.5 : 0), spin: new THREE.Vector3(axis === 'z' ? Math.sign(delta) * 3 : 0, 0, axis === 'x' ? -Math.sign(delta) * 3 : 0) });
    }
    top = { x: m.position.x, z: m.position.z, w: top.w, d: top.d, y: top.y + H };
    placed.push(m);
    hud.mid(`<span class="combo">FLOOR ${floor}${combo > 1 ? ` · PERFECT ×${combo}` : ''}</span>`);
    camAt();
    if (floor >= MAX_FLOORS) { over = true; centerPop('WORLD COMPLETE!', 'good'); return; }
    newBlock();
  }

  function ring(pos, w, d) {
    const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.1, 0.02, d + 0.1));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true }));
    l.position.copy(pos); l.position.y -= H / 2;
    tower.add(l);
    let t = 0;
    const u = (dt) => { t += dt; l.scale.setScalar(1 + t * 1.6); l.material.opacity = 1 - t / 0.5; if (t > 0.5) { E.updaters.delete(u); tower.remove(l); g.dispose(); } };
    E.updaters.add(u);
  }

  const canvas = E.renderer.domElement;
  const onDown = () => drop();
  canvas.addEventListener('pointerdown', onDown);
  hud.right(bonus > 1 ? '<span class="bonus">Artist bonus ×1.25</span>' : '');
  hud.mid('<span class="combo">TAP TO DROP</span>');
  newBlock();

  await new Promise((resolve) => {
    let endT = 0;
    const loop = (dt) => {
      if (moving) {
        const { m, axis, range, speed } = moving;
        const p = (axis === 'x' ? m.position.x : m.position.z) + dir * speed * dt;
        if (p > range) dir = -1; if (p < -range) dir = 1;
        if (axis === 'x') m.position.x = p; else m.position.z = p;
      }
      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        f.v.y -= 22 * dt;
        f.m.position.addScaledVector(f.v, dt);
        f.m.rotation.x += f.spin.x * dt; f.m.rotation.z += f.spin.z * dt;
        if (f.m.position.y < -12) { tower.remove(f.m); falling.splice(i, 1); }
      }
      if (over) { endT += dt; if (endT > 1.1) { E.updaters.delete(loop); resolve(); } }
    };
    E.updaters.add(loop);
  });
  canvas.removeEventListener('pointerdown', onDown);

  // victory pose on top of the world
  const hero = makeCharacter({ hoodie: ctx.role.hoodie, prop: null });
  hero.scale.setScalar(0.55);
  hero.position.set(top.x, top.y, top.z);
  tower.add(hero);
  setMode(hero, 'cheer');
  const anim = (dt) => hero.userData.animate(dt);
  E.updaters.add(anim);
  burst(new THREE.Vector3(top.x, top.y + 1, top.z), { color: [BRAND.red, 0xffc107, 0xffffff, 0x2db7f5], n: 40, speed: 7, confetti: true, life: 1.6, gravity: 6 });
  sfx.win();
  frame(new THREE.Vector3(0, Math.max(1.5, top.y * 0.5), 0), Math.max(3.2, top.y * 0.42), { height: 0.35, side: 0.75, ease: 1.5 });
  hud.mid(''); hud.right('');
  await new Promise((r) => setTimeout(r, 1700));
  E.updaters.delete(anim);
  const floors = placed.length - 1;
  return { score, stars: floors >= 25 ? 3 : floors >= 12 ? 2 : 1, detail: `${floors} floors · ${perfects} perfect drops` };
}
