// 004 Auralis: the app looks like an old terminal, so it is one. The nine bars of the logo come
// out of the screen, and the prompt you type sits under them.
import * as THREE from "three"
import vector from "../vectors/004-auralis.js"
import { extrudeLayer, frame } from "../logo.js"
import { add, block, copies, glow, paint, pieces } from "../parts.js"

export function create() {
  const group = new THREE.Group()
  group.name = "004-auralis"
  const shell = paint("shell", "#3d4060", { roughness: .7 }), dark = paint("trim", "#23253c"), screen = paint("screen", "#04070c", { roughness: .25 })
  const cyan = glow("cyan", "#00f0f0"), magenta = glow("magenta", "#f050f0"), green = glow("green", "#39ff5a")

  add(group, block(1.3, 1, .34, .07), shell, { at: [0, .78, 0] })
  add(group, block(1, .76, .36, .1), shell, { at: [0, .78, -.3] })
  copies(group, block(.6, .025, .02, .005), dark, [0, 1, 2, 3, 4].map((i) => [0, .62 + i * .08, -.48]))
  add(group, block(1.1, .8, .03, .03), screen, { at: [0, .8, .165] })
  for (const y of [.4, 1.2]) add(group, block(1.12, .022, .03, .008), cyan, { at: [0, y, .178] })
  for (const x of [-.56, .56]) add(group, block(.022, .82, .03, .008), cyan, { at: [x, .8, .178] })

  // Taller bars come further out.
  const fit = frame(vector, { height: .52, width: .9, bottom: .58 })
  for (const piece of pieces(vector, "bars")) {
    const geometry = extrudeLayer(piece, "piece", fit, { z0: .15, z1: .3, bevel: .012 })
    const { max, min } = geometry.boundingBox
    geometry.translate(0, 0, -.15); geometry.scale(1, 1, 1 + (max.y - min.y) * 2.6); geometry.translate(0, 0, .15)
    add(group, geometry, paint("bars", "#ffffff", { vertexColors: true, emissive: "#20242c", roughness: .35 }))
  }
  // "> _"
  add(group, block(.07, .02, .02, .006), green, { at: [-.42, .505, .19], turn: [0, 0, -.6] })
  add(group, block(.07, .02, .02, .006), green, { at: [-.42, .47, .19], turn: [0, 0, .6] })
  add(group, block(.42, .022, .02, .006), magenta, { at: [-.13, .487, .19] })
  add(group, block(.05, .05, .02, .006), green, { at: [.14, .487, .19] })

  add(group, block(.6, .16, .4, .04), dark, { at: [0, .24, -.08] })
  add(group, block(1.02, .1, .56, .04), shell, { at: [0, .14, -.08] })
  add(group, block(1.24, .08, .4, .03), shell, { at: [0, .05, .5], turn: [.09, 0, 0] })
  const keys = [[], []]
  for (let row = 0; row < 3; row++) for (let i = 0; i < 11; i++) keys[(row * 5 + i * 3) % 13 === 4 ? 1 : 0].push([(i - 5) * .104, .102 - row * .0095, .4 + row * .098])
  const cap = block(.08, .045, .075, .014)
  copies(group, cap, paint("keys", "#4a4d6b"), keys[0])
  copies(group, cap, cyan, keys[1])
  return group
}
