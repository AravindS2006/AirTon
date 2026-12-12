// Shared keys bind callouts to 3D groups. Percentage positions cover static fallback images.
export const components = {
  rear: [
    [
      'camera',
      'Eye camera',
      'A mini-camera would track alignment and capture changes at the surface of the eye.',
      62,
      46,
    ],
    [
      'light',
      'Light and detector',
      'A light source and optical detector would track the reflection from the cornea.',
      37,
      48,
    ],
    [
      'outlet',
      'Air outlet',
      'The recessed opening would direct a brief puff toward the cornea.',
      62,
      57,
    ],
  ],
  inside: [
    [
      'motor',
      'Air pump',
      'The pump would supply air for the measurement. The team still needs to characterize the pulse on a bench.',
      28,
      42,
    ],
    [
      'valve',
      'Valve',
      'The valve would control when air reaches the outlet. Independent shutdown needs physical verification.',
      24,
      49,
    ],
    [
      'pressure',
      'Pressure sensor',
      'This sensor would record the air pulse so the software could compare it with the optical signal.',
      42,
      40,
    ],
    [
      'controller',
      'Timing controller',
      'A dedicated controller would synchronize the signals and block a session if a safety check fails.',
      54,
      40,
    ],
    [
      'host',
      'Application processor',
      'This computer would run the display, organize readings by eye and prepare reports for review.',
      72,
      43,
    ],
    [
      'supply',
      'Protected battery',
      'The power module would support portable use. Battery life and protection still need testing.',
      50,
      32,
    ],
  ],
}
export function callouts(stage, details) {
  let active
  const pins = []
  function select(pin) {
    active = pin
    for (const other of pins) other.setAttribute('aria-pressed', other === pin)
    details.querySelector('strong').textContent = pin.title
    details.querySelector('p').textContent = pin.dataset.info
  }
  for (const [key, items] of Object.entries(components)) {
    for (const [i, [part, title, info, x, y]] of items.entries()) {
      const pin = document.createElement('button')
      pin.type = 'button'
      pin.hidden = true
      pin.className = 'pin'
      pin.dataset.part = part
      pin.dataset.show = key
      pin.dataset.info = info
      pin.title = title
      pin.setAttribute('aria-label', title)
      pin.textContent = i + 1
      pin.style.left = x + '%'
      pin.style.top = y + '%'
      pin.classList.add('pin-' + part)
      pin.onclick = () => select(pin)
      pins.push(pin)
      stage.append(pin)
    }
  }
  details.querySelector('button').onclick = () => {
    const list = pins.filter((p) => p.dataset.show === active.dataset.show)
    select(list[(list.indexOf(active) + 1) % list.length])
  }
  return (key) => {
    details.hidden = !components[key]
    for (const p of pins) p.hidden = p.dataset.show !== key
    if (components[key]) select(pins.find((p) => p.dataset.show === key))
  }
}
