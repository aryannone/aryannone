// GLSL for the showreel. Colours: night #150d14, plum #2a1424, magenta #e0218a,
// burgundy #951545, bone #f1e9e4.

const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec2 v){
  const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
  vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
  vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod289(i);
  vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
  vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.); m=m*m; m=m*m;
  vec3 x=2.*fract(p*C.www)-1.; vec3 h=abs(x)-.5; vec3 ox=floor(x+.5); vec3 a0=x-ox;
  m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
  vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw; return 130.*dot(m,g);
}
float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<4;i++){f+=a*snoise(p);p*=2.03;a*=.5;}return f;}
`;

// full-screen backdrop: plum night with a slow nebula that warms toward magenta near the end
export const bg = {
  vertex: /* glsl */ `
    varying vec2 vUv;
    void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 1., 1.); }`,
  fragment: /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    uniform float uTime, uProgress, uAspect;
    uniform vec2 uMouse;
    ${noise}
    void main(){
      vec2 p = vUv - .5; p.x *= uAspect;
      float t = uTime * .025;
      float n = fbm(p * 1.6 + vec2(t, -t * .6) + uProgress * 1.5);
      float n2 = fbm(p * 3.2 - vec2(t * 1.3, t) + n);
      vec3 night = vec3(.075, .043, .07);
      vec3 plum = vec3(.17, .07, .14);
      vec3 burg = vec3(.42, .06, .2);
      vec3 col = mix(night, plum, smoothstep(-.4, .7, n));
      float glow = smoothstep(.15, .9, n2) * (.35 + .5 * uProgress);
      col = mix(col, burg, glow * .55);
      // soft light that follows the pointer
      vec2 m = uMouse * .5; m.x *= uAspect;
      col += vec3(.5, .08, .27) * .08 * smoothstep(.9, 0., length(p - m));
      col *= 1. - .55 * dot(p, p);            // vignette
      col += (fract(sin(dot(vUv * 913., vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.; // dither
      gl_FragColor = vec4(col, 1.);
    }`,
};

// drifting points scattered along the camera path
export const points = {
  vertex: /* glsl */ `
    attribute float aSeed;
    uniform float uTime, uPixel, uVel;
    varying float vAlpha; varying float vSeed;
    void main(){
      vec3 p = position;
      float t = uTime * (.15 + aSeed * .2);
      p += vec3(sin(t + aSeed * 40.), cos(t * .8 + aSeed * 17.), sin(t * .6 + aSeed * 9.)) * .35;
      vec4 mv = modelViewMatrix * vec4(p, 1.);
      float d = -mv.z;
      gl_PointSize = uPixel * (1. + aSeed * 2.2) * (1. + abs(uVel) * 1.5) * 9. / d;
      vAlpha = smoothstep(42., 6., d) * smoothstep(.2, 1.6, d) * (.45 + .55 * sin(uTime * (1. + aSeed * 2.) + aSeed * 60.) * .5 + .3);
      vSeed = aSeed;
      gl_Position = projectionMatrix * mv;
    }`,
  fragment: /* glsl */ `
    precision highp float;
    varying float vAlpha; varying float vSeed;
    void main(){
      float d = length(gl_PointCoord - .5);
      float a = smoothstep(.5, .0, d);
      vec3 col = mix(vec3(.95, .91, .89), vec3(.88, .13, .54), step(.72, vSeed));
      gl_FragColor = vec4(col, a * a * vAlpha);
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
      col = mix(col, vec3(.95, .91, .89), smoothstep(.012, .0, abs(d + .006)) * .35);
      gl_FragColor = vec4(col, a * uOpacity);
    }`,
};

// the magenta disc behind a cut-out portrait
export const disc = {
  vertex: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragment: /* glsl */ `
    precision highp float;
    uniform float uTime, uGrow;
    varying vec2 vUv;
    ${noise}
    void main(){
      vec2 p = vUv - .5;
      float r = length(p) * 2.;
      float n = fbm(p * 2.2 + vec2(uTime * .05, -uTime * .04));
      vec3 a = vec3(.88, .13, .54), b = vec3(.58, .08, .27);
      vec3 col = mix(a, b, smoothstep(-.1, 1., r + n * .35));
      col += vec3(1., .7, .85) * .18 * smoothstep(.5, 0., length(p - vec2(-.15, .2)));
      float a1 = 1. - smoothstep(uGrow - .012, uGrow, r);
      gl_FragColor = vec4(col, a1);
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
      col = mix(col, vec3(.95, .91, .89), smoothstep(.03, .0, abs(d + .015)));
      gl_FragColor = vec4(col, a * uOpacity);
    }`,
};
