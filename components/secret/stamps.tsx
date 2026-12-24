"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./secret.module.css"

const places = [
  { stamp: "utd", name: "ut dallas", what: "bs in computer science", when: "2022 – 2026", tilt: -9 },
  { stamp: "tr", name: "thomson reuters", what: "software engineer intern", when: "summer 2024", tilt: 6 },
  { stamp: "cinemark", name: "cinemark", what: "data science intern", when: "summer 2025", tilt: -14 },
  { stamp: "samsung", name: "samsung", what: "software engineer intern, networks", when: "summer 2026", tilt: 4 },
  { stamp: "latte", name: "abnormal latte", what: "lead programmer", when: "since jul 2026", tilt: 11 },
  { stamp: "gt", name: "georgia tech", what: "mscs, ai specialization", when: "since aug 2026", tilt: -7 },
]

/* eslint-disable @next/next/no-img-element */
// A stamp card: one per place, and an empty square for whoever's visiting.
export function Stamps() {
  const card = useRef<HTMLOListElement>(null)
  const [inked, setInked] = useState(true)
  const [mine, setMine] = useState<{ x: number; y: number; tilt: number }[]>([])
  const [today, setToday] = useState("")
  useEffect(() => {
    setToday(new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toLowerCase())
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || card.current!.getBoundingClientRect().top < window.innerHeight) return
    // Stamped one after another the first time the card comes into view.
    setInked(false)
    const sight = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setInked(true); sight.disconnect() } }, { rootMargin: "0px 0px -22% 0px" })
    sight.observe(card.current!)
    return () => sight.disconnect()
  }, [])
  const press = (event: React.MouseEvent) => {
    const box = event.currentTarget.getBoundingClientRect()
    const key = !event.detail
    setMine((all) => [...all.slice(-7), { x: key ? 50 : (event.clientX - box.left) / box.width * 100, y: key ? 50 : (event.clientY - box.top) / box.height * 100, tilt: Math.random() * 44 - 22 }])
  }
  return (
    <section id="been" className={styles.been} aria-labelledby="been-title">
      <h2 id="been-title">where i&rsquo;ve been</h2>
      <ol ref={card} className={styles.card} data-inked={inked}>
        {places.map(({ stamp, name, what, when, tilt }, i) => (
          <li key={stamp} style={{ "--tilt": `${tilt}deg`, "--turn": i } as React.CSSProperties}>
            <span className={styles.slot}><img src={`/secret/stamp-${stamp}.webp`} alt="" loading="lazy" /></span>
            <b>{name}</b><span>{what}</span><time>{when}</time>
          </li>
        ))}
        <li className={styles.yours}>
          <button type="button" className={styles.slot} onClick={press} aria-label="Stamp the card">
            {!mine.length && <span>press here</span>}
            {mine.map(({ x, y, tilt }, i) => <img key={`${x}-${tilt}`} src="/secret/stamp-me.webp" alt="" style={{ left: `${x}%`, top: `${y}%`, "--tilt": `${tilt}deg`, zIndex: i } as React.CSSProperties} />)}
          </button>
          <b>you</b><span>{mine.length ? "you were here. thanks for coming by." : "this one's yours"}</span><time>{today}</time>
        </li>
      </ol>
      <div className={styles.about}>
        <p>my favorite thing to build is something another person gets to use. at abnormal latte that&rsquo;s the narrative systems and dialogue tools our writers use to make an unannounced action rpg.</p>
        <p>persona is my favorite series. it pulled me out of my shell and made me want to show up for people: friends, family, the people i play with, and seeing them in person when i can.</p>
      </div>
    </section>
  )
}
