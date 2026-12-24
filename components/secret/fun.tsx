"use client"

import { useRef } from "react"
import { Sticker } from "./sticker"
import styles from "./secret.module.css"

const games = [
  { id: "overwatch", name: "overwatch 2" },
  { id: "destiny", name: "destiny 2" },
  { id: "metaphor", name: "metaphor: refantazio" },
]
const albums = [
  { cover: "census", artist: "jane remover", name: "census designated", href: "https://open.spotify.com/album/0rsCXQ9QyrLaTc2a5fvsZR" },
  { cover: "fool", artist: "bladee", name: "the fool", href: "https://open.spotify.com/album/4n1tg05JN5EY0k7FRRcAir" },
  { cover: "evangelic", artist: "yeule", name: "evangelic girl is a gun", href: "https://open.spotify.com/album/0YYPOxN7WrWD3ygAP5KB50" },
]

/* eslint-disable @next/next/no-img-element */
export function Fun() {
  const page = useRef<HTMLElement>(null)
  return (
    <section ref={page} id="fun" className={styles.fun} aria-labelledby="fun-title">
      <h2 id="fun-title">fun stuff</h2>
      <div className={styles.playing}>
        <h3>currently playing</h3>
        <ul>
          {games.map(({ id, name }) => <li key={id}><Sticker id={id} name={name} page={page} /><span>{name}</span></li>)}
        </ul>
      </div>
      <div className={styles.repeat}>
        <h3>on repeat</h3>
        <ul>
          {albums.map(({ cover, artist, name, href }) => (
            <li key={cover}>
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Listen to ${name} by ${artist}`}>
                <span className={styles.cd}>
                  <span className={styles.disc} style={{ backgroundImage: `url(/secret/cd-${cover}.webp)` }} />
                  <img src={`/secret/cd-${cover}.webp`} width={560} height={560} alt="" loading="lazy" />
                </span>
                <b>{name}</b><span>{artist}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
