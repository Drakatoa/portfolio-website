// Browser acceptance for the trophy stage. Needs `npx next dev -p 3000`.
// Run: node scripts/verify-projects.mjs
import { createRequire } from "node:module"
import { readdirSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { projects } from "../lib/projects.ts"
import { projectLinks, projectSlug } from "../lib/project-pages.ts"
import { projectBlurbs } from "../lib/project-blurbs.ts"
import { galleryOrder } from "../lib/trophies/slots.ts"
import { projectGallery } from "../lib/project-gallery.ts"
import { hackathonFor } from "../lib/hackathons.ts"

const require = createRequire(new URL("../tools/trophy-studio/package.json", import.meta.url))
const { chromium } = require("playwright-core")
const cache = join(homedir(), "Library/Caches/ms-playwright")
const build = readdirSync(cache).filter((name) => /^chromium-\d+$/.test(name)).sort().reverse()[0]
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing") })
const base = "http://localhost:3000"
const failures = []

for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  const page = await browser.newPage({ viewport })
  page.on("pageerror", (error) => failures.push(`${viewport.width}px page error: ${error.message}`))
  await page.goto(`${base}/#projects`, { waitUntil: "networkidle" })
  await page.waitForSelector("[data-trophy]")
  for (const project of galleryOrder(projects)) {
    const title = await page.locator("#projects h3").innerText()
    if (title.toUpperCase() !== project.title.toUpperCase()) failures.push(`${viewport.width}px: ${title} on stage, expected ${project.title}`)
    const hrefs = await page.locator("#projects h3 ~ div a").evaluateAll((links) => links.map((link) => link.getAttribute("href")))
    for (const link of projectLinks(project)) if (link.kind !== "video" && !hrefs.includes(link.href)) failures.push(`${viewport.width}px ${project.title}: ${link.kind} ${link.href} missing`)
    if (!(await page.locator("#projects").innerText()).includes(projectBlurbs[project.id].lead)) failures.push(`${viewport.width}px ${project.title}: write-up missing`)
    const ids = await page.locator("[data-trophy]").evaluateAll((all) => all.map((element) => element.dataset.trophy))
    if (new Set(ids).size !== projects.length || ids.length !== projects.length) failures.push(`${viewport.width}px ${project.title}: ${ids.length} trophies shown, expected ${projects.length}`)
    await page.getByRole("button", { name: "Next trophy" }).click()
  }
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) failures.push(`${viewport.width}px: horizontal overflow on home`)
  await page.close()
}

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
for (const project of projects) {
  const slug = projectSlug(project)
  if (project.links.caseStudy) {
    const response = await page.goto(base + project.links.caseStudy, { waitUntil: "domcontentloaded" })
    if (response?.status() !== 200) failures.push(`${project.title}: case study returned ${response?.status()}`)
  }
  // Old project page links must land on the same project in the gallery.
  await page.goto(`${base}/projects/${slug}`, { waitUntil: "networkidle" })
  await page.waitForSelector("[data-trophy]")
  if (!page.url().endsWith(`/?project=${slug}#projects`)) failures.push(`${project.title}: /projects/${slug} went to ${page.url()}`)
  if ((await page.locator("[data-trophy]").first().getAttribute("data-trophy")) !== project.id) failures.push(`${project.title}: ?project=${slug} did not put it on stage`)
  const video = projectLinks(project).find((link) => link.kind === "video")
  if (video) {
    await page.locator("#projects").getByRole("button", { name: new RegExp(video.label, "i") }).click()
    if (!(await page.locator(`dialog[open] :is(iframe, video)[src="${video.href}"]`).count())) failures.push(`${project.title}: video dialog did not open`)
    await page.keyboard.press("Escape")
  }
  // A lone cover repeats the poster, so the strip hides it.
  const expected = projectGallery(project, slug).length
  const imgs = page.locator('section[aria-label$=" gallery"] ul img')
  const count = await imgs.count()
  if (count !== (expected > 1 ? expected : 0)) failures.push(`${project.title}: ${count} screenshots, expected ${expected}`)
  for (let i = 0; i < count; i++) {
    const ok = await imgs.nth(i).scrollIntoViewIfNeeded().then(async () => page.waitForFunction((el) => el.complete && el.naturalWidth > 0, await imgs.nth(i).elementHandle(), { timeout: 5000 })).then(() => true, () => false)
    if (!ok) failures.push(`${project.title}: screenshot ${i + 1} did not load`)
  }
  if (count) {
    await page.locator('section[aria-label$=" gallery"] ul button').first().click()
    const shown = page.locator("dialog[open] figure img")
    const before = await shown.getAttribute("src", { timeout: 3000 }).catch(() => null)
    if (!before) failures.push(`${project.title}: lightbox did not open`)
    await page.keyboard.press("ArrowRight")
    await page.waitForTimeout(100)
    if ((await shown.getAttribute("src")) === before) failures.push(`${project.title}: ArrowRight did not change the lightbox image`)
    if ((await page.locator("[data-trophy]").first().getAttribute("data-trophy")) !== project.id) failures.push(`${project.title}: a lightbox arrow key also switched trophies`)
    await page.keyboard.press("Escape")
    if (await page.locator("dialog[open]").count()) failures.push(`${project.title}: lightbox did not close on Escape`)
  }
  const hackathon = hackathonFor(project)
  if (hackathon) {
    const block = await page.locator('section[aria-labelledby]:has-text("Submitted to")').innerText().catch(() => "")
    if (!block.includes(hackathon.name)) failures.push(`${project.title}: hackathon "${hackathon.name}" not shown`)
    if (hackathon.award && !block.includes(hackathon.award)) failures.push(`${project.title}: hackathon award not shown`)
  }
}
await browser.close()

if (failures.length) { console.error(failures.join("\n")); process.exit(1) }
console.log(`ok: ${projects.length} trophies with full write-ups and links, old project links redirect, videos, screenshots and hackathons shown`)
