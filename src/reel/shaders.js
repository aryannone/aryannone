// GLSL for the showreel. Light theme: paper #f5f5f4, ink #0e0e0e, one magenta #e0218a.

// the ground: a dot-matrix surface plot. Height comes from a few slow waves;
// peaks shade from ink to magenta like a heatmap scale.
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
      gl_PointSize = clamp(uPixel * 34. / d, 1.2, 3.8 * uPixel);
      vA = smoothstep(60., 14., d) * smoothstep(1.5, 4., d);
      gl_Position = projectionMatrix * mv;
    }`,
  fragment: /* glsl */ `
    precision highp float;
    varying float vH; varying float vA;
    void main(){
      if (length(gl_PointCoord - .5) > .5) discard;
      float hot = smoothstep(.7, .95, vH);
      vec3 col = mix(vec3(.055), vec3(.878, .129, .541), hot);
      gl_FragColor = vec4(col, vA * (.24 + .4 * vH * vH + .45 * hot));
    }`,
};

// the pointer mark: lit magenta (or white for the inner triangle) with a soft rim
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
      vec3 col = base * (.5 + .6 * dif) + vec3(1., .88, .94) * (spec * .8 + fr * .35 + sheen * .2 * (1. - uWhite));
      col = mix(col, vec3(1.), uWhite * .35);
      gl_FragColor = vec4(col, 1.);
    }`,
};

// product and experience images, shown as they are: no colour change, no warping, no crop.
// The only effect is the reveal, which uncovers the image from the bottom.
export const image = {
  vertex: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragment: /* glsl */ `
    precision highp float;
    uniform sampler2D uMap;
    uniform float uReveal;
    varying vec2 vUv;
    void main(){
      float edge = uReveal * 1.04 - .02;
      if (vUv.y > edge) discard;
      vec4 c = texture2D(uMap, vUv);
      // a thin magenta line rides the reveal edge, then is gone
      float line = step(edge - .006, vUv.y) * step(uReveal, .999);
      gl_FragColor = vec4(mix(c.rgb, vec3(.878, .129, .541), line), 1.);
    }`,
};

// a logo token, round or rounded-square; the logo itself is untouched, with a hairline just outside it
export const token = {
  vertex: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragment: /* glsl */ `
    precision highp float;
    uniform sampler2D uMap; uniform float uRound, uOpacity;
    varying vec2 vUv;
    float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
    void main(){
      vec2 p = (vUv - .5) * 1.08;
      float d = mix(rbox(p, vec2(.5), .14), length(p) - .5, uRound);
      if (d > .022) discard;
      vec3 col = d < 0. ? texture2D(uMap, p + .5).rgb : vec3(.055);
      float a = d < 0. ? 1. : .16;
      gl_FragColor = vec4(col, a * uOpacity);
    }`,
};
