// 005 Ideate: sketch an idea, get a plan. The logo's speech bubble with its sketch still being
// drawn on the front, and the flowchart it turns into on the back.
import * as THREE from "three"
import vector from "../vectors/005-ideate.js"
import { extrudeLayer, foot, frame, siteMaterials, slab } from "../logo.js"
import { add, block, glow, paint, rod, v } from "../parts.js"

export function create() {
  const group = new THREE.Group()
  group.name = "005-ideate"
  const fit = frame(vector, { height: 1.42, width: 1.4, bottom: .07 })
  // The body is redrawn: the traced edge is too rough to see from the side.
  const X = 300 / 2, px = (x, y) => [(x - (fit.box.min.x + fit.box.max.x) / 2) * fit.scale, (fit.box.max.y - y) * fit.scale + .07]
  const { min, max } = fit.box, base = min.y + (max.y - min.y) * .79, r = 68, body = new THREE.Shape()
  body.moveTo(...px(min.x + r, min.y + 2)); body.lineTo(...px(max.x - r, min.y + 2))
  body.quadraticCurveTo(...px(max.x - 2, min.y + 2), ...px(max.x - 2, min.y + r)); body.lineTo(...px(max.x - 2, base - r))
  body.quadraticCurveTo(...px(max.x - 2, base), ...px(max.x - r, base)); body.lineTo(...px(X + 6, base))
  body.lineTo(...px(88, max.y - 3)); body.lineTo(...px(84, base - 2))
  body.quadraticCurveTo(...px(min.x + 2, base - 4), ...px(min.x + 2, base - r)); body.lineTo(...px(min.x + 2, min.y + r))
  body.quadraticCurveTo(...px(min.x + 2, min.y + 2), ...px(min.x + r, min.y + 2))
  add(group, slab(body, -.13, .13, .04, 14), paint("bubble", "#2a2f78", { roughness: .45 }))
  add(group, extrudeLayer(vector, "mark", fit, { z0: .1, z1: .185, bevel: .014, curveSegments: 5 }), paint("sketch", "#ffffff", { vertexColors: true, emissive: "#15151f" }))

  // The marker, lifted off the end of a line.
  const tip = v(.3, .98, .2), end = v(.62, 1.36, .62)
  const along = (t) => tip.clone().lerp(end, t)
  rod(group, along(0), along(.1), .008, paint("ink", "#8f7bff"), .024)
  rod(group, along(.1), along(.2), .034, paint("collar", "#2a2c3d"), .046)
  rod(group, along(.2), along(.72), .05, paint("barrel", "#f1eff8"))
  rod(group, along(.72), along(1), .054, paint("cap", "#8f7bff"))

  // The plan, in the app's purple boxes.
  const plan = new THREE.Group()
  plan.position.set(0, .88, -.13)
  plan.rotation.y = Math.PI
  group.add(plan)
  const box = paint("step", "#7a5cf0"), line = glow("arrow", "#d8ccff", .25), text = paint("label", "#efeaff")
  const step = (x, y, width, last) => {
    add(plan, block(width, .13, .09, .02), last ? glow("done", "#f08a5b", .2) : box, { at: [x, y, .03] })
    add(plan, block(width * .55, .022, .02, .006), text, { at: [x, y, .08] })
  }
  const down = (x, y) => {
    add(plan, block(.02, .08, .03, .006), line, { at: [x, y, .02] })
    add(plan, new THREE.ConeGeometry(.032, .045, 4), line, { at: [x, y - .05, .02], turn: [Math.PI, 0, 0] })
  }
  step(0, .4, .5); down(0, .285)
  step(0, .17, .44); down(-.22, .055); down(.22, .055)
  add(plan, block(.46, .02, .03, .006), line, { at: [0, .09, .02] })
  step(-.22, -.06, .36); step(.22, -.06, .36); down(-.22, -.175); down(.22, -.175)
  add(plan, block(.46, .02, .03, .006), line, { at: [0, -.235, .02] })
  step(0, -.31, .52, true)

  const { chalk, dark } = siteMaterials()
  group.add(foot({ width: .66, depth: .42, chalk, dark }))
  return group
}
