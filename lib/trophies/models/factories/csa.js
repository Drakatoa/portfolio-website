// 011 UTD CSA shirt: the back of the shirt, Wang the tiger riding a chili-oil rocket, after the
// drawing by Chloe Tee. Positions are read straight off public/csa-chloe-final-sketch.png, so the
// front view lines up with it, in the shirt's own two inks.
import * as THREE from "three"
import { add, dice, outline, paint, rod, taper, tube, v } from "../parts.js"

const CREAM = "#feecc8", NAVY = "#455668", LINE = .013
// From the drawing (1440 px wide) to the model.
const at = (x, y, z = 0) => v((x - 740) / 900, (1400 - y) / 900 + .06, z)
const round = (width) => (t) => width * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, 1 - t / .22, (t - .78) / .22), 2)))

function star(radius) {
  const shape = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? radius * .5 : radius
    shape[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r)
  }
  shape.closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: radius * .3, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 2 })
  return geometry.translate(0, 0, -radius * .15)
}

export function create() {
  const group = new THREE.Group()
  group.name = "011-utd-csa"
  const cream = paint("cream", CREAM, { roughness: .8, emissive: "#3a3020" }), navy = paint("navy", NAVY, { roughness: .65 })
  const drawn = (part, width = LINE) => { outline(part, width, NAVY); return part }

  // A stripe wrapped part way round a limb. `from` and `to` are angles from its upper side.
  const stripe = (curve, width, t, from, to, thick = .009) => {
    const centre = curve.getPointAt(t), along = curve.getTangentAt(t)
    const up = v(-along.y, along.x, 0).normalize()
    if (up.y < 0) up.negate()
    const side = v().crossVectors(along, up).normalize()
    if (side.z < 0) side.negate()
    const points = []
    for (let i = 0; i <= 8; i++) { const a = from + (to - from) * i / 8; points.push(centre.clone().addScaledVector(up, Math.cos(a) * width(t)).addScaledVector(side, Math.sin(a) * width(t))) }
    add(group, tube(points, thick, 14, 7), navy)
  }
  const limb = (points, width) => {
    drawn(add(group, taper(points, width, "#ffffff", "#ffffff", 30, 18), cream))
    return new THREE.CatmullRomCurve3(points)
  }

  // On all fours, back arched, chest up.
  const back = (t) => round(.142)(t) * (.86 + .14 * Math.sin(t * Math.PI))
  const body = limb([at(640, 520), at(735, 510), at(850, 540), at(935, 610), at(965, 720)], back)
  for (const t of [.52, .63, .73]) for (const s of [1, -1]) stripe(body, back, t, s * .25, s * (t === .63 ? 1.25 : .95), .012)

  const paw = (x, y, z) => add(group, new THREE.SphereGeometry(.054, 22, 16), navy, { at: at(x, y, z).toArray(), scale: [1, 1.05, 1] })
  const leg = () => .044
  for (const s of [1, -1]) {
    // Hind legs, standing on the jar.
    const hind = (t) => .082 - t * .036
    const thigh = limb([at(945, 660, s * .06), at(942, 760, s * .13), at(905, 845, s * .165)], hind)
    for (const t of [.42, .6, .76]) stripe(thigh, hind, t, s * .5, s * 1.7)
    paw(897, 852, s * .168)
  }
  const fore = limb([at(690, 560, .07), at(705, 650, .14), at(702, 740, .168)], leg)
  for (const t of [.42, .58, .74]) stripe(fore, leg, t, .7, 2.2)
  paw(701, 742, .17)
  const raised = limb([at(650, 500, -.05), at(560, 462, -.07), at(450, 415, -.07)], leg)
  for (const t of [.46, .6, .73]) stripe(raised, leg, t, -.9, .9)
  paw(445, 413, -.07)

  const thin = () => .027
  const tail = limb([at(1010, 690), at(1140, 742, -.02), at(1270, 728, -.05), at(1338, 655, -.07), at(1285, 575, -.06), at(1190, 520, -.04), at(1148, 478, -.03)], thin)
  for (let t = .12; t < .9; t += .085) stripe(tail, thin, t, -1.3, 1.3, .0065)
  add(group, new THREE.SphereGeometry(.05, 20, 14), navy, { at: at(1172, 470, -.03).toArray(), scale: [1.15, .72, .8], turn: [0, 0, -.2] })

  // The head is a tilted egg; marks are given in drawing pixels and pushed out to its surface.
  const middle = at(725, 350, .075), tilt = -.2, egg = v(.194, .138, .165)
  const onHead = (x, y, lift = 0) => {
    const p = at(x, y).sub(middle).setZ(0).applyAxisAngle(v(0, 0, 1), -tilt)
    p.z = egg.z * Math.sqrt(Math.max(0, 1 - (p.x / egg.x) ** 2 - (p.y / egg.y) ** 2)) + lift
    return p.applyAxisAngle(v(0, 0, 1), tilt).add(middle)
  }
  const mark = (points, radius = .0095) => {
    const line = points.map(([x, y]) => onHead(x, y))
    add(group, tube(line, radius, 16, 8), navy)
    for (const end of [line[0], line.at(-1)]) add(group, new THREE.SphereGeometry(radius, 10, 8), navy, { at: end.toArray() })
  }
  for (const [x, y, turn] of [[688, 236, .3], [856, 283, -.62]]) {
    add(group, new THREE.SphereGeometry(.075, 24, 16), navy, { at: at(x, y, .05).toArray(), scale: [.92, 1, .5], turn: [0, 0, turn] })
    add(group, new THREE.SphereGeometry(.043, 20, 14), cream, { at: at(x, y + 6, .078).toArray(), scale: [.92, 1, .4], turn: [0, 0, turn] })
  }
  drawn(add(group, new THREE.SphereGeometry(1, 44, 32), cream, { at: middle.toArray(), scale: egg.toArray(), turn: [0, 0, tilt] }))
  for (const [x, y] of [[660, 330], [783, 372]]) add(group, new THREE.SphereGeometry(.0185, 16, 12), navy, { at: onHead(x, y).toArray(), scale: [1, 1, .6] })
  add(group, new THREE.SphereGeometry(.0165, 14, 10), navy, { at: onHead(709, 364).toArray(), scale: [1.1, .75, .7] })
  mark([[671, 356], [668, 370], [682, 380], [699, 372], [707, 366]], .0065); mark([[707, 366], [712, 385], [730, 397], [746, 393], [750, 384]], .0065)
  // Tongue out.
  drawn(add(group, new THREE.SphereGeometry(.024, 18, 12), cream, { at: onHead(698, 402).toArray(), scale: [.85, 1.15, .45], turn: [0, 0, tilt] }), .0065)
  mark([[744, 262], [736, 304]]); mark([[698, 269], [738, 277], [776, 291]]); mark([[707, 298], [730, 306], [753, 316]])
  mark([[572, 290], [606, 292]]); mark([[566, 318], [600, 316], [632, 322]]); mark([[572, 350], [602, 342]])
  mark([[812, 389], [845, 408], [876, 424]]); mark([[850, 385], [878, 400]]); mark([[826, 430], [850, 446]])

  // The jar, flying base first. Its own +y points at the base, -y at the cap.
  const rocket = new THREE.Group()
  rocket.position.copy(at(740, 885))
  rocket.rotation.z = 1.03
  group.add(rocket)
  const lathe = (points, material, sides = 40) => add(rocket, new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), sides), material)
  drawn(lathe([[0, -.35], [.13, -.35], [.13, -.31], [.178, -.27], [.186, -.12], [.176, -.1], [.176, .12], [.186, .14], [.198, .28], [.15, .35], [0, .35]], cream))
  for (const [y, r] of [[-.105, .178], [.125, .18], [-.292, .155], [.285, .196]]) add(rocket, new THREE.TorusGeometry(r, y > .2 || y < -.2 ? .004 : .009, 8, 48), navy, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] })
  drawn(add(rocket, new THREE.CylinderGeometry(.152, .152, .075, 40), cream, { at: [0, -.375, 0] }))
  for (const y of [-.352, -.366]) add(rocket, new THREE.TorusGeometry(.153, .004, 6, 48), navy, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] })

  // Label on both sides: two rows of dots and the little portrait, upright when the jar is.
  for (const face of [0, Math.PI]) {
    const label = new THREE.Group()
    label.rotation.y = face
    rocket.add(label)
    for (const side of [-.98, .98]) for (const y of [-.058, .01, .078]) add(label, new THREE.TorusGeometry(.0145, .0042, 6, 20), navy, { at: [Math.sin(side) * .178, y, Math.cos(side) * .178], turn: [0, side, 0] })
    const portrait = new THREE.Group()
    portrait.position.set(0, .01, .168)
    portrait.rotation.z = Math.PI
    label.add(portrait)
    add(portrait, new THREE.CylinderGeometry(.084, .084, .03, 36), navy, { turn: [Math.PI / 2, 0, 0] })
    add(portrait, new THREE.CylinderGeometry(.07, .07, .036, 36), cream, { turn: [Math.PI / 2, 0, 0] })
    const flat = [1, 1, .3]
    add(portrait, new THREE.SphereGeometry(.04, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), navy, { at: [0, -.058, .014], scale: [1.15, .9, .25] })
    for (const s of [1, -1]) add(portrait, new THREE.SphereGeometry(.012, 12, 8), navy, { at: [s * .028, .044, .018], scale: flat })
    add(portrait, new THREE.SphereGeometry(.038, 20, 14), navy, { at: [0, .012, .018], scale: [1.1, 1, .3] })
    add(portrait, new THREE.SphereGeometry(.031, 20, 14), cream, { at: [0, .003, .024], scale: [1.12, .95, .35] })
    for (const s of [1, -1]) add(portrait, new THREE.SphereGeometry(.0042, 8, 6), navy, { at: [s * .013, .005, .035] })
    add(portrait, new THREE.SphereGeometry(.0042, 8, 6), navy, { at: [0, -.006, .036], scale: [1.4, .8, 1] })
  }

  // Chili crisp pouring out of the cap: one jagged mass, bits in it, crumbs trailing off.
  const roll = dice(23)
  const pour = new THREE.CylinderGeometry(.13, .03, .36, 11, 5)
  const p = pour.attributes.position, seen = new Map()
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`
    if (!seen.has(key)) seen.set(key, .88 + roll() * .38)
    p.setX(i, p.getX(i) * seen.get(key)); p.setZ(i, p.getZ(i) * seen.get(key))
  }
  pour.computeVertexNormals()
  drawn(add(rocket, pour, cream, { at: [0, -.58, 0] }))
  const bit = (parent, place, size) => drawn(add(parent, new THREE.IcosahedronGeometry(size, 1), cream, { at: place, scale: [1.2, .75, 1], turn: [roll() * 3, roll() * 3, roll() * 3] }), .007)
  for (let i = 0; i < 15; i++) {
    const down = roll(), a = i * 2.4, r = .128 - down * .085
    bit(rocket, [Math.cos(a) * r, -.44 - down * .26, Math.sin(a) * r], .013 + roll() * .007)
  }
  for (const [x, y, z] of [[1096, 1262, .04], [1150, 1282, -.03], [1212, 1342, .02], [1322, 1340, -.04], [1376, 1330, .03], [1357, 1220, 0]]) bit(group, at(x, y, z).toArray(), .02)

  // Sparks and stars from the raised paw. Cream, since they sit against the dark page.
  const spark = (points) => add(group, taper(points.map(([x, y, z]) => at(x, y, z)), round(.012), "#ffffff", "#ffffff", 24, 8), cream)
  spark([[396, 378, -.07], [364, 250, -.03], [410, 147, .02]]); spark([[384, 380, -.07], [295, 290, -.1], [177, 228, -.12]])
  spark([[380, 395, -.07], [290, 392, -.04], [208, 413, 0]]); spark([[372, 422, -.07], [338, 426, -.08], [305, 432, -.1]]); spark([[378, 440, -.07], [312, 520, -.06], [320, 612, -.02]])
  for (const [x, y, z, size, turn] of [[116, 175, -.14, .058, .1], [120, 438, .02, .05, -.3], [497, 133, .04, .036, .5], [286, 668, 0, .04, .2]]) add(group, star(size), cream, { at: at(x, y, z).toArray(), turn: [0, 0, turn] })

  add(group, new THREE.CylinderGeometry(.25, .29, .07, 40), navy, { at: [0, .035, 0] })
  add(group, new THREE.TorusGeometry(.252, .007, 8, 48), cream, { at: [0, .068, 0], turn: [Math.PI / 2, 0, 0] })
  rod(group, v(0, .06, 0), v(0, .47, 0), .028, navy)
  // Turned to cancel the stage's resting angle, so it opens on the drawing's own view.
  group.rotation.y = .24
  return new THREE.Group().add(group)
}
