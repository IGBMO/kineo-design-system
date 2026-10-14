const fs = require('node:fs');

const fragmentPath = '/Users/chiemerieonyeanusi/.codex/visualizations/2026/09/22/01a0cb01-aedc-7311-b092-0d37bc2bb628/kineo-design-canvas.html';
const outputPath = '/Users/chiemerieonyeanusi/Documents/Codex/2026-09-22/ok/outputs/kineo-export.html';
const fragment = fs.readFileSync(fragmentPath, 'utf8');

const exporter = String.raw`
<div id="export-controls" style="position:fixed;right:16px;top:16px;z-index:10000;background:#fff;color:#172923;padding:12px;border:1px solid #ccc;border-radius:10px;font:14px -apple-system,sans-serif">
  <button id="sample-export" type="button">Export sample</button>
  <button id="all-export" type="button">Export all</button>
  <span id="export-progress" role="status"></span>
</div>
<script>
(() => {
  const groupSelect = document.getElementById('ks-group');
  const screenSelect = document.getElementById('ks-screen');
  const themeSelect = document.getElementById('ks-theme');
  const status = document.getElementById('export-progress');
  const choose = (select, value) => { select.value = value; select.dispatchEvent(new Event('change', {bubbles:true})); };
  const safeName = (n, title, theme) => String(n).padStart(2, '0') + ' ' + title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ') + ' ' + theme + '.png';
  const getScreens = () => {
    const screens = [];
    for (const group of [...groupSelect.options].map(o => o.value)) {
      choose(groupSelect, group);
      for (const option of [...screenSelect.options]) screens.push({group, id: option.value, title: option.textContent});
    }
    return screens;
  };
  const capture = async (screen, theme) => {
    choose(themeSelect, theme);
    choose(groupSelect, screen.group);
    choose(screenSelect, screen.id);
    await document.fonts.ready;
    const phone = document.querySelector('#ks-stage .phone');
    if (!phone || document.querySelectorAll('#ks-stage .phone').length !== 1) throw Error('Expected one phone');
    return await html2canvas(phone, {scale: 2, backgroundColor: null, logging: false, useCORS: true});
  };
  const download = (blob, name) => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  };
  const run = async sampleOnly => {
    const screens = getScreens();
    if (screens.length !== 82) throw Error('Expected 82 screens; found ' + screens.length);
    const flowButton = document.getElementById('ks-board');
    if (flowButton.getAttribute('aria-pressed') === 'true') flowButton.click();
    if (sampleOnly) {
      const canvas = await capture(screens[0], 'light');
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      download(blob, 'kineo-v1-sample.png');
      status.textContent = 'Sample ready';
      return;
    }
    const zip = new JSZip();
    let n = 0;
    for (const theme of ['light', 'dark']) {
      for (const [i, screen] of screens.entries()) {
        status.textContent = ++n + ' / 164';
        const canvas = await capture(screen, theme);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        if (!blob) throw Error('PNG encode failed at ' + screen.id);
        zip.file(theme + '/' + safeName(i + 1, screen.title, theme), blob);
      }
    }
    status.textContent = 'Packaging…';
    const blob = await zip.generateAsync({type:'blob',compression:'STORE'});
    download(blob, 'kineo-v1-screens.zip');
    status.textContent = '164 screens ready';
  };
  for (const [id, sampleOnly] of [['sample-export', true], ['all-export', false]]) {
    document.getElementById(id).addEventListener('click', async () => {
      try { await run(sampleOnly); } catch (error) { status.textContent = String(error); console.error(error); }
    });
  }
})();
</script>`;

const html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kineo V1 export</title><script src="./lucide.js"></script><script src="./html2canvas.min.js"></script><script src="./jszip.min.js"></script><style>body{margin:0;background:#fff}</style></head><body>' + fragment + exporter + '</body></html>';
fs.writeFileSync(outputPath, html);
console.log(outputPath);
