const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('/Users/chiemerieonyeanusi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');

const source = '/Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok/outputs/kineo-canvas-preview.html';
const destination = '/Users/chiemerieonyeanusi/Pictures/Kineo-frontend/after/v1';
const sampleOnly = process.argv.includes('--sample');

function fileName(index, title, theme) {
  const safe = title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
  return `${String(index).padStart(2, '0')} ${safe} ${theme}.png`;
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1050, height: 1000 }, deviceScaleFactor: 2 });
    await page.goto(pathToFileURL(source).href, { waitUntil: 'load' });
    const frame = page.frameLocator('#codex-visualization');
    await frame.locator('#ks-group').waitFor();
    await frame.locator('.phone').waitFor();
    const board = frame.locator('#ks-board');
    if (await board.getAttribute('aria-pressed') === 'true') await board.click();
    const groups = await frame.locator('#ks-group option').evaluateAll(options => options.map(option => option.value));
    const screens = [];
    for (const group of groups) {
      await frame.locator('#ks-group').selectOption(group);
      const options = await frame.locator('#ks-screen option').evaluateAll(options => options.map(option => ({ id: option.value, name: option.textContent })));
      for (const option of options) screens.push({ group, ...option });
    }
    if (screens.length !== 82) throw new Error(`Expected 82 screens, found ${screens.length}`);
    for (const theme of ['light', 'dark']) {
      await frame.locator('#ks-theme').selectOption(theme);
      const selectedScreens = sampleOnly ? screens.slice(0, 1) : screens;
      for (const [n, screen] of selectedScreens.entries()) {
        await frame.locator('#ks-group').selectOption(screen.group);
        await frame.locator('#ks-screen').selectOption(screen.id);
        const count = await frame.locator('.phone').count();
        if (count !== 1) throw new Error(`Expected one phone for ${screen.id}, found ${count}`);
        const title = await frame.locator('#ks-label').textContent();
        if (title !== screen.name) throw new Error(`Title mismatch for ${screen.id}`);
        const output = sampleOnly
          ? `/private/tmp/kineo-v1-sample-${theme}.png`
          : path.join(destination, theme, fileName(n + 1, screen.name, theme));
        if (!sampleOnly && fs.existsSync(output)) throw new Error(`Would overwrite ${output}`);
        await frame.locator('.phone').screenshot({ path: output, animations: 'disabled' });
        if (sampleOnly) console.log(output);
      }
      if (!sampleOnly) console.log(`${theme}: ${selectedScreens.length} screens`);
    }
    if (!sampleOnly) console.log(`Exported ${screens.length * 2} PNGs`);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
