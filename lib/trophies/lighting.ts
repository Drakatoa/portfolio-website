import * as THREE from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"

// Soft, saturated light, with a faint room reflection and real shadows between its
// parts. Stronger reflections wash the brand colours out.
export function lightScene(scene: THREE.Scene, rimColor: string, environment: THREE.Texture) {
  scene.environment = environment
  scene.environmentIntensity = .28
  scene.add(new THREE.HemisphereLight(0xffffff, 0x42404e, .8))
  const rim = new THREE.DirectionalLight(rimColor, 2.4)
  rim.position.set(3, 2, -3)
  scene.add(rim)
  const key = new THREE.DirectionalLight(0xffffff, 2.7)
  key.position.set(-3, 5, 4)
  key.castShadow = true
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.radius = 4
  key.shadow.bias = -.0004
  key.shadow.normalBias = .02
  const view = key.shadow.camera
  view.left = view.bottom = -2.2
  view.right = view.top = 2.2
  view.near = 2
  view.far = 12
  scene.add(key)
}

export function roomReflections(renderer: THREE.WebGLRenderer) {
  const generator = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  const target = generator.fromScene(room, .04)
  room.dispose()
  generator.dispose()
  return target
}

export function castShadows(object: THREE.Object3D) {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    const materials: THREE.Material[] = Array.isArray(child.material) ? child.material : [child.material]
    child.castShadow = !materials.some((material) => material.transparent)
    child.receiveShadow = true
  })
}
