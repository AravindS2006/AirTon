import { callouts } from './parts.js'
import { viewer } from './viewer.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
const $ = (s) => document.querySelector(s)
for (const a of document.querySelectorAll('header a'))
  if (location.hash) a.hash = location.hash
const stage = $('.stage'),
  save = $('#save'),
  spin = $('#spin')
const chapters = {
  hero: [
    'The monitor',
    'A portable, dual-eye concept for checking eye pressure at home under a doctor’s care.',
  ],
  front: [
    'The display',
    'A curved glass face gives the patient a place to check session status before and after a reading.',
  ],
  rear: [
    'Eye cameras',
    'Select a number to explore the proposed sensing system.',
  ],
  side: [
    'The controls',
    'A textured dial would give patients a tactile way to move through prompts.',
  ],
  inside: [
    'Inside AirTon',
    'Explore the proposed pressure, control and power modules.',
  ],
  layers: [
    'The layers',
    'See how the display, body, viewing ports and soft surround fit together above the cradle.',
  ],
}
const annotate = callouts(stage, $('.part'))
let app,
  finish = 'cloud'
function spinning(on) {
  spin.setAttribute('aria-pressed', on)
  spin.title = spin.ariaLabel = on ? 'Pause rotation' : 'Rotate automatically'
}
function change(key) {
  annotate(key)
  document
    .querySelectorAll('[data-view]')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === key))
  $('h1').textContent = chapters[key][0]
  $('#caption').textContent = chapters[key][1]
  stage.querySelector('img').src = '../presentation/images/' + key + '.webp'
  if (app) {
    app.spin(false)
    spinning(false)
    app.choose(key)
  }
}
document
  .querySelectorAll('[data-view]')
  .forEach((b) => (b.onclick = () => change(b.dataset.view)))
try {
  app = viewer(stage, () => spinning(false))
  document.body.classList.add('live')
} catch (error) {
  console.warn('WebGL unavailable. Showing product photos.', error)
  $('#hint').textContent = 'Static views · Enable WebGL for 3D'
}
spin.onclick = () => {
  const on = spin.getAttribute('aria-pressed') !== 'true'
  app.spin(on)
  spinning(on)
}
document.querySelectorAll('[data-color]').forEach(
  (b) =>
    (b.onclick = () => {
      finish = b.dataset.color
      app.paint(finish)
      $('#finish').textContent = b.title
      document
        .querySelectorAll('[data-color]')
        .forEach((c) => c.setAttribute('aria-pressed', c === b))
    }),
)
document
  .querySelectorAll('[data-zoom]')
  .forEach((b) => (b.onclick = () => app.zoom(+b.dataset.zoom)))
save.onclick = async () => {
  save.disabled = true
  try {
    const bytes = await new GLTFExporter().parseAsync(app.object, {
      binary: true,
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(
      new Blob([bytes], { type: 'model/gltf-binary' }),
    )
    link.download = 'AirTon-' + finish + '.glb'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  } finally {
    save.disabled = false
  }
}
// A link from a product slide opens the same part of the device.
const initialView = { '#6': 'rear', '#7': 'inside', '#12': 'layers' }[
  location.hash
]
if (initialView) {
  change(initialView)
  app?.choose(initialView, true)
}
