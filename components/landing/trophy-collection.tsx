"use client"

import Image from "next/image"
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { ChevronLeft, ChevronRight, MoveHorizontal, RotateCcw } from "lucide-react"
import type { Project } from "@/lib/projects"
import { projectSlug } from "@/lib/project-pages"
import { projectGallery } from "@/lib/project-gallery"
import { projectFacts } from "@/lib/landing-projects"
import { getProjectWedgeColors, visibleProjectColor } from "@/lib/project-colors"
import { projectBlurbs } from "@/lib/project-blurbs"
import { neighbour, swapToStage } from "@/lib/trophies/slots"
import { ProjectActions } from "@/components/project-actions"
import { ProjectGallery } from "@/components/project-gallery"
import { ProjectHackathon } from "@/components/project-hackathon"
import { SelectionInk } from "./selection-ink"
import { selectionStyle } from "@/lib/selection-geometry"
import styles from "./trophies.module.css"
import landing from "./landing.module.css"

type Gallery = ReturnType<typeof import("@/lib/trophies/gallery").createGallery>

// ?project=<slug> puts that trophy on stage, and picking one keeps the address shareable.
const linked = (projects: Project[]) => {
  const slug = new URLSearchParams(window.location.search).get("project")
  return projects.find((project) => projectSlug(project) === slug)?.id
}
function remember(project: Project) {
  const url = new URL(window.location.href)
  url.searchParams.set("project", projectSlug(project))
  window.history.replaceState(window.history.state, "", url)
}

// Shelf labels drop subtitles; the full title shows on stage.
const shortTitle = (title: string) => title.split(/: | - /)[0]

const wedge = (project: Project) => ({ ...selectionStyle(shortTitle(project.title)), "--wedge-color": getProjectWedgeColors(project.title).color }) as CSSProperties

// One trophy on stage with its write-up, the rest on a shelf. Picking one trades their places.
export function TrophyCollection({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const shelf = useRef<HTMLUListElement>(null)
  const controller = useRef<Gallery | null>(null)
  const [ready, setReady] = useState(false)
  const [unavailable, setUnavailable] = useState(false)
  // Whether the trophy on stage is away from its resting angle; "reset" only applies then.
  const [turned, setTurned] = useState(false)
  const order = useMemo(() => projects.map((project) => project.id), [projects])
  const [slots, setSlots] = useState(() => swapToStage(order, linked(projects) ?? order[0]))
  const byId = useMemo(() => new Map(projects.map((project) => [project.id, project])), [projects])
  const current = byId.get(slots[0])!
  const [swapped, setSwapped] = useState(false)

  useEffect(() => {
    const element = root.current
    const surface = canvas.current
    if (!element || !surface) return
    let cancelled = false
    let dispose: (() => void) | undefined
    setReady(false)
    setUnavailable(false)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      import("@/lib/trophies/gallery").then(({ createGallery }) => {
        if (cancelled) return
        const gallery = createGallery(surface, element, projects, () => setUnavailable(true), (_, moved) => { setTurned(moved); if (moved) setCue(false) })
        controller.current = gallery
        dispose = gallery.dispose
        setReady(true)
      }).catch(() => { if (!cancelled) setUnavailable(true) })
    }, { rootMargin: "160px" })
    observer.observe(element)
    return () => { cancelled = true; observer.disconnect(); dispose?.(); controller.current = null }
  }, [projects])

  useLayoutEffect(() => controller.current?.rearrange(), [slots])

  // "Drag me" shows until a trophy has been turned once.
  const [cue, setCue] = useState(() => { try { return !localStorage.getItem("trophy-turned") } catch { return true } })
  useEffect(() => { if (!cue) try { localStorage.setItem("trophy-turned", "1") } catch {} }, [cue])

  // Which way the shelf can still scroll, for its arrows.
  const [room, setRoom] = useState({ left: false, right: false })
  function measure() {
    const row = shelf.current
    if (!row) return
    const left = row.scrollLeft > 2, right = row.scrollLeft + row.clientWidth < row.scrollWidth - 2
    setRoom((now) => (now.left === left && now.right === right ? now : { left, right }))
  }
  useEffect(() => {
    if (!shelf.current) return
    const observer = new ResizeObserver(measure)
    observer.observe(shelf.current)
    return () => observer.disconnect()
  }, [])
  const smooth = (): ScrollBehavior => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth")
  const slide = (direction: 1 | -1) => shelf.current?.scrollBy({ left: direction * shelf.current.clientWidth * .75, behavior: smooth() })

  function pick(id: string) {
    const slot = slots.indexOf(id)
    if (slot <= 0) return
    setSlots(swapToStage(slots, id))
    remember(byId.get(id)!)
    setTurned(false)
    setSwapped(true)
    // Keep the slot that just changed in view. scrollIntoView would move the page as well.
    const row = shelf.current
    const item = row?.children[slot - 1] as HTMLElement | undefined
    if (!row || !item) return
    const left = item.offsetLeft - row.offsetLeft
    if (left < row.scrollLeft || left + item.offsetWidth > row.scrollLeft + row.clientWidth) {
      row.scrollTo({ left: left - (row.clientWidth - item.offsetWidth) / 2, behavior: smooth() })
    }
  }
  const step = (direction: 1 | -1) => pick(neighbour(order, current.id, direction))
  const keys = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || (event.target as Element).closest("dialog")) return
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    event.preventDefault()
    step(event.key === "ArrowRight" ? 1 : -1)
  }

  const facts = projectFacts(current.id)
  const blurb = projectBlurbs[current.id]
  const shots = projectGallery(current, projectSlug(current))
  const still = !ready || unavailable
  return (
    <div ref={root} className={styles.collection} data-ready={ready && !unavailable} onKeyDown={keys}>
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
      <div className={styles.stage} style={{ "--project": visibleProjectColor(current.title) } as CSSProperties}>
        <div className={styles.backing} aria-hidden="true" />
        <div className={styles.slab} aria-hidden="true" />
        {/* Carried over from the original grid: Aigis sits on the panel and says hi. */}
        {current.id === "002" && (
          <div className={styles.easterEgg} aria-hidden="true"><span className={styles.aigis} /><span className={styles.aigisLine}>Oh my, is that me?</span></div>
        )}
        <div className={styles.object} data-trophy={current.id} role="group" tabIndex={0} aria-label={`${current.title} trophy. Left and right arrow keys switch trophies.`}>
          <div className={styles.poster}><Image src={current.image} alt="" fill sizes="(max-width: 760px) 90vw, 560px" className="object-contain" /></div>
        </div>
        {cue && ready && !unavailable && <span className={styles.cue} aria-hidden="true"><MoveHorizontal size={18} />drag me</span>}
        <button type="button" className={styles.reset} disabled={still || !turned} onClick={() => controller.current?.reset(current.id)} aria-label={`Reset ${current.title} trophy`} title="Reset"><RotateCcw size={20} aria-hidden="true" /></button>
        <div className={styles.controls}>
          <button type="button" onClick={() => step(-1)} disabled={order.length < 2} aria-label="Previous trophy"><ChevronLeft size={24} aria-hidden="true" /></button>
          {/* On phones the name shares this row with the arrows. */}
          <span key={current.id} className={styles.stageName} data-long={current.title.length > 16} aria-hidden="true">{current.title}</span>
          <button type="button" onClick={() => step(1)} disabled={order.length < 2} aria-label="Next trophy"><ChevronRight size={24} aria-hidden="true" /></button>
        </div>
      </div>
      <p className="sr-only" role="status">{swapped ? `${current.title} on stage` : ""}</p>
      <div key={current.id} className={styles.write} data-wipe={swapped}>
        <div className={styles.copy}>
          <h3 className={styles.title} data-long={current.title.length > 16}>{current.title}</h3>
          <p className={styles.meta}><span className={styles.year}>{facts.year}</span>{facts.role}</p>
          <p className={styles.lead}>{blurb.lead}</p>
          <p className={styles.description}>{blurb.body}</p>
          <ProjectActions project={current} />
          <ProjectHackathon project={current} />
          <ul className={landing.projectTags} aria-label={`${current.title} technologies`}>{current.tech.map((tag) => <li key={tag} className={landing.projectTag}>{tag}</li>)}</ul>
          {current.id === "002" && <p className={styles.credit}>Named after Aigis from Persona 3. Her art is by Shigenori Soejima (Persona 3 Reload).</p>}
        </div>
        <div className={styles.wipe} aria-hidden="true" />
      </div>
      {/* A lone cover would only repeat the trophy's poster. */}
      <div className={styles.shots}>{shots.length > 1 && <ProjectGallery key={current.id} images={shots} title={current.title} strip />}</div>
      <div className={styles.shelfRow}>
        <button type="button" className={styles.slide} onClick={() => slide(-1)} disabled={!room.left} aria-label="Scroll shelf left"><ChevronLeft size={26} aria-hidden="true" /></button>
        <ul ref={shelf} className={styles.shelf} data-shelf aria-label="More trophies" onScroll={measure}>
          {/* Keyed by slot, so a swap changes what a slot holds and focus stays put. */}
          {slots.slice(1).map((id, slot) => {
            const project = byId.get(id)!
            return (
              <li key={slot}>
                <button type="button" className={`${landing.projectRow} ${styles.pick}`} onClick={() => pick(id)} aria-label={`Show ${project.title}`}>
                  <span className={styles.small} data-trophy={id}>
                    <span className={styles.poster}><Image src={project.image} alt="" fill sizes="130px" className="object-contain" /></span>
                    <canvas className={styles.picture} aria-hidden="true" />
                  </span>
                  <span className={landing.projectName} style={wedge(project)}>{shortTitle(project.title)}<SelectionInk>{shortTitle(project.title)}</SelectionInk></span>
                </button>
              </li>
            )
          })}
        </ul>
        <button type="button" className={styles.slide} onClick={() => slide(1)} disabled={!room.right} aria-label="Scroll shelf right"><ChevronRight size={26} aria-hidden="true" /></button>
      </div>
    </div>
  )
}
