// 010 Arc: a kettlebell cut in the dark facets of the app's background, wearing the app icon.
// The four bands on the handle are the home screen's four stats.
import * as THREE from "three"
import vector from "../vectors/010-arc.js"
import { extrudeLayer, frame, roundedRect, slab } from "../logo.js"
import { add, glow, paint, v } from "../parts.js"

export function create() {
  const group = new THREE.Group()
  group.name = "010-arc"
  const iron = paint("iron", "#686b78", { flatShading: true, metalness: .5, roughness: .42 }), grip = paint("grip", "#7a7d8b", { metalness: .55, roughness: .35 })
  const Y = .56, R = .54
  const bell = new THREE.IcosahedronGeometry(R, 3)
  const p = bell.attributes.position
  // A flat bottom to stand on.
  for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), -.47))
  bell.computeVertexNormals()
  add(group, bell, iron, { at: [0, Y, 0] })

  const curve = new THREE.CatmullRomCurve3([v(-.25, .92), v(-.36, 1.14), v(-.31, 1.37), v(-.14, 1.47), v(.14, 1.47), v(.31, 1.37), v(.36, 1.14), v(.25, .92)])
  add(group, new THREE.TubeGeometry(curve, 72, .078, 16), grip)
  ;["#4f8dff", "#1fc79a", "#ff9a3d", "#a478ff"].forEach((color, i) => {
    const t = [.21, .4, .6, .79][i]
    const band = add(group, new THREE.CylinderGeometry(.085, .085, .055, 20), glow("stat", color, .25))
    band.position.copy(curve.getPointAt(t))
    band.quaternion.setFromUnitVectors(v(0, 1, 0), curve.getTangentAt(t))
  })

  // The icon, front and back.
  const fit = frame(vector, { height: .38, width: .46, bottom: -.195 })
  const letter = extrudeLayer(vector, "A", fit, { z0: .52, z1: .63, bevel: .018 })
  const tile = slab(roundedRect(.6, .6, .14, -.3), .36, .54, .02, 14)
  for (const turn of [0, Math.PI]) {
    const icon = new THREE.Group()
    icon.position.y = Y
    icon.rotation.y = turn
    group.add(icon)
    add(icon, tile, paint("icon", "#2c2e38", { metalness: .2, roughness: .45 }))
    add(icon, letter, paint("letter", "#f4f4f2"))
  }
  add(group, new THREE.CylinderGeometry(.42, .46, .09, 32), paint("mat", "#2a2b31", { roughness: .9 }), { at: [0, .045, 0] })
  return group
}
