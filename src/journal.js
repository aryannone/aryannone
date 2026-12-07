// =====================================================================
//  Builder's journal: a scroll-controlled scene.
//   fly in  - cards are tossed in from the left and right
//   orbit   - they form a slowly turning ring under the title
//   spotlight - one by one, each card comes to the front, shows its
//             story (two cursors stay with it), then goes back
//   settle  - the ring opens and the cards land in their normal row
//  The section is pinned while this plays; scrolling drives it both ways.
// =====================================================================
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a, b, t) => a + (b - a) * t;

const FLY = 0.1;      // share of the scroll used for the fly-in
const SETTLE = 0.9;   // from here the ring opens into the row
const PER_CARD = 0.5; // screens of scrolling per card in the spotlight

export function createJournal({ swarm, still, lenis, scrollToY }) {
  const sec = document.querySelector('.journal');
  const pin = sec.querySelector('.jpin');
  const strip = sec.querySelector('[data-strip]');
  const head = sec.querySelector('.jhead');
  const skip = sec.querySelector('[data-jskip]');
  const cards = [...strip.querySelectorAll('.jcard')];
  const N = cards.length;
  const tilt = cards.map((c) => parseFloat(getComputedStyle(c).getPropertyValue('--r')) || 0);
  let on = false, nat = [], cx = 0, cy = 0, R = 0, RY = 0, base = 1, spotScale = 1, W = 0;
  let lastFront = -1, lastP = -1, done = false;
  const seen = new Set();

  // make sure every card's number has counted up (after a skip, or with reduced motion)
  function showAll() {
    cards.forEach((c, i) => {
      if (seen.has(i)) return;
      seen.add(i);
      c.dispatchEvent(new Event('built'));
    });
  }

  function layout() {
    on = !still && !done;
    sec.classList.toggle('orbit', on);
    if (!on) {
      sec.style.height = '';
      cards.forEach((c) => (c.style.transform = ''));
      showAll();
      return;
    }
    sec.style.height = `${Math.round(innerHeight * (1.6 + N * PER_CARD))}px`;
    // measure where each card sits in the normal row (the place it settles into)
    cards.forEach((c) => (c.style.transform = 'none'));
    strip.scrollLeft = 0;
    const pr = pin.getBoundingClientRect();
    nat = cards.map((c) => {
      const r = c.getBoundingClientRect();
      return { x: r.left - pr.left + r.width / 2, y: r.top - pr.top + r.height / 2, w: r.width, h: r.height };
    });
    const hb = head.getBoundingClientRect().bottom - pr.top;
    const room = pr.height - hb;
    W = pr.width;
    cx = pr.width / 2;
    cy = hb + room * 0.5;
    const cw = nat[0].w, ch = nat[0].h;
    base = Math.min(0.78, (pr.width * 0.3) / cw, (room * 0.56) / ch);
    spotScale = Math.min(1.25, (pr.width * 0.8) / cw, (room * 0.9) / ch);
    R = Math.min(pr.width * 0.34, 540);
    RY = Math.min(room * 0.1, 48);
    lastP = -1;
    paint();
  }

  function ringPose(i, rot) {
    const a = ((i - rot) / N) * Math.PI * 2;
    const d = (Math.cos(a) + 1) / 2; // 1 = front, 0 = back
    return { x: R * Math.sin(a), y: RY * Math.cos(a), s: base * (0.58 + 0.42 * d), ry: (-Math.sin(a) * 38), rz: 0, o: 0.45 + 0.55 * d, z: Math.round(d * 100), tx: 0 };
  }

  function paint() {
    if (!on) return;
    const r = sec.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
    if (Math.abs(p - lastP) < 0.0004) return;
    lastP = p;
    const live = p < 0.999;
    sec.classList.toggle('jlive', live && r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5);
    if (!live) return finish();
    sec.classList.remove('settled');

    // where the spotlight is: 0 .. N (card k is in front while pos is in [k, k+1))
    const pos = clamp((p - FLY) / (SETTLE - FLY)) * N;
    const k = Math.min(N - 1, Math.floor(pos)), f = pos - k;
    const rot = k + ease(clamp((f - 0.78) / 0.22)) * (k < N - 1 ? 1 : 0); // turn to the next card at the end of each step
    const spot = p < FLY || p > SETTLE ? 0 : Math.sin(Math.PI * clamp((f - 0.12) / 0.62));
    const fly = clamp(p / FLY), settle = clamp((p - SETTLE) / (1 - SETTLE));

    cards.forEach((c, i) => {
      let q = ringPose(i, rot);
      // fly in from the sides, staggered
      if (fly < 1) {
        const t = ease(clamp(fly * 1.6 - (i / N) * 0.6));
        const side = i % 2 ? 1 : -1;
        const from = { x: side * (W * 0.75 + nat[i].w), y: (i % 3 - 1) * 90, s: base * 0.9, ry: side * -30, rz: side * 18, o: 1, z: q.z, tx: 0 };
        q = { x: lerp(from.x, q.x, t), y: lerp(from.y, q.y, t), s: lerp(from.s, q.s, t), ry: lerp(from.ry, q.ry, t), rz: lerp(from.rz, q.rz, t), o: lerp(from.o, q.o, t), z: q.z, tx: 0 };
      }
      // the card in the spotlight comes forward and shows its story
      if (i === k && spot > 0) {
        q = { x: lerp(q.x, 0, spot), y: lerp(q.y, -RY * 0.4, spot), s: lerp(q.s, spotScale, spot), ry: lerp(q.ry, 0, spot), rz: q.rz, o: lerp(q.o, 1, spot), z: 300, tx: spot };
      }
      // settle into the normal row
      if (settle > 0) {
        const t = ease(clamp(settle * 1.5 - (i / N) * 0.5));
        const row = { x: nat[i].x - cx, y: nat[i].y - cy, s: 1, ry: 0, rz: tilt[i], o: 1, tx: 1 };
        q = { x: lerp(q.x, row.x, t), y: lerp(q.y, row.y, t), s: lerp(q.s, row.s, t), ry: lerp(q.ry, 0, t), rz: lerp(q.rz, row.rz, t), o: lerp(q.o, 1, t), z: q.z, tx: lerp(q.tx, 1, t) };
      }
      const dx = cx + q.x - nat[i].x, dy = cy + q.y - nat[i].y;
      c.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) perspective(1100px) rotateY(${q.ry.toFixed(2)}deg) rotate(${q.rz.toFixed(2)}deg) scale(${q.s.toFixed(4)})`;
      c.style.zIndex = q.z;
      c.style.opacity = q.o.toFixed(3);
      c.style.setProperty('--tx', q.tx.toFixed(3));
    });

    // the cursor team stays with the card in front; its number counts up the first time
    const front = spot > 0.25 ? k : -1;
    if (front !== lastFront) {
      lastFront = front;
      if (front >= 0) {
        swarm?.attend(cards[front], 1500);
        if (!seen.has(front)) {
          seen.add(front);
          cards[front].dispatchEvent(new Event('built'));
        }
      }
    }
  }

  // The scene plays once. After it ends the journal becomes the normal swipeable
  // row for good, and gives back its extra scroll height without moving the view.
  function finish() {
    if (done) return;
    done = true;
    cards.forEach((c) => { c.style.transform = ''; c.style.zIndex = ''; c.style.opacity = ''; c.style.setProperty('--tx', 1); });
    showAll();
    const before = sec.offsetHeight, y = scrollY;
    on = false;
    sec.classList.remove('orbit', 'jlive');
    sec.classList.add('settled');
    sec.style.height = '';
    const lost = before - sec.offsetHeight;
    if (lost > 0) scrollToY(Math.max(0, y - lost), true);
  }

  skip.addEventListener('click', () => {
    finish();
    scrollToY(sec.getBoundingClientRect().top + scrollY - 40);
  });
  const onScroll = () => requestAnimationFrame(paint);
  addEventListener('scroll', onScroll, { passive: true });
  lenis?.on('scroll', onScroll);
  addEventListener('resize', () => requestAnimationFrame(layout));
  document.fonts?.ready.then(layout);
  layout();
  return { layout, paint, cards };
}
