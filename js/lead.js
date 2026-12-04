// The finale: a personalised 3D Backstage Pass + the sign-up form that sends to the admissions sheet.
import { E, THREE, clearWorld, showStage, frame, textCanvas, roundRect, burst, FONT, BRAND } from './engine.js';
import { show, hide, onTap, esc } from './ui.js';
import { sfx, vibrate } from './audio.js';
import { CONFIG } from './config.js';

const LS = { lead: 'bp_lead', pending: 'bp_pending', ref: 'bp_ref', from: 'bp_from' };

export function myRef() {
  let r = localStorage.getItem(LS.ref);
  if (!r) { r = Math.random().toString(36).slice(2, 8).toUpperCase(); localStorage.setItem(LS.ref, r); }
  return r;
}
export function savedLead() { try { return JSON.parse(localStorage.getItem(LS.lead) || 'null'); } catch (e) { return null; } }

// ---------- sending ----------
function queue() { try { return JSON.parse(localStorage.getItem(LS.pending) || '[]'); } catch (e) { return []; } }
export async function flushPending() {
  if (!CONFIG.sheetUrl) return false;
  const q = queue(), keep = [];
  for (const d of q) {
    try {
      await fetch(CONFIG.sheetUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) });
    } catch (e) { keep.push(d); }
  }
  localStorage.setItem(LS.pending, JSON.stringify(keep));
  return keep.length === 0;
}
function enqueue(d) { const q = queue(); q.push(d); localStorage.setItem(LS.pending, JSON.stringify(q.slice(-30))); }

// anonymous play counts (no personal data) so the team can see plays vs sign-ups
export function track(event, extra = {}) {
  if (!CONFIG.sheetUrl) return;
  const p = new URLSearchParams(location.search);
  const body = JSON.stringify({ type: 'event', event, ref: myRef(), from: localStorage.getItem(LS.from) || '', utm_source: p.get('utm_source') || '', ...extra, ts: new Date().toISOString() });
  try { fetch(CONFIG.sheetUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, keepalive: true }); } catch (e) { /* offline: skip */ }
}

// ---------- share ----------
export function shareLink() {
  const base = CONFIG.shareUrl || (location.origin + location.pathname);
  return `${base}?ref=${myRef()}`;
}
export async function shareGame(score, gameName) {
  const url = `${shareLink()}&vs=${Math.round(score)}`;
  const text = `I just shipped my own game "${gameName}" and scored ${Math.round(score).toLocaleString('en-IN')} in PLAYER → MAKER 🎮🚀 Can you beat me?`;
  if (navigator.share) {
    try { await navigator.share({ title: 'PLAYER → MAKER', text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank');
}

// ---------- the 3D pass ----------
function drawPass(g, w, h, d) {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; roundRect(g, 0, 0, w, h, 36); g.fill();
  g.save(); roundRect(g, 0, 0, w, h, 36); g.clip();
  g.fillStyle = '#ec1923'; g.fillRect(0, 0, w, 190);
  g.fillStyle = '#0d0c12'; g.fillRect(0, h - 120, w, 120);
  g.restore();
  // slot
  g.fillStyle = '#0d0c12'; roundRect(g, w / 2 - 60, 26, 120, 22, 11); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 52px ${FONT}`; g.fillText('BACKSTAGE PASS', w / 2, 100);
  g.font = `700 22px ${FONT}`; g.fillText('ALL ACCESS · ' + CONFIG.intake.toUpperCase(), w / 2, 150);
  // avatar
  g.fillStyle = '#f1f0f5'; g.beginPath(); g.arc(w / 2, 300, 86, 0, 7); g.fill();
  g.strokeStyle = '#ec1923'; g.lineWidth = 8; g.stroke();
  g.font = `96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.fillText(d.emoji, w / 2, 306);
  // name
  g.fillStyle = '#0d0c12';
  let fs = 60; const nm = (d.name || 'YOUR NAME').toUpperCase();
  g.font = `900 ${fs}px ${FONT}`;
  while (g.measureText(nm).width > w - 60 && fs > 26) { fs -= 2; g.font = `900 ${fs}px ${FONT}`; }
  g.fillStyle = d.name ? '#0d0c12' : '#b9b6c4';
  g.fillText(nm, w / 2, 440);
  g.fillStyle = '#ec1923'; g.font = `800 28px ${FONT}`; g.fillText(d.role.toUpperCase(), w / 2, 490);
  g.fillStyle = '#55525f'; g.font = `600 24px ${FONT}`; g.fillText(`Creator of "${d.game}"`, w / 2, 532);
  // stats
  g.fillStyle = '#f1f0f5'; roundRect(g, 40, 568, w - 80, 104, 18); g.fill();
  g.fillStyle = '#0d0c12'; g.font = `900 40px ${FONT}`;
  g.fillText(Math.round(d.score).toLocaleString('en-IN'), w / 2 - 105, 610);
  g.fillText(d.rankShort, w / 2 + 105, 610);
  g.fillStyle = '#77737f'; g.font = `700 18px ${FONT}`;
  g.fillText('SCORE', w / 2 - 105, 648); g.fillText('RANK', w / 2 + 105, 648);
  // barcode
  g.fillStyle = '#fff';
  let x = 60; const seed = (d.ref || 'ABCDEF').split('').map((c) => c.charCodeAt(0));
  for (let i = 0; x < w - 60; i++) { const bw = 2 + ((seed[i % seed.length] + i * 7) % 5); g.fillRect(x, h - 96, bw, 52); x += bw + 3; }
  g.font = `700 16px ${FONT}`; g.fillText(`#${d.ref}`, w / 2, h - 26);
  if (d.verified) {
    g.save(); g.translate(w - 112, 236); g.rotate(-0.32);
    g.strokeStyle = '#18a558'; g.lineWidth = 8; roundRect(g, -100, -38, 200, 76, 14); g.stroke();
    g.fillStyle = '#18a558'; g.font = `900 36px ${FONT}`; g.fillText('CLAIMED ✓', 0, 2);
    g.restore();
  }
}

function makePass(data) {
  const W = 512, H = 820;
  const { tex, canvas } = textCanvas((g) => drawPass(g, W, H, data), W, H);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4 * (H / W)), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, transparent: true, side: THREE.DoubleSide }));
  const strapMat = new THREE.MeshStandardMaterial({ color: BRAND.red, roughness: 0.6 });
  const pivot = new THREE.Group();
  const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4, 0.02), strapMat); strapL.position.set(-0.5, 3.6, -0.02); strapL.rotation.z = -0.14;
  const strapR = strapL.clone(); strapR.position.x = 0.5; strapR.rotation.z = 0.14;
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.08), new THREE.MeshStandardMaterial({ color: 0xc0c0c8, metalness: 0.8, roughness: 0.3 }));
  clip.position.set(0, 1.85, 0.02);
  card.position.y = 0;
  pivot.add(strapL, strapR, clip, card);
  pivot.userData.redraw = (d) => { drawPass(canvas.getContext('2d'), W, H, d); tex.needsUpdate = true; };
  return pivot;
}

// ---------- the form ----------
const INTEREST = [['🤔', 'Just curious'], ['🙂', 'Interested'], ['😃', 'Very interested'], ['🏫', 'Want to visit campus'], ['🚀', 'Ready to apply']];
const WHEN = ['2027 intake', '2028 intake', 'Not sure yet'];

export async function leadFlow(game) {
  clearWorld();
  showStage(true);
  const prev = savedLead() || {};
  const passData = { name: prev.name || '', role: game.role.name, emoji: game.role.emoji, game: game.gameName, score: game.score, rankShort: game.rank.short, ref: myRef(), verified: false };
  const pass = makePass(passData);
  pass.position.set(0, 2.6, 0);
  E.world.add(pass);
  let swingT = 0;
  const swing = (dt) => { swingT += dt; pass.rotation.z = Math.sin(swingT * 1.3) * 0.05; pass.rotation.y = Math.sin(swingT * 0.8) * 0.28; };
  E.updaters.add(swing);
  frame(new THREE.Vector3(0, 0.9, 0), 2.0, { height: 0.05, minDist: 6 });
  burst(new THREE.Vector3(0, 3, 0), { color: [BRAND.red, 0xffc107, 0xffffff], n: 30, speed: 6, confetti: true, life: 1.6, gravity: 5 });

  const roleCourse = CONFIG.courses.find((c) => c.startsWith(game.role.course.split(' (')[0])) || CONFIG.courses[0];
  const el = show(`
    <div class="sheet">
      <div class="sheet-grip"></div>
      <div class="kicker">🎟 CLAIM YOUR BACKSTAGE PASS</div>
      <h2>Get a free 1-on-1 career session with our admissions team</h2>
      <p class="sub">We'll help you pick the right course, show you student games and plan your ${esc(CONFIG.intake)} application.</p>
      <form novalidate autocomplete="on">
        <label>Your name<input name="fullname" required maxlength="60" autocomplete="name" placeholder="First and last name" value="${esc(prev.name || '')}"></label>
        <label>Mobile (WhatsApp)<input name="phone" required inputmode="tel" autocomplete="tel" placeholder="10-digit number" value="${esc(prev.phone || '')}"></label>
        <div class="row2">
          <label>Email<input name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com" value="${esc(prev.email || '')}"></label>
          <label>City<input name="city" required autocomplete="address-level2" placeholder="Your city" value="${esc(prev.city || '')}"></label>
        </div>
        <label>You are in<select name="qualification" required><option value="">Choose…</option>${CONFIG.qualifications.map((q) => `<option ${prev.qualification === q ? 'selected' : ''}>${esc(q)}</option>`).join('')}</select></label>
        <label>Course you like<select name="course" required>${CONFIG.courses.map((c) => `<option ${(prev.course || roleCourse) === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <div class="field"><span class="flabel">How interested are you?</span>
          <div class="emojis">${INTEREST.map(([e, l], i) => `<button type="button" class="emo ${prev.interest === i + 1 ? 'on' : ''}" data-v="${i + 1}"><span>${e}</span><small>${l}</small></button>`).join('')}</div>
        </div>
        <div class="field"><span class="flabel">When would you like to join?</span>
          <div class="chips">${WHEN.map((w) => `<button type="button" class="chip ${prev.joinWhen === w ? 'on' : ''}" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>
        </div>
        <label>Parent's mobile <em>(optional)</em><input name="parentPhone" inputmode="tel" placeholder="10-digit number" value="${esc(prev.parentPhone || '')}"></label>
        <input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label class="consent"><input type="checkbox" name="consent" ${prev.consent ? 'checked' : ''}> <span>Backstage Pass may contact me by call, WhatsApp or email about admissions.</span></label>
        <div class="err" role="alert"></div>
        <button type="submit" class="btn primary big">Claim my pass 🎟</button>
        <p class="privacy">Your details go only to the Backstage Pass admissions team.</p>
      </form>
    </div>`, 'lead');

  const form = el.querySelector('form');
  const err = el.querySelector('.err');
  let interest = prev.interest || 0, joinWhen = prev.joinWhen || '';
  el.querySelectorAll('.emo').forEach((b) => onTap(b, () => { interest = +b.dataset.v; el.querySelectorAll('.emo').forEach((x) => x.classList.toggle('on', x === b)); }));
  el.querySelectorAll('.chip').forEach((b) => onTap(b, () => { joinWhen = b.dataset.v; el.querySelectorAll('.chip').forEach((x) => x.classList.toggle('on', x === b)); }));
  form.elements.fullname.addEventListener('input', () => { passData.name = form.elements.fullname.value.trim(); pass.userData.redraw(passData); });

  const cleanPhone = (v) => { let d = String(v).replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1); return d; };

  const submitted = await new Promise((resolve) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = form.elements;
      const name = f.fullname.value.trim(), phone = cleanPhone(f.phone.value), email = f.email.value.trim(), city = f.city.value.trim();
      const parent = cleanPhone(f.parentPhone.value);
      const problems = [];
      if (name.length < 2) problems.push('your name');
      if (!/^[6-9]\d{9}$/.test(phone)) problems.push('a 10-digit mobile number');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push('a valid email (or leave it empty)');
      if (!city) problems.push('your city');
      if (!f.qualification.value) problems.push('what you are studying now');
      if (!interest) problems.push('how interested you are');
      if (parent && !/^[6-9]\d{9}$/.test(parent)) problems.push("a 10-digit parent's number (or leave it empty)");
      if (!f.consent.checked) problems.push('the tick box so we can contact you');
      if (problems.length) { err.textContent = `Please add ${problems.join(', ')}.`; sfx.bad(); vibrate(40); return; }
      err.textContent = '';
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Sending…';

      const p = new URLSearchParams(location.search);
      const lead = {
        type: 'lead',
        leadId: prev.leadId || `${myRef()}-${Date.now().toString(36)}`,
        ts: new Date().toISOString(),
        name, phone, email, city,
        qualification: f.qualification.value, course: f.course.value,
        interest, interestLabel: INTEREST[interest - 1][1], joinWhen,
        parentPhone: parent, consent: true,
        score: Math.round(game.score), rank: game.rank.title, role: game.role.name, gameName: game.gameName, genre: game.genre,
        levels: game.levels, playSeconds: game.playSeconds, plays: game.plays,
        ref: myRef(), referredBy: localStorage.getItem(LS.from) || '',
        utm_source: p.get('utm_source') || '', utm_medium: p.get('utm_medium') || '', utm_campaign: p.get('utm_campaign') || '',
        device: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : 'desktop',
      };
      localStorage.setItem(LS.lead, JSON.stringify({ ...lead }));
      if (!f.website.value) { enqueue(lead); await flushPending(); }
      resolve(lead);
    });
  });

  // stamp the pass
  passData.verified = true; passData.name = submitted.name;
  pass.userData.redraw(passData);
  sfx.win(); vibrate([30, 40, 30]);
  burst(new THREE.Vector3(0, 2.6, 0.5), { color: [0x18a558, 0xffffff, 0xffc107, BRAND.red], n: 50, speed: 7, confetti: true, life: 1.8, gravity: 5 });
  await hide();

  const first = esc(submitted.name.split(' ')[0]);
  const wa = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(`Hi Backstage Pass! I'm ${submitted.name} from ${submitted.city}. I just played PLAYER → MAKER (score ${submitted.score}) and I'm interested in ${submitted.course}.`)}`;
  frame(new THREE.Vector3(0, 1.4, 0), 2.2, { height: 0.05, minDist: 6 });
  const done = show(`
    <div class="sheet done">
      <div class="kicker">✅ PASS CLAIMED</div>
      <h2>You're on the list, ${first}!</h2>
      <p class="sub">Our admissions team will reach out on WhatsApp soon. Can't wait? Talk to us now:</p>
      <a class="btn wa big" href="${wa}" target="_blank" rel="noopener">💬 Chat with a counsellor</a>
      <div class="row2">
        <a class="btn ghost" href="tel:${CONFIG.phone}">📞 Call us</a>
        <a class="btn ghost" href="${CONFIG.applyUrl}" target="_blank" rel="noopener">📝 Apply now</a>
      </div>
      <button class="btn primary share">⚔️ Challenge a friend</button>
      <button class="btn ghost again">↻ Play again to beat ${Math.round(game.score).toLocaleString('en-IN')}</button>
    </div>`, 'lead');
  onTap(done.querySelector('.share'), () => shareGame(game.score, game.gameName));
  await new Promise((r) => onTap(done.querySelector('.again'), r));
  await hide();
  E.updaters.delete(swing);
}
