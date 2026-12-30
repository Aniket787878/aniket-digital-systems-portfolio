/* /websites, /software, /ai and /about: the questions open by keyboard, every
   link goes where it should, and reduced motion shows the end state.
   npm run build, then: node tests/service.cjs  (same server setup as shots.cjs) */
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert')
const PW = process.env.PW || 'M:/Work/Am - Content/video/footage/am-multicam/node_modules/playwright-core'
const EXE = process.env.CHROME || 'C:/Users/shaha/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
const dist = path.join(__dirname, '../dist')
const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' }
const server = http.createServer((q, s) => {
  if (q.url.startsWith('/_vercel')) return s.writeHead(200, { 'Content-Type': 'text/javascript' }).end()
  const f = path.join(dist, decodeURIComponent(q.url.split('?')[0]))
  const file = fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(dist, 'index.html')
  s.writeHead(200, { 'Content-Type': type[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(s)
})

/* page: [links in the page body (not WhatsApp), the hero's WhatsApp message] */
const PAGES = {
  websites: [['/start', '/demos/clinic-booking', '/demos/client-portal', '/demos/instant-estimate', '/software', '/ai'], 'websites', 'websites'],
  software: [['/start', '/websites', '/ai'], 'software', 'software'],
  ai: [['/start', '/projects/appointment-desk', '/websites', '/software'], 'ai', 'ai'],
  about: [['/start', '/projects'], 'hero', 'close']
}

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`
  const { whatsappPrefill } = await import('../src/data.js')
  const b = await require(PW).chromium.launch({ executablePath: EXE })
  let bad = 0
  for (const [name, [links, hero, close]] of Object.entries(PAGES)) {
    try {
      const p = await b.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
      const errs = []
      p.on('pageerror', (e) => errs.push(String(e)))
      await p.goto(`${base}/${name}`)
      await p.locator('main h1').waitFor()

      // every link's address
      const hrefs = await p.$$eval('main a', (as) => as.map((a) => a.getAttribute('href')))
      const wa = hrefs.filter((h) => h.startsWith('https://wa.me/'))
      assert.deepStrictEqual(wa.map((h) => decodeURIComponent(h.split('text=')[1])), [whatsappPrefill[hero], whatsappPrefill[close]])
      assert.deepStrictEqual([...new Set(hrefs.filter((h) => !wa.includes(h)))].sort(), [...links].sort())

      // reduced motion: every piece already in its end state, nothing scrolled
      const still = await p.$$eval('main .play', (els) => ({
        unplayed: els.filter((e) => !e.classList.contains('go')).length,
        hidden: els.flatMap((e) => [...e.querySelectorAll('*')])
          .filter((n) => !n.closest('.sw>:first-child, .scan') && getComputedStyle(n).opacity !== '1')
          .map((n) => n.className || n.tagName)
      }))
      assert.deepStrictEqual(still, { unplayed: 0, hidden: [] })

      // the button is in the first phone screen
      const button = await p.locator('main .btn').first().boundingBox()
      assert.ok(button.y + button.height <= 844, `button ends at ${button.y + button.height}`)

      // keyboard: Tab reaches every link and question, Enter opens each one
      const want = await p.$$eval('main a:not([tabindex="-1"]), main summary', (els) => els.length)
      const seen = new Set()
      let opened = 0
      for (let i = 0; i < 60 && seen.size < want; i++) {
        await p.keyboard.press('Tab')
        const at = await p.evaluate(() => {
          const el = document.activeElement
          if (!el.closest('main') || !el.matches('a, summary')) return null
          return { key: [...document.querySelectorAll('main a, main summary')].indexOf(el), q: el.tagName === 'SUMMARY' }
        })
        if (!at || seen.has(at.key)) continue
        seen.add(at.key)
        if (at.q) {
          await p.keyboard.press('Enter')
          assert.ok(await p.evaluate(() => document.activeElement.parentElement.open), 'question did not open')
          opened++
        }
      }
      assert.strictEqual(seen.size, want, `Tab reached ${seen.size} of ${want}`)
      assert.strictEqual(opened, name === 'about' ? 0 : 4)
      assert.deepStrictEqual(errs, [])
      console.log('PASS', name, `${hrefs.length} links, ${opened} questions, reduced motion at end state`)
      await p.close()
    } catch (e) {
      bad++
      console.log('FAIL', name, e.message)
    }
  }
  // the servers band can be linked to
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
  await p.goto(`${base}/software#servers`)
  await p.locator('#servers').waitFor()
  await p.waitForTimeout(600)
  const top = await p.locator('#servers').evaluate((e) => e.getBoundingClientRect().top)
  if (top < 0 || top > 300) bad++
  console.log(top >= 0 && top <= 300 ? 'PASS' : 'FAIL', 'software#servers', `band at ${Math.round(top)}px`)
  await b.close()
  server.close()
  process.exit(bad ? 1 : 0)
})
