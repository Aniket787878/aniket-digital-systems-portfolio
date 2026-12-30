/* The moving-firm demo: the rules, then the whole flow on a phone and a laptop
   with a picture of every step.
   npm run build, then: node tests/demo-estimate.cjs <outDir>
   RULES=1 checks the rules only (no browser). */
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert')
const { pathToFileURL } = require('url')
const PW = process.env.PW || 'M:/Work/Am - Content/video/footage/am-multicam/node_modules/playwright-core'
const EXE = process.env.CHROME || 'C:/Users/shaha/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
const dist = path.join(__dirname, '../dist')
const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' }
const out = process.argv[2] || path.join(__dirname, '../dist/demo-shots')
const mod = (f) => import(pathToFileURL(path.join(__dirname, '../src/demos/instant-estimate', f)).href)

/* ---------- rules ---------- */
async function rules() {
  const { ITEMS, VANS, KINDS, ACCESS, DISTANCES, maxOf, stepOf, estimate, planLoad, volumeOf, diary } = await mod('estimate.js')
  const ids = Object.keys(ITEMS)
  let seed = 7
  const rand = (n) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n
  const full = (of) => Object.fromEntries(of.map((id) => [id, maxOf(id)]))
  const loads = [{}, ...Object.values(KINDS).map((k) => k.start), full(['box']), full(KINDS.home.rooms.flatMap((r) => r[1])), full(ids)]
  for (let i = 0; i < +(process.env.LOADS || 24); i++) {
    const load = {}
    for (let j = 0, many = 1 + rand(12); j < many; j++) { const id = ids[rand(ids.length)]; load[id] = 1 + rand(id === 'box' ? 50 : 4) }
    loads.push(load)
  }

  let packed = 0
  for (const load of loads) {
    const plan = planLoad(load)
    const van = VANS[plan.van]
    const all = plan.trips.flat()
    assert.strictEqual(all.length, Object.values(load).reduce((a, b) => a + b, 0), `everything is loaded ${JSON.stringify(load)}`)
    assert.strictEqual(new Set(all.map((p) => p.key)).size, all.length, 'nothing is loaded twice')
    for (const items of plan.trips) {
      items.forEach((a, i) => {
        assert(a.x >= 0 && a.y >= 0 && a.z >= 0 && a.x + a.w <= van.L && a.y + a.h <= van.H && a.z + a.d <= van.W, `${a.key} leaves the ${van.id} van`)
        for (const b of items.slice(i + 1)) {
          assert(!(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h && a.z < b.z + b.d && b.z < a.z + a.d), `${a.key} overlaps ${b.key}`)
        }
      })
      packed++
    }
    if (plan.trips.length === 1) assert(volumeOf(load) <= van.holds, 'the space line never says more than the van holds')
  }

  /* More things or harder access never give fewer hours, people, trips or van. */
  const harder = { ground: 'lift', lift: 'stairs' }
  let compared = 0
  for (const load of loads) {
    for (const [from] of ACCESS) for (const [to] of ACCESS) for (const [distance] of DISTANCES) {
      const at = { from, to, distance }
      const plan = planLoad(load)
      const now = estimate(load, at, plan)
      assert.strictEqual(now.reasons.reduce((s, r) => s + r.hours, 0), now.total, 'the reasons add up to the total')
      assert(now.low <= now.total && now.total < now.high, 'the range holds the total')
      for (const end of ['from', 'to']) {
        if (!harder[at[end]]) continue
        const next = estimate(load, { ...at, [end]: harder[at[end]] }, plan)
        assert(next.total >= now.total && next.crew >= now.crew, `harder access gave less: ${JSON.stringify([load, at, end])}`)
        compared++
      }
    }
    const at = { from: 'stairs', to: 'lift', distance: 'city' }
    const now = estimate(load, at)
    for (const id of ids) {
      if ((load[id] || 0) >= maxOf(id)) continue
      const more = { ...load, [id]: (load[id] || 0) + stepOf(id) }
      const next = estimate(more, at)
      assert(next.total >= now.total && next.crew >= now.crew && next.trips >= now.trips && next.vanIndex >= now.vanIndex, `adding ${id} gave less: ${JSON.stringify(load)} ${now.total}/${now.crew}/${now.vanIndex} -> ${next.total}/${next.crew}/${next.vanIndex}`)
      compared++
    }
  }
  assert(diary(new Date(2026, 11, 26), true).every((d) => !d.can || d.open === 'free'), 'a long job is offered whole days only')
  const sizes = Object.fromEntries(Object.entries(KINDS).map(([id, k]) => { const e = estimate(k.start, { from: 'stairs', to: 'lift', distance: 'city' }); return [id, `${e.volume.toFixed(1)}m3 ${e.van.id} crew ${e.crew} ${e.total}h`] }))
  console.log(`rules ok: ${loads.length} loads, ${packed} packed vans with no overlap or spill, ${compared} "more never less" comparisons`)
  console.log('starting loads', JSON.stringify(sizes))
}

/* ---------- the flow ---------- */
async function flow() {
  fs.mkdirSync(out, { recursive: true })
  const server = http.createServer((q, s) => {
    if (q.url.startsWith('/_vercel')) return s.writeHead(200, { 'Content-Type': 'text/javascript' }).end()
    const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(dist, p)
    const file = fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(dist, 'index.html')
    s.writeHead(200, { 'Content-Type': type[path.extname(file)] || 'application/octet-stream' })
    fs.createReadStream(file).pipe(s)
  })
  await new Promise((done) => server.listen(0, done))
  const url = `http://localhost:${server.address().port}/demos/instant-estimate`
  const { chromium } = require(PW)
  const b = await chromium.launch({ executablePath: EXE })
  const problems = []

  async function open(width, height, more = {}) {
    const p = await b.newPage({ viewport: { width, height }, ...more })
    p.on('pageerror', (e) => problems.push(String(e)))
    p.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && !/_vercel/.test(m.text() + m.location().url) && problems.push(m.text()))
    p.setDefaultTimeout(8000)
    await p.goto(url, { waitUntil: 'load' })
    await p.evaluate(() => document.fonts.ready)
    await p.waitForSelector('.de h1')
    return p
  }

  /* Picture of what is on screen, after the moves have finished. */
  async function shot(p, name) {
    await p.waitForTimeout(750)
    await p.screenshot({ path: path.join(out, `${name}.png`) })
    const r = await p.evaluate(() => {
      const small = [], short = []
      for (const e of document.querySelectorAll('.de *')) {
        if (e.closest('svg') || e.closest('.sr-only') || !e.getClientRects().length) continue
        if ([...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14) small.push(e.textContent.trim().slice(0, 30))
      }
      for (const e of document.querySelectorAll('.de button, .de input')) {
        const box = (e.type === 'radio' ? e.parentElement : e).getBoundingClientRect()
        if (box.width && (box.width < 43.5 || box.height < 43.5)) short.push(`${e.textContent || e.name || e.getAttribute('aria-label')} ${Math.round(box.width)}x${Math.round(box.height)}`)
      }
      return { sideways: document.documentElement.scrollWidth - innerWidth, small: small.slice(0, 5), short: short.slice(0, 5), dash: /[\u2013\u2014]/.test(document.querySelector('.de').innerText), money: /[₹$€£]|\bprice\b.*\d/i.test(document.querySelector('.de').innerText) }
    })
    if (r.sideways > 0 || r.small.length || r.short.length || r.dash || r.money) problems.push(`${name} ${JSON.stringify(r)}`)
  }
  const fullShot = async (p, name) => { await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(750); await p.screenshot({ path: path.join(out, `${name}.png`), fullPage: true }) }
  const press = (p, name) => p.getByRole('button', { name, exact: true }).click()
  const space = (p) => p.locator('.de-space').innerText().then((t) => t.replace(/\s+/g, ' '))
  const focused = (p) => p.evaluate(() => `${document.activeElement.tagName} ${document.activeElement.textContent.trim().slice(0, 40)}`)

  async function walk(size, width, height) {
    const p = await open(width, height)
    await shot(p, `${size}-1-what`)
    await p.getByRole('button', { name: /An office/ }).hover()
    await shot(p, `${size}-1b-what-office`)
    await p.getByRole('button', { name: /A home/ }).click()
    assert.match(await focused(p), /^H1 Add or take away/, 'focus moves to the new heading')
    await shot(p, `${size}-2-list`)

    /* Fill until the van changes. */
    assert.match(await space(p), /12 of 19 cubic metres/)
    await press(p, 'Add one wardrobe')
    await press(p, 'Add one sofa')
    await p.getByText('Over 14 cubic metres, so now a large van.').waitFor()
    assert.match(await space(p), /of 32 cubic metres/)
    await p.getByRole('button', { name: 'Add one sofa' }).hover()
    await shot(p, `${size}-2b-bigger-van`)
    await press(p, 'Remove one sofa')
    await press(p, 'Remove one wardrobe')
    assert.match(await space(p), /12 of 19 cubic metres/)

    /* An empty list cannot go on. */
    await press(p, 'Empty the van')
    assert.match(await space(p), /^0 of/)
    await press(p, 'Next: stairs and distance')
    await p.getByText('Add at least one thing first.').waitFor()
    await shot(p, `${size}-2c-empty`)
    await press(p, 'Back')
    await p.getByRole('button', { name: /A few big things/ }).click()
    await shot(p, `${size}-2d-big-things`)
    await press(p, 'Back')
    await p.getByRole('button', { name: /An office/ }).click()
    await shot(p, `${size}-2e-office`)
    await press(p, 'Back')
    await p.getByRole('button', { name: /A home/ }).click()
    for (let i = 0; i < 3; i++) await press(p, 'Add 5 boxes')
    await p.mouse.wheel(0, 500)
    await shot(p, `${size}-2f-scrolled`)

    await press(p, 'Next: stairs and distance')
    await shot(p, `${size}-3-access`)
    await press(p, 'See the estimate')
    const hours = () => p.locator('.de-hours').innerText().then((t) => t.replace(/\s+/g, ' '))
    const first = await hours()
    await shot(p, `${size}-4-estimate`)
    await p.getByRole('group', { name: 'How far is it?' }).getByRole('radio', { name: 'Another city' }).check()
    const further = await hours()
    assert(parseInt(further, 10) > parseInt(first, 10), `a longer drive shows at once: ${first} -> ${further}`)
    await p.getByRole('group', { name: 'How far is it?' }).getByRole('radio', { name: 'Across the city' }).check()
    if (size === 'phone') await fullShot(p, `${size}-4b-estimate-full`)

    await press(p, 'Hold a date')
    await p.getByRole('textbox', { name: 'Your name' }).fill('  ')
    await press(p, 'Hold this date')
    await p.getByText('Pick a day first.').waitFor()
    await p.getByText('Add your name, so we know who to ask for.').waitFor()
    await shot(p, `${size}-5-date-errors`)
    await p.locator('.de-days label:has(input:enabled)').first().click()
    await press(p, 'Hold this date')
    assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'de-name', 'focus goes to the empty name')
    await p.getByRole('textbox', { name: 'Your name' }).fill('Meera Kulkarni')
    await shot(p, `${size}-5b-date`)
    if (size === 'phone') await fullShot(p, `${size}-5c-date-full`)
    await press(p, 'Hold this date')
    await p.getByRole('heading', { name: 'Your date is held' }).waitFor()
    await shot(p, `${size}-6-done`)
    await fullShot(p, `${size}-6b-done-full`)
    await press(p, 'Start again')
    await p.getByRole('heading', { name: 'What are you moving?' }).waitFor()
    await p.close()
  }

  /* Keyboard only, with movement turned off. */
  async function keys() {
    const p = await open(1366, 657, { reducedMotion: 'reduce' })
    const tabTo = async (re) => {
      for (let i = 0; i < 90; i++) {
        await p.keyboard.press('Tab')
        const name = await p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.trim() || document.activeElement.name || document.activeElement.id)
        if (re.test(name)) return
      }
      throw new Error(`keyboard never reached ${re}`)
    }
    await tabTo(/^A home/); await p.keyboard.press('Enter')
    await tabTo(/^Add one armchair/); await p.keyboard.press('Enter')
    await tabTo(/^Next: stairs/); await p.keyboard.press('Enter')
    await tabTo(/^from$/); await p.keyboard.press('ArrowRight')
    await tabTo(/^See the estimate/); await p.keyboard.press('Enter')
    await shot(p, 'small-4-estimate')
    await tabTo(/^Hold a date/); await p.keyboard.press('Enter')
    await tabTo(/ free$/); await p.keyboard.press('Space')
    await tabTo(/^Hold this date/); await p.keyboard.press('Enter')
    await p.getByRole('heading', { name: 'Your date is held' }).waitFor()
    await p.close()
  }

  /* A load bigger than the largest van. */
  async function huge() {
    const p = await open(1920, 1080)
    await p.getByRole('button', { name: /An office/ }).click()
    for (let i = 0; i < 8; i++) await press(p, 'Add one desk')
    for (let i = 0; i < 8; i++) await press(p, 'Add one filing cabinet')
    for (let i = 0; i < 4; i++) await press(p, 'Add one meeting table')
    for (let i = 0; i < 5; i++) await press(p, 'Add one shelf unit')
    await p.getByRole('button', { name: 'Trip 2' }).waitFor()
    await shot(p, 'wide-2-two-trips')
    await p.close()
  }

  /* The picture for the work page: the van well filled beside the list. */
  async function cover() {
    const p = await open(1920, 1200)
    await p.addStyleTag({ content: '.demo-bar{display:none}' })
    await p.getByRole('button', { name: /A home/ }).click()
    await p.mouse.move(1800, 1180)
    await p.waitForTimeout(1600)
    await shot(p, 'cover')
    await p.close()
  }

  try {
    await Promise.all([walk('laptop', 1440, 900), walk('phone', 390, 844), keys(), huge(), cover()])
  } finally {
    await b.close()
    server.close()
  }
  if (problems.length) { console.log('PROBLEMS\n' + [...new Set(problems)].join('\n')); process.exitCode = 1 }
  else console.log(`flow ok: laptop 1440x900, phone 390x844, keyboard with reduced motion, two trips; pictures in ${out}`)
}

const t = Date.now()
rules()
  .then(() => (process.env.RULES ? null : flow()))
  .then(() => console.log(`${((Date.now() - t) / 1000).toFixed(1)}s`))
  .catch((e) => { console.error(e); process.exit(1) })
