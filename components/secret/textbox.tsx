"use client"

import { useEffect, useRef, useState } from "react"
import styles from "./secret.module.css"

export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// A visual novel's text box. The words type themselves out; screen readers get the whole line.
export function TextBox({ text, label, onNext, children }: { text: string; label: string; onNext: () => void; children: React.ReactNode }) {
  const [typed, setTyped] = useState({ text, count: text.length })
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  const count = typed.text === text ? typed.count : 0
  useEffect(() => {
    if (still()) { setTyped({ text, count: text.length }); return }
    let at = 0
    timer.current = setInterval(() => {
      at += 1
      setTyped({ text, count: at })
      if (at >= text.length) clearInterval(timer.current)
    }, 24)
    return () => clearInterval(timer.current)
  }, [text])
  // Pressing while he's still talking shows the whole line first.
  const press = () => {
    if (count >= text.length) return onNext()
    clearInterval(timer.current)
    setTyped({ text, count: text.length })
  }
  return (
    <div className={styles.talk}>
      <span className={styles.name}>rajit</span>
      <button type="button" className={styles.line} onClick={press}>
        <span aria-hidden="true">{text.slice(0, count)}<i style={{ visibility: count < text.length ? "hidden" : "visible" }} /></span>
        <span className={styles.hidden} aria-live="polite">{text}</span>
      </button>
      <nav className={styles.bar} aria-label={label}>{children}</nav>
    </div>
  )
}
