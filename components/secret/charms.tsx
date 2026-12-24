"use client"

import { useEffect, useRef } from "react"
import art from "./charms.json"
import type { Single } from "./music"
import { still } from "./textbox"
import styles from "./secret.module.css"

// Every charm is a weight on a chain: gravity, a springy chain, a body that swings from the ring,
// and a twist that shows the back. They bump into each other.
type Charm = {
  chain: HTMLElement; body: HTMLElement; turn: HTMLElement
  // Where it's clipped to the bag, chain length, and size.
  ax: number; ay: number; length: number; radius: number
  x: number; y: number; vx: number; vy: number
  angle: number; spin: number; twist: number; twirl: number
  held: { x: number; y: number } | null
}

// The order they hang on the bag: big and small, dark and bright, mixed up.
const hanging = ["012", "015", "003", "016", "011", "004", "001", "013", "007", "010", "009", "002", "014", "008", "005", "006"]

const GRAVITY = 2600
const sizes = art as unknown as Record<string, Record<"f" | "b", [w: number, h: number, holeX: number, holeY: number]>>

export function Charms({ singles, onOpen }: { singles: Single[]; onOpen: (id: string) => void }) {
  const list = useRef<HTMLUListElement>(null)
  const charms = useRef<Charm[]>([])
  const wake = useRef(() => {})
  const grab = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null)
  const dragged = useRef(false)

  useEffect(() => {
    const rows = Array.from(list.current!.children) as HTMLElement[]
    const calm = still()
    const measure = () => {
      charms.current = rows.map((row, i) => {
        const css = getComputedStyle(row)
        const length = parseFloat(css.getPropertyValue("--length")), size = parseFloat(css.getPropertyValue("--size"))
        const [chain, body] = Array.from(row.children) as HTMLElement[]
        const before = charms.current[i]
        return {
          chain, body, turn: body.querySelector<HTMLElement>("[data-turn]")!,
          ax: row.offsetLeft + row.offsetWidth / 2, ay: row.offsetTop, length, radius: size * .42,
          x: 0, y: length, vx: 0, vy: 0, angle: 0, spin: 0, twist: before?.twist ?? 0, twirl: 0, held: null,
        }
      })
      wake.current()
    }

    let frame = 0, last = 0, seen = false, clock = 0
    const step = (dt: number) => {
      const all = charms.current
      clock += dt
      for (const [i, c] of all.entries()) {
        const beforeX = c.vx
        if (c.held) {
          c.vx = (c.held.x - c.x) * 22
          c.vy = (c.held.y - c.y) * 22
        } else {
          c.vy += GRAVITY * dt
          if (!calm) c.vx += Math.sin(clock * 1.3 + i * 1.9) * 26 * dt
          const drag = Math.exp(-(calm ? 5 : .75) * dt)
          c.vx *= drag; c.vy *= drag
        }
        // The chain only pulls when it's tight.
        const far = Math.hypot(c.x, c.y) || 1, over = far - c.length
        if (over > 0) {
          const nx = c.x / far, ny = c.y / far, away = c.vx * nx + c.vy * ny
          const pull = (over * 900 + away * 26) * dt
          c.vx -= nx * pull; c.vy -= ny * pull
        }
        c.x += c.vx * dt; c.y += c.vy * dt
        c.spin += (-c.angle * 34 - c.spin * (calm ? 9 : 1.7) + (c.vx - beforeX) / dt * .006) * dt
        c.spin = Math.max(-14, Math.min(14, c.spin))
        c.angle += c.spin * dt
        c.twirl += (-c.twist * 5 - c.twirl * (calm ? 6 : .85)) * dt
        c.twist += c.twirl * dt
      }
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j]
        const dx = b.ax + b.x - Math.sin(b.angle) * b.radius - a.ax - a.x + Math.sin(a.angle) * a.radius
        const dy = b.ay + b.y + Math.cos(b.angle) * b.radius - a.ay - a.y - Math.cos(a.angle) * a.radius
        const gap = Math.hypot(dx, dy) || 1, touch = a.radius + b.radius
        if (gap >= touch) continue
        const nx = dx / gap, ny = dy / gap, push = (touch - gap) / 2
        if (!a.held) { a.x -= nx * push; a.y -= ny * push }
        if (!b.held) { b.x += nx * push; b.y += ny * push }
        const hit = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
        if (hit <= 0) continue
        if (!a.held) { a.vx -= nx * hit * .8; a.vy -= ny * hit * .8; a.twirl -= hit * .012 }
        if (!b.held) { b.vx += nx * hit * .8; b.vy += ny * hit * .8; b.twirl += hit * .012 }
      }
    }
    const draw = () => {
      for (const c of charms.current) {
        c.chain.style.height = `${Math.hypot(c.x, c.y)}px`
        c.chain.style.transform = `rotate(${Math.atan2(-c.x, c.y)}rad)`
        c.body.style.transform = `translate(${c.x}px, ${c.y}px) rotate(${c.angle}rad)`
        c.turn.style.transform = `rotateY(${c.twist}rad)`
      }
    }
    const tick = (now: number) => {
      const passed = Math.min(.05, (now - last) / 1000)
      last = now
      const steps = Math.max(1, Math.ceil(passed / .006))
      if (passed > 0) for (let i = 0; i < steps; i++) step(passed / steps)
      draw()
      const busy = charms.current.some((c) => c.held || Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.twirl) * 40 + Math.abs(c.spin) * 40 > 3)
      frame = seen && (!calm || busy) ? requestAnimationFrame(tick) : 0
    }
    wake.current = () => { if (!frame && seen) { last = performance.now(); frame = requestAnimationFrame(tick) } }

    const resize = new ResizeObserver(measure)
    resize.observe(list.current!)
    const sight = new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; wake.current() })
    sight.observe(list.current!)
    // Scrolling shakes the bag.
    let top = window.scrollY
    const shake = () => {
      const by = Math.max(-90, Math.min(90, window.scrollY - top))
      top = window.scrollY
      if (seen && !calm) for (const [i, c] of charms.current.entries()) { c.vx += by * (i % 2 ? .9 : -.7); c.twirl += by * (i % 3 ? .012 : -.016) }
    }
    window.addEventListener("scroll", shake, { passive: true })
    return () => { cancelAnimationFrame(frame); resize.disconnect(); sight.disconnect(); window.removeEventListener("scroll", shake) }
  }, [])

  const reach = (c: Charm, event: React.PointerEvent) => {
    const bag = list.current!.getBoundingClientRect()
    let x = event.clientX - bag.left - c.ax, y = event.clientY - bag.top - c.ay
    // The chain stretches a bit, then stops you.
    const far = Math.hypot(x, y), most = c.length * 1.05 + 60
    if (far > most) { const give = (most + (far - most) * .15) / far; x *= give; y *= give }
    return { x, y }
  }

  return (
    <section id="stuff" className={styles.bag} aria-labelledby="bag-title">
      <ul ref={list} className={styles.charms}>
        {hanging.map((id, i) => {
          const single = singles.find((item) => item.id === id)!
          const drop = () => { grab.current = null; charms.current[i].held = null }
          return (
            <li key={id}>
              <span className={styles.chain} aria-hidden="true" />
              <button type="button" className={styles.charm} aria-haspopup="dialog"
                onClick={() => { if (!dragged.current) onOpen(id); dragged.current = false }}
                onPointerEnter={(event) => { const c = charms.current[i]; if (c && event.pointerType === "mouse" && !still() && Math.abs(c.twirl) < 2) { c.twirl += 7.4; wake.current() } }}
                onPointerDown={(event) => {
                  if (event.button) return
                  dragged.current = false
                  const c = charms.current[i], from = reach(c, event)
                  grab.current = { x: event.clientX, y: event.clientY, dx: from.x - c.x, dy: from.y - c.y }
                }}
                onPointerMove={(event) => {
                  if (!grab.current) return
                  const { x, y, dx, dy } = grab.current, c = charms.current[i]
                  if (!c.held && Math.hypot(event.clientX - x, event.clientY - y) < 6) return
                  if (!c.held) { dragged.current = true; event.currentTarget.setPointerCapture(event.pointerId) }
                  const to = reach(c, event)
                  c.held = { x: to.x - dx, y: to.y - dy }
                  wake.current()
                }}
                onPointerUp={drop} onPointerCancel={drop}
                onPointerLeave={() => { if (!charms.current[i]?.held) grab.current = null }}>
                <span className={styles.turn} data-turn>
                  <Side id={id} side="f" /><Side id={id} side="b" />
                </span>
                <span className={styles.tag}>{single.name}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <h2 id="bag-title">stuff i made</h2>
    </section>
  )
}

function Side({ id, side }: { id: string; side: "f" | "b" }) {
  const [w, h, x, y] = sizes[id][side]
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/secret/charm-${id}-${side}.webp`} data-side={side} alt="" draggable={false}
      style={{ "--w": w, "--h": h, "--x": x, "--y": y } as React.CSSProperties} />
  )
}
