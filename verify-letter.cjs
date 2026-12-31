// Checks the self-writing New Year letter. Run from the repository root.
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const engine = process.env.BROWSER === 'webkit' ? 'webkit' : 'chromium';

async function verify() {
  const browser = await require('playwright')[engine].launch();
  try {
    const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const chapter = async index => {
      await page.locator('#chapters').tap();
      await page.locator('[data-page="'+index+'"]').tap();
    };
    const text = () => page.locator('.paper').evaluate(paper =>
      [...paper.querySelectorAll('h1,.body-copy,.signature')].map(el => el.textContent.replace(/\s+/g,'')).join('|'));
    const inked = () => page.locator('.ink-line').evaluateAll(rows =>
      rows.reduce((sum,row) => sum+Number(row.style.getPropertyValue('--ink')),0));

    await page.goto(pathToFileURL(process.argv[2] || 'index.html').href+'#gifts');
    await page.waitForSelector('.gift-room');
    await chapter(1);
    const full = await text();
    await page.waitForSelector('.paper.writing');
    assert.equal(await text(), full, 'No words are lost while writing');
    const height = await page.locator('.paper').evaluate(el => el.offsetHeight);
    await page.waitForTimeout(700);
    await page.locator('.ink-pause').tap();
    const held = await inked();
    assert.ok(held > 0);
    await page.waitForTimeout(400);
    assert.equal(await inked(), held, 'Jeda holds the pen');
    await page.locator('.ink-pause').tap();
    await page.waitForTimeout(400);
    assert.ok(await inked() > held, 'Lanjut moves it again');

    // Leaving halfway cleans up. The letter starts over on return.
    await chapter(2);
    assert.equal(await page.locator('.ink-bar,.ink-hand').count(), 0);
    await chapter(1);
    await page.waitForSelector('.paper.writing');
    await page.locator('.ink-skip').tap();
    assert.equal(await page.locator('.ink-line,.ink-bar').count(), 0);
    assert.equal(await text(), full);
    assert.equal(await page.locator('.paper').evaluate(el => el.offsetHeight), height, 'The sheet keeps its size');

    // A finished letter stays written.
    await chapter(2);
    await chapter(1);
    assert.equal(await page.locator('.to-write').count(), 0);

    await page.emulateMedia({reducedMotion:'reduce'});
    await page.reload();
    await page.waitForSelector('.gift-room');
    await chapter(1);
    assert.equal(await page.locator('.to-write').count(), 0, 'Reduced motion shows the whole letter');
    assert.deepEqual(errors, []);
    console.log(engine, 'passed the letter, pause, skip, return and reduced motion');
  } finally {
    await browser.close();
  }
}
verify().catch(error => { console.error(error); process.exitCode=1; });
