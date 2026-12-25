// Draws the app icon and two pictures per achievement (color and gray) from the game's own art,
// and writes the lists Steamworks imports. Needs Playwright. Run it again after changing achievements.js.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const LIST = require('./achievements'), root = path.join(__dirname, '..'), out = path.join(__dirname, 'steam', 'achievements');

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const font = fs.readFileSync(path.join(__dirname, 'node_modules/@fontsource/grandstander/files/grandstander-latin-800-normal.woff2')).toString('base64');
  const b = await chromium.launch(), p = await b.newPage();
  await p.setContent(`<style>@font-face{font-family:G;font-weight:800;src:url(data:font/woff2;base64,${font})}</style><canvas></canvas>`);
  await p.addScriptTag({ path: path.join(root, 'sim.js') });
  await p.addScriptTag({ path: path.join(root, 'art.js') });
  const draw = (art, size, gray) => p.evaluate(async ([[key, v, scene, tag], size, gray]) => {
    await document.fonts.load('800 60px G');
    const S = Art.SCENES[scene], c = document.createElement('canvas'), g = c.getContext('2d'), F = 512;
    c.width = c.height = size; g.scale(size / F, size / F); g.imageSmoothingQuality = 'high';
    if (gray) g.filter = 'grayscale(1) brightness(.72)';
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, F, F);
    g.save(); g.beginPath(); g.roundRect(18, 18, 476, 476, 34); g.clip();
    g.fillStyle = S.sky; g.fillRect(0, 0, F, F);
    for (let i = 0; i < 3; i++) g.drawImage(await Art.backdrop(scene, i), 420, 0, 768, 460, 18, 90, 476 * 1.6, 285 * 1.6);
    g.fillStyle = S.page; g.beginPath(); g.ellipse(256, 500, 330, 92, 0, 0, 7); g.fill();
    g.restore();
    g.shadowColor = 'rgba(28,16,36,.5)'; g.shadowBlur = 14 * size / F; g.shadowOffsetY = 8 * size / F;
    for (const l of await Art.cutout(key, v, 512)) g.drawImage(l, 36, 40, 440, 440);
    if (tag) {
      g.font = '800 92px G'; const w = Math.max(120, g.measureText(tag).width + 52);
      g.fillStyle = '#d8432b'; g.beginPath(); g.roundRect(498 - w, 388, w, 108, 30); g.fill();
      g.shadowColor = 'transparent'; g.lineWidth = 9; g.strokeStyle = '#fffaf0'; g.stroke();
      g.fillStyle = '#fffaf0'; g.textAlign = 'center'; g.fillText(tag, 498 - w / 2, 478);
    }
    return c.toDataURL('image/png').split(',')[1];
  }, [art, size, gray]);
  const put = (f, s) => fs.writeFileSync(f, Buffer.from(s, 'base64'));
  for (const a of LIST) {
    put(path.join(out, `${a.id}_ACHIEVED.png`), await draw(a.art, 256, false));
    put(path.join(out, `${a.id}_UNACHIEVED.png`), await draw(a.art, 256, true));
  }
  // An .ico file is a small directory followed by PNG files.
  const sizes = [16, 24, 32, 48, 64, 128, 256], pngs = [];
  for (const s of sizes) pngs.push(Buffer.from(await draw(['bookwyrm', 0, 'meadow'], s, false), 'base64'));
  const head = Buffer.alloc(6 + 16 * sizes.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let at = head.length;
  sizes.forEach((s, i) => { const o = 6 + 16 * i; head[o] = head[o + 1] = s % 256; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(pngs[i].length, o + 8); head.writeUInt32LE(at, o + 12); at += pngs[i].length; });
  fs.writeFileSync(path.join(__dirname, 'icon.ico'), Buffer.concat([head, ...pngs]));
  await b.close();

  const q = s => `"${String(s).replace(/"/g, '""')}"`, csv = rows => rows.map(r => r.map(q).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(out, 'achievements-definitions.csv'), csv([['api_name', 'setid', 'permission', 'spoiler', 'archived', 'progress_stat_name', 'progress_stat_min', 'progress_stat_max'], ...LIST.map(a => [a.id, '', '', 'false', 'false', '', '', ''])]));
  fs.writeFileSync(path.join(out, 'achievements-localization.csv'), csv([['api_name', 'field', 'english'], ...LIST.flatMap(a => [[a.id, 'name', a.n], [a.id, 'description', a.d]])]));
  console.log(`${LIST.length} achievements drawn`);
})().catch(e => { console.error(e); process.exit(1); });
