// Original exterior styling study only. All distances use arbitrary scene units.
import * as T from 'three'
import { modules } from './modules.js'
const { sin, cos, PI, abs, exp } = Math
const tau = 2 * PI
const finish = (color, metalness = 0.1, roughness = 0.34, extra = {}) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, ...extra })
const lit = (color) => new T.MeshBasicMaterial({ color })
function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geometry, material)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
function group(parent, name) {
  const g = new T.Group()
  g.name = name
  parent.add(g)
  return g
}
function texture(w, h, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}
// Each section is a superellipse, sampled by radial angle to keep vertices
// evenly distributed along the bridge. Each pair of sections shares normals.
function loft(parent, mat, rings, shape, n = 192) {
  const vertices = [],
    uv = [],
    faces = []
  rings.forEach((params, k) => {
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n
      const [x, y, z, u, v] = shape(params, a)
      vertices.push(x, y, z)
      uv.push(u ?? x / 5 + 0.5, v ?? y / 2 + 0.5)
      if (k) {
        const b = k * n + i,
          c = k * n + ((i + 1) % n)
        faces.push(b - n, b, c, b - n, c, c - n)
      }
    }
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  return mesh(parent, geo, mat)
}
function section(a, w, h, p) {
  const x = cos(a),
    y = sin(a),
    r = (abs(x) ** p + abs(y) ** p) ** (-1 / p)
  return [w * x * r, h * y * r]
}
function visor([w, h, d, bridge = 0], a) {
  const [x, y] = section(a, w, h, 2.64)
  const nose = exp(-((x / 0.48) ** 2)) * Math.max(0, -y) ** 2
  return [x, y + bridge * nose, d - 0.094 * x * x - 0.076 * y * y]
}
function dock([w, h, d], a) {
  const [x, z] = section(a, w, h, 2.8)
  return [x, d, -z]
}
function scaleFace(r, z, bridge = 0.26) {
  return [2.35 * r, 0.9 * r, z, bridge]
}
function sequence(count, fn) {
  return Array.from({ length: count }, (_, i) => fn((i + 1) / count))
}

// Concept display. Its surface follows the same compound curvature as the glass.
function display() {
  return texture(2048, 820, (c, w, h) => {
    c.fillStyle = '#040917'
    c.fillRect(0, 0, w, h)
    const glow = (x, y, r, color) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, color)
      g.addColorStop(1, 'transparent')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    }
    glow(440, 560, 630, '#054aab')
    glow(1680, 465, 640, '#1734b3')
    glow(1260, 120, 550, '#09163d')
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 125; i++) {
      let t = i / 124
      c.strokeStyle =
        'rgba(' +
        Math.round(30 + 90 * t) +
        ', ' +
        Math.round(130 + 100 * t) +
        ',255,' +
        (0.035 + 0.46 * t ** 10) +
        ')'
      c.lineWidth = 1.6
      c.beginPath()
      c.moveTo(0, 320 + t * 180)
      c.bezierCurveTo(460, 225 + 305 * t, 560, 920 - 80 * t, 1100, 585 + 78 * t)
      c.bezierCurveTo(1570, 410 - 36 * t, 1750, 140 + 340 * t, w, 400 - 190 * t)
      c.stroke()
    }
    c.globalCompositeOperation = 'source-over'
    c.textAlign = 'center'
    c.fillStyle = 'white'
    c.font = 'bold 114px Arial'
    c.letterSpacing = '-5px'
    c.fillText('AirTon', w / 2, 436)
    c.strokeStyle = '#c7f6ff'
    c.lineWidth = 7
    c.lineCap = 'round'
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      c.arc(1024, 264, 17 + j * 14, -PI * 0.94 + j * 0.43, PI * 0.4 + j * 0.43)
      c.stroke()
    }
  })
}
function fabric() {
  let seed = 291
  const map = texture(384, 384, (c, w, h) => {
    const a = c.createImageData(w, h)
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        seed = (seed * 16807) % 2147483647
        const v =
          139 +
          70 * cos(((i + j) * PI) / 3) * cos(((i - j) * PI) / 4) +
          (45 * seed) / 2147483647
        a.data.set([v, v, v, 255], (i + j * w) * 4)
      }
    c.putImageData(a, 0, 0)
  })
  map.colorSpace = T.NoColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(8, 3)
  return map
}
export const finishes = {
  cloud: [0xd3dbe6, 0x9baec8, 0x235bef],
  basalt: [0x333947, 0x616b81, 0xe0a874],
  marine: [0x234e85, 0x7693b2, 0x2be1ff],
}
export function device() {
  const body = new T.Group()
  body.name = 'AirTon • form study'
  const shell = finish(0xd3dbe6, 0.28, 0.31),
    silver = finish(0x9baec8, 0.82, 0.24),
    accent = finish(0x235bef, 0.69, 0.23)
  const graphite = finish(0x1a2130, 0.44, 0.33),
    silicone = finish(0x202433, 0.01, 0.66),
    black = finish(0x070b14, 0.32, 0.24),
    glass = finish(0x080e1a, 0.64, 0.13),
    textile = finish(0x313745, 0.04, 0.84, {
      bumpMap: fabric(),
      bumpScale: 0.11,
    })
  const led = lit(0x83edff)
  const lensMat = finish(0x173b76, 0.75, 0.11),
    chrome = finish(0xc1cddc, 0.85, 0.16)
  const docked = group(body, 'Cradle'),
    unit = group(body, 'Monitor')
  const outer = group(unit, 'Curved display'),
    housing = group(unit, 'Pearl body'),
    optics = group(unit, 'Viewing ports'),
    cushion = group(unit, 'Facial surround')
  unit.position.set(0, 0.235, 0.16)
  unit.rotation.x = -0.085
  const disc = (p, m, x, y, z, r, d) => {
    const a = mesh(p, new T.CylinderGeometry(r, r, d, 80), m, x, y, z)
    a.rotation.x = PI / 2
    return a
  }
  const ring = (p, m, x, y, z, r, t) =>
    mesh(p, new T.TorusGeometry(r, t, 12, 96), m, x, y, z)
  const visorShell = (parent, mat, rings) => loft(parent, mat, rings, visor)
  // Rounded front glass with bright-cut metal edge and a continuous isolation seam.
  const panel = finish(0x090e1a, 0.6, 0.15, {
    emissive: 0xffffff,
    emissiveMap: display(),
    emissiveIntensity: 0.93,
  })
  visorShell(outer, panel, [
    scaleFace(0.0001, 1.09),
    ...sequence(20, (t) => scaleFace(t * 0.964, 1.09)),
    scaleFace(0.98, 1.085),
    scaleFace(0.99, 1.071),
    scaleFace(0.998, 1.046),
    scaleFace(1, 1.009),
    scaleFace(1, 0.973),
  ])
  visorShell(outer, black, [
    scaleFace(0.98, 1.002),
    scaleFace(1.01, 1.002),
    scaleFace(1.01, 0.95),
    scaleFace(0.001, 0.95),
  ])
  visorShell(outer, silver, [
    [2.366, 0.912, 0.992, 0.26],
    [2.4, 0.946, 0.985, 0.27],
    [2.426, 0.965, 0.962, 0.27],
    [2.435, 0.974, 0.929, 0.27],
    [2.435, 0.974, 0.872, 0.27],
    [2.402, 0.953, 0.858, 0.27],
  ])
  visorShell(outer, chrome, [
    [2.394, 0.939, 0.989, 0.27],
    [2.404, 0.949, 0.985, 0.27],
  ])
  visorShell(housing, graphite, [
    [2.27, 0.825, 0.817, 0.27],
    [2.296, 0.869, 0.855, 0.27],
    [2.426, 0.967, 0.856, 0.27],
    [2.426, 0.967, 0.78, 0.29],
  ])
  const cavity = graphite.clone()
  cavity.side = T.DoubleSide
  visorShell(housing, cavity, [
    [2.27, 0.825, 0.817, 0.27],
    [2.248, 0.821, -0.325, 0.51],
    ...sequence(16, (t) => [2.248 * (1 - t), 0.821 * (1 - t), -0.326, 0.51]),
  ])
  const parts = modules(unit, {
    group,
    finish,
    mesh,
    disc,
    ring,
    graphite,
    silver,
    chrome,
    black,
    led,
  })
  visorShell(housing, shell, [
    [2.398, 0.948, 0.84, 0.27],
    [2.429, 0.973, 0.836, 0.27],
    [2.457, 0.992, 0.816, 0.28],
    [2.478, 1, 0.772, 0.28],
    [2.49, 1.009, 0.69, 0.29],
    [2.497, 1.014, 0.39, 0.32],
    [2.494, 1.012, 0.08, 0.38],
    [2.48, 1.004, -0.12, 0.45],
    [2.453, 0.99, -0.235, 0.49],
    [2.414, 0.967, -0.296, 0.51],
    [2.349, 0.93, -0.34, 0.52],
  ])
  visorShell(housing, silver, [
    [2.398, 0.958, -0.303, 0.51],
    [2.38, 0.946, -0.35, 0.52],
    [2.358, 0.936, -0.374, 0.52],
    [2.319, 0.918, -0.395, 0.52],
  ])
  visorShell(housing, graphite, [
    [2.325, 0.92, -0.376, 0.52],
    [2.313, 0.913, -0.41, 0.52],
    [2.271, 0.897, -0.445, 0.52],
    ...sequence(16, (t) => [2.271 * (1 - t), 0.897 * (1 - t), -0.445, 0.52]),
  ])
  // Ribbed side wheel and twin rows of fine speaker-like perforations.
  for (const s of [-1, 1]) {
    const axis = group(housing, 'Side detail')
    axis.position.set(s * 2.48, 0.045, -0.293)
    axis.rotation.y = (s * PI) / 2
    disc(axis, black, 0, 0, 0.008, 0.269, 0.046)
    disc(axis, accent, 0, 0, 0.04, 0.244, 0.035)
    disc(axis, silver, 0, 0, 0.103, 0.222, 0.119)
    ring(axis, chrome, 0, 0, 0.16, 0.21, 0.01)
    disc(axis, graphite, 0, 0, 0.165, 0.183, 0.009)
    ring(axis, accent, 0, 0, 0.172, 0.128, 0.009)
    for (let j = 0; j < 2; j++) {
      const bar = mesh(
        axis,
        new T.BoxGeometry(0.017, 0.112, 0.005),
        led,
        0,
        0,
        0.172,
      )
      bar.rotation.z = (j * PI) / 2
    }
    const knurl = loft(
      axis,
      silver,
      [[0.058], [0.156]],
      ([z], a) => {
        const r = 0.224 + 0.004 * cos(72 * a)
        return [r * cos(a), r * sin(a), z]
      },
      432,
    )
    knurl.material.side = T.DoubleSide
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * 0.056
      const h = 1.012 * (1 - (abs(1.54 + x) / 2.495) ** 2.64) ** (1 / 2.64)
      const hole = disc(
        housing,
        graphite,
        s * (1.54 + x),
        h - 0.005,
        0.12 - 0.094 * (1.54 + x) ** 2,
        0.017,
        0.014,
      )
      hole.rotation.set(
        0.05,
        0,
        -s * Math.atan(((1.54 + x) / 2.495) ** 1.64 * 0.51),
      )
    }
  }
  // Tapered cushions wrap around both ports with an interruption for the nose.
  visorShell(cushion, silicone, [
    [2.285, 0.89, -0.415, 0.55],
    [2.31, 0.914, -0.48, 0.55],
    [2.307, 0.915, -0.526, 0.59],
    [2.275, 0.888, -0.586, 0.61],
    [1.98, 0.63, -0.56, 0.64],
  ])
  visorShell(cushion, textile, [
    [2.235, 0.87, -0.5, 0.58],
    [2.284, 0.916, -0.546, 0.6],
    [2.313, 0.951, -0.63, 0.63],
    [2.303, 0.95, -0.73, 0.66],
    [2.276, 0.923, -0.814, 0.7],
    [2.205, 0.859, -0.881, 0.78],
    [2.121, 0.783, -0.898, 0.8],
    [2.043, 0.716, -0.871, 0.8],
    [1.974, 0.659, -0.811, 0.79],
    [1.922, 0.626, -0.729, 0.75],
    [1.927, 0.627, -0.62, 0.7],
    [1.969, 0.661, -0.487, 0.62],
    [1.884, 0.59, -0.455, 0.57],
  ])
  for (const s of [-1, 1]) {
    const eye = group(optics, 'Camera, illumination and pneumatic outlet')
    eye.position.set(1.025 * s, 0.024, -0.551)
    eye.rotation.y = PI + 0.192 * s
    const mount = group(eye, 'Camera board')
    mesh(
      mount,
      new T.BoxGeometry(0.704, 0.704, 0.04),
      finish(0x063f45, 0.24, 0.31),
      0,
      0,
      -0.155,
    )
    for (const x of [-0.29, 0.29])
      for (const y of [-0.29, 0.29])
        disc(mount, silver, x, y, -0.177, 0.033, 0.018)
    mesh(mount, new T.BoxGeometry(0.32, 0.32, 0.034), graphite, 0, 0, -0.185)
    for (let i = 0; i < 8; i++)
      mesh(
        mount,
        new T.BoxGeometry(0.028, 0.082, 0.016),
        finish(0xffc06f, 0.54, 0.4),
        -0.165 + 0.047 * i,
        0.274,
        -0.18,
      )
    disc(eye, graphite, 0, 0, -0.07, 0.31, 0.15)
    for (let i = 0; i < 3; i++)
      disc(eye, silver, 0, 0, -0.11 + 0.04 * i, 0.328, 0.019)
    disc(eye, black, 0, 0, 0.035, 0.566, 0.12)
    ring(eye, graphite, 0, 0, 0.091, 0.523, 0.044)
    ring(eye, silver, 0, 0, 0.118, 0.466, 0.012)
    disc(eye, glass, 0, 0, 0.1, 0.452, 0.037)
    ring(eye, accent, 0, 0, 0.116, 0.386, 0.014)
    ring(eye, lensMat, 0, 0, 0.117, 0.355, 0.016)
    const camera = group(eye, 'Imaging lens')
    camera.position.set(0, 0.094, 0.024)
    disc(camera, graphite, 0, 0, 0.1, 0.282, 0.069)
    ring(camera, chrome, 0, 0, 0.138, 0.257, 0.01)
    const lens = mesh(
      camera,
      new T.SphereGeometry(0.247, 64, 32),
      lensMat,
      0,
      0,
      0.124,
    )
    lens.scale.z = 0.26
    disc(camera, glass, 0, 0, 0.19, 0.156, 0.024)
    ring(camera, black, 0, 0, 0.203, 0.15, 0.011)
    const dome = mesh(
      camera,
      new T.SphereGeometry(0.139, 48, 32),
      finish(0x071431, 0.75, 0.09),
      0,
      0,
      0.203,
    )
    dome.scale.z = 0.27
    disc(camera, led, -0.054, 0.05, 0.242, 0.015, 0.005)
    const outlet = group(eye, 'Air outlet')
    outlet.position.set(0, -0.27, 0.148)
    disc(outlet, graphite, 0, 0, 0.005, 0.124, 0.066)
    disc(outlet, chrome, 0, 0, 0.053, 0.096, 0.077)
    disc(outlet, black, 0, 0, 0.095, 0.061, 0.009)
    ring(outlet, silver, 0, 0, 0.095, 0.075, 0.011)
    for (const side of [-1, 1]) {
      const light = group(eye, 'Illumination and detector')
      light.position.set(0.316 * side, -0.087, 0.135)
      disc(light, graphite, 0, 0, 0, 0.064, 0.064)
      ring(light, chrome, 0, 0, 0.035, 0.05, 0.006)
      disc(light, side > 0 ? led : lensMat, 0, 0, 0.036, 0.042, 0.006)
      if (s === 1 && side === 1) parts.light = light
    }
    if (s === -1) {
      parts.camera = camera
      parts.outlet = outlet
    }
  }
  // Shallow oval cradle with milled vertical ribs and a luminous front marker.
  docked.position.set(0, -0.96, -0.04)
  loft(
    docked,
    silicone,
    [
      [0.001, 0.001, -0.18],
      [1.8, 1.025, -0.18],
      [2.096, 1.16, -0.17],
      [2.181, 1.215, -0.14],
      [2.206, 1.23, -0.107],
      [2.219, 1.243, -0.04],
      [2.221, 1.248, 0.012],
    ],
    dock,
  )
  const foot = loft(
    docked,
    shell,
    [
      [0.001, 0.001, 0.012],
      [1.88, 0.92, 0.012],
      [2.22, 1.25, 0.012],
      [2.26, 1.287, 0.001],
      [2.287, 1.303, -0.032],
      [2.293, 1.311, -0.094],
      [2.293, 1.311, -0.39],
      [2.305, 1.319, -0.438],
      [2.29, 1.306, -0.48],
      [2.246, 1.28, -0.516],
      [2.188, 1.24, -0.529],
      [0.001, 0.001, -0.529],
    ],
    dock,
  )
  const positions = foot.geometry.attributes.position,
    values = []
  for (let i = 0; i < positions.count; i++) {
    const occlusion = i < 384 ? 0.34 : i < 576 ? 0.87 : 1
    values.push(occlusion, occlusion, occlusion)
  }
  foot.geometry.setAttribute('color', new T.Float32BufferAttribute(values, 3))
  foot.material = shell.clone()
  foot.material.vertexColors = true
  loft(
    docked,
    shell,
    [[-0.101], [-0.116], [-0.415], [-0.426]],
    ([y], a) => {
      const r = 0.006 * cos(212 * a) + 0.002
      return dock([2.307 + r, 1.322 + r, y], a)
    },
    1484,
  )
  loft(
    docked,
    silver,
    [
      [2.217, 1.254, -0.511],
      [2.211, 1.247, -0.564],
      [2.183, 1.231, -0.58],
      [0.001, 0.001, -0.58],
    ],
    dock,
  )
  loft(
    docked,
    silicone,
    [
      [2.07, 1.18, -0.573],
      [2.05, 1.15, -0.62],
      [0.001, 0.001, -0.62],
    ],
    dock,
  )
  loft(
    docked,
    silicone,
    [
      [0.001, 0.001, 0.19],
      [1.4, 0.76, 0.19],
      [1.73, 0.85, 0.16],
      [1.851, 0.9, 0.12],
      [1.9, 0.92, 0.008],
    ],
    dock,
  )
  mesh(
    docked,
    new T.CapsuleGeometry(0.039, 0.48, 5, 32),
    graphite,
    0,
    -0.265,
    1.332,
  ).rotation.z = PI / 2
  mesh(
    docked,
    new T.CapsuleGeometry(0.014, 0.372, 4, 24),
    led,
    0,
    -0.265,
    1.365,
  ).rotation.z = PI / 2
  function recolor(name) {
    ;[shell, silver, accent].forEach((m, i) =>
      m.color.setHex(finishes[name][i]),
    )
    foot.material.color.copy(shell.color)
  }
  function separate(t, inside) {
    outer.visible = !inside
    parts.rack.position.z = inside ? 0.48 : 0

    outer.position.z = 1.04 * t
    optics.position.z = -0.72 * t
    cushion.position.z = -1.52 * t
    unit.position.y = 0.235 + 0.45 * t
    docked.position.y = -0.96 - 0.42 * t
  }
  return { body, recolor, separate, parts }
}
