/* Clicks the whole client portal demo, like a visitor, and takes a picture of
   every step. npm run build, then: node tests/demo-portal.cjs <outDir>
   Three visitors at once: a phone, a laptop, and a keyboard with reduced
   motion. Fails on a wrong state, a page error, sideways scroll, text under
   14px, cut text or a small tap target. */
const http = require('http'), fs = require('fs'), path = require('path')
const PW = process.env.PW || 'M:/Work/Am - Content/video/footage/am-multicam/node_modules/playwright-core'
const EXE = process.env.CHROME || 'C:/Users/shaha/AppData/Local/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-win64/chrome-headless-shell.exe'
const dist = path.join(__dirname, '../dist')
const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' }
const out = process.argv[2] || path.join(__dirname, '../dist/demo-portal-shots')
fs.mkdirSync(out, { recursive: true })
const server = http.createServer((q, s) => {
  if (q.url.startsWith('/_vercel')) return s.writeHead(200, { 'Content-Type': 'text/javascript' }).end()
  const p = decodeURIComponent(q.url.split('?')[0]), f = path.join(dist, p)
  const file = fs.existsSync(f) && fs.statSync(f).isFile() ? f : path.join(dist, 'index.html')
  s.writeHead(200, { 'Content-Type': type[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(s)
})

const fails = []
const ok = (who, cond, what) => { if (!cond) fails.push(`${who}: ${what}`) }

async function checkPage(p, who, name) {
  const r = await p.evaluate(() => {
    const cut = [], small = [], tiny = []
    for (const e of document.querySelectorAll('.dp *')) {
      if (e.closest('.dp-only') || e.closest('svg')) continue
      const text = [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())
      if (!text || !e.getClientRects().length) continue
      const s = getComputedStyle(e), t = e.textContent.trim().slice(0, 30)
      if (parseFloat(s.fontSize) < 14) small.push(t)
      /* Rows past the foot of a sheet, and papers lying on each other, are meant. */
      if (e.closest('.dp-table') || e.closest('.dp-lay')) continue
      if (e.clientWidth && e.scrollWidth > e.clientWidth + 2 && s.display !== 'inline') cut.push(t)
      const sheet = e.closest('.dp-leaf')
      if (sheet) {
        const a = e.getBoundingClientRect(), b = sheet.getBoundingClientRect()
        if (a.right > b.right + 3 || a.bottom > b.bottom + 3) cut.push(`paper: ${t}`)
      }
    }
    for (const e of document.querySelectorAll('.dp button, .dp .dp-switch label, .dp input[type=text], .dp #dp-name')) {
      const b = e.getBoundingClientRect()
      if (b.width && (b.height < 43.5 || b.width < 43.5)) tiny.push(`${e.textContent.trim().slice(0, 20)} ${Math.round(b.width)}x${Math.round(b.height)}`)
    }
    return { sideways: document.documentElement.scrollWidth - innerWidth, cut: [...new Set(cut)], small: [...new Set(small)], tiny }
  })
  ok(who, r.sideways <= 0, `${name}: sideways ${r.sideways}px`)
  ok(who, !r.cut.length, `${name}: cut text ${r.cut.slice(0, 4).join(' | ')}`)
  ok(who, !r.small.length, `${name}: small text ${r.small.slice(0, 4).join(' | ')}`)
  ok(who, !r.tiny.length, `${name}: small target ${r.tiny.join(' | ')}`)
}

async function visit(browser, base, who, { size, need, whoFor, keyboard, pictures }) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: size[0] < 500, reducedMotion: keyboard ? 'reduce' : 'no-preference' })
  const p = await ctx.newPage()
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => fails.push(`${who}: ${e}`))
  p.on('console', (m) => m.type() === 'error' && !/_vercel/.test(m.text() + m.location().url) && fails.push(`${who}: ${m.text()}`))
  let n = 0
  const shot = async (name, wait = 650) => {
    if (!pictures) return
    await p.waitForTimeout(wait)
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await p.screenshot({ path: path.join(out, `${who}-${String(++n).padStart(2, '0')}-${name}.png`), fullPage: true })
    await checkPage(p, who, name)
  }
  /* The keyboard visitor tabs to a control and presses Enter or Space. */
  const press = async (locator) => {
    if (!keyboard) return locator.click()
    await locator.waitFor()
    for (let i = 0; i < 40; i++) {
      if (await locator.evaluate((el) => el === document.activeElement)) {
        ok(who, await locator.evaluate((el) => getComputedStyle(el).outlineStyle !== 'none'), 'no focus ring')
        return p.keyboard.press('Enter')
      }
      await p.keyboard.press('Tab')
    }
    fails.push(`${who}: keyboard cannot reach ${locator}`)
    throw new Error('stuck')
  }
  const button = (name) => p.getByRole('button', { name, exact: true })
  const headFocused = async (step) => {
    await p.waitForTimeout(80)
    ok(who, await p.evaluate(() => document.activeElement?.hasAttribute('data-head')), `${step}: heading not focused`)
  }
  const state = (id) => p.locator(`[data-paper="${id}"]`).getAttribute('data-state')
  /* Radios: Tab reaches the chosen one, the arrow keys move between them. */
  const view = async (name) => {
    const radio = p.getByRole('radio', { name })
    if (!keyboard) return radio.click()
    for (let i = 0; i < 40; i++) {
      if (await p.evaluate(() => document.activeElement?.name === 'dp-view')) {
        ok(who, await p.evaluate(() => getComputedStyle(document.activeElement.nextElementSibling).outlineStyle !== 'none'), 'no focus ring on the switch')
        if (!(await radio.isChecked())) await p.keyboard.press(name === 'Firm' ? 'ArrowRight' : 'ArrowLeft')
        return ok(who, await radio.isChecked(), `keyboard could not choose ${name}`)
      }
      await p.keyboard.press('Tab')
    }
    fails.push(`${who}: keyboard cannot reach the ${name} switch`)
  }
  const mine = () => p.locator('[data-case="Arjun Kapoor"]').getAttribute('data-case-state')
  const said = () => p.locator('.dp [aria-live]').textContent()

  await p.goto(`${base}/demos/client-portal`, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await shot('open', 2700)

  /* The firm's side before anything has happened. */
  if (!keyboard) {
    await view('Firm')
    ok(who, (await mine()) === 'client: answer two questions', `firm before start: ${await mine()}`)
    await view('Client')
  }

  await press(button('Start as a client'))
  await headFocused('need')
  await shot('need')
  await press(p.locator('.dp-choice', { hasText: need }))
  await headFocused('who')
  await shot('who')
  await press(p.locator('.dp-choice', { hasText: whoFor }))
  await headFocused('list')
  const ids = await p.locator('.dp-list > li').evaluateAll((els) => els.map((e) => e.dataset.paper))
  ok(who, ids.length >= 4 && ids.length <= 6, `list length ${ids.length}`)
  await shot('list')

  let failedOnce = false
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i]
    const act = p.locator('.dp-act .dp-go')
    await press(act)
    await headFocused('capture')
    if (i < 2) await shot(`capture-${id}`)
    await press(button('Use the sample paper'))
    if (!keyboard && i === 0) {
      await p.waitForTimeout(1350)
      if (pictures) await p.screenshot({ path: path.join(out, `${who}-${String(++n).padStart(2, '0')}-reading-${id}.png`) })
      await p.waitForSelector('.dp-chip', { state: 'attached' }).catch(() => {})
      /* Switching mid-read: the firm sees "sending". */
      await view('Firm')
      ok(who, /sending the/.test(await mine()) || (await state(id)) === 'read', `firm mid-read: ${await mine()}`)
      await view('Client')
    }
    await p.locator(`[data-paper="${id}"]:not([data-state="reading"])`).waitFor()
    if (id === 'bank' && !failedOnce) {
      failedOnce = true
      ok(who, (await state(id)) === 'again', `bank should fail first: ${await state(id)}`)
      ok(who, /send again/i.test(await said()), 'no announcement for send again')
      await shot('send-again')
      await view('Firm')
      ok(who, (await state(id)) === 'again', 'firm paper state differs (again)')
      ok(who, (await mine()) === 'client: send the bank statement again', `firm: ${await mine()}`)
      await shot('firm-send-again')
      await view('Client')
      await press(button('Send it again'))
      await shot('capture-again')
      await press(button('Use the sample paper'))
      await p.locator(`[data-paper="${id}"][data-state="read"]`).waitFor()
    }
    ok(who, (await state(id)) === 'read', `${id} not read: ${await state(id)}`)
    if (size[0] < 500) {
      const last = await p.locator('.dp-finds li:last-child').boundingBox()
      ok(who, last.y > 0 && last.y + last.height <= size[1], `${id}: values not on screen (${Math.round(last.y)})`)
      if (pictures) await p.screenshot({ path: path.join(out, `${who}-${String(++n).padStart(2, '0')}-seen-${id}.png`) })
    }
    ok(who, /read/i.test(await said()), `${id}: no announcement`)
    await shot(`read-${id}`, 850)
  }
  ok(who, (await p.locator('.dp-progress p').textContent()) === `${ids.length} of ${ids.length} read`, 'progress line')

  await press(button('Sign and pay'))
  await headFocused('sign')
  await shot('sign')
  await press(button('Pay (test, nothing is charged)'))
  ok(who, (await p.locator('.dp [role=alert]').textContent()).includes('Sign'), 'unsigned form was accepted')
  ok(who, (await p.locator('.dp').getAttribute('data-step')) === 'sign', 'unsigned form moved on')
  await shot('unsigned')

  if (keyboard) {
    await press(button('Type my name instead'))
    await p.keyboard.press('Shift+Tab')
    await p.keyboard.type('Arjun Kapoor')
  } else {
    const pad = await p.locator('.dp-pad').boundingBox()
    const at = (x, y) => [pad.x + pad.width * x, pad.y + pad.height * y]
    const stroke = async (points) => {
      await p.mouse.move(...at(...points[0]))
      await p.mouse.down()
      for (const q of points.slice(1)) await p.mouse.move(...at(...q), { steps: 5 })
      await p.mouse.up()
    }
    await stroke([[0.12, 0.7], [0.2, 0.2], [0.25, 0.75], [0.17, 0.55], [0.3, 0.5], [0.34, 0.68], [0.38, 0.42], [0.41, 0.66], [0.47, 0.45], [0.5, 0.65]])
    await stroke([[0.56, 0.24], [0.56, 0.76], [0.57, 0.55], [0.66, 0.34], [0.59, 0.54], [0.69, 0.72], [0.76, 0.5], [0.82, 0.62], [0.9, 0.4]])
    await button('Clear signature').click()
    ok(who, !(await p.locator('.dp-pad path').getAttribute('d')), 'clear did not clear')
    await stroke([[0.12, 0.7], [0.2, 0.2], [0.25, 0.75], [0.17, 0.55], [0.3, 0.5], [0.34, 0.68], [0.38, 0.42], [0.41, 0.66], [0.47, 0.45], [0.5, 0.65]])
    await stroke([[0.56, 0.24], [0.56, 0.76], [0.57, 0.55], [0.66, 0.34], [0.59, 0.54], [0.69, 0.72], [0.76, 0.5], [0.82, 0.62], [0.9, 0.4]])
  }
  await shot('signed', 400)
  await press(button('Pay (test, nothing is charged)'))
  await shot('paid', 500)
  await p.locator('.dp[data-step="case"]').waitFor()
  await headFocused('case')
  ok(who, (await p.locator('.dp-answer').textContent()) === 'With the firm now.', 'case answer')
  const next = await p.locator('.dp-next').textContent()
  await shot('case')

  await press(button('See the firm’s view'))
  await headFocused('firm')
  const on = await mine()
  ok(who, on.startsWith('us: check the ') && next.includes(on.replace('us: check the ', '')), `views disagree: "${on}" / "${next}"`)
  for (const id of ids) ok(who, (await state(id)) === 'read', `firm: ${id} not read`)
  ok(who, (await p.locator('.dp-firm [data-case]').count()) === 6, 'six cases')
  await shot('firm')
  await view('Client')
  ok(who, (await p.locator('.dp').getAttribute('data-step')) === 'case', 'client step lost after switching')

  /* Back goes one step, and the signature is still there. */
  await press(button('← Back').or(p.locator('.dp-back')))
  ok(who, (await p.locator('.dp').getAttribute('data-step')) === 'sign', 'back from case')
  await press(button('See where my case is'))
  await press(button('Start again'))
  ok(who, (await p.locator('.dp').getAttribute('data-step')) === 'open', 'start again')
  await view('Firm')
  ok(who, (await mine()) === 'client: answer two questions', 'start again did not reset the firm view')
  await ctx.close()
}

/* Every pair of answers gives its own list of 4 to 6 papers. */
async function lists(browser, base) {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
  p.setDefaultTimeout(8000)
  const want = {
    'Work visa|Just me': 'passport bank photo job',
    'Work visa|Me and my family': 'passport bank photo job marriage partner',
    'Study visa|Just me': 'passport bank photo admission',
    'Study visa|Me and my family': 'passport bank photo admission marriage partner',
    'Family visit|Just me': 'passport bank photo invite leave',
    'Family visit|Me and my family': 'passport bank photo invite marriage partner'
  }
  await p.goto(`${base}/demos/client-portal`)
  await p.getByRole('button', { name: 'Start as a client' }).click()
  for (const [key, list] of Object.entries(want)) {
    const [need, whoFor] = key.split('|')
    await p.locator('.dp-choice', { hasText: need }).click()
    await p.locator('.dp-choice', { hasText: whoFor }).click()
    const got = (await p.locator('.dp-list > li').evaluateAll((els) => els.map((e) => e.dataset.paper))).join(' ')
    ok('lists', got === list, `${key}: ${got}`)
    for (const id of list.split(' ')) {
      await p.locator(`[data-paper="${id}"] button`).click()
      await p.waitForTimeout(150)
      await checkPage(p, 'lists', `${key} ${id}`)
    }
    await p.locator('.dp-back').click()
    await p.locator('.dp-back').click()
  }
  await p.close()
}

server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`
  const { chromium } = require(PW)
  const b = await chromium.launch({ executablePath: EXE })
  const t = Date.now()
  const runs = await Promise.allSettled([
    visit(b, base, 'phone', { size: [390, 844], need: 'Family visit', whoFor: 'Just me', pictures: true }),
    visit(b, base, 'laptop', { size: [1440, 900], need: 'Work visa', whoFor: 'Me and my family', pictures: true }),
    visit(b, base, 'keys', { size: [1366, 700], need: 'Study visa', whoFor: 'Just me', keyboard: true }),
    lists(b, base)
  ])
  runs.forEach((r) => r.status === 'rejected' && fails.push(String(r.reason).split('\n').slice(0, 6).join(' ')))
  await b.close()
  server.close()
  console.log([...new Set(fails)].join('\n') || 'no failures')
  console.log(`${fails.length ? 'FAIL' : 'PASS'} demo-portal: phone, laptop, keyboard with reduced motion, six lists, ${Math.round((Date.now() - t) / 1000)}s. Pictures in ${out}`)
  process.exit(fails.length ? 1 : 0)
})
