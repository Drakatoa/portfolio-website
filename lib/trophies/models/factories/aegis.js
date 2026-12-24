// 002 Aegis: the extension's shield, bowed like a real one, with the logo's gold and swirl
// raised off it. Round the back is what it guards: a login form, behind the grip.
import * as THREE from "three"
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js"
import vector from "../vectors/002-aegis.js"
import { extrudeLayer, foot, frame, logoMaterial, mesh, roundedRect, shapesFrom, siteMaterials, slab } from "../logo.js"

const HEIGHT = 1.5
const BOTTOM = .07
const MIDDLE = BOTTOM + HEIGHT / 2
const BOW = { x: .36, y: .1 }

// Bends a flat piece back at the sides and, a little, at the top and bottom.
function bow(geometry) {
  const bent = new TessellateModifier(.1, 7).modify(geometry)
  const p = bent.attributes.position, n = bent.attributes.normal
  const normal = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) - MIDDLE
    p.setZ(i, p.getZ(i) - BOW.x * x * x - BOW.y * y * y)
    normal.set(n.getX(i) + 2 * BOW.x * x * n.getZ(i), n.getY(i) + 2 * BOW.y * y * n.getZ(i), n.getZ(i)).normalize()
    n.setXYZ(i, normal.x, normal.y, normal.z)
  }
  return bent
}
const surface = (x, y) => -BOW.x * x * x - BOW.y * (y - MIDDLE) ** 2

export function create() {
  const group = new THREE.Group()
  group.name = "002-aegis"
  const fit = frame(vector, { height: HEIGHT, width: 1.5, bottom: BOTTOM })
  const gold = logoMaterial("gold", "#f5cf32", { metalness: .45, roughness: .35 })
  const blue = logoMaterial("swirl", "#5ad0ff", { roughness: .45 })
  const purple = logoMaterial("shield", "#3a3576")
  const lining = logoMaterial("lining", "#262250", { roughness: .8 })

  group.add(mesh(bow(extrudeLayer(vector, "shield", fit, { z0: -.05, z1: .06, bevel: .03 })), purple, "shield"))

  // The four round studs and the sun are drawn as pieces of the gold layer; the rest is lines.
  const layer = vector.layers.find((entry) => entry.name === "gold")
  const lines = []
  for (const shape of shapesFrom(layer.d)) {
    const box = new THREE.Box2().setFromPoints(shape.getPoints(4))
    const size = box.getSize(new THREE.Vector2()), centre = box.getCenter(new THREE.Vector2())
    const path = `M${shape.getPoints(6).map((p) => `${p.x} ${p.y}`).join("L")}Z`
    if (size.x < 60 && size.y < 60) {
      const x = (centre.x - (fit.box.min.x + fit.box.max.x) / 2) * fit.scale, y = BOTTOM + (fit.box.max.y - centre.y) * fit.scale
      const stud = mesh(new THREE.SphereGeometry(size.x / 2 * fit.scale, 28, 18), gold, "stud")
      stud.scale.z = .75
      stud.position.set(x, y, surface(x, y) + .06)
      group.add(stud)
    } else if (size.x > 90 && size.y > 90 && size.y < 110) {
      const sun = { ...vector, layers: [{ ...layer, name: "sun", d: path }] }
      group.add(mesh(extrudeLayer(sun, "sun", fit, { z0: .04, z1: .2, bevel: .03 }), gold, "sun"))
    } else lines.push(path)
  }
  const trim = { ...vector, layers: [{ ...layer, name: "trim", d: lines.join("") }] }
  group.add(
    mesh(bow(extrudeLayer(trim, "trim", fit, { z0: .04, z1: .09, bevel: .012 })), gold, "trim"),
    mesh(bow(extrudeLayer(vector, "swirl", fit, { z0: .04, z1: .15, bevel: .025 })), blue, "swirl"),
  )

  // The form: two fields, a hidden password and the button, facing backwards.
  const { chalk, dark } = siteMaterials()
  const card = new THREE.Group()
  card.rotation.y = Math.PI
  card.position.set(0, MIDDLE - .02, -.17)
  const block = (width, height, r, y, z, material, x = 0) => {
    const part = mesh(slab(roundedRect(width, height, r, y - height / 2), z, z + .024, .006), material, "form")
    part.position.x = x
    card.add(part)
  }
  const paper = logoMaterial("card", "#eef2fb", { roughness: .8 }), field = logoMaterial("field", "#c3cfe6", { roughness: .8 })
  block(.68, .74, .06, 0, 0, paper)
  block(.54, .13, .03, .22, .02, field)
  block(.54, .13, .03, .02, .02, field)
  block(.54, .13, .03, -.22, .02, blue)
  block(.26, .03, .01, .22, .04, purple, -.09)
  for (let i = 0; i < 5; i++) {
    const dot = mesh(new THREE.SphereGeometry(.022, 14, 10), purple, "password")
    dot.position.set(-.2 + i * .075, .02, .048)
    card.add(dot)
  }
  group.add(card)
  // Two straps hold the card to the shield.
  for (const y of [MIDDLE + .3, MIDDLE - .34]) {
    const strap = mesh(new THREE.BoxGeometry(.86, .07, .05), lining, "strap")
    strap.position.set(0, y, -.17)
    group.add(strap)
  }
  group.add(foot({ width: .62, depth: .34, chalk, dark }))
  return group
}
