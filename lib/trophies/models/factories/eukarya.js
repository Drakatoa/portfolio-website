// 014 Eukarya: the stage where life leaves the water. The game's Tiktaalik (posed and baked by
// tools/trophy-studio/bake/eukarya.js) hauls out onto the title screen's red cliffs, with the
// earlier stages, cells and a comb jelly, still below the surface.
import * as THREE from "three"
import { add, copies, dice, glow, paint, rod, v } from "../parts.js"

export function create(baked) {
  baked.updateMatrixWorld(true)
  const creature = baked.getObjectByName("tiktaalik-haul-out")
  const rock = new THREE.Box3().setFromObject(baked.getObjectByName("shore-rock"))
  const shore = rock.getCenter(v())
  creature.removeFromParent()
  baked.traverse((child) => { if (child.isMesh) { child.geometry.dispose(); child.material.dispose() } })

  const group = new THREE.Group()
  group.name = "014-eukarya"
  creature.material.color.set("#fff1d6").multiplyScalar(1.5)
  group.add(creature)
  const roll = dice(11)
  const clay = ["#b5674a", "#9c5440", "#c67c58"].map((color, i) => paint(`cliff-${i}`, color, { flatShading: true, roughness: .85 }))
  const grass = paint("grass", "#8b9b4a", { flatShading: true, roughness: .9 })
  const FLOOR = -.42

  // A rough column of rock from the sea bed up to `top`.
  const cliff = (x, z, radius, top, shade, green) => {
    const geometry = new THREE.CylinderGeometry(radius * .82, radius * 1.12, top - FLOOR, 7, 3)
    const p = geometry.attributes.position
    const seen = new Map()
    for (let i = 0; i < p.count; i++) {
      const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`
      if (!seen.has(key)) seen.set(key, 1 + (roll() - .5) * .22)
      p.setX(i, p.getX(i) * seen.get(key)); p.setZ(i, p.getZ(i) * seen.get(key))
    }
    geometry.computeVertexNormals()
    add(group, geometry, clay[shade], { at: [x, (top + FLOOR) / 2, z] })
    if (green) add(group, new THREE.CylinderGeometry(radius * .8, radius * .88, .05, 7), grass, { at: [x, top + .01, z] })
  }
  cliff(shore.x, shore.z, .3, rock.max.y - .02, 0)
  cliff(shore.x + .2, -.42, .3, .5, 1, true)
  cliff(shore.x - .2, -.55, .24, .72, 2, true)
  cliff(shore.x + .26, .32, .2, .16, 2)

  const bark = paint("bark", "#5b4032"), leaves = paint("leaves", "#6f8f45", { flatShading: true })
  const tree = (x, y, z, height, lean) => {
    const crown = v(x + lean, y + height, z)
    rod(group, v(x, y, z), crown, .022, bark, .014)
    for (const [dx, dz, size] of [[0, 0, .17], [.13, .04, .11], [-.13, -.03, .12]]) add(group, new THREE.IcosahedronGeometry(size, 1), leaves, { at: [crown.x + dx, crown.y + (dx ? -.02 : .02), z + dz], scale: [1.25, .32, 1] })
  }
  tree(shore.x + .24, .5, -.44, .42, .05)
  tree(shore.x - .24, .72, -.56, .38, -.06)
  tree(shore.x - .08, .72, -.5, .24, .05)

  // The sea, clear enough to see what came first.
  add(group, new THREE.CylinderGeometry(.98, .94, .07, 14), paint("sea-bed", "#c9b48a", { flatShading: true, roughness: .9 }), { at: [0, FLOOR, 0] })
  const water = add(group, new THREE.CylinderGeometry(.97, .97, .5, 14), paint("water", "#3fa3b5", { transparent: true, opacity: .42, depthWrite: false, roughness: .12 }), { at: [0, -.16, 0] })
  water.renderOrder = 2
  copies(group, new THREE.SphereGeometry(.07, 14, 10), glow("cell", "#7cf25a", .35), [[-.62, -.24, .5, 1], [-.4, -.14, .66, .7], [-.78, -.1, .3, .6], [-.2, -.28, .7, .8], [.3, -.22, .76, .6]])
  const jelly = paint("comb-jelly", "#bfe9ff", { emissive: "#7fc9ff", emissiveIntensity: .35, side: THREE.DoubleSide, flatShading: true })
  const bell = [[0, .13], [.05, .11], [.09, .05], [.11, -.03], [.15, -.1]].map(([r, y]) => new THREE.Vector2(r, y))
  add(group, new THREE.LatheGeometry(bell, 8), jelly, { at: [-.55, -.16, -.5] })
  add(group, new THREE.LatheGeometry(bell, 8), jelly, { at: [-.1, -.2, -.74], scale: .7 })
  // Turned so the resting view looks along the animal's side to its face.
  group.rotation.y = .7
  return new THREE.Group().add(group)
}
