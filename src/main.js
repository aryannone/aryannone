import 'lenis/dist/lenis.css';
import './styles.css';
import Lenis from 'lenis';
import { renderPage } from './render.js';
import { createSwarm, sleep } from './swarm.js';
import { profile, caseStudies } from './content.js';

const app = document.getElementById('app');
app.innerHTML = renderPage();
document.title = `${profile.name} · Portfolio`;

const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2); // easeInOutCubic
const toastEl = $('.toast');
let toastTimer;
const toast = (msg) => {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800);
};

// ---------- smooth inertia scrolling (mouse and trackpad; phones keep native touch) ----------
const lenis = still ? null : new Lenis({ autoRaf: true, lerp: 0.09, smoothWheel: true, anchors: { offset: -70 } });
const scrollTo = (target) => (lenis ? lenis.scrollTo(target, { offset: -70 }) : document.querySelector(target)?.scrollIntoView());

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
const pieces = $$('[data-b]', wire);
const stLabel = $('[data-st-label]'), stVal = $('[data-st-val]'), replayBtn = $('[data-replay]');
const swarm = still ? null : createSwarm(10);

let sketch = false;
let p = 0; // render progress of the hero, 0 = wireframe, 1 = final
const paintHero = () => {
  const v = sketch ? 0 : p;
  stage.style.setProperty('--p', v.toFixed(4));
  stage.classList.toggle('done', v >= 1);
  stLabel.textContent = sketch ? 'Sketch mode' : v >= 1 ? 'Final' : v > 0 ? 'Rendering' : 'Wireframe';
  stVal.textContent = sketch || v >= 1 ? '' : `${Math.round(v * 100)}%`;
};

// The intro: ten cursors draw the wireframe piece by piece, sweep the render
// across together, then merge into one cursor and hand over to scrolling.
let timers = [], raf = 0, building = false, run = 0;
function unlock() {
  building = false;
  root.classList.remove('intro');
  stage.classList.remove('sweeping');
  lenis?.start();
  replayBtn.hidden = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((ev) => removeEventListener(ev, skip, true));
  pump();
}
function finishBuild() {
  run++;
  timers.forEach(clearTimeout);
  timers = [];
  cancelAnimationFrame(raf);
  pieces.forEach((el) => el.classList.add('in'));
  p = 1;
  paintHero();
  if (swarm) {
    swarm.showSmall(false);
    swarm.rest(0);
  }
  unlock();
}
function skip(e) {
  if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return;
  if (building) finishBuild();
}
function playBuild() {
  if (still || sketch) return finishBuild();
  const id = ++run;
  building = true;
  root.classList.add('intro');
  lenis?.stop();
  replayBtn.hidden = true;
  pieces.forEach((el) => el.classList.remove('in'));
  p = 0;
  paintHero();
  const box = stage.getBoundingClientRect();
  const n = swarm.count;
  // start as a loose cluster in the middle of the screen
  swarm.hideBig();
  for (let i = 0; i < n; i++) swarm.move(i, box.width * 0.5 + (i % 5) * 14 - 28, box.height * 0.5 + Math.floor(i / 5) * 16, 0);
  swarm.showSmall(true);
  // two cursors per piece: one goes to its left edge, one to its middle
  pieces.forEach((el, k) => {
    timers.push(setTimeout(() => {
      const r = el.getBoundingClientRect();
      const pair = [k * 2 % n, (k * 2 + 1) % n];
      swarm.move(pair[0], r.left + Math.min(16, r.width * 0.1), r.top + Math.min(r.height * 0.5, 50), 360);
      swarm.move(pair[1], r.left + Math.min(r.width * 0.55, 240), r.top + Math.min(r.height * 0.7, 90), 420);
      timers.push(setTimeout(() => {
        el.classList.add('in');
        swarm.flash(el.getBoundingClientRect());
      }, 300));
    }, 200 + k * 230));
  });
  // then all ten ride the render line from left to right
  const sweepAt = 200 + pieces.length * 230 + 300, dur = 1350;
  timers.push(setTimeout(() => {
    const t0 = performance.now();
    stage.classList.add('sweeping');
    const step = (now) => {
      if (id !== run) return;
      const k = clamp((now - t0) / dur);
      p = ease(k);
      paintHero();
      const x = box.left + p * box.width;
      for (let i = 0; i < n; i++) swarm.move(i, x - (i % 3) * 9, box.top + box.height * (0.12 + (0.76 * i) / (n - 1)), 0);
      if (k < 1) raf = requestAnimationFrame(step);
      else {
        // merge on the photo's corner, then hand over
        const ph = $('.pwrap', finalLayer).getBoundingClientRect();
        swarm.merge(ph.left + ph.width * 0.15, ph.bottom - 10).then(() => {
          if (id !== run) return;
          unlock();
          timers.push(setTimeout(() => swarm.rest(), 900));
        });
      }
    };
    raf = requestAnimationFrame(step);
  }, sweepAt));
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((ev) => addEventListener(ev, skip, { capture: true, passive: true }));
}
replayBtn.addEventListener('click', () => {
  scrollTo(0);
  setTimeout(playBuild, 350);
});

// ---------- every later section gets built by the same team ----------
// Groups and the pieces inside them, in build order.
const groups = [
  ['.work-intro', (g) => [...g.children]],
  ...$$('.cs').map((cs) => [cs, (g) => [...$$('.cs-intro > *', g), $('.rail', g), $('.frame', g)], '.cs-intro']),
  ['.ngrid', (g) => $$('.num', g)],
  ['.jhead', (g) => [...$$('h2, p', g), $('.jbtns', g), ...$$('.jcard', $('[data-strip]'))]],
  ['.agrid', (g) => [$('.apic', g), $('h2', g), ...$$('.acopy p', g), $('.tags', g)]],
  ['.cols', (g) => [...$$('h3', g), ...$$('.edu li', g), ...$$('.kit > div', g)]],
  ['.contact', (g) => [$('h2', g), ...$$('.crow > *', g), $('.closing', g)]],
].map(([sel, items, trigger]) => {
  const el = typeof sel === 'string' ? $(sel) : sel;
  const list = items(el).filter(Boolean);
  return { el, trigger: trigger ? $(trigger, el) : el, items: list, done: false };
});
groups.forEach((g) => g.items.forEach((it) => it.classList.add('bi')));

const queue = [];
let busy = false;
const inView = (r) => r.bottom > 0 && r.top < innerHeight;
function buildNow(g) {
  g.done = true;
  g.items.forEach((it) => it.classList.add('built'));
}
async function buildWithTeam(g) {
  const n = swarm.count;
  const targets = g.items.filter((it) => inView(it.getBoundingClientRect()));
  g.items.filter((it) => !targets.includes(it)).forEach((it) => it.classList.add('built')); // off-screen pieces just appear
  if (!targets.length) return buildNow(g);
  swarm.split();
  await sleep(220);
  const gap = Math.max(70, Math.min(170, 1100 / targets.length)); // pace adapts to the section: ~1–2 s in total
  targets.forEach((it, j) => {
    setTimeout(() => {
      const r = it.getBoundingClientRect();
      swarm.move(j % n, r.left + Math.min(r.width * 0.3, 140), r.top + Math.min(r.height * 0.5, 60), 380);
      const helper = (j + 5) % n; // a second cursor helps on the same piece
      swarm.move(helper, r.left + Math.min(r.width * 0.75, 320), r.top + Math.min(r.height * 0.3, 40), 440);
      setTimeout(() => {
        it.classList.add('built');
        swarm.flash(it.getBoundingClientRect());
      }, 340);
    }, j * gap);
  });
  await sleep((targets.length - 1) * gap + 520);
  const last = targets[targets.length - 1].getBoundingClientRect();
  await swarm.merge(Math.min(innerWidth - 60, last.right - 20), Math.min(innerHeight - 60, last.bottom - 8));
  g.done = true;
  setTimeout(() => !busy && swarm.rest(), 700);
}
async function pump() {
  if (busy || building || !queue.length) return;
  busy = true;
  while (queue.length) {
    const g = queue.shift();
    if (g.done) continue;
    if (!swarm || sketch || !inView(g.trigger.getBoundingClientRect())) buildNow(g);
    else await buildWithTeam(g);
  }
  busy = false;
}
const buildIO = new IntersectionObserver((entries) => entries.forEach((en) => {
  if (!en.isIntersecting) return;
  const g = groups.find((x) => x.trigger === en.target);
  if (g && !g.done && !queue.includes(g)) {
    queue.push(g);
    pump();
  }
}), { threshold: 0.3, rootMargin: '0px 0px -8% 0px' });
groups.forEach((g) => buildIO.observe(g.trigger));
// safety net: nothing stays hidden for long, even if the team is busy
setInterval(() => groups.forEach((g) => !g.done && g.trigger.getBoundingClientRect().bottom < 0 && buildNow(g)), 1200);
if (still) groups.forEach(buildNow);

playBuild();

// ---------- manifesto words ----------
const mani = $('[data-mani]');
const words = mani.textContent.trim().split(/\s+/);
mani.style.setProperty('--n', words.length);
mani.setAttribute('aria-label', mani.textContent.trim());
mani.innerHTML = words
  .map((w, i) => `<span class="w${/^(figure|it|out\.)$/.test(w) && i > words.length - 4 ? ' r' : ''}" style="--i:${i}" aria-hidden="true">${w.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`)
  .join(' ');

// ---------- scroll-linked scenes: every pixel of scroll moves something ----------
const hero = $('.hero');
const maniSec = $('.mani');
const cases = $$('.cs').map((el, i) => ({
  el,
  steps: $$('.step', el),
  scrs: $$('.scr', el),
  rail: $$('.rail button', el),
  url: $('[data-url]', el),
  urls: caseStudies[i].urls,
  active: -1,
}));

function frame() {
  const vh = innerHeight;
  // read everything first
  const rh = hero.getBoundingClientRect();
  const rm = maniSec.getBoundingClientRect();
  const caseRects = cases.map((c) => ({ box: c.el.getBoundingClientRect(), steps: c.steps.map((s) => s.getBoundingClientRect()) }));

  // hero drifts up and fades a little as you leave it
  const h = clamp(-rh.top / rh.height);
  stage.style.setProperty('--h', h.toFixed(4));

  // manifesto lights up word by word while it crosses the screen
  maniSec.style.setProperty('--m', still ? 1 : clamp((vh * 0.85 - rm.top) / (rm.height * 0.9)).toFixed(4));

  // case studies: a continuous position between steps, measured at the middle of the screen
  cases.forEach((c, k) => {
    const centers = caseRects[k].steps.map((r) => r.top + r.height / 2);
    const mid = vh * (innerWidth <= 820 ? 0.7 : 0.5); // phones: the sticky screen covers the top
    let pos = 0;
    if (mid <= centers[0]) pos = 0;
    else if (mid >= centers[centers.length - 1]) pos = centers.length - 1;
    else {
      const i = centers.findIndex((cy, j) => mid >= cy && mid < centers[j + 1]);
      pos = i + (mid - centers[i]) / (centers[i + 1] - centers[i]);
    }
    // each next screen fades in on top of the current one, so the frame is never empty
    c.scrs.forEach((el, i) => {
      const a = i === 0 ? 1 : clamp((pos - (i - 0.62)) / 0.42);
      el.style.opacity = a.toFixed(3);
      el.style.transform = `translateY(${((1 - a) * 5).toFixed(2)}%) scale(${(0.97 + a * 0.03).toFixed(4)})`;
      el.classList.toggle('off', a < 0.02 || i < Math.floor(pos)); // hidden, or fully covered by a newer screen
    });
    c.steps.forEach((el, i) => el.style.setProperty('--f', clamp(1 - Math.abs(pos - i) * 1.1).toFixed(3)));
    const s = Math.round(pos);
    if (s !== c.active) {
      c.active = s;
      c.rail.forEach((el, i) => el.classList.toggle('on', i === s));
      if (c.urls[s]) c.url.textContent = c.urls[s];
    }
  });
}
let ticking = false;
const request = () => {
  if (!ticking) (ticking = true), requestAnimationFrame(() => ((ticking = false), frame()));
};
if (lenis) lenis.on('scroll', request);
addEventListener('scroll', request, { passive: true });
addEventListener('resize', request);
frame();

// rail buttons jump to their step
cases.forEach((c) => c.rail.forEach((b, i) => b.addEventListener('click', () => scrollTo(c.steps[i]))));

// ---------- Final / Sketch switch for the whole site ----------
const setMode = (sk) => {
  sketch = sk;
  root.classList.toggle('sketch', sk);
  $('#m-sketch').setAttribute('aria-pressed', sk);
  $('#m-final').setAttribute('aria-pressed', !sk);
  if (building) finishBuild();
  if (sk) groups.forEach((g) => !g.done && buildNow(g));
  paintHero();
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
