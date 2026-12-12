const $ = (selector) => document.querySelector(selector)
const slides = [...document.querySelectorAll('section')]
const dialog = $('dialog')
let current = 0
function show(n) {
  current = Math.max(0, Math.min(slides.length - 1, n))
  slides.forEach((s, i) => s.classList.toggle('active', i === current))
  $('output').textContent = current + 1 + ' / ' + slides.length
  $('progress').max = slides.length
  $('progress').value = current + 1
  $('#prev').disabled = !current
  $('#next').disabled = current === slides.length - 1
  history.replaceState(null, '', '#' + (current + 1))
  document
    .querySelectorAll('a[href^="../model/"]')
    .forEach((a) => (a.hash = location.hash))
  document.title = 'AirTon · ' + slides[current].dataset.name
  if (
    slides[current].contains($('#eye')) &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    puff()
}
function fromHash() {
  show((parseInt(location.hash.slice(1), 10) || 1) - 1)
}
addEventListener('hashchange', fromHash)
$('#prev').onclick = () => show(current - 1)
$('#next').onclick = () => show(current + 1)
$('#full').onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
$('#full').hidden = !document.fullscreenEnabled
$('dialog>button').onclick = () => dialog.close()
$('#notes').onclick = () => {
  $('dialog div').textContent =
    slides[current].querySelector('aside').textContent
  dialog.showModal()
}
$('#overview').onclick = () => {
  $('dialog div').replaceChildren(
    ...slides.map((slide, i) => {
      const b = document.createElement('button')
      b.textContent = i + 1 + '   ' + slide.dataset.name
      b.onclick = () => {
        dialog.close()
        show(i)
      }
      return b
    }),
  )
  dialog.showModal()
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
    f: 'full',
  }[e.key]
  if (action) {
    e.preventDefault()
    $('#' + action).click()
  }
  if (e.key === 'Home') show(0)
  if (e.key === 'End') show(slides.length - 1)
})
let start
$('main').ontouchstart = (e) => (start = e.touches[0])
$('main').ontouchend = (e) => {
  const dx = e.changedTouches[0].clientX - start.clientX
  if (
    Math.abs(dx) > 55 &&
    Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.clientY)
  )
    show(current - Math.sign(dx))
}
$('.days').innerHTML = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon']
  .map(
    (day, i) =>
      '<div>' +
      day +
      '<i></i><span>' +
      (i === 0 || i === 7 ? 'Clinic' : 'Home') +
      '</span></div>',
  )
  .join('')
$('#plan').onclick = function () {
  const on = $('.days').classList.toggle('planned')
  this.textContent = on ? 'Show clinic visits only' : 'Show home checks'
  this.setAttribute('aria-pressed', on)
}
let animation
function puff() {
  cancelAnimationFrame(animation)
  const start = performance.now()
  function step(now) {
    const t = Math.min(1, (now - start) / 2300)
    const amplitude = Math.sin(t * Math.PI) ** 4
    const x = 132 + 24 * amplitude,
      control = 134 + 22 * amplitude
    $('#cornea').setAttribute(
      'd',
      'M194 115 Q' +
        control +
        ' 169 ' +
        x +
        ' 210 L' +
        x +
        ' 250 Q' +
        control +
        ' 291 194 345',
    )
    $('#wind').style.opacity = amplitude
    $('#wind').setAttribute('transform', 'translate(' + amplitude * 34 + ' 0)')
    if (t < 1) animation = requestAnimationFrame(step)
  }
  animation = requestAnimationFrame(step)
}
$('#puff').onclick = puff
function sample(clear) {
  const row = samples[clear ? 7 : 5]
  $('#sample').innerHTML =
    '<div>Left eye · ' +
    row.time +
    ' UTC</div><b>' +
    (row.value ?? 'Blink') +
    '</b><span>' +
    (row.value ? 'mmHg' : 'No estimate') +
    '</span>'
  $('#compare').textContent = clear
    ? 'Show the blink'
    : 'Compare a clear sample'
  $('#compare').onclick = () => sample(!clear)
}
sample(false)
$('#report').innerHTML =
  '<table><tr><th>mmHg</th>' +
  Array.from({ length: 6 }, (_, i) => '<th>Try ' + (i + 1) + '</th>').join('') +
  '</tr>' +
  ['OD', 'OS']
    .map(
      (eye) =>
        '<tr><th>' +
        (eye === 'OD' ? 'Right' : 'Left') +
        '</th>' +
        samples
          .filter((r) => r.eye === eye)
          .map((r) =>
            r.value === null
              ? '<td class="missed">Blink</td>'
              : '<td>' + r.value.toFixed(2) + '</td>',
          )
          .join('') +
        '</tr>',
    )
    .join('') +
  '</table>'

// Radial illustration with seeded fibres so the iris stays consistent on reload.
const ctx = $('canvas').getContext('2d')
ctx.translate(540, 540)
let seed = 462
function random() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}
function circle(radius, fill) {
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, 2 * Math.PI)
  ctx.fill()
}
const gradient = ctx.createRadialGradient(0, 0, 160, 0, 0, 521)
;['#061840', '#03bac9', '#1276c6', '#004595', '#041435'].forEach((c, i) =>
  gradient.addColorStop(i / 4, c),
)
circle(521, gradient)
for (let i = 0; i < 9000; i++) {
  ctx.rotate(random() * 6.28)
  ctx.strokeStyle = ['#95feff44', '#01153266', '#3295ff77', '#cbffff55'][i % 4]
  ctx.lineWidth = random() * 3
  ctx.beginPath()
  const r = 148 + random() * 210
  ctx.moveTo(r, 0)
  ctx.quadraticCurveTo(325, random() * 65 - 32, 375 + random() * 138, 0)
  ctx.stroke()
}
circle(177, '#001432')
circle(161, '#02091c')
ctx.translate(-92, -103)
circle(50, '#ffffffef')
ctx.translate(86, -20)
circle(16, 'white')
fromHash()
