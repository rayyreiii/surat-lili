// Use a path to index.html or a published website URL as the optional argument.
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const browserName = process.env.BROWSER === 'webkit' ? 'webkit' : 'chromium';

async function verify() {
  const browser = await require('playwright')[browserName].launch();
  try {
    const page = await browser.newPage({
      viewport:{width:390,height:844},isMobile:true,hasTouch:true
    });
    const source = process.argv[2] || 'index.html';
    const url = /^https?:/.test(source) ? new URL(source) : pathToFileURL(source);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(15000);
    const state = name => page.waitForSelector('[data-act="'+name+'"]');
    const tap = selector => page.locator(selector).first().tap();
    const centers = async () => page.locator('.roof-targets button').evaluateAll(buttons =>
      buttons.map(button => {
        const r = button.getBoundingClientRect();
        return [r.x+r.width/2,r.y+r.height/2];
      })
    );
    const chapter = async index => {
      await tap('#chapters');
      await tap('[data-page="'+index+'"]');
    };
    url.hash = 'cats';
    await page.goto(url.href);
    await state('jump');
    await page.waitForFunction(() => document.querySelector('.roof-targets button')?.style.left);
    const name = await page.evaluate(() => window.letter.recipient);
    const [cat] = await centers();
    await page.mouse.move(...cat);
    await page.mouse.down();
    await page.mouse.move(cat[0]+175,cat[1]-25,{steps:10});
    await page.mouse.up();
    await state('windows');
    const windows = await centers();
    assert.equal(windows.length,4);
    for (const position of windows) await page.mouse.click(...position);
    await state('lift');
    await page.mouse.move(180,350);
    await page.mouse.down();
    await state('wish');
    await page.mouse.up();
    await state('trace');
    const stars = await centers();
    assert.equal(stars.length,8);
    await page.mouse.move(...stars[0]);
    await page.mouse.down();
    for (const star of stars.slice(1)) await page.mouse.move(...star,{steps:5});
    await page.mouse.up();
    await state('wishDone');
    assert.equal(await page.locator('.roof-name').innerText(),name);
    await state('ask');
    await tap('[data-action="yes"]');
    await page.waitForSelector('.ending-actions');
    await chapter(1);
    assert.ok((await page.locator('h1').innerText()).includes(name));

    await page.emulateMedia({reducedMotion:'reduce'});
    await chapter(9);
    await tap('.roof-skip');
    await state('ask');
    await tap('.roof-skip');
    await state('jump');
    for (const [phase,n] of [['jump',1],['windows',4],['lift',1],['trace',8]]) {
      await state(phase);
      for(let i=0;i<n;i++) await page.locator('.roof-targets button').nth(i).press('Enter');
    }
    await state('ask');
    await tap('[data-action="time"]');
    await page.waitForSelector('.ending-actions');
    assert.deepEqual(errors,[]);
    console.log(browserName,'passed the rooftop gestures, name, replay, keyboard and both replies');
  } finally {
    await browser.close();
  }
}
verify().catch(error=>{console.error(error);process.exitCode=1});
