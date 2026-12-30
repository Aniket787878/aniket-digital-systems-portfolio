/* Pictures and simple checks of any page, laptop and phone at once.
   npm run build, then: node tests/shots.cjs <outDir> home projects start@plan ...
   Paths have no leading slash (Git Bash would rewrite it); home is /.
   Serves dist itself on a free port. Fails on page errors, sideways scroll
   and links that lead nowhere. SIZES=laptop,phone,tablet,small,wide  MAX=pictures per page  WAIT=ms */
const http = require('http'), fs = require('fs'), path = require('path')
const PW = process.env.PW || 'M:/Work/Am - Content/video/footage/am-multicam/node_modules/playwright-core'
const EXE = process.env.CHROME || 'C:/Users/shaha/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
const ALL = { laptop: [1440, 900], phone: [390, 844], tablet: [820, 1180], small: [1366, 657], wide: [1920, 1080] }
const dist = path.join(__dirname, '../dist')
const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' }
const [out, ...pages] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const server = http.createServer((q, s) => {
  if (q.url.startsWith('/_vercel')) return s.writeHead(200, { 'Content-Type': 'text/javascript' }).end()
  const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(dist, p)
  const file = fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(dist, 'index.html')
  s.writeHead(200, { 'Content-Type': type[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(s)
})
server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`
  const { chromium } = require(PW)
  const b = await chromium.launch({ executablePath: EXE })
  let bad = 0
  await Promise.all((process.env.SIZES || 'laptop,phone').split(',').map(async (size) => {
    const [width, height] = ALL[size]
    for (const arg of pages) {
      const [at, name = at.replace(/\W+/g, '-')] = arg.split('@')
      const url = at === 'home' ? '/' : `/${at}`
      const p = await b.newPage({ viewport: { width, height } })
      const errs = []
      p.on('pageerror', (e) => errs.push(String(e)))
      p.on('console', (m) => m.type() === 'error' && !/_vercel/.test(m.text() + m.location().url) && errs.push(m.text()))
      await p.goto(base + url, { waitUntil: 'load' })
      await p.evaluate(() => document.fonts.ready)
      await p.waitForTimeout(1500)
      const total = await p.evaluate(() => document.documentElement.scrollHeight)
      const n = Math.min(Math.ceil(total / height), +process.env.MAX || 14)
      for (let i = 0; i < n; i++) {
        await p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), i * (total - height) / Math.max(1, n - 1))
        await p.waitForTimeout(+process.env.WAIT || 500)
        await p.screenshot({ path: path.join(out, `${size}-${name}-${String(i).padStart(2, '0')}.png`) })
      }
      const r = await p.evaluate(() => {
        const cut = [], small = []
        for (const e of document.querySelectorAll('main *')) {
          if (![...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) || !e.offsetWidth) continue
          const s = getComputedStyle(e), t = e.textContent.trim().slice(0, 30)
          if (e.scrollWidth > e.clientWidth + 2 && s.display !== 'inline' && s.overflow !== 'visible') cut.push(t)
          if (parseFloat(s.fontSize) < 13) small.push(t)
        }
        return { sideways: document.documentElement.scrollWidth - innerWidth, cut: [...new Set(cut)].slice(0, 6), small: [...new Set(small)].slice(0, 6), dead: [...document.querySelectorAll('a')].filter((a) => !a.getAttribute('href') || a.getAttribute('href') === '#').length }
      })
      if (errs.length || r.sideways > 0 || r.dead) bad++
      console.log(size, url, `${(total / height).toFixed(1)} screens`, JSON.stringify(r), errs.length ? `ERRORS ${errs.join(' | ')}` : 'no errors')
      await p.close()
    }
  }))
  await b.close()
  server.close()
  process.exit(bad ? 1 : 0)
})
