// Idle spin check. Needs `npx next dev -p 3000`. Run: node scripts/verify-spin.mjs
import { createRequire } from "node:module"
import { readdirSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

const require = createRequire(new URL("../tools/trophy-studio/package.json", import.meta.url))
const { chromium } = require("playwright-core")
const { PNG } = require("pngjs")
const cache = join(homedir(), "Library/Caches/ms-playwright")
const build = readdirSync(cache).filter((name) => /^chromium-\d+$/.test(name)).sort().reverse()[0]
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"), args: ["--use-angle=metal", "--ignore-gpu-blocklist"] })
const failures = []

const home = "http://localhost:3000/#projects"
const isReady = () => document.querySelector("[data-ready='true']")

// Two screenshots of one trophy 600 ms apart. A turning trophy changes thousands of pixels, a
// flickering edge only a few. The top of the stage is skipped: the filters pulse behind it.
async function moves(page, id) {
  const tile = page.locator(`[data-trophy="${id}"]`)
  const a = await tile.screenshot()
  await page.waitForTimeout(600)
  const b = await tile.screenshot()
  const { data: before, width, height } = PNG.sync.read(a)
  const after = PNG.sync.read(b).data
  let changed = 0
  for (let i = Math.round(height * .2) * width * 4; i < before.length; i += 4) if (Math.abs(before[i] - after[i]) + Math.abs(before[i + 1] - after[i + 1]) + Math.abs(before[i + 2] - after[i + 2]) > 30) changed++
  return changed > 150
}
const stage = (page) => page.locator("[data-trophy]").first().getAttribute("data-trophy")

async function motion(reducedMotion) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion })
  await page.goto(home, { waitUntil: "networkidle" })
  await page.waitForFunction(isReady, null, { timeout: 60000 })
  await page.locator('[data-trophy="012"]').scrollIntoViewIfNeeded()
  await page.waitForTimeout(800)
  const reduce = reducedMotion === "reduce"
  if ((await moves(page, "012")) === reduce) failures.push(`${reducedMotion}: stage trophy ${reduce ? "moved on its own" : "is not spinning"}`)
  if ((await moves(page, "003")) === reduce) failures.push(`${reducedMotion}: shelf trophy ${reduce ? "moved on its own" : "is not spinning"}`)
  if (!reduce) {
    // The shelf check scrolled the page; let it settle back on the stage before measuring.
    await page.locator('[data-trophy="012"]').evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }))
    await page.waitForTimeout(300)
    const box = await page.locator('[data-trophy="012"]').boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down(); await page.mouse.up()
    await page.waitForTimeout(600) // the reset icon fades in over the stage
    if (await moves(page, "012")) failures.push("stage trophy kept spinning after being picked up")
    await page.getByRole("button", { name: "Reset SONARE.LIVE trophy" }).click()
    await page.waitForTimeout(200)
    if (!(await moves(page, "012"))) failures.push("reset did not restart the spin")
  }
  // Swap from the shelf, then by arrow key; both trophies must end up in each other's place.
  const pick = page.getByRole("button", { name: "Show AEGIS" })
  await pick.click()
  if ((await stage(page)) !== "002") failures.push(`${reducedMotion}: picking Aegis did not put it on stage`)
  if (!(await page.getByRole("button", { name: "Show SONARE.LIVE" }).evaluate((element) => element === document.activeElement))) failures.push(`${reducedMotion}: focus left the shelf slot after a swap`)
  await page.mouse.move(5, 5)
  if (reduce) { await page.waitForTimeout(100); if (await moves(page, "002")) failures.push("reduced motion: the swap animated") }
  await page.waitForTimeout(700)
  await page.keyboard.press("ArrowRight")
  await page.keyboard.press("ArrowLeft") // interrupts the first flight
  await page.keyboard.press("ArrowRight")
  if ((await stage(page)) !== "001") failures.push(`${reducedMotion}: arrow keys left ${await stage(page)} on stage, expected 001`)
  await page.waitForTimeout(900)
  if ((await moves(page, "002")) === reduce) failures.push(`${reducedMotion}: Aegis ${reduce ? "did not come to rest" : "stopped spinning"} back on the shelf`)
  await page.close()
}

// Shelf arrows scroll it, and every shelf trophy's picture lives in its own slot and is not blank.
async function shelfArrows() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await page.goto(home, { waitUntil: "networkidle" })
  await page.waitForFunction(isReady, null, { timeout: 60000 })
  await page.waitForTimeout(1500)
  const blank = await page.locator("[data-shelf] [data-trophy]").evaluateAll((slots) => slots.filter((slot) => {
    const canvas = slot.querySelector("canvas")
    return !canvas.width || !canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data.some((value) => value)
  }).map((slot) => slot.dataset.trophy))
  if (blank.length) failures.push(`shelf: no picture for ${blank.join(", ")}`)
  const left = page.getByRole("button", { name: "Scroll shelf left" }), right = page.getByRole("button", { name: "Scroll shelf right" })
  if (!(await left.isDisabled())) failures.push("shelf: left arrow enabled at the start")
  for (let i = 0; i < 4 && !(await right.isDisabled()); i++) { await right.click(); await page.waitForTimeout(800) }
  if (!(await right.isDisabled()) || (await left.isDisabled())) failures.push("shelf: arrows did not reach the end")
  await page.close()
}

async function noWebgl() {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await page.goto(home, { waitUntil: "networkidle" })
  await page.locator('[data-trophy="012"]').scrollIntoViewIfNeeded()
  await page.getByRole("button", { name: "Show AEGIS" }).click()
  if ((await stage(page)) !== "002" || !(await page.locator('[data-trophy="002"] img').isVisible())) failures.push("no WebGL: poster swap failed")
  await page.close()
}

await Promise.all([motion("no-preference"), motion("reduce"), noWebgl(), shelfArrows()])
// Touch: a vertical page-scroll swipe over a trophy must not count as picking it up.
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  await page.goto("http://localhost:3000/#projects", { waitUntil: "networkidle" })
  await page.waitForFunction(() => document.querySelector("[data-ready='true']"), null, { timeout: 60000 })
  await page.locator('[data-trophy="012"]').scrollIntoViewIfNeeded()
  await page.waitForTimeout(800)
  const box = await page.locator('[data-trophy="012"]').boundingBox()
  const cdp = await context.newCDPSession(page)
  const x = Math.round(box.x + box.width / 2), y = Math.round(box.y + box.height / 2 - 60)
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] })
  for (let i = 1; i <= 6; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + i * 20 }] })
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await page.waitForTimeout(300)
  if (!(await moves(page, "012"))) failures.push("touch: vertical swipe stopped the stage trophy")
  if (!(await page.getByRole("button", { name: "Reset SONARE.LIVE trophy" }).isDisabled())) failures.push("touch: vertical swipe enabled the reset button")
  await context.close()
}
await browser.close()
if (failures.length) { console.error(failures.join("\n")); process.exit(1) }
console.log("ok: stage and shelf spin; stage stops when picked up, restarts on reset; swaps work by click, arrow key, reduced motion and without WebGL")
