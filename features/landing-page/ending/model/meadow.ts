import * as THREE from 'three'

import type { Stage } from '../../machines/model/stage'
import { mix } from '../../obi/maths'
import type { MorningPile } from './morning-pile'

/**
 * The ground the name stands on: a low rise with grass, flowers and two
 * butterflies. All the grass is one draw; the graphics card bends it. Metres.
 */
export type Meadow = {
  /** 0 before dawn, 1 in the sun. */
  light: (dawn: number) => void
  /** Where a hand is over the ground, or nowhere. */
  hand: (x: number | null, z?: number) => void
  dispose: () => void
}
const PRESSED = 26
const FRONT = 0.56
const dice = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 11.7) * 43758.5453
  return v - Math.floor(v)
}
/** Flat where things stand and roll, and falling away behind. */
const height = (x: number, z: number) =>
  z > -0.45
    ? 0
    : -0.2 * Math.min(0.5, (z + 0.45) ** 2) +
      0.018 * Math.sin(x * 2.1) * (-z - 0.45)

const wind = (back: number) => /* glsl */ `
uniform float uTime;
uniform vec3 uHand;
uniform vec4 uPressed[${PRESSED}];
attribute vec4 aSpot;
attribute vec4 aLook;
varying vec3 vTint;
varying float vUp;
varying float vShade;
varying float vWarm;
varying float vFar;
void main() {
  float turn = aSpot.w;
  float tall = aLook.x;
  mat2 spin = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
  vec3 p = position;
  float up = p.y;
  p.xz = spin * p.xz * (uv.y > 0.5 ? aLook.x * 9.0 : 1.0);
  vec2 at = aSpot.xz;
  // Slow waves from the left, and a small shiver of its own.
  float gust = sin(at.x * 1.7 - uTime * 1.25 + at.y * 0.9) * 0.5 + 0.5;
  float sway = 0.1 + gust * gust * 0.42 + sin(uTime * 3.1 + aLook.y * 6.28) * 0.05;
  vec2 lean = vec2(sway, sin(uTime * 0.9 + aLook.y * 9.0) * 0.05);
  // It parts for a hand.
  vec2 off = at - uHand.xy;
  float near = 1.0 - smoothstep(0.0, 0.34, length(off));
  lean += normalize(off + 1e-4) * near * uHand.z * 1.25;
  float flat_ = 0.0;
  for (int i = 0; i < ${PRESSED}; i++) {
    vec4 c = uPressed[i];
    if (c.w <= 0.0) continue;
    vec2 away = at - c.xy;
    float d = length(away);
    float under = 1.0 - smoothstep(c.z * 0.55, c.z * 1.25, d);
    lean += away / max(d, 1e-3) * under * c.w * 0.9;
    flat_ = max(flat_, under * c.w);
  }
  float bend = min(1.35, length(lean));
  vec2 dir = lean / max(bend, 1e-3);
  float h = up * tall * (1.0 - flat_ * 0.72);
  // Along an arc, so a bent blade is not a longer one.
  float a = bend * up;
  p.y = h * (1.0 - a * a * 0.3);
  p.xz += dir * h * a * 0.72;
  vec3 w = vec3(aSpot.x + p.x, aSpot.y + p.y, aSpot.z + p.z);
  vUp = up;
  vTint = color;
  vShade = aLook.z;
  vWarm = aLook.w + gust * 0.16 * up;
  vFar = smoothstep(-0.2, ${back.toFixed(2)}, at.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`
const PAINT = /* glsl */ `
uniform float uDawn;
varying vec3 vTint;
varying float vUp;
varying float vShade;
varying float vWarm;
varying float vFar;
void main() {
  vec3 root = vec3(0.105, 0.30, 0.165);
  vec3 blade = mix(vec3(0.225, 0.565, 0.265), vec3(0.42, 0.66, 0.33), vWarm);
  vec3 tip = mix(vec3(0.50, 0.75, 0.40), vec3(0.86, 0.84, 0.47), vWarm);
  vec3 c = mix(root, blade, smoothstep(0.0, 0.5, vUp));
  c = mix(c, tip, smoothstep(0.5, 1.0, vUp));
  c = mix(c, vTint, step(0.001, vTint.b));
  c *= mix(0.46, 1.0, vShade + (1.0 - vShade) * vUp * 0.6);
  // Further off it melts into the painted hills.
  c = mix(c, vec3(0.39, 0.62, 0.42), vFar * 0.72);
  c = mix(c * vec3(0.10, 0.14, 0.34) + vec3(0.004, 0.006, 0.022), c, uDawn);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`

export function growMeadow(
  stage: Stage,
  {
    half,
    small,
    letters,
    pile,
  }: {
    half: number
    small: boolean
    /** Points along the strokes, where the letters stand. */
    letters: Float32Array
    pile: MorningPile
  },
): Meadow {
  const { scene, keep } = stage
  const wide = half + 0.5
  /** On a tall screen the ground is seen further up. */
  const BACK = small ? -2.3 : -1.15
  // The feet of the letters: only what is near the ground.
  const feet: number[] = []
  for (let i = 0; i < letters.length; i += 2)
    if (letters[i + 1] < 0.12) feet.push(letters[i])
  const footing = (x: number) => {
    let d = Infinity
    for (const f of feet) d = Math.min(d, Math.abs(f - x))
    return d
  }

  /* ── The earth ── */
  const [nx, nz] = [48, 20]
  const earth = keep(
    new THREE.PlaneGeometry(wide * 2, FRONT + 0.5 - BACK, nx, nz)
      .rotateX(-Math.PI / 2)
      .translate(0, 0, (FRONT + 0.5 + BACK) / 2),
  )
  const spots = earth.getAttribute('position') as THREE.BufferAttribute
  const paint = new Float32Array(spots.count * 3)
  const [deep, sage, pale] = ['#5fa873', '#7fc98a', '#a8c8a0'].map(
    (c) => new THREE.Color(c),
  )
  const c = new THREE.Color()
  for (let i = 0; i < spots.count; i++) {
    const [x, z] = [spots.getX(i), spots.getZ(i)]
    spots.setY(i, height(x, z))
    const patch =
      0.5 + 0.5 * Math.sin(x * 3.1 + z * 5) * Math.sin(x * 1.3 - z * 3)
    c.copy(deep).lerp(sage, 0.35 + patch * 0.5)
    c.lerp(pale, Math.max(0, Math.min(1, (-0.3 - z) / 0.8)) * 0.9)
    paint.set([c.r, c.g, c.b], i * 3)
  }
  earth.setAttribute('color', new THREE.BufferAttribute(paint, 3))
  earth.computeVertexNormals()
  const soil = keep(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  const ground = new THREE.Mesh(earth, soil)
  ground.receiveShadow = true
  scene.add(ground)

  /* ── Grass ── */
  const uniforms = {
    uTime: { value: 0 },
    uDawn: { value: 1 },
    uHand: { value: new THREE.Vector3(9, 9, 0) },
    uPressed: {
      value: Array.from({ length: PRESSED }, () => new THREE.Vector4()),
    },
  }
  const green = keep(
    new THREE.ShaderMaterial({
      vertexShader: wind(BACK),
      fragmentShader: PAINT,
      uniforms,
      vertexColors: true,
      side: THREE.DoubleSide,
    }),
  )
  const plant = (
    shape: THREE.BufferGeometry,
    many: number,
    put: (i: number) => { x: number; z: number; tall: number; warm: number },
  ) => {
    const g = keep(new THREE.InstancedBufferGeometry())
    g.index = shape.index
    for (const name of ['position', 'uv', 'color'])
      g.setAttribute(name, shape.getAttribute(name))
    const spot = new Float32Array(many * 4)
    const look = new Float32Array(many * 4)
    for (let i = 0; i < many; i++) {
      const { x, z, tall, warm } = put(i)
      const near =
        Math.max(0, 1 - footing(x) / 0.16) * Math.max(0, 1 - Math.abs(z) / 0.24)
      spot.set([x, height(x, z) - 0.004, z, dice(i + 0.4) * 6.283], i * 4)
      look.set([tall, dice(i + 0.7), 1 - near * 0.85, warm], i * 4)
    }
    g.setAttribute('aSpot', new THREE.InstancedBufferAttribute(spot, 4))
    g.setAttribute('aLook', new THREE.InstancedBufferAttribute(look, 4))
    g.instanceCount = many
    const mesh = new THREE.Mesh(g, green)
    mesh.frustumCulled = false
    scene.add(mesh)
  }
  const blade = new THREE.BufferGeometry()
  blade.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [-0.0062, 0, 0, 0.0062, 0, 0, -0.0046, 0.52, 0, 0.0046, 0.52, 0, 0, 1, 0],
      3,
    ),
  )
  blade.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(new Array(10).fill(0), 2),
  )
  blade.setAttribute(
    'color',
    new THREE.Float32BufferAttribute(new Array(15).fill(0), 3),
  )
  blade.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4])
  plant(blade, small ? 2800 : 6000, (i) => {
    // Thick at the feet of the letters, thin in front of them.
    const close = i % 5 < 2
    const x = close
      ? feet[Math.floor(dice(i) * feet.length)] + (dice(i + 0.1) - 0.5) * 0.36
      : (dice(i) * 2 - 1) * wide
    const z = close
      ? (dice(i + 0.2) - 0.42) * 0.42
      : mix(BACK, FRONT, dice(i + 0.2) ** 0.8)
    const patch = 0.5 + 0.5 * Math.sin(x * 4.1 + z * 6) * Math.sin(x * 1.9)
    return {
      x,
      z,
      tall:
        (close ? 0.085 : 0.058) *
        (0.6 + dice(i + 0.3) * 0.7 + patch * 0.35) *
        (z > 0.3 ? 0.72 : 1),
      warm: 0.15 + patch * 0.5 + Math.max(0, x / half) * 0.25,
    }
  })

  /* ── Flowers: a stem, five petals and a heart ── */
  const flower = (petal: string, heart: string) => {
    const position = [-0.002, 0, 0, 0.002, 0, 0, 0, 0.94, 0]
    const color = [0, 0, 0, 0, 0, 0, 0, 0, 0]
    const uv = [0, 0, 0, 0, 0, 0]
    const add = (points: number[][], paint: THREE.Color) => {
      for (const p of points) {
        position.push(...p)
        color.push(paint.r, paint.g, Math.max(0.01, paint.b))
        uv.push(0, 1)
      }
    }
    const [a, b] = [new THREE.Color(petal), new THREE.Color(heart)]
    // Tipped towards the reader.
    const at = (r: number, t: number, lift = 0) => [
      Math.cos(t) * r,
      0.95 + Math.sin(t) * r * 5.2 + lift,
      0.012 - Math.sin(t) * r * 0.45,
    ]
    for (let k = 0; k < 5; k++) {
      const t = (k / 5) * Math.PI * 2 + 0.3
      add([at(0.002, t), at(0.0185, t - 0.44), at(0.0185, t + 0.44)], a)
      add([at(0.0185, t - 0.44), at(0.0235, t), at(0.0185, t + 0.44)], a)
    }
    for (let k = 0; k < 6; k++) {
      const t = (k / 6) * Math.PI * 2
      add(
        [
          at(0, 0, 0.004),
          at(0.0072, t, 0.004),
          at(0.0072, t + 1.05, 0.004),
        ].map(([x, y, z]) => [x, y, z + 0.004]),
        b,
      )
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(color, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    return g
  }
  const bloom = (seed: number) => (i: number) => {
    // In small companies, never alone.
    const group = Math.floor(i / 5) + seed
    const x =
      (dice(group) * 2 - 1) * (half - 0.05) + (dice(i + seed) - 0.5) * 0.34
    const z =
      mix(-0.42, 0.42, dice(group + 0.5)) + (dice(i + seed + 0.3) - 0.5) * 0.16
    return { x, z, tall: 0.1 + dice(i + seed + 0.6) * 0.04, warm: 0.4 }
  }
  plant(flower('#fffaf0', '#ffc531'), small ? 20 : 55, bloom(3))
  plant(flower('#ffd23f', '#ff8a3c'), small ? 10 : 30, bloom(90))

  /* ── Two butterflies ── */
  const wing = new THREE.Shape()
  wing.moveTo(0, -0.012)
  wing.bezierCurveTo(0.03, -0.05, 0.05, -0.02, 0.034, 0.002)
  wing.bezierCurveTo(0.078, 0.012, 0.062, 0.066, 0, 0.018)
  const wings = keep(
    new THREE.InstancedMesh(
      keep(new THREE.ShapeGeometry(wing, 5).rotateX(-Math.PI / 2)),
      keep(
        new THREE.MeshStandardMaterial({
          roughness: 0.7,
          side: THREE.DoubleSide,
        }),
      ),
      4,
    ),
  )
  wings.frustumCulled = false
  scene.add(wings)
  const flyers = [
    {
      at: new THREE.Vector3(-0.9, 0.5, 0.35),
      t: 0,
      tone: '#ff8a4c',
      home: -0.8,
    },
    {
      at: new THREE.Vector3(0.7, 0.6, 0.4),
      t: 40,
      tone: '#6f8cf0',
      home: 0.75,
    },
  ]
  flyers.forEach(({ tone }, i) => {
    for (const s of [0, 1]) wings.setColorAt(i * 2 + s, new THREE.Color(tone))
  })
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const e = new THREE.Euler()
  const size = new THREE.Vector3()
  const aim = new THREE.Vector3()

  /* ── Time ── */
  let clock = 0
  /** A screen that cannot keep up gets grass that stands still. */
  let frames = 0
  let spent = 0
  let tired = false
  let idle = 0
  let push = 0
  let there = false
  stage.each((dt) => {
    idle += dt
    if (!tired && ++frames > 40) {
      spent += dt
      if (frames === 130) {
        tired = spent / 90 > 0.034
        frames = spent = 0
      }
    }
    // It comes to rest when nobody has been here for a while.
    const breeze = tired ? 0 : Math.max(0, Math.min(1, (22 - idle) / 3))
    push = mix(push, there ? 1 : 0, 1 - Math.exp(-dt * 6))
    uniforms.uHand.value.z = push
    let settling = false
    for (let i = 0; i < PRESSED; i++) {
      const on = i < pile.count && pile.state[i] > 0
      const v = uniforms.uPressed.value[i]
      const n = i * 3
      const low = on && pile.at[n + 1] < pile.radii[i] * 1.5 ? 1 : 0
      // Grass gives way at once and stands up slowly.
      const next = mix(v.w, low, 1 - Math.exp(-dt * (low ? 18 : 2.2)))
      if (Math.abs(next - v.w) > 0.002) settling = true
      if (low) v.set(pile.at[n], pile.at[n + 2], pile.radii[i], next)
      else v.w = next < 0.01 ? 0 : next
    }
    if (breeze <= 0 && !settling && push < 0.01) return false
    clock += dt * Math.max(0.15, breeze)
    uniforms.uTime.value = clock
    flyers.forEach((fly, i) => {
      fly.t += dt * breeze
      const t = fly.t
      aim.set(
        fly.home + Math.sin(t * 0.33) * 0.7 + Math.sin(t * 1.1) * 0.12,
        0.36 + Math.sin(t * 0.7) * 0.2 + Math.sin(t * 2.3) * 0.045,
        0.36 + Math.cos(t * 0.4) * 0.1,
      )
      const near = Math.hypot(fly.at.x - uniforms.uHand.value.x, fly.at.y - 0.3)
      if (there && near < 0.4) fly.home = fly.at.x > 0 ? -1 : 1
      const [x, z] = [fly.at.x, fly.at.z]
      fly.at.lerp(aim, 1 - Math.exp(-dt * 1.7))
      const heading = Math.atan2(fly.at.x - x, fly.at.z - z + 1e-5) + Math.PI
      const beat = Math.sin(t * 21) * 0.85 + 0.25
      for (const s of [0, 1]) {
        q.setFromEuler(e.set(0.5, heading * 0.4, s ? -beat : beat, 'YXZ'))
        m.compose(fly.at, q, size.set(s ? -1 : 1, 1, 1))
        wings.setMatrixAt(i * 2 + s, m)
      }
    })
    wings.instanceMatrix.needsUpdate = true
    // Moving, but nothing here throws a shadow.
    return 'calm'
  })

  const night = new THREE.Color('#27336e')
  const day = new THREE.Color('#ffffff')
  return {
    light(dawn) {
      if (uniforms.uDawn.value === dawn) return
      uniforms.uDawn.value = dawn
      soil.color.copy(night).lerp(day, dawn)
      wings.visible = dawn > 0.9
      stage.wake()
    },
    hand(x, z = 0.2) {
      there = x !== null
      idle = 0
      if (x !== null) uniforms.uHand.value.set(x, z, push)
      stage.wake()
    },
    dispose() {
      blade.dispose()
    },
  }
}
