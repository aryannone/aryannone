// GLSL for the showreel. Ink #0e0e0e, bone #ece8e3, one magenta #e0218a.

// the ground: a dot-matrix surface plot. Height comes from a few slow waves;
// peaks shade from bone to magenta like a heatmap scale.
export const field = {
  vertex: /* glsl */ `
    uniform float uTime, uPixel, uAmp;
    varying float vH; varying float vA;
    float h(vec2 p, float t){
      return .55 * sin(p.x * .23 + t * .35) * cos(p.y * .17 - t * .25)
           + .30 * sin((p.x + p.y) * .11 + t * .18)
           + .18 * sin(p.x * .57 - p.y * .41 + t * .5);
    }
    void main(){
      vec3 p = position;
      float hv = h(p.xz, uTime);
      p.y += hv * uAmp;
      vH = clamp(hv * .48 + .5, 0., 1.);
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      float d = -mv.z;
      gl_PointSize = clamp(uPixel * 36. / d, 1.2, 4. * uPixel);
      vA = smoothstep(60., 14., d) * smoothstep(1.5, 4., d);
      gl_Position = projectionMatrix * mv;
    }`,
  fragment: /* glsl */ `
    precision highp float;
    varying float vH; varying float vA;
    void main(){
      float d = length(gl_PointCoord - .5);
      if (d > .5) discard;
      float hot = smoothstep(.7, .95, vH);
      vec3 col = mix(vec3(.93, .91, .89), vec3(.88, .13, .54), hot);
      gl_FragColor = vec4(col, vA * (.32 + .55 * vH * vH + .4 * hot));
    }`,
};

// the pointer mark: lit magenta with a pale rim and a slow sheen
export const mark = {
  vertex: /* glsl */ `
    varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main(){
      vec4 wp = modelMatrix * vec4(position, 1.);
      vN = normalize(mat3(modelMatrix) * normal);
      vV = normalize(cameraPosition - wp.xyz);
      vP = position;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`,
  fragment: /* glsl */ `
    precision highp float;
    uniform vec3 uColor; uniform float uTime, uWhite;
    varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main(){
      vec3 n = normalize(vN);
      vec3 L = normalize(vec3(-.4, .8, .9));
      float dif = max(dot(n, L), 0.);
      vec3 H = normalize(L + vV);
      float spec = pow(max(dot(n, H), 0.), 48.);
      float fr = pow(1. - max(dot(n, vV), 0.), 2.5);
      float sheen = smoothstep(.0, .25, sin(vP.x * 1.4 + vP.y * .9 - uTime * 1.2) - .75);
      vec3 base = mix(uColor, vec3(1.), uWhite);
      vec3 col = base * (.38 + .7 * dif) + vec3(1., .85, .93) * (spec * .9 + fr * .55 + sheen * .25 * (1. - uWhite));
      col = mix(col, vec3(1.), uWhite * .45);
      gl_FragColor = vec4(col, 1.);
    }`,
};

// photos and screenshots: rounded corners, rising reveal with a scan line, scroll-velocity wobble and colour split
export const image = {
  vertex: /* glsl */ `
    uniform float uVel, uTime, uHover;
    uniform vec2 uPointer;
    varying vec2 vUv;
    void main(){
      vUv = uv;
      vec3 p = position;
      p.z += sin(uv.y * 3.14159) * uVel * .6;
      float d = distance(uv, uPointer);
      p.z += uHover * .12 * smoothstep(.45, .0, d) * sin(d * 18. - uTime * 4.);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
    }`,
  fragment: /* glsl */ `
    precision highp float;
    uniform sampler2D uMap;
    uniform vec2 uSize, uImage;  // plane size (world), image pixel size
    uniform float uRadius, uReveal, uVel, uOpacity;
    varying vec2 vUv;
    float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
    void main(){
      // cover-fit the image in the plane
      float pa = uSize.x / uSize.y, ia = uImage.x / uImage.y;
      vec2 uv = vUv - .5;
      if (pa > ia) uv.y *= ia / pa; else uv.x *= pa / ia;
      uv += .5;
      float s = clamp(uVel, -1., 1.) * .012;
      vec3 col = vec3(texture2D(uMap, uv + vec2(0., s)).r, texture2D(uMap, uv).g, texture2D(uMap, uv - vec2(0., s)).b);
      float d = rbox((vUv - .5) * uSize, uSize * .5, uRadius);
      float a = 1. - smoothstep(-.01, .0, d);
      float edge = uReveal * 1.06 - .03;
      a *= step(vUv.y, edge);
      float line = smoothstep(.025, .0, abs(vUv.y - edge)) * step(uReveal, .999);
      col = mix(col, vec3(.88, .13, .54), line);
      // hairline rim
      col = mix(col, vec3(.93, .91, .89), smoothstep(.012, .0, abs(d + .006)) * .18);
      gl_FragColor = vec4(col, a * uOpacity);
    }`,
};

// the magenta disc behind a cut-out portrait: flat colour, grows from the centre
export const disc = {
  vertex: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragment: /* glsl */ `
    precision highp float;
    uniform float uGrow;
    varying vec2 vUv;
    void main(){
      float r = length(vUv - .5) * 2.;
      gl_FragColor = vec4(.878, .129, .541, 1. - smoothstep(uGrow - .006, uGrow, r));
    }`,
};

// a cut-out portrait: only the part inside the disc or above its centre shows
export const portrait = {
  vertex: /* glsl */ `varying vec2 vUv; varying vec2 vL; void main(){ vUv = uv; vL = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragment: /* glsl */ `
    precision highp float;
    uniform sampler2D uMap;
    uniform vec2 uC; uniform float uR, uReveal, uH;
    varying vec2 vUv; varying vec2 vL;
    void main(){
      vec4 t = texture2D(uMap, vUv);
      vec2 d = vL - uC;
      float inside = 1. - smoothstep(uR - .01, uR, length(d));
      float above = step(uC.y, vL.y);
      float m = max(inside, above);
      float edge = uReveal * 1.06 - .03;
      float shown = step(vUv.y, edge);
      vec3 col = t.rgb;
      float line = smoothstep(.012, .0, abs(vUv.y - edge)) * step(uReveal, .999) * inside;
      gl_FragColor = vec4(mix(col, vec3(1.), line), max(t.a * m * shown, line));
    }`,
};

// a logo token: round or rounded-square, with a pale rim
export const token = {
  vertex: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragment: /* glsl */ `
    precision highp float;
    uniform sampler2D uMap; uniform float uRound, uOpacity;
    varying vec2 vUv;
    float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
    void main(){
      vec2 p = vUv - .5;
      float d = mix(rbox(p, vec2(.5), .14), length(p) - .5, uRound);
      float a = 1. - smoothstep(-.008, 0., d);
      vec3 col = texture2D(uMap, (vUv - .5) * 1.04 + .5).rgb;
      col = mix(col, vec3(.93, .91, .89), smoothstep(.03, .0, abs(d + .015)));
      gl_FragColor = vec4(col, a * uOpacity);
    }`,
};
