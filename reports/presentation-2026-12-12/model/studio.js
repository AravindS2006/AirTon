import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { device } from './device.js'
if (location.hash.match(/^#\d+$/))
  document.querySelector('header a').hash = location.hash
const stage = document.querySelector('main')
const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(29, 1, 0.1, 80)
const environment = new T.PMREMGenerator(renderer)
scene.environment = environment.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.83
environment.dispose()
const key = new T.DirectionalLight(0xfffaff, 1.36)
key.position.set(-4, 6, 4)
const edge = new T.DirectionalLight(0xbadfff, 1.55)
edge.position.set(3, 3, -4)
const concept = device()
scene.add(concept, key, edge)
const controls = new OrbitControls(camera, renderer.domElement)
controls.enablePan = false
controls.maxPolarAngle = Math.PI * 0.68
controls.minPolarAngle = 0.25
controls.autoRotateSpeed = 1.6
controls.minDistance = 4
controls.maxDistance = 35
const views = {
  hero: [0.56, 0.32, 1],
  front: [0, 0.055, 1],
  rear: [-0.39, 0.24, -1],
  detail: [-0.26, 0.13, 1],
  side: [1, 0.18, 0.22],
}
let view = 'hero',
  target
function choose(name) {
  view = name
  const distance =
    (name === 'detail' ? 6.8 : 9.25) * Math.max(1, 1.32 / camera.aspect)
  target = new T.Vector3(...views[name]).setLength(distance)
  document
    .querySelectorAll('[data-view]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === name))
}
function resize() {
  camera.aspect = stage.clientWidth / stage.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(stage.clientWidth, stage.clientHeight)
  choose(view)
  camera.position.copy(target)
  controls.update()
}
resize()
stage.append(renderer.domElement)
addEventListener('resize', resize)
const spin = document.querySelector('#spin')
function rotate(on) {
  controls.autoRotate = on
  spin.setAttribute('aria-pressed', on)
  spin.textContent = on ? 'Pause rotation' : 'Auto rotate'
}
function manual() {
  rotate(false)
  target = null
  document
    .querySelectorAll('[data-view]')
    .forEach((b) => b.setAttribute('aria-pressed', false))
}
controls.addEventListener('start', manual)
spin.onclick = () => {
  const on = !controls.autoRotate
  manual()
  rotate(on)
}
document.querySelectorAll('[data-view]').forEach(
  (b) =>
    (b.onclick = () => {
      rotate(false)
      choose(b.dataset.view)
    }),
)
document.querySelectorAll('[data-zoom]').forEach(
  (b) =>
    (b.onclick = () => {
      manual()
      camera.position.setLength(
        T.MathUtils.clamp(
          camera.position.length() * Number(b.dataset.zoom),
          4,
          35,
        ),
      )
      controls.update()
    }),
)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
function draw() {
  renderer.render(scene, camera)
}
controls.addEventListener('change', draw)
draw()
if (document.querySelector('small'))
  document.querySelector('small').textContent =
    'Design concept only · Drag to orbit · Scroll or pinch to zoom'
stage.classList.add('ready')
let last = performance.now()
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  if (target) {
    // Travel along an arc so switching to the back never clips through the shell.
    const a = new T.Spherical().setFromVector3(camera.position),
      b = new T.Spherical().setFromVector3(target)
    const f = reduced.matches ? 1 : 1 - Math.exp(-8 * dt)
    a.theta +=
      Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta)) * f
    a.phi += (b.phi - a.phi) * f
    a.radius += (b.radius - a.radius) * f
    camera.position.setFromSpherical(a)
    if (camera.position.distanceTo(target) < 0.002) {
      camera.position.copy(target)
      target = null
    }
    controls.update()
  } else if (controls.autoRotate) controls.update(dt)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

// Export the same visible enclosure, without studio lights or camera.
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
const save = document.querySelector('#save')
save.hidden = false
save.onclick = async () => {
  save.disabled = true
  try {
    const bytes = await new GLTFExporter().parseAsync(concept, { binary: true })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(
      new Blob([bytes], { type: 'model/gltf-binary' }),
    )
    link.download = 'AirTon-design-concept.glb'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  } finally {
    save.disabled = false
  }
}
