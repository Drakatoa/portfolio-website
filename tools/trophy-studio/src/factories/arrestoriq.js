// 013 ArrestorIQ: a flame arrestor, the thing the app catalogues. Two bolted flanges around a
// steel housing, with the app's Ar disc on the safe side and the fire held at the other.
// Shapes are generic; no sponsor logo or engineering data is used.
import * as THREE from "three"
import vector from "../vectors/013-arrestoriq.js"
import { extrudeLayer, foot, frame, siteMaterials } from "../logo.js"
import { add, block, glow, paint, taper, v } from "../parts.js"

export function create() {
  const group = new THREE.Group()
  group.name = "013-arrestoriq"
  const unit = new THREE.Group()
  unit.position.y = .86
  group.add(unit)
  const steel = paint("steel", "#a3abb8", { metalness: .55, roughness: .38 }), shade = paint("housing", "#6f7886", { metalness: .5, roughness: .45 }), mesh = paint("element", "#3a3f49", { metalness: .4 })
  const round = [Math.PI / 2, 0, 0]

  for (const z of [.24, -.24]) add(unit, new THREE.CylinderGeometry(.7, .7, .09, 40), steel, { at: [0, 0, z], turn: round })
  add(unit, new THREE.CylinderGeometry(.52, .52, .42, 32), shade, { turn: round })
  for (const z of [-.1, 0, .1]) add(unit, new THREE.TorusGeometry(.525, .022, 8, 40), steel, { at: [0, 0, z] })
  // Studs run through both flanges, a nut on each side.
  for (let i = 0; i < 8; i++) {
    const a = (i + .5) / 8 * Math.PI * 2, at = [Math.cos(a) * .625, Math.sin(a) * .625]
    add(unit, new THREE.CylinderGeometry(.02, .02, .66, 8), steel, { at: [...at, 0], turn: round, name: "stud" })
    for (const z of [.31, -.31]) add(unit, new THREE.CylinderGeometry(.045, .045, .045, 6), shade, { at: [...at, z], turn: round, name: "nut" })
  }

  const fit = frame(vector, { height: 1.08, width: 1.08, bottom: -.54, layers: ["disc"] })
  const face = (name, z0, z1, bevel, material) => add(unit, extrudeLayer(vector, name, fit, { z0, z1, bevel, curveSegments: 10, detail: name === "letters" ? 0 : 14 }), material)
  const sampled = paint("disc", "#ffffff", { vertexColors: true })
  face("disc", .26, .37, .025, sampled)
  face("page", .32, .43, .02, sampled)
  face("letters", .4, .48, .012, paint("letters", "#ffffff"))

  // The crimped element that stops the flame, glowing where the fire touches it.
  add(unit, new THREE.CylinderGeometry(.5, .5, .04, 40), mesh, { at: [0, 0, -.28], turn: round })
  for (let i = 1; i < 7; i++) add(unit, new THREE.TorusGeometry(i * .075, .013, 6, 36), i < 4 ? glow("hot", "#ff7a2f", .6) : steel, { at: [0, 0, -.302] })

  // Tongues of flame come off the element and curl upwards.
  const fire = paint("fire", "#ffffff", { vertexColors: true, emissive: "#6b2200", roughness: .6 })
  const tongue = (x, y, size, sway) => add(unit, taper(
    [v(x, y, -.27), v(x + sway * .3, y + .03 * size, -.27 - .16 * size), v(x + sway, y + .2 * size, -.27 - .27 * size), v(x + sway * .5, y + .44 * size, -.27 - .27 * size), v(x + sway * 1.2, y + .64 * size, -.27 - .33 * size)],
    (t) => .115 * size * Math.pow(1 - t, .75) * (.75 + Math.sin(t * Math.PI) * .6), "#ffd84a", "#f0381c"), fire)
  tongue(0, -.2, 1.05, .05); tongue(-.24, -.16, .8, -.06); tongue(.25, -.18, .85, .06); tongue(-.12, .1, .62, .05); tongue(.15, .08, .6, -.05); tongue(-.1, -.34, .55, -.04); tongue(.12, -.36, .5, .04)

  const { chalk, dark } = siteMaterials()
  for (const z of [.24, -.24]) add(group, block(.56, .22, .1, .03), dark, { at: [0, .18, z] })
  group.add(foot({ width: .8, depth: .7, height: .1, chalk, dark }))
  return group
}
