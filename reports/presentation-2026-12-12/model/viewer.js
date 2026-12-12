import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { device } from './device.js'

const views = {
  hero: [0.69, 0.409, 1, 10.2],
  front: [0, 0.11, 1, 9.75],
  rear: [-0.34, 0.24, -1, 10.1],
  side: [1, 0.325, 0.09, 9.6],
  inside: [0.17, 0.198, 1, 10.3],
  layers: [1.5, 0.49, -1, 13.8],
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function shadow() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const c = canvas.getContext('2d')
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, '#081630de')
  g.addColorStop(0.44, '#0b1937a5')
  g.addColorStop(0.52, '#10244852')
  g.addColorStop(0.68, '#1535660a')
  g.addColorStop(0.84, '#10244a00')
  c.fillStyle = g
  c.fillRect(0, 0, 256, 256)
  const m = new T.Mesh(
    new T.PlaneGeometry(7.7, 4.2),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
    }),
  )
  m.rotation.x = -Math.PI / 2
  return m
}

// Demand-driven rendering. Only animate when a view changes or the user spins it.
export function viewer(stage, onManual = () => {}) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 0.1, 90)
  const environment = new T.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = environment.fromScene(room, 0.035).texture
  scene.environmentIntensity = 0.73
  room.dispose()
  environment.dispose()
  const key = new T.DirectionalLight(0xfffaff, 1.16)
  key.position.set(-4, 6, 4)
  const edge = new T.DirectionalLight(0xd6e9ff, 1.33)
  edge.position.set(3, 3, -4)
  const concept = device(),
    floor = shadow()
  scene.add(concept.body, key, edge, floor)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enablePan = false
  controls.maxPolarAngle = Math.PI * 0.72
  controls.minPolarAngle = 0.17
  controls.autoRotateSpeed = 1.4
  controls.minDistance = 5.6
  controls.maxDistance = 45
  let name = 'hero',
    target,
    split = 0,
    goal = 0,
    handle,
    last = 0,
    dirty = true
  function request() {
    if (!handle && stage.clientWidth) handle = requestAnimationFrame(frame)
  }
  function update() {
    dirty = true
    request()
  }
  function choose(key, snap = false) {
    name = key
    const [x, y, z, d] = views[name]
    target = new T.Vector3(x, y, z).setLength(
      d * Math.max(1, 1.416 / camera.aspect),
    )
    goal = key === 'layers' ? 1 : 0
    if (snap || reduced.matches) {
      camera.position.copy(target)
      split = goal
      target = null
      controls.update()
    }
    update()
  }
  function resize() {
    if (!stage.clientWidth || !stage.clientHeight) return
    camera.aspect = stage.clientWidth / stage.clientHeight
    camera.updateProjectionMatrix()
    renderer.setSize(stage.clientWidth, stage.clientHeight)
    choose(name, true)
  }
  function manual() {
    target = null
    controls.autoRotate = false
    onManual()
  }
  controls.addEventListener('start', manual)
  controls.addEventListener('change', update)
  function frame(now) {
    handle = null
    if (!stage.clientWidth) return
    const dt = Math.min(0.075, (now - last) / 1000)
    last = now
    const f = 1 - Math.exp(-7 * dt)
    if (target) {
      // Interpolate on a sphere so travelling from the display to the eyepieces
      // doesn't pass through the model.
      const a = new T.Spherical().setFromVector3(camera.position)
      const b = new T.Spherical().setFromVector3(target)
      a.theta +=
        Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta)) * f
      a.phi += (b.phi - a.phi) * f
      a.radius += (b.radius - a.radius) * f
      camera.position.setFromSpherical(a)
      if (camera.position.distanceTo(target) < 0.006) {
        camera.position.copy(target)
        target = null
      }
      controls.update()
    } else if (controls.autoRotate) controls.update(dt)
    if (split !== goal) {
      split += (goal - split) * f
      if (Math.abs(split - goal) < 0.002) split = goal
      dirty = true
    }
    if (dirty) {
      concept.separate(split, name === 'inside')
      floor.position.set(0, -1.59 - 0.42 * split, -0.04)
      renderer.render(scene, camera)
      stage.querySelectorAll('[data-part]').forEach((pin) => {
        const pos = concept.parts[pin.dataset.part]
          .getWorldPosition(new T.Vector3())
          .project(camera)
        pin.style.left = 50 + pos.x * 50 + '%'
        pin.style.top = 50 - pos.y * 50 + '%'
        pin.hidden =
          stage.dataset.unmarked === 'true' ||
          pin.dataset.show !== name ||
          Math.abs(pos.x) > 0.95 ||
          Math.abs(pos.y) > 0.95 ||
          (name === 'rear' ? camera.position.z > -2 : camera.position.z < 2)
      })
      dirty = false
      stage.classList.add('ready')
    }
    if (target || controls.autoRotate || goal !== split) request()
  }
  stage.append(renderer.domElement)
  resize()
  new ResizeObserver(resize).observe(stage)
  return {
    choose,
    object: concept.body,
    paint(color) {
      concept.recolor(color)
      update()
    },
    spin(on) {
      target = null
      controls.autoRotate = on
      request()
    },
    zoom(amount) {
      manual()
      camera.position.setLength(
        T.MathUtils.clamp(
          camera.position.length() * amount,
          controls.minDistance,
          controls.maxDistance,
        ),
      )
      controls.update()
    },
  }
}
