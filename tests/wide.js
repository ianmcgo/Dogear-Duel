const { chromium } = require('playwright'), A = require('assert');
(async () => {
  for (const [W, H, tag] of [[384, 650, 'p'], [1280, 720, 'd']]) {
    const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: W, height: H } });
    p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; });
    const on = () => p.evaluate(() => !!document.fullscreenElement), full = () => p.evaluate(() => !!__qa.save().set.full), boot = async () => { await p.waitForFunction(() => window.__qa); await p.evaluate(() => { __qa.save().seen = true; }); };
    await p.goto('http://localhost:8123/'); await boot(); await p.click('[data-begin]'); A(!await on());
    await p.click('.menu [data-go=set]'); A(!await p.isChecked('#s-full')); await p.click('#s-full'); await p.waitForFunction(() => document.fullscreenElement); A(await full()); A(await p.isChecked('#s-full'));
    await p.waitForTimeout(300); await p.screenshot({ path: `/tmp/wide_${tag}.png` });
    await p.click('[data-close]'); A(await on());
    await p.reload(); await boot(); A(!await on()); A(await full()); await p.click('[data-begin]'); await p.waitForFunction(() => document.fullscreenElement);
    await p.evaluate(() => document.exitFullscreen()); await p.waitForTimeout(700); A(!await full()); await p.click('.menu [data-go=set]'); await p.waitForTimeout(200); A(!await on()); A(!await p.isChecked('#s-full'));
    await p.click('#s-full'); await p.waitForFunction(() => document.fullscreenElement); await p.click('#s-full'); await p.waitForFunction(() => !document.fullscreenElement); A(!await full());
    await p.evaluate(() => { document.documentElement.requestFullscreen = () => Promise.reject(Error('no')); }); await p.click('#s-full'); await p.waitForSelector('.toast'); A(!await p.isChecked('#s-full')); A(!await full());
    await p.evaluate(() => ['fullscreenEnabled', 'webkitFullscreenEnabled'].forEach(k => Object.defineProperty(document, k, { value: false }))); await p.click('[data-close]'); await p.click('.menu [data-go=set]'); A(!await p.$('#s-full'));
    console.log(tag, 'fullscreen ok'); await b.close();
  }
})().catch(e => { console.log('FAIL', e.stack.slice(0, 500)); process.exit(1); });
