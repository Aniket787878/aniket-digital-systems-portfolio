/* The clinic demo, clicked through like a visitor, at phone and laptop size.
   npm run build, then: node tests/demo-clinic.cjs <outDir>
   Takes a picture of every step. COVER=1 also remakes public/work/demo-clinic.webp. */
const http = require('http'), fs = require('fs'), path = require('path')
const { execFileSync } = require('child_process')
const { pathToFileURL } = require('url')
const PW = process.env.PW || 'M:/Work/Am - Content/video/footage/am-multicam/node_modules/playwright-core'
const EXE = process.env.CHROME || 'C:/Users/shaha/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
const root = path.join(__dirname, '..')
const dist = path.join(root, 'dist')
const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' }
const out = process.argv[2] || path.join(root, 'shots-demo-clinic')
fs.mkdirSync(out, { recursive: true })
const server = http.createServer((q, s) => {
  if (q.url.startsWith('/_vercel')) return s.writeHead(200, { 'Content-Type': 'text/javascript' }).end()
  const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(dist, p)
  const file = fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(dist, 'index.html')
  s.writeHead(200, { 'Content-Type': type[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(s)
})

let checks = 0
const failed = []
const ok = (cond, what) => { checks++; if (!cond) failed.push(what) }

/* Every set of answers must leave at least one time, and no one may have
   two free times less than 45 minutes apart. */
async function checkData() {
  const d = await import(pathToFileURL(path.join(root, 'src/demos/clinic-booking/data.js')).href)
  ok(d.SLOTS.length === 62, `62 free times, found ${d.SLOTS.length}`)
  for (const t of d.TOPICS) for (const w of d.WHEN) for (const h of d.HOW) {
    if (t.id === 'unsure' && h.id !== 'video') continue
    ok(d.matches({ topic: t.id, when: w.id, how: h.id }).length >= 1, `nothing fits ${t.id}/${w.id}/${h.id}`)
  }
  for (const a of d.SLOTS) for (const b of d.SLOTS) if (a !== b && a.who === b.who && a.day === b.day) ok(Math.abs(a.t - b.t) >= 45, `overlap ${a.id} ${b.id}`)
  for (const day of ['2026-12-26', '2026-12-27', '2027-01-02']) {
    const days = d.nextDays(new Date(`${day}T12:00:00`))
    ok(days.length === 6 && days.every((x) => x.wd !== 'Sun'), `six open days from ${day}`)
  }
}

async function open(browser, base, width, height, extra = {}) {
  const p = await browser.newPage({ viewport: { width, height }, ...extra })
  p.errs = []
  p.on('pageerror', (e) => p.errs.push(String(e)))
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/_vercel/.test(m.text() + m.location().url) && p.errs.push(m.text()))
  await p.goto(`${base}/demos/clinic-booking`, { waitUntil: 'load' })
  await p.locator('.dc-wall').waitFor()
  await p.evaluate(() => document.fonts.ready)
  return p
}

const settle = (p, ms = 1100) => p.waitForTimeout(ms)
const shot = (p, size, name, full) => p.screenshot({ path: path.join(out, `${size}-${name}.png`), fullPage: !!full })
const pick = (p, name) => p.locator('.dc-options button').filter({ has: p.locator('b', { hasText: new RegExp(`^${name}$`) }) }).click()

async function counted(p, size, step, expect) {
  const n = +(await p.locator('.dc-count b').textContent())
  const chips = await p.locator('.dc-board-q [data-chip]').count()
  const said = await p.locator('[aria-live]').textContent()
  ok(n === chips, `${size} ${step}: count ${n} but ${chips} times on screen`)
  ok(said.startsWith(`${n} `), `${size} ${step}: announced "${said}" for ${n}`)
  if (expect !== undefined) ok(n === expect, `${size} ${step}: expected ${expect}, got ${n}`)
}

async function fit(p, size, step) {
  const r = await p.evaluate(() => {
    const small = [], tiny = []
    for (const e of document.querySelectorAll('.dc *')) {
      const box = e.getBoundingClientRect()
      if (!box.width || e.closest('.sr-only')) continue
      if ([...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14) small.push(e.textContent.trim().slice(0, 30))
      if (e.matches('button, a, summary, input:not([type=checkbox]), label.dc-tick') && (box.height < 43.5 || box.width < 43.5)) tiny.push(`${e.textContent.trim().slice(0, 20)} ${Math.round(box.width)}x${Math.round(box.height)}`)
    }
    return { sideways: document.documentElement.scrollWidth - innerWidth, small: [...new Set(small)].slice(0, 5), tiny: tiny.slice(0, 5) }
  })
  ok(r.sideways <= 0, `${size} ${step}: ${r.sideways}px sideways`)
  ok(!r.small.length, `${size} ${step}: text under 14px: ${r.small}`)
  ok(!r.tiny.length, `${size} ${step}: small tap target: ${r.tiny}`)
}

const covered = (p) => p.evaluate(() => [...document.querySelectorAll('.dc-calcol')].some((c) => {
  const r = [...c.children].map((x) => x.getBoundingClientRect()).sort((a, b) => a.top - b.top)
  return r.some((a, i) => i && a.top < r[i - 1].bottom - 1)
}))

async function happy(browser, base, size, width, height) {
  const p = await open(browser, base, width, height, size === 'phone' ? { hasTouch: true, deviceScaleFactor: 2 } : {})
  await settle(p)
  await counted(p, size, 'start', 62)
  if (size === 'phone') ok(await p.evaluate(() => Math.max(...[...document.querySelectorAll('.dc-chip')].map((c) => c.getBoundingClientRect().bottom)) <= document.querySelector('.dc-ask').getBoundingClientRect().top), 'phone: some times hide behind the answers')
  await fit(p, size, 'start')
  await shot(p, size, '01-question-1')
  if (size === 'laptop') {
    await p.locator('.dc-options button').first().hover()
    await settle(p, 500)
    await shot(p, size, '02-pointing-at-sleep')
  }
  await pick(p, 'Sleep')
  await settle(p, 260)
  await shot(p, size, '03a-thinning')
  await settle(p)
  await counted(p, size, 'sleep', 26)
  await fit(p, size, 'sleep')
  await shot(p, size, '03-question-2')
  ok(await p.evaluate(() => document.activeElement.tagName === 'H1'), `${size}: focus not on the new heading`)
  await pick(p, 'Afternoons')
  await settle(p)
  await counted(p, size, 'afternoon', 15)
  await shot(p, size, '04-question-3')
  await pick(p, 'In person')
  await settle(p, 330)
  await shot(p, size, '05a-growing')
  await settle(p)
  await counted(p, size, 'matches', 8)
  await fit(p, size, 'matches')
  await shot(p, size, '05-matches')
  if (size === 'phone') await shot(p, size, '05-matches-full', true)
  const first = await p.locator('.dc-match').first().locator('.dc-day').first().locator('.dc-time').allTextContents()
  ok(first.join(' ') === '4:30pm 5:15pm 6:00pm', `${size}: Kabir's first day is ${first}`)

  await p.getByRole('button', { name: /^4:30 pm.*Kabir Nair/ }).click()
  await settle(p)
  await fit(p, size, 'details')
  await shot(p, size, '06-details')
  await p.getByLabel('Name').fill('')
  await p.getByLabel('Mobile number').fill('123')
  await p.getByRole('button', { name: /^Pay/ }).click()
  await settle(p, 300)
  ok(await p.getByText('Enter your name.').isVisible(), `${size}: no error for empty name`)
  ok(await p.getByText(/at least 10 digits/).isVisible(), `${size}: no error for short number`)
  ok(await p.evaluate(() => document.activeElement.id === 'dc-name'), `${size}: focus not on the empty name`)
  await shot(p, size, '07-details-wrong', size === 'phone')
  await p.getByLabel('Name').fill('Riya Menon')
  await p.getByLabel('Mobile number').fill('00000 00000')
  await p.getByRole('button', { name: /^Pay/ }).click()
  await settle(p)

  await p.getByRole('button', { name: 'Sign and book' }).click()
  await settle(p, 300)
  ok(await p.getByText('Tick all three to go on.').isVisible(), `${size}: no error for unticked`)
  ok(await p.getByText('Sign in the box, or type your name instead.').isVisible(), `${size}: no error for unsigned`)
  await shot(p, size, '08-consent-wrong', size === 'phone')
  for (const box of await p.locator('input[type=checkbox]').all()) await box.check()
  await p.getByRole('button', { name: 'Sign and book' }).click()
  ok(await p.locator('.dc-pad').isVisible(), `${size}: booked without a signature`)
  const pad = p.locator('.dc-pad canvas')
  await pad.scrollIntoViewIfNeeded()
  const b = await pad.boundingBox()
  const wave = (i) => [b.x + 30 + i * Math.min(b.width - 70, 300) / 60, b.y + b.height * .45 + Math.sin(i / 4) * 26 * (1 - i / 90) + Math.sin(i / 1.7) * 6]
  await p.mouse.move(...wave(0))
  await p.mouse.down()
  for (let i = 1; i <= 60; i++) await p.mouse.move(...wave(i))
  await p.mouse.up()
  await settle(p, 300)
  await shot(p, size, '09-consent-signed', size === 'phone')
  await p.getByRole('button', { name: 'Sign and book' }).click()
  await settle(p, 450)
  await shot(p, size, '10a-splitting')
  await settle(p, 2300)
  await fit(p, size, 'done')
  await shot(p, size, '10-booked')
  await p.locator('.dc-mine').scrollIntoViewIfNeeded()
  await settle(p, 1700)
  ok(await p.locator('.dc-mine').evaluate((e) => getComputedStyle(e).opacity === '1'), `${size}: booking never appeared in the calendar`)
  if (size === 'phone') await shot(p, size, '10b-calendar')
  await shot(p, size, '10-booked-full', true)
  const mine = await p.locator('.dc-mine').textContent()
  ok(/Riya Menon/.test(mine) && /4:30 pm/.test(mine) && /signed/i.test(mine), `${size}: calendar shows "${mine}"`)
  ok((await p.locator('.dc-patient .dc-bigtime').textContent()) === '4:30pm', `${size}: patient side time`)
  ok((await p.locator('.dc-ok img').count()) === 1, `${size}: signature not shown to the clinic`)
  ok(!(await covered(p)), `${size}: two calendar entries overlap`)

  await p.getByRole('button', { name: 'Start again' }).click()
  await settle(p)
  await counted(p, size, 'again', 62)
  await p.locator('#dc-before summary').first().click()
  await p.locator('#dc-people').scrollIntoViewIfNeeded()
  await p.evaluate(() => document.querySelector('#dc-people').scrollIntoView())
  await settle(p, 300)
  await fit(p, size, 'quiet part')
  await shot(p, size, '11-people-and-before')
  ok(!p.errs.length, `${size}: ${p.errs.join(' | ')}`)
  await p.close()
}

/* "Not sure", keyboard only, typed signature. */
async function keys(browser, base, size, width, height) {
  const p = await open(browser, base, width, height)
  const tabTo = async (re) => {
    for (let i = 0; i < 40; i++) {
      await p.keyboard.press('Tab')
      const t = await p.evaluate(() => {
        const e = document.activeElement
        return (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent || '').trim()
      })
      if (re.test(t)) return true
    }
    ok(false, `${size} keyboard: could not reach ${re}`)
    return false
  }
  await tabTo(/^Not sure/)
  await p.keyboard.press('Enter')
  await settle(p)
  await tabTo(/^Any time/)
  await p.keyboard.press('Enter')
  await settle(p)
  await counted(p, size, 'not sure', 9)
  ok((await p.locator('.dc-match').count()) === 3, `${size}: not sure should show three people`)
  await fit(p, size, 'not sure')
  await shot(p, size, '12-not-sure')
  await tabTo(/ (am|pm), /)
  await p.keyboard.press('Enter')
  await settle(p)
  await tabTo(/^Pay/)
  await p.keyboard.press('Enter')
  await settle(p)
  for (const re of [/^My name/, /^The clinic may/, /^I know/]) {
    await tabTo(re)
    await p.keyboard.press('Space')
  }
  await tabTo(/^Type my name/)
  await p.keyboard.press('Enter')
  await tabTo(/^Type your full name/)
  await shot(p, size, '13-typed-signature', true)
  await p.keyboard.press('Enter')
  await settle(p, 2600)
  ok(await p.getByRole('heading', { name: 'You are booked.' }).isVisible(), `${size} keyboard: not booked`)
  ok((await p.locator('.dc-typedsig').textContent()) === 'Riya Menon', `${size}: typed signature missing`)
  ok(!(await covered(p)), `${size}: first call covers another calendar entry`)
  const time = await p.locator('.dc-patient .dc-bigtime span').textContent()
  ok((await p.locator('.dc-mine').textContent()).includes(time), `${size}: calendar time differs from ${time}`)
  await shot(p, size, '14-first-call-booked', true)
  /* Back works step by step. */
  await p.getByRole('button', { name: 'Start again' }).click()
  await pick(p, 'Back or joints')
  await pick(p, 'Mornings')
  await p.getByRole('button', { name: /Back$/ }).click()
  await p.getByRole('button', { name: /Back$/ }).click()
  await settle(p)
  await counted(p, size, 'back twice', 62)
  ok(!p.errs.length, `${size} keyboard: ${p.errs.join(' | ')}`)
  await p.close()
}

async function calm(browser, base) {
  const p = await open(browser, base, 390, 844, { reducedMotion: 'reduce' })
  await pick(p, 'Sleep')
  ok((await p.locator('.dc-ghosts > *').count()) === 0, 'reduced motion: times still fly away')
  ok((await p.evaluate(() => document.getAnimations().length)) === 0, 'reduced motion: something still moves')
  await settle(p, 120)
  await counted(p, 'reduced motion', 'sleep', 26)
  await pick(p, 'Afternoons')
  await pick(p, 'In person')
  await p.getByRole('button', { name: /^4:30 pm.*Kabir Nair/ }).click()
  await p.getByRole('button', { name: /^Pay/ }).click()
  for (const box of await p.locator('input[type=checkbox]').all()) await box.check()
  await p.getByRole('button', { name: 'Type my name instead' }).click()
  await p.getByRole('button', { name: 'Sign and book' }).click()
  ok(await p.locator('.dc-mine').evaluate((e) => getComputedStyle(e).opacity === '1'), 'reduced motion: booking hidden in the calendar')
  await p.close()
}

/* Extra sizes: nothing sideways, and how the first screen sits. */
async function sizes(browser, base) {
  for (const [name, w, h] of [['small', 1366, 657], ['tablet', 820, 1180], ['narrow', 360, 740]]) {
    const p = await open(browser, base, w, h)
    await settle(p)
    await fit(p, name, 'start')
    await shot(p, name, '01-question-1')
    await pick(p, 'Stress or low mood')
    await pick(p, 'Any time')
    await pick(p, 'Either')
    await settle(p)
    await counted(p, name, 'widest answers')
    await fit(p, name, 'matches')
    ok(!(await p.evaluate(() => [...document.querySelectorAll('.dc-slot')].some((b) => b.scrollWidth > b.clientWidth + 1))), `${name}: a time is cut off in its button`)
    await shot(p, name, '05-matches-most')
    await p.close()
  }
}

/* The portfolio's picture: the wall thinned to a few large times, no demo bar. */
async function cover(browser, base) {
  const p = await open(browser, base, 1200, 750, { deviceScaleFactor: 1.6 })
  await p.addStyleTag({ content: '.demo-bar{display:none}.dc .dc-flow{min-height:100vh}' })
  await pick(p, 'Sleep')
  await pick(p, 'Afternoons')
  await pick(p, 'In person')
  await settle(p, 1600)
  await p.evaluate(() => document.activeElement.blur())
  const b = await p.getByRole('button', { name: /^4:30 pm.*Kabir Nair/ }).boundingBox()
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
  await p.mouse.down()
  await settle(p, 400)
  const png = path.join(out, 'cover.png')
  await p.screenshot({ path: png })
  const webp = path.join(root, 'public/work/demo-clinic.webp')
  execFileSync('python', ['-I', '-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],"WEBP",quality=88,method=6)', png, webp])
  ok(fs.statSync(webp).size < 200 * 1024, `cover is ${fs.statSync(webp).size} bytes`)
  console.log('cover', webp, `${Math.round(fs.statSync(webp).size / 1024)} KB`)
  await p.close()
}

server.listen(0, async () => {
  const began = Date.now()
  const base = `http://localhost:${server.address().port}`
  const { chromium } = require(PW)
  const b = await chromium.launch({ executablePath: EXE })
  try {
    await checkData()
    await Promise.all([
      happy(b, base, 'phone', 390, 844),
      happy(b, base, 'laptop', 1440, 900),
      keys(b, base, 'laptop', 1440, 900),
      keys(b, base, 'phone', 390, 844),
      calm(b, base),
      sizes(b, base)
    ])
    if (process.env.COVER) await cover(b, base)
  } catch (e) {
    failed.push(String(e.stack || e))
  }
  await b.close()
  server.close()
  failed.forEach((f) => console.log('FAIL', f))
  console.log(`${failed.length ? 'FAILED' : 'PASS'}: ${checks - failed.length}/${checks} checks, ${((Date.now() - began) / 1000).toFixed(1)}s, pictures in ${out}`)
  process.exit(failed.length ? 1 : 0)
})
