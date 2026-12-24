import * as THREE from 'three'

import { PACK } from './lens'

/** Late-morning sun, and the ten minutes after it has gone. */
/** What you see: the cobalt field, open at the horizon, then a warm evening. */
const DAY = {
  top: '#a6c1ea',
  low: '#fbdfae',
  ground: '#f2dfc2',
  sun: '#ffeecb',
  sunPower: 3,
  env: 1.32,
  fog: '#e3dfda',
  exposure: 0.66,
}
const DUSK = {
  top: '#f08f94',
  low: '#ffcf8e',
  ground: '#2340b2',
  sun: '#ff9250',
  sunPower: 1.8,
  env: 1,
  fog: '#c9a9cf',
  exposure: 0.82,
}
/** Sunnyside after dark is the page's royal, not black. */
const NIGHT = {
  top: '#2841c2',
  low: '#4460da',
  ground: '#1c2a78',
  sun: '#a9b8ff',
  sunPower: 0.3,
  env: 0.16,
  fog: '#2e4ad8',
  exposure: 0.92,
}
/** What lights the paint: near white, so cream stays cream under a blue sky. */
const LAMP = {
  top: ['#eaf0ff', '#efe0e6', '#7f92f0'],
  low: ['#fff4dd', '#ffe3c2', '#8fa3f2'],
  ground: ['#c3cbe6', '#d3bdb8', '#5062c4'],
} as const

/** The hour: 0 is day, 1 sunset, 2 night, and anything between. */
const between = <T>(
  t: number,
  keys: readonly [T, T, T],
  blend: (a: T, b: T, t: number) => T,
) => (t <= 1 ? blend(keys[0], keys[1], t) : blend(keys[1], keys[2], t - 1))
const tint = (t: number, a: string, b: string, c: string) =>
  between(
    t,
    [new THREE.Color(a), new THREE.Color(b), new THREE.Color(c)],
    (x, y, u) => x.clone().lerp(y, u),
  )
const level = (t: number, a: number, b: number, c: number) =>
  between(t, [a, b, c], (x, y, u) => x + (y - x) * u)

export const lightAt = (t: number) => ({
  sun: tint(t, DAY.sun, DUSK.sun, NIGHT.sun),
  sunPower: level(t, DAY.sunPower, DUSK.sunPower, NIGHT.sunPower),
  env: level(t, DAY.env, DUSK.env, NIGHT.env),
  fog: tint(t, DAY.fog, DUSK.fog, NIGHT.fog),
  exposure: level(t, DAY.exposure, DUSK.exposure, NIGHT.exposure),
})

/** The sky you see, and the same sky as the light everything reflects. */
export function createSky(sunDirection: THREE.Vector3, packed = false) {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uLow: { value: new THREE.Color() },
    uGround: { value: new THREE.Color() },
    uSunColor: { value: new THREE.Color() },
    uSun: { value: sunDirection.clone().normalize() },
    uDusk: { value: 0 },
    uNight: { value: 0 },
    uPack: { value: packed },
  }
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms,
    vertexShader: `varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        // Always the furthest thing, however far the hills are.
        gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.0)).xyww;
      }`,
    fragmentShader: `varying vec3 vDir;
      uniform vec3 uTop, uLow, uGround, uSunColor, uSun;
      uniform float uDusk, uNight;
      uniform bool uPack;
      ${PACK}
      void main() {
        vec3 d = normalize(vDir);
        float up = clamp(d.y, 0.0, 1.0);
        vec3 c = mix(uLow, uTop, pow(up, mix(0.55, 0.42, uDusk)));
        float s = max(0.0, dot(d, uSun));
        c += uSunColor * (pow(s, 24.0) * 0.5 + pow(s, 400.0) * 5.0) * (1.0 - uDusk * 0.92);
        c = mix(c, uGround, smoothstep(0.02, -0.12, d.y));
        // The visible sky keeps an afterglow; reflections do not need it.
        if (uPack) {
          // By day the whole gradient lies in the little sky over the hills,
          // by way of cream: blue straight into peach goes grey.
          vec3 warm = mix(uLow, vec3(1.0, 0.93, 0.8) * uLow.r, smoothstep(0.02, 0.1, d.y) * 0.6);
          c = mix(c, mix(warm, uTop, smoothstep(0.03, 0.165, d.y)), 1.0 - uDusk);
          c = mix(c, vec3(1.0, 0.56, 0.3), exp(-up * 7.0) * 0.25 * uDusk * (1.0 - uNight));
          // A cream moon, cut from the same paper.
          float moon = distance(d, normalize(vec3(-0.17, 0.082, -1.0)));
          c = mix(c, vec3(0.98, 0.9, 0.72), (1.0 - smoothstep(0.0265, 0.028, moon)) * uNight);
          c += vec3(0.1, 0.12, 0.3) * exp(-moon * 16.0) * uNight;
        }
        gl_FragColor = uPack ? pack(c, 1e5, 0.0, 1.0) : vec4(c, 1.0);
      }`,
  })
  const geometry = new THREE.SphereGeometry(1, 48, 24)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.scale.setScalar(480)
  mesh.frustumCulled = false
  // Drawn last, so it only fills what the town leaves open.
  mesh.renderOrder = 2
  const set = (t: number) => {
    const { uTop, uLow, uGround } = uniforms
    const of = (key: 'top' | 'low' | 'ground') =>
      packed
        ? tint(t, DAY[key], DUSK[key], NIGHT[key])
        : tint(t, LAMP[key][0], LAMP[key][1], LAMP[key][2])
    uTop.value.copy(of('top'))
    uLow.value.copy(of('low'))
    uGround.value.copy(of('ground'))
    uniforms.uSunColor.value.copy(tint(t, DAY.sun, DUSK.sun, NIGHT.sun))
    uniforms.uDusk.value = Math.min(1, t)
    uniforms.uNight.value = Math.max(0, t - 1)
    // The sky is light already: the exposure is for paint.
    if (packed)
      for (const c of [uTop, uLow, uGround])
        c.value.multiplyScalar(0.92 / lightAt(t).exposure)
  }
  return {
    mesh,
    set,
    dispose: () => {
      geometry.dispose()
      material.dispose()
    },
  }
}
