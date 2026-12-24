// 006 Design for Inclusion: DEI in the nonbinary flag's yellow, white and purple, on its black,
// standing on the campus resource map the study proposed. Behind them is what students kept
// finding instead: a torn page that says 404, on both sides.
import * as THREE from "three"
import vector from "../vectors/006-inclusion.js"
import { standingLogo } from "../logo.js"
import { add, block, copies, dice, paint } from "../parts.js"

export function create() {
  const { group } = standingLogo(vector, {
    height: .74, width: 1.5, bottom: .1,
    layers: ["D", "E", "I"].map((name) => ({ name, z0: -.1, z1: .12, bevel: .03 })),
    foot: false,
  })
  const black = paint("board", "#1f1e26", { roughness: .7 })
  add(group, block(1.72, .1, 1.04, .04), black, { at: [0, .05, .08] })

  const white = paint("pin-hole", "#fdfbf5")
  // Streets, a green and a pond, with a pin on each place to go.
  const road = paint("road", "#8a8698"), green = paint("green", "#7fb069"), pond = paint("pond", "#6fb7d8")
  for (const [width, depth, x, z, material] of [[1.6, .045, 0, .3, road], [.045, .3, -.36, .43, road], [.045, .3, .28, .43, road], [.36, .18, -.62, .44, green], [.46, .16, -.04, .45, road.clone()], [.34, .18, .58, .44, pond]]) {
    if (material !== road && material !== green && material !== pond) material.color.set("#4b4858")
    add(group, block(width, .024, depth, .01), material, { at: [x, .108, z] })
  }
  for (const [x, z, color] of [[-.62, .44, "#fff33a"], [-.04, .45, "#ff9f3a"], [.58, .44, "#b06be8"]]) {
    const pin = paint("pin", color)
    add(group, new THREE.ConeGeometry(.055, .14, 18), pin, { at: [x, .19, z], turn: [Math.PI, 0, 0] })
    add(group, new THREE.SphereGeometry(.066, 20, 14), pin, { at: [x, .275, z], scale: [1, 1, .62] })
    add(group, new THREE.CylinderGeometry(.026, .026, .1, 16), white, { at: [x, .28, z], turn: [Math.PI / 2, 0, 0] })
  }

  const roll = dice(5)
  const outline = new THREE.Shape()
  outline.moveTo(-.66, 0); outline.lineTo(.66, 0)
  for (let i = 0; i <= 22; i++) outline.lineTo(.66 - i * .06, 1.3 + i * .008 + (roll() - .5) * .1)
  const page = new THREE.Group()
  page.position.set(0, .09, -.27)
  page.rotation.set(.05, Math.PI, 0)
  group.add(page)
  add(page, new THREE.ExtrudeGeometry(outline, { depth: .03, bevelEnabled: false }), paint("page", "#d9d5de", { roughness: .9 }))
  const ink = paint("type", "#26242e"), mark = paint("highlight", "#f2918c"), faint = paint("copy", "#8f8a99")
  const four = [[.07, 0, .07, .36], [-.09, .08, .07, .2], [0, -.03, .25, .065]], zero = [[-.09, 0, .07, .36], [.09, 0, .07, .36], [0, .148, .24, .065], [0, -.148, .24, .065]]
  const line = block(1, .03, .02, .008)
  // Front and back of the same page; `out` is the face it sits on.
  for (const [turn, out] of [[0, .035], [Math.PI, .005]]) {
    const side = new THREE.Group()
    side.rotation.y = turn
    page.add(side)
    ;[four, zero, four].forEach((bars, i) => { for (const [dx, dy, width, height] of bars) add(side, block(width, height, .04, .008), ink, { at: [(i - 1) * .36 + dx, 1.02 + dy, out] }) })
    copies(side, line, faint, [[0, .7, out], [0, .6, out], [-.1, .38, out, .8], [0, .28, out], [-.15, .18, out, .7]])
    add(side, block(.72, .055, .02, .008), mark, { at: [-.14, .49, out] })
  }
  return group
}
