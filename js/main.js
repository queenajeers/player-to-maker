// PLAYER → MAKER · your journey at Backstage Pass, as a game.
// Pick the game you want to make → every game needs a team → do each job yourself
// (design, art, code, test, launch) → "skill unlocked" after each → claim your pass.
import { initEngine, E, THREE, frame, snapCamera, makeCharacter, setMode, makeGameBox, makeController, showStage, clearWorld, GENRES, randomGameName, burst, BRAND } from './engine.js';
import { show, hide, onTap, hud, countdown, wipe, esc, stars, countUp, $ } from './ui.js';
import { initAudio, startMusic, sfx, toggleMute, isMuted } from './audio.js';
import { CONFIG } from './config.js';
import * as Stack from './levels/stack.js';
import * as Paint from './levels/paint.js';
import * as Bugs from './levels/bugs.js';
import * as Run from './levels/run.js';
import * as Launch from './levels/launch.js';
import { leadFlow, flushPending, savedLead, track } from './lead.js';

const params = new URLSearchParams(location.search);
if (params.get('ref')) localStorage.setItem('bp_from', params.get('ref').slice(0, 12));
const challenge = parseInt(params.get('vs') || '0', 10) || 0;

const RANKS = [
  { min: 6000, title: 'Game Legend 👑', short: 'LEGEND' },
  { min: 4200, title: 'Studio Boss 🚀', short: 'STUDIO BOSS' },
  { min: 2500, title: 'Game Maker ⚡', short: 'GAME MAKER' },
  { min: 0, title: 'Beginner 🌱', short: 'BEGINNER' },
];
const rankFor = (s) => RANKS.find((r) => s >= r.min);

// one chapter per job a game needs; the words live in config.js
const MODS = { design: Stack, art: Paint, code: Bugs, test: Run, launch: Launch };
const TIMED = { design: true, code: true, test: true };
const CHAPTERS = CONFIG.chapters.map((c) => ({ ...c, mod: MODS[c.id], timed: !!TIMED[c.id] }));

const S = {
  score: 0, results: [], genre: 'racing', gameName: '', t0: 0,
  look: { hoodie: BRAND.red, hair: 0x1a1210, skin: 0xc68e64, pants: 0x2a2d3a, shoes: 0xf5f5f5, prop: null },
  best: +localStorage.getItem('bp_best') || 0,
  plays: +localStorage.getItem('bp_plays') || 0,
};
const ctx = {
  get look() { return S.look; },
  setLook(l) { S.look = { ...l, prop: l.prop || null }; },
  get role() { return { name: 'Game Maker', emoji: '🎮', hoodie: S.look.hoodie, prop: S.look.prop, bonus: null, course: '' }; },
  get genre() { return S.genre; }, get gameName() { return S.gameName; },
  addScore(n) { S.score = Math.max(0, S.score + n); hud.score(S.score); },
  total: () => S.score,
  starsSoFar: () => S.results.reduce((a, r) => a + r.stars, 0),
};

// ---------------- boot ----------------
try { initEngine($('#c')); } catch (e) {
  $('#loader p').textContent = 'Your browser could not start 3D graphics. Please open this link in Chrome or Safari.';
  throw e;
}
hud.init(CHAPTERS.map((c) => c.emoji));
const muteBtn = $('#mute');
const paintMute = () => { muteBtn.textContent = isMuted() ? '🔇' : '🔊'; };
paintMute();
muteBtn.addEventListener('click', () => { initAudio(); toggleMute(); paintMute(); });
flushPending();
$('#loader').classList.add('gone');

main();

async function main() {
  // ?dev=N jumps straight to chapter N (0 design · 1 art · 2 code · 3 test · 4 launch), for testing
  const dev = params.has('dev') ? parseInt(params.get('dev'), 10) || 0 : -1;
  if (dev < 0) {
    await titleScreen();
    await pickGame();
    await meetTheTeam();
  } else { S.gameName = randomGameName(S.genre); initAudio(); window.__bp = { E, THREE }; }
  let from = Math.max(0, dev);
  for (;;) { // "play again" goes straight back to chapter 1
    await playJourney(from);
    from = 0;
    await whyUs();
    await results();
  }
}

function heroOnStage(x = 0, z = 0.5, s = 1) {
  const h = makeCharacter(S.look);
  h.position.set(x, 0, z); h.scale.setScalar(s);
  E.world.add(h);
  return h;
}

// ---------------- title ----------------
async function titleScreen() {
  clearWorld(); showStage(true); hud.visible(false);
  const hero = makeCharacter({ ...S.look, prop: 'laptop' });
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

  const el = show(`
    <div class="title-wrap">
      <div class="brand"><span class="bp-logo">BACKSTAGE<b>PASS</b></span><small>India's gaming college</small></div>
      <div class="title-mid">
        ${challenge ? `<div class="challenge">⚔️ A friend scored <b>${challenge.toLocaleString('en-IN')}</b>. Can you beat it?</div>` : ''}
        <h1 class="logo">PLAYER<span>→</span>MAKER</h1>
        <p class="tag">Play your journey at Backstage Pass.<br><b>Make your own game 🎮</b></p>
      </div>
      <div class="title-bottom">
        <button class="btn primary big play">▶ START</button>
        <div class="meta">${S.best ? `🏆 Your best: ${S.best.toLocaleString('en-IN')}` : '⏱ 3 minutes · 🔊 sound on'}</div>
      </div>
    </div>`, 'title');
  await new Promise((r) => onTap(el.querySelector('.play'), r));
  initAudio(); startMusic();
  track('start');
  await wipe(async () => { await hide(); E.updaters.delete(spin); });
}

// ---------------- 1 · pick the game you want to make ----------------
async function pickGame() {
  clearWorld(); showStage(true);
  if (!S.gameName) S.gameName = randomGameName(S.genre);
  const box = makeGameBox(S.gameName, S.genre);
  box.position.set(0, 2.2, 0);
  box.scale.setScalar(1.25);
  E.world.add(box);
  const hero = heroOnStage(-1.6, 0.6, 0.75); hero.rotation.y = 0.4;
  const anim = (dt, t) => { box.rotation.y = Math.sin(t * 0.9) * 0.45; box.position.y = 2.2 + Math.sin(t * 1.5) * 0.08; hero.userData.animate(dt); };
  E.updaters.add(anim);
  frame(new THREE.Vector3(0, 0.9, 0), 2.4, { height: 0.1, minDist: 7 });

  const el = show(`
    <div class="top-head"><div class="kicker">DAY 1 AT BACKSTAGE PASS</div><h2>What game do you want to make?</h2></div>
    <div class="name-bottom">
      <div class="genres">${Object.entries(GENRES).map(([k, g]) => `<button class="chip g" data-k="${k}">${g.emoji} ${g.label}</button>`).join('')}</div>
      <div class="name-label">Your game's name (tap to change)</div>
      <div class="name-row"><input class="gname" maxlength="24" value="${esc(S.gameName)}" aria-label="Game name"><button class="btn dice" aria-label="New name">🎲</button></div>
      <button class="btn primary big go">This is my game ▶</button>
    </div>`, 'namegame');
  const input = el.querySelector('.gname');
  const redraw = () => { box.userData.redraw(S.gameName || 'My Game', S.genre); };
  const paint = () => el.querySelectorAll('.g').forEach((b) => b.classList.toggle('on', b.dataset.k === S.genre));
  const pop = () => burst(box.position.clone(), { color: [0xffc107, 0xffffff], n: 10, speed: 3 });
  el.querySelectorAll('.g').forEach((b) => onTap(b, () => { S.genre = b.dataset.k; S.gameName = randomGameName(S.genre); input.value = S.gameName; paint(); redraw(); pop(); }));
  onTap(el.querySelector('.dice'), () => { S.gameName = randomGameName(S.genre); input.value = S.gameName; redraw(); pop(); });
  input.addEventListener('input', () => { S.gameName = input.value.trim(); redraw(); });
  paint();
  await new Promise((r) => onTap(el.querySelector('.go'), r));
  if (!S.gameName) S.gameName = randomGameName(S.genre);
  input.blur();
  await wipe(async () => { await hide(); E.updaters.delete(anim); });
}

// ---------------- 2 · every game needs a team ----------------
async function meetTheTeam() {
  clearWorld(); showStage(true);
  const looks = [
    { hoodie: 0x18c26a, skin: 0xe0ac80, hair: 0x1a1210 },
    { hoodie: 0xffb703, skin: 0xc68e64, hair: 0x5a3a22, prop: 'brush' },
    { hoodie: 0x2db7f5, skin: 0x8d5a3b, hair: 0x0d0d0d, prop: 'laptop' },
    { hoodie: 0x9b5cff, skin: 0xf1c6a0, hair: 0x3b2314, prop: 'vr' },
  ];
  const team = looks.map((o, i) => { const c = makeCharacter(o); c.position.set(-2.4 + i * 1.6, 0, 0); c.scale.setScalar(0.001); E.world.add(c); return c; });
  const anim = (dt) => team.forEach((c) => c.userData.animate(dt));
  E.updaters.add(anim);
  frame(new THREE.Vector3(0, -0.6, 0), 3.4, { height: 0.12, minDist: 8 });

  const roles = CHAPTERS.slice(0, 4);
  const el = show(`
    <div class="top-head"><h2>Every game needs a team</h2></div>
    <div class="team-bottom">
      <div class="team">${roles.map((c) => `<div class="tm"><span>${c.emoji}</span><b>${esc(c.role.replace('Game ', ''))}</b></div>`).join('')}</div>
      <p class="team-line">At Backstage Pass you learn every job.<br>Let's make <b>${esc(S.gameName)}</b>!</p>
      <button class="btn primary big go">Let's go ▶</button>
    </div>`, 'teamscreen');
  const cards = el.querySelectorAll('.tm');
  for (let i = 0; i < team.length; i++) { // the team pops in one by one
    await new Promise((r) => setTimeout(r, 300));
    team[i].scale.setScalar(0.95); setMode(team[i], 'wave');
    burst(team[i].position.clone().add(new THREE.Vector3(0, 2, 0)), { color: [0xffffff, 0xffc107], n: 10, speed: 3 });
    cards[i].classList.add('in'); sfx.pickup(i);
  }
  await new Promise((r) => onTap(el.querySelector('.go'), r));
  await wipe(async () => { await hide(); E.updaters.delete(anim); });
}

// ---------------- 3 · the chapters ----------------
async function chapterIntro(C, i) {
  clearWorld(); showStage(true);
  const hero = heroOnStage(0, 0.5);
  setMode(hero, 'wave');
  const anim = (dt) => hero.userData.animate(dt);
  E.updaters.add(anim);
  frame(new THREE.Vector3(0, -0.5, 0), 2.3, { height: 0.15, minDist: 6 });
  hud.step(i);
  const el = show(`
    <div class="card intro">
      <div class="kicker">STEP ${i + 1} OF ${CHAPTERS.length} · ${esc(C.role.toUpperCase())}</div>
      <div class="intro-emoji">${C.emoji}</div>
      <h2>${esc(C.need)}</h2>
      <p class="what">${esc(C.what)}</p>
      <div class="task"><span>YOUR TURN</span>${C.task}</div>
      <button class="btn primary big go">Start ▶</button>
    </div>`, 'bottom');
  await new Promise((r) => onTap(el.querySelector('.go'), r));
  await hide();
  E.updaters.delete(anim);
}

async function skillUnlocked(C, res) {
  const el = show(`
    <div class="card skill">
      <div class="kicker">🔓 SKILL UNLOCKED</div>
      <div class="badge">${C.emoji}</div>
      <h2>${esc(C.skill)}</h2>
      <div class="big-stars">${stars(res.stars)}</div>
      <div class="detail">${esc(res.detail)} · <b>+${Math.round(res.score).toLocaleString('en-IN')}</b></div>
      <div class="learn">
        <div class="learn-t">At Backstage Pass you'll learn:</div>
        ${C.learn.map((l) => `<div class="li">✓ ${esc(l)}</div>`).join('')}
      </div>
      <p class="promise">${esc(CONFIG.promise)}</p>
      <button class="btn primary big go">Next ▶</button>
    </div>`, 'center scroll');
  sfx.good();
  await new Promise((r) => onTap(el.querySelector('.go'), r));
  await hide();
}

async function playJourney(from = 0) {
  S.score = 0; S.results = []; S.t0 = Date.now();
  S.plays++; localStorage.setItem('bp_plays', S.plays);
  hud.score(0); hud.visible(true);
  for (let i = from; i < CHAPTERS.length; i++) {
    const C = CHAPTERS[i];
    await chapterIntro(C, i);
    if (C.timed) await countdown();
    const res = await C.mod.play(ctx);
    S.results.push({ key: C.skill, ...res });
    await skillUnlocked(C, res);
    await wipe(() => clearWorld());
  }
  hud.step(CHAPTERS.length);
  hud.visible(false);
}

// ---------------- 4 · why Backstage Pass ----------------
async function whyUs() {
  clearWorld(); showStage(true);
  const hero = heroOnStage(0, 0.5);
  setMode(hero, 'idle');
  const anim = (dt) => hero.userData.animate(dt);
  E.updaters.add(anim);
  frame(new THREE.Vector3(0, -0.5, 0), 2.3, { height: 0.15, minDist: 6 });
  const el = show(`
    <div class="card compare">
      <h2>Why Backstage Pass?</h2>
      <div class="cmp-legend"><span class="o">Other courses</span><span class="b">Backstage Pass</span></div>
      <div class="cmp">${CONFIG.compare.map((c, i) => `
        <div class="cmp-row cells" style="animation-delay:${0.15 + i * 0.25}s"><div class="o">${esc(c.other)}</div><div class="b">${esc(c.bsp)}</div></div>`).join('')}</div>
      <button class="btn primary big next">See my score ▶</button>
    </div>`, 'bottom');
  await new Promise((r) => onTap(el.querySelector('.next'), r));
  await hide();
  E.updaters.delete(anim);
}

// ---------------- 5 · results ----------------
async function results() {
  clearWorld(); showStage(true);
  const total = Math.round(S.score);
  const rank = rankFor(total);
  const newBest = total > S.best;
  if (newBest) { S.best = total; localStorage.setItem('bp_best', total); }
  track('finish', { score: total });

  const hero = heroOnStage(0, 0.5);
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
      <div class="kicker">${newBest ? '🏆 NEW BEST SCORE' : 'JOURNEY COMPLETE'}</div>
      <div class="total">0</div>
      <div class="rank">${rank.title}</div>
      ${beat}
      <div class="badges">${CHAPTERS.map((c) => `<span title="${esc(c.skill)}">${c.emoji}</span>`).join('')}</div>
      <p class="final-line">You designed, drew, coded, tested and launched <b>${esc(S.gameName)}</b>.<br><b>Want to do it for real?</b></p>
      <button class="btn primary big claim">${lead ? '🎟 Update my free pass' : '🎟 Get my free Backstage Pass'}</button>
      <button class="btn ghost again">↻ Play again</button>
    </div>`, 'center scroll');
  countUp(el.querySelector('.total'), total, 1400);
  const choice = await new Promise((r) => {
    onTap(el.querySelector('.claim'), () => r('claim'));
    onTap(el.querySelector('.again'), () => r('again'));
  });
  await hide();
  E.updaters.delete(anim);
  if (choice === 'claim') {
    track('form_open');
    await leadFlow({
      role: ctx.role, look: S.look, gameName: S.gameName, genre: S.genre, score: total, rank,
      levels: S.results.map((r) => `${r.key}: ${Math.round(r.score)} (${r.stars}★)`).join(' | '),
      playSeconds: Math.round((Date.now() - S.t0) / 1000), plays: S.plays,
    });
  }
  await wipe(() => clearWorld());
}
