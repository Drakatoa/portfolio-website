// 012 Sonare.live: an original trophy built from the game's own visual language,
// not from the Miku VRM (a third-party character model that must not be redistributed).
// - The window is the game's NAV window, where you sail between songs; its sea spills out.
// - The microphone is the "i" of LIVE in Sonare's title logo (warm gold, faceted head).
// - The ribbon is the game's "Koi Swim" gesture, the exact generator from
//   src/ui/gesture-shapes.js (y = 0.32 sin 2πt), drawn in through the window from behind.
//   A four-point sparkle from the logo ends it.
import * as THREE from "three"

const TEAL = "#39c5bb" // project colour, Miku teal
const GOLD = { light: "#efcd7b", mid: "#c98a3e", dark: "#8b5a2b" }

// Koi Swim, verbatim from Sonare's gesture vocabulary (normalized unit space, y down).
export function koiSwim() {
  const pts = []
  for (let i = 0; i < 48; i++) {
    const t = i / 47
    pts.push({ x: -0.5 + t, y: 0.32 * Math.sin(t * Math.PI * 2) })
  }
  return pts
}

// Sweeps a flat band along a path, its face turned to the front,
// tapering like a brush stroke at both ends.
function ribbon(points, { width, thickness, taperIn = .14, taperOut = .1 }) {
  const curve = new THREE.CatmullRomCurve3(points, false, "centripetal")
  const samples = 140
  const positions = []
  const indices = []
  const ring = []
  for (let i = 0; i <= samples; i++) {
    const u = i / samples
    const p = curve.getPointAt(u)
    const t = curve.getTangentAt(u)
    const front = new THREE.Vector3(0, 0, 1)
    const n = front.sub(t.clone().multiplyScalar(front.dot(t))).normalize()
    const b = new THREE.Vector3().crossVectors(t, n).normalize()
    const taper = Math.min(1, u / taperIn, (1 - u) / taperOut)
    const w = width * (.25 + .75 * Math.sin(Math.min(1, taper) * Math.PI / 2)) / 2
    const h = thickness / 2
    for (const [sb, sn] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) positions.push(...p.clone().addScaledVector(b, sb * w).addScaledVector(n, sn * h).toArray())
    ring.push(i * 4)
  }
  for (let i = 0; i < samples; i++) for (let k = 0; k < 4; k++) {
    const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = (i + 1) * 4 + (k + 1) % 4, d = (i + 1) * 4 + k
    indices.push(a, b, c, a, c, d)
  }
  const last = samples * 4
  indices.push(0, 2, 1, 0, 3, 2, last, last + 1, last + 2, last, last + 2, last + 3)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function sparkle(outer, inner, depth) {
  const shape = new THREE.Shape()
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 2 + i * Math.PI / 4
    const r = i % 2 ? inner : outer
    if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r); else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  shape.closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: depth * .3, bevelSize: inner * .25, bevelSegments: 1 })
  geometry.center()
  return geometry
}

function microphone(materials) {
  const mic = new THREE.Group()
  mic.name = "logo-microphone"
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.1, .062, .78, 12), materials.goldMid)
  handle.position.y = .39
  const switchPlate = new THREE.Mesh(new THREE.BoxGeometry(.035, .12, .03), materials.goldDark)
  switchPlate.position.set(0, .5, .088)
  switchPlate.rotation.x = -.04
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(.15, .115, .07, 14), materials.goldDark)
  collar.position.y = .81
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(.235, 1), materials.goldLight)
  head.position.y = 1.0
  mic.add(handle, switchPlate, collar, head)
  return mic
}

function rectangle(path, left, bottom, right, top, r) {
  path.moveTo(left + r, bottom)
  path.lineTo(right - r, bottom); path.quadraticCurveTo(right, bottom, right, bottom + r)
  path.lineTo(right, top - r); path.quadraticCurveTo(right, top, right - r, top)
  path.lineTo(left + r, top); path.quadraticCurveTo(left, top, left, top - r)
  path.lineTo(left, bottom + r); path.quadraticCurveTo(left, bottom, left + r, bottom)
  return path
}

// The NAV window: an open frame with a title bar, its compass diamond and three buttons.
function navWindow({ paper, navy, goldMid }) {
  const group = new THREE.Group()
  group.name = "nav-window"
  const shape = rectangle(new THREE.Shape(), -.74, .06, .74, 1.12, .05)
  shape.holes.push(rectangle(new THREE.Path(), -.69, .11, .69, .96, .02))
  const frame = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: .07, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelOffset: -.012, bevelSegments: 2 }), paper)
  frame.position.z = -.035
  group.add(frame)
  // The title bar reads the same from both sides.
  for (const side of [1, -1]) {
    const bar = new THREE.Group()
    bar.rotation.y = side > 0 ? 0 : Math.PI
    for (let i = 0; i < 3; i++) {
      const button = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .02), navy)
      button.position.set(.45 + i * .1, 1.04, .05)
      bar.add(button)
    }
    const compass = new THREE.Mesh(new THREE.OctahedronGeometry(.05), goldMid)
    compass.scale.z = .4
    compass.position.set(-.64, 1.04, .05)
    const title = new THREE.Mesh(new THREE.BoxGeometry(.2, .03, .014), navy)
    title.position.set(-.45, 1.04, .05)
    bar.add(compass, title)
    group.add(bar)
  }
  return group
}

// One sheet of sea with a rolling top, `phase` shifting where the waves fall.
function wave(width, depth, height, swell, phase, material) {
  const shape = new THREE.Shape()
  shape.moveTo(-width / 2, 0)
  shape.lineTo(width / 2, 0)
  for (let i = 0; i <= 18; i++) {
    const x = width / 2 - i / 18 * width
    shape.lineTo(x, height + swell * Math.sin(x * 9 + phase))
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelOffset: -.012, bevelSegments: 1 })
  geometry.translate(0, 0, -depth / 2)
  return new THREE.Mesh(geometry, material)
}

export function create() {
  const standard = (name, color, options) => new THREE.MeshStandardMaterial({ name, color, roughness: .5, ...options })
  const materials = {
    goldLight: standard("sonare-gold-light", GOLD.light, { roughness: .38, metalness: .35, flatShading: true }),
    goldMid: standard("sonare-gold", GOLD.mid, { roughness: .42, metalness: .35 }),
    goldDark: standard("sonare-gold-dark", GOLD.dark, { metalness: .3 }),
    teal: standard("sonare-teal", TEAL, { roughness: .35, metalness: .1, emissive: TEAL, emissiveIntensity: .22, side: THREE.DoubleSide }),
    chalk: standard("chalk", "#eeece8", { metalness: .25, flatShading: true }),
    paper: standard("window", "#e6ebf5", { roughness: .7 }),
    navy: standard("navy", "#1b2550"),
    deep: standard("sea-deep", "#1d3f9c", { flatShading: true }),
    sea: standard("sea", "#2f6fd0", { flatShading: true }),
    surf: standard("surf", "#7cc4ec", { flatShading: true }),
  }
  const group = new THREE.Group()
  group.name = "012-sonare-live"
  group.add(navWindow(materials))

  // The sea steps down towards the viewer on both sides of the window.
  const sheets = [[1.36, .16, .27, 0, materials.sea, 0], [1.24, .14, .2, 2, materials.deep, .17], [1.24, .14, .2, 4, materials.deep, -.17], [.94, .2, .13, 1, materials.surf, .34], [.94, .1, .12, 3, materials.surf, -.29]]
  for (const [width, depth, height, phase, material, z] of sheets) {
    const sheet = wave(width, depth, height, .022, phase, material)
    sheet.position.z = z
    sheet.name = "sea"
    group.add(sheet)
  }

  const mic = microphone(materials)
  // Far enough forward that its head clears the window.
  mic.scale.setScalar(1.06)
  mic.position.set(-.06, .08, .35)
  mic.rotation.z = -.2 // leans like the "i" in the title logo
  group.add(mic)

  // Koi Swim, left to right, coming in from behind the window (screen y is down).
  const swim = koiSwim().map(({ x, y }) => new THREE.Vector3(x * 1.66, .62 - y * .95 + x * .3, -.4 * Math.cos((x + .5) * Math.PI)))
  const stroke = new THREE.Mesh(ribbon(swim, { width: .12, thickness: .03 }), materials.teal)
  stroke.name = "koi-swim-gesture"
  group.add(stroke)

  const star = new THREE.Mesh(sparkle(.15, .04, .045), materials.chalk)
  star.position.copy(swim[swim.length - 1]).add(new THREE.Vector3(.02, .13, 0))
  star.name = "sparkle"
  group.add(star)
  return group
}
