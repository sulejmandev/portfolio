import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { context } from 'esbuild'
import { chromium } from 'playwright'
import { journey } from '../../src/content/delivery.ts'
import { moments, sites } from '../../src/content/projects.ts'
import { destinations, hashAt, streetTime } from '../../src/tour/timeline.ts'

const offline = new URL('../../amman/Amman.html', import.meta.url).href
let site, server
let browser
before(async () => {
  let port = Number(process.env.PORTFOLIO_TEST_PORT)
  if (!port) {
    server = await context({ write: false })
    const address = await server.serve({ servedir: 'build/client', host: '127.0.0.1', port: 0 })
    port = address.port
  }
  site = `http://127.0.0.1:${port}/`
  browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
})
after(async () => {
  await browser?.close()
  await server?.dispose()
})

async function open(t, viewport, reducedMotion, hash, base = site) {
  const page = await browser.newPage({ viewport, reducedMotion, hasTouch: viewport.width < 600 })
  t.after(() => page.close())
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (entry) => {
    if (entry.type() === 'error') errors.push(entry.text())
  })
  page.on('request', (request) => {
    if (/^https?:/.test(request.url()) && (base === offline || !request.url().startsWith(site)))
      errors.push(`unexpected HTTP request ${request.url()}`)
  })
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })
  await page.goto(base + hash)
  await page.waitForFunction(() =>
    Boolean(document.querySelector('#frame')?.style.getPropertyValue('--home')),
  )
  assert.deepEqual(errors, [])
  t.after(() => assert.deepEqual(errors, []))
  return page
}

for (const viewport of [
  { width: 960, height: 600 },
  { width: 390, height: 844 },
]) {
  test(`Integrated tour at ${viewport.width}px`, { timeout: 180000 }, async (t) => {
    const page = await open(t, viewport, 'reduce', '#home')
    const urls = destinations.map(({ id }) => `#${id}`)
    const seen = await page.evaluate((count) => {
      const visit = (key) => {
        document
          .getElementById('lens')
          .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
        return location.hash
      }
      return [
        location.hash,
        ...Array.from({ length: count }, () => visit('ArrowDown')),
        ...Array.from({ length: count }, () => visit('ArrowUp')),
      ]
    }, urls.length - 1)
    assert.deepEqual(seen, [...urls, ...urls.slice(0, -1).reverse()])
    await page.locator('#menu').click()
    await page.locator('#directory a[href="#skills"]').click()
    await page.locator('#areas button').nth(3).click()
    assert.equal(await page.evaluate(() => location.hash), '#apis')
    assert.deepEqual(await page.locator('#stack span').allTextContents(), [
      'Node.js',
      'NestJS',
      'Python',
      'C++',
      'Golang',
    ])
    await page.locator('#menu').click()
    await page.locator('#projects-toggle').click()
    const buttons = page.locator('#project-list button')
    assert.equal(await buttons.count(), sites.length)
    await buttons.nth(2).click()
    assert.equal(await page.evaluate(() => location.hash), '#kahoul')
    assert.match(await page.locator('#street-tag').textContent(), /Calisthenics/)
    for (const { at, action } of moments.filter((m) => m.action)) {
      const hash = hashAt(streetTime(at))
      await page.evaluate((value) => {
        location.hash = value
      }, hash)
      await page.waitForFunction(
        (title) => document.querySelector('#screen-action').ariaLabel === title,
        action.label,
      )
      await page.locator('#screen-action').click({ timeout: 5000 })
      assert.equal(await page.evaluate(() => location.hash), hashAt(streetTime(action.destination)))
    }
    await page.keyboard.press('End')
    assert.equal(await page.evaluate(() => location.hash), '#contact')
    const message = 'مرحباً، مشروع تجريبي'
    await page.locator('#letter').fill(message)
    await page.keyboard.press('ArrowLeft')
    assert.equal(await page.evaluate(() => location.hash), '#contact')
    await page.locator('#preview-flight').click()
    for (const [i, [, name]] of journey.entries()) {
      if (i) await page.locator('#step-next').click()
      assert.equal(await page.locator('#route-title').textContent(), name)
    }
    assert.match(await page.locator('#route-caption').textContent(), /No email was sent/)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('#letter').inputValue(), message)
    await page.locator('.brand').click()
    assert.equal(await page.evaluate(() => location.hash), '#home')
    assert.equal(await page.evaluate(() => scrollY), 0)
    assert.equal(
      await page.evaluate(() => document.querySelector('#world').getContext('webgl2').getError()),
      0,
    )
  })
}

test('Normal motion cuts directly between chapters and allows interruption', {
  timeout: 60000,
}, async (t) => {
  const page = await open(t, { width: 920, height: 620 }, 'no-preference', '#stop-1')
  await page.evaluate(() => {
    const frame = document.querySelector('#frame')
    const seen = new Set()
    window.sampledSections = seen
    new MutationObserver(() => {
      for (const name of frame.classList) seen.add(name)
    }).observe(frame, { attributes: true, attributeFilter: ['class'] })
  })
  await page.locator('#menu').click()
  await page.locator('#directory a[href="#projects"]').click()
  await page.waitForFunction(
    () => location.hash === '#projects' && document.querySelector('#cut').style.opacity === '0',
  )
  assert.equal(await page.evaluate(() => window.sampledSections.has('engineering')), false)
  await page.locator('.brand').click()
  await page.waitForFunction(
    () => location.hash === '#home' && document.querySelector('#cut').style.opacity === '0',
  )
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(() => scrollY > 0)
  await page.locator('#lens').dispatchEvent('wheel', { deltaY: 70 })
  const y = await page.evaluate(() => scrollY)
  await page.waitForFunction(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))),
      ),
  )
  assert.equal(await page.evaluate(() => scrollY), y)
})

test('A direct delivery link opens the simulation and returns to the same monitor', {
  timeout: 45000,
}, async (t) => {
  const page = await open(t, { width: 390, height: 844 }, 'reduce', '#delivery')
  await page.locator('#delivery').waitFor({ state: 'visible' })
  assert.equal(await page.locator('#route-title').textContent(), 'Switch')
  await page.locator('#step-prev').tap()
  assert.equal(await page.locator('#route-title').textContent(), 'Ethernet')
  await page.locator('#back-to-draft').tap()
  await page.waitForFunction(() => location.hash === '#contact')
  await page.locator('#sender').fill('Sami')
  await page.locator('#topic').selectOption('say hello')
  await page.locator('#reply').fill('sami@example.org')
  await page.locator('#letter').fill('   ')
  await page.locator('#open-draft').tap()
  assert.ok(await page.locator('#letter').evaluate((field) => field.validity.customError))
  assert.ok(await page.locator('#delivery').isHidden())
})

test('Without WebGL the text fallback still follows scrolling and chapter controls', async (t) => {
  const page = await browser.newPage({ viewport: { width: 950, height: 600 } })
  t.after(() => page.close())
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args)
    }
  })
  await page.goto(`${site}#about`)
  await page.locator('#notice').waitFor({ state: 'visible' })
  assert.equal(await page.evaluate(() => location.hash), '#about')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForFunction(() => location.hash === '#home')
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.evaluate(() => location.hash), '#about')
})

test('The offline export keeps deep links, assets, and controls without a web server', async (t) => {
  const page = await open(t, { width: 960, height: 600 }, 'reduce', '#kahoul', offline)
  assert.match(await page.locator('#street-tag').textContent(), /Calisthenics/)
  assert.equal(await page.locator('a[download="Sulejman-CV.pdf"]').count(), 3)
  assert.ok(
    (await page.locator('a[download]').first().getAttribute('href')).startsWith(
      'data:application/pdf;base64,',
    ),
  )
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.evaluate(() => location.hash), '#training-plan')
  await page.locator('.brand').click()
  assert.equal(await page.evaluate(() => location.hash), '#home')
})

test('The prerendered page has one canvas, resolvable chapter links and the original CV', async () => {
  const response = await fetch(site)
  assert.equal(response.status, 200)
  const html = await response.text()
  assert.ok(html.includes('Sulejman Alawashreh'))
  assert.equal(html.match(/<canvas\b/g)?.length, 1)
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (match) => match[1])
  assert.equal(ids.length, new Set(ids).size)
  const anchors = Array.from(
    html.matchAll(/(?:href="#|data-route=")([^"]+)"/g),
    (match) => match[1],
  )
  assert.ok(anchors.length >= 13)
  for (const id of anchors)
    assert.ok(
      destinations.some((dest) => dest.id === id),
      id,
    )
  const original = await fetch(new URL('Sulejman-CV.pdf', site))
  const link = html.match(/href="([^"]+\.pdf)"/)
  assert.equal(original.status, 200)
  const file = await fetch(new URL(link[1], site))
  assert.equal(file.status, 200)
  assert.ok(Buffer.from(await file.arrayBuffer()).equals(Buffer.from(await original.arrayBuffer())))
})

test('Chapter changes keep the same canvas, draft, URL search, and scroll position', {
  timeout: 50000,
}, async (t) => {
  const page = await open(t, { width: 1040, height: 690 }, 'reduce', '?source=test#contact')
  const canvas = await page.locator('#world').elementHandle()
  await page.locator('#topic').selectOption('discuss a project')
  assert.equal(await page.locator('#subject').inputValue(), 'A project to discuss')
  await page.locator('#subject').fill('Another subject')
  await page.locator('#topic').selectOption('say hello')
  assert.equal(await page.locator('#subject').inputValue(), 'Another subject')
  await page.locator('#letter').fill('Keep this draft · مرحبا')
  const historyLength = await page.evaluate(() => history.length)
  for (const slug of ['experience', 'projects', 'skills', 'contact']) {
    await page.locator('#menu').click()
    await page.locator(`#directory a[href="#${slug}"]`).click()
    const expected = destinations.find((d) => d.id === slug).at
    await page.waitForFunction(
      ({ slug, expected, end }) => {
        const target = (expected / end) * (document.documentElement.scrollHeight - innerHeight)
        return location.hash === `#${slug}` && Math.abs(scrollY - target) < 1
      },
      { slug, expected, end: destinations.at(-1).at },
    )
    assert.equal(await canvas.evaluate((node) => document.getElementById('world') === node), true)
    assert.equal(await page.evaluate(() => location.search), '?source=test')
  }
  assert.equal(await page.evaluate(() => history.length), historyLength)
  assert.equal(await page.locator('#letter').inputValue(), 'Keep this draft · مرحبا')
  assert.equal(await page.locator('#subject').inputValue(), 'Another subject')
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForFunction(() => document.getElementById('frame').classList.contains('vertical'))
  assert.equal(await page.locator('#letter').inputValue(), 'Keep this draft · مرحبا')
  await page.evaluate(() => scrollTo(0, 0))
  await page.waitForFunction(() => location.hash === '#home')
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForFunction(() => location.hash === '#contact')
})

for (const motion of ['reduce', 'no-preference']) {
  test(`Browser hash changes and delivery agree with the camera (${motion})`, {
    timeout: 45000,
  }, async (t) => {
    const page = await open(t, { width: 900, height: 600 }, motion, '#home')
    for (const [slug, expected] of [
      ['layers', 'skills'],
      ['the-city', 'projects'],
      ['delivery', 'delivery'],
      ['contact', 'contact'],
      ['about', 'about'],
    ]) {
      await page.evaluate((id) => {
        location.hash = `#${id}`
      }, slug)
      const at = destinations.find(
        (d) => d.id === (expected === 'delivery' ? 'contact' : expected),
      ).at
      await page.waitForFunction(
        ({ expected, at, end }) => {
          const target = (at / end) * (document.documentElement.scrollHeight - innerHeight)
          return (
            Math.abs(scrollY - target) < 1 &&
            location.hash === `#${expected}` &&
            document.querySelector('#delivery').hidden === (expected !== 'delivery') &&
            Number(document.querySelector('#cut').style.opacity) === 0
          )
        },
        { expected, at, end: destinations.at(-1).at },
        { timeout: 7000 },
      )
    }
  })
}
