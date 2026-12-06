import 'lenis/dist/lenis.css';
import './styles.css';
import Lenis from 'lenis';
import { renderPage } from './render.js';
import { createSwarm } from './swarm.js';
import { resumeCSS } from './resume.js';
import { profile, caseStudies } from './content.js';

document.head.appendChild(Object.assign(document.createElement('style'), { textContent: resumeCSS }));
const app = document.getElementById('app');
app.innerHTML = renderPage();
document.title = `${profile.name} · Portfolio`;

const root = document.documentElement;

// Colour previews: ?accent=violet (or emerald, coral, teal, orange) tries another accent colour.
// Each pair is [bright colour for shapes and cursors, deeper shade for text and buttons].
const ACCENTS = {
  emerald: ['#12b886', '#077a57'],
  violet: ['#7c4dff', '#5b2fd6'],
  coral: ['#ff5470', '#d1224a'],
  teal: ['#14b8b0', '#0a7c77'],
  orange: ['#ff4f1f', '#d63a0f'],
  magenta: ['#e0218a', '#b3126b'],
  pink: ['#ff4d9d', '#c8206f'],
  crimson: ['#e5383b', '#b5191e'],
  lime: ['#84cc16', '#4d7c0f'],
  amber: ['#f5a524', '#a15c00'],
  indigo: ['#5b4bff', '#3a2fc0'],
  plum: ['#a43cc9', '#7c1fa0'],
  forest: ['#2f9e44', '#1e6b2e'],
  cyan: ['#06b6d4', '#0e7490'],
  burgundy: ['#c2255c', '#951545'],
  berry: ['#e0218a', '#951545'], // magenta shapes + burgundy text
};
const accentName = new URLSearchParams(location.search).get('accent');
if (ACCENTS[accentName]) {
  root.style.setProperty('--acc', ACCENTS[accentName][0]);
  root.style.setProperty('--acc-ink', ACCENTS[accentName][1]);
}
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
pieces.forEach((el) => el.classList.add('bi'));
const stLabel = $('[data-st-label]'), stVal = $('[data-st-val]'), replayBtn = $('[data-replay]');
const swarm = still ? null : createSwarm(innerWidth < 820 ? 6 : 10);

let sketch = false;
let p = 0; // render progress of the hero, 0 = wireframe, 1 = final
const paintHero = () => {
  const v = sketch ? 0 : p;
  stage.style.setProperty('--p', v.toFixed(4));
  stage.classList.toggle('done', v >= 1);
  stLabel.textContent = sketch ? 'Sketch mode' : v >= 1 ? 'Final' : v > 0 ? 'Rendering' : 'Wireframe';
  stVal.textContent = sketch || v >= 1 ? '' : `${Math.round(v * 100)}%`;
};

// The intro, about 5 seconds: the team draws every wireframe piece, rides the
// render line across, then merges into one cursor and hands over to scrolling.
// pieces in order: greeting, name, tagline, facts, photo
const HERO = {
  plan: [
    { start: 300, dur: 500, kind: 'text' },
    { start: 750, dur: 1100, kind: 'text', helper: true },
    { start: 1700, dur: 800, kind: 'text' },
    { start: 2400, dur: 260, kind: 'click' },
    { start: 1100, dur: 1000, kind: 'box', helper: true },
  ],
  sweepAt: 3050,
  sweepDur: 1400,
};
let timers = [], raf = 0, building = false, run = 0;
function unlock() {
  building = false;
  root.classList.remove('intro');
  stage.classList.remove('sweeping');
  lenis?.start();
  replayBtn.hidden = false;
  swarm?.setAutoMerge(true);
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((ev) => removeEventListener(ev, skip, true));
}
function finishBuild() {
  run++;
  timers.forEach(clearTimeout);
  timers = [];
  cancelAnimationFrame(raf);
  pieces.forEach((el) => ((el.style.clipPath = ''), el.classList.add('built')));
  p = 1;
  paintHero();
  swarm?.finishAll();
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
  pieces.forEach((el) => el.classList.remove('built'));
  p = 0;
  paintHero();
  const box = stage.getBoundingClientRect();
  swarm.setAutoMerge(false);
  swarm.split({ x: box.left + box.width * 0.5, y: box.top + box.height * 0.55 });
  pieces.forEach((el, k) => swarm.build(el, HERO.plan[k] || { start: 2000 }));
  timers.push(setTimeout(() => {
    const t0 = performance.now();
    stage.classList.add('sweeping');
    swarm.setSweep({ x: () => box.left + p * box.width, top: box.top, height: box.height });
    const step = (now) => {
      if (id !== run) return;
      const k = clamp((now - t0) / HERO.sweepDur);
      p = ease(k);
      paintHero();
      if (k < 1) return (raf = requestAnimationFrame(step));
      swarm.setSweep(null);
      const ph = $('.pwrap', finalLayer).getBoundingClientRect();
      swarm.merge({ x: ph.left + ph.width * 0.12, y: ph.bottom - 12 }).then(() => id === run && unlock());
    };
    raf = requestAnimationFrame(step);
  }, HERO.sweepAt));
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((ev) => addEventListener(ev, skip, { capture: true, passive: true }));
}
replayBtn.addEventListener('click', () => {
  scrollTo(0);
  setTimeout(playBuild, 350);
});

// ---------- every later piece is built the moment it scrolls into view ----------
const buildable = [
  ...$('.work-intro').children,
  ...$$('.cs').flatMap((cs) => [...$$('.cs-intro > *', cs), $('.rail', cs), $('.frame', cs)]),
  ...$$('.ngrid .num'),
  ...$$('.jhead h2, .jhead p, .jhead .jbtns'), ...$$('.jcard'),
  $('.apic'), $('.acopy h2'), ...$$('.acopy p'), $('.acopy .tags'),
  ...$$('.cols h3, .edu li, .kit > div'),
  $('.contact h2'), ...$$('.crow > *'), $('.closing'),
].filter(Boolean);
buildable.forEach((el) => el.classList.add('bi'));

const showNow = (el) => {
  if (el.classList.contains('built')) return;
  el.style.clipPath = '';
  el.classList.add('built');
  el.dispatchEvent(new Event('built'));
};
const queueBuild = (els) => {
  if (!swarm || sketch) return els.forEach(showNow);
  els.filter((el) => !el.classList.contains('built') && !el.dataset.queued && (el.dataset.queued = '1'))
    .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left)
    .forEach((el, i) => swarm.build(el, { start: i * 90, helper: el.getBoundingClientRect().width * el.getBoundingClientRect().height > 90000 }));
};
const pieceIO = new IntersectionObserver((entries) => {
  if (building) return; // the hero intro hands over these when it finishes
  queueBuild(entries.filter((e) => e.isIntersecting).map((e) => e.target));
}, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
buildable.forEach((el) => pieceIO.observe(el));
const onScreenUnbuilt = () => buildable.filter((el) => {
  const r = el.getBoundingClientRect();
  return !el.classList.contains('built') && r.top < innerHeight * 0.94 && r.bottom > 0;
});
// pieces scrolled past without being built just appear; anything on screen after the intro gets built
setInterval(() => {
  buildable.forEach((el) => !el.classList.contains('built') && el.getBoundingClientRect().bottom < 0 && showNow(el));
  if (!building) {
    const waiting = onScreenUnbuilt();
    if (waiting.length) queueBuild(waiting);
  }
}, 700);
if (still) buildable.forEach(showNow);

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
const onScroll = () => (request(), swarm?.scrolled());
if (lenis) lenis.on('scroll', onScroll);
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', request);
frame();

// rail buttons jump to their step
cases.forEach((c) => c.rail.forEach((b, i) => b.addEventListener('click', () => scrollTo(c.steps[i]))));

// ---------- résumé panel ----------
const cv = $('[data-cv]');
const cvPanel = $('.cv-panel', cv);
let cvReturn = null;
function openCV() {
  if (building) finishBuild();
  cvReturn = document.activeElement;
  cv.hidden = false;
  requestAnimationFrame(() => cv.classList.add('open'));
  lenis?.stop();
  root.classList.add('cv-open');
  history.replaceState(null, '', '#resume');
  $('.cv-x', cv).focus();
}
function closeCV() {
  if (cv.hidden) return;
  cv.classList.remove('open');
  root.classList.remove('cv-open');
  lenis?.start();
  history.replaceState(null, '', location.pathname + location.search);
  setTimeout(() => (cv.hidden = true), still ? 0 : 280);
  cvReturn?.focus?.();
}
$$('[data-cv-open]').forEach((b) => b.addEventListener('click', openCV));
$$('[data-cv-close]', cv).forEach((b) => b.addEventListener('click', closeCV));
cv.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') return closeCV();
  if (e.key !== 'Tab') return;
  const f = $$('a, button', cvPanel);
  const i = f.indexOf(document.activeElement);
  e.preventDefault();
  f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
});
if (location.hash === '#resume') openCV();
addEventListener('hashchange', () => location.hash === '#resume' && cv.hidden && openCV());

// ---------- glass dock: appears after one full scroll ----------
const dock = $('[data-dock]');
const dockLinks = $$('[data-dock-link]', dock);
const dockTargets = dockLinks.map((a) => $(`#${a.dataset.dockLink}`));
let dockShown = null, dockActive = null, lastDockClick = -1;
dockLinks.forEach((a, i) => a.addEventListener('click', () => (lastDockClick = i)));
let dockLastY = scrollY, dockIdle = 0;
function paintDock() {
  // slide away while scrolling down so it never sits on what you're reading;
  // come back when scrolling up, after a short pause (desktop), or at the end of the page
  const y = scrollY, goingDown = y > dockLastY + 2, goingUp = y < dockLastY - 2;
  dockLastY = y;
  const atEnd = y > document.documentElement.scrollHeight - innerHeight - 140;
  let show = y > innerHeight * 0.95;
  if (show && !atEnd) show = goingUp || (!goingDown && dockShown);
  clearTimeout(dockIdle);
  if (!show && innerWidth > 820 && y > innerHeight * 0.95) dockIdle = setTimeout(() => { dockShown = false; dockLastY = scrollY; forceDock(); }, 600);
  if (show !== dockShown) {
    dockShown = show;
    dock.classList.toggle('show', show);
    dock.inert = !show;
    swarm?.setLift(show ? (innerWidth < 820 ? 84 : 76) : 0);
  }
  // the active link is the last section whose top has passed the middle of the screen;
  // Skills and Education sit side by side, so a tie goes to the one clicked last
  let act = null, actTop = -Infinity;
  dockTargets.forEach((t, i) => {
    if (!t) return;
    const top = t.getBoundingClientRect().top;
    if (top > innerHeight * 0.45) return;
    const tie = Math.abs(top - actTop) < 4;
    if (!tie && top > actTop) (act = i), (actTop = top);
    else if (tie && i === lastDockClick) act = i;
  });
  if (act !== dockActive) {
    dockActive = act;
    dockLinks.forEach((a, i) => (i === act ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    if (act !== null && dock.scrollWidth > dock.clientWidth) {
      const a = dockLinks[act];
      dock.scrollTo({ left: a.offsetLeft - (dock.clientWidth - a.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
    }
  }
}
function forceDock() {
  dockShown = true;
  dock.classList.add('show');
  dock.inert = false;
  swarm?.setLift(innerWidth < 820 ? 84 : 76);
}
paintDock();
addEventListener('scroll', paintDock, { passive: true });
lenis?.on('scroll', paintDock);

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
// count up at the moment each number gets drawn
$$('[data-count]').forEach((el) => {
  const to = +el.dataset.count, suf = el.dataset.suffix;
  const run = () => {
    if (still) return (el.textContent = to + suf);
    const t0 = performance.now();
    const tick = (now) => {
      const k = clamp((now - t0) / 1100);
      el.textContent = Math.round(to * (1 - (1 - k) ** 3)) + suf;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const host = el.closest('.bi');
  if (!host || host.classList.contains('built')) run();
  else host.addEventListener('built', run, { once: true });
});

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
