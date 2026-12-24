"use client"

import { useRef } from "react"
import styles from "./secret.module.css"

// Peels off, leans into the direction it's dragged, and slaps back down where it's let go.
export function Sticker({ id, name, page, onPeel }: { id: string; name: string; page: React.RefObject<HTMLElement | null>; onPeel?: () => void }) {
  const at = useRef({ x: 0, y: 0, lean: 0 })
  const grab = useRef<{ x: number; y: number; last: number; put: (x: number, y: number) => void } | null>(null)
  // Works out how far this one can go with its middle still on the page.
  const lift = (sticker: HTMLElement) => {
    const box = sticker.getBoundingClientRect(), edge = page.current!.getBoundingClientRect()
    const midX = box.left + box.width / 2 - at.current.x, midY = box.top + box.height / 2 - at.current.y
    return (x: number, y: number) => {
      at.current.x = Math.min(edge.right - midX, Math.max(edge.left - midX, x))
      at.current.y = Math.min(edge.bottom - midY, Math.max(edge.top - midY, y))
      sticker.style.translate = `${at.current.x}px ${at.current.y}px`
      sticker.style.setProperty("--lean", `${at.current.lean}deg`)
    }
  }
  const drop = (event: React.PointerEvent<HTMLElement>) => { grab.current = null; delete event.currentTarget.dataset.up }
  return (
    <button type="button" className={styles.sticker} data-sticker={id} aria-label={`${name} sticker. Arrow keys move it.`}
      onPointerDown={(event) => {
        if (event.button) return
        event.currentTarget.setPointerCapture(event.pointerId)
        event.currentTarget.dataset.up = "true"
        grab.current = { x: event.clientX - at.current.x, y: event.clientY - at.current.y, last: event.clientX, put: lift(event.currentTarget) }
        onPeel?.()
      }}
      onPointerMove={(event) => {
        const held = grab.current
        if (!held) return
        at.current.lean += ((event.clientX - held.last) * 1.6 - at.current.lean) * .25
        held.last = event.clientX
        held.put(event.clientX - held.x, event.clientY - held.y)
      }}
      onPointerUp={drop} onPointerCancel={drop}
      onKeyDown={(event) => {
        const step = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[event.key]
        if (!step) return
        event.preventDefault()
        lift(event.currentTarget)(at.current.x + step[0], at.current.y + step[1])
      }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/secret/sticker-${id}.webp`} alt="" draggable={false} />
    </button>
  )
}
