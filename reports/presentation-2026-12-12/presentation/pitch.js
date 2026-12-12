import { callouts } from '../model/parts.js'
import trace from '../trace.json'
const $ = (s) => document.querySelector(s)
const slides = Array.from(document.querySelectorAll('section'))
const dialog = $('dialog'),
  stage = $('.stage')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const number = (n) => String(n).padStart(2, '0')
let index = 0,
  playing = false,
  timer,
  studio,
  initializing,
  view,
  cues = []
const panel = $('.part'),
  annotate = callouts(stage, panel)
function product(key) {
  view = key
  $('.product-stage').hidden = !key
  if (!key) return
  if (key === 'hero') $('#turn').firstChild.textContent = 'Turn it around '
  const slot = $('section.active .part-slot')
  stage.dataset.unmarked = String(!slot)
  if (slot) slot.append(panel)
  annotate(key)
  stage.querySelector('img').src = 'images/' + key + '.webp'
  if (studio) studio.choose(key)
  if (!initializing) {
    initializing = import('../model/viewer.js')
      .then(({ viewer }) => {
        studio = viewer(stage)
        studio.choose(view || 'hero', true)
      })
      .catch(
        () =>
          ($('#gesture').textContent =
            'Static concept view · WebGL unavailable'),
      )
  }
}
$('#turn').onclick = () => {
  const side = view === 'hero' ? 'rear' : 'hero'
  $('#turn').firstChild.textContent =
    side === 'rear' ? 'Show display ' : 'Turn it around '
  stage.querySelector('img').src = 'images/' + side + '.webp'
  view = side
  studio?.choose(view)
  stage.querySelectorAll('.pin').forEach((b) => (b.hidden = true))
}
const steps = slides.map((slide, i) => {
  const el = document.createElement('button')
  el.title = number(i + 1) + '  ' + slide.dataset.name
  el.ariaLabel = el.title
  el.onclick = () => go(i)
  $('.rail').append(el)
  return el
})
function playback(on) {
  clearTimeout(timer)
  cues.forEach(clearTimeout)
  cues = []
  playing = on
  $('#play').textContent = on ? 'Pause' : 'Play'
  $('#play').setAttribute('aria-pressed', on)
  if (!on) return
  // A hands-free pass through the same controls a presenter can operate.
  const slide = slides[index]
  const cue = (seconds, fn) => cues.push(setTimeout(fn, seconds * 1000))
  if (slide.matches('.schedule') && !$('#days').classList.contains('planned'))
    cue(3, () => $('#plan').click())
  if (slide.matches('.reveal')) cue(5, () => $('#turn').click())
  const nextPart = slide.querySelector('.part button')
  const parts = stage.querySelectorAll(
    '[data-show="' + slide.dataset.view + '"]',
  ).length
  if (nextPart)
    for (let n = 1; n < parts; n++) cue(5 * n, () => nextPart.click())
  if (slide.matches('.records')) {
    cue(4, () => inspect(3))
    cue(8, () => inspect(5))
  }
  timer = setTimeout(
    () => {
      if (index === slides.length - 1) playback(false)
      else go(index + 1)
    },
    Math.max(12000, 5000 * parts),
  )
}
function go(n) {
  index = Math.max(0, Math.min(n, slides.length - 1))
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', index === i)
    steps[i].classList.toggle('past', i < index)
    steps[i].setAttribute('aria-current', index === i)
  })
  const slide = slides[index]
  $('output').textContent = number(index + 1) + ' / ' + slides.length
  $('#prev').disabled = index === 0
  $('#next').disabled = index === slides.length - 1
  history.replaceState(null, '', '#' + (index + 1))
  $('.model-link').hash = location.hash
  document.title = 'AirTon · ' + slide.dataset.name
  product(slide.dataset.view)
  if (slide.matches('.records')) inspect(2)
  if (slide.contains($('#wave')) && !reduced.matches) replay()
  if (playing) playback(true)
}
const fromHash = () => go((parseInt(location.hash.slice(1), 10) || 1) - 1)
addEventListener('hashchange', fromHash)
$('#prev').onclick = () => go(index - 1)
$('#next').onclick = $('#start').onclick = () => go(index + 1)
$('#play').onclick = () => {
  if (!playing && index === slides.length - 1) go(0)
  playback(!playing)
}
$('#full').hidden = !document.fullscreenEnabled
$('#full').onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
$('#close').onclick = () => dialog.close()
function openDialog(title) {
  playback(false)
  const content = $('dialog div')
  const heading = document.createElement('h3')
  heading.textContent = title
  content.replaceChildren(heading)
  dialog.showModal()
  return content
}
$('#notes').onclick = () =>
  openDialog(slides[index].dataset.name).append(
    slides[index].querySelector('aside').textContent,
  )
$('#overview').onclick = () => {
  const content = openDialog('All slides')
  slides.forEach((s, i) => {
    const item = document.createElement('button')
    item.textContent = number(i + 1) + '  ·  ' + s.dataset.name
    item.onclick = () => {
      dialog.close()
      go(i)
    }
    content.append(item)
  })
}
addEventListener('keydown', (e) => {
  if (dialog.open || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === ' ' && e.target.matches('a,button')) return
  const action = {
    ArrowRight: 'next',
    ' ': 'next',
    ArrowLeft: 'prev',
    o: 'overview',
    n: 'notes',
    a: 'play',
    f: 'full',
  }[e.key.length === 1 ? e.key.toLowerCase() : e.key]
  if (action) {
    e.preventDefault()
    $('#' + action).click()
  }
  if (e.key === 'Home') go(0)
  if (e.key === 'End') go(slides.length - 1)
})
let start
$('main').ontouchstart = (e) =>
  (start = e.target.closest('.stage') ? null : e.touches[0])
$('main').ontouchend = (e) => {
  if (!start) return
  const dx = e.changedTouches[0].clientX - start.clientX
  if (
    Math.abs(dx) > 55 &&
    Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.clientY)
  )
    go(index - Math.sign(dx))
}
$('#days').innerHTML = [10, 7, 17, 7, 17, 7, 17, 10]
  .map((hr, i) => {
    const visit = i === 0 || i === 7
    return (
      '<div class="' +
      (visit ? 'visit' : 'home') +
      '" style="--delay:' +
      i * 55 +
      'ms;--angle:' +
      hr * 30 +
      'deg"><span>' +
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'][i] +
      '</span><i></i><span class="time">' +
      (visit ? 'Clinic' : number(hr) + ':00') +
      '</span></div>'
    )
  })
  .join('')
$('#plan').onclick = function () {
  const on = $('#days').classList.toggle('planned')
  this.textContent = on ? 'Show clinic visits only' : 'Add home checks'
  this.setAttribute('aria-pressed', on)
}
const attempts = samples.filter((r) => r.eye === 'OS')
function inspect(i) {
  const r = attempts[i]
  $('#reading').textContent =
    'Left eye · ' +
    r.time +
    ' UTC · ' +
    (r.value === null
      ? 'Blink detected. No pressure estimate.'
      : r.value.toFixed(2) + ' mmHg · Accepted')
  $('#attempts')
    .querySelectorAll('button')
    .forEach((b, j) => b.setAttribute('aria-pressed', i === j))
}
attempts.forEach((r, i) => {
  const b = document.createElement('button')
  b.innerHTML =
    '<span>' +
    r.time +
    '</span><b>' +
    (r.value === null ? 'Blink' : r.value.toFixed(2)) +
    '</b><span>' +
    (r.value === null ? 'No estimate' : 'mmHg') +
    '</span>'
  b.classList.toggle('missed', r.value === null)
  b.onclick = () => inspect(i)
  $('#attempts').append(b)
})
inspect(2)
const d = trace.map(
  (row) =>
    'M' +
    row
      .map((v, i) => (i * 650) / (row.length - 1) + ',' + (311 - 284 * v))
      .join(' L'),
)
$('#grid').innerHTML = Array.from(
  { length: 9 },
  (_, i) =>
    '<path d="M' +
    i * 81.25 +
    ' 12v307"/><text stroke="none" y="348" x="' +
    i * 81.25 +
    '" text-anchor="middle">' +
    i * 4 +
    '</text>',
).join('')
$('#curves').innerHTML =
  '<path fill="url(#tint)" stroke="none" d="' +
  d[0] +
  ' L650 318H0Z"/><path d="' +
  d[0] +
  '"/><path d="' +
  d[1] +
  '"/>'
function replay() {
  $('#curves').animate(
    [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }],
    3600,
  )
  $('#cursor').animate(
    [
      { opacity: 1, transform: 'translateX(0)' },
      { opacity: 1, transform: 'translateX(650px)' },
    ],
    3600,
  )
}
$('#replay').onclick = replay
fromHash()
