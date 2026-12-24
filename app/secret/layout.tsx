import type { Metadata } from "next"
import { DotGothic16, Yusei_Magic } from "next/font/google"
import styles from "@/components/secret/secret.module.css"

const pen = Yusei_Magic({ subsets: ["latin"], weight: "400", variable: "--pen" })
const pixel = DotGothic16({ subsets: ["latin"], weight: "400", variable: "--pixel" })

const share = { url: "/secret/share.jpg", width: 1200, height: 630, alt: "Rajit's notebook page with his stickers on it" }

// Kept out of search results: it's the same work as the normal homepage.
export const metadata: Metadata = {
  title: "rajit goel",
  description: "my notebook. draw on it, pull on things.",
  robots: { index: false, follow: false },
  openGraph: { type: "website", siteName: "rajit goel", url: "/secret", images: [share] },
  twitter: { card: "summary_large_image", images: [share] },
}

export default function SecretLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${styles.secret} ${pen.variable} ${pixel.variable}`}>{children}</div>
}
