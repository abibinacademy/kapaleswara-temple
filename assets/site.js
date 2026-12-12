{
const S = (() => {
  let o = null;
  try { o = JSON.parse(localStorage.getItem('kk-content') || 'null'); } catch (e) {}
  // older saved copies lack newer fields (hero, tale, gallery): fill them from the defaults
  return o && o.name ? { ...window.SITE_DEFAULT, ...o } : window.SITE_DEFAULT;
})();
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = window.gsap, ST = window.ScrollTrigger;
if (G && ST) G.registerPlugin(ST);

let L = 'ml';
try { L = localStorage.getItem('kk-lang') || 'ml'; } catch (e) {}
const ml = () => L === 'ml';
const pick = o => (o && typeof o === 'object' && !Array.isArray(o)) ? (o[L] ?? o.en ?? '') : (o ?? '');
const get = p => p.split('.').reduce((o, k) => o?.[k], S);
const loc = () => ml() ? 'ml-IN' : 'en-IN';
const pd = d => new Date(d + 'T00:00');
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const clock = t => { const [h, m] = t.split(':').map(Number); return { hm: `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`, ap: h < 12 ? 'am' : 'pm' }; };
const inr = n => '₹' + Number(n).toLocaleString('en-IN');

/* ---------- render ---------- */
function splitWords(el, text, cls) {
  el.innerHTML = String(text).split(/\s+/).map(w => cls === 'w' ? `<span class="w"><span>${esc(w)}</span></span>` : `<span class="wd">${esc(w)}</span>`).join(' ');
}

function openState(now) {
  const m = now.getHours() * 60 + now.getMinutes(), T = S.timings.map(t => toMin(t.t));
  const open = (m >= T[0] && m < T[2]) || (T.length > 5 && m >= T[3] && m < T[5]);
  const nx = T.findIndex(x => x > m);
  return { m, open, nx };
}

/* a day at the sreekovil: sky colour, sun/moon and the door follow the scroll through the day */
const SKY = [ // minute, top, horizon
  [270, '#05070d', '#0b1220'], [330, '#141a33', '#5b3b4a'], [390, '#2a3a5c', '#c77a4e'], [600, '#33506e', '#7b97ad'],
  [900, '#2c4763', '#8aa2b4'], [1080, '#2a2540', '#c4643a'], [1140, '#141630', '#5a2c34'], [1230, '#05070d', '#0b1220']];
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
let dinamLast = -1;
function renderDinam(p) {
  const A = 270, B = 1230, m = A + (B - A) * p, T = S.timings;
  let k = SKY.findIndex(s => s[0] > m); if (k < 1) k = k === 0 ? 1 : SKY.length - 1;
  const [m0, t0, h0] = SKY[k - 1], [m1, t1, h1] = SKY[k], f = Math.max(0, Math.min(1, (m - m0) / (m1 - m0)));
  const sky = $('#sky'); if (!sky) return;
  sky.style.setProperty('--top', mix(t0, t1, f)); sky.style.setProperty('--hor', mix(h0, h1, f));
  const day = m > 360 && m < 1110, a = Math.PI * (day ? 1 - (m - 360) / 750 : (m < 360 ? .25 + (360 - m) / 360 * .5 : .375 - (m - 1110) / 120 * .125));
  const orb = $('#orb'); orb.classList.toggle('moon', !day);
  orb.style.left = (50 + 40 * Math.cos(a)) + '%'; orb.style.top = (78 - 58 * Math.sin(a)) + '%';
  // sun and moon swap places at 6:00 and 18:30: fade through the swap so nothing jumps back across the sky
  orb.style.opacity = Math.min(1, Math.abs(m - 360) / 20, Math.abs(m - 1110) / 20);
  sky.style.setProperty('--dark', day ? 0 : 1);
  const i = T.reduce((r, t, n) => toMin(t.t) <= m ? n : r, 0), mm = Math.round(m), c = clock(`${Math.floor(mm / 60)}:${mm % 60}`);
  $('#dTime').innerHTML = `${c.hm}<small>${c.ap}</small>`;
  const st = openState(new Date(2000, 0, 1, Math.floor(mm / 60), mm % 60));
  $('#door').classList.toggle('open', st.open);
  $('#kLamps').classList.toggle('lit', m >= 1100 || (m < 390 && st.open));
  if (i !== dinamLast) {
    dinamLast = i;
    const n = $('.dinam-now'); n.classList.toggle('in', false); void n.offsetWidth; n.classList.add('in');
    $('#dName').textContent = pick(T[i]); $('#dNote').textContent = pick(T[i].n);
  }
}

function tick(now) {
  const st = openState(now), T = S.timings, nxT = T[st.nx];
  $('#status .dot')?.classList.toggle('off', !st.open);
  $('#status span').textContent = (st.open ? (ml() ? 'നട തുറന്നിരിക്കുന്നു' : 'The nada is open') : (ml() ? 'നട അടച്ചിരിക്കുന്നു' : 'The nada is closed'))
    + (nxT ? ` · ${ml() ? 'അടുത്തത്' : 'next'} ${pick(nxT).split(/[,·]/)[0].trim()} ${clock(nxT.t).hm}`
      : ` · ${ml() ? 'നാളെ രാവിലെ' : 'opens tomorrow at'} ${clock(T[0].t).hm}${ml() ? 'ന് തുറക്കും' : ' am'}`);
  $('#times').innerHTML = T.map((t, i) => { const c = clock(t.t); return `<li class="${i === st.nx ? 'next' : toMin(t.t) <= st.m ? 'past' : ''}"><time>${c.hm}<small>${c.ap}</small></time><span>${esc(pick(t))}</span></li>`; }).join('');
}

let dinamP = .02;
const PANCHA = [
  { s: 'ന', en: 'Na', e: { ml: 'ഭൂമി', en: 'Earth' } },
  { s: 'മഃ', en: 'Ma', e: { ml: 'ജലം', en: 'Water' } },
  { s: 'ശി', en: 'Shi', e: { ml: 'അഗ്നി', en: 'Fire' } },
  { s: 'വാ', en: 'Va', e: { ml: 'വായു', en: 'Air' } },
  { s: 'യ', en: 'Ya', e: { ml: 'ആകാശം', en: 'Space' } }
];
function renderPancha() {
  $('#syl').innerHTML = PANCHA.map(p => `<li><b>${p.s}</b><span>${ml() ? '' : p.en}<small>${esc(pick(p.e))}</small></span></li>`).join('');
  $('#panchaNote').textContent = ml()
    ? 'പഞ്ചാക്ഷരം. അഞ്ച് അക്ഷരങ്ങൾ, പഞ്ചഭൂതങ്ങൾ. ഓരോന്നും ഭഗവാന്റെ ഒരു ഭാവം.'
    : 'The Panchakshara. Five syllables for the five elements, each one a face of the Lord.';
}

function render() {
  const now = new Date();
  document.documentElement.lang = L;
  document.body.classList.toggle('ml', ml());
  $$('[data-t]').forEach(e => e.textContent = pick(get(e.dataset.t)));
  $$('[data-i]').forEach(e => e.textContent = e.dataset.i.split('|')[ml() ? 1 : 0]);
  $$('[data-al]').forEach(e => e.setAttribute('aria-label', e.dataset.al.split('|')[ml() ? 1 : 0]));
  $$('[data-alt]').forEach(e => e.alt = e.dataset.alt.split('|')[ml() ? 1 : 0]);
  $$('[data-draft]').forEach(e => e.hidden = !S[e.dataset.draft]);
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));

  splitWords($('.h-name'), pick(S.hero.line), 'w');
  const ab = pick(S.about) || [];
  splitWords($('#aboutBig'), ab[0] || '', 'wd');
  $('#about2').textContent = ab.slice(1).join(' ');
  $('#facts').innerHTML = S.facts.map(f => `<div><dt>${esc(pick(f.k))}</dt><dd>${esc(pick(f.v))}</dd></div>`).join('');

  tick(now);
  

  $('#vlist').innerHTML = S.offerings.map(o => `<li><i class="tri" aria-hidden="true"></i><span class="vn"><b>${esc(o.ml)}</b>${ml() ? '' : `<em>${esc(o.en)}</em>`}<small>${esc(pick(o.d))}</small></span><span class="vp">${inr(o.p)}</span></li>`).join('');
  const T = S.tale || [];
  $('#kathaArt').innerHTML = T.map((c, i) => `<img class="${i === kCur ? 'on' : ''}" src="${esc(c.img || '')}" alt="" loading="${i < 2 ? 'eager' : 'lazy'}">`).join('');
  $('.katha').style.setProperty('--n', T.length);
  $('#rareList').innerHTML = (S.rare?.list || []).map(r => `<li class="${r.here ? 'here' : ''}"><span class="rr">${esc(pick(r.r))}</span><b>${esc(pick(r.n))}</b><p>${esc(pick(r.d))}</p>${r.here ? `<i class="you">${ml() ? 'ഇവിടെ' : 'You are here'}</i>` : ''}</li>`).join('');
  $('#refList').innerHTML = (S.refs?.list || []).map(r => `<li>${r.u ? `<a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(ml() && r.ml || r.t)}</a>` : esc(ml() && r.ml || r.t)}</li>`).join('');
  renderPop();
  $('#chapters').innerHTML = (S.tale || []).map((c, i) => `<li class="${i === kCur ? 'on' : ''}"><h3>${esc(pick(c.h))}</h3><p>${esc(pick(c.p))}</p></li>`).join('');
  $('#kathaDots').innerHTML = (S.tale || []).map((_, i) => `<li class="${i <= kCur ? 'on' : ''}"></li>`).join('');
  $('#kPrev').ariaLabel = ml() ? 'മുമ്പത്തെ ഭാഗം' : 'Previous scene'; $('#kNext').ariaLabel = ml() ? 'അടുത്ത ഭാഗം' : 'Next scene';
  $('#mosaic').innerHTML = (S.gallery || []).map((g, i) => `<figure class="tile g${i} ${esc(g.w || '')}"><div class="ph"><img src="${esc(g.img)}" alt="${esc(pick(g.cap))}" loading="lazy"></div><figcaption>${esc(pick(g.cap))}</figcaption></figure>`).join('');
  dinamLast = -1; renderDinam(dinamP);
  renderPancha();

  const F = [...S.festivals].sort((a, b) => a.d.localeCompare(b.d)), today = iso(now);
  const big = F.find(f => f.major && f.d >= today) || F.find(f => f.d >= today) || F[F.length - 1];
  if (big) {
    $('#bigName').textContent = pick(big);
    $('#bigNote').textContent = `${pd(big.d).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · ${pick(big.n)}`;
    const days = Math.max(0, Math.ceil((pd(big.d) - now) / 864e5));
    $('#count').innerHTML = `<div><b>${days}</b><span>${ml() ? 'ദിവസങ്ങൾ' : 'days'}</span></div><div><b>${Math.floor(days / 7)}</b><span>${ml() ? 'ആഴ്ചകൾ' : 'weeks'}</span></div>`;
  }
  $('#year').innerHTML = F.map(f => `<li class="${f.major ? 'major' : ''} ${f.d < today ? 'past' : ''}"><span class="d">${pd(f.d).getDate()}<small>${esc(pd(f.d).toLocaleDateString(loc(), { month: 'long', year: 'numeric' }))}</small></span><b>${esc(pick(f))}</b><span>${esc(pick(f.n))}</span></li>`).join('');

  const N = S.notice;
  if (N.goal && !N.draft) {
    const pc = Math.min(100, Math.round(N.raised / N.goal * 100));
    $('#meter').innerHTML = `<div class="bar"><div class="fill" data-w="${pc}"></div></div><div class="nums"><span><b>${inr(N.raised)}</b>${ml() ? 'ലഭിച്ചു' : 'received'}</span><span>${ml() ? 'ലക്ഷ്യം' : 'goal'} ${inr(N.goal)}</span></div>`;
    requestAnimationFrame(() => meterIO.observe($('#meter')));
  } else $('#meter').innerHTML = '';
  const B = S.bank, cp = ml() ? 'പകർത്തുക' : 'Copy';
  $('#acct').innerHTML = [[ml() ? 'അക്കൗണ്ട്' : 'Account', B.name], [ml() ? 'നമ്പർ' : 'Number', B.no, 1], ['IFSC', B.ifsc, 1], [ml() ? 'ശാഖ' : 'Branch', ml() && B.branchMl || B.branch]]
    .map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}${r[2] ? `<button class="copy" data-c="${esc(r[1])}">${cp}</button>` : ''}</dd>`).join('');
  $('#upiId').innerHTML = `UPI · ${esc(S.upi)} <button class="copy" data-c="${esc(S.upi)}">${cp}</button>`;
  $('#upiBtn').href = `upi://pay?pa=${encodeURIComponent(S.upi)}&pn=${encodeURIComponent(B.name)}&cu=INR`;

  $('#news').innerHTML = S.updates.map(u => `<li><time>${esc(pd(u.d).toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }))}</time><span>${esc(pick(u))}</span></li>`).join('');
  $('#people').innerHTML = S.contacts.map(p => `<div class="person"><span>${esc(pick(p))}</span><a href="tel:+91${esc(String(p.ph).replace(/\s/g, ''))}">${esc(p.ph)}</a></div>`).join('');
  $('#mapBtn').href = S.map || `https://www.google.com/maps/search/?api=1&query=${S.geo.lat},${S.geo.lng}`;
  const PR = S.pradakshina;
  $('#pradWhen').innerHTML = PR.when.map(w => `<div><dt>${esc(pick(w.k))}</dt><dd>${esc(pick(w.v))}</dd></div>`).join('');
  $('#pradSteps').innerHTML = PR.steps.map(x => `<li>${esc(pick(x))}</li>`).join('');
  $('#pradFruits').innerHTML = PR.fruits.map(x => `<li>${esc(pick(x))}</li>`).join('');
  $('#reg').textContent = ml() ? S.reg.replace('Reg. No.', 'രജി. നമ്പർ') : S.reg;
}

const meterIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { const f = e.target.querySelector('.fill'); if (f) f.style.width = f.dataset.w + '%'; }
}), { threshold: .4 });

/* ---------- events ---------- */
$$('.lang button').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.l === L) return;
  L = b.dataset.l;
  try { localStorage.setItem('kk-lang', L); } catch (e) {}
  render(); bindReveal(); heroIn(true);
  if (ST) ST.refresh();
}));
document.addEventListener('click', e => {
  const b = e.target.closest('.copy');
  if (!b) return;
  const old = b.textContent;
  navigator.clipboard?.writeText(b.dataset.c).then(() => { b.textContent = '✓'; setTimeout(() => b.textContent = old, 1500); }).catch(() => {});
});
const nav = $('#nav');
$('#menuBtn').addEventListener('click', () => { const o = nav.classList.toggle('open'); $('#menuBtn').setAttribute('aria-expanded', o); lenis?.[o ? 'stop' : 'start'](); });
$$('#links a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', false); lenis?.start(); }));
addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 40), { passive: true });

/* banner */
const banner = $('#banner');
let seenNotice = false;
try { seenNotice = localStorage.getItem('kk-notice') === S.notice.id; } catch (e) {}
function showBanner() {
  if (!S.notice.on || seenNotice) return;
  banner.hidden = false;
  requestAnimationFrame(() => { banner.classList.add('show'); document.body.classList.add('has-banner'); document.documentElement.style.setProperty('--bh', banner.offsetHeight + 'px'); });
}
$('#bannerX').addEventListener('click', () => {
  banner.classList.remove('show'); document.body.classList.remove('has-banner');
  try { localStorage.setItem('kk-notice', S.notice.id); } catch (e) {}
});
banner.querySelector('a').addEventListener('click', () => $('#bannerX').click());

/* ---------- motion ---------- */
let lenis = null;
function smooth() {
  if (still || !window.Lenis) return;
  lenis = new Lenis({ lerp: .09, smoothWheel: true, virtualScroll: kStep });
  if (G && ST) { lenis.on('scroll', ST.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  else { const r = t => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault(); lenis.scrollTo(t, { offset: -70, duration: 1.6 });
  }));
}

let heroDone = false;
function heroIn(quick) {
  if (!G || still) return;
  if (!quick) { if (heroDone) return; heroDone = true; }
  G.fromTo('.h-name .w>span', { yPercent: 110 }, { yPercent: 0, duration: quick ? .7 : 1.4, ease: 'expo.out', stagger: .08 });
  if (!quick) {
    G.from('.hero .om-sym,.om,.h-sub,.hero-side', { opacity: 0, y: 24, duration: 1.2, ease: 'power3.out', stagger: .12, delay: .25 });
    // Kailasa surfaces out of the dark, the god last
    G.fromTo('.k-stage', { scale: 1.32, filter: 'brightness(.15) blur(6px)' }, { scale: 1.08, filter: 'brightness(1) blur(0px)', duration: 4.2, ease: 'power2.out' });
    G.from('.k-moon', { opacity: 0, scale: .6, duration: 3.6, ease: 'power2.out', delay: .6 });
    G.from('.faith', { opacity: 0, y: 30, duration: 1.6, ease: 'power3.out', delay: 1.6 });
  }
}

let revealTween = null;
function bindReveal() {
  if (!G || !ST || still) return;
  revealTween?.scrollTrigger?.kill(); revealTween?.kill();
  revealTween = G.to('#aboutBig .wd', { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: '#aboutBig', start: 'top 80%', end: 'bottom 45%', scrub: true } });
}

function scrollScenes() {
  if (!G || !ST || still) { $$('.reveal .wd').forEach(w => w.style.opacity = 1); document.documentElement.classList.add('no-scrub'); return; }
  bindReveal();
  // hero drifts back as you leave
  G.to('.kailasa', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  G.to('.k-stage', { opacity: .3, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  G.to('.faith', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  G.to('.hero-txt', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  // linga opens like an eye
  G.fromTo('.iris', { clipPath: 'circle(8% at 50% 50%)' }, { clipPath: 'circle(70% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: '.iris', start: 'top 90%', end: 'center 50%', scrub: true } });
  G.fromTo('.iris img', { scale: 1.6 }, { scale: 1.15, ease: 'none', scrollTrigger: { trigger: '.iris', start: 'top 90%', end: 'bottom 30%', scrub: true } });
  // Om lights first, then the five syllables one after another as you descend
  ST.create({ trigger: '.pancha', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => {
    const lis = [$('#panchaOm'), ...$$('#syl li')], n = lis.length, v = s.progress * (n + .6);
    lis.forEach((li, i) => li.style.setProperty('--p', Math.max(0, Math.min(1, v - i)).toFixed(3)));
  } });
  G.fromTo('.pancha-note', { opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', ease: 'none', scrollTrigger: { trigger: '.pancha', start: '70% bottom', end: 'bottom bottom', scrub: true } });
  // the tale: one painting and one passage per scene
  kTrig = ST.create({ trigger: '.katha', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => {
    const lis = $$('#chapters li'), n = lis.length, v = s.progress * n, c = kCur = Math.min(n - 1, Math.floor(v));
    $('#kPrev').disabled = c === 0; $('#kNext').disabled = c === n - 1;
    lis.forEach((li, i) => li.classList.toggle('on', i === c));
    $$('#kathaArt img').forEach((im, i) => im.classList.toggle('on', i === c));
    $$('#kathaDots li').forEach((li, i) => li.classList.toggle('on', i <= c));
    $('.katha').style.setProperty('--k', s.progress.toFixed(3));
  } });
  // the day: sky follows scroll from 4:30 am to 8:30 pm
  ST.create({ trigger: '.dinam', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => { dinamP = s.progress; renderDinam(dinamP); } });
  // the yantra draws itself line by line
  // the 21 lamps of the ring light one by one
  G.fromTo('.prad-ring', { '--p': 0 }, { '--p': 22, ease: 'none', scrollTrigger: { trigger: '.prad', start: 'top 75%', end: 'center 40%', scrub: true } });
  G.fromTo('.yantra', { '--y': 0 }, { '--y': 1, ease: 'none', scrollTrigger: { trigger: '.tantra', start: 'top 80%', end: 'bottom 70%', scrub: true } });
  // photographs surface out of the mist
  $$('.tile').forEach((t, i) => {
    G.fromTo(t.querySelector('.ph'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'expo.inOut', delay: (i % 3) * .12, scrollTrigger: { trigger: t, start: 'top 88%' } });
    G.fromTo(t.querySelector('img'), { yPercent: -6, scale: 1.15 }, { yPercent: 6, scale: 1.15, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // night of lamps
  ST.create({ trigger: '.night', start: 'top 80%', end: 'bottom 40%', scrub: true, onUpdate: s => lampP = s.progress });
  G.from('.night-in > *', { y: 40, opacity: 0, duration: 1.2, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: '.night', start: 'top 55%' } });
}

/* the tale moves one scene per wheel gesture or swipe, and by its arrows */
let kTrig = null, kCur = 0, kHold = 0, kWheel = 0, kNew = true, kPass = false;
const kN = () => $$('#chapters li').length;
const kY = i => kTrig.start + (kTrig.end - kTrig.start) * (i + .5) / kN();
function kGo(i) {
  if (!kTrig || i < 0 || i >= kN()) return;
  kHold = performance.now() + 1000;
  lenis ? lenis.scrollTo(kY(i), { duration: 1, lock: true }) : scrollTo({ top: kY(i), behavior: 'smooth' });
}
$('#kPrev').addEventListener('click', () => kGo(kCur - 1));
$('#kNext').addEventListener('click', () => kGo(kCur + 1));
// Lenis hook: false means we handled the event. One gesture (a burst of wheel events, or one swipe) moves one scene.
function kStep({ deltaY, event }) {
  const t = event.type;
  if (t === 'touchstart') { kNew = true; return true; }
  if (!kTrig || !deltaY || event.ctrlKey || t === 'touchend' || lenis.isStopped) return true;
  const y = lenis.targetScroll, n = kN();
  if (y < kTrig.start - 2 || y > kTrig.end + 2) { kPass = false; return true; }
  const now = performance.now(), wheel = t === 'wheel', fresh = wheel ? now - kWheel > 160 : kNew;
  if (wheel) kWheel = now; else kNew = false;
  const v = (y - kTrig.start) / (kTrig.end - kTrig.start) * n, c = Math.max(0, Math.min(n - 1, Math.floor(v)));
  const to = deltaY > 0 ? (v - c < .45 ? c : c + 1) : (v - c > .55 ? c : c - 1), free = fresh && now > kHold;
  if (to < 0 || to >= n) { if (free) kPass = true; if (kPass) return true; } // past the first or last scene: scroll on as usual
  else if (free) { kPass = false; kGo(to); }
  if (event.cancelable) event.preventDefault();
  return false;
}

/* fog density per section */
const farMap = { katha: .35, rare: .2, prad: .16, gallery: .1, hero: 0, sthalam: .14, pancha: .08, darshan: .18, vazhi: .12, utsavam: 0, seva: .22, news: .3, visit: .42, foot: 0 };
const snowMap = { katha: .6, rare: .4, prad: .3, gallery: .3, hero: 1, sthalam: .45, pancha: .2, darshan: .3, vazhi: .25, utsavam: .1, seva: .35, news: .4, visit: .8, foot: 1 };
const fogMap = { katha: .7, rare: .5, prad: .5, gallery: .4, pancha: .3, hero: 1, sthalam: .55, darshan: .4, vazhi: .5, utsavam: .15, seva: .45, news: .55, visit: .9 };
const fogIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const k = e.target.classList[0];
  window.Fog?.set(fogMap[k] ?? .6);
  window.Snow?.set(snowMap[k] ?? .35);
  document.documentElement.style.setProperty('--far', farMap[k] ?? .15);
}), { rootMargin: '-45% 0px -45% 0px' });
$$('main > section, .foot').forEach(s => fogIO.observe(s));

/* night of lamps canvas */
let lampP = still ? 1 : 0;
(() => {
  const cv = $('#lampsCv'), x = cv.getContext('2d');
  let W, H, lamps = [], run = false;
  const size = () => {
    const r = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; x.setTransform(r, 0, 0, r, 0, 0);
    lamps = []; const rows = 9;
    for (let j = 0; j < rows; j++) {
      const y = H * (.12 + .78 * j / (rows - 1)), gap = W < 700 ? 26 : 34, n = Math.floor(W / gap), off = j % 2 ? gap / 2 : 0;
      for (let i = 0; i < n; i++) {
        const lx = off + i * gap + gap / 2, dx = (lx - W / 2) / W, dy = (y - H / 2) / H;
        lamps.push({ x: lx, y, k: Math.hypot(dx * 1.4, dy) + Math.random() * .08, ph: Math.random() * 6.28 });
      }
    }
    lamps.sort((a, b) => a.k - b.k);
  };
  const draw = t => {
    x.clearRect(0, 0, W, H);
    const lit = lamps.length * Math.min(1, lampP * 1.25);
    for (let i = 0; i < lamps.length; i++) {
      const l = lamps[i], on = i < lit, f = on ? .75 + .25 * Math.sin(t / 260 + l.ph) * Math.sin(t / 410 + l.ph * 2) : 0;
      x.fillStyle = '#3a2a1a'; x.fillRect(l.x - 4, l.y + 3, 8, 2);
      if (!on) continue;
      const g = x.createRadialGradient(l.x, l.y, 0, l.x, l.y, 16);
      g.addColorStop(0, `rgba(255,190,110,${.35 * f})`); g.addColorStop(1, 'rgba(255,160,80,0)');
      x.fillStyle = g; x.fillRect(l.x - 16, l.y - 16, 32, 32);
      x.fillStyle = `rgba(255,230,180,${.9 * f})`;
      x.beginPath(); x.ellipse(l.x, l.y - 1, 1.6, 3.6 * f + 1, 0, 0, 6.28); x.fill();
    }
    if (run && !still) requestAnimationFrame(draw);
  };
  size(); addEventListener('resize', size);
  new IntersectionObserver(es => { run = es[0].isIntersecting; if (run) requestAnimationFrame(draw); }).observe(cv);
  if (still) setTimeout(() => requestAnimationFrame(draw), 100);
})();

/* ---------- temple bell, synthesised ---------- */
function ringBell() {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const ac = new A(), now = ac.currentTime, out = ac.createGain();
    out.gain.value = .32; out.connect(ac.destination);
    // inharmonic partials of a cast bronze bell
    [[1, 1, 5.5], [2.01, .55, 3.6], [2.74, .42, 3.1], [3.93, .3, 2.2], [5.41, .2, 1.6], [6.8, .12, 1.1], [.5, .35, 6.5]].forEach(([r, g, d]) => {
      const o = ac.createOscillator(), v = ac.createGain();
      o.type = 'sine'; o.frequency.value = 523 * r;
      v.gain.setValueAtTime(0, now); v.gain.linearRampToValueAtTime(g, now + .004); v.gain.exponentialRampToValueAtTime(.0001, now + d);
      o.connect(v); v.connect(out); o.start(now); o.stop(now + d + .1);
    });
    // the strike
    const n = ac.createBufferSource(), buf = ac.createBuffer(1, ac.sampleRate * .05, ac.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length) ** 3;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600;
    n.buffer = buf; n.connect(f); f.connect(out); n.start(now);
  } catch (e) {}
}

/* ---------- hero: the painting's living parts ---------- */
// regions and points are fractions of each painting: [x, y, w, h] and [x, y]
const KFX = {
  d: { shool: [.366, .035, .06, .80], hair: [[.53, .12, .115, .29], [.405, .16, .055, .26]], cloth: [[.405, .42, .26, .43]],
       tip: [[.375, .14], [.396, .067], [.419, .14]], moon: [[.475, .116], [.60, .05]], snake: [[.454, .202]], skull: [[.517, .413], [.532, .413]] },
  m: { shool: [.11, .02, .19, .58], hair: [[.6, .19, .39, .26], [.25, .2, .11, .26]], cloth: [[.15, .46, .72, .19]],
       tip: [[.139, .099], [.209, .036], [.281, .099]], moon: [[.439, .135], [.62, .1]], snake: [[.367, .255]], skull: [[.765, .498], [.794, .498]] }
};
const kImg = $('.k-img'), kFx = $('#kFx'), kail = $('.kailasa');
let kSet = '';
function kLayout() {
  if (!kImg.naturalWidth) return;
  const W = kail.clientWidth, H = kail.clientHeight, iw = kImg.naturalWidth, ih = kImg.naturalHeight;
  const sc = Math.max(W / iw, H / ih), dw = iw * sc, dh = ih * sc;
  const [px, py] = getComputedStyle(kImg).objectPosition.split(' ').map(v => parseFloat(v) / 100);
  Object.assign(kFx.style, { width: dw + 'px', height: dh + 'px', left: (W - dw) * px + 'px', top: (H - dh) * py + 'px' });
  const set = kImg.currentSrc.includes('-m.') ? 'm' : 'd';
  if (set === kSet) return;
  kSet = set;
  const F = KFX[set], src = `url("${kImg.currentSrc}")`;
  const part = (cls, [x, y, w, h]) => `<i class="k-part ${cls}" style="left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%;background-image:${src};background-size:${100 / w}% ${100 / h}%;background-position:${x / (1 - w) * 100}% ${y / (1 - h) * 100}%"></i>`;
  const dot = (cls, [x, y], i) => `<i class="k-glint ${cls}" style="left:${x * 100}%;top:${y * 100}%;--w:${(i * 1.7).toFixed(1)}s"></i>`;
  kFx.innerHTML = F.hair.map(r => part('hair', r)).join('') + F.cloth.map(r => part('cloth', r)).join('') + part('shool', F.shool)
    + ['tip', 'moon', 'snake', 'skull'].map(k => F[k].map((p, i) => dot(k, p, i)).join('')).join('')
    + `<button class="k-hot" aria-label="${ml() ? 'ത്രിശൂലം' : 'Trishul'}" style="left:${F.shool[0] * 100}%;top:${F.shool[1] * 100}%;width:${F.shool[2] * 100}%;height:${F.shool[3] * 100}%"></button>`;
  const hot = kFx.querySelector('.k-hot');
  const buzz = on => {
    kail.classList.toggle('buzz', on);
    if (!on || still) return;
    F.tip.forEach(([x, y]) => { for (let i = 0; i < 5; i++) {
      const s = document.createElement('i'); s.className = 'k-spark';
      s.style.cssText = `left:${x * 100}%;top:${y * 100}%;--x:${(Math.random() - .5) * 70}px;--y:${-Math.random() * 60}px`;
      kFx.append(s); setTimeout(() => s.remove(), 950);
    } });
  };
  hot.addEventListener('pointerenter', () => buzz(true));
  hot.addEventListener('pointerleave', () => buzz(false));
  hot.addEventListener('click', () => { buzz(true); setTimeout(() => buzz(false), 1400); });
}
kImg.addEventListener('load', kLayout); // also fires when the picture swaps source on resize
if (kImg.complete) kLayout();
new ResizeObserver(kLayout).observe(kail);

/* ---------- popup: one appeal or event, shown once per id ---------- */
function renderPop() {
  const P = S.popup; if (!P) return;
  $('#popImg').src = P.img || ''; $('.pop-img').hidden = !P.img;
  $('#popT').textContent = pick(P.title); $('#popB').textContent = pick(P.body);
  $('#popCta').textContent = pick(P.cta); $('#popCta').href = P.href || '#seva';
  const N = S.notice;
  $('#popMeter').innerHTML = P.kind === 'seva' && N.goal && !N.draft ? `<div class="bar"><div class="fill" style="width:${Math.min(100, Math.round(N.raised / N.goal * 100))}%"></div></div><div class="nums"><span><b>${inr(N.raised)}</b>${ml() ? 'ലഭിച്ചു' : 'received'}</span><span>${ml() ? 'ലക്ഷ്യം' : 'goal'} ${inr(N.goal)}</span></div>` : '';
}
const pop = $('#pop');
let popLast = null;
function openPop() {
  const P = S.popup;
  let seen = false; try { seen = localStorage.getItem('kk-pop') === P?.id; } catch (e) {}
  if (!P || !P.on || seen) return;
  popLast = document.activeElement; pop.hidden = false; lenis?.stop();
  requestAnimationFrame(() => pop.classList.add('show'));
  $('#popCta').focus({ preventScroll: true });
}
function closePop() {
  if (pop.hidden) return;
  try { localStorage.setItem('kk-pop', S.popup.id); } catch (e) {}
  pop.classList.remove('show'); lenis?.start();
  setTimeout(() => { pop.hidden = true; popLast?.focus?.({ preventScroll: true }); }, 400);
}
$('#popX').addEventListener('click', closePop);
$('#popLater').addEventListener('click', closePop);
$('#popCta').addEventListener('click', closePop);
pop.addEventListener('click', e => { if (e.target === pop) closePop(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closePop(); });

const toTop = $('#toTop');
addEventListener('scroll', () => { const on = scrollY > innerHeight * 1.2; if (toTop.hidden === on) toTop.hidden = !on; }, { passive: true });
toTop.addEventListener('click', () => lenis ? lenis.scrollTo(0, { duration: 1.8 }) : scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }));

/* ---------- the nada opens ---------- */
function intro() {
  const nada = $('#nada');
  let seen = false, opened = false, auto;
  try { seen = sessionStorage.getItem('kk-nada') === '1'; } catch (e) {}
  const finish = () => {
    if (nada.classList.contains('gone')) return;
    nada.classList.add('gone');
    document.body.classList.remove('is-intro');
    try { sessionStorage.setItem('kk-nada', '1'); } catch (e) {}
    smooth(); scrollScenes(); heroIn(false);
    setTimeout(showBanner, 1600);
    setTimeout(openPop, 1000 * (S.popup?.delay ?? 4));
  };
  if (seen || still) { finish(); return; }
  const o = { duration: 900, fill: 'forwards', easing: 'ease-out' };
  $('.seam').animate([{ opacity: 0 }, { opacity: 1 }], { ...o, delay: 250 });
  $('.nada-om').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { ...o, delay: 500, duration: 1200 });
  const open = () => {
    if (opened) return; opened = true; clearTimeout(auto);
    const swing = { duration: 2200, delay: 350, fill: 'forwards', easing: 'cubic-bezier(.6,0,.15,1)' };
    $('.door.l').animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(-104deg)' }], swing);
    $('.door.r').animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(104deg)' }], swing);
    $('.seam').animate([{ opacity: 1, transform: 'scaleX(1)' }, { opacity: 0, transform: 'scaleX(60)' }], { duration: 1400, delay: 450, fill: 'forwards' });
    $$('.nada-om,.nada>.lang').forEach(e => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }));
    nada.animate([{ background: '#050607' }, { background: 'rgba(5,6,7,0)' }], { duration: 1600, delay: 950, fill: 'forwards' });
    setTimeout(() => { document.body.classList.remove('is-intro'); heroIn(false); }, 1250);
    setTimeout(finish, 2600);
  };
  $('#bell').addEventListener('click', () => { $('#bell').classList.add('ring'); ringBell(); setTimeout(open, 450); });
  $('#skip').addEventListener('click', () => { opened = true; clearTimeout(auto); finish(); });
  auto = setTimeout(open, 5200);
}

render();
intro();
setInterval(() => tick(new Date()), 60000);
}
