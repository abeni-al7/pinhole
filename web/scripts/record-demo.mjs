// Records the demo video from a running site:
//   node scripts/record-demo.mjs [url] [out-dir]
// Writes a .webm; docs/media holds the mp4 and gif made from it with ffmpeg.

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'https://pinhole-actions.vercel.app/').replace(/\/$/, '')
const out = process.argv[3] ?? 'demo-out'
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const scrollTo = (page, selector) =>
  page.evaluate((s) => {
    const el = document.querySelector(s)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'smooth' })
  }, selector)

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
await page.goto(url + '/?e=triage')
await page.evaluate(() => document.fonts.ready)
await page.locator('.verdict').waitFor()
await pause(3400)

// The room anyone may enter, and the routes into its scripts.
await scrollTo(page, '#ward')
await pause(2600)
await scrollTo(page, '#routes')
await pause(3400)
await page.locator('.room').first().click()
await pause(3400)

// The fixed workflow.
await scrollTo(page, '#fixed')
await pause(4200)

// A pull_request_target preview build.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(800)
await page.getByRole('button', { name: 'Examples' }).click()
await pause(1300)
await page.getByRole('button', { name: /preview build/ }).click()
await page.locator('.verdict').waitFor()
await pause(2600)
await scrollTo(page, '#findings')
await pause(3800)

// A hardened release: nothing to fix.
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
await pause(800)
await page.getByRole('button', { name: 'Examples' }).click()
await pause(1000)
await page.getByRole('button', { name: /hardened release/ }).click()
await page.locator('.verdict').waitFor()
await pause(3200)
await scrollTo(page, '#ward')
await pause(3000)

await context.close()
await browser.close()
console.log(`video written to ${out}`)
