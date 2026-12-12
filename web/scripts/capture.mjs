// Captures the states the finish review looks at:
//   node scripts/capture.mjs [url] [out-dir]

import { chromium } from 'playwright'

const url = (process.argv[2] ?? 'http://localhost:5220/').replace(/\/$/, '')
const out = process.argv[3] ?? '.impeccable/review'
const errors = []
const browser = await chromium.launch()

async function page(width, height, path = '/', wait = '.verdict') {
  const p = await browser.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.goto(url + path)
  await p.addStyleTag({ content: '.topbar { position: static !important; }' })
  await p.evaluate(() => document.fonts.ready)
  await p.locator(wait).waitFor({ timeout: 20000 })
  await p.waitForTimeout(400)
  return p
}

const shot = (p, name, opts = {}) => p.screenshot({ path: `${out}/${name}.png`, ...opts })

const d = await page(1440, 900, '/?e=triage')
await shot(d, 'desktop')
await shot(d, 'desktop-full', { fullPage: true })
await d.locator('#ward').screenshot({ path: `${out}/desktop-ward.png` })
await d.locator('#routes').screenshot({ path: `${out}/desktop-routes.png` })
await d.locator('#fixed').screenshot({ path: `${out}/desktop-fixed.png` })
await d.locator('.room').first().click()
await d.waitForTimeout(600)
await d.locator('#findings').screenshot({ path: `${out}/desktop-findings-lit.png` })
await d.evaluate(() => window.scrollTo(0, 0))
await d.getByRole('button', { name: 'Examples' }).click()
await shot(d, 'desktop-examples')
await d.keyboard.press('Escape')

for (const id of ['preview', 'bench', 'release']) {
  const p = await page(1440, 900, `/?e=${id}`)
  await shot(p, `desktop-${id}`, { fullPage: true })
  await p.close()
}

const empty = await page(1440, 900, '/')
await empty.locator('#yaml-input').fill('')
await empty.waitForTimeout(300)
await shot(empty, 'desktop-empty')

const bad = await page(1440, 900, '/')
await bad.locator('#yaml-input').fill('on: push\njobs:\n  a:\n    runs-on: [ubuntu\n    steps: -')
await bad.waitForTimeout(400)
await bad.locator('.col-left').screenshot({ path: `${out}/desktop-problems.png` })

const t = await page(1024, 768, '/?e=bench')
await shot(t, 'tablet', { fullPage: true })
const m = await page(390, 844, '/?e=triage')
await shot(m, 'mobile')
await shot(m, 'mobile-full', { fullPage: true })
const mobileOverflow = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

await browser.close()
console.log(JSON.stringify({ errors, mobileOverflow }))
