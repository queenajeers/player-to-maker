// DOM overlay helpers: screens, HUD, floating text, banners, transitions.
import { sfx } from './audio.js';

const $ = (s, r = document) => r.querySelector(s);
export { $ };
const uiRoot = () => $('#ui');

export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

export function show(html, cls = '') {
  const root = uiRoot();
  root.innerHTML = '';
  const el = h(`<div class="screen ${cls}">${html}</div>`);
  root.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  return el;
}
export function hide() {
  const el = uiRoot().firstElementChild;
  if (!el) return Promise.resolve();
  el.classList.remove('in');
  el.classList.add('out');
  return new Promise((r) => setTimeout(() => { if (el.parentNode) el.remove(); r(); }, 220));
}

export function onTap(el, fn) {
  el.addEventListener('click', (e) => { sfx.click(); fn(e); });
}
export function waitTap(el) { return new Promise((r) => onTap(el, r)); }

// floating score text at screen position
export function floatText(x, y, text, cls = '') {
  const el = h(`<div class="float ${cls}">${text}</div>`);
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  $('#fx').appendChild(el);
  setTimeout(() => el.remove(), 1000);
}
export function centerPop(text, cls = '') {
  const el = h(`<div class="pop ${cls}">${text}</div>`);
  $('#fx').appendChild(el);
  setTimeout(() => el.remove(), 900);
}

// big slam banner between years
export function banner(kicker, title, sub = '') {
  const el = h(`<div class="banner"><div class="kicker">${kicker}</div><div class="title">${title}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`);
  $('#fx').appendChild(el);
  sfx.whoosh();
  return new Promise((r) => setTimeout(() => { el.classList.add('gone'); setTimeout(() => { el.remove(); r(); }, 300); }, 1500));
}

export async function countdown() {
  for (const n of ['3', '2', '1']) {
    sfx.count();
    centerPop(n, 'count');
    await new Promise((r) => setTimeout(r, 560));
  }
  sfx.go();
  centerPop('GO!', 'count go');
  await new Promise((r) => setTimeout(r, 300));
}

export function wipe(mid) {
  const w = $('#wipe');
  return new Promise((res) => {
    w.className = 'cover';
    setTimeout(async () => {
      if (mid) await mid();
      w.className = 'uncover';
      setTimeout(() => { w.className = ''; res(); }, 420);
    }, 380);
  });
}

// ---- HUD ----
export const hud = {
  el: null,
  init(steps) {
    this.el = $('#hud');
    this.el.innerHTML = `
      <div class="steps">${steps.map((s, i) => `<div class="step" data-i="${i}"><span>${s}</span></div>`).join('')}</div>
      <div class="hud-row">
        <div class="hud-score"><span class="lbl">SCORE</span><b id="hudScore">0</b></div>
        <div class="hud-mid" id="hudMid"></div>
        <div class="hud-right" id="hudRight"></div>
      </div>
      <div class="timebar" id="timebar"><i></i></div>`;
  },
  visible(v) { $('#hud').classList.toggle('on', v); },
  step(i) { this.el.querySelectorAll('.step').forEach((s, k) => { s.classList.toggle('done', k < i); s.classList.toggle('now', k === i); }); },
  score(v) {
    const b = $('#hudScore');
    b.textContent = Math.round(v).toLocaleString('en-IN');
    b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  },
  mid(html) { $('#hudMid').innerHTML = html; },
  right(html) { $('#hudRight').innerHTML = html; },
  time(k) { const tb = $('#timebar'); tb.classList.toggle('on', k !== null); if (k !== null) tb.firstElementChild.style.transform = `scaleX(${Math.max(0, k)})`; },
};

export function stars(n, max = 3) { return `<span class="stars">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('')}</span>`; }

export function countUp(el, to, dur = 1000, fmt = (v) => Math.round(v).toLocaleString('en-IN'), onTick) {
  return new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * e);
      if (onTick) onTick(k);
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
}

export function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
