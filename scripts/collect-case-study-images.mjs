// Web-sized copies of case study images for the trophy gallery, added to
// lib/project-gallery.data.json. Run: node scripts/collect-case-study-images.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import sharp from "sharp"

const root = new URL("..", import.meta.url)
const file = (path) => new URL(path, root).pathname

const GALLERY = {
  aegis: { credit: "Aegis team", images: [
    ["aegis-final-trust-score.png", "Trust score screen with a donut chart and reviews"],
    ["aegis-final-data-log.png", "Colour-coded log of what a site asked for"],
    ["aegis-final-report-flow.png", "Form for reporting a suspicious site"],
    ["aegis-final-autofill-part1.png", "Smart autofill in progress"],
    ["aegis-sketch-dashboard.png", "Early dashboard sketch"]] },
  preface: { credit: "Preface team", images: [
    ["HiFiDigitalDesigns.png", "High-fidelity designs laid out together"],
    ["FinalScreen2.png", "A company's course page"],
    ["FinalScreen3.png", "Course module with a sample exercise"],
    ["FinalScreen6.png", "Candidate profile with earned certificates"],
    ["paper-wireframes-part1.png", "Paper wireframes"]] },
  "design-for-inclusion": { credit: "Rajit Goel", images: [
    ["dei-pages-stripped.png", "DEI pages removed from university websites"],
    ["persona-inclusion.png", "Persona of a nonbinary student"],
    ["journey-map-inclusion-1.png", "Journey map"],
    ["recommendation-resource-hub.png", "Proposed resource hub and campus map"],
    ["recommendation-event-feed.png", "Proposed event feed"]] },
  "hometown-olympics-new-delhi": { credit: "Rajit Goel", images: [
    ["delhi-logo-with-symbolism.png", "The lotus and torch logo with its inspirations"],
    ["delhi-medals-deliverable.png", "Silver, gold and bronze medals"],
    ["delhi-tickets-banner-deliverable.png", "Event tickets and banners"],
    ["delhi-motifs-final.png", "Textile pattern border"],
    ["delhi-sketch-part1.png", "Early logo sketches"]] },
  zenz: { credit: "Rajit Goel", images: [
    ["zenz-brand-identity-logo-typography.png", "Logo and typefaces"],
    ["zenz-final-6.png", "Home screen"],
    ["zenz-final-10.png", "Breathing meditation"],
    ["zenz-final-8.png", "Journal and mood tracker"],
    ["zenz-wireframe-sketches.png", "Wireframes of the user flow"]] },
  arc: { credit: "Rajit Goel", images: [
    ["arc-brand-identity.png", "Branding and type choices"],
    ["arc-screen-home.png", "Home screen"],
    ["arc-screen-progress-dashboard.png", "Progress dashboard"],
    ["arc-screen-social.png", "Training partners and challenges"],
    ["arc-wireframes.png", "Paper and low-fidelity wireframes"]] },
  "utd-csa-shirt-design": { credit: "Rajit Goel, Chloe Tee & Liz Michel", images: [
    ["csa-chloe-final-sketch.png", "Wang the tiger riding the rocket", "Chloe Tee"],
    ["csa-front-emblem-liz-art.png", "P.F. Wang's emblem art", "Liz Michel"],
    ["csa-final-back-designs.png", "Final back designs in three colours"],
    ["csa-final-front-designs.png", "Final front emblem"],
    ["csa-initial-designs.png", "First layout ideas"]] },
}

const manifestPath = file("lib/project-gallery.data.json")
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"))
for (const [slug, { credit, images }] of Object.entries(GALLERY)) {
  manifest[slug] = []
  mkdirSync(file(`public/projects/${slug}`), { recursive: true })
  for (const [i, [from, alt, by]] of images.entries()) {
    const src = `/projects/${slug}/${String(i + 1).padStart(2, "0")}.webp`
    let info
    for (const quality of [82, 65, 45]) {
      info = await sharp(file(`public/${from}`)).resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality }).toFile(file(`public${src}`))
      if (info.size < 300_000) break
    }
    manifest[slug].push({ src, width: info.width, height: info.height, alt, credit: by ?? credit, source: "case study", origin: `public/${from}` })
  }
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n")
