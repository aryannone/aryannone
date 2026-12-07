// =====================================================================
//  Loading screen (plays on every page load, can't be skipped):
//   1. the cursor mark (an "A" shaped like a pointer) drops in from the top
//   2. the little triangle drops into its middle, completing the "A"
//   3. Mentor Bros, My Library App and Portfolio-Verse come out of it,
//      one by one, each with its tagline
//   4. the three settle into the footer of the hero, and the page appears
// =====================================================================
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; // overshoot a little, then settle
// falls under gravity, lands with a couple of small bounces
const drop = (t) => {
  if (t < 0.55) return (t / 0.55) ** 2;
  if (t < 0.8) { const u = (t - 0.675) / 0.125; return 1 - 0.07 * (1 - u * u); }
  const u = (t - 0.9) / 0.1; return 1 - 0.018 * (1 - u * u);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const tween = (ms, fn, curve = ease) =>
  new Promise((done) => {
    const t0 = performance.now();
    const step = (now) => {
      const k = clamp((now - t0) / ms);
      fn(curve(k), k);
      if (k < 1) requestAnimationFrame(step);
      else done();
    };
    requestAnimationFrame(step);
  });

export async function runLoader() {
  const L = document.querySelector('.loader');
  L.hidden = false;
  document.documentElement.classList.add('loading');
  const M = L.querySelector('.ld-m'), tri = M.querySelector('.ld-tri');
  const nameEl = L.querySelector('.ld-name'), cap = L.querySelector('.ld-cap');
  const shadow = L.querySelector('.ld-shadow'), flash = L.querySelector('.ld-flash');
  const items = Object.fromEntries([...L.querySelectorAll('.ld')].map((el) => [el.dataset.v, el]));
  const slots = Object.fromEntries([...document.querySelectorAll('.hfoot .hf')].map((el) => [el.dataset.v, el]));
  const phone = innerWidth < 700;

  // the hero's photo and fonts load while the animation plays, so the page is ready when it ends
  const heroImg = document.querySelector('.hero .final img') || document.querySelector('.hero img');
  const ready = Promise.race([
    Promise.all([document.fonts?.ready, heroImg?.decode?.().catch(() => {})]),
    sleep(6000),
  ]);

  // the mark is moved by its centre (cx, cy), scaled by cs, squashed by sq (landing)
  const { width: W, height: H } = M.getBoundingClientRect(); // (svg has no offsetWidth)
  const home = { x: innerWidth / 2, y: innerHeight * (phone ? 0.24 : 0.25) };
  let cx = home.x, cy = -H, cs = 1, sq = 0;
  const placeMark = () => {
    M.style.transform = `translate(${(cx - W / 2).toFixed(1)}px, ${(cy - H / 2).toFixed(1)}px) scale(${(cs * (1 + sq)).toFixed(3)}, ${(cs * (1 - sq)).toFixed(3)})`;
  };
  const floorY = home.y + H / 2 + 4;
  const placeShadow = (k) => {
    shadow.style.transform = `translate(${(cx - W * 0.4).toFixed(1)}px, ${floorY.toFixed(1)}px) scale(${(0.35 + 0.65 * k).toFixed(3)}, 1)`;
    shadow.style.opacity = (k * 0.9).toFixed(3);
  };
  shadow.style.width = W * 0.8 + 'px';
  placeMark();
  placeShadow(0);
  await sleep(300);
  M.classList.add('on');

  // ---------- 1. the cursor drops in (its shadow on the floor grows as it falls) ----------
  const y0 = -H;
  await tween(850, (k, raw) => {
    cy = y0 + (home.y - y0) * k;
    sq = raw > 0.55 && raw < 0.72 ? 0.09 * Math.sin(((raw - 0.55) / 0.17) * Math.PI) : 0;
    placeMark();
    placeShadow(clamp((cy - y0) / (home.y - y0)));
  }, drop);
  sq = 0; placeMark();
  await sleep(220);

  // ---------- 2. the triangle drops into place, with a small flash where it lands ----------
  tri.classList.add('on');
  let flashed = false;
  await tween(560, (k, raw) => {
    tri.style.transform = `translateY(${(-(1 - k) * H * 0.75).toFixed(1)}px)`;
    if (!flashed && raw > 0.55) {
      flashed = true;
      flash.style.left = `${(cx - 30).toFixed(1)}px`; // (left/top: its scale animation would scale a translate)
      flash.style.top = `${(cy - H / 2 + (55 / 128) * H - 30).toFixed(1)}px`;
      flash.classList.add('fire');
    }
    // the body gives a tiny nod when the triangle lands
    sq = raw > 0.55 && raw < 0.75 ? 0.035 * Math.sin(((raw - 0.55) / 0.2) * Math.PI) : 0;
    placeMark();
  }, drop);
  tri.style.transform = ''; sq = 0; placeMark();
  await sleep(200);

  // ---------- 2b. "aryannone" types out beside it ----------
  const NAME = 'aryannone';
  nameEl.textContent = NAME;
  const nameW = nameEl.offsetWidth, nameH = nameEl.offsetHeight;
  nameEl.textContent = '';
  const g = W * 0.22;
  const markTo = innerWidth / 2 - (W + g + nameW) / 2 + W / 2;
  const nameAt = () => ({ x: cx + W / 2 + g, y: cy + H * 0.06 - nameH / 2 });
  const placeName = (x, y, s = 1) => (nameEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`);
  const mx0 = cx;
  nameEl.classList.add('on', 'typing');
  await tween(420, (k) => {
    cx = mx0 + (markTo - mx0) * k;
    placeMark();
    placeShadow(1);
    const n = nameAt(); placeName(n.x, n.y);
  });
  for (let i = 1; i <= NAME.length; i++) {
    nameEl.textContent = NAME.slice(0, i);
    await sleep(i === 1 ? 90 : 70);
  }
  await sleep(450);
  nameEl.classList.remove('typing');
  const cur = M; // the mark pulses as each logo comes out

// ---------- 3. the logos come out of the tip, one by one ----------
  const tip = { x: cx, y: cy + H * 0.1 };
  // each item is laid out exactly like its footer slot, then shown bigger in a row at the slot's x
  for (const id in items) items[id].style.width = slots[id].offsetWidth + 'px';
  const showScale = phone ? 1.12 : 1.3;
  const rowY = innerHeight * (phone ? 0.56 : 0.58);
  const pos = Object.fromEntries(Object.keys(items).map((id) => {
    const t = slots[id].getBoundingClientRect();
    const x = t.left + t.width / 2;
    // pull the outer two in a little on wide screens so the group reads as one row
    return [id, { x: phone ? x : innerWidth / 2 + (x - innerWidth / 2) * 0.72, y: rowY }];
  }));
  const placeItem = (el, x, y, s, o = 1) => {
    el.style.transform = `translate(${(x - el.offsetWidth / 2).toFixed(1)}px, ${(y - el.offsetHeight / 2).toFixed(1)}px) scale(${s.toFixed(3)})`;
    el.style.opacity = o;
  };
  // the line above the row
  const rowTop = rowY - Math.max(...Object.values(items).map((el) => el.offsetHeight)) * showScale / 2;
  cap.style.top = (rowTop - (phone ? 44 : 46)) + 'px';
  cap.classList.add('on');
  for (const id of ['mentorbros', 'mla', 'pv']) {
    const el = items[id], p = pos[id];
    el.classList.add('out');
    cur.classList.add('emit');
    setTimeout(() => cur.classList.remove('emit'), 260);
    await tween(700, (k, raw) => {
      // fly out along a small arc
      const x = tip.x + (p.x - tip.x) * k;
      const y = tip.y + (p.y - tip.y) * k - Math.sin(Math.PI * raw) * 40;
      placeItem(el, x, y, 0.15 + (showScale - 0.15) * k, clamp(raw * 3));
    }, back);
    el.classList.add('landed');
    await sleep(id === 'pv' ? 1700 : 620);
  }

  // ---------- 4. settle into the footer of the hero ----------
  await ready; // (normally long done by now)
  L.classList.add('fade');
  const flights = Object.entries(items).map(([id, el]) => {
    const r = el.getBoundingClientRect(), t = slots[id].getBoundingClientRect();
    return { el, x0: r.left + r.width / 2, y0: r.top + r.height / 2, s0: showScale, x1: t.left + t.width / 2, y1: t.top + t.height / 2, s1: t.width / el.offsetWidth };
  });
  // the logo and name fly up into the top bar, where the same logo and name live
  const barMark = document.querySelector('.bar .mark-a').getBoundingClientRect();
  const barName = document.querySelector('.bar .mark span').getBoundingClientRect();
  const n0 = nameAt(), nFont = parseFloat(getComputedStyle(nameEl).fontSize);
  const nScale = parseFloat(getComputedStyle(document.querySelector('.bar .mark span')).fontSize) / nFont;
  const c0 = { x: cx, y: cy, s: cs };
  const m1 = { x: barMark.left + barMark.width / 2, y: barMark.top + barMark.height / 2, s: barMark.width / W };
  cap.classList.remove('on');
  shadow.style.opacity = 0;
  await tween(1000, (k) => {
    flights.forEach((f, i) => {
      const kk = ease(clamp(k * 1.25 - i * 0.12));
      placeItem(f.el, f.x0 + (f.x1 - f.x0) * kk, f.y0 + (f.y1 - f.y0) * kk, f.s0 + (f.s1 - f.s0) * kk);
    });
    const kk = ease(clamp(k * 1.1));
    cx = c0.x + (m1.x - c0.x) * kk;
    cy = c0.y + (m1.y - c0.y) * kk - Math.sin(Math.PI * kk) * 30;
    cs = c0.s + (m1.s - c0.s) * kk;
    placeMark();
    placeName(n0.x + (barName.left - n0.x) * kk, n0.y + (barName.top + barName.height / 2 - nameH * nScale / 2 - n0.y) * kk - Math.sin(Math.PI * kk) * 30, 1 + (nScale - 1) * kk);
  }, (t) => t);
  document.documentElement.classList.add('landed-brand');
  const end = { x: innerWidth * 0.5, y: innerHeight * 0.45 };
  document.querySelector('.hfoot').classList.add('show');
  await sleep(120);
  L.hidden = true;
  document.documentElement.classList.remove('loading');
  return end;
}
