/* ------------------------------------------------------------------
   Renders the 1200x630 share card (seo.ogImage in src/data.js) in the site's
   look: the morning sky, the headline and one white piece.

   Playwright is not a project dependency; point PLAYWRIGHT at any install
   (a file URL to its index.mjs) and CHROME at a Chrome.
   Link previews are cached by address: when the card changes, give it a new
   file name in src/data.js and delete the old file.
   ------------------------------------------------------------------ */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { seo, site } from '../src/data.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright')
const font = (family, weight) =>
  `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(resolve(root, `node_modules/@fontsource/${family.toLowerCase()}/files/${family.toLowerCase()}-latin-${weight}-normal.woff2`)).toString('base64')})}`

const html = `<!doctype html><style>
${font('Archivo', 500)}${font('Archivo', 600)}${font('Inter', 500)}${font('Inter', 600)}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;position:relative;color:#14161c;font:500 30px/1.35 Inter;background:linear-gradient(#bcd6f0,#ffe3c9)}
.sun{position:absolute;left:1010px;top:150px;width:760px;height:760px;margin:-380px;border-radius:50%;background:radial-gradient(circle,#fff3dc 0 13%,rgba(255,243,220,.45) 14%,transparent 66%)}
.name{position:absolute;left:72px;top:60px;font:600 34px Archivo;letter-spacing:-.02em}
h1{position:absolute;left:72px;top:150px;width:690px;font:500 98px/.96 Archivo;letter-spacing:-.05em}
.line{position:absolute;left:72px;bottom:62px}
.pc{position:absolute;right:72px;top:222px;width:330px;padding:34px 36px 32px;background:#fff;border-radius:22px;box-shadow:-28px 36px 72px -24px rgba(74,50,34,.3),inset -1px 1px 0 #fff3dc}
.k{color:#5a544e;font-size:24px}.big{font:600 74px/1.1 Inter;letter-spacing:-.045em}
.pc b{display:block;margin-top:14px;font-weight:600;font-size:28px}
</style><div class="sun"></div><div class="name">${site.name}</div><h1>${seo.ogTitle}</h1>
<div class="line">Built around your day. Watched all night.</div>
<div class="pc"><p class="k">Next up</p><p class="big">3:00<span style="font-size:36px"> PM</span></p><b>Riya Menon</b><p class="k">In person</p></div>`

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.setContent(html, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: resolve(root, `public${seo.ogImage}`), type: 'png' })
await browser.close()
console.log(`wrote public${seo.ogImage}`)
