"use client"

import { useState } from "react"
import { TextBox } from "./textbox"
import styles from "./secret.module.css"

const lines = [
  "ok, that's everything. come say hi, or go play one of the games.",
  "the jerboa? you start as a single cell and end up as that. it takes a while.",
  "still here? that's a thumbs-up for you, then.",
]

/* eslint-disable @next/next/no-img-element */
export function Ending() {
  const [at, setAt] = useState(0)
  return (
    <footer className={styles.end}>
      <img className={styles.valley} src="/secret/end.jpg" alt="A jerboa hopping across a rocky valley in Eukarya, with the colors turned all the way up." loading="lazy" />
      <img className={styles.bye} src="/secret/rajit.webp" width={882} height={808} alt="Rajit, stuck on top of the game, giving a thumbs-up." loading="lazy" />
      <TextBox label="Contact" text={lines[at]} onNext={() => setAt((at + 1) % lines.length)}>
        <a href="mailto:ragoel123@gmail.com">email</a>
        <a href="https://github.com/Drakatoa">github</a>
        <a href="https://linkedin.com/in/ragoel">linkedin</a>
        <a href="/rajit-goel-cv.pdf">cv</a>
      </TextBox>
    </footer>
  )
}
