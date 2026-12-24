"use client"

import { SECRET } from "@/lib/secret"
import { Sparkle } from "./sparkle"
import styles from "./landing.module.css"

// Every star on the normal site is a way into /secret. It grows until the screen is white, which is the notebook's paper.
export function SecretStar({ className }: { className?: string }) {
  const burst = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    event.preventDefault()
    const star = event.currentTarget.querySelector("svg")!
    const { left, top, width, height } = star.getBoundingClientRect()
    const copy = star.cloneNode(true) as SVGElement
    copy.removeAttribute("class")
    // Drawn at full size and scaled down, so the edges stay sharp.
    const size = 9 * Math.hypot(window.innerWidth, window.innerHeight)
    const x = left + width / 2, y = top + height / 2
    copy.style.cssText = `position:fixed;z-index:9999;left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px;max-width:none;color:white;pointer-events:none`
    document.body.append(copy)
    // Back can bring this page back exactly as it was left, white screen included.
    window.addEventListener("pageshow", () => copy.remove(), { once: true })
    copy.animate([{ transform: `scale(${width / size})` }, { transform: "scale(1) rotate(90deg)" }], { duration: 520, easing: "cubic-bezier(.7, 0, .84, 0)", fill: "both" })
      .finished.then(() => window.location.assign(SECRET))
  }
  return <a href={SECRET} className={styles.secretStar} aria-label="a star" onClick={burst}><Sparkle className={className} /></a>
}
