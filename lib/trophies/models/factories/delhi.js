// 008 Hometown Olympics: New Delhi (a hypothetical identity project). The lotus-torch logo itself:
// every petal is the traced one in its own place, bent outwards so the flower has depth. The back
// half is the same flower again. The Olympic rings and wordmark are deliberately left out.
import * as THREE from "three"
import vector from "../vectors/008-delhi.js"
import { frame, polygonShapes } from "../logo.js"
import { add, bent, paint } from "../parts.js"

const X = 181, Y = 170 // where the petals meet, in the logo's pixels
const FLAME = 7

// How far each traced petal comes towards the viewer, from where they meet to its tip.
const upright = (x, y) => 9 + 26 * Math.pow(Math.max(0, Y - y) / 150, 1.4)
const wide = (x) => 7 + 34 * Math.pow(Math.abs(x - X) / 160, 1.5)
const low = (x) => 9 + 34 * Math.abs(x - X) / 98
const front = (x, y) => 20 + 30 * Math.sin(Math.max(0, y - Y) / 95 * 1.9)
const DEPTH = [upright, upright, wide, wide, front, low, low]

function gradient(geometry, stops) {
  const p = geometry.attributes.position, colors = [], shades = stops.map((color) => new THREE.Color(color))
  let far = 1
  for (let i = 0; i < p.count; i++) far = Math.max(far, Math.hypot(p.getX(i) - X, p.getY(i) - Y))
  for (let i = 0; i < p.count; i++) {
    const t = Math.min(.999, Math.hypot(p.getX(i) - X, p.getY(i) - Y) / far) * (shades.length - 1), k = Math.floor(t)
    const c = shades[k].clone().lerp(shades[k + 1], t - k)
    colors.push(c.r, c.g, c.b)
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

export function create() {
  const group = new THREE.Group()
  group.name = "008-delhi"
  const fit = frame(vector, { height: 1.36, bottom: .08, layers: ["petals", "torch"] })
  const skin = paint("petals", "#ffffff", { vertexColors: true, roughness: .6, emissive: "#2a0803" }), cream = paint("line", "#fff3dc")
  const half = new THREE.Group()
  const place = (parent, shape, depth, stops, grow = 2.6) => {
    add(parent, fit.apply(gradient(bent(shape, { thick: 8, depth }), stops)), skin)
    add(parent, fit.apply(bent(shape, { thick: 4, grow, depth })), cream)
  }
  const shapes = polygonShapes(vector.layers.find((layer) => layer.name === "petals").d, { curveSegments: 6, tolerance: .7 })
  const RED = ["#ffb01c", "#fb7a24", "#ee2b2d", "#c01d38", "#8d1640"]
  DEPTH.forEach((depth, i) => place(half, shapes[i], depth, i < 4 ? RED : RED.slice(0, 4)))
  // The two petals behind show only their tips in the logo, so the hidden part is filled in.
  for (const s of [1, -1]) {
    const shape = new THREE.Shape()
    shape.moveTo(X, Y - 4); shape.quadraticCurveTo(X + s * 34, 96, X + s * 45, 27)
    shape.quadraticCurveTo(X + s * 28, 20, X + s * 11, 26); shape.quadraticCurveTo(X + s * 14, 90, X, Y - 4)
    place(half, shape, () => 5, RED)
  }
  const back = half.clone()
  back.rotation.y = Math.PI
  group.add(half, back)
  place(group, shapes[FLAME], () => 0, ["#ffc02a", "#ffb327", "#ff9a24", "#f98a26"])

  // The torch's outline from the logo, turned into a round handle.
  const at = (r, y) => new THREE.Vector2(r * fit.scale, (fit.box.max.y - y) * fit.scale + .08)
  const turned = (points, material) => add(group, new THREE.LatheGeometry(points.map(([r, y]) => at(r, y)), 40), material)
  turned([[0, 238], [36, 238], [45, 214], [0, 205]], paint("collar", "#10108f", { roughness: .45 }))
  turned([[0, 243], [27, 243], [27, 237], [0, 237]], cream)
  turned([[0, 281], [15, 281], [24.5, 242], [0, 242]], paint("handle", "#0a78d6", { roughness: .4 }))
  add(group, new THREE.CylinderGeometry(.27, .31, .09, 48), paint("foot", "#10108f", { roughness: .5 }), { at: [0, .045, 0] })
  add(group, new THREE.TorusGeometry(.272, .008, 8, 48), cream, { at: [0, .088, 0], turn: [Math.PI / 2, 0, 0] })
  return group
}
