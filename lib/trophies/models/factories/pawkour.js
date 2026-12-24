// 003 Project Pawkour: the game's logo as an object. A low-poly crystal paw, cut from cyan and
// graphite, with the game's cat leaping across the pad. The cat is the posed mesh baked by
// tools/trophy-studio/bake/pawkour.js.
import * as THREE from "three"

const CYAN = "#3fd3e3"
// Outlines read off the logo, in its pixels, clockwise from the left. `tint` is how much of
// the pad is cyan rather than graphite.
const PIXEL = .0074
const MIDDLE = 1338, FLOOR = 246
const pads = [
  { tint: .72, depth: .2, outline: [[1277, 214], [1300, 168], [1322, 150], [1345, 138], [1374, 150], [1392, 176], [1404, 200], [1396, 236], [1366, 241], [1340, 230], [1290, 241]] },
  { tint: .35, depth: .12, outline: [[1249, 146], [1257, 124], [1274, 128], [1286, 152], [1280, 176], [1264, 184], [1252, 168]] },
  { tint: .5, depth: .13, outline: [[1282, 98], [1292, 70], [1310, 68], [1323, 88], [1322, 116], [1308, 134], [1290, 124]] },
  { tint: .5, depth: .13, outline: [[1340, 92], [1350, 68], [1368, 70], [1379, 96], [1374, 122], [1358, 132], [1343, 116]] },
  { tint: .35, depth: .12, outline: [[1386, 140], [1398, 118], [1414, 120], [1418, 142], [1410, 164], [1394, 174], [1387, 160]] },
]
const claws = [[1257, 108, .1], [1304, 53, .03], [1356, 51, -.03], [1409, 101, -.1]]
const at = ([x, y], z = 0) => new THREE.Vector3((x - MIDDLE) * PIXEL, (FLOOR - y) * PIXEL + .1, z)

// Repeatable scatter, so the facets are the same on every load.
const scatter = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }

// A cut stone: the outline, a raised ring inside it and an off-centre peak, on both faces.
function gem({ outline, depth, tint }, seed) {
  const rim = outline.map((point) => at(point))
  const centre = rim.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(rim.length)
  const positions = [], colors = []
  const cyan = new THREE.Color(CYAN), pale = new THREE.Color("#a4f1f5"), stone = new THREE.Color("#3b3f4a")
  let count = seed * 50
  const face = (a, b, c) => {
    positions.push(...a.toArray(), ...b.toArray(), ...c.toArray())
    const pick = scatter(count++), shade = scatter(count + 400)
    const color = pick < tint ? cyan.clone().lerp(pale, shade * .45) : stone.clone().multiplyScalar(.7 + shade * .7)
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b)
  }
  for (const side of [1, -1]) {
    const ring = rim.map((p, i) => p.clone().lerp(centre, .36 + scatter(seed * 9 + i) * .16).setZ(side * depth * (.7 + scatter(seed * 5 + i) * .3)))
    const peak = centre.clone().add(new THREE.Vector3((scatter(seed) - .5) * .1, .03, side * depth * 1.12))
    const push = (a, b, c) => side > 0 ? face(a, c, b) : face(a, b, c)
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length
      push(rim[i], rim[j], ring[j]); push(rim[i], ring[j], ring[i]); push(ring[i], ring[j], peak)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return { geometry, rim }
}

export function create(baked) {
  const group = new THREE.Group()
  group.name = "003-project-pawkour"
  const crystal = new THREE.MeshStandardMaterial({ name: "crystal", vertexColors: true, roughness: .3, metalness: .15, flatShading: true })
  const line = new THREE.MeshStandardMaterial({ name: "cyan-edge", color: CYAN, emissive: CYAN, emissiveIntensity: .5, roughness: .5 })
  const dark = new THREE.MeshStandardMaterial({ name: "graphite", color: "#353541", roughness: .55, metalness: .35, flatShading: true })

  pads.forEach((pad, index) => {
    const { geometry, rim } = gem(pad, index + 1)
    group.add(new THREE.Mesh(geometry, crystal))
    // The logo's bright outline.
    rim.forEach((from, i) => {
      const to = rim[(i + 1) % rim.length]
      const edge = new THREE.Mesh(new THREE.CapsuleGeometry(.013, from.distanceTo(to), 3, 8), line)
      edge.position.copy(from).lerp(to, .5)
      edge.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())
      group.add(edge)
    })
  })
  for (const [x, y, lean] of claws) {
    const claw = new THREE.Mesh(new THREE.ConeGeometry(.032, .15, 4), line)
    claw.position.copy(at([x, y]))
    claw.rotation.z = lean
    group.add(claw)
  }

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(.46, .52, .12, 8), dark)
  plinth.scale.z = .72
  plinth.position.y = .06
  group.add(plinth)

  const cat = baked.getObjectByName("kitty-001-run-takeoff")
  cat.removeFromParent()
  // Only the cat is used, so free the ledge it was baked with.
  baked.traverse((child) => { if (child.isMesh) { child.geometry.dispose(); child.material.dispose() } })
  const leap = new THREE.Group()
  const middle = new THREE.Box3().setFromObject(cat).getCenter(new THREE.Vector3())
  cat.position.sub(middle)
  leap.add(cat)
  leap.scale.setScalar(.8)
  leap.rotation.z = .3
  leap.position.copy(at([1342, 172], .33))
  group.add(leap)
  return group
}
