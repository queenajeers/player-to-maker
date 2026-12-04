// YEAR 1 · THE BIG MONEY: higher-or-lower with 3D coin towers.
import { E, THREE, clearWorld, showStage, frame, makeCoinTower, makeCharacter, setMode, label, burst, shake, wait, BRAND } from '../engine.js';
import { show, hide, onTap, hud, centerPop, esc } from '../ui.js';
import { sfx, vibrate } from '../audio.js';
import { CONFIG } from '../config.js';

const COIN_H = 0.17, MAXC = 25;

export function fmtVal(it) { return it.money ? `$${it.value}B` : `${it.value}${it.unit || ''}`; }
export function inr(vB) {
  const lc = (vB * CONFIG.inrPerUsd) / 1000;
  if (lc >= 1) return `≈ ₹${lc.toFixed(1)} lakh crore`;
  return `≈ ₹${Math.round(vB * CONFIG.inrPerUsd * 100).toLocaleString('en-IN')} crore`;
}

function makeTower(x) {
  const im = makeCoinTower(MAXC + 4);
  im.position.set(x, 0, 0);
  E.world.add(im);
  const jit = Array.from({ length: MAXC + 4 }, () => ({ x: (Math.random() - 0.5) * 0.08, z: (Math.random() - 0.5) * 0.08, r: Math.random() * 6, off: 0 }));
  const d = new THREE.Object3D();
  const t = { im, n: 0, target: 0, acc: 0, rate: 0.03, onCoin: null };
  t.layout = () => {
    for (let i = 0; i < t.n; i++) {
      const j = jit[i];
      d.position.set(j.x, 0.08 + i * COIN_H + j.off, j.z);
      d.rotation.set(0, j.r, 0);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
    }
    im.count = t.n;
    im.instanceMatrix.needsUpdate = true;
  };
  t.update = (dt) => {
    let moving = false;
    for (let i = 0; i < t.n; i++) if (jit[i].off > 0) { jit[i].off = Math.max(0, jit[i].off - dt * 14); moving = true; }
    if (t.n < t.target) {
      t.acc += dt;
      while (t.acc >= t.rate && t.n < t.target) { t.acc -= t.rate; jit[t.n].off = 1.6; t.n++; if (t.onCoin) t.onCoin(t.n); moving = true; }
    }
    if (moving || t.dirty) { t.layout(); t.dirty = false; }
  };
  t.build = (n, rate = 0.03) => new Promise((res) => {
    t.target = n; t.rate = rate;
    const chk = () => { if (t.n >= t.target) { E.updaters.delete(chk); setTimeout(res, 180); } };
    E.updaters.add(chk);
  });
  t.top = () => 0.08 + t.n * COIN_H;
  t.clear = () => {
    if (t.n) burst(new THREE.Vector3(x, t.top() / 2, 0), { color: [0xffc23a, 0xffe08a], n: 16, speed: 6 });
    t.n = 0; t.target = 0; t.dirty = true;
  };
  E.updaters.add(t.update);
  t.dispose = () => E.updaters.delete(t.update);
  return t;
}

export async function play(ctx) {
  clearWorld();
  showStage(true);
  const rounds = CONFIG.market;
  const L = makeTower(-1.75), R = makeTower(1.75);
  const hero = makeCharacter({ hoodie: ctx.role.hoodie, prop: null });
  hero.position.set(0, 0, 1.2);
  hero.scale.setScalar(0.8);
  E.world.add(hero);
  const anim = (dt) => hero.userData.animate(dt);
  E.updaters.add(anim);

  // each tower carries its name and value in 3D
  const lblL = label('', { scale: 1.3, size: 64, h: 200 }); const lblR = label('', { scale: 1.3, size: 64, h: 200 });
  E.world.add(lblL, lblR);
  frame(new THREE.Vector3(0, 3.0, 0), 3.4, { height: 0.18, minDist: 9 });

  let score = 0, streak = 0, correct = 0;
  for (let r = 0; r < rounds.length; r++) {
    const R0 = rounds[r];
    const max = Math.max(R0.known.value, R0.hidden.value);
    const nK = Math.max(2, Math.round((R0.known.value / max) * MAXC));
    const nH = Math.max(2, Math.round((R0.hidden.value / max) * MAXC));
    L.clear(); R.clear();
    lblR.userData.set(`${R0.hidden.name}\n?`, { color: '#ffc107' });
    lblR.position.set(1.75, 1.0, 0);
    lblL.userData.set(`${R0.known.name}\n${R0.known.show}`);
    const posLbl = () => { lblL.position.set(-1.75, L.top() + 0.9, 0); };
    L.onCoin = posLbl;
    setMode(hero, 'idle');

    const el = show(`
      <div class="q-top">
        <div class="round-tag">QUESTION ${r + 1} OF ${rounds.length}</div>
        <div class="question">${R0.q}</div>
      </div>
      <div class="q-bottom">
        <div class="hl"><button class="btn hi">▲ MORE</button><button class="btn lo">▼ LESS</button></div>
      </div>`, 'market');
    const choiceP = new Promise((res) => {
      onTap(el.querySelector('.hi'), () => res('more'));
      onTap(el.querySelector('.lo'), () => res('less'));
    });
    await L.build(nK, 0.012);
    posLbl();
    const choice = await choiceP;
    el.querySelectorAll('.hl .btn').forEach((b) => { b.disabled = true; b.classList.toggle('picked', b.classList.contains(choice === 'more' ? 'hi' : 'lo')); });

    // reveal: the hidden tower grows
    R.onCoin = (n) => { sfx.tick(n); lblR.position.set(1.75, R.top() + 0.9, 0); };
    await R.build(nH, Math.min(0.06, 1.1 / nH));
    lblR.userData.set(`${R0.hidden.name}\n${R0.hidden.show}`, { color: '#ffffff' });

    const ok = choice === R0.answer;
    if (ok) {
      const pts = 300 + streak * 50;
      streak++; correct++; score += pts; ctx.addScore(pts);
      sfx.good(); vibrate(20);
      centerPop(`+${pts}`, 'good');
      burst(new THREE.Vector3(1.75, R.top(), 0), { color: [0xffc23a, 0xffffff, BRAND.red], n: 26, speed: 6, confetti: true, life: 1.2 });
      setMode(hero, 'cheer');
    } else {
      streak = 0;
      sfx.bad(); vibrate(60); shake(0.35);
      setMode(hero, 'idle');
    }

    const bottom = el.querySelector('.q-bottom');
    bottom.innerHTML = `
      <div class="verdict ${ok ? 'ok' : 'no'}">${ok ? '✔ Correct!' : `✘ It's ${R0.answer.toUpperCase()}`}</div>
      <div class="fact">${esc(R0.reveal)}</div>
      <button class="btn primary next">Next ▶</button>`;
    await new Promise((res) => onTap(bottom.querySelector('.next'), res));
    await hide();
  }

  // wrap-up card
  L.clear(); R.clear();
  lblL.visible = lblR.visible = false;
  setMode(hero, 'wave');
  frame(new THREE.Vector3(0, 1.6, 0), 2.6, { height: 0.25 });
  const W = CONFIG.marketWrap;
  const el = show(`
    <div class="card wrap">
      <div class="kicker">${correct} OF ${rounds.length} CORRECT</div>
      <h2>${esc(W.title)}</h2>
      <p class="note">${esc(W.note)}</p>
      <div class="src">${esc(W.src)}</div>
      <button class="btn primary big next">Next ▶</button>
    </div>`, 'center');
  await new Promise((res) => onTap(el.querySelector('.next'), res));
  await hide();
  E.updaters.delete(anim);
  L.dispose(); R.dispose();
  return { score, stars: correct >= 4 ? 3 : correct >= 2 ? 2 : 1, detail: `${correct} of ${rounds.length} correct` };
}
