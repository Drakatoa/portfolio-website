// 009 Zenz: the app icon as a still pool. The lotus keeps the logo's pink outline, and the orb
// it holds is the one you breathe with in the meditation screen.
import * as THREE from "three"
import { roundedRect, slab } from "../logo.js"
import { add, paint, petal, petalEdge, tube } from "../parts.js"

export function create() {
  const group = new THREE.Group()
  group.name = "009-zenz"
  const pool = add(group, slab(roundedRect(1.36, 1.36, .34, -.68), 0, .13, .03, 20), paint("pool", "#a9e3ea", { roughness: .25 }))
  pool.rotation.x = -Math.PI / 2
  const ripple = paint("ripple", "#e4fbfd", { roughness: .3 })
  for (const radius of [.4, .5, .61]) add(group, new THREE.TorusGeometry(radius, .009, 6, 64), ripple, { at: [0, .131, 0], turn: [Math.PI / 2, 0, 0] })

  const flower = new THREE.Group()
  flower.position.y = .15
  group.add(flower)
  const line = paint("outline", "#ec6cc0", { emissive: "#ec6cc0", emissiveIntensity: .2 })
  const fill = paint("petals", "#ffffff", { vertexColors: true, side: THREE.DoubleSide, roughness: .7 })
  const ring = (count, offset, spec, base, tip) => {
    const skin = petal(spec, base, tip), edge = tube(petalEdge(spec), .015, 60, 8, true)
    for (let i = 0; i < count; i++) {
      const holder = new THREE.Group()
      holder.rotation.y = (i + offset) / count * Math.PI * 2
      flower.add(holder)
      add(holder, skin, fill, { at: [0, 0, spec.from] })
      add(holder, edge, line, { at: [0, 0, spec.from] })
    }
  }
  ring(6, .5, { length: .62, width: .4, lean: .95, curl: -.95, cup: .35, from: .08 }, "#fff3fa", "#ffc4e6")
  ring(8, 0, { length: .62, width: .36, lean: 1.4, curl: -.75, cup: .3, from: .1 }, "#ffe9f6", "#ffb3df")

  const orb = new THREE.SphereGeometry(.27, 40, 28)
  const p = orb.attributes.position, colors = []
  const low = new THREE.Color("#8a5cf0"), high = new THREE.Color("#4aa3ff")
  for (let i = 0; i < p.count; i++) { const c = low.clone().lerp(high, p.getY(i) / .54 + .5); colors.push(c.r, c.g, c.b) }
  orb.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3))
  add(group, orb, paint("orb", "#ffffff", { vertexColors: true, roughness: .2, emissive: "#3b3fae", emissiveIntensity: .35 }), { at: [0, .74, 0] })

  // Balanced stones in the app's beige.
  const stone = ["#e9dfbf", "#d8cba4", "#f1e9cf"]
  stone.forEach((color, i) => add(group, new THREE.SphereGeometry(.105 - i * .024, 20, 14), paint("stone", color, { roughness: .8 }), { at: [.44 + i * .008, .165 + i * .068, .44 - i * .006], scale: [1.15, .46, 1] }))
  return group
}
