/* /projects and the case pages, used like a visitor would.
   npm run build, then: node tests/work.cjs
   Serves dist itself (as tests/shots.cjs does). The reels need a browser that
   plays H.264, so this runs in the installed Chrome. */
const http = require('http'), fs = require('fs'), path = require('path')
const PW = process.env.PW || 'M:/Work/Am - Content/video/footage/am-multicam/node_modules/playwright-core'
const EXE = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const dist = path.join(__dirname, '../dist')
const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' }
const server = http.createServer((q, s) => {
  if (q.url.startsWith('/_vercel')) return s.writeHead(200, { 'Content-Type': 'text/javascript' }).end()
  const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(dist, p)
  const file = fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(dist, 'index.html')
  s.writeHead(200, { 'Content-Type': type[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(s)
})

const CASES = ['therapist-pwa', 'bill-tracker', 'wellness-portal', 'shared-inbox', 'consent-signer', 'appointment-desk']
/* other people are still making these three; a tinted box stands in */
const COMING = ['demo-clinic.webp', 'demo-portal.webp', 'demo-estimate.webp']
let failed = 0, passed = 0
const ok = (what, good, more = '') => {
  if (good) passed++
  else { failed++; console.log('FAIL', what, more) }
}

/* targets of 44px, text in the drawn pieces of 14px, nothing sideways, pictures that arrive */
async function look(p, where) {
  for (let y = 0; y < await p.evaluate(() => document.documentElement.scrollHeight); y += 700) {
    await p.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y)
    await p.waitForTimeout(40)
  }
  await p.waitForTimeout(300)
  const r = await p.evaluate((coming) => {
    const root = document.querySelector('.work, .case')
    const low = [...root.querySelectorAll('a, button, summary')].filter((e) => e.offsetWidth && !e.closest('.pc') && (e.offsetHeight < 44 || e.offsetWidth < 44)).map((e) => e.textContent.trim().slice(0, 30))
    const small = [...root.querySelectorAll('.pc *')].filter((e) => [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent.slice(0, 30))
    const broken = [...root.querySelectorAll('img')].filter((i) => i.offsetWidth && !(i.complete && i.naturalWidth) && !coming.some((c) => i.src.includes(c))).map((i) => i.src)
    const bare = [...root.querySelectorAll('img')].filter((i) => !i.getAttribute('width') || !i.getAttribute('height') || !i.hasAttribute('alt')).map((i) => i.src)
    return { low, small, broken, bare, side: document.documentElement.scrollWidth - innerWidth, dash: document.querySelector('main').textContent.includes('\u2014') }
  }, COMING)
  ok(`${where}: targets 44px`, !r.low.length, r.low.join(' | '))
  ok(`${where}: piece text 14px`, !r.small.length, r.small.join(' | '))
  ok(`${where}: pictures load`, !r.broken.length, r.broken.join(' | '))
  ok(`${where}: pictures have size and alt`, !r.bare.length, r.bare.join(' | '))
  ok(`${where}: nothing sideways`, r.side <= 0, `${r.side}px`)
  ok(`${where}: no long dash`, !r.dash)
}

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`
  const { chromium } = require(PW)
  const b = await chromium.launch({ executablePath: EXE })
  const errs = []
  const open = async (width, height, extra) => {
    const p = await b.newPage({ viewport: { width, height }, ...extra })
    p.on('pageerror', (e) => errs.push(String(e)))
    return p
  }
  const pathOf = (p) => new URL(p.url()).pathname + new URL(p.url()).search
  const go = async (p, to) => {
    await p.goto(base + to, { waitUntil: 'load' })
    await p.waitForSelector('main h1')
  }

  try {
    /* filters, the address and the back button */
    const p = await open(1440, 900)
    const films = []
    p.on('request', (r) => r.url().endsWith('.mp4') && films.push(r.url()))
    await go(p, '/projects')
    const count = () => p.locator('.work .item').count()
    const pressed = () => p.locator('.tabs [aria-pressed="true"]').textContent()
    const heading = () => p.locator('.work h1 span:not(.off)').textContent()
    ok('All shows every piece', await count() === 11, String(await count()))
    ok('All opens on the daily-use line', await heading() === 'Real work first, then the demos.')
    ok('clinic app leads', await p.locator('.work .item h2').first().textContent() === 'Clinic staff app')
    for (const [label, id, n, line] of [['Software', 'software', 6, 'Real work first, then the demos.'], ['Websites', 'websites', 3, 'The work.'], ['Reels', 'reels', 2, 'The work.']]) {
      await p.getByRole('button', { name: label, exact: true }).click()
      ok(`${label}: in the address`, pathOf(p) === `/projects?type=${id}`, pathOf(p))
      ok(`${label}: ${n} pieces`, await count() === n, String(await count()))
      ok(`${label}: pressed and heading`, await pressed() === label && await heading() === line)
    }
    await p.goBack()
    ok('back to Websites', pathOf(p) === '/projects?type=websites' && await pressed() === 'Websites' && await count() === 3)
    await p.goBack()
    await p.goBack()
    ok('back to All', pathOf(p) === '/projects' && await pressed() === 'All' && await count() === 11)
    await go(p, '/projects?type=nonsense')
    ok('unknown filter shows All', await pressed() === 'All' && await count() === 11)

    /* keyboard only */
    await go(p, '/projects')
    await p.getByRole('button', { name: 'Software', exact: true }).focus()
    await p.keyboard.press('Enter')
    ok('keyboard: Enter filters', pathOf(p) === '/projects?type=software')
    await p.getByRole('button', { name: 'Reels', exact: true }).focus()
    await p.keyboard.press('Tab')
    await p.keyboard.press('Enter')
    await p.waitForSelector('.case h1')
    ok('keyboard: opens the first piece', pathOf(p) === '/projects/therapist-pwa', pathOf(p))

    /* reels: nothing before the tap, silent to start, stop when out of sight */
    await go(p, '/projects?type=reels')
    await p.waitForTimeout(400)
    ok('no film fetched before a tap', !films.length, films.join(' '))
    const video = (i) => p.locator('.reel video').nth(i)
    const state = (i) => video(i).evaluate((v) => ({ paused: v.paused, muted: v.muted, at: v.currentTime, preload: v.preload }))
    ok('preload none', (await state(0)).preload === 'none')
    await p.locator('.reel .play').first().click()
    await p.waitForFunction(() => document.querySelector('.reel video').currentTime > 0.2, null, { timeout: 8000 })
    ok('plays on tap, silent', !(await state(0)).paused && (await state(0)).muted)
    ok('only that film fetched', films.length > 0 && films.every((f) => f === films[0]), films.join(' '))
    await p.locator('.reel .sound').first().click()
    ok('sound button turns sound on', !(await state(0)).muted && await p.locator('.reel .sound').first().textContent() === 'Sound on')
    await p.locator('.reel .play').first().click()
    ok('tap pauses', (await state(0)).paused)
    await p.locator('.reel .play').first().click()
    await p.locator('.reel .play').nth(1).click()
    await p.waitForTimeout(400)
    ok('one reel at a time', (await state(0)).paused && !(await state(1)).paused)
    await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    await p.waitForTimeout(600)
    ok('pauses when scrolled away', (await state(1)).paused)

    /* anything that is not one of the six goes back to the work */
    for (const old of ['care-journey', 'lead-research', 'clinic-booking', 'client-portal', 'instant-estimate', 'reel-old-tapes', 'nothing', 'constructor', '__proto__']) {
      await go(p, `/projects/${old}`)
      await p.waitForSelector('.work h1')
      ok(`/projects/${old} goes to the list`, pathOf(p) === '/projects', pathOf(p))
    }

    /* every link leads somewhere real */
    await go(p, '/projects')
    const links = new Set(await p.locator('.work a').evaluateAll((a) => a.map((x) => x.getAttribute('href')).filter((h) => h && h.startsWith('/'))))
    ok('every piece but the reels links on', await p.locator('.work .piece').count() === 9)
    for (const slug of CASES) {
      await go(p, `/projects/${slug}`)
      await p.waitForSelector('.case h1')
      ok(`${slug} stays`, pathOf(p) === `/projects/${slug}`, pathOf(p))
      for (const a of await p.locator('main a').evaluateAll((all) => all.map((x) => ({ href: x.getAttribute('href'), blank: x.target === '_blank', rel: x.rel })))) {
        ok(`${slug}: link has somewhere to go`, a.href && a.href !== '#')
        if (a.blank) ok(`${slug}: ${a.href} opens safely`, /noreferrer|noopener/.test(a.rel))
        if (a.href.startsWith('/')) links.add(a.href)
      }
      ok(`${slug}: developers closed`, !await p.locator('.case details').evaluate((d) => d.open))
      await p.locator('.case summary').click()
      ok(`${slug}: developers opens`, await p.locator('.case .stack li').first().isVisible())
    }
    for (const href of links) {
      /* pages outside /projects are built elsewhere: only that they are there */
      await p.goto(base + href, { waitUntil: 'load' })
      if (href.startsWith('/projects')) await p.waitForSelector('main h1')
      await p.waitForTimeout(350)
      const text = await p.locator('main').textContent()
      ok(`link ${href}`, pathOf(p) === href && !text.includes('Nothing here at this hour'), pathOf(p))
    }
    await go(p, '/projects/therapist-pwa')
    await p.locator('.case .onward').click()
    await p.waitForFunction(() => location.pathname === '/projects/bill-tracker')
    ok('next piece opens at the top', await p.evaluate(() => window.scrollY) < 5)
    await p.getByRole('link', { name: 'All work' }).click()
    await p.waitForSelector('.work h1')
    ok('All work returns', pathOf(p) === '/projects')

    /* both sizes, every page */
    const phone = await open(390, 844, { hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
    for (const to of ['/projects', ...CASES.map((c) => `/projects/${c}`)]) {
      await go(phone, to)
      await look(phone, `phone ${to}`)
      ok(`${to}: still with reduced motion`, await phone.evaluate(() => !document.querySelector('.wait, .go') && [...document.querySelectorAll('.pc .r')].every((e) => getComputedStyle(e).opacity === '1')))
      await go(p, to)
      await look(p, `laptop ${to}`)
    }
  } catch (e) {
    ok('script ran through', false, `${e.message} (${b.contexts().flatMap((c) => c.pages().map((x) => x.url())).join(' ')})`)
  }
  ok('no page errors', !errs.length, errs.join(' | '))
  console.log(`${passed} passed, ${failed} failed`)
  await b.close()
  server.close()
  process.exit(failed ? 1 : 0)
})
