// Run with Chrome and Playwright. See the README for local server setup.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

const base = process.argv.includes('--live')
  ? 'https://phonghoccode2711.github.io/song-music-player/'
  : 'http://127.0.0.1:8001/';
const localFile = name => path.resolve(__dirname, '..', 'assets', name + '.mp3');

async function waitForPlayback(page, title) {
  await page.waitForFunction(expected => {
    const audio = document.querySelector('#audio');
    return document.querySelector('#title').textContent === expected &&
      !audio.paused && !audio.error && audio.currentTime > 0.1;
  }, title);
}

async function importTracks(page, ...names) {
  await page.setInputFiles('#files', names.map(localFile));
  await page.waitForSelector('[data-filter="local"][aria-pressed="true"]');
  await page.waitForSelector('#add:enabled');
}

async function checkRestoredQueue(page, exerciseRemoval) {
  if (exerciseRemoval) {
    await importTracks(page, 'boat', 'mist');
    await importTracks(page, 'boat');
    assert.deepEqual(await page.locator('#tracks strong').allTextContents(), ['boat', 'mist']);
    await page.locator('.track').filter({ hasText: 'mist' }).locator('button.remove').click();
    await page.click('dialog button[value="remove"]');
    await page.waitForFunction(() => document.querySelectorAll('#tracks li').length === 1);
  } else {
    await importTracks(page, 'boat');
  }
  assert.deepEqual(await page.locator('#tracks strong').allTextContents(), ['boat']);

  await page.reload();
  await page.waitForSelector('#add:enabled');
  const restored = await page.locator('#tracks strong').allTextContents();
  assert.equal(restored.length, 7);
  assert.equal(restored.at(-1), 'boat');
  assert.equal(await page.textContent('#title'), 'Chiều bên biển');
  await page.click('#previous');
  await waitForPlayback(page, 'boat');
  await page.click('#next');
  await waitForPlayback(page, 'Chiều bên biển');
}

async function checkSelection(page, favorites) {
  const selection = favorites ? ['Mưa Sài Gòn'] : ['Rừng trong mây', 'Dưới ánh trăng'];
  if (favorites) {
    await page.click('.track[data-id="rain"] button.heart');
    await page.click('[data-filter="favorites"]');
  } else {
    await page.fill('#search', 'Ambient');
  }
  assert.deepEqual(await page.locator('#tracks strong').allTextContents(), selection);
  await page.locator('.select').first().click();
  await waitForPlayback(page, selection[0]);
  await importTracks(page, 'mist');
  assert.deepEqual(await page.locator('#tracks strong').allTextContents(), ['mist']);
  await waitForPlayback(page, selection[0]);
  for (const title of [selection.at(-1), selection[0]]) {
    await page.click('#next');
    await waitForPlayback(page, title);
  }
}

const scenarios = [
  ['A1 reload', page => checkRestoredQueue(page, false)],
  ['A2 duplicate import and removal', page => checkRestoredQueue(page, true)],
  ['B1 search', page => checkSelection(page, false)],
  ['B2 favorites', page => checkSelection(page, true)]
];

async function run() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const [name, check] of scenarios) {
      for (const width of [1300, 390]) {
        const context = await browser.newContext({ viewport: { width, height: 870 } });
        try {
          const page = await context.newPage();
          const errors = [];
          page.on('pageerror', error => errors.push(error.message));
          page.setDefaultTimeout(12000);
          await page.goto(base);
          await page.waitForSelector('#add:enabled');
          assert.equal(await page.locator('#tracks li').count(), 6);
          await check(page);
          assert.deepEqual(errors, []);
          console.log('PASS', name, width + 'px');
        } catch (error) {
          throw new Error(name + ' failed at ' + width + 'px', { cause: error });
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
