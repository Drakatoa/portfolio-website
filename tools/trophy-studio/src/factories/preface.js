// 001 Preface: a hardcover standing ajar. The logo is the front cover, with the F inlaid in
// the pale purple the original uses for its tiles. Inside is a course: four modules, three done.
import * as THREE from "three"
import traced from "../vectors/001-preface.js"
import { extrudeLayer, frame, logoMaterial, mesh, roundedRect, slab } from "../logo.js"

const AJAR = .46
const HEIGHT = 1.42

// The block redrawn from the original logo's lines and arcs. The trace had rough edges and ran
// the tick's tile into the F.
const tile = (x) => `M${x + 49} 656H${x + 159}A49 49 0 0 1 ${x + 208} 705V815A49 49 0 0 1 ${x + 159} 864H${x + 49}A49 49 0 0 1 ${x} 815V705A49 49 0 0 1 ${x + 49} 656Z`
const BLOCK = "M50 0H724A50 50 0 0 1 774 50V569A50 50 0 0 1 724 619H339A75 75 0 0 1 298 482H494A49 49 0 0 0 543 433V416A49 49 0 0 0 494 367H292A75 75 0 0 1 295 249H610A49 49 0 0 0 659 200V183A49 49 0 0 0 610 134H199A49 49 0 0 0 150 183V816A50 50 0 0 1 100 866H50A50 50 0 0 1 0 816V50A50 50 0 0 1 50 0Z"
const vector = { ...traced, layers: traced.layers.map((layer) => layer.name === "block" ? { ...layer, d: BLOCK + tile(267) + tile(566) } : layer) }

// A half-round bar with softened ends, as tall as the covers and as deep as the closed book.
function spineShape(depth, bulge, height) {
  const shape = new THREE.Shape()
  shape.moveTo(.04, -depth / 2)
  shape.lineTo(.04, depth / 2)
  shape.lineTo(0, depth / 2)
  shape.absellipse(0, 0, bulge, depth / 2, Math.PI / 2, Math.PI * 1.5, false)
  shape.closePath()
  const bevel = .014
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: height - bevel * 2, curveSegments: 24, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2 })
  geometry.translate(0, 0, bevel)
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

export function create() {
  const fit = frame(vector, { height: HEIGHT, width: 1.5 })
  const width = fit.size.x
  const purple = logoMaterial("cover", "#70587c")
  const spineColor = logoMaterial("spine", "#594364")
  const lilac = logoMaterial("lilac", "#d9cbe8")
  const paper = logoMaterial("paper", "#f3eef8", { roughness: .85, metalness: 0 })
  const book = new THREE.Group()
  book.name = "001-book"
  const hinge = -width / 2

  // Everything that opens turns about the spine.
  const leaf = (angle, z) => {
    const group = new THREE.Group()
    group.position.set(hinge, 0, z)
    group.rotation.y = -angle
    book.add(group)
    return group
  }

  const cover = leaf(AJAR, .1)
  const face = new THREE.Group()
  face.position.x = width / 2
  face.add(
    mesh(slab(roundedRect(width - .03, HEIGHT - .03, .1, .015), -.015, .03, .008), lilac, "inlay"),
    mesh(extrudeLayer(vector, "block", fit, { z0: 0, z1: .075, bevel: .014, curveSegments: 10 }), purple, "cover"),
    mesh(extrudeLayer(vector, "marks", fit, { z0: .06, z1: .105, bevel: .008 }), lilac, "marks"),
  )
  cover.add(face)

  const pageWidth = width - .1, pageHeight = HEIGHT - .1
  for (const [angle, z] of [[.33, .085], [.21, .075], [.1, .065]]) {
    const page = mesh(new THREE.BoxGeometry(pageWidth, pageHeight, .008), paper, "page")
    page.position.set(pageWidth / 2 + .04, HEIGHT / 2, 0)
    leaf(angle, z).add(page)
  }
  const pages = mesh(new THREE.BoxGeometry(pageWidth, pageHeight, .13), paper, "pages")
  pages.position.set(hinge + .04 + pageWidth / 2, HEIGHT / 2, -.01)
  book.add(pages)

  for (let row = 0; row < 4; row++) {
    const y = HEIGHT - .32 - row * .25
    const done = row < 3
    const dot = mesh(new THREE.CylinderGeometry(.055, .055, .02, 20), done ? purple : lilac, "module")
    dot.rotation.x = Math.PI / 2
    dot.position.set(hinge + .22, y, .06)
    const line = mesh(new THREE.BoxGeometry(.62 - (row % 2) * .14, .05, .014), done ? purple : lilac, "module-name")
    line.position.set(hinge + .36 + line.geometry.parameters.width / 2, y, .06)
    book.add(dot, line)
  }

  // The same logo faces out from the back.
  const back = new THREE.Group()
  back.rotation.y = Math.PI
  back.position.z = -.08
  back.add(
    mesh(slab(roundedRect(width - .03, HEIGHT - .03, .1, .015), 0, .03, .008), lilac, "inlay"),
    mesh(extrudeLayer(vector, "block", fit, { z0: .01, z1: .06, bevel: .014, curveSegments: 10 }), purple, "back"),
    mesh(extrudeLayer(vector, "marks", fit, { z0: .05, z1: .09, bevel: .008 }), lilac, "marks"),
  )
  const spine = mesh(spineShape(.29, .075, HEIGHT), spineColor, "spine")
  spine.position.set(hinge, 0, .005)
  book.add(back, spine)

  // Turned so the resting view shows the cover and the spine.
  book.rotation.y = AJAR + .62
  const group = new THREE.Group()
  group.name = "001-preface"
  group.add(book)
  return group
}
