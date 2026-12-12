// Industrial design study. Coordinates describe visual proportions only.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function device() {
  const body = new T.Group(),
    head = new T.Group()
  body.add(head)
  head.position.y = 0.48
  head.rotation.x = -0.11
  const finish = (color, metalness = 0.1, roughness = 0.36) =>
    new T.MeshStandardMaterial({ color, metalness, roughness })
  const ceramic = finish(0xc6cfdc),
    rim = finish(0x94a3b5, 0.84, 0.26),
    rubber = finish(0x192332, 0.15, 0.52),
    glass = finish(0x071321, 0.56, 0.17),
    dark = finish(0x030913, 0.35, 0.26),
    blue = finish(0x0863aa, 0.6, 0.22),
    light = new T.MeshBasicMaterial({ color: 0x52e4ff })
  function mesh(parent, geo, mat, x, y, z) {
    const m = new T.Mesh(geo, mat)
    m.position.set(x, y, z)
    parent.add(m)
    return m
  }
  const box = (p, m, x, y, z, w, h, d, r) =>
    mesh(p, new RoundedBoxGeometry(w, h, d, 8, r), m, x, y, z)
  function disc(p, m, x, y, z, r, d) {
    const s = mesh(p, new T.CylinderGeometry(r, r, d, 96), m, x, y, z)
    s.rotation.x = Math.PI / 2
    return s
  }
  const ring = (p, m, x, y, z, r, t) =>
    mesh(p, new T.TorusGeometry(r, t, 16, 96), m, x, y, z)
  function decal(p, x, y, z, w, h, draw, back = false) {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = Math.round((1024 * h) / w)
    draw(canvas.getContext('2d'), canvas.height)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    const plate = mesh(
      p,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map, transparent: true }),
      x,
      y,
      z,
    )
    if (back) plate.rotation.y = Math.PI
  }
  // Weighted foot, floating plinth and neck
  box(body, rubber, 0, -1.37, 0, 3.32, 0.16, 2.04, 0.08)
  box(body, rim, 0, -1.27, 0, 3.55, 0.18, 2.25, 0.09)
  box(body, ceramic, 0, -1.1, 0, 3.58, 0.36, 2.28, 0.17)
  box(body, glass, 0, -1.08, 1.14, 0.57, 0.064, 0.02, 0.01)
  box(body, light, 0, -1.08, 1.153, 0.42, 0.026, 0.01, 0.005)
  box(body, rim, 0, -0.73, -0.16, 1.57, 0.88, 1.23, 0.28)
  box(body, rubber, 0, -0.53, -0.16, 1.77, 0.43, 1.38, 0.21)
  // Wraparound shell and visor
  box(head, ceramic, 0, 0, -0.15, 4.26, 2.19, 2.25, 0.65)
  box(head, rim, 0, 0, 0.48, 4.19, 2.12, 1.14, 0.56)
  box(head, rubber, 0, 0, 0.54, 4.13, 2.06, 1.09, 0.54)
  box(head, glass, 0, 0, 0.62, 4.06, 2, 1.01, 0.5)
  for (const x of [-0.984, 0.984]) {
    const eye = new T.Group()
    head.add(eye)
    eye.position.set(x, 0.01, 1.115)
    disc(eye, rubber, 0, 0, 0, 0.803, 0.075)
    ring(eye, rim, 0, 0, 0.04, 0.755, 0.044)
    disc(eye, dark, 0, 0, 0.065, 0.722, 0.08)
    ring(eye, rubber, 0, 0, 0.1, 0.647, 0.065)
    ring(eye, blue, 0, 0, 0.125, 0.579, 0.022)
    ring(eye, light, 0, 0, 0.139, 0.557, 0.009)
    disc(eye, glass, 0, 0, 0.127, 0.534, 0.046)
    for (let i = 0; i < 72; i++) {
      const a = (i * Math.PI) / 36
      const tick = mesh(
        eye,
        new T.BoxGeometry(0.009, i % 6 ? 0.025 : 0.051, 0.006),
        i % 6 ? rim : light,
        0.484 * Math.sin(a),
        0.484 * Math.cos(a),
        0.152,
      )
      tick.rotation.z = -a
    }
    ring(eye, rim, 0, 0, 0.153, 0.402, 0.015)
    ring(eye, blue, 0, 0, 0.165, 0.357, 0.028)
    const lens = mesh(
      eye,
      new T.SphereGeometry(0.35, 64, 32),
      finish(0x052951, 0.63, 0.105),
      0,
      0,
      0.158,
    )
    lens.scale.z = 0.32
    disc(eye, dark, 0, 0, 0.257, 0.177, 0.009)
    ring(eye, blue, 0, 0, 0.262, 0.172, 0.006)
    const glint = disc(eye, light, -0.11, 0.109, 0.272, 0.034, 0.005)
    glint.scale.x = 1.5
    disc(eye, ceramic, -0.049, 0.14, 0.272, 0.013, 0.005)
  }
  for (const y of [-0.086, 0, 0.086])
    disc(head, y === 0 ? light : rim, 0, y, 1.13, 0.022, 0.016)
  decal(head, 0, 0.658, 1.127, 0.58, 0.19, (c) => {
    c.fillStyle = '#edf8ff'
    c.font = 'bold 275px Arial'
    c.textAlign = 'center'
    c.fillText('AirTon', 512, 270)
  })
  // Rear display and inset control
  box(head, rim, 0, 0.12, -1.24, 2.49, 1.42, 0.21, 0.1)
  box(head, glass, 0, 0.12, -1.29, 2.43, 1.36, 0.155, 0.077)
  decal(
    head,
    0,
    0.12,
    -1.37,
    2.24,
    1.21,
    (c, h) => {
      c.fillStyle = '#fff'
      c.font = 'bold 54px Arial'
      c.fillText('AirTon', 50, 83)
      c.fillStyle = '#65edff'
      c.font = '36px Arial'
      c.fillText('DEMO', 850, 80)
      c.strokeStyle = '#56dbfa'
      c.lineWidth = 9
      for (const x of [211, 810]) {
        c.beginPath()
        c.arc(x, 275, 105, 0, Math.PI * 2)
        c.stroke()
        c.beginPath()
        c.arc(x, 275, 27, 0, Math.PI * 2)
        c.fill()
      }
      c.textAlign = 'center'
      c.fillStyle = '#fff'
      c.font = '48px Arial'
      c.fillText('Alignment preview', 512, h - 43)
    },
    true,
  )
  box(head, rubber, 0, 1.09, 0, 0.89, 0.075, 0.43, 0.037)
  box(head, rim, 0, 1.127, 0, 0.83, 0.06, 0.38, 0.03)
  box(head, light, 0, 1.159, 0, 0.25, 0.006, 0.033, 0.003)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 4; i++) {
        const hole = disc(
          head,
          rubber,
          2.13 * s,
          -0.35 + i * 0.074,
          -0.49 + j * 0.089,
          0.021,
          0.012,
        )
        hole.rotation.set(0, 0, Math.PI / 2)
      }
    const badge = new T.Group()
    head.add(badge)
    badge.position.set(s * 2.13, 0.2, -0.145)
    badge.rotation.y = (s * Math.PI) / 2
    ring(badge, rim, 0, 0, 0, 0.146, 0.012)
    ring(badge, blue, 0, 0, 0.003, 0.09, 0.017)
    disc(badge, blue, 0, 0, 0.004, 0.04, 0.01)
  }
  return body
}
