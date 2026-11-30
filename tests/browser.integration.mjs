import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { chromium } from 'playwright'

let origin, server, browser
before(async () => {
  const probe = createServer()
  await new Promise((resolve, reject) => { probe.once('error', reject); probe.listen(0, '127.0.0.1', resolve) })
  const port = probe.address().port
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()))
  origin = `http://127.0.0.1:${port}`
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
    env: { ...process.env, MONGODB_DATABASE: 'audit_disabled!', VERA_TEST_MONGO_PORT: '' }, stdio: 'ignore',
  })
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error('Browser test server exited; run pnpm build first')
    try { await fetch(origin); break } catch { await new Promise(resolve => setTimeout(resolve, 100)) }
    if (attempt === 99) throw new Error('Browser test server did not start')
  }
  browser = await chromium.launch({ headless: true })
})
after(async () => { await browser?.close(); server?.kill() })

async function fixture(viewport = { width: 1440, height: 900 }) {
  const context = await browser.newContext({ viewport })
  await context.route('**/api/**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ user: null }) }))
  const page = await context.newPage()
  await page.goto(origin)
  await page.getByRole('searchbox', { name: 'Search games' }).waitFor()
  return { context, page }
}

test('guest can open a guide and retain reading preferences on mobile', async () => {
  const { context, page } = await fixture()
  try {
    await page.getByRole('button', { name: 'Minecraft', exact: true }).click()
    assert.equal(await page.getByRole('dialog', { name: 'Minecraft guide' }).count(), 1)
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    const output = page.locator('.text-size-stepper output')
    const original = await output.innerText()
    await page.getByRole('button', { name: 'Increase text size' }).click()
    const increased = await output.innerText()
    assert.notEqual(increased, original)
    await page.getByRole('button', { name: 'Close settings' }).click()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.reload()
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('button', { name: 'Settings', exact: true }).click()
    assert.equal(await page.locator('.text-size-stepper output').innerText(), increased)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.waitForFunction(() => Array.from(document.images).some(i => i.currentSrc.includes('game-covers') && i.complete && i.naturalWidth > 0))
  } finally { await context.close() }
})

test('local moderator actions persist and do not expose admin navigation', async () => {
  const { context, page } = await fixture()
  try {
    await page.evaluate(() => {
      const users = JSON.parse(localStorage.getItem('vg_users'))
      users[0].role = 'Moderator'
      localStorage.setItem('vg_users', JSON.stringify(users))
      const now = Date.now()
      localStorage.setItem('vg_session', JSON.stringify({ userId: users[0].id, token: 'fixture', createdAt: now, lastActiveAt: now, expiresAt: now + 86400000 }))
      const post = JSON.parse(localStorage.getItem('vg_community_posts'))[0]
      localStorage.setItem('vg_reports', JSON.stringify([
        { id: 'test-post', type: 'Post', subject: post.title, reason: 'test', reporter: 'fixture', status: 'Pending', createdAt: new Date().toISOString(), targetId: post.id, postId: post.id },
        { id: 'test-comment', type: 'Comment', subject: post.comments[0].body, reason: 'test', reporter: 'fixture', status: 'Pending', createdAt: new Date().toISOString(), targetId: post.comments[0].id, postId: post.id },
      ]))
    })
    page.on('dialog', dialog => dialog.accept())
    await page.goto(origin + '/admin-portal')
    await page.getByRole('heading', { name: 'Moderation', exact: true }).waitFor()
    assert.equal(await page.getByRole('navigation', { name: 'Admin sections' }).count(), 0)
    const initialComments = await page.evaluate(() => JSON.parse(localStorage.getItem('vg_community_posts'))[0].comments.length)
    await page.getByRole('button', { name: 'Hide reported post' }).click()
    await page.getByRole('button', { name: 'Remove reported reply' }).click()
    await page.reload()
    await page.getByRole('heading', { name: 'Moderation', exact: true }).waitFor()
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('vg_reports')).every(r => r.status === 'Actioned')), true)
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('vg_community_posts'))[0].status), 'Hidden')
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('vg_community_posts'))[0].comments.length), initialComments - 1)
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  } finally { await context.close() }
})

test('demo claims and admin settings match their actual behavior', async () => {
  const { context, page } = await fixture()
  try {
    const footer = page.locator('footer.site-footer')
    assert.match(await footer.innerText(), /privacy, terms, refund information, and a contact address have not yet been provided/i)
    assert.equal(await footer.locator('a[href^="#"]').count(), 0)
    await page.goto(origin + '/pricing')
    await page.getByRole('button', { name: 'Yearly', exact: true }).waitFor()
    assert.equal(await page.getByText('Save 2 months').count(), 0)
    assert.equal(await page.getByText('Most popular', { exact: true }).count(), 0)
    await page.goto(origin + '/server-hosting')
    assert.match(await page.locator('main').innerText(), /does not start a real game server/i)
    assert.equal(await page.getByText('Hosting available', { exact: true }).count(), 0)
    await page.evaluate(() => {
      const users = JSON.parse(localStorage.getItem('vg_users'))
      const now = Date.now()
      localStorage.setItem('vg_session', JSON.stringify({ userId: users[0].id, token: 'fixture', createdAt: now, lastActiveAt: now, expiresAt: now + 86400000 }))
    })
    await page.goto(origin + '/admin-portal')
    await page.getByRole('navigation', { name: 'Admin sections' }).getByRole('button', { name: 'Settings', exact: true }).click()
    assert.equal(await page.getByLabel('Popular guide threshold').count(), 0)
    assert.match(await page.locator('#settings-general').innerText(), /device.s locale and time zone/i)
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  } finally { await context.close() }
})

test('a pending simulated restart cannot undo a later suspension', async () => {
  const { context, page } = await fixture()
  try {
    await page.evaluate(() => {
      const user = JSON.parse(localStorage.getItem('vg_users'))[0]
      const now = Date.now()
      localStorage.setItem('vg_session', JSON.stringify({ userId: user.id, token: 'fixture', createdAt: now, lastActiveAt: now, expiresAt: now + 86400000 }))
      localStorage.setItem('vg_servers', JSON.stringify([{ id: 'fixture-server', name: 'Fixture world', game: 'Minecraft', ownerId: user.id, plan: 'Standard', region: 'Manila', status: 'Running', players: 0, maxPlayers: 25, cpu: 0, ram: 0, uptime: '1 min', receiptNo: 'FIXTURE', createdAt: new Date().toISOString() }]))
    })
    await page.goto(origin + '/my-servers')
    await page.getByRole('button', { name: 'Restart', exact: true }).click()
    assert.match(await page.locator('.server-ip').innerText(), /play\.example\.invalid/)
    await page.evaluate(() => {
      const servers = JSON.parse(localStorage.getItem('vg_servers'))
      servers[0].status = 'Suspended'
      localStorage.setItem('vg_servers', JSON.stringify(servers))
    })
    await page.waitForTimeout(2000)
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('vg_servers'))[0].status), 'Suspended')
    await page.reload()
    await page.getByRole('button', { name: 'Restart', exact: true }).waitFor()
    assert.equal(await page.getByRole('button', { name: 'Restart', exact: true }).isDisabled(), true)
  } finally { await context.close() }
})

test('keyboard users can open a guide, navigate its tabs and return focus', async () => {
  const { context, page } = await fixture()
  try {
    const trigger = page.getByRole('button', { name: 'Minecraft', exact: true })
    await trigger.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Minecraft guide' })
    await dialog.waitFor()
    assert.equal(await dialog.evaluate(element => element.contains(document.activeElement)), true)
    const overview = dialog.getByRole('tab', { name: 'Overview' })
    await overview.focus()
    await page.keyboard.press('ArrowRight')
    assert.equal(await dialog.getByRole('tab', { name: 'Gameplay' }).getAttribute('aria-selected'), 'true')
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    assert.equal(await trigger.evaluate(element => document.activeElement === element), true)
  } finally { await context.close() }
})

test('cloud logout invalidates another tab and ignores a delayed save response', async () => {
  const context = await browser.newContext()
  const user = { id: 'isolated-cloud-fixture', username: 'FixtureCloud', email: 'fixture@example.invalid', createdAt: new Date().toISOString(), savedGames: [] }
  let pending
  let signalPending
  const pendingRequest = new Promise(resolve => { signalPending = resolve })
  try {
    await context.route('**/api/auth/me', route => route.fulfill({ json: { user } }))
    await context.route('**/api/auth/logout', route => route.fulfill({ json: { ok: true } }))
    await context.route('**/api/account/saved-games', route => { pending = route; signalPending() })
    const first = await context.newPage(), second = await context.newPage()
    await first.goto(origin)
    await first.getByRole('button', { name: 'Account menu' }).waitFor()
    await second.goto(origin)
    await second.getByRole('button', { name: 'Account menu' }).waitFor()
    await first.getByRole('button', { name: 'Save Minecraft', exact: true }).click()
    await Promise.race([pendingRequest, new Promise((_, reject) => { const timeout = setTimeout(() => reject(new Error('Save request did not start')), 10000); timeout.unref() })])
    assert.ok(pending, 'save request should be pending before logout')
    await first.getByRole('button', { name: 'Account menu' }).click()
    await first.getByRole('menuitem', { name: 'Log out', exact: true }).click()
    await first.getByRole('button', { name: 'Log in', exact: true }).waitFor()
    await second.getByRole('button', { name: 'Log in', exact: true }).waitFor()
    await pending.fulfill({ json: { savedGames: ['minecraft'] } })
    await first.waitForTimeout(200)
    assert.equal(await first.getByRole('button', { name: 'Account menu' }).count(), 0)
    assert.equal(await second.getByRole('button', { name: 'Account menu' }).count(), 0)
  } finally { await context.close() }
})

test('guest reply opens login without leaving the discussion modal underneath or posting', async () => {
  const { context, page } = await fixture()
  try {
    await page.goto(origin + '/community')
    await page.getByRole('button', { name: 'Open diamond mining discussion' }).click()
    const discussion = page.getByRole('dialog', { name: /Best depth/ })
    await discussion.getByLabel('Write a reply').fill('A guest draft')
    const initial = await page.evaluate(() => JSON.parse(localStorage.getItem('vg_community_posts')).find(post => post.title.includes('Best depth')).comments.length)
    await discussion.getByRole('button', { name: 'Reply', exact: true }).click()
    await page.getByRole('dialog', { name: 'Demo login' }).waitFor()
    assert.equal(await discussion.count(), 0)
    assert.equal(await page.getByRole('dialog').count(), 1)
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('vg_community_posts')).find(post => post.title.includes('Best depth')).comments.length), initial)
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Open diamond mining discussion' }).click()
    assert.equal(await page.getByLabel('Write a reply').inputValue(), 'A guest draft')
  } finally { await context.close() }
})

test('guide community links close the guide and open filtered discussions', async () => {
  const { context, page } = await fixture()
  try {
    await page.getByRole('button', { name: 'Minecraft', exact: true }).click()
    let guide = page.getByRole('dialog', { name: 'Minecraft guide' })
    await guide.getByRole('tab', { name: 'Community', exact: true }).click()
    await guide.getByRole('link', { name: 'Open community' }).click()
    await page.getByRole('heading', { name: 'Community', exact: true }).waitFor()
    assert.equal(await guide.count(), 0)
    await page.waitForFunction(() => Array.from(document.querySelectorAll('select')).some(element => element.value === 'Minecraft'))
    assert.equal(await page.getByRole('combobox', { name: 'Filter discussions by game' }).inputValue(), 'Minecraft')
    assert.equal(await page.getByRole('combobox', { name: 'Filter discussions by type' }).inputValue(), 'Verdict')
    await page.goBack()
    await page.getByRole('button', { name: 'Minecraft', exact: true }).click()
    guide = page.getByRole('dialog', { name: 'Minecraft guide' })
    await guide.getByRole('tab', { name: 'Help & Questions' }).click()
    await guide.getByRole('link', { name: /Best depth for diamonds/ }).click()
    await page.getByRole('dialog', { name: /Best depth for diamonds/ }).waitFor()
    assert.equal(await guide.count(), 0)
    assert.equal(await page.getByRole('combobox', { name: 'Filter discussions by type' }).inputValue(), 'Question')
  } finally { await context.close() }
})

test('community light mode persists and keeps its discussion readable', async () => {
  const { context, page } = await fixture()
  try {
    await page.goto(origin + '/community')
    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    await page.getByRole('switch', { name: /Light mode/ }).check()
    await page.getByRole('button', { name: 'Close settings' }).click()
    await page.reload()
    await page.locator('.site-shell.light-mode').waitFor()
    await page.getByRole('button', { name: 'Open diamond mining discussion' }).click()
    const dialog = page.getByRole('dialog', { name: /Best depth/ })
    await dialog.waitFor()
    const colors = await dialog.evaluate(element => ({ background: getComputedStyle(element).backgroundColor, text: getComputedStyle(element).color }))
    assert.equal(colors.background, 'rgb(255, 250, 246)')
    assert.equal(colors.text, 'rgb(45, 23, 19)')
    await page.keyboard.press('Escape')
    await page.setViewportSize({ width: 390, height: 844 })
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('button', { name: 'Settings', exact: true }).click()
    assert.equal(await page.getByRole('switch', { name: /Light mode/ }).isChecked(), true)
    await page.getByRole('switch', { name: /Light mode/ }).uncheck()
    await page.getByRole('button', { name: 'Close settings' }).click()
    assert.equal(await page.locator('.site-shell.light-mode').count(), 0)
  } finally { await context.close() }
})

test('library light mode keeps mobile featured text readable and persists', async () => {
  const { context, page } = await fixture()
  try {
    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    await page.getByRole('switch', { name: /Light mode/ }).check()
    await page.getByRole('button', { name: 'Close settings' }).click()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.reload()
    await page.locator('.site-shell.light-mode').waitFor()
    assert.equal(await page.locator('.featured-carousel h1').evaluate(element => getComputedStyle(element).color), 'rgb(45, 23, 19)')
    assert.equal(await page.locator('.site-shell').evaluate(element => getComputedStyle(element).backgroundColor), 'rgb(250, 243, 239)')
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.getByRole('button', { name: 'Minecraft', exact: true }).click()
    const guide = page.getByRole('dialog', { name: 'Minecraft guide' })
    await guide.waitFor()
    assert.equal(await guide.evaluate(element => getComputedStyle(element).backgroundColor), 'rgb(250, 243, 239)')
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => Array.from(document.images).some(image => image.currentSrc.includes('game-covers') && image.complete && image.naturalWidth > 0))
  } finally { await context.close() }
})

test('all ten themes apply consistently to accessibility controls and hover states', async () => {
  const { context, page } = await fixture()
  const toRgb = value => {
    let hex = value.trim().slice(1)
    if (hex.length === 3) hex = hex.split('').map(char => char + char).join('')
    return `rgb(${hex.match(/../g).map(pair => parseInt(pair, 16)).join(', ')})`
  }
  const luminance = color => color.match(/\d+/g).map(Number).map(value => { const s = value / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4 }).reduce((total, value, i) => total + value * [.2126, .7152, .0722][i], 0)
  try {
    await page.getByRole('button', { name: 'Settings', exact: true }).click()
    for (const light of [false, true]) for (const mode of ['default', 'protanopia', 'deuteranopia', 'tritanopia', 'high-contrast']) {
      await page.getByRole('switch', { name: /Light mode/ }).setChecked(light)
      await page.getByLabel('Color palette', { exact: true }).selectOption(mode)
      await page.waitForTimeout(200)
      const colors = await page.locator('.access-panel').evaluate(panel => {
        const tokens = getComputedStyle(document.querySelector('.site-shell'))
        const get = name => tokens.getPropertyValue('--theme-' + name).trim()
        const style = getComputedStyle(panel.querySelector('select'))
        return { surface:get('surface'), raised:get('raised'), ink:get('ink'), panel:getComputedStyle(panel).backgroundColor, input:style.backgroundColor, text:style.color, hover:get('hover'), hoverInk:get('on-hover') }
      })
      assert.equal(colors.panel, toRgb(colors.surface), `${light}/${mode} panel`)
      assert.equal(colors.input, toRgb(colors.raised), `${light}/${mode} input`)
      assert.equal(colors.text, toRgb(colors.ink), `${light}/${mode} text`)
      const values = [luminance(colors.input), luminance(colors.text)].sort((a,b) => a-b)
      assert.ok((values[1] + .05) / (values[0] + .05) >= 4.5, `${light}/${mode} input contrast`)
      const button = page.getByRole('button', { name: 'Increase text size' })
      await button.hover()
      await page.waitForTimeout(200)
      const hovered = await button.evaluate(element => ({ background:getComputedStyle(element).backgroundColor, color:getComputedStyle(element).color }))
      assert.equal(hovered.background, toRgb(colors.hover), `${light}/${mode} hover background`)
      assert.equal(hovered.color, toRgb(colors.hoverInk), `${light}/${mode} hover text`)
      await page.mouse.move(10,10)
    }
    await page.reload()
    await page.locator('.site-shell.light-mode.mode-high-contrast').waitFor()
    assert.equal(await page.evaluate(() => document.documentElement.dataset.veraMode), 'high-contrast')
  } finally { await context.close() }
})

// Follow the rendered text to its effective background instead of assuming a particular stylesheet.
async function assertReadableAdmin(locator, label) {
  const failures = await locator.evaluate(root => {
    const rgba = value => value.match(/[\d.]+/g)?.map(Number) || [0, 0, 0, 0]
    const luminance = color => color.slice(0, 3).map(value => { const s = value / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4 }).reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0)
    const failures = []
    for (const element of [root, ...root.querySelectorAll('*')]) {
      if (!Array.from(element.childNodes).some(node => node.nodeType === 3 && node.textContent.trim()) || !element.getClientRects().length || element.closest('.golden-brand,svg,[disabled]')) continue
      const style = getComputedStyle(element)
      let ancestor = element, background
      while (ancestor) {
        const color = rgba(getComputedStyle(ancestor).backgroundColor)
        if (color[3] === undefined || color[3] >= .98) { background = color; break }
        ancestor = ancestor.parentElement
      }
      if (!background) continue
      const values = [luminance(rgba(style.color)), luminance(background)].sort((a, b) => a - b)
      const ratio = (values[1] + .05) / (values[0] + .05)
      const large = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && Number(style.fontWeight) >= 700)
      if (ratio < (large ? 3 : 4.5)) failures.push(`${element.textContent.trim().slice(0, 45)}: ${ratio.toFixed(2)}:1`)
    }
    return failures
  })
  assert.deepEqual(failures, [], label)
}

test('all admin sections, dialogs and hover states follow all ten palettes', async () => {
  const { context, page } = await fixture()
  try {
    await page.evaluate(() => {
      const user = JSON.parse(localStorage.getItem('vg_users'))[0], now = Date.now()
      localStorage.setItem('vg_session', JSON.stringify({ userId: user.id, token: 'fixture', createdAt: now, lastActiveAt: now, expiresAt: now + 86400000 }))
      localStorage.setItem('vera-accessibility', JSON.stringify({ reduceMotion: true }))
      localStorage.setItem('vg_servers', JSON.stringify([{ id: 'theme-server', name: 'Theme demo server', game: 'Minecraft', ownerId: user.id, plan: 'Standard', region: 'Manila', status: 'Running', players: 2, maxPlayers: 25, cpu: 25, ram: 40, uptime: '1h', receiptNo: 'THEME-001', createdAt: new Date(now).toISOString() }]))
      localStorage.setItem('vg_transactions', JSON.stringify([{ id: 'theme-payment', receiptNo: 'THEME-001', userId: user.id, item: 'Plus demo plan', kind: 'Subscription', billingPeriod: 'Monthly', quantity: 1, unitPrice: 99, discountRate: 0, vat: 0, total: 99, method: 'GCash', status: 'Paid', createdAt: new Date(now).toISOString(), nextRenewalAt: new Date(now + 86400000).toISOString() }]))
    })
    await page.goto(origin + '/admin-portal')
    const nav = page.getByRole('navigation', { name: 'Admin sections' })
    await nav.waitFor()
    for (const light of [false, true]) for (const mode of ['default', 'protanopia', 'deuteranopia', 'tritanopia', 'high-contrast']) {
      await nav.getByRole('button', { name: 'Settings', exact: true }).click()
      await page.getByRole('button', { name: 'Appearance and accessibility' }).click()
      await page.getByRole('switch', { name: /Light mode/ }).setChecked(light)
      await page.getByLabel('Color palette', { exact: true }).selectOption(mode)
      await page.getByRole('button', { name: 'Close settings' }).click()
      for (const section of ['Dashboard', 'Users', 'Games', 'Moderation', 'Servers', 'Subscriptions & Revenue', 'Reports', 'Settings']) {
        await nav.getByRole('button', { name: section, exact: true }).click()
        await page.mouse.move(1430, 0)
        await assertReadableAdmin(page.locator('.admin-shell'), `${light}/${mode}/${section}`)
        const button = page.locator('.admin-main button:enabled:visible').first()
        if (await button.count()) {
          await button.hover()
          await assertReadableAdmin(button, `${light}/${mode}/${section} hover`)
          await page.keyboard.press('Tab')
          await button.focus()
          assert.notEqual(await button.evaluate(element => getComputedStyle(element).outlineStyle), 'none')
        }
        // Open each kind of dialog without changing demo records.
        let cancel
        if (section === 'Users') { await page.getByRole('button', { name: 'Edit account', exact: true }).click(); cancel = 'Cancel' }
        if (section === 'Games') { await page.locator('.games-catalog-card').first().click(); cancel = 'Cancel' }
        if (section === 'Servers') { await page.locator('.server-record .server-remove').click(); cancel = 'Keep record' }
        if (section === 'Subscriptions & Revenue') { await page.getByRole('button', { name: 'Refund THEME-001', exact: true }).click(); cancel = 'Cancel' }
        if (section === 'Settings') { await page.getByRole('button', { name: 'Reset demo data', exact: true }).click(); cancel = 'Keep current data' }
        if (cancel) {
          const dialog = page.getByRole('dialog')
          await dialog.waitFor()
          await assertReadableAdmin(dialog, `${light}/${mode}/${section} dialog`)
          const action = dialog.getByRole('button', { name: cancel, exact: true })
          await action.hover()
          await assertReadableAdmin(action, `${light}/${mode}/${section} dialog hover`)
          await action.click()
        }
      }
      const sidebar = page.locator('.admin-sidebar')
      assert.equal(await sidebar.evaluate(element => getComputedStyle(element).scrollbarWidth), 'none')
      await nav.getByRole('button', { name: 'Dashboard', exact: true }).click()
      assert.ok(await page.locator('.pulse-tip-line').evaluate(element => getComputedStyle(element).strokeDasharray !== 'none'))
    }
    await page.reload()
    await page.locator('.site-shell.light-mode.mode-high-contrast').waitFor()
    await nav.waitFor()
    await page.setViewportSize({ width: 1440, height: 480 })
    const sidebar = page.locator('.admin-sidebar')
    await sidebar.hover()
    await page.mouse.wheel(0, 800)
    await page.waitForFunction(() => document.querySelector('.admin-sidebar').scrollTop > 0)
    await nav.getByRole('button', { name: 'Settings', exact: true }).focus()
    await page.keyboard.press('Enter')
    await page.locator('.settings-workspace').waitFor()
    await page.setViewportSize({ width: 390, height: 844 })
    for (const section of ['Dashboard', 'Users', 'Games', 'Moderation', 'Servers', 'Subscriptions & Revenue', 'Reports', 'Settings']) {
      await page.getByRole('button', { name: 'Open navigation menu', exact: true }).click()
      assert.ok(await page.locator('.admin-mobile-menu button[aria-current]').evaluate(element => getComputedStyle(element.querySelector('svg')).color === getComputedStyle(element).color), 'mobile selected icon shares the readable label color')
      await page.getByRole('navigation', { name: 'More admin sections' }).getByRole('button', { name: section, exact: true }).click()
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `mobile ${section} overflow`)
    }
    await page.getByRole('button', { name: 'Appearance and accessibility' }).click()
    await page.getByRole('dialog', { name: 'Settings' }).waitFor()
    await page.getByRole('button', { name: 'Close settings' }).click()
    await page.goto(origin + '/')
    await page.locator('.site-shell.light-mode.mode-high-contrast').waitFor()
  } finally { await context.close() }
})
