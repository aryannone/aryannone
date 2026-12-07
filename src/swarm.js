// =====================================================================
//  The cursor team. Every move has a purpose:
//   - a piece scrolls into view -> the nearest free cursor builds it
//     text:    writes it out left to right, moving down the lines
//     box:     grabs the top-left corner and drags it open
//     click:   presses it, and it pops in with a ripple
//   - nothing to do -> line up neatly in a dock on the right edge
//   - scrolling stopped and all done -> merge into one "Aryan" cursor
// =====================================================================
const ARROW = (fill) =>
  `<svg viewBox="0 0 24 24"><path d="M3 2l7.5 19 2.7-7.8L21 10.5z" fill="${fill}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const ACC = () => getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#e0218a';
const COLORS = () => Array.from({ length: 10 }, (_, i) => [ACC(), '#1f6bff', '#0e0e0e'][i % 3]);
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// What kind of piece is this? Decides how a cursor builds it.
export function kindOf(el) {
  if (el.matches('.chip, .btn, button, .tags, .jbtns, .rail, .crow > *, .facts, .hstatus, .hcta')) return 'click';
  const r = el.getBoundingClientRect();
  if (el.querySelector('img') || el.matches('.frame, .photo, .pwrap, .apic, .jcard, .num') || r.height > 260) return 'box';
  return 'text';
}

export function createSwarm(count = 10) {
  const layer = document.createElement('div');
  layer.className = 'swarm';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML =
    COLORS().slice(0, count).map((c) => `<div class="sc">${ARROW(c)}</div>`).join('') +
    `<div class="bc">${ARROW(ACC())}<span>Aryan</span></div>`;
  document.body.appendChild(layer);
  const big = layer.querySelector('.bc');
  const agents = [...layer.querySelectorAll('.sc')].map((el, i) => ({ el, i, x: 0, y: 0, tx: 0, ty: 0, task: null }));

  let merged = false, merging = false, bigAt = null, lift = 0;
  let jobs = [], sweep = null, lastScroll = 0, lastWork = 0, autoMerge = true;
  let raf = 0, last = performance.now();
  const vw = () => innerWidth, vh = () => innerHeight;
  const visible = (r) => r.bottom > 0 && r.top < vh() && r.width > 0;
  // home: the empty middle of the top bar, where the cursor can never cover content
  const restSpot = () => {
    const bar = document.querySelector('.bar')?.getBoundingClientRect();
    return bar ? { x: vw() * (vw() < 820 ? 0.42 : 0.4), y: bar.top + bar.height / 2 - 10 } : { x: vw() - 120, y: vh() - 110 - lift };
  };
  // the dock: a tidy column in the right margin, away from the text
  const dock = (i) => ({ x: vw() - (vw() < 820 ? 18 : 34), y: vh() * 0.22 + (i * vh() * 0.5) / Math.max(1, count - 1) });

  function selBox() {
    const b = document.createElement('div');
    b.className = 'selgrow';
    layer.appendChild(b);
    return b;
  }
  function complete(job) {
    if (job.done) return;
    job.done = true;
    job.el.style.clipPath = '';
    job.el.classList.add('built');
    job.el.dispatchEvent(new Event('built'));
    if (job.box) {
      job.box.classList.add('fade');
      setTimeout(() => job.box.remove(), 500);
    }
    lastWork = performance.now();
    job.onDone?.();
  }
  function ripple(x, y) {
    const d = document.createElement('div');
    d.className = 'ripple';
    d.style.cssText = `left:${x}px;top:${y}px`;
    layer.appendChild(d);
    setTimeout(() => d.remove(), 600);
  }

  // ---------- the loop ----------
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // give waiting pieces to the nearest free cursor; if nobody frees up in time, just show the piece
    jobs = jobs.filter((job) => {
      if (job.done) return false;
      if (now < job.start) return true;
      const r = job.el.getBoundingClientRect();
      if (!visible(r)) return complete(job), false;
      if (merged || merging) return true;
      const free = agents.filter((a) => !a.task);
      if (!free.length) {
        if (now > job.deadline) complete(job);
        return !job.done;
      }
      free.sort((a, b) => Math.hypot(a.x - r.left, a.y - r.top) - Math.hypot(b.x - r.left, b.y - r.top));
      free[0].task = { job, role: 'main', t0: now, go: null };
      if (job.kind !== 'click') job.box = selBox();
      if (job.helper && free[1]) free[1].task = { job, role: 'help', t0: now, go: null };
      return false;
    });

    agents.forEach((a) => {
      const tk = a.task;
      let k = 9;
      if (tk && tk.role === 'attend') {
        // stay with a card in the spotlight: one holds its corner, one runs along its title
        const r = tk.el.getBoundingClientRect();
        const t = (now - tk.t0) / 1000;
        if (tk.slot === 0) {
          a.tx = r.right - 6 + Math.sin(t * 3) * 3;
          a.ty = r.bottom - 6 + Math.cos(t * 3) * 3;
        } else {
          const title = tk.el.querySelector('figcaption b')?.getBoundingClientRect() || r;
          const u = (Math.sin(t * 2.2) + 1) / 2;
          a.tx = title.left + title.width * u;
          a.ty = title.top + title.height * 0.6;
        }
        k = 10;
        if (now > tk.until) a.task = null;
      } else if (tk) {
        const job = tk.job, r = job.el.getBoundingClientRect();
        const start = job.kind === 'text' ? { x: r.left, y: r.top + Math.min(r.height * 0.5, 22) }
          : job.kind === 'click' ? { x: r.left + Math.min(r.width * 0.4, 60), y: r.top + r.height * 0.55 }
          : { x: r.left + 2, y: r.top + 2 };
        if (tk.role === 'help') {
          // the helper follows along the bottom edge, finishing the line work
          if (!tk.go && now - tk.t0 > 300) tk.go = now;
          const t = job.done ? 1 : tk.go ? clamp((now - tk.go) / job.dur, 0, 1) : 0;
          a.tx = r.left + r.width * easeInOut(t);
          a.ty = r.bottom - Math.min(14, r.height * 0.2);
          if (job.done) a.task = null;
          k = 12;
        } else if (!tk.go) {
          // travel to where the work starts
          a.tx = start.x;
          a.ty = start.y;
          k = 11;
          if (Math.hypot(a.x - a.tx, a.y - a.ty) < 14 || now - tk.t0 > 500) {
            tk.go = now;
            if (job.kind === 'click') {
              a.el.classList.add('press');
              ripple(a.x, a.y);
              job.el.style.clipPath = 'none';
              job.el.classList.add('popin');
              setTimeout(() => a.el.classList.remove('press'), 160);
            }
          }
        } else {
          const t = clamp((now - tk.go) / job.dur, 0, 1), e = easeInOut(t);
          const b = job.box?.style;
          if (job.kind === 'text') {
            // write it out: reveal left to right while moving down the lines
            job.el.style.clipPath = `inset(0 ${((1 - e) * 100).toFixed(2)}% 0 0)`;
            a.tx = r.left + r.width * e;
            a.ty = r.top + Math.min(r.height * 0.5, 22) + Math.max(0, r.height - 30) * e;
            if (b) Object.assign(b, { left: `${r.left - 3}px`, top: `${r.top - 3}px`, width: `${r.width * e + 6}px`, height: `${r.height + 6}px` });
          } else if (job.kind === 'box') {
            // drag the corner open
            job.el.style.clipPath = `inset(0 ${((1 - e) * 100).toFixed(2)}% ${((1 - e) * 100).toFixed(2)}% 0)`;
            a.tx = r.left + r.width * e;
            a.ty = r.top + r.height * e;
            if (b) Object.assign(b, { left: `${r.left - 3}px`, top: `${r.top - 3}px`, width: `${r.width * e + 6}px`, height: `${r.height * e + 6}px` });
          } else {
            a.tx = start.x + 6;
            a.ty = start.y + 4;
          }
          k = 18; // stick tightly to the edge being drawn
          if (t >= 1) {
            complete(job);
            a.task = null;
          }
        }
      } else if (sweep) {
        // ride the render line, spread top to bottom
        a.tx = sweep.x() - (a.i % 3) * 10;
        a.ty = sweep.top + sweep.height * (0.1 + (0.8 * a.i) / Math.max(1, count - 1));
        k = 16;
      } else if (!merging) {
        const d = dock(a.i);
        a.tx = d.x;
        a.ty = d.y;
        k = 6;
      }
      a.x += (a.tx - a.x) * (1 - Math.exp(-dt * k));
      a.y += (a.ty - a.y) * (1 - Math.exp(-dt * k));
      a.el.style.transform = `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px)`;
    });

    const working = jobs.length || agents.some((a) => a.task) || sweep;
    if (!merged && !merging && autoMerge && !working && now - lastScroll > 1000 && now - lastWork > 400) api.merge();
    if (merged && !working) return void (raf = 0); // sleep until needed
    raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    if (!raf) (last = performance.now()), (raf = requestAnimationFrame(frame));
  };

  const api = {
    count,
    get merged() { return merged; },
    // build a piece; start is ms from now
    build(el, { start = 0, dur, kind, helper = false, onDone } = {}) {
      if (el.classList.contains('built')) return;
      const kd = kind || kindOf(el);
      const r = el.getBoundingClientRect();
      const d = dur ?? (kd === 'click' ? 260 : kd === 'box' ? 700 : clamp(380 + r.width * 0.45, 450, 850));
      const now = performance.now();
      jobs.push({ el, kind: kd, start: now + start, deadline: now + start + 500, dur: d, helper, onDone, done: false });
      if (merged && !merging) api.split();
      wake();
    },
    setSweep(s) { sweep = s; wake(); },
    // finish everything in progress quickly (the visitor is trying to scroll on)
    hurry() {
      const now = performance.now();
      jobs.forEach((j) => { j.start = Math.min(j.start, now); j.dur = Math.min(j.dur, 160); j.deadline = Math.min(j.deadline, now + 120); });
      agents.forEach((a) => {
        const job = a.task?.job;
        if (!job) return;
        job.dur = Math.min(job.dur, 160);
        if (!a.task.go) a.task.go = now;
      });
      wake();
    },
    // two cursors stay with an element for a while (journal spotlight)
    attend(el, ms = 1200) {
      if (merged && !merging) api.split();
      const now = performance.now();
      agents.forEach((a) => a.task?.role === 'attend' && (a.task = null)); // hand over to the new card
      const free = agents.filter((a) => !a.task);
      free.slice(0, 2).forEach((a, slot) => (a.task = { role: 'attend', el, slot, t0: now, until: now + ms }));
      wake();
    },
    setAutoMerge(on) { autoMerge = on; },
    // keep the resting cursor clear of the bottom dock
    setLift(px) {
      if (px === lift) return;
      lift = px;
      if (merged) api.rest(400);
    },
    scrolled() {
      lastScroll = performance.now();
      if (merged && !merging && autoMerge) api.split();
    },
    // one cursor becomes the team, heading for the dock
    split(at) {
      const p = at || bigAt || restSpot();
      merged = false;
      big.classList.remove('on');
      agents.forEach((a) => {
        a.x = a.tx = p.x;
        a.y = a.ty = p.y;
        a.el.classList.add('on');
      });
      wake();
    },
    merge(at) {
      if (merged || merging) return Promise.resolve();
      merging = true;
      const p = at || restSpot();
      agents.forEach((a, i) => {
        a.task = null;
        a.tx = p.x + (i % 3) - 1;
        a.ty = p.y + (i % 2);
      });
      wake();
      return sleep(450).then(() => {
        merging = false;
        merged = true;
        agents.forEach((a) => a.el.classList.remove('on'));
        api.showBig(p.x, p.y, true);
        if (at) setTimeout(() => merged && api.rest(), 1100);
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
      const p = restSpot();
      api.showBig(p.x, p.y, false, ms);
    },
    finishAll() {
      jobs.forEach(complete);
      jobs = [];
      agents.forEach((a) => {
        if (a.task?.job) complete(a.task.job);
        a.task = null;
        a.el.classList.remove('on');
      });
      sweep = null;
      merging = false;
      merged = true;
      api.rest(0);
    },
  };
  addEventListener('resize', () => merged && api.rest(0));
  return api;
}
