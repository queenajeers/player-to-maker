// PLAYER → MAKER · game flow
import { initEngine, E, THREE, frame, snapCamera, makeCharacter, setMode, makeGameBox, makeController, showStage, clearWorld, GENRES, randomGameName, burst, BRAND } from './engine.js';
import { show, hide, onTap, hud, banner, countdown, wipe, esc, stars, countUp, $ } from './ui.js';
import { initAudio, startMusic, sfx, toggleMute, isMuted } from './audio.js';
import { CONFIG } from './config.js';
import * as Market from './levels/market.js';
import * as Bugs from './levels/bugs.js';
import * as Stack from './levels/stack.js';
import * as Run from './levels/run.js';
import * as Launch from './levels/launch.js';
import { leadFlow, flushPending, shareGame, savedLead, track } from './lead.js';

const params = new URLSearchParams(location.search);
if (params.get('ref')) localStorage.setItem('bp_from', params.get('ref').slice(0, 12));
const challenge = parseInt(params.get('vs') || '0', 10) || 0;

const RANKS = [
  { min: 7500, title: 'Industry Legend 👑', short: 'LEGEND' },
  { min: 5500, title: 'Studio Founder 🚀', short: 'FOUNDER' },
  { min: 3200, title: 'Indie Hero ⚡', short: 'INDIE HERO' },
  { min: 0, title: 'Rookie Dev 🌱', short: 'ROOKIE' },
];
const rankFor = (s) => RANKS.find((r) => s >= r.min);

const S = {
  score: 0, results: [], role: CONFIG.roles[0], genre: 'racing', gameName: '', t0: 0,
  best: +localStorage.getItem('bp_best') || 0,
  plays: +localStorage.getItem('bp_plays') || 0,
};
const ctx = {
  get role() { return S.role; }, get genre() { return S.genre; }, get gameName() { return S.gameName; },
  addScore(n) { S.score = Math.max(0, S.score + n); hud.score(S.score); },
  total: () => S.score,
  starsSoFar: () => S.results.reduce((a, r) => a + r.stars, 0),
};

const LEVELS = [
  { mod: Market, step: 'Y1', kicker: 'YEAR 1', title: 'THE BIG MONEY', sub: 'How big is the games industry, really?', how: ['💰 Guess HIGHER or LOWER', '🔥 Streaks score more', '📊 Real 2025 numbers'], tip: 'Before you build a game, know the business you are walking into.', timed: false },
  { mod: Bugs, step: 'Y2', kicker: 'YEAR 2', title: 'CODE IT', sub: 'Your game has bugs. Fix them fast.', how: ['🐞 Tap bugs to fix them', '✅ Never tap a feature', '⏱ 25 seconds'], tip: 'Real studios ship games, not exam papers. You learn by building.', timed: true, bonus: 'bugs' },
  { mod: Stack, step: 'Y3', kicker: 'YEAR 3', title: 'BUILD THE WORLD', sub: 'Stack the floors of your game world.', how: ['👆 Tap to drop each floor', '🎯 Perfect drops keep it wide', '🏗 Build as high as you can'], tip: 'Artists and coders build the same game side by side, like a real studio.', timed: true, bonus: 'stack' },
  { mod: Run, step: 'Y4', kicker: 'YEAR 4', title: 'CHOOSE YOUR PATH', sub: 'Grab what builds a career. Dodge what wastes 4 years.', how: ['👈 👉 Swipe or tap to switch lanes', '🎮 Grab mentors, jams, portfolio', '🧱 Dodge the walls'], tip: 'A portfolio of finished games opens studio doors. A marksheet alone doesn\'t.', timed: true, bonus: 'run' },
  { mod: Launch, step: '🚀', kicker: 'GRADUATION', title: 'LAUNCH DAY', sub: 'Ship your game to the world.', how: ['👆 Tap like crazy to build hype', '🚀 Watch it launch', '📈 Count your downloads'], tip: 'Every hit game started as someone\'s student project.', timed: false },
];

// ---------------- boot ----------------
try { initEngine($('#c')); } catch (e) {
  $('#loader p').textContent = 'Your browser could not start 3D graphics. Please open this link in Chrome or Safari.';
  throw e;
}
hud.init(LEVELS.map((l) => l.step));
const muteBtn = $('#mute');
const paintMute = () => { muteBtn.textContent = isMuted() ? '🔇' : '🔊'; };
paintMute();
muteBtn.addEventListener('click', () => { initAudio(); toggleMute(); paintMute(); });
flushPending();
$('#loader').classList.add('gone');

main();

async function main() {
  // ?dev=N jumps straight to level N (0-4) or 5 = results, for testing
  const dev = params.has('dev') ? parseInt(params.get('dev'), 10) || 0 : -1;
  if (dev < 0) {
    await titleScreen();
    await chooseRole();
    await nameGame();
  } else { S.gameName = randomGameName(S.genre); initAudio(); window.__bp = { E, THREE }; }
  let from = Math.max(0, dev);
  for (;;) { // "play again" jumps straight back into Year 1
    await playAll(from);
    from = 0;
    await results();
  }
}

// ---------------- title ----------------
async function titleScreen() {
  clearWorld(); showStage(true); hud.visible(false);
  const hero = makeCharacter({ hoodie: BRAND.red, prop: 'laptop' });
  hero.position.set(0, 0, 0.4);
  E.world.add(hero);
  const pad = makeController(); pad.position.set(-1.5, 2.1, -0.4); pad.scale.setScalar(0.75); E.world.add(pad);
  const box = makeGameBox('Your Game', 'scifi'); box.position.set(1.55, 1.9, -0.5); box.scale.setScalar(0.62); E.world.add(box);
  const spin = (dt, t) => {
    hero.userData.animate(dt);
    pad.rotation.set(0.5 + Math.sin(t) * 0.2, t * 0.8, Math.sin(t * 1.3) * 0.2); pad.position.y = 2.1 + Math.sin(t * 1.6) * 0.15;
    box.rotation.y = Math.sin(t * 0.7) * 0.6; box.position.y = 1.9 + Math.cos(t * 1.4) * 0.15;
  };
  E.updaters.add(spin);
  frame(new THREE.Vector3(0, 2.0, 0), 2.1, { height: 0.12, minDist: 5.5 });
  snapCamera();
  E.cam.pos.z += 6; E.cam.pos.y += 3;

  const lead = savedLead();
  const el = show(`
    <div class="title-wrap">
      <div class="brand"><span class="bp-logo">BACKSTAGE<b>PASS</b></span><small>Institute of Gaming · Since 2010</small></div>
      <div class="title-mid">
        ${challenge ? `<div class="challenge">⚔️ A friend scored <b>${challenge.toLocaleString('en-IN')}</b>. Can you beat it?</div>` : ''}
        <h1 class="logo">PLAYER<span>→</span>MAKER</h1>
        <p class="tag">4 years. 1 game. <b>Can you ship a hit?</b></p>
      </div>
      <div class="title-bottom">
        <button class="btn primary big play">▶ PLAY</button>
        <div class="meta">⏱ 3 minutes · 🔊 sound on${S.best ? ` · 🏆 best ${S.best.toLocaleString('en-IN')}` : ''}${lead ? ` · 🎟 ${esc(lead.name.split(' ')[0])}` : ''}</div>
        <div class="statrow">${CONFIG.stats.map((s) => `<div><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`).join('')}</div>
      </div>
    </div>`, 'title');
  await new Promise((r) => onTap(el.querySelector('.play'), r));
  initAudio(); startMusic();
  track('start');
  await wipe(async () => { await hide(); E.updaters.delete(spin); });
}

// ---------------- role ----------------
async function chooseRole() {
  clearWorld(); showStage(true);
  const xs = [-2.2, 0, 2.2];
  const chars = CONFIG.roles.map((r, i) => {
    const c = makeCharacter({ hoodie: r.hoodie, prop: r.prop, skin: [0xc68e64, 0xe0ac80, 0x8d5a3b][i], hair: [0x1a1210, 0x3b2314, 0x0d0d0d][i] });
    c.position.set(xs[i], 0, 0);
    E.world.add(c);
    return c;
  });
  let sel = Math.max(0, CONFIG.roles.indexOf(S.role));
  const anim = (dt) => chars.forEach((c, i) => {
    c.userData.animate(dt);
    const on = i === sel;
    const s = c.scale.x + ((on ? 1.05 : 0.78) - c.scale.x) * Math.min(1, dt * 10);
    c.scale.setScalar(s);
    c.position.z += ((on ? 1.0 : -0.4) - c.position.z) * Math.min(1, dt * 8);
    c.rotation.y += ((on ? 0 : (i - sel) * -0.3) - c.rotation.y) * Math.min(1, dt * 8);
  });
  E.updaters.add(anim);
  frame(new THREE.Vector3(0, -0.2, 0), 3.3, { height: 0.12, minDist: 8 });

  const el = show(`
    <div class="top-head"><div class="kicker">STEP 1 OF 2</div><h2>Who are you?</h2></div>
    <div class="role-bottom">
      <div class="tabs">${CONFIG.roles.map((r, i) => `<button class="tab" data-i="${i}">${r.emoji}<span>${esc(r.name.replace('The ', ''))}</span></button>`).join('')}</div>
      <div class="role-card"></div>
      <button class="btn primary big go">Choose ▶</button>
    </div>`, 'role');
  const card = el.querySelector('.role-card');
  const paint = () => {
    const r = CONFIG.roles[sel];
    el.querySelectorAll('.tab').forEach((t, i) => t.classList.toggle('on', i === sel));
    card.innerHTML = `<h3>${r.emoji} ${esc(r.name)}</h3><p>${esc(r.line)}</p><div class="course">🎓 ${esc(r.course)}</div><div class="bonus-line">⭐ Bonus ×1.25 in ${esc(r.bonusLabel)}</div>`;
    el.querySelector('.go').textContent = `Play as ${r.name.replace('The ', '')} ▶`;
    setMode(chars[sel], 'wave'); chars.forEach((c, i) => i !== sel && setMode(c, 'idle'));
  };
  el.querySelectorAll('.tab').forEach((t) => onTap(t, () => { sel = +t.dataset.i; paint(); }));
  // tap a character in 3D to select it
  const canvas = E.renderer.domElement;
  const pickChar = (e) => { const x = e.clientX / E.w; const i = x < 0.36 ? 0 : x > 0.64 ? 2 : 1; if (i !== sel) { sel = i; sfx.click(); paint(); } };
  canvas.addEventListener('pointerdown', pickChar);
  paint();
  await new Promise((r) => onTap(el.querySelector('.go'), r));
  canvas.removeEventListener('pointerdown', pickChar);
  S.role = CONFIG.roles[sel];
  setMode(chars[sel], 'cheer'); sfx.good();
  burst(chars[sel].position.clone().add(new THREE.Vector3(0, 2.2, 0)), { color: [S.role.hoodie, 0xffffff, BRAND.red], n: 26, speed: 5, confetti: true, life: 1.2 });
  await new Promise((r) => setTimeout(r, 500));
  await wipe(async () => { await hide(); E.updaters.delete(anim); });
}

// ---------------- name your game ----------------
async function nameGame() {
  clearWorld(); showStage(true);
  if (!S.gameName) S.gameName = randomGameName(S.genre);
  const box = makeGameBox(S.gameName, S.genre);
  box.position.set(0, 2.2, 0);
  box.scale.setScalar(1.25);
  E.world.add(box);
  const hero = makeCharacter({ hoodie: S.role.hoodie, prop: S.role.prop });
  hero.position.set(-1.6, 0, 0.6); hero.scale.setScalar(0.75); hero.rotation.y = 0.4;
  E.world.add(hero);
  const anim = (dt, t) => { box.rotation.y = Math.sin(t * 0.9) * 0.45; box.position.y = 2.2 + Math.sin(t * 1.5) * 0.08; hero.userData.animate(dt); };
  E.updaters.add(anim);
  frame(new THREE.Vector3(0, 0.9, 0), 2.4, { height: 0.1, minDist: 7 });

  const el = show(`
    <div class="top-head"><div class="kicker">STEP 2 OF 2</div><h2>Name your first game</h2></div>
    <div class="name-bottom">
      <div class="genres">${Object.entries(GENRES).map(([k, g]) => `<button class="chip g" data-k="${k}">${g.emoji} ${g.label}</button>`).join('')}</div>
      <div class="name-row"><input class="gname" maxlength="24" value="${esc(S.gameName)}" aria-label="Game name"><button class="btn dice" aria-label="New name">🎲</button></div>
      <button class="btn primary big go">Start Year 1 ▶</button>
    </div>`, 'namegame');
  const input = el.querySelector('.gname');
  const redraw = () => { box.userData.redraw(S.gameName || 'My Game', S.genre); };
  const paint = () => el.querySelectorAll('.g').forEach((b) => b.classList.toggle('on', b.dataset.k === S.genre));
  el.querySelectorAll('.g').forEach((b) => onTap(b, () => { S.genre = b.dataset.k; S.gameName = randomGameName(S.genre); input.value = S.gameName; paint(); redraw(); spinBox(); }));
  onTap(el.querySelector('.dice'), () => { S.gameName = randomGameName(S.genre); input.value = S.gameName; redraw(); spinBox(); });
  input.addEventListener('input', () => { S.gameName = input.value.trim(); redraw(); });
  function spinBox() { burst(box.position.clone(), { color: [0xffc107, 0xffffff], n: 10, speed: 3 }); }
  paint();
  await new Promise((r) => onTap(el.querySelector('.go'), r));
  if (!S.gameName) S.gameName = randomGameName(S.genre);
  input.blur();
  await wipe(async () => { await hide(); E.updaters.delete(anim); });
}

// ---------------- the four years ----------------
async function intro(L, i) {
  clearWorld(); showStage(true);
  const hero = makeCharacter({ hoodie: S.role.hoodie, prop: S.role.prop });
  hero.position.set(0, 0, 0.5);
  E.world.add(hero);
  setMode(hero, 'wave');
  const anim = (dt) => hero.userData.animate(dt);
  E.updaters.add(anim);
  frame(new THREE.Vector3(0, -0.5, 0), 2.3, { height: 0.15, minDist: 6 });
  hud.step(i);
  await banner(L.kicker, L.title, L.sub);
  const hasBonus = L.bonus && S.role.bonus === L.bonus;
  const el = show(`
    <div class="card intro">
      <div class="kicker">${L.kicker}</div>
      <h2>${L.title}</h2>
      <ul class="how">${L.how.map((x) => `<li>${x}</li>`).join('')}</ul>
      ${hasBonus ? `<div class="bonus-line">⭐ ${esc(S.role.name)} bonus: ×1.25 points here</div>` : ''}
      <div class="mentor"><span class="av">🧑‍🏫</span><p>${esc(L.tip)}<small>Mentor tip · industry veterans with 10+ years</small></p></div>
      <button class="btn primary big go">${L.timed ? 'Ready!' : 'Let\'s go ▶'}</button>
    </div>`, 'bottom');
  await new Promise((r) => onTap(el.querySelector('.go'), r));
  await hide();
  E.updaters.delete(anim);
}

async function levelResult(L, res) {
  const el = show(`
    <div class="card result">
      <div class="kicker">${L.kicker} · ${L.title}</div>
      <div class="big-stars">${stars(res.stars)}</div>
      <div class="pts">+${Math.round(res.score).toLocaleString('en-IN')}</div>
      <div class="detail">${esc(res.detail)}</div>
      <button class="btn primary go">Continue ▶</button>
    </div>`, 'center');
  sfx.good();
  await new Promise((r) => onTap(el.querySelector('.go'), r));
  await hide();
}

async function playAll(from = 0) {
  S.score = 0; S.results = []; S.t0 = Date.now();
  S.plays++; localStorage.setItem('bp_plays', S.plays);
  hud.score(0); hud.visible(true);
  for (let i = from; i < LEVELS.length; i++) {
    const L = LEVELS[i];
    await intro(L, i);
    if (L.timed) await countdown();
    const res = await L.mod.play(ctx);
    S.results.push({ key: L.title, ...res });
    // the market and launch levels end on their own summary cards
    if (L.mod !== Market && L.mod !== Launch) await levelResult(L, res);
    await wipe(() => clearWorld());
  }
  hud.step(LEVELS.length);
  hud.visible(false);
}

// ---------------- results ----------------
async function results() {
  clearWorld(); showStage(true);
  const total = Math.round(S.score);
  const rank = rankFor(total);
  const newBest = total > S.best;
  if (newBest) { S.best = total; localStorage.setItem('bp_best', total); }
  track('finish', { score: total });

  const hero = makeCharacter({ hoodie: S.role.hoodie, prop: S.role.prop });
  hero.position.set(0, 0, 0.5);
  E.world.add(hero);
  setMode(hero, 'cheer');
  const anim = (dt) => hero.userData.animate(dt);
  E.updaters.add(anim);
  frame(new THREE.Vector3(0, 1.6, 0), 2.2, { height: 0.15, minDist: 6 });
  burst(new THREE.Vector3(0, 3, 0), { color: [BRAND.red, 0xffc107, 0xffffff, 0x2db7f5], n: 60, speed: 8, confetti: true, gravity: 5, life: 2 });
  sfx.win();

  const lead = savedLead();
  const beat = challenge ? (total > challenge ? `<div class="challenge win">⚔️ You beat your friend's ${challenge.toLocaleString('en-IN')}!</div>` : `<div class="challenge">⚔️ Your friend scored ${challenge.toLocaleString('en-IN')}. Try again?</div>`) : '';
  const el = show(`
    <div class="card final">
      <div class="kicker">${newBest ? '🏆 NEW BEST SCORE' : 'YOUR 4 YEARS'}</div>
      <div class="total">0</div>
      <div class="rank">${rank.title}</div>
      ${beat}
      <div class="lv">${S.results.map((r) => `<div class="lvr"><span>${esc(r.key)}</span>${stars(r.stars)}<b>${Math.round(r.score).toLocaleString('en-IN')}</b></div>`).join('')}</div>
      <button class="btn primary big claim">${lead ? '🎟 Update my Backstage Pass' : '🎟 Claim my free Backstage Pass'}</button>
      <div class="row2">
        <button class="btn ghost share">⚔️ Challenge a friend</button>
        <button class="btn ghost again">↻ Play again</button>
      </div>
    </div>`, 'center scroll');
  countUp(el.querySelector('.total'), total, 1400);
  onTap(el.querySelector('.share'), () => shareGame(total, S.gameName));
  const choice = await new Promise((r) => {
    onTap(el.querySelector('.claim'), () => r('claim'));
    onTap(el.querySelector('.again'), () => r('again'));
  });
  await hide();
  E.updaters.delete(anim);
  if (choice === 'claim') {
    track('form_open');
    await leadFlow({
      role: S.role, gameName: S.gameName, genre: S.genre, score: total, rank,
      levels: S.results.map((r) => `${r.key}: ${Math.round(r.score)} (${r.stars}★)`).join(' | '),
      playSeconds: Math.round((Date.now() - S.t0) / 1000), plays: S.plays,
    });
  }
  await wipe(() => clearWorld());
}
