// Small building blocks shared by the trophies that are modelled rather than extruded.
import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js"
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js"
import { shapesFrom } from "./logo.js"

export const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)

export const paint = (name, color, options) => new THREE.MeshStandardMaterial({ name, color, roughness: .55, metalness: .05, ...options })
export const glow = (name, color, strength = .5) => paint(name, color, { emissive: color, emissiveIntensity: strength })

export function add(parent, geometry, material, { at = [0, 0, 0], turn = [0, 0, 0], scale = 1, name = material.name } = {}) {
  const part = new THREE.Mesh(geometry, material)
  part.name = name
  part.position.set(...at)
  part.rotation.set(...turn)
  if (Array.isArray(scale)) part.scale.set(...scale); else part.scale.setScalar(scale)
  parent.add(part)
  return part
}

export const block = (width, height, depth, radius = .02) => new RoundedBoxGeometry(width, height, depth, 3, Math.min(radius, width / 2.01, height / 2.01, depth / 2.01))
export const tube = (points, radius, segments = 32, sides = 10, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), segments, radius, sides, closed)

// A tube whose thickness follows `width(t)`, coloured along its length.
export function taper(points, width, from, to, segments = 24, sides = 14) {
  const curve = new THREE.CatmullRomCurve3(points)
  const geometry = new THREE.TubeGeometry(curve, segments, 1, sides)
  const p = geometry.attributes.position, colors = [], at = v(), a = new THREE.Color(from), b = new THREE.Color(to)
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / (sides + 1)) / segments
    const centre = curve.getPointAt(t)
    at.fromBufferAttribute(p, i).sub(centre).multiplyScalar(Math.max(.001, width(t))).add(centre)
    p.setXYZ(i, at.x, at.y, at.z)
    const c = a.clone().lerp(b, t); colors.push(c.r, c.g, c.b)
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

export function rod(parent, from, to, radius, material, end = radius) {
  const part = add(parent, new THREE.CylinderGeometry(end, radius, from.distanceTo(to), 10), material)
  part.position.copy(from).lerp(to, .5)
  part.quaternion.setFromUnitVectors(v(0, 1, 0), to.clone().sub(from).normalize())
  return part
}

// Many copies of one shape in a single draw: `places` are [x, y, z] or [x, y, z, scale].
export function copies(parent, geometry, material, places) {
  const set = new THREE.InstancedMesh(geometry, material, places.length)
  const matrix = new THREE.Matrix4()
  places.forEach(([x, y, z, scale = 1], i) => set.setMatrixAt(i, matrix.makeScale(scale, scale, scale).setPosition(x, y, z)))
  set.name = material.name
  parent.add(set)
  return set
}

// The same random numbers on every load.
export function dice(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
}

// Splits one traced layer into a vector per shape, so each can sit at its own depth.
export function pieces(vector, name) {
  const layer = vector.layers.find((entry) => entry.name === name)
  const path = (points) => `M${points.map((p) => `${p.x} ${p.y}`).join("L")}Z`
  return shapesFrom(layer.d).map((shape) => ({ ...vector, layers: [{ ...layer, name: "piece", d: path(shape.getPoints(6)) + shape.holes.map((hole) => path(hole.getPoints(6))).join("") }] }))
}

// Where a petal's surface is. `u` runs from base to tip and `side` from edge to edge. It leaves
// the centre leaning `lean` radians off vertical and opens by `curl` more on the way.
function petalPoint(u, side, { length, width, lean, curl, cup }) {
  let out = 0, up = 0
  const steps = 14
  for (let i = 0; i < steps * u; i++) {
    const part = Math.min(1, steps * u - i) / steps
    const angle = lean + curl * (i / steps)
    out += Math.sin(angle) * length * part
    up += Math.cos(angle) * length * part
  }
  const half = width / 2 * Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .8) + .0001
  const angle = lean + curl * u
  const lift = cup * side * side * half
  return v(half * side, up + Math.sin(angle) * lift, out - Math.cos(angle) * lift)
}

// One petal facing +z, coloured from `base` to `tip`, through `middle` if given.
export function petal(spec, base = "#ffffff", tip = base, middle) {
  const rows = 14, columns = 8
  const positions = [], colors = [], index = []
  const from = new THREE.Color(base), to = new THREE.Color(tip), half = middle ? new THREE.Color(middle) : from.clone().lerp(to, .5)
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= columns; c++) {
    const side = c / columns * 2 - 1
    positions.push(...petalPoint(r / rows, side, spec).toArray())
    const t = Math.min(1, r / rows * .85 + Math.abs(side) * .2)
    const color = t < .5 ? from.clone().lerp(half, t * 2) : half.clone().lerp(to, t * 2 - 1)
    colors.push(color.r, color.g, color.b)
    if (r < rows && c < columns) { const a = r * (columns + 1) + c, b = a + columns + 1; index.push(a, a + 1, b + 1, a, b + 1, b) }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}
export function petalEdge(spec) {
  const points = []
  for (let i = 0; i <= 14; i++) points.push(petalPoint(i / 14, -1, spec))
  for (let i = 13; i > 0; i--) points.push(petalPoint(i / 14, 1, spec))
  return points
}

// A flat piece of artwork given thickness and bent towards the viewer by `depth(x, y)`. All in
// source pixels, so from straight on it still lines up with the original drawing.
export function bent(shape, { thick, grow = 0, depth, detail = 9 }) {
  const bevel = Math.min(2, thick * .3)
  let geometry = new THREE.ExtrudeGeometry(shape, { depth: thick - bevel * 2, curveSegments: 10, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: grow - bevel, bevelSegments: 2 })
  geometry.translate(0, 0, bevel - thick / 2)
  geometry = new TessellateModifier(detail, 6).modify(geometry)
  const p = geometry.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - depth(p.getX(i), p.getY(i)))
  return toCreasedNormals(geometry, .7)
}

// A drawn outline: the same part swollen by `width`, seen from inside. Marked transparent so it
// is left out of the shadows.
export function outline(part, width, color) {
  part.updateMatrix()
  const geometry = part.geometry.clone().applyMatrix4(part.matrix)
  const p = geometry.attributes.position, n = geometry.attributes.normal
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * width, p.getY(i) + n.getY(i) * width, p.getZ(i) + n.getZ(i) * width)
  return add(part.parent, geometry, new THREE.MeshBasicMaterial({ name: "outline", color, side: THREE.BackSide, transparent: true }))
}
