import { SecretStar } from "@/components/landing/secret-star"
import styles from "@/components/landing/landing.module.css"

// The site colophon: the signature line and the build date.
export function SiteFooter() {
  const built = new Date(process.env.NEXT_PUBLIC_BUILD_DATE ?? Date.now())
  return (
    <footer className={styles.colophon}>
      <p className={styles.signature}>© {built.getFullYear()} rajit goel <SecretStar className={styles.signatureStar} /> <a href="mailto:ragoel123@gmail.com">ragoel123@gmail.com</a></p>
      {/* NEXT_PUBLIC_BUILD_DATE is inlined at build time, so client navigations show the deploy date too. */}
      <p className={styles.updated}>last updated: <time dateTime={built.toISOString().slice(0, 10)}>{built.toLocaleDateString("en-US", { timeZone: "America/New_York", dateStyle: "long" }).toLowerCase()}</time></p>
    </footer>
  )
}
