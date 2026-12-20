// The 3D world: one camera that flies between "stations" as you scroll.
import * as THREE from 'three';
import * as S from './shaders.js';
import { journal as JOURNAL } from '../content.js';
import { PV_MARK } from '../render.js';

const MAGENTA = new THREE.Color('#e0218a');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// where each chapter lives in the world, in DOM order
const STATIONS = [
  { id: 'hero', at: [0, 0, 0], yaw: 0, dist: 7.4, lift: 0.25 },
  { id: 'work0', at: [-6.5, 1.1, -17], yaw: 0.5, dist: 7.6, lift: 0.35 },
  { id: 'work1', at: [6.5, -0.7, -32], yaw: -0.5, dist: 7.6, lift: 0.35 },
  { id: 'work2', at: [-5.5, 0.8, -47], yaw: 0.45, dist: 7.6, lift: 0.35 },
  { id: 'journal', at: [0, 0, -64], yaw: 0, dist: 13.5, lift: 2.0 },
  { id: 'about', at: [6.5, 0.4, -80], yaw: -0.45, dist: 7.2, lift: 0.3 },
  { id: 'contact', at: [0, 0, -96], yaw: 0, dist: 7.6, lift: 0.25 },
];
const MARK_AT = new THREE.Vector3(0, 0.1, 14);

const camFor = (s, k = 1) =>
  new THREE.Vector3(s.at[0] + Math.sin(s.yaw) * s.dist * k, s.at[1] + s.lift, s.at[2] + Math.cos(s.yaw) * s.dist * k);

function loadTex(loader, url) {
  return new Promise((res) => {
    loader.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => res(null));
  });
}

function canvasTex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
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

// typographic card for a journal entry
function journalCard(j, img) {
  const W = 600, H = 760;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, W, H);
  grd.addColorStop(0, '#2a1424'); grd.addColorStop(1, '#170c15');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  let y = 64;
  if (img) {
    const ih = 330, ia = img.width / img.height, ba = (W - 64) / ih;
    let sw = img.width, sh = img.height, sx = 0, sy = 0;
    if (j.fit === 'contain') {
      g.fillStyle = j.bg || '#0b0b0b'; g.fillRect(32, 32, W - 64, ih);
      const dw = Math.min(W - 64, ih * ia), dh = dw / ia;
      g.drawImage(img, 32 + (W - 64 - dw) / 2, 32 + (ih - dh) / 2, dw, dh);
    } else {
      if (ia > ba) { sw = img.height * ba; sx = (img.width - sw) / 2; } else { sh = img.width / ba; sy = (img.height - sh) / 2; }
      g.drawImage(img, sx, sy, sw, sh, 32, 32, W - 64, ih);
    }
    y = 32 + ih + 64;
  } else if (j.stat) {
    g.fillStyle = '#e0218a';
    g.font = '800 170px Archivo';
    try { g.fontStretch = 'expanded'; } catch {}
    g.fillText(`${j.stat.n}${j.stat.suffix ?? ''}`, 40, 230);
    g.fillStyle = '#c9b8c4'; g.font = '500 30px Inter';
    g.fillText(j.stat.label, 44, 282);
    y = 400;
  } else {
    // the pointer mark as a quiet emblem
    g.save(); g.translate(40, 40); g.scale(1.6, 1.6);
    g.fillStyle = '#e0218a';
    g.beginPath(); g.moveTo(50, 4); g.lineTo(94, 112); g.lineTo(50, 84); g.lineTo(6, 112); g.closePath(); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(50, 42); g.lineTo(60.5, 61); g.lineTo(39.5, 61); g.closePath(); g.fill();
    g.restore();
    y = 330;
  }
  g.fillStyle = '#f1e9e4';
  g.font = '800 50px Archivo';
  try { g.fontStretch = 'expanded'; } catch {}
  y = wrap(g, j.title, 40, y, W - 80, 56);
  try { g.fontStretch = 'normal'; } catch {}
  g.fillStyle = '#e0218a'; g.font = '600 26px Inter';
  y = wrap(g, j.when, 40, y + 14, W - 80, 34);
  g.fillStyle = '#c9b8c4'; g.font = '400 27px Inter';
  wrap(g, j.text, 40, y + 22, W - 80, 38, H - 40);
  return c;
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

function markGeometry() {
  const s = 0.042, X = (x) => (x - 50) * s, Y = (y) => -(y - 66) * s;
  const body = new THREE.Shape();
  body.moveTo(X(50), Y(4)); body.lineTo(X(94), Y(112)); body.lineTo(X(50), Y(84)); body.lineTo(X(6), Y(112)); body.closePath();
  const hole = new THREE.Path();
  hole.moveTo(X(50), Y(38)); hole.lineTo(X(39.5 - 3.3), Y(63)); hole.lineTo(X(60.5 + 3.3), Y(63)); hole.closePath();
  body.holes.push(hole);
  const tri = new THREE.Shape();
  tri.moveTo(X(50), Y(42)); tri.lineTo(X(39.5), Y(61)); tri.lineTo(X(60.5), Y(61)); tri.closePath();
  const opt = { depth: 0.55, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 4, curveSegments: 1 };
  const a = new THREE.ExtrudeGeometry(body, opt); a.translate(0, 0, -0.275);
  const b = new THREE.ExtrudeGeometry(tri, { ...opt, depth: 0.4 }); b.translate(0, 0, -0.2);
  return { body: a, tri: b, triCenter: new THREE.Vector3(0, Y(54.7), 0) };
}

export async function createScene(canvas, { reduced = false, phone = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !phone, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor('#150d14');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  const loader = new THREE.TextureLoader();
  const clock = { t: 0 };
  const timeScale = reduced ? 0.15 : 1;

  // backdrop
  const bgU = { uTime: { value: 0 }, uProgress: { value: 0 }, uAspect: { value: 1 }, uMouse: { value: new THREE.Vector2() } };
  const bgMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: S.bg.vertex, fragmentShader: S.bg.fragment, uniforms: bgU, depthWrite: false, depthTest: false }),
  );
  bgMesh.frustumCulled = false; bgMesh.renderOrder = -10;
  scene.add(bgMesh);

  // camera path through every station
  const camPts = STATIONS.map(camFor);
  const lookPts = STATIONS.map((s) => new THREE.Vector3(...s.at));
  const camCurve = new THREE.CatmullRomCurve3(camPts, false, 'centripetal');
  const lookCurve = new THREE.CatmullRomCurve3(lookPts, false, 'centripetal');

  // particles along the path
  const N = phone ? 1400 : 3200;
  const pos = new Float32Array(N * 3), seed = new Float32Array(N);
  const v = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 1.08 - 0.04;
    camCurve.getPoint(clamp(u, 0, 1), v);
    if (u < 0) v.z += -u * 300; // a little beyond the hero, toward the intro mark
    const r = 2.5 + Math.random() * 13, a = Math.random() * Math.PI * 2;
    pos.set([v.x + Math.cos(a) * r, v.y + Math.sin(a) * r * 0.7, v.z + (Math.random() - 0.5) * 8], i * 3);
    seed[i] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const pU = { uTime: { value: 0 }, uPixel: { value: 1 }, uVel: { value: 0 } };
  const pts = new THREE.Points(pGeo, new THREE.ShaderMaterial({
    vertexShader: S.points.vertex, fragmentShader: S.points.fragment, uniforms: pU,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  pts.frustumCulled = false;
  scene.add(pts);

  // ---------- intro: the pointer mark ----------
  const mg = markGeometry();
  const markU = { uColor: { value: MAGENTA }, uTime: { value: 0 }, uWhite: { value: 0 } };
  const triU = { uColor: { value: MAGENTA }, uTime: { value: 0 }, uWhite: { value: 1 } };
  const markGroup = new THREE.Group();
  const markBody = new THREE.Mesh(mg.body, new THREE.ShaderMaterial({ vertexShader: S.mark.vertex, fragmentShader: S.mark.fragment, uniforms: markU }));
  const markTri = new THREE.Mesh(mg.tri, new THREE.ShaderMaterial({ vertexShader: S.mark.vertex, fragmentShader: S.mark.fragment, uniforms: triU }));
  markGroup.add(markBody, markTri);
  markGroup.position.copy(MARK_AT);
  const flashRing = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 96), new THREE.MeshBasicMaterial({ color: '#f1e9e4', transparent: true, opacity: 0, depthWrite: false }));
  flashRing.position.copy(MARK_AT).add(mg.triCenter); flashRing.position.z += 0.4;
  markGroup.visible = false;
  scene.add(markGroup, flashRing);

  // ---------- portraits (hero and contact) ----------
  const portraits = [];
  async function makePortrait(url, imgW, imgH, at) {
    const g = new THREE.Group();
    g.position.set(...at);
    const R = 1.6;
    const dU = { uTime: { value: 0 }, uGrow: { value: 0 } };
    const dsc = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), new THREE.ShaderMaterial({ vertexShader: S.disc.vertex, fragmentShader: S.disc.fragment, uniforms: dU, transparent: true, depthWrite: false }));
    const ring = new THREE.Mesh(new THREE.RingGeometry(R + 0.09, R + 0.105, 128, 1, Math.PI / 2, 0), new THREE.MeshBasicMaterial({ color: '#f1e9e4', transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    ring.position.z = -0.25;
    const H = 3.62, W = H * imgW / imgH, cy = -R + H / 2 + 0.02;
    const tex = await loadTex(loader, url);
    const pU2 = { uMap: { value: tex }, uC: { value: new THREE.Vector2(0, -cy) }, uR: { value: R }, uReveal: { value: 0 }, uH: { value: H } };
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({ vertexShader: S.portrait.vertex, fragmentShader: S.portrait.fragment, uniforms: pU2, transparent: true }));
    ph.position.set(0, cy, 0.12);
    g.add(dsc, ring, ph);
    scene.add(g);
    const p = { g, dU, ring, pU: pU2, R, shown: false, t0: 0, ready: !!tex };
    portraits.push(p);
    return p;
  }

  // ---------- image screens ----------
  const screens = [];
  async function makeScreen(url, imgW, imgH, st, link) {
    const H = 3.7, W = Math.min(5, H * imgW / imgH);
    const tex = await loadTex(loader, url);
    const u = {
      uMap: { value: tex }, uSize: { value: new THREE.Vector2(W, H) }, uImage: { value: new THREE.Vector2(imgW, imgH) },
      uRadius: { value: 0.14 }, uReveal: { value: 0 }, uVel: { value: 0 }, uOpacity: { value: 1 },
      uTime: { value: 0 }, uHover: { value: 0 }, uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H, 32, 32), new THREE.ShaderMaterial({ vertexShader: S.image.vertex, fragmentShader: S.image.fragment, uniforms: u, transparent: true }));
    m.position.set(...st.at);
    m.rotation.y = st.yaw;
    m.userData = { link, u, hoverT: 0 };
    // a thin magenta frame floating behind, for depth
    const back = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.02, H * 1.02), new THREE.MeshBasicMaterial({ color: '#951545', transparent: true, opacity: 0, depthWrite: false }));
    back.position.set(-0.35, -0.3, -0.6);
    m.add(back);
    scene.add(m);
    const s = { m, u, back, idx: STATIONS.indexOf(st), shown: false, t0: 0, ready: !!tex };
    screens.push(s);
    return s;
  }

  // ---------- venture tokens orbiting the hero ----------
  const tokens = [];
  async function makeToken(tex, round) {
    const u = { uMap: { value: tex }, uRound: { value: round }, uOpacity: { value: 0 } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.ShaderMaterial({ vertexShader: S.token.vertex, fragmentShader: S.token.fragment, uniforms: u, transparent: true }));
    scene.add(m);
    tokens.push({ m, u });
  }

  // ---------- journal ring ----------
  const ring = new THREE.Group();
  const J = STATIONS[4];
  ring.position.set(...J.at);
  scene.add(ring);
  const RR = 3.9, JN = JOURNAL.length;
  const ringCards = [];

  // build everything (textures load in parallel)
  const [hero, , , , , , mbTex, mlaTex, pvCanvas] = await Promise.all([
    makePortrait('/img/aryan-hero.webp', 895, 1100, STATIONS[0].at),
    makePortrait('/img/aryan-contact.webp', 750, 1100, STATIONS[6].at),
    makeScreen('/img/pv-home.jpg', 1200, 990, STATIONS[1], 'https://portfolio-verse-tau.vercel.app'),
    makeScreen('/img/mla-card.jpg', 1000, 798, STATIONS[2], 'https://mylibraryapp.in'),
    makeScreen('/img/ipl-home.jpg', 900, 949, STATIONS[3], 'https://ipl-auction-showdown.vercel.app'),
    makeScreen('/img/aryan-about.jpg', 920, 1060, STATIONS[5], null),
    loadTex(loader, '/img/mentorbros-logo.jpg'),
    loadTex(loader, '/img/mla-logo.jpg'),
    svgToCanvas(PV_MARK, 256, '#f1e9e4', '#12141a'),
  ]);
  // footer order on the old site: mla, pv, mentorbros
  await makeToken(mlaTex, 0);
  await makeToken(canvasTex(pvCanvas), 0);
  await makeToken(mbTex, 1);
  screens.find((s) => s.idx === 5).u.uRadius.value = 0.22;

  try { await document.fonts.ready; } catch {}
  const jImgs = await Promise.all(JOURNAL.map((j) => (j.photo ? new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = j.photo; }) : null)));
  JOURNAL.forEach((j, i) => {
    const tex = canvasTex(journalCard(j, jImgs[i]));
    const u = {
      uMap: { value: tex }, uSize: { value: new THREE.Vector2(2.3, 2.3 * 760 / 600) }, uImage: { value: new THREE.Vector2(600, 760) },
      uRadius: { value: 0.1 }, uReveal: { value: 1 }, uVel: { value: 0 }, uOpacity: { value: 1 },
      uTime: { value: 0 }, uHover: { value: 0 }, uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3 * 760 / 600, 16, 16), new THREE.ShaderMaterial({ vertexShader: S.image.vertex, fragmentShader: S.image.fragment, uniforms: u, transparent: true }));
    const a = (i / JN) * Math.PI * 2;
    m.position.set(Math.sin(a) * RR, 0, Math.cos(a) * RR);
    m.rotation.y = a;
    ring.add(m);
    ringCards.push({ m, u });
  });

  // ---------- state ----------
  const state = {
    f: 0, // station float driven by scroll
    vel: 0,
    journal: 0, // active card float
    mouse: new THREE.Vector2(),
    intro: false,
    w: 1, h: 1,
  };
  const camPos = camFor(STATIONS[0]);
  const camLook = new THREE.Vector3(...STATIONS[0].at);
  const tmpP = new THREE.Vector3(), tmpL = new THREE.Vector3();
  let offset = { x: 0, y: 0 };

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
    const k = w / h < 0.8 ? 1.32 : 1;
    camCurve.points = STATIONS.map((st) => camFor(st, k));
    camCurve.updateArcLengths?.();
    applyOffset();
    bgU.uAspect.value = w / h;
    pU.uPixel.value = renderer.getPixelRatio() * (phone ? 1.4 : 1);
  }
  function applyOffset(scale = 1) {
    const w = state.w, h = state.h;
    camera.setViewOffset(w, h, offset.x * w * scale, offset.y * h * scale, w, h);
    camera.updateProjectionMatrix();
  }

  // pointer → hover ripple on screens, click opens the project
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hovered = null;
  function pick(x, y) {
    ndc.set((x / state.w) * 2 - 1, -(y / state.h) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(screens.map((s) => s.m), false)[0];
    if (hit) hit.object.userData.u.uPointer.value.copy(hit.uv);
    return hit ? hit.object : null;
  }
  function pointer(x, y) {
    state.mouse.set((x / state.w) * 2 - 1, -(y / state.h) * 2 + 1);
    if (state.intro) return null;
    hovered = pick(x, y);
    return hovered && hovered.userData.link ? hovered.userData.link : null;
  }

  // ---------- intro timeline ----------
  let introT = -1, introDone = null;
  function playIntro() {
    if (reduced) return Promise.resolve();
    state.intro = true;
    markGroup.visible = true;
    introT = 0;
    applyOffset(0);
    return new Promise((res) => { introDone = res; });
  }
  function skipIntro() { if (state.intro) introT = 99; }

  function stepIntro(dt) {
    introT += dt;
    const t = introT;
    // mark drops with a small bounce, then the triangle drops in
    const d1 = clamp(t / 0.85, 0, 1);
    const c1 = 1.6, c3 = c1 + 1; // ease-out-back: overshoots a little below, then settles
    const back = 1 + c3 * Math.pow(d1 - 1, 3) + c1 * Math.pow(d1 - 1, 2);
    markBody.position.y = (1 - back) * 7;
    markBody.scale.set(1 + Math.max(0, back - 1) * 0.6, 1 - Math.max(0, back - 1) * 0.6, 1);
    const d2 = clamp((t - 0.85) / 0.4, 0, 1);
    markTri.position.y = (1 - easeOut(d2)) * 3.2;
    markTri.visible = t > 0.85;
    const fr = clamp((t - 1.25) / 0.6, 0, 1);
    flashRing.material.opacity = fr > 0 && fr < 1 ? (1 - fr) * 0.9 : 0;
    flashRing.scale.setScalar(0.3 + easeOut(fr) * 2.4);
    markGroup.rotation.y = Math.sin(t * 0.9) * 0.28 * (1 - clamp((t - 1.6) / 0.6, 0, 1));
    // camera: hold, then dive into the white triangle
    const start = new THREE.Vector3(0, 0.4, MARK_AT.z + 11);
    const end = MARK_AT.clone().add(mg.triCenter); end.z += 0.32;
    const k = easeInOut(clamp((t - 1.75) / 1.05, 0, 1));
    camera.position.lerpVectors(start, end, k * k);
    camera.lookAt(MARK_AT.x, MARK_AT.y + mg.triCenter.y * k, MARK_AT.z);
    if (t >= 2.8) {
      markGroup.visible = false;
      flashRing.visible = false;
      state.intro = false;
      introT = -1;
      camera.position.copy(camPos);
      applyOffset();
      introDone?.();
    }
  }

  // ---------- frame ----------
  const tokenTmp = new THREE.Vector3();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    clock.t += dt * timeScale;
    const T = clock.t;
    bgU.uTime.value = T; pU.uTime.value = T; markU.uTime.value = T;
    bgU.uMouse.value.lerp(state.mouse, 0.05);
    const nf = clamp(state.f / (STATIONS.length - 1), 0, 1);
    bgU.uProgress.value = nf;
    pU.uVel.value = lerp(pU.uVel.value, clamp(state.vel, -1, 1), 0.1);

    if (state.intro) stepIntro(dt);
    else {
      camCurve.getPoint(nf, tmpP);
      lookCurve.getPoint(nf, tmpL);
      tmpP.x += state.mouse.x * 0.35; tmpP.y += state.mouse.y * 0.22;
      const k = reduced ? 1 : 1 - Math.pow(0.0015, dt);
      camPos.lerp(tmpP, k); camLook.lerp(tmpL, k);
      camera.position.copy(camPos);
      camera.lookAt(camLook);
    }

    // screens: reveal when near, wobble with scroll speed, hover ripple
    for (const s of screens) {
      const near = Math.abs(state.f - s.idx) < 0.75;
      if (near && !s.shown && !state.intro) { s.shown = true; s.t0 = T; }
      s.u.uReveal.value = s.shown ? (reduced ? 1 : easeInOut(clamp((T - s.t0) / (1.1 * timeScale), 0, 1))) : 0;
      s.u.uVel.value = lerp(s.u.uVel.value, clamp(state.vel, -1, 1), 0.08);
      s.u.uTime.value = T;
      const h = hovered === s.m ? 1 : 0;
      s.u.uHover.value = lerp(s.u.uHover.value, h, 0.08);
      s.back.material.opacity = 0.55 * s.u.uReveal.value;
      s.m.position.y = STATIONS[s.idx].at[1] + Math.sin(T * 0.6 + s.idx) * 0.08;
    }

    // portraits: disc grows, ring draws, photo rises
    portraits.forEach((p, i) => {
      const idx = i === 0 ? 0 : 6;
      const near = Math.abs(state.f - idx) < 0.75;
      if (near && !p.shown && !state.intro) { p.shown = true; p.t0 = T; }
      const e = p.shown ? T - p.t0 : 0;
      const rs = reduced ? 99 : 1;
      p.dU.uTime.value = T;
      p.dU.uGrow.value = p.shown ? easeOut(clamp(e * rs / 0.7, 0, 1)) : 0;
      const th = p.shown ? easeInOut(clamp((e * rs - 0.1) / 0.9, 0, 1)) * Math.PI * 2 : 0;
      if (Math.abs(th - (p.ring.userData.th || 0)) > 0.001) {
        p.ring.geometry.dispose();
        p.ring.geometry = new THREE.RingGeometry(p.R + 0.09, p.R + 0.105, 128, 1, Math.PI / 2, Math.max(0.0001, th));
        p.ring.userData.th = th;
      }
      p.pU.uReveal.value = p.shown ? easeInOut(clamp((e * rs - 0.5) / 1.0, 0, 1)) : 0;
      p.g.rotation.y = state.mouse.x * 0.08;
      p.g.position.y = STATIONS[idx].at[1] + Math.sin(T * 0.5 + i) * 0.05;
    });

    // tokens orbit the hero portrait on a tilted ellipse, passing behind and in front
    const tShow = portraits[0].shown ? clamp((T - portraits[0].t0 - 1.2) / 0.8, 0, 1) : 0;
    tokens.forEach((tk, i) => {
      const a = T * 0.32 + (i / tokens.length) * Math.PI * 2;
      tokenTmp.set(Math.cos(a) * 2.75, Math.sin(a) * 0.55 - 0.15 + Math.sin(a * 2) * 0.12, Math.sin(a) * 1.4);
      tk.m.position.set(STATIONS[0].at[0], STATIONS[0].at[1], STATIONS[0].at[2]).add(tokenTmp);
      tk.m.quaternion.copy(camera.quaternion);
      tk.u.uOpacity.value = tShow;
      tk.m.scale.setScalar(0.85 + 0.2 * (Math.sin(a) * 0.5 + 0.5));
    });

    // journal ring turns so the active entry faces the camera
    const targetRot = -(state.journal / JN) * Math.PI * 2;
    ring.rotation.y = reduced ? targetRot : lerp(ring.rotation.y, targetRot, 1 - Math.pow(0.004, dt));
    ring.position.y = J.at[1] + Math.sin(T * 0.4) * 0.1;
    ringCards.forEach((c) => { c.u.uVel.value = lerp(c.u.uVel.value, clamp(state.vel, -1, 1), 0.08); c.u.uTime.value = T; });

    renderer.render(scene, camera);
  }

  // screen position of points around a portrait, for the DOM tags
  const anchors = {
    hero: [[-2.25, 1.15], [2.2, 0.75], [-2.3, -0.9], [2.25, -1.25]],
    contact: [[-2.1, 1.0], [2.15, 0.2], [-2.0, -1.2]],
  };
  const pv = new THREE.Vector3();
  function project(name) {
    const at = STATIONS[name === 'hero' ? 0 : 6].at;
    const p = portraits[name === 'hero' ? 0 : 1];
    const camDist = camera.position.distanceTo(new THREE.Vector3(...at));
    return anchors[name].map(([x, y]) => {
      pv.set(at[0] + x, at[1] + y + Math.sin(clock.t * 0.8 + x) * 0.06, at[2] + 0.4).project(camera);
      return { x: (pv.x * 0.5 + 0.5) * state.w, y: (-pv.y * 0.5 + 0.5) * state.h, on: p.shown && !state.intro && pv.z < 1 && camDist < 11 };
    });
  }

  resize();
  return { renderer, camera, state, frame, resize, pointer, playIntro, skipIntro, project, stations: STATIONS, hero };
}
