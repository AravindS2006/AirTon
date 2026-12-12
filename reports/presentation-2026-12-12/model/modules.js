// Illustrative blocks for the subsystem categories in hardware/bom-planning.md.
// No dimensions, working circuit, exposure settings or pneumatic specifications.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function modules(
  unit,
  { group, finish, mesh, disc, ring, graphite, silver, chrome, black, led },
) {
  const rack = group(unit, 'Concept modules')
  const gold = finish(0xf4b35b, 0.68, 0.3),
    board = finish(0x064b55, 0.28, 0.34)
  const porcelain = finish(0xd7e2e9, 0.29, 0.27),
    metal = finish(0x879cba, 0.67, 0.32)
  const blue = finish(0x3878ef, 0.25, 0.31),
    amber = finish(0xf38838, 0.3, 0.27)
  const box = (p, m, x, y, z, w, h, d, r = 0.012) =>
    mesh(p, new RoundedBoxGeometry(w, h, d, 2, r), m, x, y, z)
  function tube(p, m, r, pts) {
    const path = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)))
    return mesh(p, new T.TubeGeometry(path, 36, r, 10, false), m)
  }
  function ic(p, x, y, w, h) {
    const chip = group(p, 'Processor')
    chip.position.set(x, y, 0.05)
    box(chip, black, 0, 0, 0, w, h, 0.094)
    box(chip, graphite, 0, 0, 0.05, w * 0.73, h * 0.73, 0.015)
    disc(chip, gold, -w * 0.27, h * 0.26, 0.061, 0.011, 0.007)
    for (let s of [-1, 1]) {
      for (let j = 0; j < 10; j++) {
        const t = j / 10 - 0.45
        box(
          chip,
          silver,
          w * t,
          s * (h / 2 + 0.023),
          -0.028,
          0.014,
          0.058,
          0.022,
          0,
        )
        box(
          chip,
          silver,
          s * (w / 2 + 0.023),
          h * t,
          -0.028,
          0.058,
          0.014,
          0.022,
          0,
        )
      }
    }
    return chip
  }
  function pcb(p, w, h) {
    box(p, board, 0, 0, -0.042, w, h, 0.084, 0.042)
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        disc(
          p,
          chrome,
          s * (w / 2 - 0.096),
          t * (h / 2 - 0.096),
          0.014,
          0.048,
          0.03,
        )
        box(
          p,
          graphite,
          s * (w / 2 - 0.096),
          t * (h / 2 - 0.096),
          0.031,
          0.063,
          0.012,
          0.005,
          0,
        ).rotation.z = 0.77
      }
      for (let i = 0; i < 12; i++) {
        const x = (i - 5.5) * 0.053
        box(p, gold, x, s * (h / 2 - 0.052), 0.002, 0.027, 0.064, 0.006, 0)
      }
    }
  }
  // Illustrated application and safety controllers on distinct boards.
  const logic = group(rack, 'Application host')
  logic.position.set(1.34, 0.036, 0.113)
  logic.rotation.y = 0.249
  pcb(logic, 1.31, 1.14)
  const host = ic(logic, 0.155, 0.132, 0.49, 0.46)
  ic(logic, -0.355, 0.19, 0.227, 0.292)
  for (let s = 0; s < 3; s++) {
    box(logic, metal, -0.393 + s * 0.314, -0.294, 0.052, 0.241, 0.143, 0.085)
    for (let j = 0; j < 4; j++)
      box(logic, gold, 0.442, -0.186 - j * 0.074, 0.034, 0.148, 0.036, 0.065)
  }
  box(logic, porcelain, 0.528, 0.148, 0.053, 0.066, 0.343, 0.092)
  const timing = group(rack, 'Independent acquisition control')
  timing.position.set(0.29, 0.246, 0.165)
  pcb(timing, 0.66, 0.905)
  const controller = ic(timing, 0.009, 0.083, 0.335, 0.336)
  for (let i = 0; i < 5; i++)
    box(timing, silver, -0.202 + i * 0.099, -0.222, 0.037, 0.047, 0.116, 0.07)
  // Stylized pump, manifold, sensing port and lines.
  const air = group(rack, 'Air assembly')
  air.position.set(-1.303, 0.12, 0.108)
  air.rotation.y = -0.224
  pcb(air, 1.37, 1.059)
  const motor = group(air, 'Pump')
  motor.position.set(-0.096, 0.1, 0.228)
  motor.rotation.y = Math.PI / 2
  disc(motor, metal, 0, 0, 0, 0.227, 0.826)
  for (let i = 0; i < 4; i++)
    disc(motor, graphite, 0, 0, -0.38 + i * 0.049, 0.234, 0.022)
  disc(motor, chrome, 0, 0, 0.327, 0.233, 0.046)
  disc(motor, porcelain, 0, 0, 0.462, 0.215, 0.219)
  disc(motor, gold, 0, 0, 0.614, 0.077, 0.112)
  disc(motor, blue, 0, 0, -0.449, 0.206, 0.082)
  tube(rack, amber, 0.038, [
    [-1.803, 0.2, 0.221],
    [-1.894, 0.066, 0.291],
    [-1.824, -0.164, 0.251],
    [-1.625, -0.168, 0.161],
  ])
  const valve = box(
    air,
    blue,
    -0.348,
    -0.286,
    0.155,
    0.413,
    0.213,
    0.303,
    0.036,
  )
  for (let i = 0; i < 2; i++)
    box(air, gold, -0.498 + i * 0.308, -0.286, 0.155, 0.047, 0.227, 0.32)
  valve.name = 'Air valve'
  controller.name = 'Timing controller'
  host.name = 'Application processor'
  const pressure = group(rack, 'Pressure transducer')
  pressure.position.set(-0.34, 0.328, 0.218)
  disc(pressure, metal, 0, 0, 0, 0.23, 0.28)
  ring(pressure, chrome, 0, 0, 0.138, 0.208, 0.023)
  disc(pressure, graphite, 0, 0, 0.143, 0.176, 0.015)
  disc(pressure, gold, 0, 0, 0.197, 0.098, 0.127)
  disc(pressure, black, 0, 0, 0.262, 0.053, 0.009)
  tube(rack, amber, 0.045, [
    [-0.811, 0.217, 0.45],
    [-0.695, 0.217, 0.47],
    [-0.57, 0.217, 0.565],
    [-0.37, 0.32, 0.57],
    [-0.34, 0.33, 0.461],
  ])
  tube(rack, blue, 0.049, [
    [-1.42, -0.162, 0.238],
    [-1.146, -0.202, 0.443],
    [-0.77, -0.164, 0.493],
    [-0.45, -0.08, 0.49],
    [0.36, -0.13, 0.51],
    [1.02, -0.31, 0.428],
    [1.046, -0.31, -0.36],
  ])
  tube(rack, blue, 0.047, [
    [-1.152, -0.202, 0.443],
    [-1.04, -0.319, 0.359],
    [-1.046, -0.31, -0.36],
  ])
  tube(rack, amber, 0.034, [
    [1.69, -0.238, 0.11],
    [1.818, -0.247, 0.214],
    [1.844, -0.476, 0.164],
    [1.58, -0.462, 0.016],
  ])
  const supply = group(rack, 'Protected power module')
  supply.position.set(0.016, 0.655, 0.246)
  box(supply, metal, 0, 0, 0, 1.349, 0.206, 0.279, 0.07)
  box(supply, graphite, 0, 0, 0.135, 0.89, 0.19, 0.032, 0.014)
  for (let i = 0; i < 5; i++)
    box(
      supply,
      i === 4 ? metal : led,
      -0.171 + i * 0.085,
      0,
      0.157,
      0.052,
      0.088,
      0.012,
      0,
    )
  for (const s of [-1, 1])
    box(supply, gold, 0.516 * s, 0, 0, 0.057, 0.218, 0.294, 0.024)
  return { rack, host, controller, valve, motor, pressure, supply }
}
