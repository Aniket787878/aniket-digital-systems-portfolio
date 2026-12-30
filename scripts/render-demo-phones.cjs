/* Phone pictures of the three demo websites, from their real phone screens:
   public/work/demo-*-s.webp (780 wide), used where the laptop picture would be
   too small to read. Run it when a demo's look changes.
   node scripts/render-demo-phones.cjs [address, default the live site] [outDir] */
const fs = require('fs'), os = require('os'), path = require('path')
const { execFileSync } = require('child_process')
const PW = process.env.PW || 'M:/Work/Am - Content/video/footage/am-multicam/node_modules/playwright-core'
const EXE = process.env.CHROME || 'C:/Users/shaha/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
const base = process.argv[2] || 'https://aniket-portfolio-six-bice.vercel.app'
const out = process.argv[3] || path.join(__dirname, '../public/work')
const { chromium } = require(PW)

/* What to tap before the picture, and how tall the picture is, from under the demo bar. */
const SHOTS = {
  'demo-clinic-s': ['clinic-booking', 416, async (p) => {
    for (const name of ['Sleep', 'Afternoons', 'In person']) {
      await p.getByRole('button', { name }).or(p.getByRole('radio', { name })).or(p.getByText(name, { exact: true })).first().click()
      await p.waitForTimeout(600)
    }
  }],
  'demo-portal-s': ['client-portal', 416, async (p) => {
    await p.getByRole('button', { name: 'Start as a client' }).click()
    await p.locator('.dp-choice', { hasText: 'Work visa' }).click()
    await p.locator('.dp-choice').first().click()
    for (const id of ['passport', 'bank']) {
      await p.locator('.dp-act .dp-go').click()
      await p.getByRole('button', { name: 'Use the sample paper', exact: true }).click()
      /* The bank statement fails the first time: that is the picture. */
      await p.locator(`[data-paper="${id}"][data-state="${id === 'bank' ? 'again' : 'read'}"]`).waitFor()
    }
  }],
  'demo-estimate-s': ['instant-estimate', 348, async (p) => p.getByRole('button', { name: /A home/ }).click()]
}

;(async () => {
  const b = await chromium.launch({ executablePath: EXE })
  await Promise.all(Object.entries(SHOTS).map(async ([name, [slug, tall, act]]) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
    const p = await ctx.newPage()
    p.setDefaultTimeout(10000)
    await p.goto(`${base}/demos/${slug}`, { waitUntil: 'load' })
    await p.waitForTimeout(800)
    await act(p)
    await p.waitForTimeout(1200)
    await p.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0) })
    await p.waitForTimeout(400)
    const png = path.join(os.tmpdir(), `${name}.png`), webp = path.join(out, `${name}.webp`)
    await p.screenshot({ path: png, clip: { x: 0, y: 44, width: 390, height: tall } })
    execFileSync('python', ['-I', '-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],"WEBP",quality=86,method=6)', png, webp])
    console.log(name, `${Math.round(fs.statSync(webp).size / 1024)} KB`)
  }))
  await b.close()
})().catch((e) => { console.error(e.message.slice(0, 600)); process.exit(1) })
