// =====================================================================
//  The cursor team. Ten cursors live on a fixed overlay and are always
//  moving: free ones wander around the part of the page being worked on,
//  busy ones fly to a piece and "draw" it into existence (grab the corner,
//  drag it open while a selection box grows), with a helper scanning it.
//  They only merge into one bigger "Aryan" cursor once scrolling stops.
// =====================================================================
const ARROW = (fill) =>
  `<svg viewBox="0 0 24 24"><path d="M3 2l7.5 19 2.7-7.8L21 10.5z" fill="${fill}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const COLORS = ['#ff4f1f', '#1f6bff', '#0e0e0e', '#ff4f1f', '#1f6bff', '#0e0e0e', '#ff4f1f', '#1f6bff', '#0e0e0e', '#ff4f1f'];
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOut = (t) => 1 - (1 - t) ** 3;
const rnd = (a, b) => a + Math.random() * (b - a);

export function createSwarm(count = 10) {
  const layer = document.createElement('div');
  layer.className = 'swarm';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    COLORS.slice(0, count).map((c) => `<div class="sc">${ARROW(c)}</div>`).join('') +
    `<div class="bc">${ARROW('#ff4f1f')}<span>Aryan</span></div>`;
  document.body.appendChild(layer);
  const big = layer.querySelector('.bc');
  const agents = [...layer.querySelectorAll('.sc')].map((el, i) => ({
    el, i, x: innerWidth / 2, y: innerHeight / 2, tx: innerWidth / 2, ty: innerHeight / 2,
    task: null, nextWander: 0, phase: Math.random() * 6,
  }));

  let merged = false, merging = false, bigAt = { x: innerWidth - 120, y: innerHeight - 110 };
  let jobs = [];                 // waiting jobs
  let sweep = null;              // { x: () => px, top, height } while the hero render line runs
  let focus = null;              // element the team hangs around
  let lastScroll = 0, lastWork = 0, autoMerge = true, onIdle = null;
  let raf = 0, last = performance.now();

  const vw = () => innerWidth, vh = () => innerHeight;
  const visible = (r) => r.bottom > 0 && r.top < vh() && r.width > 0;

  // ---------- pieces get revealed by the cursor dragging their corner ----------
  function reveal(el, t) {
    const k = (1 - easeOut(t)) * 100;
    el.style.clipPath = `inset(0 ${k.toFixed(2)}% ${k.toFixed(2)}% 0)`;
  }
  function complete(job) {
    if (job.done) return;
    job.el.style.clipPath = '';
    job.el.classList.add('built');
    job.el.dispatchEvent(new Event('built'));
    job.box?.classList.add('fade');
    if (job.box) setTimeout(() => job.box.remove(), 600);
    job.done = true;
    lastWork = performance.now();
    job.onDone?.();
  }
  function selBox() {
    const b = document.createElement('div');
    b.className = 'selgrow';
    layer.appendChild(b);
    return b;
  }

  // ---------- the loop ----------
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // hand waiting jobs to free cursors (nearest first); reveal instantly if nobody is free in time
    jobs = jobs.filter((job) => {
      if (job.done) return false;
      if (now < job.start) return true;
      const r = job.el.getBoundingClientRect();
      if (!visible(r)) return complete(job), false;
      const free = agents.filter((a) => !a.task);
      if (!free.length || merged || merging) {
        if (merged && !merging) api.split();
        if (now > job.deadline) return complete(job), false;
        return true;
      }
      free.sort((a, b) => Math.hypot(a.x - r.left, a.y - r.top) - Math.hypot(b.x - r.left, b.y - r.top));
      const main = free[0];
      main.task = { job, role: 'main', t0: now, drawFrom: null };
      job.box = selBox();
      if (job.helper && free[1]) free[1].task = { job, role: 'help', t0: now };
      return false;
    });

    const fr = focus ? focus.getBoundingClientRect() : null;
    agents.forEach((a) => {
      const tk = a.task;
      if (tk) {
        const job = tk.job, r = job.el.getBoundingClientRect();
        if (tk.role === 'main') {
          // fly to the top-left corner, then drag it open to the bottom-right
          if (!tk.drawFrom) {
            a.tx = r.left + 2;
            a.ty = r.top + 2;
            if (Math.hypot(a.x - a.tx, a.y - a.ty) < 18 || now - tk.t0 > 420) tk.drawFrom = now;
          } else {
            const t = clamp((now - tk.drawFrom) / job.dur, 0, 1), e = easeOut(t);
            a.tx = r.left + r.width * e + Math.sin(now / 90 + a.phase) * 3;
            a.ty = r.top + r.height * e + Math.cos(now / 110 + a.phase) * 3;
            reveal(job.el, t);
            const b = job.box.style;
            b.left = `${r.left - 3}px`; b.top = `${r.top - 3}px`;
            b.width = `${r.width * e + 6}px`; b.height = `${r.height * e + 6}px`;
            if (t >= 1) {
              complete(job);
              a.task = null;
              a.nextWander = now + rnd(80, 300);
            }
          }
        } else {
          // the helper scans across the piece line by line, like it is typing
          const t = clamp((now - tk.t0) / (job.dur + 380), 0, 1), lines = 3;
          const ln = Math.min(lines - 1, Math.floor(t * lines)), lt = (t * lines) % 1;
          a.tx = r.left + r.width * (0.1 + 0.8 * lt);
          a.ty = r.top + r.height * ((ln + 0.6) / lines);
          if (job.done || t >= 1) (a.task = null), (a.nextWander = now + rnd(60, 240));
        }
      } else if (sweep) {
        // ride the render line, spread top to bottom, each a little behind
        a.tx = sweep.x() - (a.i % 3) * 10 + Math.sin(now / 120 + a.phase) * 4;
        a.ty = sweep.top + sweep.height * (0.1 + (0.8 * a.i) / (agents.length - 1)) + Math.cos(now / 160 + a.phase) * 8;
      } else if (merging) {
        // targets were set by merge()
      } else if (now > a.nextWander) {
        // wander around whatever is being worked on (or the screen)
        const area = fr && visible(fr)
          ? { l: Math.max(fr.left, 20), t: Math.max(fr.top, 70), r: Math.min(fr.right, vw() - 20), b: Math.min(fr.bottom, vh() - 20) }
          : { l: vw() * 0.15, t: vh() * 0.2, r: vw() * 0.85, b: vh() * 0.85 };
        a.tx = rnd(area.l, Math.max(area.l + 40, area.r));
        a.ty = rnd(area.t, Math.max(area.t + 40, area.b));
        a.nextWander = now + rnd(450, 1100);
      }

      // springy movement with a little life in it
      const k = tk ? 13 : sweep ? 16 : 5.5;
      a.x += (a.tx - a.x) * (1 - Math.exp(-dt * k));
      a.y += (a.ty - a.y) * (1 - Math.exp(-dt * k));
      a.el.style.transform = `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px)`;
    });

    // merge once the work is done and the visitor has stopped scrolling
    const working = jobs.length || agents.some((a) => a.task) || sweep;
    if (!merged && !merging && autoMerge && !working && now - lastScroll > 1000 && now - lastWork > 500) api.merge();
    if (merged && !working && !jobs.length) {
      raf = 0;
      return; // sleep until there is something to do
    }
    raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    if (!raf) (last = performance.now()), (raf = requestAnimationFrame(frame));
  };

  const api = {
    count,
    get merged() { return merged; },
    // queue a piece to be drawn; start/deadline are ms from now
    build(el, { start = 0, dur = 900, helper = false, onDone } = {}) {
      const now = performance.now();
      jobs.push({ el, start: now + start, deadline: now + start + 700, dur, helper, onDone, done: false });
      if (merged && !merging) api.split();
      wake();
    },
    focusOn(el) { focus = el; },
    setSweep(s) { sweep = s; wake(); },
    setAutoMerge(on) { autoMerge = on; },
    scrolled() {
      lastScroll = performance.now();
      if (merged && !merging && autoMerge) api.split(); // any scroll wakes the team up
    },
    // ten cursors appear around a point and spread out
    split(at) {
      const p = at || (merged ? bigAt : { x: vw() / 2, y: vh() / 2 });
      merged = false;
      big.classList.remove('on');
      agents.forEach((a) => {
        a.x = p.x; a.y = p.y;
        const ang = (a.i / agents.length) * Math.PI * 2;
        a.tx = p.x + Math.cos(ang) * rnd(40, 120);
        a.ty = p.y + Math.sin(ang) * rnd(30, 90);
        a.nextWander = performance.now() + rnd(200, 500);
        a.el.classList.add('on');
      });
      wake();
    },
    // fly together, then become one bigger cursor
    merge(at) {
      if (merged || merging) return Promise.resolve();
      merging = true;
      const cx = at ? at.x : agents.reduce((s, a) => s + a.x, 0) / agents.length;
      const cy = at ? at.y : agents.reduce((s, a) => s + a.y, 0) / agents.length;
      agents.forEach((a, i) => { a.task = null; a.tx = cx + (i % 3) - 1; a.ty = cy + (i % 2); });
      wake();
      return sleep(420).then(() => {
        merging = false;
        merged = true;
        agents.forEach((a) => a.el.classList.remove('on'));
        api.showBig(cx, cy, true);
        setTimeout(() => merged && api.rest(), 1100);
        onIdle?.();
      });
    },
    showBig(x, y, pop = false, ms = 0) {
      bigAt = { x, y };
      big.style.transitionDuration = `${ms}ms, 250ms`;
      big.style.transform = `translate(${x}px, ${y}px)`;
      big.classList.add('on');
      if (pop) {
        big.classList.remove('pop');
        void big.offsetWidth;
        big.classList.add('pop');
      }
    },
    rest(ms = 900) {
      api.showBig(vw() - (vw() < 820 ? 70 : 120), vh() - (vw() < 820 ? 120 : 110), false, ms);
    },
    // jump straight to "done": every waiting piece appears, one cursor at rest
    finishAll() {
      jobs.forEach(complete);
      jobs = [];
      agents.forEach((a) => {
        if (a.task && !a.task.job.done) complete(a.task.job);
        a.task = null;
        a.el.classList.remove('on');
      });
      sweep = null;
      merging = false;
      merged = true;
      api.rest(0);
    },
    onIdle(fn) { onIdle = fn; },
  };
  addEventListener('resize', () => merged && api.rest(0));
  return api;
}
