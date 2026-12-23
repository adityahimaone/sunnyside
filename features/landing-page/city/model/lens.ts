import * as THREE from 'three'

/**
 * The camera lens: shallow focus (what makes a big scene read as a small
 * model), light bleeding from bright signs, and the final print grade.
 */
const VERTEX = `varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`

/**
 * The scene is stored in four bytes a sample: colour as sqrt(c / (1 + max(c))),
 * blur in alpha. Multisampling then averages values the eye can see, so a
 * glowing letter keeps a smooth edge, and no separate depth image is needed.
 */
export const PACK = /* glsl */ `
vec4 pack(vec3 c, float away, float focus, float range) {
  c = sqrt(max(c, 0.0) / (1.0 + max(c.r, max(c.g, c.b))));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  float off = away - focus;
  return vec4(c, clamp((abs(off) - range) / range * (off < 0.0 ? 1.25 : 0.62), 0.0, 1.0));
}`
const UNPACK = `vec3 unpack(vec3 c) {
  c *= c;
  return c / max(0.03, 1.0 - max(c.r, max(c.g, c.b)));
}`

const HALVE = `varying vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uTexel;
uniform bool uPacked;
${UNPACK}
vec4 tap(float x, float y) {
  vec4 c = texture2D(tMap, vUv + uTexel * vec2(x, y));
  return uPacked ? vec4(unpack(c.rgb), c.a) : c;
}
void main() {
  vec4 m = tap(0.0, 0.0);
  vec4 a = tap(-1.0, -1.0), b = tap(1.0, -1.0), c = tap(-1.0, 1.0), d = tap(1.0, 1.0);
  vec3 sum = m.rgb * 4.0 + a.rgb + b.rgb + c.rgb + d.rgb;
  // The sharpest neighbour wins, or a wire thinner than a pixel breaks up.
  gl_FragColor = vec4(min(sum / 8.0, vec3(12.0)), min(m.a, min(min(a.a, b.a), min(c.a, d.a))));
}`

const GROW = `varying vec2 vUv;
uniform sampler2D tMap;
uniform sampler2D tAdd;
uniform vec2 uTexel;
void main() {
  // Four reads between pixels blur as well as nine on them.
  vec3 c = texture2D(tMap, vUv + uTexel * vec2(-0.5, -0.5)).rgb
    + texture2D(tMap, vUv + uTexel * vec2(0.5, -0.5)).rgb
    + texture2D(tMap, vUv + uTexel * vec2(-0.5, 0.5)).rgb
    + texture2D(tMap, vUv + uTexel * vec2(0.5, 0.5)).rgb;
  gl_FragColor = vec4(c / 4.0 * 0.62 + texture2D(tAdd, vUv).rgb * 0.38, 1.0);
}`

const FOCUS = `varying vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uTexel;
uniform float uAperture;
void main() {
  vec4 here = texture2D(tMap, vUv);
  float own = here.a;
  if (own < 0.004) {
    gl_FragColor = vec4(here.rgb, 0.0);
    return;
  }
  vec3 sum = here.rgb;
  float weight = 1.0;
  for (int i = 1; i < 12; i++) {
    float r = sqrt(float(i) / 12.0);
    float a = float(i) * 2.399963;
    vec2 at = vUv + vec2(cos(a), sin(a)) * r * uAperture * uTexel;
    vec4 there = texture2D(tMap, at);
    float c = there.a;
    // Sharp things must not smear into the blur behind them.
    float w = smoothstep(r - 0.12, r + 0.12, max(min(own, c + 0.15), c * step(own, c)));
    sum += there.rgb * w;
    weight += w;
  }
  gl_FragColor = vec4(sum / weight, own);
}`

const PRINT = `varying vec2 vUv;
uniform sampler2D tMap;
uniform sampler2D tFocus;
uniform sampler2D tBloom;
uniform float uBloom, uExposure, uDusk, uLens;
${UNPACK}
// The shoulder of Khronos PBR Neutral, without its toe: that one takes the
// smallest channel away, which turned cobalt electric and tangerine red. A
// little of it stays, to undo the sheen that greys strong paint.
vec3 neutral(vec3 c) {
  c -= min(c.r, min(c.g, c.b)) * 0.18 * (1.0 - smoothstep(0.05, 0.4, min(c.r, min(c.g, c.b))));
  float peak = max(c.r, max(c.g, c.b));
  if (peak < 0.76) return c;
  float d = 0.24;
  float np = 1.0 - d * d / (peak + d - 0.76);
  c *= np / peak;
  float g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0);
  return mix(c, vec3(np), g);
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 c = unpack(texture2D(tMap, vUv).rgb);
  vec4 f = texture2D(tFocus, vUv);
  c = mix(c, f.rgb, smoothstep(0.02, 0.22, f.a) * uLens);
  c = mix(c, texture2D(tBloom, vUv).rgb, uBloom);
  c *= uExposure;
  float edge = length((vUv - 0.5) * vec2(1.0, 0.85));
  c *= 1.0 - smoothstep(0.42, 0.85, edge) * 0.14;
  c = neutral(c);
  // Print grade: warm lights, cool shadows, a touch of contrast.
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c += mix(vec3(-0.004, 0.0, 0.012), vec3(0.012, 0.004, -0.012), smoothstep(0.05, 0.6, l));
  c = max(c, 0.0);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  // A little more bite: light papers lift, cobalt and tangerine deepen.
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.26);
  float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = clamp(mix(vec3(grey), c, 1.08), 0.0, 1.0);
  // Ink on paper is never quite black.
  c = mix(vec3(0.03, 0.032, 0.06), vec3(1.0), c);
  c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`

const LEVELS = 4

export function createLens(samples = 4) {
  const target = (scene = false) =>
    new THREE.WebGLRenderTarget(1, 1, {
      type: scene ? THREE.UnsignedByteType : THREE.HalfFloatType,
      samples: scene ? samples : 0,
      depthBuffer: scene,
      resolveDepthBuffer: false,
    })
  const main = target(true)
  const down = Array.from({ length: LEVELS }, () => target())
  const up = Array.from({ length: LEVELS - 1 }, () => target())
  const focus = target()
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2))
  quad.frustumCulled = false
  const scene = new THREE.Scene().add(quad)
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const pass = (
    fragmentShader: string,
    uniforms: Record<string, THREE.IUniform>,
  ) =>
    new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader,
      uniforms,
      depthTest: false,
      depthWrite: false,
    })
  const texel = () => ({ value: new THREE.Vector2() })
  const halve = pass(HALVE, {
    tMap: { value: null },
    uTexel: texel(),
    uPacked: { value: true },
  })
  const grow = pass(GROW, {
    tMap: { value: null },
    tAdd: { value: null },
    uTexel: texel(),
  })
  const blur = pass(FOCUS, {
    tMap: { value: null },
    uTexel: texel(),
    uAperture: { value: 9 },
  })
  const print = pass(PRINT, {
    tMap: { value: main.texture },
    tFocus: { value: focus.texture },
    tBloom: { value: up[1].texture },
    uBloom: { value: 0.04 },
    uExposure: { value: 1 },
    uDusk: { value: 0 },
    uLens: { value: 1 },
  })

  const run = (
    renderer: THREE.WebGLRenderer,
    material: THREE.ShaderMaterial,
    to: THREE.WebGLRenderTarget | null,
  ) => {
    quad.material = material
    renderer.setRenderTarget(to)
    renderer.render(scene, camera)
  }

  return {
    uniforms: { blur: blur.uniforms, print: print.uniforms },
    setSize(w: number, h: number) {
      main.setSize(w, h)
      down.forEach((t, i) =>
        t.setSize(
          Math.max(1, Math.round(w / 2 ** (i + 1))),
          Math.max(1, Math.round(h / 2 ** (i + 1))),
        ),
      )
      up.forEach((t, i) => t.setSize(down[i].width, down[i].height))
      focus.setSize(down[0].width, down[0].height)
      blur.uniforms.uAperture.value = (h / 900) * 5.5
    },
    render(
      renderer: THREE.WebGLRenderer,
      view: THREE.Scene,
      lens: THREE.PerspectiveCamera,
    ) {
      renderer.setRenderTarget(main)
      renderer.render(view, lens)
      let from = main
      for (const to of down) {
        halve.uniforms.tMap.value = from.texture
        halve.uniforms.uPacked.value = from === main
        halve.uniforms.uTexel.value.set(1 / from.width, 1 / from.height)
        run(renderer, halve, to)
        from = to
      }
      // The glow is soft enough to stop at a quarter of the picture's size.
      for (let i = LEVELS - 2; i >= 1; i--) {
        grow.uniforms.tMap.value = from.texture
        grow.uniforms.tAdd.value = down[i].texture
        grow.uniforms.uTexel.value.set(1 / from.width, 1 / from.height)
        run(renderer, grow, up[i])
        from = up[i]
      }
      blur.uniforms.tMap.value = down[0].texture
      blur.uniforms.uTexel.value.set(1 / focus.width, 1 / focus.height)
      run(renderer, blur, focus)
      run(renderer, print, null)
    },
    dispose() {
      for (const t of [main, focus, ...down, ...up]) t.dispose()
      for (const m of [halve, grow, blur, print]) m.dispose()
      quad.geometry.dispose()
    },
  }
}
