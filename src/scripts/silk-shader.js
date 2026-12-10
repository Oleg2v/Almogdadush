// Silk hair — a procedural field of fine, glossy strands.
// Strands fall top → bottom and sway; anisotropic sheen bands run across them like light on
// freshly straightened hair. uFrizz blends from unruly (1) to sleek (0) — the intro animation
// "straightens" the hair. The pointer combs the strands and lifts the shine where it passes.

export const vertex = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const fragment = /* glsl */ `
precision highp float;

uniform float uTime;
uniform vec2  uRes;
uniform vec2  uMouse;
uniform vec2  uVel;
uniform float uHover;
uniform float uFine;
uniform float uFrizz;
uniform float uIntro;
uniform float uAngle;
uniform float uZoom;
uniform float uSheen;
uniform float uScroll;
uniform float uSeed;
uniform vec3  uBase;
uniform vec3  uMid;
uniform vec3  uGold;
uniform vec3  uHot;

varying vec2 vUv;

float hash11(float n) { return fract(sin(n * 127.1 + uSeed) * 43758.5453123); }
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453123); }

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2((vUv.x - 0.5) * aspect, 0.5 - vUv.y);
  vec2 m = vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);

  float ca = cos(uAngle);
  float sa = sin(uAngle);
  mat2 rot = mat2(ca, -sa, sa, ca);
  vec2 q = rot * p / uZoom;
  vec2 qm = rot * m / uZoom;
  float y = q.y + 0.5;
  float t = uTime;

  // pointer influence
  vec2 dm = q - qm;
  float g = exp(-dot(dm, dm) * 11.0) * uHover;

  // the ends of the hair sway more than the roots
  float amp = mix(0.3, 1.0, smoothstep(-0.25, 1.15, y));
  float sway = 0.048 * sin(y * 2.2 - t * 0.52 + q.x * 0.9)
             + 0.028 * sin(y * 4.6 + t * 0.35 + 1.3)
             + 0.075 * (fbm(vec2(q.x * 1.3 + 3.0, y * 0.75 - t * 0.045)) - 0.5);
  float u = q.x + sway * amp;

  float fr = uFrizz;
  if (fr > 0.001) {
    // unruly hair: crimped, wavy strands that don't lie flat
    float crimp = 0.0065 * sin(y * 36.0 + u * 34.0 + t * 0.7)
                + 0.0035 * sin(y * 73.0 - u * 61.0 + 1.7);
    float wave = (fbm(vec2(q.x * 3.6, y * 2.4 + t * 0.08)) - 0.5) * 0.06;
    u += (crimp + wave) * fr;
  }

  // combing: strands follow the pointer's velocity, with a soft parting under it
  u -= uVel.x * 1.5 * g;
  u += 0.022 * g * sign(dm.x) * smoothstep(0.26, 0.0, abs(dm.x));

  // locks (clumps of hair)
  float lu = u * 12.0;
  float lockId = floor(lu);
  float lf = fract(lu);
  float lockEdge = smoothstep(0.0, 0.24, lf) * smoothstep(1.0, 0.76, lf);
  float lockRand = hash11(lockId);
  float lockShade = mix(0.48, 1.0, lockEdge) * mix(0.7, 1.12, lockRand);

  // individual strands
  float s = u * uFine;
  float sRand = hash11(floor(s) * 0.37 + 11.0);
  float sA = 0.5 + 0.5 * cos(6.2831853 * fract(s));
  float sB = 0.5 + 0.5 * cos(6.2831853 * fract(u * uFine * 0.61 + 0.37));
  float strand = mix(0.58, 1.0, mix(sA, sB, 0.38)) * mix(0.8, 1.16, sRand);

  // anisotropic sheen — bands across the strands, wobbling lock by lock
  float wob = 0.05 * sin(u * 6.2 + t * 0.33)
            + 0.06 * (fbm(vec2(u * 2.4, t * 0.035 + 5.0)) - 0.5)
            + 0.018 * sin(lockId * 1.7 + t * 0.4);
  float sheenY = uSheen + (uMouse.y - 0.5) * 0.16 * uHover - uScroll * 0.32;
  float d1 = (y - sheenY - wob) * 7.4;
  float d2 = (y - sheenY - 0.3 - wob * 1.3) * 10.0;
  float d3 = (y - sheenY - wob * 0.5) * 2.1;
  float band = exp(-d1 * d1) + 0.34 * exp(-d2 * d2);
  float glow = exp(-d3 * d3) * 0.16;
  float breakup = 1.0;
  if (fr > 0.001) {
    breakup = mix(1.0, smoothstep(0.3, 0.78, fbm(vec2(u * 28.0, y * 11.0))), fr);
  }
  float sheen = band * (0.5 + 0.5 * lockRand) * strand * breakup * (1.0 - 0.55 * fr);
  sheen += g * 0.28 * strand * (1.0 - 0.5 * fr);

  vec3 col = mix(uBase, uMid, clamp(lockShade * strand * 0.92, 0.0, 1.0));
  col = mix(col, col * 0.8, fr * 0.5);
  col += uGold * (sheen * 0.95 + glow * (0.6 + 0.4 * lockShade) * (1.0 - 0.6 * fr));
  col += uHot * pow(clamp(sheen, 0.0, 1.0), 3.0) * 0.55;

  // depth
  vec2 vv = (vUv - 0.5) * vec2(1.0, 1.1);
  col *= mix(0.58, 1.0, smoothstep(0.95, 0.12, length(vv)));

  // film grain
  col += (hash21(vUv * uRes + fract(t * 7.0) * 91.0) - 0.5) * 0.02;

  col = mix(uBase, col, uIntro);
  gl_FragColor = vec4(col, 1.0);
}
`;

// Palettes (linear-ish sRGB 0..1)
export const palettes = {
  espresso: {
    base: [0.036, 0.023, 0.017],
    mid: [0.14, 0.088, 0.058],
    gold: [0.74, 0.55, 0.33],
    hot: [1.0, 0.9, 0.74],
  },
};
