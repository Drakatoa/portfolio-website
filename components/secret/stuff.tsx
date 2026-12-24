"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { ChevronLeft, ChevronRight, Shuffle, X } from "lucide-react"
import { Charms } from "./charms"
import { SECRET } from "@/lib/secret"
import type { Single } from "./music"
import { still } from "./textbox"
import styles from "./secret.module.css"

/* eslint-disable @next/next/no-img-element */
export function Stuff({ singles }: { singles: Single[] }) {
  // The open album is whatever the address says, so every project has a link and Back closes it.
  const slug = usePathname().slice(SECRET.length + 1)
  const at = singles.findIndex((single) => single.slug === slug)
  const pushed = useRef(false)
  useEffect(() => { if (at < 0) pushed.current = false }, [at])
  const show = (i: number) => {
    const to = `${SECRET}/${singles[i].slug}`
    if (at >= 0) return window.history.replaceState(null, "", to)
    pushed.current = true
    window.history.pushState(null, "", to)
  }
  const close = () => {
    if (pushed.current) window.history.back()
    else window.history.replaceState(null, "", SECRET)
  }
  const shuffle = () => {
    const other = Math.floor(Math.random() * (singles.length - 1))
    show(at >= 0 && other >= at ? other + 1 : other)
  }
  return (
    <>
      <Charms singles={singles} onOpen={(id) => show(singles.findIndex((single) => single.id === id))} />
      <section className={styles.shop} aria-labelledby="shop-title">
        <header>
          <h2 id="shop-title">Singles &amp; EPs</h2>
          <button type="button" onClick={shuffle}><Shuffle size={17} aria-hidden="true" />Shuffle</button>
        </header>
        <ol className={styles.singles}>
          {singles.map((single, i) => <li key={single.id}><Cover single={single} onOpen={() => show(i)} /></li>)}
        </ol>
      </section>
      <Album single={singles[at] ?? null} onClose={close} onShuffle={shuffle}
        onStep={(by) => show((at + by + singles.length) % singles.length)} />
    </>
  )
}

// Hovering a cover cuts through its tracks, fast, like a bad gif.
function Cover({ single, onOpen }: { single: Single; onOpen: () => void }) {
  const [frame, setFrame] = useState(0)
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  const frames = [single.cover, ...single.tracks.map((track) => track.src)]
  const stop = () => { clearInterval(timer.current); setFrame(0) }
  useEffect(() => () => clearInterval(timer.current), [])
  const start = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse" || still()) return
    clearInterval(timer.current)
    const ready = [0]
    frames.forEach((src, i) => { if (i) { const image = new Image(); image.onload = () => ready.push(i); image.src = src } })
    let at = 0
    timer.current = setInterval(() => setFrame(ready[++at % ready.length]), 190)
  }
  return (
    <button type="button" onClick={onOpen} onPointerEnter={start} onPointerLeave={stop} aria-haspopup="dialog">
      <span className={styles.cover}>
        <img src={single.cover} width={640} height={640} alt="" loading="lazy" />
        {frame > 0 && <img src={frames[frame]} alt="" />}
      </span>
      <b>{single.name} - Single</b>
      <span>{single.year} · {single.what}</span>
    </button>
  )
}

type AlbumProps = { single: Single | null; onClose: () => void; onStep: (by: number) => void; onShuffle: () => void }

function Album({ single, onClose, onStep, onShuffle }: AlbumProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (single && !dialog.current?.open) dialog.current?.showModal()
    if (!single && dialog.current?.open) dialog.current.close()
  }, [single])
  return (
    <dialog ref={dialog} className={styles.album} aria-labelledby="album-title" onClose={() => { if (single) onClose() }}
      onClick={(event) => { if (event.target === dialog.current) onClose() }}
      onKeyDown={(event) => { if (event.key === "ArrowLeft") onStep(-1); if (event.key === "ArrowRight") onStep(1) }}>
      {single && (
        <div>
          <Tracks key={single.id} single={single} />
          <nav aria-label="Singles">
            <button type="button" aria-label="Previous single" onClick={() => onStep(-1)}><ChevronLeft aria-hidden="true" /></button>
            <button type="button" aria-label="Shuffle" onClick={onShuffle}><Shuffle size={19} aria-hidden="true" /></button>
            <button type="button" aria-label="Next single" onClick={() => onStep(1)}><ChevronRight aria-hidden="true" /></button>
            <button type="button" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
          </nav>
        </div>
      )}
    </dialog>
  )
}

function Tracks({ single }: { single: Single }) {
  const [playing, setPlaying] = useState<number | "video" | null>(null)
  const track = typeof playing === "number" ? single.tracks[playing] : null
  const advance = () => setPlaying((at) => (typeof at !== "number" ? 0 : at + 1 < single.tracks.length ? at + 1 : null))
  return (
    <>
      {playing === "video" && single.video ? <div className={styles.sleeve}><iframe src={single.video.href} title={`${single.name} video`} allow="autoplay; fullscreen" allowFullScreen /></div>
      : <button type="button" className={styles.sleeve} onClick={advance} aria-label={track ? "Next picture" : "Play the first picture"}>
        {track
          ? <img key={track.src} className={styles.shot} src={track.src} alt={track.alt} />
          : <img src={single.cover} width={640} height={640} alt={`Cover for ${single.name}.`} />}
      </button>}
      <div className={styles.notes}>
        <h3 id="album-title">{single.name}</h3>
        <p className={styles.by}>{single.year} · {single.what}</p>
        <ol className={styles.tracks}>
          {single.tracks.map(({ name }, i) => (
            <li key={name}>
              <button type="button" aria-pressed={playing === i} onClick={() => setPlaying(playing === i ? null : i)}>
                {playing === i ? <span className={styles.bars} aria-hidden="true"><i /><i /><i /></span> : <span aria-hidden="true">{i + 1}</span>}{name}
              </button>
            </li>
          ))}
        </ol>
        <p><strong>{single.lead}</strong> {single.body}</p>
        {(single.video || single.links.length > 0) && (
          <p className={styles.links}>
            {single.links.map(({ href, label, external }) => <a key={href} href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>{label}</a>)}
            {single.video && <button type="button" aria-pressed={playing === "video"} onClick={() => setPlaying(playing === "video" ? null : "video")}>{single.video.label}</button>}
          </p>
        )}
      </div>
    </>
  )
}
