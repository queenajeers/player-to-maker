// LAUNCH DAY: mash to build hype, launch the rocket, watch the downloads roll in, then the real proof.
import { E, THREE, clearWorld, showStage, frame, makeRocket, makeCharacter, setMode, makeGameBox, burst, shake, rand, drawCover, BRAND } from '../engine.js';
import { show, hide, onTap, hud, centerPop, countUp, esc, stars } from '../ui.js';
import { sfx, vibrate } from '../audio.js';
import { CONFIG } from '../config.js';

const HYPE_TIME = 5, MAX_TAPS = 50;

export function rupees(n) {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} crore`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} lakh`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
}

export async function play(ctx) {
  clearWorld();
  showStage(true);
  const rocket = makeRocket();
  rocket.position.set(0.6, 0, -0.3);
  E.world.add(rocket);
  const box = makeGameBox(ctx.gameName, ctx.genre);
  box.scale.setScalar(0.5);
  box.position.set(0.6, 2.3, 0.45);
  rocket.add(box);
  box.position.set(0, 1.7, 0.72);
  const hero = makeCharacter({ hoodie: ctx.role.hoodie, prop: ctx.role.prop });
  hero.position.set(-1.6, 0, 0.6);
  hero.rotation.y = 0.35;
  hero.scale.setScalar(0.85);
  E.world.add(hero);
  const anim = (dt) => hero.userData.animate(dt);
  E.updaters.add(anim);
  frame(new THREE.Vector3(-0.3, 2.1, 0), 2.8, { height: 0.2, minDist: 8 });

  // ---- phase 1: hype ----
  const el = show(`
    <div class="hype">
      <div class="hype-top"><div class="kicker">LAUNCH DAY</div><h2>TAP TAP TAP!</h2><p>Build hype for <b>${esc(ctx.gameName)}</b> before it goes live.</p></div>
      <div class="hype-meter"><i></i><span>HYPE 0%</span></div>
      <div class="hype-hint">Tap anywhere, as fast as you can</div>
    </div>`, 'hype-screen');
  const meter = el.querySelector('.hype-meter i'), mlbl = el.querySelector('.hype-meter span');
  let taps = 0, started = false, done = false;
  const tap = () => {
    if (done) return;
    if (!started) { started = true; startTimer(); }
    taps = Math.min(MAX_TAPS, taps + 1);
    const pts = 25;
    if (taps <= MAX_TAPS) ctx.addScore(pts);
    sfx.hype(taps); vibrate(8);
    meter.style.transform = `scaleX(${taps / MAX_TAPS})`;
    mlbl.textContent = taps >= MAX_TAPS ? 'HYPE MAXED! 🔥' : `HYPE ${Math.round((taps / MAX_TAPS) * 100)}%`;
    burst(new THREE.Vector3(rocket.position.x + rand(-0.6, 0.6), 0.3, rocket.position.z + 0.4), { color: [0xdddddd, 0xaaaaaa, 0xffffff], n: 3, speed: 2.5, gravity: -1, life: 0.9, size: 2 });
    rocket.rotation.z = rand(-1, 1) * 0.02 * (1 + taps / 10);
  };
  el.addEventListener('pointerdown', tap);
  let timerDone;
  const timerP = new Promise((r) => { timerDone = r; });
  function startTimer() {
    let t = 0;
    const u = (dt) => { t += dt; hud.time(1 - t / HYPE_TIME); if (t >= HYPE_TIME) { E.updaters.delete(u); timerDone(); } };
    E.updaters.add(u);
  }
  hud.time(1);
  await timerP;
  done = true;
  el.removeEventListener('pointerdown', tap);
  hud.time(null);
  const hypeScore = taps * 25;
  await hide();

  // ---- phase 2: launch ----
  setMode(hero, 'cheer');
  for (const n of ['3', '2', '1']) { sfx.count(); centerPop(n, 'count'); await new Promise((r) => setTimeout(r, 450)); }
  centerPop('LAUNCH!', 'count go');
  sfx.launch(); vibrate(200);
  rocket.userData.flame.visible = true;
  await new Promise((res) => {
    let t = 0, v = 0;
    const u = (dt) => {
      t += dt;
      v += dt * (6 + taps * 0.12);
      rocket.position.y += v * dt;
      rocket.rotation.z = Math.sin(t * 40) * 0.01;
      rocket.userData.flame.scale.y = 1 + Math.sin(t * 50) * 0.2;
      shake(0.18);
      if (Math.random() < 0.8) burst(new THREE.Vector3(rocket.position.x + rand(-0.3, 0.3), rocket.position.y - 0.3, rocket.position.z), { color: [0xffb03a, 0xff6a00, 0xffe9a0, 0xcccccc], n: 2, speed: 2, gravity: 2, life: 0.8, size: 1.8 });
      E.cam.goalLook.y = Math.min(rocket.position.y + 1, 14);
      if (t > 2.6) { E.updaters.delete(u); res(); }
    };
    E.updaters.add(u);
  });
  burst(new THREE.Vector3(0, 10, 0), { color: [BRAND.red, 0xffc107, 0xffffff, 0x2db7f5], n: 60, speed: 9, confetti: true, gravity: 5, life: 2 });
  sfx.win();

  // ---- phase 3: the store page ----
  const total = ctx.total();
  const downloads = Math.round(total * 38 + taps * 1500);
  const revenue = downloads * 6;
  const allStars = ctx.starsSoFar();
  const rating = Math.min(4.9, 3.6 + allStars * 0.11 + taps / 400).toFixed(1);
  const cover = document.createElement('canvas'); cover.width = 256; cover.height = 320;
  drawCover(cover.getContext('2d'), 256, 320, ctx.gameName, ctx.genre);

  const st = show(`
    <div class="card store">
      <div class="kicker">🎉 YOUR GAME IS LIVE</div>
      <div class="store-head">
        <img class="cover" src="${cover.toDataURL()}" alt="">
        <div><h2>${esc(ctx.gameName)}</h2><div class="dev">${esc(ctx.role.name)} · Backstage Pass student studio</div>
        <div class="rating">${rating} ${stars(Math.round(Number(rating)), 5)}</div></div>
      </div>
      <div class="store-stats">
        <div><b class="dl">0</b><span>downloads</span></div>
        <div><b class="rev">₹0</b><span>first-month revenue*</span></div>
      </div>
      <div class="fine">*A game estimate from your score. Real launches depend on the game.</div>
      <button class="btn primary next" disabled>How real students do it ▶</button>
    </div>`, 'center');
  const nx = st.querySelector('.next');
  let last = 0;
  await Promise.all([
    countUp(st.querySelector('.dl'), downloads, 1800, undefined, (k) => { const s = Math.floor(k * 30); if (s !== last) { last = s; sfx.tick(s); } }),
    countUp(st.querySelector('.rev'), revenue, 1800, (v) => rupees(v)),
  ]);
  sfx.coin(); nx.disabled = false;
  await new Promise((r) => onTap(nx, r));
  await hide();

  // ---- the real proof ----
  rocket.visible = false;
  setMode(hero, 'wave');
  frame(new THREE.Vector3(-1.6, 1.4, 0.6), 2.0, { height: 0.25 });
  const pr = show(`
    <div class="card proof">
      <div class="kicker">THIS IS NOT JUST A GAME</div>
      <h2>Real students. Real games. Real awards.</h2>
      <p>At Backstage Pass you build and finish games in mixed teams of coders, artists and designers, just like a real studio. These are games our students made:</p>
      <div class="games">${CONFIG.studentGames.map((g) => `<div class="g"><span>${g.e}</span><b>${esc(g.t)}</b></div>`).join('')}</div>
      <div class="awards">${CONFIG.awards.map((a) => `<div class="aw">🏆 ${esc(a)}</div>`).join('')}</div>
      <h3>Where our alumni build games</h3>
      <div class="alumni">${CONFIG.alumni.map((a) => `<div class="al"><b>${esc(a.n)}</b><span>${esc(a.r)}</span></div>`).join('')}</div>
      <button class="btn primary next">See my result ▶</button>
    </div>`, 'center scroll');
  await new Promise((r) => onTap(pr.querySelector('.next'), r));
  await hide();
  E.updaters.delete(anim);
  return { score: hypeScore, stars: taps >= 40 ? 3 : taps >= 25 ? 2 : 1, detail: `${taps} hype taps · ${downloads.toLocaleString('en-IN')} downloads`, downloads, revenue };
}
