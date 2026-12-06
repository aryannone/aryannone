import './styles.css';
import { renderPage } from './render.js';
import { profile, caseStudies } from './content.js';

const app = document.getElementById('app');
app.innerHTML = renderPage();
document.title = `${profile.name} · Portfolio`;

const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const toastEl = $('.toast');
let toastTimer;
const toast = (msg) => {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
};

// ---------- hero: a wireframe copy of the same markup sits under the final layer ----------
const stage = $('[data-stage]');
const finalLayer = $('[data-final]');
const wire = finalLayer.cloneNode(true);
wire.removeAttribute('data-final');
wire.classList.remove('final');
wire.classList.add('wired');
wire.setAttribute('aria-hidden', 'true');
wire.inert = true;
$$('img', wire).forEach((i) => i.removeAttribute('fetchpriority'));
stage.insertBefore(wire, finalLayer);

// ---------- manifesto words ----------
const mani = $('[data-mani]');
const words = mani.textContent.trim().split(/\s+/);
mani.style.setProperty('--n', words.length);
mani.setAttribute('aria-label', mani.textContent.trim());
mani.innerHTML = words
  .map((w, i) => `<span class="w${/^(figure|it|out\.)$/.test(w) && i > words.length - 4 ? ' r' : ''}" style="--i:${i}" aria-hidden="true">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`)
  .join(' ');

// ---------- scroll scenes (read all positions first, then write) ----------
const hero = $('.hero');
const maniSec = $('.mani');
const cases = $$('.cs').map((el, i) => ({
  el,
  steps: $$('.step', el),
  scrs: $$('.scr', el),
  rail: $$('.rail li', el),
  url: $('[data-url]', el),
  urls: caseStudies[i].urls,
  active: 0,
}));

let sketch = false;
const prog = (r) => clamp(-r.top / Math.max(1, r.height - innerHeight));
function frame() {
  const rh = hero.getBoundingClientRect();
  const rm = maniSec.getBoundingClientRect();
  const rc = cases.map((c) => c.el.getBoundingClientRect());

  let p = still ? 1 : clamp((prog(rh) - 0.08) / 0.72);
  if (sketch) p = 0;
  stage.style.setProperty('--p', p.toFixed(4));
  stage.style.setProperty('--sw', p >= 1 || sketch ? 0 : 1);
  $('[data-st-label]').textContent = sketch ? 'Sketch mode' : p >= 1 ? 'Final' : p > 0 ? 'Rendering' : 'Wireframe';
  $('[data-st-val]').textContent = sketch ? '' : `${Math.round(p * 100)}%`;

  maniSec.style.setProperty('--m', still ? 1 : clamp(prog(rm) * 1.25).toFixed(4));

  cases.forEach((c, k) => {
    const n = c.steps.length;
    const s = Math.min(n - 1, Math.floor(prog(rc[k]) * n));
    if (s === c.active) return;
    c.active = s;
    c.steps.forEach((el, i) => el.classList.toggle('on', i === s));
    c.scrs.forEach((el, i) => el.classList.toggle('on', i === s));
    c.rail.forEach((el, i) => el.classList.toggle('on', i === s));
    if (c.urls[s]) c.url.textContent = c.urls[s];
  });
}
let ticking = false;
const request = () => {
  if (!ticking) (ticking = true), requestAnimationFrame(() => ((ticking = false), frame()));
};
addEventListener('scroll', request, { passive: true });
addEventListener('resize', request);
frame();

// ---------- Final / Sketch switch for the whole site ----------
const setMode = (sk) => {
  sketch = sk;
  root.classList.toggle('sketch', sk);
  $('#m-sketch').setAttribute('aria-pressed', sk);
  $('#m-final').setAttribute('aria-pressed', !sk);
  frame();
};
$('#m-sketch').addEventListener('click', () => setMode(true));
$('#m-final').addEventListener('click', () => setMode(false));
$('[data-sketch-me]').addEventListener('click', () => {
  setMode(true);
  toast('Sketch mode on. This is how the site started.');
});

// ---------- Portfolio-Verse: live template colours ----------
const mini = $('[data-mini]');
$$('.swatches button', mini).forEach((b) =>
  b.addEventListener('click', () => {
    mini.style.setProperty('--a', b.dataset.c);
    $$('.swatches button', mini).forEach((x) => x.setAttribute('aria-pressed', x === b));
  })
);

// ---------- My Library App: seat map ----------
const seatsEl = $('[data-seats]');
const booked = new Set([1, 2, 3, 5, 8, 9, 12, 14, 15, 18, 21, 22, 26, 27, 30, 33, 34, 38]);
const seatCount = $('[data-seat-count]', seatsEl);
const paintSeats = () => {
  $$('.seat', seatsEl).forEach((b) => {
    const i = +b.dataset.i, on = booked.has(i);
    b.classList.toggle('taken', on);
    b.setAttribute('aria-pressed', on);
    b.setAttribute('aria-label', `Seat ${i}, ${on ? 'booked' : 'free'}`);
    b.textContent = i;
  });
  seatCount.textContent = booked.size;
};
seatsEl.addEventListener('click', (e) => {
  const b = e.target.closest('.seat');
  if (!b) return;
  const i = +b.dataset.i;
  booked.has(i) ? booked.delete(i) : booked.add(i);
  paintSeats();
});
paintSeats();

// ---------- IPL Auction: a tiny playable round ----------
{
  const el = $('[data-auction]');
  const q = (k) => $(`[data-au-${k}]`, el);
  const lots = [
    ['Top-order batter', 88, 1.0], ['Death-over bowler', 84, 1.0], ['Wicketkeeper', 79, 0.5],
    ['All-rounder', 91, 1.5], ['Leg spinner', 76, 0.5],
  ];
  let g;
  const reset = () => {
    g = { lot: 0, bid: lots[0][2], leader: null, you: 10, rival: 10, team: [], rivalTeam: [], busy: false, over: false };
    show('Base price. Your move.');
  };
  const fmt = (n) => `₹${n.toFixed(1)} Cr`;
  function show(msg) {
    const [role, pts] = lots[Math.min(g.lot, lots.length - 1)];
    q('you').textContent = fmt(g.you);
    q('rival').textContent = fmt(g.rival);
    q('round').textContent = g.over ? 'Auction over' : `Player ${g.lot + 1} / ${lots.length}`;
    q('role').textContent = role;
    q('pts').textContent = `${pts} pts`;
    q('bid').textContent = fmt(g.bid);
    q('lead').textContent = msg;
    q('team').textContent = g.team.length ? `Your team: ${g.team.join(', ')}` : 'Your team: none yet';
    q('bidbtn').textContent = g.over ? 'Play again' : `Bid +₹0.5 Cr`;
    q('pass').hidden = g.over;
  }
  const sold = (toYou) => {
    const [role, pts] = lots[g.lot];
    if (toYou) (g.you -= g.bid), g.team.push(role);
    else (g.rival -= g.bid), g.rivalTeam.push(role);
    const stamp = q('sold');
    stamp.textContent = toYou ? 'SOLD · YOU' : 'SOLD · RIVAL';
    stamp.hidden = false;
    g.busy = true;
    setTimeout(() => {
      stamp.hidden = true;
      g.busy = false;
      g.lot++;
      if (g.lot >= lots.length) {
        g.over = true;
        const ptsOf = (t) => t.reduce((s, r) => s + lots.find((l) => l[0] === r)[1], 0);
        const a = ptsOf(g.team), b = ptsOf(g.rivalTeam);
        const win = a > b || (a === b && g.you > g.rival);
        show(`${win ? 'You win' : 'Rival wins'}: ${a} vs ${b} pts, ${fmt(g.you)} left.`);
        return;
      }
      g.bid = lots[g.lot][2];
      g.leader = null;
      show('New player on the block.');
    }, 1100);
    show(toYou ? `${role} joins your team.` : `Rival takes the ${role.toLowerCase()}.`);
  };
  q('bidbtn').addEventListener('click', () => {
    if (g.busy) return;
    if (g.over) return reset();
    const next = g.leader ? +(g.bid + 0.5).toFixed(1) : g.bid;
    if (next > g.you) return show('Not enough budget for that bid.');
    g.bid = next;
    g.leader = 'you';
    g.busy = true;
    show('You lead. Rival is thinking…');
    setTimeout(() => {
      g.busy = false;
      const [, pts, base] = lots[g.lot];
      const limit = Math.min(g.rival, base + pts / 30);
      if (g.bid + 0.5 <= limit && Math.random() < 0.65) {
        g.bid = +(g.bid + 0.5).toFixed(1);
        g.leader = 'rival';
        show('Rival raises. Bid again or pass.');
      } else sold(true);
    }, still ? 200 : 900);
  });
  q('pass').addEventListener('click', () => {
    if (g.busy || g.over) return;
    sold(false);
  });
  reset();
}

// ---------- journal strip: buttons, keys and mouse drag ----------
{
  const strip = $('[data-strip]');
  const step = () => strip.querySelector('.jcard').getBoundingClientRect().width + 24;
  $$('[data-j]').forEach((b) => b.addEventListener('click', () => strip.scrollBy({ left: +b.dataset.j * step(), behavior: still ? 'auto' : 'smooth' })));
  strip.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      strip.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * step(), behavior: still ? 'auto' : 'smooth' });
    }
  });
  let down = null;
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    down = { x: e.clientX, left: strip.scrollLeft, moved: false };
    strip.classList.add('grabbing');
  });
  addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 4) down.moved = true;
    strip.scrollLeft = down.left - dx;
  });
  addEventListener('pointerup', () => {
    down = null;
    strip.classList.remove('grabbing');
  });
}

// ---------- numbers count up when they come into view ----------
const counters = $$('[data-count]');
const io = new IntersectionObserver((entries) => entries.forEach((en) => {
  if (!en.isIntersecting) return;
  io.unobserve(en.target);
  const el = en.target, to = +el.dataset.count, suf = el.dataset.suffix;
  if (still) return (el.textContent = to + suf);
  const t0 = performance.now();
  const tick = (now) => {
    const k = clamp((now - t0) / 1200);
    el.textContent = Math.round(to * (1 - (1 - k) ** 3)) + suf;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}), { threshold: 0.6 });
counters.forEach((c) => io.observe(c));

// ---------- contact: copy email + magnetic button ----------
$('[data-copy]').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(profile.email);
    toast('Email copied');
  } catch {
    toast(profile.email);
  }
});
if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const m = $('[data-magnet]');
  let r = null;
  m.addEventListener('pointerenter', () => (r = m.getBoundingClientRect()));
  m.addEventListener('pointermove', (e) => {
    r ||= m.getBoundingClientRect();
    m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
  });
  m.addEventListener('pointerleave', () => ((m.style.transform = ''), (r = null)));
}
