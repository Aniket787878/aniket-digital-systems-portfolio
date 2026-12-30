/* /start and /contact, tested like a visitor, laptop and phone at once.
   npm run build, then: node tests/start.cjs <outDir>
   Serves dist itself on a free port. Every POST /api/lead is answered here in
   the browser and anything that is not this local server is blocked, so
   nothing ever leaves the machine. Takes a picture of each step. */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os')
const assert = require('assert/strict')
const PW = process.env.PW || 'M:/Work/Am - Content/video/footage/am-multicam/node_modules/playwright-core'
const EXE = process.env.CHROME || 'C:/Users/shaha/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
const SIZES = { laptop: [1440, 900], phone: [390, 844] }
const dist = path.join(__dirname, '../dist')
const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' }
const out = process.argv[2] || path.join(os.tmpdir(), 'start-shots')
fs.mkdirSync(out, { recursive: true })
const server = http.createServer((q, s) => {
  if (q.url.startsWith('/_vercel')) return s.writeHead(200, { 'Content-Type': 'text/javascript' }).end()
  if (q.url.startsWith('/api/')) return s.writeHead(599).end()
  const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(dist, p)
  const file = fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(dist, 'index.html')
  s.writeHead(200, { 'Content-Type': type[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(s)
})

const T = {
  need: 'What do you need most?', messy: 'What is messy today?', team: 'How many people are on the team?',
  when: 'When do you need it?', money: 'Is there money set aside for this?', who: 'Where do I send it?',
  sending: 'Sending your answers.', sent: 'Got it. Your page arrives within 24 hours.', failed: 'Your answers did not reach me.',
  talk: 'Want to talk first?'
}
const PRIYA = { name: 'Priya Test', email: 'priya@example.com', company: 'Test Studio' }
const WARNED = /Failed to load resource|\[start\] The answers were not sent/

let base, browser

/* One visitor. `reply` answers the send; `posts` holds what was sent. */
async function visit(size, url, { reply, still = true } = {}) {
  const [width, height] = SIZES[size]
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: still ? 'reduce' : 'no-preference', hasTouch: size === 'phone' })
  const posts = [], errors = []
  await context.route('**/*', async (route) => {
    const req = route.request()
    if (!req.url().startsWith(base)) return route.abort()
    if (new URL(req.url()).pathname !== '/api/lead') return route.continue()
    assert.equal(req.method(), 'POST')
    posts.push(JSON.parse(req.postData()))
    return reply ? reply(route) : route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' })
  })
  const page = await context.newPage()
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && !WARNED.test(m.text()) && errors.push(m.text()))
  await page.goto(base + url)
  await page.evaluate(() => document.fonts.ready)
  return { page, posts, errors, size, height, close: async () => { assert.deepEqual(errors, []); await context.close() } }
}

const head = (page, name) => page.getByRole('heading', { level: 1, name, exact: true }).waitFor()
const tap = (page, name) => page.getByRole('button', { name, exact: true }).click()
const box = (page, name) => page.getByRole('checkbox', { name, exact: true })
const next = (page) => tap(page, 'Next')
const send = (page) => tap(page, 'Send me my plan')

/* Sideways scroll, small targets and small type on whatever is showing. */
async function sound(v, what) {
  const r = await v.page.evaluate(() => {
    const seen = (e) => e.offsetParent !== null && !e.closest('[aria-hidden="true"]') && e.getBoundingClientRect().width > 1
    const low = [...document.querySelectorAll('main :is(a, button, textarea, input:not([type=checkbox])), main label:has(input[type=checkbox])')]
      .filter((e) => seen(e) && e.getBoundingClientRect().height < 43.5).map((e) => e.textContent.trim() || e.id)
    const typing = [...document.querySelectorAll('main :is(textarea, input:not([type=checkbox]))')].filter((e) => seen(e) && parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.id)
    const small = [...document.querySelectorAll('main *')]
      .filter((e) => seen(e) && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent.trim())
    const q = document.querySelector('.q')
    return { sideways: document.documentElement.scrollWidth - innerWidth, low, typing, small, bottom: q ? Math.round(q.getBoundingClientRect().bottom + scrollY) : 0 }
  })
  assert.deepEqual([r.sideways > 0, r.low, r.typing, r.small], [false, [], [], []], `${v.size} ${what}`)
  return r
}

const fits = []
async function picture(v, name) {
  await v.page.mouse.move(0, 0)
  await v.page.waitForTimeout(650)
  const r = await sound(v, name)
  if (r.bottom) fits.push(`${v.size} ${name} ${r.bottom}${r.bottom > v.height ? '>' + v.height : ''}`)
  await v.page.screenshot({ path: path.join(out, `${v.size}-${name}.png`) })
  const more = await v.page.evaluate(() => {
    const e = document.querySelector('main')
    return e.getBoundingClientRect().bottom - innerHeight
  })
  if (more > 60 && name !== 'contact') {
    await v.page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), more + 20)
    await v.page.waitForTimeout(500)
    await v.page.screenshot({ path: path.join(out, `${v.size}-${name}-lower.png`) })
    await v.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  }
}

/* Questions 1 to 5. */
async function answer(page, { need = 'Not sure', messy = [], words, team = 'Just me', when = 'Within a month', money = 'I am comparing quotes', amount }) {
  await head(page, T.need)
  await tap(page, need)
  await head(page, T.messy)
  for (const m of messy) await box(page, m).check()
  if (words) await page.getByLabel('In your words').fill(words)
  await next(page)
  await head(page, T.team)
  await tap(page, team)
  await head(page, T.when)
  await tap(page, when)
  await head(page, T.money)
  await tap(page, money)
  if (amount) await page.getByLabel('Rough amount').fill(amount)
  await next(page)
  await head(page, T.who)
}
async function contactFields(page, who = PRIYA, phone = '') {
  await page.getByLabel('Your name').fill(who.name)
  await page.getByLabel('Email', { exact: true }).fill(who.email)
  await page.getByLabel('Business name or website').fill(who.company)
  if (phone) await page.getByLabel('WhatsApp number').fill(phone)
}

/* The exact payload: the keys the live intake reads, no more, no fewer. */
function sent(posts, want) {
  assert.equal(posts.length, 1, 'one send')
  const { submitted_at, ...got } = posts[0]
  assert.equal(new Date(submitted_at).toISOString(), submitted_at)
  assert.deepEqual(got, {
    ...PRIYA, budget_band: 'not_sure', source: 'start · direct', package: '', phone: '',
    utm_source: '', utm_medium: '', utm_campaign: '', landing_page: '/start', ...want
  })
}

/* The full path, hot, with a picture of every step (motion on). */
async function hot(size) {
  let release
  const held = new Promise((r) => { release = r })
  const url = '/start?for=websites&utm_source=test'
  const v = await visit(size, url, { still: false, reply: async (route) => { await held; await route.fulfill({ status: 200, body: '{}' }) } })
  const { page } = v
  await head(page, T.need)
  assert.equal(await page.locator('.rows [aria-pressed="true"]').count(), 0, '?for preselects nothing')
  assert.equal(await page.locator('.nav .btn').count(), 0, 'no plan button in the nav')
  await picture(v, '1-need')
  await tap(page, 'One system to run the business')
  await head(page, T.messy)
  assert.equal(await page.evaluate(() => document.activeElement.textContent), T.messy, 'focus moves to the question')
  await picture(v, '2-messy-empty')
  await box(page, 'Spreadsheets nobody trusts').check()
  await box(page, 'Work lost in WhatsApp').check()
  await page.getByLabel('In your words').fill('Bookings live in three places')
  await picture(v, '2-messy')
  await next(page)
  await head(page, T.team)
  await picture(v, '3-team')
  await tap(page, '2 to 5')
  await head(page, T.when)
  await picture(v, '4-when')
  await tap(page, 'As soon as possible')
  await head(page, T.money)
  await next(page)
  await page.getByRole('alert').filter({ hasText: 'Pick one to go on.' }).waitFor()
  await tap(page, 'Yes, it is set')
  await page.getByLabel('Rough amount').fill('About 2 lakh')
  await picture(v, '5-money')
  await next(page)
  await head(page, T.who)
  await picture(v, '6-who')
  await contactFields(page, PRIYA, '98765 43210')
  await picture(v, '6-who-filled')
  await send(page)
  await head(page, T.sending)
  assert.match(page.url(), /\/start\/result$/, 'the result does not wait for the network')
  await picture(v, '7-sending')
  release()
  await head(page, T.sent)
  await picture(v, '8-result-hot')
  const wa = new URL(await page.getByRole('link', { name: 'Message me on WhatsApp' }).getAttribute('href'))
  assert.equal(wa.host + wa.pathname, 'wa.me/919136582842')
  assert.match(wa.searchParams.get('text'), /Priya Test from Test Studio.*One system to run the business.*As soon as possible/)
  sent(v.posts, {
    service: 'software', timing: 'As soon as possible', lead_temp: 'hot', phone: '+919876543210',
    utm_source: 'test', landing_page: url,
    workflow_broken: [
      'What they need: One system to run the business',
      'Messy today: Spreadsheets nobody trusts; Work lost in WhatsApp',
      'In their words: Bookings live in three places',
      'People on the team: 2 to 5', 'Needed: As soon as possible', 'Money set aside: Yes, it is set',
      'Rough amount: About 2 lakh', 'WhatsApp: +919876543210', 'Came from: the websites page'
    ].join('\n')
  })
  await page.reload()
  await head(page, T.need)
  assert.match(page.url(), /\/start$/, 'a refresh on the result goes to /start')
  await v.close()
}

/* The other temperatures and services, to the exact payload. */
async function temps(size, [label, answers, phone, want, talk]) {
  const v = await visit(size, '/start')
  await answer(v.page, answers)
  await contactFields(v.page, PRIYA, phone)
  await send(v.page)
  await head(v.page, T.sent)
  assert.equal(await v.page.getByRole('heading', { name: T.talk }).count(), talk ? 1 : 0, `${label}: call offer`)
  assert.equal(await v.page.getByRole('link', { name: /WhatsApp/ }).and(v.page.locator('main a')).count(), talk ? 1 : 0, label)
  sent(v.posts, {
    workflow_broken: [
      `What they need: ${answers.need}`, `People on the team: ${answers.team || 'Just me'}`,
      `Needed: ${answers.when || 'Within a month'}`, `Money set aside: ${answers.money || 'I am comparing quotes'}`,
      ...(want.phone ? [`WhatsApp: ${want.phone}`] : [])
    ].join('\n'),
    timing: answers.when || 'Within a month', ...want
  })
  if (label === 'warm' || label === 'cold') await picture(v, `8-result-${label}`)
  await v.close()
}
const TEMPS = [
  ['warm', { need: 'A website', money: 'I can agree it this month' }, '', { service: 'websites', lead_temp: 'warm' }, true],
  ['cold', { need: 'My server looked after', money: 'Not yet', when: 'As soon as possible' }, '9876543210', { service: 'software', lead_temp: 'cold', phone: '+919876543210' }, false],
  ['cold-no-date', { need: 'AI for repeat work', money: 'Yes, it is set', when: 'No fixed date', team: '16 to 50' }, '9876543210', { service: 'ai', lead_temp: 'cold', phone: '+919876543210' }, false],
  ['warm-later', { need: 'Not sure', money: 'Yes, it is set', when: 'In 1 to 3 months', team: 'More than 50' }, '9876543210', { service: 'software', lead_temp: 'warm', phone: '+919876543210' }, true]
]

async function failed(size, how) {
  const reply = how === 'offline' ? (route) => route.abort() : (route) => route.fulfill({ status: 500, body: 'no' })
  const v = await visit(size, '/start', { reply })
  await answer(v.page, { need: 'A website', words: 'Forms get lost', money: 'Yes, it is set' })
  await contactFields(v.page)
  await send(v.page)
  await head(v.page, T.failed)
  assert.equal(await v.page.getByText(/arrives within|Got it/).count(), 0, 'no claim that it arrived')
  const mail = await v.page.getByRole('link', { name: 'Send by email' }).getAttribute('href')
  const wa = new URL(await v.page.getByRole('link', { name: 'Send on WhatsApp' }).getAttribute('href')).searchParams.get('text')
  assert.ok(mail.startsWith('mailto:aniket.html@gmail.com?subject='))
  for (const text of [decodeURIComponent(mail), wa]) {
    for (const part of [PRIYA.name, PRIYA.email, PRIYA.company, v.posts[0].workflow_broken]) assert.ok(text.includes(part), `${how}: ${part}`)
  }
  if (how === 'error') await picture(v, '9-failed')
  await v.close()
}

/* They leave the result page while it is still sending. A failure is told on
   the page they went to and nothing is lost; a success stays quiet. */
async function leaves(size, ok) {
  let release
  const held = new Promise((r) => { release = r })
  const v = await visit(size, '/start', { reply: async (route) => { await held; await route.fulfill({ status: ok ? 200 : 500, body: '{}' }) } })
  const { page } = v
  await answer(page, { need: 'A website' })
  await contactFields(page)
  await send(page)
  await head(page, T.sending)
  await page.locator('.foot-links a[href="/privacy"]').click()
  await page.waitForURL(/\/privacy$/)
  release()
  const note = page.locator('.unsent')
  if (ok) {
    await page.waitForTimeout(500)
    assert.equal(await note.count(), 0, 'no note after a success')
  } else {
    await note.waitFor()
    await sound(v, 'unsent note')
    await page.screenshot({ path: path.join(out, `${size}-9-unsent-note.png`) })
    await note.getByRole('link', { name: 'Send them' }).click()
    await head(page, T.failed)
    const mail = decodeURIComponent(await page.getByRole('link', { name: 'Send by email' }).getAttribute('href'))
    assert.ok(mail.includes(PRIYA.email) && mail.includes('A website'), 'the answers are still there')
    await page.locator('.nav-name').click()
    await page.waitForURL(/\/$/)
    assert.equal(await note.count(), 0, 'told once')
  }
  await v.close()
}

async function mistakes(size) {
  const v = await visit(size, '/start')
  const { page } = v
  await answer(page, {})
  await send(page)
  for (const words of ['Add your name.', 'Add your email.', 'Add your business name or website.']) await page.getByRole('alert').filter({ hasText: words }).waitFor()
  assert.equal(await page.evaluate(() => document.activeElement.id), 'st-name', 'focus on the first mistake')
  await contactFields(page, { ...PRIYA, email: 'priya@example' }, '12')
  await send(page)
  await page.getByRole('alert').filter({ hasText: 'That email does not look right.' }).waitFor()
  await page.getByRole('alert').filter({ hasText: 'Check the number' }).waitFor()
  assert.equal(await page.getByLabel('Email', { exact: true }).getAttribute('aria-invalid'), 'true')
  await picture(v, '6-who-mistakes')
  assert.equal(v.posts.length, 0, 'nothing sent with mistakes')
  await v.close()
}

async function back(size) {
  const v = await visit(size, '/start')
  const { page } = v
  await answer(page, { need: 'A website', messy: ['Paper forms'], words: 'Too much paper', team: '6 to 15', amount: 'Small' })
  await contactFields(page, PRIYA, '9876543210')
  assert.equal(await page.getByRole('link', { name: 'Privacy' }).and(page.locator('.q a')).getAttribute('target'), '_blank')
  const pressed = (name) => page.getByRole('button', { name, exact: true }).getAttribute('aria-pressed')
  await tap(page, 'Back')
  await head(page, T.money)
  assert.equal(await pressed('I am comparing quotes'), 'true')
  assert.equal(await page.getByLabel('Rough amount').inputValue(), 'Small')
  await tap(page, 'Back')
  await head(page, T.when)
  await tap(page, 'Back')
  await head(page, T.team)
  assert.equal(await pressed('6 to 15'), 'true')
  await tap(page, 'Back')
  await head(page, T.messy)
  assert.ok(await box(page, 'Paper forms').isChecked())
  assert.equal(await page.getByLabel('In your words').inputValue(), 'Too much paper')
  await tap(page, 'Back')
  await head(page, T.need)
  assert.equal(await pressed('A website'), 'true')
  await tap(page, 'A website')
  await head(page, T.messy)
  await next(page)
  await head(page, T.team)
  await tap(page, '6 to 15')
  await head(page, T.when)
  await tap(page, 'Within a month')
  await head(page, T.money)
  await next(page)
  await head(page, T.who)
  assert.equal(await page.getByLabel('Your name').inputValue(), PRIYA.name)
  assert.equal(await page.getByLabel('WhatsApp number').inputValue(), '9876543210')
  /* The browser's own back button from the result keeps them too. */
  await send(page)
  await head(page, T.sent)
  await page.goBack()
  await head(page, T.who)
  assert.equal(await page.getByLabel('Email', { exact: true }).inputValue(), PRIYA.email)
  await send(page)
  await head(page, T.sent)
  assert.equal(v.posts.length, 1, 'the same answers are not sent twice')
  await v.close()
}

async function twice(size) {
  const v = await visit(size, '/start', { reply: async (route) => { await new Promise((r) => setTimeout(r, 600)); await route.fulfill({ status: 200, body: '{}' }) } })
  await answer(v.page, {})
  await contactFields(v.page)
  await v.page.getByRole('button', { name: 'Send me my plan' }).dblclick()
  await head(v.page, T.sent)
  assert.equal(v.posts.length, 1, 'a double click sends once')
  await v.close()
}

async function bot(size) {
  const v = await visit(size, '/start')
  await answer(v.page, {})
  await contactFields(v.page)
  await v.page.locator('#st-extra').fill('http://spam.example')
  await send(v.page)
  await head(v.page, T.sent)
  await v.page.waitForTimeout(400)
  assert.equal(v.posts.length, 0, 'a filled honeypot sends nothing')
  await v.close()
}

async function direct(size) {
  const v = await visit(size, '/start/result')
  await head(v.page, T.need)
  assert.match(v.page.url(), /\/start$/)
  await v.close()
}

/* Keyboard only, from the first answer to the send. */
async function keys(size) {
  const v = await visit(size, '/start')
  const { page } = v
  const to = async (label) => {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab')
      const at = await page.evaluate(() => {
        const e = document.activeElement
        return (e.labels?.[0] || e).textContent.trim()
      })
      if (at.startsWith(label)) return
    }
    throw new Error(`Tab never reached ${label}`)
  }
  const press = async (label, key = 'Enter') => { await to(label); await page.keyboard.press(key) }
  await head(page, T.need)
  await press('A website')
  await head(page, T.messy)
  await press('Paper forms', 'Space')
  assert.ok(await box(page, 'Paper forms').isChecked())
  await press('Next')
  await head(page, T.team)
  await press('2 to 5', 'Space')
  await head(page, T.when)
  await press('Within a month')
  await head(page, T.money)
  await press('Yes, it is set')
  await press('Next')
  await head(page, T.who)
  for (const [label, value] of [['Your name', PRIYA.name], ['Email', PRIYA.email], ['Business name', PRIYA.company]]) {
    await to(label)
    await page.keyboard.type(value)
  }
  await page.keyboard.press('Enter')
  await head(page, T.sent)
  assert.equal(v.posts.length, 1)
  await v.close()
}

async function contact(size) {
  const v = await visit(size, '/contact', { still: false })
  const { page } = v
  await head(page, 'Talk to the person who builds it.')
  await picture(v, 'contact')
  const links = await page.locator('main a').evaluateAll((all) => all.map((a) => [a.textContent.trim(), a.getAttribute('href'), a.getBoundingClientRect().bottom]))
  assert.deepEqual(links.map(([, href]) => href), [
    'https://wa.me/919136582842?text=' + encodeURIComponent('Hi Aniket, I would like to talk about a project.'),
    'mailto:aniket.html@gmail.com',
    '/start'
  ])
  assert.ok(links.every(([, , bottom]) => bottom <= v.height), 'all three rows on the first screen')
  await page.getByText('A reply within 24 hours, usually sooner.').waitFor()
  await page.getByText('India, working worldwide.').and(page.locator('main p')).waitFor()
  await page.getByRole('link', { name: 'Get my one-page plan' }).and(page.locator('main a')).click()
  await head(page, T.need)
  await v.close()
}

server.listen(0, async () => {
  const began = Date.now()
  base = `http://localhost:${server.address().port}`
  browser = await require(PW).chromium.launch({ executablePath: EXE })
  const jobs = Object.keys(SIZES).flatMap((size) => [
    ['full path, hot', () => hot(size)],
    ...TEMPS.map((t) => [t[0], () => temps(size, t)]),
    ['send fails, server', () => failed(size, 'error')],
    ['send fails, offline', () => failed(size, 'offline')],
    ['leaves, then it fails', () => leaves(size, false)],
    ['leaves, then it arrives', () => leaves(size, true)],
    ['empty and bad fields', () => mistakes(size)],
    ['Back keeps answers', () => back(size)],
    ['double click', () => twice(size)],
    ['honeypot', () => bot(size)],
    ['result without answers', () => direct(size)],
    ['keyboard only', () => keys(size)],
    ['contact', () => contact(size)]
  ].map(([name, run]) => [`${size} ${name}`, run]))
  const bad = []
  let at = 0
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (at < jobs.length) {
      const [name, run] = jobs[at++]
      try { await run() } catch (e) { bad.push(`FAIL ${name}: ${String(e.message || e).split('\n').slice(0, 14).join('\n  ')}`) }
    }
  }))
  await browser.close()
  server.close()
  console.log(`phone and laptop, form bottom in px: ${fits.filter((f) => f.startsWith('phone')).sort().join(', ')}`)
  if (bad.length) console.log(bad.join('\n'))
  console.log(`${jobs.length - bad.length}/${jobs.length} passed, ${fs.readdirSync(out).filter((f) => f.endsWith('.png')).length} pictures in ${out}, ${((Date.now() - began) / 1000).toFixed(1)}s`)
  process.exit(bad.length ? 1 : 0)
})
