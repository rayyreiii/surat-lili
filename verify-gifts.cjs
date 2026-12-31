// Run from the repository root with Playwright and Chromium or WebKit installed.
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const engine = process.env.BROWSER === 'webkit' ? 'webkit' : 'chromium';
const playwright = require('playwright');

async function check() {
  const browser = await playwright[engine].launch(engine === 'chromium'
    ? {args:['--enable-unsafe-swiftshader']} : {});
  try {
    const page = await browser.newPage({
      viewport:{width:390,height:844}, isMobile:true, hasTouch:true, reducedMotion:'reduce'
    });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const tap = selector => page.locator(selector).first().tap();
    const entry = pathToFileURL(process.argv[2] || 'index.html').href;
    await page.goto(entry);
    await page.waitForSelector('.cover');
    await page.evaluate(() => document.fonts.ready);
    await tap('#chapters');
    await tap('[data-page="7"]');
    await page.waitForSelector('.gift-room');
    const state = await page.evaluate(() => ({
      ids: window.giftRoom.ids,
      items: window.letter.gifts.items.map(item => item.id),
      done: window.letter.gifts.done.replaceAll('{name}', () => window.letter.recipient)
        .replaceAll('{from}', () => window.letter.sender)
    }));
    assert.equal(new Set(state.ids).size, 18);
    assert.deepEqual(state.ids.sort(), state.items.sort());
    const seen = new Set();
    async function inspect(id) {
      console.log(engine, id);
      await tap('[data-gift="'+id+'"]');
      const viewer = page.locator('dialog.gift-view[open]');
      await viewer.waitFor();
      assert.equal(await viewer.locator('.thing.'+id).count(), 1);
      await viewer.locator('img').evaluateAll(images => Promise.all(images.map(img => img.decode())));
      const step = viewer.locator('.primary');
      let count = 0;
      while (await step.innerText() !== 'Kembali ke meja') {
        assert.ok(++count <= 3, 'Unboxing stalled at '+id);
        await step.tap();
      }
      if (count) {
        await tap('.gv-undo');
        await step.tap();
      }
      if (id === 'nails') {
        assert.equal(await viewer.locator('.nail').count(), 10);
        for (const nail of await viewer.locator('.nail').all()) {
          await nail.tap();
          assert.equal(await nail.getAttribute('aria-pressed'), 'true');
          await nail.tap();
        }
      } else if (id.startsWith('lens-')) {
        for (const cap of await viewer.locator('.well button').all()) {
          await cap.tap();
          assert.equal(await cap.getAttribute('aria-pressed'), 'true');
        }
      } else if (id === 'palette') {
        for (const pan of await viewer.locator('.pan').all()) await pan.tap();
        assert.equal(await viewer.locator('.swatches .worn').count(), await viewer.locator('.pan').count());
      } else if (id.startsWith('puff-')) {
        await viewer.locator('button.puff').tap();
        await page.waitForSelector('.puff.squish');
      } else if (id.startsWith('pin-')) {
        for (const spot of await viewer.locator('.spot').all()) {
          await spot.tap();
          await tap('.gv-zoom');
        }
      }
      await page.mouse.move(145,380);
      await page.mouse.down();
      await page.mouse.move(223,393,{steps:8});
      await page.mouse.up();
      if (id === 'liner') {
        assert.ok(await viewer.locator('.sheet canvas').evaluate(canvas =>
          canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(value => value)));
        await tap('.wipe');
      }
      await tap('.gv-zoom');
      await page.waitForSelector('dialog.near');
      await tap('.gv-zoom');
      await step.tap();
      await viewer.waitFor({state:'detached'});
      seen.add(id);
      assert.equal(await page.locator('[data-gift].seen').count(), seen.size);
      assert.deepEqual(errors, []);
    }
    await tap('[data-bag=ivory]');
    await tap('[data-action=gift-step]');
    await inspect('liora');
    await inspect('wony');
    await tap('.page [data-action=back]');
    await tap('[data-bag=pink]');
    for (let i=0; i<5; i++) await tap('[data-action=gift-step]');
    await page.waitForSelector('.tray-open');
    const ids = await page.locator('.cell[data-gift]').evaluateAll(els => els.map(el => el.dataset.gift));
    assert.equal(ids.length, 16);
    for (const id of ids) await inspect(id);
    assert.equal(seen.size, 18);
    assert.equal(await page.locator('.gift-hint').textContent(), state.done);
    await tap('[data-action=gift-step]');
    await page.waitForSelector('.page.promise');
    await page.goto(entry+'#gifts');
    await page.reload();
    await page.waitForSelector('.gift-room');
    // Opened gifts are remembered on this device until they are wrapped again.
    assert.equal(await page.locator('[data-gift].seen').count(), 18);
    assert.equal(await page.locator('[data-light].lit').count(), 18);
    await tap('.parcel-meter');
    assert.equal(await page.locator('.gift-list [data-find].seen').count(), 18);
    await tap('.gift-list [data-find="palette"]');
    await page.waitForSelector('dialog.gift-view[open] .thing.palette', {state:'attached'});
    await tap('dialog.gift-view .back');
    await page.waitForSelector('.tray-open');
    await tap('.parcel-meter');
    await tap('.wrap-again');
    assert.equal(await page.locator('[data-gift].seen').count(), 18);
    await tap('.wrap-again');
    // The room is cleared once the list has finished closing.
    await page.waitForFunction(() => !document.querySelector('.gift-list, [data-gift].seen'));
    assert.equal(await page.locator('[data-gift].seen').count(), 0);
    assert.equal(await page.locator('[data-light].lit').count(), 0);
    assert.deepEqual(await page.locator('.bag-tag').allTextContents(), ['2 hadiah','16 hadiah']);
    await page.reload();
    await page.waitForSelector('.gift-room');
    assert.equal(await page.locator('[data-gift].seen').count(), 0);
    assert.deepEqual(errors, []);
    console.log(engine, 'passed all 18 gifts, ending, promise and direct link');
  } finally {
    await browser.close();
  }
}
check().catch(error => { console.error(error); process.exitCode=1; });
