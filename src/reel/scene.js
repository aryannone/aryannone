// The 3D world: one camera that flies between "stations" as you scroll.
// Light theme. No portraits: the pointer mark is the hero; product and
// experience images are shown exactly as they are.
import * as THREE from 'three';
import * as S from './shaders.js';
import { journal as JOURNAL } from '../content.js';
import { PV_MARK } from '../render.js';

export const PAPER = '#f5f5f4';
const INK = '#0e0e0e';
const MAGENTA = new THREE.Color('#e0218a');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// where each chapter lives in the world, in DOM order
const STATIONS = [
  { id: 'hero', at: [0, 0, 0], yaw: 0, dist: 8.2, lift: 1.1 },
  { id: 'work0', at: [-6.5, 1.1, -17], yaw: 0.5, dist: 7.6, lift: 1.25 },
  { id: 'work1', at: [6.5, -0.7, -32], yaw: -0.5, dist: 7.6, lift: 1.25 },
  { id: 'work2', at: [-5.5, 0.8, -47], yaw: 0.45, dist: 7.6, lift: 1.25 },
  { id: 'journal', at: [0, 0, -64], yaw: 0, dist: 13.5, lift: 2.8 },
  // About: no subject, the camera glides low over the surface plot
  { id: 'about', at: [5, -2.2, -84], yaw: -0.6, dist: 7.5, lift: 1.3 },
  { id: 'contact', at: [0, 0, -100], yaw: 0, dist: 8.6, lift: 1.1 },
];

const camFor = (s, k = 1) =>
  new THREE.Vector3(s.at[0] + Math.sin(s.yaw) * s.dist * k, s.at[1] + s.lift, s.at[2] + Math.cos(s.yaw) * s.dist * k);

function loadTex(loader, url) {
  return new Promise((res) => {
    loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, () => res(null));
  });
}

function canvasTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function svgToCanvas(svg, size, bg, ink) {
  return new Promise((res) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, size, size);
    const img = new Image();
    const src = svg.replace(/currentColor/g, ink).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="650" height="800" ');
    img.onload = () => { const h = size * 0.66, w = h * 650 / 800; g.drawImage(img, (size - w) / 2, (size - h) / 2, w, h); res(c); };
    img.onerror = () => res(c);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  });
}

function wrap(g, text, x, y, max, lh, limit = Infinity) {
  const words = String(text).split(' ');
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > max && line) {
      if (y + lh > limit) { g.fillText(line + '…', x, y); return y + lh; }
      g.fillText(line, x, y); line = w; y += lh;
    } else line = test;
  }
  if (line) { g.fillText(line, x, y); y += lh; }
  return y;
}

// a journal card: white paper; photos are drawn whole (never cropped or filtered)
function journalCard(j, img) {
  const W = 600, H = 760;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(14,14,14,.14)'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2);
  let y = 64;
  if (img) {
    const bw = W - 64, bh = 330, ia = img.width / img.height;
    g.fillStyle = j.bg || '#efefed'; g.fillRect(32, 32, bw, bh);
    const dw = Math.min(bw, bh * ia), dh = dw / ia;
    g.drawImage(img, 32 + (bw - dw) / 2, 32 + (bh - dh) / 2, dw, dh);
    y = 32 + bh + 64;
  } else if (j.stat) {
    g.fillStyle = '#e0218a';
    g.font = '800 170px Archivo';
    try { g.fontStretch = 'expanded'; } catch {}
    g.fillText(`${j.stat.n}${j.stat.suffix ?? ''}`, 40, 230);
    try { g.fontStretch = 'normal'; } catch {}
    g.fillStyle = '#6b6b6b'; g.font = '500 30px Inter';
    g.fillText(j.stat.label, 44, 282);
    y = 400;
  } else {
    g.save(); g.translate(40, 40); g.scale(1.6, 1.6);
    g.fillStyle = '#e0218a';
    g.beginPath(); g.moveTo(50, 4); g.lineTo(94, 112); g.lineTo(50, 84); g.lineTo(6, 112); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(50, 42); g.lineTo(60.5, 61); g.lineTo(39.5, 61); g.closePath(); g.fill();
    g.restore();
    y = 330;
  }
  g.fillStyle = INK;
  g.font = '800 50px Archivo';
  try { g.fontStretch = 'expanded'; } catch {}
  y = wrap(g, j.title, 40, y, W - 80, 56);
  try { g.fontStretch = 'normal'; } catch {}
  g.fillStyle = '#c81a79'; g.font = '600 26px Inter';
  y = wrap(g, j.when, 40, y + 14, W - 80, 34);
  g.fillStyle = '#3d3d3d'; g.font = '400 27px Inter';
  wrap(g, j.text, 40, y + 22, W - 80, 38, H - 40);
  return c;
}

function markGeometry() {
  const s = 0.042, X = (x) => (x - 50) * s, Y = (y) => -(y - 66) * s;
  const body = new THREE.Shape();
  body.moveTo(X(50), Y(4)); body.lineTo(X(94), Y(112)); body.lineTo(X(50), Y(84)); body.lineTo(X(6), Y(112)); body.closePath();
  const hole = new THREE.Path();
  hole.moveTo(X(50), Y(38)); hole.lineTo(X(36.2), Y(63)); hole.lineTo(X(63.8), Y(63)); hole.closePath();
  body.holes.push(hole);
  const tri = new THREE.Shape();
  tri.moveTo(X(50), Y(42)); tri.lineTo(X(39.5), Y(61)); tri.lineTo(X(60.5), Y(61)); tri.closePath();
  const opt = { depth: 0.55, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4, curveSegments: 1 };
  const a = new THREE.ExtrudeGeometry(body, opt); a.translate(0, 0, -0.275);
  const b = new THREE.ExtrudeGeometry(tri, { ...opt, depth: 0.4 }); b.translate(0, 0, -0.2);
  return { body: a, tri: b, triCenter: new THREE.Vector3(0, Y(54.7), 0) };
}

export function createScene(canvas, { reduced = false, phone = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(PAPER);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  const loader = new THREE.TextureLoader();
  const clock = { t: 0 };
  const timeScale = reduced ? 0.15 : 1;

  // camera path through every station
  let distK = 1;
  const camCurve = new THREE.CatmullRomCurve3(STATIONS.map((s) => camFor(s)), false, 'centripetal');
  const lookCurve = new THREE.CatmullRomCurve3(STATIONS.map((s) => new THREE.Vector3(...s.at)), false, 'centripetal');

  // ---------- the ground: a surface plot made of dots ----------
  const step = phone ? 0.85 : 0.55;
  const fx = [-28, 28], fz = [26, -116];
  const cols = Math.floor((fx[1] - fx[0]) / step), rows = Math.floor((fz[0] - fz[1]) / step);
  const pos = new Float32Array(cols * rows * 3);
  let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.set([fx[0] + c * step, -2.9, fz[0] - r * step], 3 * n++);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pU = { uTime: { value: 0 }, uPixel: { value: 1 }, uAmp: { value: 1 } };
  const field = new THREE.Points(pGeo, new THREE.ShaderMaterial({ vertexShader: S.field.vertex, fragmentShader: S.field.fragment, uniforms: pU, transparent: true, depthWrite: false }));
  field.frustumCulled = false;
  scene.add(field);

  // ---------- the pointer mark: hero and contact ----------
  const mg = markGeometry();
  const markU = { uColor: { value: MAGENTA }, uTime: { value: 0 }, uWhite: { value: 0 } };
  const triU = { uColor: { value: MAGENTA }, uTime: { value: 0 }, uWhite: { value: 1 } };
  const bodyMat = new THREE.ShaderMaterial({ vertexShader: S.mark.vertex, fragmentShader: S.mark.fragment, uniforms: markU });
  const triMat = new THREE.ShaderMaterial({ vertexShader: S.mark.vertex, fragmentShader: S.mark.fragment, uniforms: triU });
  function makeMark(at, scale) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(mg.body, bodyMat);
    const tri = new THREE.Mesh(mg.tri, triMat);
    g.add(body, tri);
    g.position.set(at[0], at[1] - 0.3 * scale, at[2]); // the shape sits high in its box; centre it
    g.scale.setScalar(scale);
    scene.add(g);
    return { g, body, tri, scale, y: at[1] - 0.3 * scale };
  }
  const heroMark = makeMark(STATIONS[0].at, 0.66);
  const contactMark = makeMark(STATIONS[6].at, 0.6);
  const flashRing = new THREE.Mesh(new THREE.RingGeometry(0.985, 1, 128), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthWrite: false }));
  flashRing.position.set(0, heroMark.y + mg.triCenter.y * heroMark.scale, 0.45);
  scene.add(flashRing);

  // ---------- loading: everything loads while the logo animation plays ----------
  let loaded = 0, total = 0;
  function track(pr) { total++; return Promise.resolve(pr).then((v) => { loaded++; return v; }); }
  const loadImg = (src) => track(new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }));

  // ---------- product and experience screens ----------
  const screens = [];
  async function makeScreen(url, imgW, imgH, st, link) {
    const H = 3.7, W = H * imgW / imgH; // exact image proportions: nothing is cropped
    const tex = await track(loadTex(loader, url));
    const u = { uMap: { value: tex }, uReveal: { value: 0 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({ vertexShader: S.image.vertex, fragmentShader: S.image.fragment, uniforms: u, transparent: true }));
    // hairline frame just outside the image, so it sits on the paper without touching its pixels
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.035, H + 0.035), new THREE.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0, depthWrite: false }));
    frame.position.z = -0.01;
    const g = new THREE.Group();
    g.add(frame, m);
    g.position.set(...st.at);
    g.rotation.y = st.yaw;
    m.userData = { link };
    scene.add(g);
    screens.push({ g, m, u, frame, idx: STATIONS.indexOf(st), shown: false, t0: 0, lift: 0 });
  }

  // ---------- venture tokens orbiting the hero mark ----------
  const tokens = [];
  function makeToken(tex, round) {
    const u = { uMap: { value: tex }, uRound: { value: round }, uOpacity: { value: 0 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.78), new THREE.ShaderMaterial({ vertexShader: S.token.vertex, fragmentShader: S.token.fragment, uniforms: u, transparent: true }));
    scene.add(m);
    tokens.push({ m, u });
  }

  // ---------- journal ring ----------
  const ring = new THREE.Group();
  const J = STATIONS[4];
  ring.position.set(...J.at);
  scene.add(ring);
  const RR = 3.9, JN = JOURNAL.length;

  async function load() {
    const [, , , mbTex, mlaTex, pvCanvas] = await Promise.all([
      makeScreen('/img/pv-home.jpg', 1200, 990, STATIONS[1], 'https://portfolio-verse-tau.vercel.app'),
      makeScreen('/img/mla-card.jpg', 1000, 798, STATIONS[2], 'https://mylibraryapp.in'),
      makeScreen('/img/ipl-home.jpg', 900, 949, STATIONS[3], 'https://ipl-auction-showdown.vercel.app'),
      track(loadTex(loader, '/img/mentorbros-logo.jpg')),
      track(loadTex(loader, '/img/mla-logo.jpg')),
      track(svgToCanvas(PV_MARK, 256, '#ffffff', INK)),
    ]);
    // same order as the hero list: mla, pv, mentorbros
    makeToken(mlaTex, 0);
    makeToken(canvasTex(pvCanvas), 0);
    makeToken(mbTex, 1);
    try { await track(document.fonts.ready); } catch {}
    const jImgs = await Promise.all(JOURNAL.map((j) => (j.photo ? loadImg(j.photo) : null)));
    const CW = 2.3, CH = CW * 760 / 600;
    JOURNAL.forEach((j, i) => {
      const u = { uMap: { value: canvasTex(journalCard(j, jImgs[i])) }, uReveal: { value: 1 } };
      const m = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.ShaderMaterial({ vertexShader: S.image.vertex, fragmentShader: S.image.fragment, uniforms: u }));
      const a = (i / JN) * Math.PI * 2;
      m.position.set(Math.sin(a) * RR, 0, Math.cos(a) * RR);
      m.rotation.y = a;
      ring.add(m);
    });
    // upload every texture and compile every shader now, so nothing stutters later
    scene.traverse((o) => { const t = o.material?.uniforms?.uMap?.value; if (t) renderer.initTexture(t); });
    renderer.compile(scene, camera);
  }
  let assetsReady = false;
  const ready = load().catch((e) => console.warn('Some assets failed to load', e)).then(() => { assetsReady = true; });

  // ---------- state ----------
  const state = { f: 0, vel: 0, journal: 0, mouse: new THREE.Vector2(), intro: false, w: 1, h: 1 };
  const camPos = camFor(STATIONS[0]);
  const camLook = new THREE.Vector3(...STATIONS[0].at);
  const tmpP = new THREE.Vector3(), tmpL = new THREE.Vector3();
  let offset = { x: 0, y: 0 }, offScale = 1;

  function resize() {
    const w = innerWidth, h = innerHeight;
    state.w = w; state.h = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the 3D subject beside the text on wide screens, above it on phones
    const wide = w / h > 1.05 && w >= 900;
    offset = wide ? { x: -0.24, y: 0 } : { x: 0, y: w < 700 ? 0.17 : 0.08 };
    camera.fov = wide ? 42 : w < 700 ? 58 : 50;
    // tall screens: step the camera back so each subject fits above the text
    distK = w / h < 0.8 ? 1.32 : 1;
    camCurve.points = STATIONS.map((st) => camFor(st, distK));
    applyOffset(offScale);
    pU.uPixel.value = renderer.getPixelRatio();
  }
  function applyOffset(scale = 1) {
    offScale = scale;
    camera.setViewOffset(state.w, state.h, offset.x * state.w * scale, offset.y * state.h * scale, state.w, state.h);
    camera.updateProjectionMatrix();
  }

  // pointer: hovering a screen lifts it a little; clicking opens the project
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = null;
  function pointer(x, y) {
    state.mouse.set((x / state.w) * 2 - 1, -(y / state.h) * 2 + 1);
    if (state.intro) return null;
    ndc.set(state.mouse.x, state.mouse.y);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(screens.map((s) => s.m), false)[0];
    hovered = hit ? hit.object : null;
    return hovered?.userData.link || null;
  }

  // ---------- intro: the mark drops, its triangle lands, then it slides into the hero ----------
  let introT = -1, introDone = null;
  const introStart = new THREE.Vector3(0, 0.15, 6.2);
  function playIntro() {
    if (reduced) return Promise.resolve();
    state.intro = true;
    introT = 0;
    applyOffset(0);
    return new Promise((res) => { introDone = res; });
  }
  function skipIntro() { if (state.intro) introT = Math.max(introT, assetsReady ? 99 : 1.6); }

  function stepIntro(dt) {
    introT += dt;
    if (!assetsReady && introT > 1.6) introT = 1.6; // hold here until everything has loaded
    const t = introT;
    const M = heroMark;
    // drop with a little overshoot and squash
    const d1 = clamp(t / 0.85, 0, 1);
    const c1 = 1.6, c3 = c1 + 1;
    const back = 1 + c3 * Math.pow(d1 - 1, 3) + c1 * Math.pow(d1 - 1, 2);
    M.body.position.y = (1 - back) * 7;
    M.body.scale.set(1 + Math.max(0, back - 1) * 0.6, 1 - Math.max(0, back - 1) * 0.6, 1);
    const d2 = clamp((t - 0.85) / 0.4, 0, 1);
    M.tri.position.y = (1 - easeOut(d2)) * 3.2;
    M.tri.visible = t > 0.85;
    const fr = clamp((t - 1.25) / 0.6, 0, 1);
    flashRing.material.opacity = fr > 0 && fr < 1 ? (1 - fr) * 0.5 : 0;
    flashRing.scale.setScalar(0.2 + easeOut(fr) * 1.8);
    // camera: close and centred, then glides out to the hero framing
    const k = easeInOut(clamp((t - 1.6) / 1.4, 0, 1));
    camera.position.lerpVectors(introStart, camFor(STATIONS[0], distK), k);
    camera.lookAt(0, flashRing.position.y * (1 - k), 0);
    applyOffset(k);
    if (k > 0.55 && introDone) { introDone(); introDone = null; } // page text comes in as the mark settles
    if (t >= 3) {
      state.intro = false;
      introT = -1;
      flashRing.visible = false;
      M.tri.position.y = 0; M.tri.visible = true; M.body.position.y = 0; M.body.scale.set(1, 1, 1);
      camPos.copy(camera.position);
      applyOffset(1);
      introDone?.(); introDone = null;
    }
  }

  // ---------- frame ----------
  const v3 = new THREE.Vector3();
  let last = performance.now();
  let heroShownAt = -1;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    clock.t += dt * timeScale;
    const T = clock.t;
    pU.uTime.value = T; markU.uTime.value = T; triU.uTime.value = T;
    const nf = clamp(state.f / (STATIONS.length - 1), 0, 1);
    pU.uAmp.value = lerp(pU.uAmp.value, 1.25 + Math.min(1, Math.abs(state.vel)) * 1.1, 0.06);

    if (state.intro) stepIntro(dt);
    else {
      if (heroShownAt < 0) heroShownAt = T;
      camCurve.getPoint(nf, tmpP);
      lookCurve.getPoint(nf, tmpL);
      tmpP.x += state.mouse.x * 0.35; tmpP.y += state.mouse.y * 0.22;
      const k = reduced ? 1 : 1 - Math.pow(0.0015, dt);
      camPos.lerp(tmpP, k); camLook.lerp(tmpL, k);
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    }

    // marks: a slow turn, leaning toward the pointer
    if (!state.intro) {
      heroMark.g.rotation.y = lerp(heroMark.g.rotation.y, Math.sin(T * 0.5) * 0.3 + state.mouse.x * 0.25, 0.05);
      heroMark.g.position.y = heroMark.y + Math.sin(T * 0.8) * 0.06;
    }
    contactMark.g.rotation.y = Math.sin(T * 0.5 + 1) * 0.35 + state.mouse.x * 0.2;
    contactMark.g.position.y = contactMark.y + Math.sin(T * 0.8 + 2) * 0.06;
    // objects only appear around their own chapter, so nothing far away sits behind the text
    const cm = reduced ? (state.f > 5.3 ? 1 : 0) : easeOut(clamp((state.f - 5.25) / 0.6, 0, 1));
    contactMark.g.scale.setScalar(Math.max(0.0001, contactMark.scale * cm));
    contactMark.g.visible = cm > 0.001;
    heroMark.g.visible = state.f < 1.6;
    ring.visible = Math.abs(state.f - 4) < 1.4;

    // screens: reveal when near; hover lifts the whole screen toward you
    for (const s of screens) {
      const near = Math.abs(state.f - s.idx) < 0.75;
      if (near && !s.shown && !state.intro) { s.shown = true; s.t0 = T; }
      s.u.uReveal.value = s.shown ? (reduced ? 1 : easeInOut(clamp((T - s.t0) / (1.1 * timeScale), 0, 1))) : 0;
      s.frame.material.opacity = 0.14 * s.u.uReveal.value;
      s.lift = lerp(s.lift, hovered === s.m ? 1 : 0, 0.1);
      s.g.position.y = STATIONS[s.idx].at[1] + Math.sin(T * 0.6 + s.idx) * 0.08;
      s.m.position.z = s.lift * 0.25;
      s.g.visible = Math.abs(state.f - s.idx) < 1.4;
    }

    // tokens orbit the hero mark on a tilted ellipse, passing behind and in front
    const tShow = heroShownAt >= 0 ? clamp((T - heroShownAt - 0.3) / 0.8, 0, 1) : 0;
    tokens.forEach((tk, i) => {
      const a = T * 0.32 + (i / tokens.length) * Math.PI * 2;
      v3.set(Math.cos(a) * 2.45, Math.sin(a) * 0.45 - 0.15 + Math.sin(a * 2) * 0.1, Math.sin(a) * 1.4);
      tk.m.position.set(...STATIONS[0].at).add(v3);
      tk.m.quaternion.copy(camera.quaternion);
      tk.u.uOpacity.value = (reduced ? 1 : tShow) * (state.f < 1.6 ? 1 : 0);
      tk.m.scale.setScalar(0.85 + 0.2 * (Math.sin(a) * 0.5 + 0.5));
    });

    // journal ring turns so the active entry faces the camera
    const targetRot = -(state.journal / JN) * Math.PI * 2;
    ring.rotation.y = reduced ? targetRot : lerp(ring.rotation.y, targetRot, 1 - Math.pow(0.004, dt));
    ring.position.y = J.at[1] + Math.sin(T * 0.4) * 0.1;

    renderer.render(scene, camera);
  }

  // screen positions around a mark, for the DOM tags
  const anchors = {
    hero: [[-2.3, 1.2], [2.2, 0.8], [-2.4, -0.9], [2.3, -1.4]],
    contact: [[-2.1, 1.0], [2.1, 0.1], [-2.0, -1.2]],
  };
  function project(name) {
    const at = STATIONS[name === 'hero' ? 0 : 6].at;
    const camDist = camera.position.distanceTo(v3.set(...at));
    const shown = name === 'hero' ? heroShownAt >= 0 && clock.t - heroShownAt > 0.4 : true;
    return anchors[name].map(([x, y]) => {
      v3.set(at[0] + x, at[1] + y + Math.sin(clock.t * 0.8 + x) * 0.06, at[2] + 0.4).project(camera);
      return { x: (v3.x * 0.5 + 0.5) * state.w, y: (-v3.y * 0.5 + 0.5) * state.h, on: shown && !state.intro && v3.z < 1 && camDist < 12.5 };
    });
  }

  resize();
  return { renderer, camera, state, frame, resize, pointer, playIntro, skipIntro, project, stations: STATIONS, ready, progress: () => (total ? loaded / total : 0) };
}
