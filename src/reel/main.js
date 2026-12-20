// Showreel version: a Three.js world behind the page; scrolling flies the camera.
import Lenis from 'lenis';
import { renderReel } from './view.js';
import { resumeCSS } from '../resume.js';
import { journal as JOURNAL } from '../content.js';
import { createScene } from './scene.js';
import './reel.css';

document.head.appendChild(Object.assign(document.createElement('style'), { textContent: resumeCSS }));
const app = document.getElementById('app');
app.innerHTML = renderReel();

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 700px), (pointer: coarse)').matches;

const lenis = new Lenis({ autoRaf: false, lerp: reduced ? 1 : 0.09, smoothWheel: !reduced, anchors: { offset: 0 } });

// ---------- stations: the scroll position at which each chapter is centred ----------
const chapters = $$('[data-station]');
let anchors = [];
const narrow = () => innerWidth < 900 || innerWidth / innerHeight <= 1.05;
function measure() {
  const vh = innerHeight;
  anchors = chapters.map((el, i) => {
    const top = el.getBoundingClientRect().top + scrollY;
    if (i === 0) return 0;
    if (i === chapters.length - 1) return Math.max(0, document.documentElement.scrollHeight - vh);
    // narrow screens: arrive as the chapter scrolls in, while the 3D still shows above its card
    if (narrow()) return Math.max(0, top - vh * 0.08);
    return top + Math.max(0, (el.offsetHeight - vh) / 2);
  });
}
// scroll → station float, holding briefly on each station
function stationAt(y) {
  for (let i = 0; i < anchors.length - 1; i++) {
    if (y < anchors[i + 1]) {
      const t = Math.min(1, Math.max(0, (y - anchors[i]) / (anchors[i + 1] - anchors[i] || 1)));
      const h = 0.18; // fraction held at each end
      const u = Math.min(1, Math.max(0, (t - h) / (1 - 2 * h)));
      return i + u * u * (3 - 2 * u);
    }
  }
  return anchors.length - 1;
}

// journal: which entry is in the middle of the screen
const jItems = $$('.jl li');
function journalAt() {
  const mid = innerHeight * 0.5;
  let best = 0, bd = Infinity;
  jItems.forEach((li, i) => {
    const r = li.getBoundingClientRect();
    const d = Math.abs(r.top + r.height / 2 - mid);
    if (d < bd) { bd = d; best = i; }
  });
  // smooth float between neighbours
  const r = jItems[best].getBoundingClientRect();
  const off = (mid - (r.top + r.height / 2)) / (r.height + 24);
  return Math.min(JOURNAL.length - 1, Math.max(0, best + Math.max(-0.5, Math.min(0.5, off))));
}

// ---------- WebGL ----------
let scene = null;
const canvas = $('#gl');
const tagSets = { hero: $$('[data-tags="hero"] li'), contact: $$('[data-tags="contact"] li') };

function boot() {
  try {
    scene = createScene(canvas, { reduced, phone });
    root.classList.add('gl');
  } catch (e) {
    console.warn('WebGL unavailable, showing the flat version.', e);
    root.classList.add('no-gl');
    scene = null;
  }
}

function tick(now) {
  lenis.raf(now);
  const y = lenis.scroll;
  const f = stationAt(y);
  // rail
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  root.style.setProperty('--p', (y / max).toFixed(4));
  jItems.forEach((li, i) => li.classList.toggle('on', Math.abs(jf - i) < 0.5));
  if (scene) {
    scene.state.f = f;
    scene.state.vel = lenis.velocity / 60;
    jf = journalAt();
    scene.state.journal = jf;
    scene.frame(now);
    if (root.classList.contains('intro')) root.style.setProperty('--ld', scene.progress().toFixed(3));
    for (const name of ['hero', 'contact']) {
      const pts = scene.project(name);
      const col = $(`.${name} .col`).getBoundingClientRect();
      tagSets[name].forEach((li, i) => {
        const p = pts[i];
        const w = li._w || (li._w = li.offsetWidth), h = li._h || (li._h = li.offsetHeight);
        const x = Math.min(innerWidth - w - 10, Math.max(10, p.x - w / 2));
        const y = Math.min(innerHeight - h - 10, Math.max(70, p.y - h / 2));
        li.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        // never sit on top of the text
        const overText = x + w > col.left && x < col.right && y + h > col.top && y < col.bottom;
        li.classList.toggle('on', p.on && !overText);
      });
    }
  }
  requestAnimationFrame(tick);
}
let jf = 0;

// ---------- intro ----------
async function intro() {
  const deepLink = location.hash && location.hash !== '#top';
  if (!scene || reduced || deepLink) {
    // no intro: still give the photos a moment so they don't pop in
    if (scene) await Promise.race([scene.ready, new Promise((r) => setTimeout(r, 3000))]);
    root.classList.add('ready');
    return;
  }
  root.classList.add('intro');
  lenis.stop();
  const skip = () => scene.skipIntro();
  addEventListener('keydown', skip, { once: true });
  addEventListener('pointerdown', skip, { once: true });
  addEventListener('wheel', skip, { once: true, passive: true });
  addEventListener('touchstart', skip, { once: true, passive: true });
  await scene.playIntro();
  root.classList.remove('intro');
  root.classList.add('flash', 'ready');
  requestAnimationFrame(() => setTimeout(() => root.classList.remove('flash'), 60));
  lenis.start();
}

// ---------- interactions ----------
addEventListener('pointermove', (e) => {
  if (!scene) return;
  const link = scene.pointer(e.clientX, e.clientY);
  canvas.dataset.link = link || '';
  root.classList.toggle('over-link', !!link && !e.target.closest('a,button,.col'));
}, { passive: true });
addEventListener('click', (e) => {
  if (e.target.closest('a,button,.col,.cv-panel,.bar')) return;
  const link = canvas.dataset.link;
  if (link) open(link, '_blank', 'noopener');
});

$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  const el = id === '#top' ? 0 : $(id);
  if (el === null) return;
  e.preventDefault();
  lenis.scrollTo(el, { duration: reduced ? 0 : 2.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
  history.replaceState(null, '', id === '#top' ? location.pathname : id);
}));

// count up numbers once
const io = new IntersectionObserver((es) => es.forEach((en) => {
  if (!en.isIntersecting) return;
  io.unobserve(en.target);
  const n = +en.target.dataset.count;
  if (reduced) return;
  const t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 1200);
    en.target.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
$$('[data-count]').forEach((el) => io.observe(el));

// copy email
const toast = $('.toast');
let tt;
function say(msg) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2200); }
$$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); say('Email copied'); } catch { say(b.dataset.copy); }
}));

// résumé panel
const cv = $('.cv-panel');
let lastFocus = null;
function openCV() {
  lastFocus = document.activeElement;
  cv.hidden = false;
  lenis.stop();
  root.classList.add('cv-open');
  $('[data-close]', cv).focus();
  history.replaceState(null, '', '#resume');
}
function closeCV() {
  cv.hidden = true;
  lenis.start();
  root.classList.remove('cv-open');
  history.replaceState(null, '', location.pathname);
  lastFocus?.focus();
}
$$('[data-cv]').forEach((b) => b.addEventListener('click', openCV));
$('[data-close]', cv).addEventListener('click', closeCV);
cv.addEventListener('click', (e) => { if (e.target === cv) closeCV(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !cv.hidden) closeCV(); });

// ---------- start ----------
addEventListener('resize', () => { measure(); scene?.resize(); Object.values(tagSets).flat().forEach((li) => { li._w = li._h = 0; }); });
// start the logo animation straight away; photos, textures, fonts and shaders load behind it
measure();
boot();
requestAnimationFrame(tick);
document.fonts.ready.then(measure);
await intro();
if (location.hash === '#resume') openCV();
else if (location.hash && $(location.hash)) lenis.scrollTo($(location.hash), { immediate: true });
new ResizeObserver(measure).observe(document.body);
