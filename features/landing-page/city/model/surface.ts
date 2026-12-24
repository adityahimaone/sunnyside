import * as THREE from 'three'

import { PACK } from './lens'
import { glsl, TOWN } from './paper-town'
import type { Bounds } from './volumes'

/** Tiling noise: R broad stains, G mid grain, B fine speckle, A streaks. */
export function createNoise(size = 256) {
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const layer = (cells: number) => {
    const grid = Float32Array.from({ length: cells * cells }, rand)
    return (x: number, y: number) => {
      const [fx, fy] = [(x / size) * cells, (y / size) * cells]
      const [ix, iy] = [Math.floor(fx), Math.floor(fy)]
      const s = (t: number) => t * t * (3 - 2 * t)
      const [tx, ty] = [s(fx - ix), s(fy - iy)]
      const g = (a: number, b: number) =>
        grid[(a % cells) + (b % cells) * cells]
      return (
        (g(ix, iy) * (1 - tx) + g(ix + 1, iy) * tx) * (1 - ty) +
        (g(ix, iy + 1) * (1 - tx) + g(ix + 1, iy + 1) * tx) * ty
      )
    }
  }
  const broad = [4, 8, 16, 32].map(layer)
  const mid = [24, 48, 96].map(layer)
  const streak = layer(64)
  const data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (x + y * size) * 4
      const sum = (set: ((x: number, y: number) => number)[]) => {
        let [t, a, w] = [0, 0.5, 0]
        for (const f of set) {
          t += f(x, y) * a
          w += a
          a *= 0.55
        }
        return t / w
      }
      data[i] = sum(broad) * 255
      data[i + 1] = sum(mid) * 255
      data[i + 2] = rand() * 255
      data[i + 3] = streak(x, y) * 255
    }
  }
  const t = new THREE.DataTexture(data, size, size)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.magFilter = THREE.LinearFilter
  t.generateMipmaps = true
  t.anisotropy = 2
  t.needsUpdate = true
  return t
}

export type SurfaceUniforms = {
  uDusk: { value: number }
  uNoise: { value: THREE.Texture }
  uPrint: { value: THREE.Texture }
  uShade: { value: THREE.Data3DTexture | null }
  uGlow: { value: THREE.Data3DTexture | null }
  uMin: { value: THREE.Vector3 }
  uSize: { value: THREE.Vector3 }
  /** Distance in focus, and metres either side of it that stay sharp. */
  uFocus: { value: number }
  uRange: { value: number }
  /** Edge of one shade cell in metres. */
  uCell: { value: number }
  /** How far each cone looks: 3 up close, 2 from the air. */
  uSteps: { value: number }
  /** Box around the Giant Name, so water can reflect it. */
  uNameMin: { value: THREE.Vector3 }
  uNameMax: { value: THREE.Vector3 }
  /** 0 with the town folded flat, 1 with it standing. */
  uRise: { value: number }
}

/**
 * The town stands up out of the page like a pop-up book. The middle goes first,
 * the edges follow, and the Giant Name comes last because it is the title.
 */
const POP = /* glsl */ `
uniform float uRise;
uniform vec3 uNameMin;
uniform vec3 uNameMax;
float popUp(vec3 p) {
  // The mountain was here first.
  if (uRise >= 1.0 || p.y < 0.4 || p.z < -300.0) return p.y;
  bool name = all(greaterThan(p, uNameMin)) && all(lessThan(p, uNameMax));
  float wait = name ? 0.5 : min(0.45, length(p.xz * vec2(1.0, 1.25)) / 620.0);
  float t = clamp((uRise - wait) / 0.46, 0.0, 1.0) - 1.0;
  // Eased out, a little past its height, then back.
  float grow = 1.0 + t * t * (2.4 * t + 1.4);
  return 0.4 + (p.y - 0.4) * max(0.0, grow);
}`
const PROJECT = /* glsl */ `
vec4 stood = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  stood = instanceMatrix * stood;
#endif
stood = modelMatrix * stood;
stood.y = popUp(stood.xyz);
vec4 mvPosition = viewMatrix * stood;
gl_Position = projectionMatrix * mvPosition;`

const PARS = /* glsl */ `
precision highp sampler3D;
uniform float uDusk;
uniform sampler2D uNoise;
uniform sampler2D uPrint;
uniform sampler3D uShade;
uniform sampler3D uGlow;
uniform vec3 uMin;
uniform vec3 uSize;
uniform float uCell;
uniform int uSteps;
uniform float uFocus;
uniform float uRange;
uniform vec3 uNameMin;
uniform vec3 uNameMax;
varying vec3 vW;
varying vec3 vWN;
varying vec3 vO;
varying vec3 vON;
varying vec4 vPaint;
varying vec4 vSurf;
varying vec2 vCell;

${PACK}
float hash1(float n) { return fract(sin(n * 91.345) * 47453.5453); }

// A line of width w every "every" metres, faded out before it can shimmer.
float seam(float x, float every, float w) {
  float f = fwidth(x);
  float d = abs(fract(x / every - 0.5) - 0.5) * every;
  float line = 1.0 - smoothstep(w, w + max(f, 0.001) * 1.5, d);
  return line * clamp(1.6 - f / every * 5.0, 0.0, 1.0);
}

float occlusion(vec3 p, vec3 n) {
  vec3 t = normalize(abs(n.y) > 0.6 ? cross(n, vec3(1.0, 0.0, 0.0)) : cross(n, vec3(0.0, 1.0, 0.0)));
  vec3 b = cross(n, t);
  // Three cones, three steps each: near crease, wall, whole street.
  float total = 0.0;
  for (int i = 0; i < 3; i++) {
    float a = float(i) * 2.0944 + 0.6;
    vec3 dir = normalize(n * 0.72 + (cos(a) * t + sin(a) * b) * 0.85);
    float open = 1.0;
    float reach = uCell * 1.6;
    for (int k = 0; k < uSteps; k++) {
      vec3 q = (p + n * uCell * 0.76 + dir * reach - uMin) / uSize;
      float solid = textureLod(uShade, q, float(k) * 1.25).r;
      open *= 1.0 - clamp(solid * 1.2, 0.0, 1.0) * (1.0 - float(k) * 0.2);
      reach *= 2.6;
    }
    total += open / 3.0;
  }
  return total;
}

float hash2(vec2 p) { return hash1(dot(p, vec2(0.731, 1.317)) + 0.13); }

// How much of a pixel lies between lo and hi, in metres.
float between(float x, float lo, float hi, float f) {
  return clamp((x - lo) / f + 0.5, 0.0, 1.0) * clamp((hi - x) / f + 0.5, 0.0, 1.0);
}

vec3 signPaint(float h) {
  if (h < 0.2) return ${glsl(TOWN.cobalt)};
  if (h < 0.36) return ${glsl(TOWN.tangerine)};
  if (h < 0.54) return ${glsl(TOWN.butter)};
  if (h < 0.66) return ${glsl(TOWN.pink)};
  if (h < 0.78) return ${glsl(TOWN.teal)};
  return ${glsl(TOWN.paperHi)};
}

// A small room behind the glass: walls, floor, ceiling light, curtain, shelves.
vec4 room(vec2 at, float hw, float seed, vec3 V, vec3 N) {
  vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N));
  vec3 d = vec3(dot(V, T), V.y, -dot(V, N));
  d.z = max(d.z, 0.05);
  const float hh = 1.5;
  float cell = floor((at.x + hw) / (hw * 2.0));
  seed = hash1(seed * 57.0 + cell * 3.7 + 1.0);
  vec3 o = vec3(at.x - cell * hw * 2.0, at.y, 0.0);
  float curtain = step(0.52, hash1(seed + 2.0)) * smoothstep(0.0, 0.02, abs(o.x) - hw * mix(0.15, 0.8, hash1(seed + 5.0)));
  float tx = ((d.x > 0.0 ? hw : -hw) - o.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x);
  float ty = ((d.y > 0.0 ? hh : -hh) - o.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y);
  float tz = 3.2 / d.z;
  float t = min(tx, min(ty, tz));
  vec3 h = o + d * t;
  vec3 wall = mix(${glsl(TOWN.paper)}, ${glsl(TOWN.sky)}, step(0.6, hash1(seed + 9.0)));
  vec3 c = wall;
  if (t == ty) {
    c = d.y > 0.0 ? wall * 0.95 : ${glsl(TOWN.wood)};
    if (d.y > 0.0 && abs(h.x) < hw * 0.35 && abs(h.z - 1.6) < 0.35) c = vec3(2.6, 2.4, 2.0);
  } else if (t == tz) {
    // Shelves and pictures, so a lit window has something in it.
    float col = floor(h.x / 0.42);
    float row = floor((h.y + hh) / 0.55);
    float item = hash1(seed * 13.0 + col * 1.7 + row * 5.1);
    if (h.y < 0.75 && item > 0.45) c = signPaint(hash1(item));
  } else {
    c = wall * 0.82;
  }
  c *= mix(1.0, 0.45, clamp(h.z / 3.2, 0.0, 1.0));
  c = mix(c, vec3(0.93, 0.87, 0.76) * (0.82 + 0.18 * sin(at.x * 42.0)), curtain);
  return vec4(c, seed);
}
`

const SURFACE = /* glsl */ `
int kind = int(vSurf.x + 0.5);
float sRough = vSurf.y / 255.0;
float sMetal = vSurf.z / 255.0;
float sGlow = vSurf.w / 255.0;
vec3 sEmit = vec3(0.0);
float sBump = 0.0;
float glassy = 0.0;
float waterOpen = 1.0;
vec3 wn = normalize(vWN);
vec3 on = normalize(vON);
vec3 an = abs(on);
bool flatUp = an.y > 0.7;
vec2 q = flatUp ? vO.xz : (an.x > an.z ? vec2(vO.z, vO.y) : vO.xy);
// Paper is flat colour. Only water and leaves read the noise.
vec2 qx = dFdx(q);
vec2 qy = dFdy(q);
vec4 big = vec4(0.5);
if (kind == 14) big = textureGrad(uNoise, q * 0.035, qx * 0.035, qy * 0.035);
vec3 base = pow(vPaint.rgb, vec3(2.2));

if (kind == 1) {
  if (!flatUp) {
    float joint = max(seam(q.x, 2.5, 0.012), seam(q.y, 1.25, 0.01));
    base *= 1.0 - joint * 0.06;
    sBump -= joint * 0.003;
  }
} else if (kind == 2) {
  float r = flatUp ? 0.0 : floor(q.y / 0.12);
  float grout = max(seam(q.x + mod(r, 2.0) * 0.12, 0.24, 0.006), seam(q.y, 0.12, 0.006));
  base *= 1.0 - grout * 0.12;
  sBump -= grout * 0.003;
} else if (kind == 6) {
  base *= 0.86 + 0.28 * vPaint.a;
} else if (kind == 7) {
  vec4 ink = texture2D(uPrint, vCell);
  base = ink.rgb;
  sEmit += ink.rgb * sGlow * uDusk * 1.55;
} else if (kind == 8) {
  float keep = clamp(1.4 - fwidth(q.y) * 22.0, 0.0, 1.0);
  float wave = sin(q.y * 62.8) * keep;
  sBump += wave * 0.012;
  base *= 1.0 + wave * 0.05;
} else if (kind == 10) {
  float r = floor(q.y / 0.3);
  float joint = max(seam(q.x + mod(r, 2.0) * 0.3, 0.6, 0.01), seam(q.y, 0.3, 0.01));
  base *= 1.0 - joint * 0.12;
} else if (kind == 11) {
  sEmit += base * sGlow * (0.08 + uDusk * 3.2);
} else if (kind == 4) {
  vec3 look = normalize(vW - cameraPosition);
  vec4 inside = room(vCell, max(0.4, sRough * 8.0), vPaint.a, look, wn);
  float home = step(1.0 - sGlow, hash1(inside.a * 31.0 + 0.7));
  vec3 warm = mix(vec3(1.0, 0.72, 0.42), vec3(0.95, 0.9, 0.8), step(0.72, hash1(inside.a + 4.0)));
  base = mix(inside.rgb * 0.5, ${glsl(TOWN.cobaltInk)}, 0.62 * (1.0 - home));
  sEmit += inside.rgb * warm * home * (0.05 + uDusk * 0.95);
  sRough = 0.06;
  sMetal = 0.0;
}
else if (kind == 12) {
  float style = floor(vSurf.y + 0.5);
  // Satin enamel, the finish of the two machines.
  sRough = 0.5;
  sMetal = 0.0;
  if (flatUp) {
    // Cream lids, with a few in the machines' own enamels.
    base = vPaint.a > 0.93 ? ${glsl(TOWN.tangerine)} : vPaint.a > 0.88 ? ${glsl(TOWN.butter)} : vPaint.a > 0.83 ? ${glsl(TOWN.mint)} : vPaint.a > 0.74 ? ${glsl(TOWN.cobalt)} : vPaint.a > 0.3 ? ${glsl(TOWN.paper)} : ${glsl(TOWN.paperLo)};
    // Coloured roofs are poster paint.
    if (vPaint.a > 0.74) base = max(vec3(0.0), mix(vec3(dot(base, vec3(0.3, 0.6, 0.1))), base, 1.13));
  } else {
    vec2 at = vCell;
    vec2 f = max(fwidth(at), vec2(1e-4));
    bool shop = vSurf.z > 100.0;
    vec2 pitch = style < 0.5 ? vec2(3.6, 3.0) : style < 1.5 ? vec2(1.5, 3.6) : style < 2.5 ? vec2(2.4, 3.2) : vec2(1.6, 3.6);
    vec4 hole = style < 0.5 ? vec4(0.3, 0.1, 3.3, 2.35) : style < 1.5 ? vec4(0.06, 1.0, 1.44, 2.9) : style < 2.5 ? vec4(0.5, 0.9, 1.9, 2.5) : vec4(0.05, 0.5, 1.55, 3.5);
    bool street = shop && at.y < 4.2;
    if (street) {
      pitch = vec2(5.4, 4.2);
      hole = vec4(0.25, 0.3, 5.15, 2.9);
    } else if (shop) at.y -= 4.2;
    vec2 id = floor(at / pitch);
    vec2 p = at - id * pitch;
    float who = hash2(id + vPaint.a * 173.0);
    float coarse = clamp(max(f.x / pitch.x, f.y / pitch.y) * 2.5 - 0.3, 0.0, 1.0);
    float open = between(p.x, hole.x, hole.z, f.x) * between(p.y, hole.y, hole.w, f.y);
    open = mix(open, (hole.z - hole.x) * (hole.w - hole.y) / (pitch.x * pitch.y), coarse);
    // The lintel shades the top of the glass: that is what reads as depth.
    float lintel = smoothstep(0.0, 0.55, hole.w - p.y + coarse);
    float blind = step(0.62, hash1(who + 3.0)) * step(p.y, mix(hole.w, hole.y, 0.0)) * 0.55;
    // Ink windows in paper walls, paper windows in deep ones.
    bool deep = dot(base, vec3(0.3, 0.6, 0.1)) < 0.3;
    vec3 pane = deep ? mix(${glsl(TOWN.paperLo)}, ${glsl(TOWN.sky)}, 0.35) : mix(${glsl(TOWN.cobaltInk)}, ${glsl(TOWN.cobalt)}, 0.35 + 0.4 * hash1(vPaint.a * 37.0)) * (1.0 + 0.1 * hash1(id.y + vPaint.a * 91.0));
    // Blue walls get blue glass, so the town behind the name stays quiet.
    if (!deep && base.b > base.r * 1.45) pane = mix(pane, base, 0.5 * (1.0 - uDusk * 0.6));
    if (deep) pane *= 1.0 - uDusk * 0.82;
    pane = mix(pane, ${glsl(TOWN.paperLo)} * (1.0 - uDusk * 0.5), blind * (deep ? 0.0 : 0.04)) * mix(0.86, 1.0, lintel);
    // At night whole flats are lit, not single panes: two bays at a time.
    float flat2 = hash2(floor(id / vec2(2.0, 1.0)) + vPaint.a * 219.0);
    float home = street ? step(0.08, hash1(who * 7.0 + 0.31)) : step(1.0 - sGlow * 0.5, hash1(flat2 * 7.0 + 0.31));
    vec3 warm = mix(vec3(1.0, 0.66, 0.2), vec3(1.0, 0.8, 0.62), step(street ? 0.45 : 0.74, hash1(who + 5.0)));
    if (style < 0.5 && !street) {
      // Balconies: a solid front, a dark gap above it.
      float front = between(p.y, 0.0, 1.05, f.y) * (1.0 - coarse);
      float gap = between(p.y, 2.6, 3.0, f.y) * (1.0 - coarse);
      open *= 1.0 - front;
      base *= 1.0 + 0.04 * front - 0.14 * gap;
      sBump += front * 0.12;
    } else if (!street) {
      float slab = between(p.y, 0.0, 0.26, f.y) * (1.0 - coarse);
      base *= 1.0 + 0.06 * slab;
      base *= 1.0 - 0.07 * between(p.y, pitch.y - 0.14, pitch.y, f.y) * (1.0 - coarse);
    }
    if (street) {
      // Sign band with a hint of lettering, and sometimes a striped awning.
      float band = between(at.y, 3.05, 4.0, f.y) * between(p.x, 0.12, 5.28, f.x);
      vec3 ink = signPaint(hash1(who + 11.0));
      vec2 glyph = floor(vec2(p.x / 0.5, 1.0));
      float letters = between(at.y, 3.3, 3.75, f.y) * step(0.8, p.x) * step(p.x, 1.6 + 2.6 * who) * step(0.25, hash1(who * 31.0 + glyph.x));
      vec3 face = dot(ink, vec3(0.3, 0.6, 0.1)) > 0.3 ? ${glsl(TOWN.ink)} : ${glsl(TOWN.paperHi)};
      ink = mix(ink, face, letters * 0.8);
      base = mix(base, ink, band);
      sEmit += ink * band * uDusk * 0.85;
      float awning = step(0.55, hash1(who + 17.0)) * between(at.y, 2.45, 3.0, f.y) * between(p.x, 0.12, 5.28, f.x);
      base = mix(base, mix(${glsl(TOWN.paperHi)}, signPaint(hash1(who + 23.0)), step(0.5, fract(p.x / 0.9))), awning);
      open *= 1.0 - awning;
    }
    base = mix(base, pane, open);
    float shelf = 0.55 + 0.45 * hash2(floor(vec2(p.x / 0.6, p.y / 0.7)) + id * 7.0);
    sEmit += warm * mix(shelf, 0.78, coarse) * open * home * (0.02 + uDusk * (street ? 1.15 : 0.72));
    sRough = mix(sRough, 0.07, open * (1.0 - blind));
    glassy = 0.45 * open * (1.0 - blind) * (1.0 - coarse * 0.5);
    sBump -= open * 0.12 * (1.0 - coarse);
  }
} else if (kind == 13) {
  // Asphalt with its paint. r holds the half width, m marks a crossing.
  float hw = vSurf.y / 8.0;
  vec2 f = max(fwidth(vCell), vec2(1e-4));
  float side = abs(vCell.y);
  float ink = 0.0;
  if (vSurf.z > 100.0) {
    ink = between(fract(vCell.y / 1.1) * 1.1, 0.0, 0.55, f.y);
    ink = mix(ink, 0.5, clamp(f.y - 0.6, 0.0, 1.0));
  } else {
    float dash = step(fract(vCell.x / 9.0), 0.5);
    ink = between(side, -0.12, 0.12, f.y) * (hw > 6.0 ? 1.0 : dash);
    ink += between(side, hw - 0.7, hw - 0.5, f.y);
    if (hw > 6.0) ink += between(side, hw * 0.5 - 0.1, hw * 0.5 + 0.1, f.y) * dash;
  }
  base = mix(base, ${glsl(TOWN.paperHi)}, clamp(ink, 0.0, 1.0) * 0.9);
  sRough = 0.9;
  sMetal = 0.0;
} else if (kind == 14) {
  vec3 look = normalize(vW - cameraPosition);
  float far = clamp(1.0 - fwidth(q.x) * 0.5, 0.0, 1.0);
  vec2 wave = (big.rg + texture2D(uNoise, vec2(q.x * 0.03 + 0.3, q.y * 0.08)).gr - 1.0) * far * 0.5;
  vec3 up = normalize(vec3(wave.x * 0.1, 1.0, wave.y * 0.16));
  vec3 to = reflect(look, up);
  to.y = abs(to.y);
  base = mix(${glsl(TOWN.cobaltInk)}, ${glsl(TOWN.cobalt)}, 0.86) * (1.0 - uDusk * 0.3);
  // The sea is Sunnyside's cutting mat: a pale grid, heavier every fifth line.
  float mat = max(seam(vW.x, 6.0, 0.05), seam(vW.z, 6.0, 0.05)) * 0.07 + max(seam(vW.x, 30.0, 0.12), seam(vW.z, 30.0, 0.12)) * 0.14;
  base = mix(base, ${glsl(TOWN.sky)}, mat);
  // Walk the mirrored ray through the shade volume: banks and the Giant Name
  // appear in the water without drawing the city twice.
  float hit = 0.0;
  vec3 seen = vec3(0.0);
  vec3 lit = vec3(0.0);
  for (int i = 1; i < 9; i++) {
    vec3 p = vW + to * (float(i) * 6.6 - 2.0);
    vec3 v = (p - uMin) / uSize;
    if (any(lessThan(v, vec3(0.0))) || any(greaterThan(v, vec3(1.0)))) break;
    // Only the title is mirrored: a whole town in the water is noise.
    if (any(lessThan(p, uNameMin)) || any(greaterThan(p, uNameMax))) {
      lit += textureLod(uGlow, v, 0.0).rgb * (1.0 - hit);
      continue;
    }
    float solid = smoothstep(0.2, 0.6, textureLod(uShade, v, 0.0).r) * (1.0 - hit);
    seen += solid * ${glsl(TOWN.paperHi)} * (0.75 + uDusk * 0.15);
    lit += textureLod(uGlow, v, 0.0).rgb * (1.0 - hit);
    hit += solid;
  }
  float mirror = 0.05 + 0.75 * pow(1.0 - max(0.0, dot(-look, up)), 3.0);
  sEmit += (seen * 0.8 + lit * uDusk * 0.04) * mirror * 1.5;
  waterOpen = 1.0 - hit * 0.85;
  sBump = (wave.x + wave.y) * 0.05;
  sRough = 0.09;
  sMetal = 0.0;
  glassy = 0.35;
} else if (kind == 15) {
  // One poured piece of enamel, no joints.
  sEmit += base * sGlow * uDusk * 1.5;
} else if (kind == 16) {
  // Paddies: rows of rice, or a sheet of water between low banks.
  float rows = 0.5 + 0.5 * sin(vCell.y * 4.5);
  rows = mix(rows, 0.5, clamp(fwidth(vCell.y) * 1.6, 0.0, 1.0));
  base *= 0.88 + 0.16 * rows;
  if (vSurf.z > 100.0) {
    base = mix(${glsl(TOWN.cobalt)}, base, 0.25 + 0.35 * rows);
    sRough = 0.1;
    glassy = 0.45;
  }
  sMetal = 0.0;
} else if (kind == 17) {
  vec4 clump = texture2D(uNoise, (vO.xz + vO.y * vec2(0.7, 0.3)) * 0.09);
  base *= (0.9 + 0.18 * clump.g) * (0.92 + 0.16 * vPaint.a);
  sBump += (clump.r + clump.g - 1.0) * 0.12;
} else if (kind == 18) {
  // Painted from the two numbers in vCell: gully depth and height.
  float y = vCell.y;
  vec3 haze = mix(${glsl('#cdd6ea')}, ${glsl(TOWN.cobalt)}, uDusk);
  if (vCell.x < -0.5) {
    base = mix(base, haze, (1.0 - smoothstep(0.0, 0.7, y)) * 0.45);
  } else {
    float g = vCell.x;
    float soft = max(fwidth(y), 0.004);
    // Rock warms and pales towards the top; woods stand round the foot.
    vec3 rock = mix(${glsl(TOWN.cobaltInk)}, ${glsl(TOWN.cobalt)}, smoothstep(0.14, 0.45, y) * 0.5);
    rock = mix(rock, ${glsl(TOWN.brick)}, smoothstep(0.34, 0.66, y) * 0.02);
    rock *= 1.0 - g * 0.22;
    vec3 woods = mix(${glsl(TOWN.cobaltInk)}, ${glsl(TOWN.teal)}, 0.12);
    base = mix(rock, woods, 1.0 - smoothstep(-soft, soft, y - 0.11 - g * 0.11));
    // Snow lies longest in the gullies, so it runs down them in fingers.
    float line = 0.7 - g * 0.34;
    float snow = smoothstep(-soft, soft, y - line);
    base = mix(base, mix(${glsl(TOWN.paperHi)}, haze, g * 0.45), snow);
    // The last of the slope goes green, into the fields.
    base = mix(mix(${glsl(TOWN.leaf)}, woods, 0.4), base, smoothstep(0.008, 0.05, y));
    base = mix(haze, base, 0.82 + 0.18 * smoothstep(0.0, 0.4, y));
  }
} else if (kind == 19) {
  // Livery: m picks the train. Windows, doors and stripes are painted on.
  vec2 f = max(fwidth(vCell), vec2(1e-4));
  bool fast = vSurf.z > 100.0;
  float y = vCell.y;
  sMetal = 0.0;
  if (!flatUp) {
    float cell = fast ? 1.0 : 4.6;
    float px = mod(vCell.x + 30.0 * cell, cell);
    float glass = fast ? between(y, 2.3, 2.95, f.y) * between(px, 0.16, 0.84, f.x) : between(y, 2.0, 3.0, f.y) * between(px, 0.9, 3.7, f.x);
    float doors = fast ? 0.0 : between(y, 1.1, 3.1, f.y) * (1.0 - between(px, 0.72, 3.88, f.x));
    if (fast) {
      base = mix(base, ${glsl(TOWN.pink)}, between(y, 1.3, 1.75, f.y));
    } else {
      // Cobalt takes butter lines, tangerine cream, butter and mint cobalt.
      vec3 line = base.b > base.r * 2.0 ? ${glsl(TOWN.butter)} : base.g < 0.3 ? ${glsl(TOWN.paperHi)} : ${glsl(TOWN.cobalt)};
      base = mix(base, line, between(y, 1.25, 1.8, f.y) + between(y, 3.25, 3.45, f.y));
      base *= 1.0 - 0.16 * doors;
    }
    base = mix(base, fast ? ${glsl(TOWN.cobaltInk)} : ${glsl(TOWN.skyHi)} * (1.0 - uDusk * 0.6), glass);
    sEmit += vec3(1.0, 0.84, 0.6) * glass * uDusk * 0.95;
    sRough = mix(0.32, 0.08, glass);
    glassy = glass;
  } else sRough = 0.5;
}
diffuseColor.rgb = base;
`

/** One material for the whole model. */
export function createSurface(
  noise: THREE.Texture,
  print: THREE.Texture,
  bounds: Bounds,
  cell = 0.5,
) {
  const uniforms: SurfaceUniforms = {
    uDusk: { value: 0 },
    uNoise: { value: noise },
    uPrint: { value: print },
    uShade: { value: null },
    uGlow: { value: null },
    uMin: { value: new THREE.Vector3(...bounds.min) },
    uSize: { value: new THREE.Vector3(...bounds.size) },
    uCell: { value: cell },
    uSteps: { value: cell > 1 ? 2 : 3 },
    uFocus: { value: 50 },
    uRange: { value: 10 },
    uNameMin: { value: new THREE.Vector3() },
    uNameMax: { value: new THREE.Vector3() },
    uRise: { value: 1 },
  }
  const material = new THREE.MeshStandardMaterial({
    roughness: 1,
    metalness: 1,
  })
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        ${POP}
        attribute vec4 aPaint;
        attribute vec4 aSurf;
        attribute vec2 aCell;
        varying vec3 vW;
        varying vec3 vWN;
        varying vec3 vO;
        varying vec3 vON;
        varying vec4 vPaint;
        varying vec4 vSurf;
        varying vec2 vCell;`,
      )
      .replace(
        '#include <project_vertex>',
        `${PROJECT}
        vO = position;
        vON = normal;
        #ifdef USE_INSTANCING
          vWN = mat3(modelMatrix) * mat3(instanceMatrix) * normal;
        #else
          vWN = mat3(modelMatrix) * normal;
        #endif
        vW = stood.xyz;
        vPaint = aPaint;
        #ifdef USE_INSTANCING_COLOR
          // Pure white paint takes the colour of its instance.
          if (aPaint.r > 0.99 && aPaint.g > 0.99 && aPaint.b > 0.99) vPaint.rgb = instanceColor;
        #endif
        vSurf = aSurf;
        vCell = aCell;`,
      )
      .replace('#include <worldpos_vertex>', 'vec4 worldPosition = stood;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${PARS}`)
      .replace('#include <color_fragment>', SURFACE)
      .replace(
        '#include <roughnessmap_fragment>',
        'float roughnessFactor = sRough;',
      )
      .replace(
        '#include <metalnessmap_fragment>',
        'float metalnessFactor = sMetal;',
      )
      .replace(
        '#include <normal_fragment_maps>',
        `{
          vec3 px = dFdx(-vViewPosition);
          vec3 py = dFdy(-vViewPosition);
          vec3 r1 = cross(py, normal);
          vec3 r2 = cross(normal, px);
          float det = dot(px, r1) * faceDirection;
          vec3 grad = sign(det) * (dFdx(sBump) * r1 + dFdy(sBump) * r2);
          normal = normalize(abs(det) * normal - clamp(grad, -abs(det) * 0.5, abs(det) * 0.5));
        }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        'totalEmissiveRadiance += sEmit;',
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        // Real glazing is a double pane in front of a dark room: it mirrors.
        if (kind == 4) material.specularColor = material.specularColorBlended = vec3(0.3);
        else if (glassy <= 0.0) material.specularColor = material.specularColorBlended = mix(vec3(kind == 0 || kind == 12 || kind == 15 ? 0.026 : 0.01), diffuseColor.rgb, sMetal);
        else material.specularColor = material.specularColorBlended = mix(vec3(0.04), vec3(0.24), glassy);`,
      )
      .replace(
        '#include <aomap_fragment>',
        `float open = occlusion(vW, wn);
        open = mix(open, 1.0, 0.06);
        // Shade is the page's royal, and navy where two walls meet.
        reflectedLight.indirectDiffuse *= kind == 15 ? mix(vec3(0.6, 0.62, 0.78), vec3(1.1), open) : mix(vec3(0.34, 0.42, 0.72), vec3(1.08, 1.06, 1.02), open);
        float sunlit = clamp(dot(reflectedLight.directDiffuse, vec3(0.4)) / max(0.02, dot(diffuseColor.rgb, vec3(0.33))) * 1.5, 0.0, 1.0);
        if (kind != 15) reflectedLight.indirectDiffuse *= mix(vec3(0.42, 0.55, 1.0), vec3(1.0), max(sunlit, uDusk * 0.6));
        reflectedLight.indirectSpecular *= kind == 14 ? waterOpen : kind == 4 || glassy > 0.5 ? 0.55 + 0.45 * open : smoothstep(0.0, 0.75, open);
        reflectedLight.directDiffuse *= 0.72 + 0.28 * smoothstep(0.1, 0.7, open);
        vec3 spill = texture(uGlow, (vW + wn * 0.9 - uMin) / uSize).rgb;
        reflectedLight.indirectDiffuse += spill * uDusk * diffuseColor.rgb * (0.4 + 0.6 * open);`,
      )
      .replace(
        '#include <dithering_fragment>',
        'gl_FragColor = pack(gl_FragColor.rgb, vViewPosition.z, uFocus, uRange);',
      )
  }
  /** The shadow each part throws has to stand up with it. */
  const shadow = new THREE.MeshDepthMaterial()
  shadow.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${POP}`)
      .replace('#include <project_vertex>', PROJECT)
  }
  return { material, shadow, uniforms }
}
