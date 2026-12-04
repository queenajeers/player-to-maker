// ARTIST chapter: paint the hero of your game. The hero you make is used in every later chapter.
import { E, THREE, clearWorld, showStage, frame, makeCharacter, setMode, burst } from '../engine.js';
import { show, hide, onTap, centerPop, hud } from '../ui.js';
import { sfx, vibrate } from '../audio.js';

const PARTS = [
  { key: 'hoodie', label: 'Top', colors: [0xec1923, 0x2db7f5, 0xffb703, 0x9b5cff, 0x18c26a, 0xff6fb5, 0xf5f5f5, 0x22202a] },
  { key: 'hair', label: 'Hair', colors: [0x1a1210, 0x5a3a22, 0xd9a441, 0xe8e8e8, 0xec1923, 0x2db7f5, 0x9b5cff, 0x18c26a] },
  { key: 'skin', label: 'Skin', colors: [0xf1c6a0, 0xe0ac80, 0xc68e64, 0xa86f4c, 0x8d5a3b, 0x5e3a25] },
  { key: 'pants', label: 'Pants', colors: [0x2a2d3a, 0x2f4f8f, 0x6b4f2a, 0x3d6b3a, 0xc9c9d1, 0x7a1f2b, 0x111111, 0xffb703] },
  { key: 'shoes', label: 'Shoes', colors: [0xf5f5f5, 0x111111, 0xec1923, 0x2db7f5, 0xffb703, 0x18c26a, 0x9b5cff, 0xff6fb5] },
  { key: 'prop', label: 'Item', items: [['', '✋', 'Nothing'], ['laptop', '💻', 'Laptop'], ['brush', '🖌️', 'Brush'], ['vr', '🥽', 'VR']] },
];
const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;

export async function play(ctx) {
  clearWorld();
  showStage(true);
  const look = { ...ctx.look };
  let hero = null;
  const build = () => {
    const ry = hero ? hero.rotation.y : 0;
    if (hero) E.world.remove(hero);
    hero = makeCharacter({ ...look, prop: look.prop || null });
    hero.rotation.y = ry;
    hero.scale.setScalar(1.1);
    E.world.add(hero);
  };
  build();
  const spin = (dt) => { hero.rotation.y += dt * 0.6; hero.userData.animate(dt); };
  E.updaters.add(spin);
  frame(new THREE.Vector3(0, 0.75, 0), 2.1, { height: 0.12, minDist: 6.5 });

  const painted = new Set();
  let part = 0, score = 0;
  const el = show(`
    <div class="paint-top"><div class="ptask">🎨 Paint your hero</div><div class="pcount">0 of ${PARTS.length} parts painted</div></div>
    <div class="paint-bottom">
      <div class="ptabs">${PARTS.map((p, i) => `<button class="ptab" data-i="${i}">${p.label}</button>`).join('')}</div>
      <div class="swatches"></div>
      <button class="btn primary big done" disabled>My hero is ready ▶</button>
    </div>`, 'paint');
  const sw = el.querySelector('.swatches'), done = el.querySelector('.done'), count = el.querySelector('.pcount');

  const paintTabs = () => el.querySelectorAll('.ptab').forEach((t, i) => { t.classList.toggle('on', i === part); t.classList.toggle('got', painted.has(PARTS[i].key)); });
  const paintSwatches = () => {
    const P = PARTS[part];
    sw.innerHTML = P.items
      ? P.items.map(([v, e, l]) => `<button class="sw item ${look.prop === v || (!look.prop && !v) ? 'on' : ''}" data-v="${v}"><span>${e}</span><small>${l}</small></button>`).join('')
      : P.colors.map((c) => `<button class="sw ${look[P.key] === c ? 'on' : ''}" data-c="${c}" style="background:${hex(c)}" aria-label="colour"></button>`).join('');
    sw.querySelectorAll('.sw').forEach((b) => onTap(b, () => {
      if (P.items) look.prop = b.dataset.v; else look[P.key] = +b.dataset.c;
      build();
      setMode(hero, 'wave');
      setTimeout(() => hero && setMode(hero, 'idle'), 900);
      burst(new THREE.Vector3(0, 1.6, 0.8), { color: P.items ? [0xffc107, 0xffffff] : [P.colors ? +b.dataset.c : 0xffc107, 0xffffff], n: 14, speed: 4 });
      sfx.coin(part); vibrate(10);
      if (!painted.has(P.key)) {
        painted.add(P.key);
        score += 100; ctx.addScore(100);
        centerPop('+100', 'good');
        // move on to the next unpainted part by itself
        const next = PARTS.findIndex((x) => !painted.has(x.key));
        if (next >= 0) setTimeout(() => { part = next; paintTabs(); paintSwatches(); }, 350);
      }
      count.textContent = painted.size >= PARTS.length ? 'All done! Looking great 🔥' : `${painted.size} of ${PARTS.length} parts painted`;
      done.disabled = painted.size < 3;
      paintTabs(); paintSwatches();
    }));
  };
  el.querySelectorAll('.ptab').forEach((t) => onTap(t, () => { part = +t.dataset.i; paintTabs(); paintSwatches(); }));
  paintTabs(); paintSwatches();

  await new Promise((r) => onTap(done, r));
  if (painted.size >= PARTS.length) { score += 200; ctx.addScore(200); }
  ctx.setLook(look);
  setMode(hero, 'cheer');
  sfx.win();
  burst(new THREE.Vector3(0, 2.4, 0), { color: [0xec1923, 0xffc107, 0xffffff, 0x2db7f5], n: 40, speed: 6, confetti: true, life: 1.5 });
  await hide();
  hud.mid('');
  await new Promise((r) => setTimeout(r, 1100));
  E.updaters.delete(spin);
  return { score, stars: painted.size >= PARTS.length ? 3 : painted.size >= 4 ? 2 : 1, detail: 'Your hero is ready!' };
}
