"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Eraser } from "lucide-react"
import { SECRET } from "@/lib/secret"
import { found, lines as talk } from "./lines"
import { Sticker } from "./sticker"
import { TextBox } from "./textbox"
import styles from "./secret.module.css"

const pokes = ["ow.", "ok, that one was fine.", "there's a whole page under this, you know."]
const stickers = [
  { id: "fish", name: "catfish", says: "that's catfish. don't tell him anything personal." },
  { id: "tiger", name: "tiger on a rocket", says: "careful. that rocket's lit." },
  { id: "stare", name: "appeara guy", says: "he looks at everyone like that." },
  { id: "paw", name: "pawkour cat", says: "the cat got out of the lab. it's fine." },
  { id: "lotus", name: "new delhi lotus", says: "that's from an olympics that never happened." },
]
const inks = [{ name: "red", value: "#e3001b" }, { name: "blue", value: "#3f78c9" }, { name: "pink", value: "#ff5fae" }]

type Line = { ink: string; points: [x: number, y: number][] }

/* eslint-disable @next/next/no-img-element */
export function Notebook() {
  const page = useRef<HTMLElement>(null)
  const paper = useRef<HTMLCanvasElement>(null)
  const lines = useRef<Line[]>([])
  const drawing = useRef<Line | null>(null)
  const poked = useRef(0)
  const said = useRef(0)
  const [ink, setInk] = useState(inks[0].value)
  // A mouse can always draw. A finger scrolls the page until a pen is picked up.
  const [holding, setHolding] = useState(false)
  const [text, setText] = useState(talk[0])
  const [hop, setHop] = useState(0)
  const [marked, setMarked] = useState(false)

  // Only the stars link here from the rest of the site.
  useEffect(() => {
    const from = document.referrer && new URL(document.referrer)
    if (from && from.origin === location.origin && !from.pathname.startsWith(SECRET)) setText(found)
  }, [])

  const paint = useCallback(() => {
    const canvas = paper.current
    const g = canvas?.getContext("2d")
    if (!canvas || !g) return
    const scale = window.devicePixelRatio || 1
    g.setTransform(scale, 0, 0, scale, 0, 0)
    g.clearRect(0, 0, canvas.width, canvas.height)
    g.lineCap = g.lineJoin = "round"
    g.lineWidth = 8
    for (const line of lines.current) {
      const [first, ...rest] = line.points
      g.strokeStyle = line.ink
      g.beginPath()
      g.moveTo(...first)
      let last = first
      for (const point of rest) {
        g.quadraticCurveTo(...last, (last[0] + point[0]) / 2, (last[1] + point[1]) / 2)
        last = point
      }
      g.lineTo(...last)
      g.stroke()
    }
  }, [])

  useEffect(() => {
    const canvas = paper.current!
    const fit = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth * (window.devicePixelRatio || 1)
      canvas.height = canvas.clientHeight * (window.devicePixelRatio || 1)
      paint()
    })
    fit.observe(canvas)
    return () => fit.disconnect()
  }, [paint])

  const spot = (event: React.PointerEvent): [number, number] => {
    const box = paper.current!.getBoundingClientRect()
    return [event.clientX - box.left, event.clientY - box.top]
  }
  const start = (event: React.PointerEvent) => {
    if (event.button || (event.pointerType === "touch" && !holding)) return
    paper.current!.setPointerCapture(event.pointerId)
    drawing.current = { ink, points: [spot(event)] }
    lines.current.push(drawing.current)
    paint()
  }
  const move = (event: React.PointerEvent) => {
    if (!drawing.current) return
    drawing.current.points.push(spot(event))
    paint()
  }
  const stop = () => {
    if (!drawing.current) return
    drawing.current = null
    if (!marked) setText("nice. i'm keeping that.")
    setMarked(true)
  }
  const wipe = () => {
    lines.current = []
    paint()
    setMarked(false)
    setHolding(false)
    setText("ok, clean page.")
  }
  const poke = () => {
    setText(pokes[poked.current++ % pokes.length])
    setHop((count) => count + 1)
  }
  // Pokes and stickers interrupt; the next press carries on from where he was.
  const next = () => {
    said.current = (said.current + 1) % talk.length
    setText(talk[said.current])
  }

  return (
    <section ref={page} className={styles.memo} aria-label="Introduction">
      <div className={styles.block} aria-hidden="true" />
      <div className={styles.gingham} aria-hidden="true" />
      <p className={styles.crop} aria-hidden="true">rajit goel</p>
      <h1 className={styles.note}>
        <span className={styles.hidden}>Rajit Goel. </span>
        <span>i make games,</span> <span>ai systems, and</span> <span>things you can</span> <span>play with.</span>
      </h1>
      <canvas ref={paper} className={styles.paper} data-pen={holding || undefined} aria-hidden="true"
        onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} />
      <DateStamp />
      <div className={styles.pens} role="group" aria-label="Pens">
        {inks.map(({ name, value }) => (
          <button key={name} type="button" aria-label={`${name} pen`} aria-pressed={ink === value} data-held={(holding && ink === value) || undefined} style={{ "--ink": value } as React.CSSProperties}
            onClick={() => { setHolding(!(holding && ink === value)); setInk(value) }}><i /></button>
        ))}
        {marked && <button type="button" className={styles.wipe} aria-label="wipe the page" onClick={wipe}><Eraser size={26} strokeWidth={1.75} aria-hidden="true" /></button>}
      </div>
      {/* The key restarts the hop on every poke. */}
      <button type="button" className={styles.me} onClick={poke} aria-label="Poke Rajit">
        <img key={hop} data-hop={hop > 0 || undefined} src="/secret/rajit.webp" width={882} height={808} alt="Rajit giving a thumbs-up, wearing glasses and a Hack the North lanyard." />
      </button>
      {stickers.map((sticker) => <Sticker key={sticker.id} {...sticker} page={page} onPeel={() => setText(sticker.says)} />)}
      <TextBox label="Main" text={text} onNext={next}>
        <a href="#stuff">stuff</a>
        <a href="#been">about</a>
        <a href="/rajit-goel-cv.pdf">cv</a>
        <a href="https://github.com/Drakatoa">github</a>
        <a href="/">normal site</a>
      </TextBox>
    </section>
  )
}

// Today's date, set after load so the server's clock never shows.
function DateStamp() {
  const [today, setToday] = useState<Date | null>(null)
  useEffect(() => setToday(new Date()), [])
  const part = (options: Intl.DateTimeFormatOptions) => today?.toLocaleDateString("en-US", options) ?? " "
  return <p className={styles.date}><span>{part({ month: "long" })}</span><b>{part({ day: "numeric" })}</b><span>{part({ weekday: "short" })}</span></p>
}
