// 016 Appeara: the thinker from the app icon, climbing out of the icon tile and drawing the
// star in the air. The face is the icon's own linework wrapped onto the head; the limbs,
// hand and pencil follow the icon's positions, in its 360 px units.
import * as THREE from "three"
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js"
import vector from "../vectors/016-appeara.js"
import { logoMaterial, mesh, roundedRect, shapesFrom, slab } from "../logo.js"

const UNIT = .004
const TILE = .1
const HEAD = { x: 148, y: 145, r: 105 }
const at = (x, y, z = 0) => new THREE.Vector3((x - 165) * UNIT, TILE + (352 - y) * UNIT, z)

// Evens out the steps the tracer left along the face lines.
function smooth(points, reach) {
  const closed = new THREE.CatmullRomCurve3(points.slice(0, -1).map((p) => new THREE.Vector3(p.x, p.y, 0)), true, "centripetal")
  const length = closed.getLength()
  const even = closed.getSpacedPoints(Math.max(12, Math.round(length / 1.5))).slice(0, -1)
  const n = even.length
  return even.map((_, i) => {
    const sum = new THREE.Vector2()
    for (let k = -reach; k <= reach; k++) { const p = even[(i + k + n) % n]; sum.x += p.x; sum.y += p.y }
    return sum.divideScalar(reach * 2 + 1)
  })
}

// Wraps a flat shape onto the head. `lift` is how far its front stands off the skin.
function onHead(points, lift, thickness) {
  // Cut into small triangles first, so the shape bends with the head.
  const geometry = new TessellateModifier(12, 5).modify(new THREE.ExtrudeGeometry(new THREE.Shape(points), { depth: 1, bevelEnabled: false }))
  const p = geometry.attributes.position, normal = geometry.attributes.normal
  const radius = HEAD.r * UNIT
  for (let i = 0; i < p.count; i++) {
    const x = (p.getX(i) - HEAD.x) / HEAD.r, y = (HEAD.y - p.getY(i)) / HEAD.r
    const r = Math.hypot(x, y) || 1e-6
    const angle = r * 1.15
    // The shape's z = 0 side ends up in front, which keeps the winding right after the y flip.
    const reach = radius + lift - p.getZ(i) * thickness
    p.setXYZ(i, x / r * Math.sin(angle) * reach, y / r * Math.sin(angle) * reach, Math.cos(angle) * reach)
    normal.setXYZ(i, x / r * Math.sin(angle), y / r * Math.sin(angle), Math.cos(angle))
  }
  return geometry
}

export function create() {
  const group = new THREE.Group()
  group.name = "016-appeara"
  const skin = logoMaterial("skin", "#d6ccf8", { roughness: .7, metalness: 0 })
  const white = logoMaterial("eye", "#f6f3ff", { roughness: .6, metalness: 0 })
  const ink = logoMaterial("ink", "#0c0e1a", { roughness: .7 })
  const chalk = logoMaterial("star", "#dcd6fa", { emissive: "#dcd6fa", emissiveIntensity: .45 })
  // The icon's dark outline: a slightly larger shell seen from inside. Marked transparent so
  // castShadows skips it, or it would shade the figure within.
  const outline = new THREE.MeshBasicMaterial({ name: "outline", color: "#0c0e1a", side: THREE.BackSide, transparent: true })
  const EDGE = .016

  const ball = (centre, radius, material, scale = [1, 1, 1]) => {
    for (const [r, m] of [[radius, material], [radius + EDGE, outline]]) {
      const part = mesh(new THREE.SphereGeometry(r, 40, 28), m, m === outline ? "outline" : "ball")
      part.position.copy(centre)
      part.scale.set(...scale)
      group.add(part)
    }
  }
  const limb = (points, radius = .054) => {
    const curve = new THREE.CatmullRomCurve3(points)
    for (const [r, m] of [[radius, skin], [radius + EDGE, outline]]) group.add(mesh(new THREE.TubeGeometry(curve, 36, r, 14), m, m === outline ? "outline" : "limb"))
  }

  const plate = mesh(slab(roundedRect(.94, .94, .3, -.47), 0, TILE, .018), logoMaterial("tile", "#252b40", { roughness: .45, metalness: .3 }), "tile")
  plate.rotation.x = -Math.PI / 2
  group.add(plate)

  const centre = at(HEAD.x, HEAD.y)
  ball(centre, HEAD.r * UNIT, skin)
  const [head, ...rest] = shapesFrom(vector.layers.find((layer) => layer.name === "body").d)
    .sort((a, b) => Math.abs(THREE.ShapeUtils.area(b.getPoints(4))) - Math.abs(THREE.ShapeUtils.area(a.getPoints(4))))
  const feature = (points, lift, material, name) => {
    const part = mesh(onHead(points, lift, .03), material, name)
    part.position.copy(centre)
    group.add(part)
  }
  for (const hole of head.holes) feature(smooth(hole.getPoints(5), 3), .016, ink, "line")
  // The two whites of the eyes are the small shapes left inside those lines.
  for (const shape of rest) {
    const points = shape.getPoints(5)
    const box = new THREE.Box2().setFromPoints(points)
    if (box.max.y < 160 && box.max.x < 240) feature(smooth(points, 1), .024, white, "eye")
  }

  limb([at(145, 246), at(143, 300), at(146, 356)], .058)
  limb([at(140, 262), at(108, 296, .02), at(80, 356, .04)])
  const hand = at(253, 230, .47)
  limb([at(148, 264), at(172, 306, .13), at(204, 330, .28), at(236, 304, .41), hand])
  ball(hand, .088, skin, [1.05, .9, .9])

  const pencil = new THREE.Group()
  const LENGTH = .6
  const section = (from, to, r0, r1, material, name) => {
    const part = mesh(new THREE.CylinderGeometry(r1, r0, (to - from) * LENGTH, name === "eraser" || name === "ferrule" ? 18 : 6), material, name)
    part.position.y = ((from + to) / 2 - .5) * LENGTH
    pencil.add(part)
  }
  const wood = logoMaterial("wood", "#f2d0a6"), yellow = logoMaterial("pencil", "#f3b23c", { flatShading: true })
  section(0, .06, .003, .015, ink, "lead")
  section(.06, .2, .015, .046, wood, "wood")
  section(.2, .8, .046, .046, yellow, "pencil")
  section(.8, .88, .047, .047, logoMaterial("ferrule", "#5b6077", { metalness: .5, roughness: .4 }), "ferrule")
  section(.88, 1, .045, .042, logoMaterial("eraser", "#e0657e"), "eraser")
  const tip = at(292, 284, .56), eraser = at(209, 190, .47)
  pencil.position.copy(tip).lerp(eraser, .5)
  pencil.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), eraser.clone().sub(tip).normalize())
  group.add(pencil)

  // Drawn in one stroke, like the icon's star.
  const star = new THREE.Group()
  const corner = (i) => new THREE.Vector3(Math.sin(i * Math.PI * .8), Math.cos(i * Math.PI * .8), 0).multiplyScalar(.14)
  for (let i = 0; i < 5; i++) {
    const from = corner(i), to = corner(i + 1)
    const stroke = mesh(new THREE.CapsuleGeometry(.015, from.distanceTo(to), 4, 10), chalk, "star")
    stroke.position.copy(from).lerp(to, .5)
    stroke.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize())
    star.add(stroke)
  }
  star.position.copy(at(310, 302, .58))
  star.rotation.set(0, .1, -.12)
  group.add(star)
  return group
}
