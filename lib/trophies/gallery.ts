import * as THREE from "three"
import type { Project } from "@/lib/projects"
import { getProjectWedgeColors } from "@/lib/project-colors"
import { trophyModels } from "./models"
import { castShadows, lightScene, roomReflections } from "./lighting"

const initialAngle = -.32

function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    child.geometry.dispose()
    for (const material of Array.isArray(child.material) ? child.material : [child.material]) {
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose()
      material.dispose()
    }
  })
}

// Moves a model so it turns about its own middle.
function centred(model: THREE.Object3D) {
  const middle = new THREE.Box3().setFromObject(model, true).getCenter(new THREE.Vector3())
  model.position.x -= middle.x
  model.position.z -= middle.z
  return model
}

// Project trophies from tools/trophy-studio. Logo trophies are built in code; the two game
// meshes (003, 014) load as GLB and appear when ready.
function artifact(project: Project, onLoad: (model: THREE.Object3D) => void) {
  const group = new THREE.Group()
  const made = trophyModels[project.id]?.()
  if (made instanceof Promise) made.then((model) => onLoad(centred(model))).catch(() => {})
  else if (made) group.add(centred(made))

  group.rotation.y = initialAngle
  return group
}

// Idle spin: trophies turn slowly, the one on stage until someone picks it up (reset starts it again).
const SPIN_SPEED = .45 // radians per second, ≈14 s per turn

// Shelf trophies are small and slow, so half the frames are enough.
const SHELF_MS = 30

const FLIGHT_MS = 560
const TURN = Math.PI * 2
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4
type Box = { left: number; top: number; width: number; height: number }
// A trophy on its way to a new slot. Boxes are relative to the canvas, which scrolls with the page.
type Flight = { from: Box; start: number; angle: number; tilt: number }

type Size = { height: number; middle: number; radius: number; base: number }
// How far the bottom tenth of a model reaches from the axis it turns about.
function baseOf(model: THREE.Object3D, { min, max }: THREE.Box3) {
  const top = min.y + (max.y - min.y) * .1
  const point = new THREE.Vector3()
  let reach = 0
  model.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    const { position } = child.geometry.attributes
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).applyMatrix4(child.matrixWorld)
      if (point.y <= top) reach = Math.max(reach, Math.hypot(point.x, point.z))
    }
  })
  return reach
}
// The space a model needs at any angle: its height, and the circle it sweeps as it turns.
function sizeOf(model: THREE.Object3D): Size {
  const angle = model.rotation.clone()
  model.rotation.set(0, 0, 0)
  model.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(model, true)
  model.rotation.copy(angle)
  if (box.isEmpty()) return { height: 1.6, middle: .8, radius: .8, base: .4 }
  const { min, max } = box
  return { height: max.y - min.y, middle: (max.y + min.y) / 2, radius: Math.max(Math.abs(min.x), max.x, Math.abs(min.z), max.z), base: baseOf(model, box) }
}

// Fits the model to the frame, looking slightly down at it.
const nearest = new THREE.Vector3()
function frameTo(camera: THREE.PerspectiveCamera, aspect: number, { height, middle, radius, base }: Size) {
  const reach = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  let distance = Math.max(height / 2, radius / aspect) * 1.2 / reach + radius * .6
  camera.aspect = aspect
  camera.updateProjectionMatrix()
  // Seen from above, the near edge of a wide base hangs lowest. Back off until it fits.
  for (let tries = 0; tries < 12; tries++) {
    camera.position.set(0, middle + distance * .2, distance * .98)
    camera.lookAt(0, middle, 0)
    camera.updateMatrixWorld()
    if (nearest.set(0, middle - height / 2, base).project(camera).y > -.95) break
    distance *= 1.03
  }
}

// onTurn reports whether an exhibit is away from its resting angle (drag) or back (reset).
export function createGallery(canvas: HTMLCanvasElement, root: HTMLElement, projects: Project[], onUnavailable: () => void, onTurn: (id: string, turned: boolean) => void = () => {}) {
  // Ask for the context ourselves: when the browser refuses one (too many contexts, GPU reset),
  // throw a plain error so callers fall back to the poster images instead of Three logging a crash.
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" })
  if (!gl || gl.isContextLost()) throw new Error("WebGL unavailable")
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.setClearColor(0x000000, 0)
  renderer.autoClear = false
  // "Soft" lighting from the trophy studio: lower light plus Khronos Neutral tone
  // mapping, so light brand colours keep their hue instead of clipping to white.
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  const environment = roomReflections(renderer)
  let frame = 0
  let disposed = false
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  let lastFrame = 0
  let lastShelf = 0
  const invalidate = () => { if (!frame && !disposed) frame = requestAnimationFrame(paint) }
  const find = (id: string) => root.querySelector<HTMLElement>(`[data-trophy="${id}"]`)!
  const shelfOf = (element: HTMLElement) => element.closest<HTMLElement>("[data-shelf]")
  const exhibits = projects.map((project, index) => {
    const element = find(project.id)
    const scene = new THREE.Scene()
    const model = artifact(project, (loaded) => {
      // A GLB that arrives after the view was released is freed instead of shown.
      if (disposed) disposeObject(loaded)
      else { castShadows(loaded); model.add(loaded); exhibit.size = sizeOf(model); exhibit.pictured = ""; invalidate() }
    })
    castShadows(model)
    scene.add(model)
    lightScene(scene, getProjectWedgeColors(project.title).light, environment.texture)
    const camera = new THREE.PerspectiveCamera(35, 1, .1, 30)
    const shelf = shelfOf(element)
    // Each one starts a bit further round than the last, so the shelf doesn't turn in step.
    if (shelf && !reducedMotion) model.rotation.y += index * .4
    // `pictured` is the size of the picture in the slot, empty when it needs taking again.
    const exhibit = { id: project.id, element, shelf, scene, model, camera, spinning: !reducedMotion, flight: null as Flight | null, pictured: "", size: sizeOf(model) }
    return exhibit
  })
  type Exhibit = (typeof exhibits)[number]
  // Where a trophy is right now, part way along its flight if it has one.
  function place(exhibit: Exhibit, now: number): Box {
    const rect = exhibit.element.getBoundingClientRect()
    const origin = canvas.getBoundingClientRect()
    const box = { left: rect.left - origin.left, top: rect.top - origin.top, width: rect.width, height: rect.height }
    if (!exhibit.flight) return box
    const { from, start } = exhibit.flight
    const k = easeOutQuart(THREE.MathUtils.clamp((now - start) / FLIGHT_MS, 0, 1))
    const mix = THREE.MathUtils.lerp
    return { left: mix(from.left, box.left, k), top: mix(from.top, box.top, k), width: mix(from.width, box.width, k), height: mix(from.height, box.height, k) }
  }
  // Draws the shelf trophies side by side on the big canvas and copies each to its slot. This
  // runs before the frame is cleared, so they never show there. Returns whether any still turn.
  function pictures(now: number) {
    const due = now - lastShelf >= SHELF_MS
    const step = Math.min((now - lastShelf) / 1000, .05)
    if (due) lastShelf = now
    const ratio = renderer.getPixelRatio()
    const scale = Math.min(window.devicePixelRatio, 2)
    let turning = false
    let x = 0, y = 0, row = 0
    let drawn: { slot: HTMLCanvasElement; x: number; y: number }[] = []
    const copy = () => {
      for (const { slot, x, y } of drawn) {
        const context = slot.getContext("2d")!
        context.clearRect(0, 0, slot.width, slot.height)
        context.drawImage(canvas, x, canvas.height - y - slot.height, slot.width, slot.height, 0, 0, slot.width, slot.height)
      }
      drawn = []; x = y = row = 0
    }
    for (const exhibit of exhibits) {
      const slot = exhibit.shelf && exhibit.element.querySelector("canvas")
      if (!slot) continue
      const width = slot.clientWidth, height = slot.clientHeight
      const key = exhibit.flight ? "flying" : `${width}x${height}x${scale}`
      if (!width || !height) continue
      const rect = slot.getBoundingClientRect()
      const turns = exhibit.spinning && !exhibit.flight && rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth
      if (turns) turning = true
      if (exhibit.pictured === key && !(turns && due)) continue
      if (exhibit.pictured !== key) { slot.width = Math.round(width * scale); slot.height = Math.round(height * scale) } // also clears it
      exhibit.pictured = key
      if (exhibit.flight) continue
      if (turns) exhibit.model.rotation.y += SPIN_SPEED * step
      if (x + slot.width > canvas.width) { x = 0; y += row; row = 0 }
      if (y + slot.height > canvas.height) copy()
      frameTo(exhibit.camera, width / height, exhibit.size)
      renderer.setScissorTest(true)
      renderer.setViewport(x / ratio, y / ratio, slot.width / ratio, slot.height / ratio)
      renderer.setScissor(x / ratio, y / ratio, slot.width / ratio, slot.height / ratio)
      renderer.clear(true, true, true)
      renderer.render(exhibit.scene, exhibit.camera)
      drawn.push({ slot, x, y })
      x += slot.width; row = Math.max(row, slot.height)
    }
    copy()
    return turning
  }
  function paint(now: number) {
    frame = 0
    if (disposed || document.hidden) { lastFrame = 0; return }
    // Cap the step so a resumed loop doesn't jump the trophies forward.
    const step = lastFrame ? Math.min((now - lastFrame) / 1000, .05) : 0
    lastFrame = now
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (canvas.width !== Math.floor(width * renderer.getPixelRatio()) || canvas.height !== Math.floor(height * renderer.getPixelRatio())) renderer.setSize(width, height, false)
    for (const exhibit of exhibits) if (exhibit.shelf && exhibit.flight && now - exhibit.flight.start >= FLIGHT_MS) { exhibit.flight = null; exhibit.model.rotation.set(0, initialAngle, 0) }
    let animating = pictures(now)
    renderer.setScissorTest(false)
    renderer.clear(true, true, true)
    renderer.setScissorTest(true)
    // Trophies in flight go last, and the one heading for the stage passes in front.
    const order = exhibits.filter((exhibit) => !exhibit.shelf || exhibit.flight).sort((a, b) => (a.flight ? (a.shelf ? 1 : 2) : 0) - (b.flight ? (b.shelf ? 1 : 2) : 0))
    for (const exhibit of order) {
      const { camera, scene, model, flight } = exhibit
      const box = place(exhibit, now)
      if (flight) {
        const t = (now - flight.start) / FLIGHT_MS
        const left = 1 - easeOutQuart(THREE.MathUtils.clamp(t, 0, 1))
        model.rotation.set(flight.tilt * left, initialAngle + flight.angle * left, 0)
        if (t >= 1) exhibit.flight = null
        animating = true
      }
      const left = Math.max(0, box.left), right = Math.min(width, box.left + box.width)
      const top = Math.max(0, box.top), bottom = Math.min(height, box.top + box.height)
      if (right <= left || bottom <= top) continue
      // Off screen: stop spinning, but only once it is well clear of the edge.
      const screenTop = canvas.getBoundingClientRect().top
      if (!flight && (screenTop + bottom < -200 || screenTop + top > window.innerHeight + 200)) continue
      if (exhibit.spinning && !flight) { model.rotation.y += SPIN_SPEED * step; animating = true }
      frameTo(camera, box.width / box.height, exhibit.size)
      renderer.setViewport(box.left, height - box.top - box.height, box.width, box.height)
      renderer.setScissor(left, height - bottom, right - left, bottom - top)
      // Each trophy has its own depth range, so one flying over another must not be cut by it.
      if (flight) renderer.clearDepth()
      renderer.render(scene, camera)
    }
    // Keep the loop alive only while a trophy on screen is spinning; otherwise render on demand.
    if (animating) invalidate()
    else lastFrame = 0
  }
  let grab: { exhibit: Exhibit; pointer: number; x: number; y: number; startX: number; held: boolean } | null = null
  const hold = (exhibit: Exhibit) => { exhibit.spinning = false; onTurn(exhibit.id, true) }
  const down = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return
    const element = (event.target as Element).closest<HTMLElement>("[data-trophy]")
    const exhibit = exhibits.find((entry) => entry.element === element)
    if (!element || !exhibit || exhibit.shelf || exhibit.flight) return
    element.setPointerCapture(event.pointerId)
    // A mouse/pen press picks the trophy up and stops its idle spin (it stays put until reset).
    // A touch might be a page scroll, so it only counts once it moves horizontally.
    grab = { exhibit, pointer: event.pointerId, x: event.clientX, y: event.clientY, startX: event.clientX, held: event.pointerType !== "touch" }
    if (grab.held) hold(exhibit)
  }
  const move = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.pointer) return
    if (!grab.held) {
      if (Math.abs(event.clientX - grab.startX) <= 6) return
      grab.held = true
      hold(grab.exhibit)
    }
    const { model } = grab.exhibit
    model.rotation.y += (event.clientX - grab.x) * .012
    // Touch keeps vertical page scrolling; mouse also allows a bounded tilt.
    if (event.pointerType !== "touch") model.rotation.x = THREE.MathUtils.clamp(model.rotation.x + (event.clientY - grab.y) * .005, -.25, .25)
    grab.x = event.clientX; grab.y = event.clientY
    invalidate()
  }
  const up = (event: PointerEvent) => { if (event.pointerId === grab?.pointer) grab = null }
  root.addEventListener("pointerdown", down)
  root.addEventListener("pointermove", move)
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) root.addEventListener(type, up)
  const lost = (event: Event) => { event.preventDefault(); onUnavailable() }
  canvas.addEventListener("webglcontextlost", lost)
  window.addEventListener("scroll", invalidate, { passive: true })
  window.addEventListener("resize", invalidate)
  document.addEventListener("visibilitychange", invalidate)
  const resize = new ResizeObserver(invalidate)
  resize.observe(root)
  // Webfonts can change the collection's position after it has been mounted.
  document.fonts.ready.then(invalidate)
  invalidate()
  return {
    // Call after the [data-trophy] elements have changed hands; moved trophies fly to their new slot.
    rearrange() {
      const now = performance.now()
      grab = null
      for (const exhibit of exhibits) {
        const element = find(exhibit.id)
        if (element === exhibit.element) continue
        const box = place(exhibit, now)
        const { model } = exhibit
        exhibit.element = element
        exhibit.pictured = ""
        exhibit.shelf = shelfOf(element)
        exhibit.spinning = !reducedMotion
        if (reducedMotion) { model.rotation.set(0, initialAngle, 0); continue }
        // Going on stage takes a full turn; coming off takes the short way back to rest.
        const turned = THREE.MathUtils.euclideanModulo(model.rotation.y - initialAngle, TURN)
        exhibit.flight = {
          from: box,
          start: now, tilt: model.rotation.x, angle: !exhibit.shelf || turned > Math.PI ? turned - TURN : turned,
        }
      }
      invalidate()
    },
    reset(id: string) { const item = exhibits.find((entry) => entry.id === id); if (item) { item.model.rotation.set(0, initialAngle, 0); item.spinning = !reducedMotion; onTurn(id, false); invalidate() } },
    dispose() {
      disposed = true; cancelAnimationFrame(frame); resize.disconnect()
      root.removeEventListener("pointerdown", down); root.removeEventListener("pointermove", move)
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"] as const) root.removeEventListener(type, up)
      window.removeEventListener("scroll", invalidate); window.removeEventListener("resize", invalidate)
      document.removeEventListener("visibilitychange", invalidate); canvas.removeEventListener("webglcontextlost", lost)
      // Frees geometries, materials and textures (the Eukarya GLB carries one).
      for (const { scene } of exhibits) disposeObject(scene)
      environment.dispose()
      renderer.dispose(); renderer.forceContextLoss()
    },
  }
}
