// 007 HackMate: the />/ mark coming off a laptop screen, with three teammates' profile badges
// gathered round it.
import * as THREE from "three"
import vector from "../vectors/007-hackmate.js"
import { extrudeLayer, frame } from "../logo.js"
import { add, block, copies, paint, pieces } from "../parts.js"

export function create() {
  const group = new THREE.Group()
  group.name = "007-hackmate"
  const body = paint("laptop", "#6a63e8", { roughness: .4 }), dark = paint("keys", "#2a1170"), screen = paint("screen", "#25085f", { roughness: .3 })

  add(group, block(1.5, .08, .96, .035), body, { at: [0, .04, .16] })
  const keys = []
  for (let row = 0; row < 4; row++) for (let i = 0; i < 12; i++) keys.push([(i - 5.5) * .108, .085, -.08 + row * .105])
  copies(group, block(.088, .025, .082, .012), dark, keys)
  add(group, block(.42, .012, .2, .006), paint("trackpad", "#8781f2"), { at: [0, .083, .46] })

  const lid = new THREE.Group()
  lid.position.set(0, .07, -.3)
  lid.rotation.x = -.2
  group.add(lid)
  add(lid, block(1.5, 1.04, .07, .035), body, { at: [0, .54, 0] })
  add(lid, block(1.39, .92, .02, .01), screen, { at: [0, .55, .032] })
  const mark = paint("mark", "#ffffff", { vertexColors: true, roughness: .4 })
  const front = frame(vector, { height: .74, width: 1.1, bottom: .18 })
  pieces(vector, "mark").forEach((piece, i) => add(lid, extrudeLayer(piece, "piece", front, { z0: .02, z1: i === 0 ? .3 : .19, bevel: .022 }), mark))
  const back = new THREE.Group()
  back.rotation.y = Math.PI
  lid.add(back)
  add(back, extrudeLayer(vector, "mark", frame(vector, { height: .36, width: .5, bottom: .36 }), { z0: .02, z1: .065, bevel: .01 }), mark)

  // The app's round profile picture: a head and shoulders on pink.
  const badge = (x, y, z, size, color) => {
    const chip = new THREE.Group()
    chip.position.set(x, y, z)
    chip.scale.setScalar(size)
    lid.add(chip)
    add(chip, new THREE.CylinderGeometry(.17, .17, .06, 36), paint("badge", color), { turn: [Math.PI / 2, 0, 0] })
    for (const side of [1, -1]) {
      add(chip, new THREE.SphereGeometry(.055, 18, 12), dark, { at: [0, .045, side * .035], scale: [1, 1, .5] })
      add(chip, new THREE.SphereGeometry(.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), dark, { at: [0, -.105, side * .035], scale: [1, .95, .3] })
    }
  }
  badge(-.72, .94, .1, 1.05, "#ff5fae"); badge(.76, .8, .12, .92, "#ff8a5c"); badge(-.76, .3, .16, .8, "#c86bff")
  return group
}
