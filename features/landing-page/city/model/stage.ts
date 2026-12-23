import * as THREE from 'three'

import type { createLens } from './lens'
import { createSky, lightAt } from './sky'
import type { SurfaceUniforms } from './surface'

/** Below this the lettering stops being crisp. */
const LEAST = 0.75

/**
 * Give up pixels before frames, a quarter step at a time. If the lowest step is
 * no faster than the first, the display is the limit (some cap at 30), so the
 * pixels come back and stay. Call it with the time since the last frame.
 */
export function createPace(
  renderer: THREE.WebGLRenderer,
  full: number,
  resize: () => void,
) {
  let sharp = full
  let times: number[] = []
  let first = 0
  let settled = false
  renderer.setPixelRatio(full)
  return (ms: number) => {
    if (settled || !ms || ms > 250) return
    times.push(ms)
    if (times.length < 45) return
    // The slowest quarter decides: a steady lower size beats a stutter.
    const slow = times.sort((a, b) => a - b)[33]
    times = []
    if (slow < 20) return
    first ||= slow
    if (sharp > LEAST) sharp = Math.max(LEAST, sharp - 0.25)
    else {
      settled = true
      if (slow < first * 0.85) return
      sharp = full
    }
    renderer.setPixelRatio(sharp)
    resize()
  }
}

/** Sun, sky, haze and reflections, moved together from day (0) through sunset (1) to night (2). */
export function createDaylight(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  toSun: THREE.Vector3,
  surfaces: readonly SurfaceUniforms[],
  lens: ReturnType<typeof createLens>,
) {
  const sun = new THREE.DirectionalLight('#fff', 1)
  sun.castShadow = true
  scene.add(sun, sun.target)
  const sky = createSky(toSun, true)
  scene.add(sky.mesh)
  const fog = new THREE.Fog('#fff', 95, 260)
  scene.fog = fog
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envSky = createSky(toSun)
  const envScene = new THREE.Scene().add(envSky.mesh)
  let env: THREE.WebGLRenderTarget | null = null
  let shown = -1
  let mirrored = -1
  return {
    sun,
    fog,
    set(t: number) {
      if (t === shown) return
      shown = t
      const l = lightAt(t)
      sun.color.copy(l.sun)
      sun.intensity = l.sunPower
      fog.color.copy(l.fog)
      sky.set(t)
      // Reflections are the dear part, so they follow in a dozen steps.
      if (Math.abs(t - mirrored) > 0.085 || t === 0 || t === 1 || t === 2) {
        mirrored = t
        envSky.set(t)
        const next = pmrem.fromScene(envScene, 0, 1, 1000)
        env?.dispose()
        env = next
        scene.environment = next.texture
      }
      scene.environmentIntensity = l.env
      for (const u of surfaces)
        u.uDusk.value = Math.min(1, Math.max(0, (t - 0.25) / 0.75))
      lens.uniforms.print.uExposure.value = l.exposure
      lens.uniforms.print.uBloom.value = 0.03 + Math.min(1, t) * 0.08
    },
    dispose() {
      env?.dispose()
      pmrem.dispose()
      sky.dispose()
      envSky.dispose()
      sun.dispose()
    },
  }
}
