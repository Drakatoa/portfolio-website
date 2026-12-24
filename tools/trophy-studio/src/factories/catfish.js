// 015 Catfish: a dating chat that is going fine until the catfish comes through the screen. Its
// tail is still out the back. The app's paper, ink, sage and red, with its wordmark on the base.
import * as THREE from "three"
import vector from "../vectors/015-catfish.js"
import { extrudeLayer, frame } from "../logo.js"
import { add, block, dice, paint, tube, v } from "../parts.js"

function catfish() {
  const fish = new THREE.Group()
  fish.name = "catfish"
  // Nose at z = 0, tail towards -z.
  const profile = [[0, 0], [.13, .015], [.22, .07], [.265, .17], [.27, .3], [.235, .5], [.17, .74], [.1, .98], [.05, 1.16], [0, 1.2]].map(([r, z]) => new THREE.Vector2(r, z))
  const geometry = new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(40).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 36)
  geometry.rotateX(-Math.PI / 2)
  const p = geometry.attributes.position, colors = []
  const skin = new THREE.Color("#53656b"), belly = new THREE.Color("#efe3cb")
  for (let i = 0; i < p.count; i++) {
    const head = Math.max(0, 1 + p.getZ(i) / .5)
    p.setX(i, p.getX(i) * (1 + head * .22)); p.setY(i, p.getY(i) * (1 - head * .2))
    const r = Math.hypot(p.getX(i), p.getY(i)) || 1
    const color = skin.clone().lerp(belly, THREE.MathUtils.smoothstep(-p.getY(i) / r, .15, .5))
    colors.push(color.r, color.g, color.b)
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  add(fish, geometry, paint("skin", "#ffffff", { vertexColors: true, roughness: .35, side: THREE.DoubleSide }))

  const dark = paint("fin", "#3b4a50", { roughness: .45 }), white = paint("eye", "#fbf7ee"), ink = paint("ink", "#24251f")
  const fin = (points, at, turn) => {
    const shape = new THREE.Shape()
    shape.moveTo(...points[0]); shape.splineThru(points.slice(1).map(([x, y]) => new THREE.Vector2(x, y)))
    const flat = new THREE.ExtrudeGeometry(shape, { depth: .02, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 1 })
    flat.translate(0, 0, -.01)
    add(fish, flat, dark, { at, turn })
  }
  const side = -Math.PI / 2
  fin([[0, 0], [.06, .2], [.2, .14], [.26, 0]], [0, .19, -.6], [0, Math.PI / 2, 0])
  fin([[0, -.03], [.16, .24], [.24, .2], [.15, 0], [.24, -.2], [.16, -.24], [0, .03]], [0, 0, -1.1], [0, Math.PI / 2, 0])
  for (const s of [1, -1]) {
    fin([[0, 0], [.2, .05], [.26, -.06], [.05, -.13]], [s * .24, -.09, -.34], [side, 0, s > 0 ? -.35 : Math.PI + .35])
    add(fish, new THREE.SphereGeometry(.058, 20, 14), white, { at: [s * .2, .125, -.13] })
    add(fish, new THREE.SphereGeometry(.034, 16, 12), ink, { at: [s * .225, .14, -.088] })
    // Whiskers: a long pair from the lip and a short pair under the chin.
    add(fish, tube([v(s * .2, -.01, -.05), v(s * .36, .07, .05), v(s * .5, -.02, .03), v(s * .62, .06, -.08)], .014, 26, 8), dark)
    add(fish, tube([v(s * .1, -.09, -.04), v(s * .17, -.2, .06), v(s * .27, -.25, .04)], .011, 18, 8), dark)
  }
  add(fish, tube([v(-.21, .005, -.075), v(-.12, -.035, -.012), v(0, -.045, .006), v(.12, -.035, -.012), v(.21, .005, -.075)], .017, 30, 8), ink)
  return fish
}

export function create() {
  const group = new THREE.Group()
  group.name = "015-catfish"
  const ink = paint("phone", "#2f3029", { roughness: .4 }), paper = paint("paper", "#f3ecdd", { roughness: .85 }), red = paint("red", "#c8402f")

  const phone = new THREE.Group()
  phone.position.set(0, .1, -.06)
  phone.rotation.x = -.1
  group.add(phone)
  add(phone, block(.92, 1.38, .1, .048), ink, { at: [0, .69, 0] })
  add(phone, block(.82, 1.27, .02, .01), paper, { at: [0, .69, .046] })
  const sage = paint("theirs", "#cfdcc3"), mine = paint("mine", "#8fb09a"), text = paint("text", "#5a6455")
  const say = (x, y, width, material) => {
    add(phone, block(width, .14, .05, .024), material, { at: [x, y, .07] })
    add(phone, block(width * .66, .02, .014, .005), text, { at: [x, y + .024, .098] })
    add(phone, block(width * .42, .02, .014, .005), text, { at: [x - width * .12, y - .024, .098] })
  }
  say(-.12, .46, .48, sage); say(.13, .285, .42, mine); say(-.15, .11, .4, sage)

  // The hole: broken glass round the fish on both sides.
  const roll = dice(8)
  for (const [z, turn] of [[.075, 0], [-.055, Math.PI]]) for (let i = 0; i < 13; i++) {
    const a = i / 13 * Math.PI * 2 + roll() * .2, r = .27 + roll() * .05
    add(phone, new THREE.TetrahedronGeometry(.05 + roll() * .035), i % 3 ? paper : ink, { at: [Math.cos(a) * r, .9 + Math.sin(a) * r * .86, z], turn: [roll() * 2, turn + roll(), a] })
  }
  const fish = catfish()
  fish.position.set(.16, .95, .56)
  fish.rotation.set(.12, .24, .06)
  group.add(fish)
  // One new message.
  add(phone, new THREE.CylinderGeometry(.095, .095, .07, 28), red, { at: [-.43, 1.33, .03], turn: [Math.PI / 2, 0, 0] })
  for (const z of [.07, -.01]) add(phone, block(.022, .09, .02, .006), paper, { at: [-.43, 1.33, z] })

  add(group, block(1.3, .1, .8, .04), ink, { at: [0, .05, .06] })
  const fit = frame(vector, { height: .34, width: .86, bottom: .06, layers: ["paper"] })
  const sign = new THREE.Group()
  sign.position.z = .4
  sign.rotation.x = -.18
  group.add(sign)
  add(sign, extrudeLayer(vector, "paper", fit, { z0: -.03, z1: .02, bevel: .008, curveSegments: 3 }), paper)
  add(sign, extrudeLayer(vector, "word", fit, { z0: .01, z1: .045, bevel: .003, curveSegments: 3, tolerance: .5 }), paint("word", "#24251f"))
  add(sign, extrudeLayer(vector, "stop", fit, { z0: .01, z1: .045, bevel: .003, curveSegments: 4 }), red)
  return group
}
