const { chromium } = require('playwright'), A = require('assert');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [W, H] of [[384, 650], [360, 640], [320, 568], [844, 390], [1280, 720]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; });
    await p.goto('http://localhost:8123/'); await p.waitForFunction(() => window.__qa); await p.evaluate(() => { __qa.save().seen = true; }); await p.click('[data-begin]'); await p.click('.menu [data-go=set]');
    const over = async n => { await p.waitForTimeout(350); await p.screenshot({ path: `/tmp/set_${W}_${n}.png` }); return p.evaluate(() => { const m = document.querySelector('#modal'), d = m.querySelector('.dlg'); return [m.scrollHeight - m.clientHeight, d.scrollWidth - d.clientWidth]; }); }, open = () => p.$$eval('.fold[open]', a => a.map(d => d.id).join());
    A.equal(await open(), ''); const o = [await over('shut')];
    await p.click('#f-audio summary'); A.equal(await open(), 'f-audio'); A(await p.isVisible('#s-music')); o.push(await over('audio'));
    await p.click('#f-news summary'); A(await p.isVisible('.news')); await p.waitForTimeout(50); A.equal(await open(), 'f-news'); o.push(await over('news')); A(await p.$eval('.news', e => e.scrollHeight > e.clientHeight));
    await p.click('#f-news summary'); A.equal(await open(), ''); A(await p.isVisible('#s-speed'));
    console.log(W, H, o.join(' | ')); if (o.flat().some(x => x > 1)) process.exitCode = 1; await p.close();
  }
  await b.close();
})().catch(e => { console.log('FAIL', e.stack.slice(0, 500)); process.exit(1); });
