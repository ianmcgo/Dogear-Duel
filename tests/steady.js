const { chromium } = require('playwright'), A = require('assert');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [W, H] of [[320, 568], [360, 640], [384, 650], [412, 780], [844, 390], [1280, 720]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; });
    await p.goto('http://localhost:8123/'); await p.waitForFunction(() => window.__qa); await p.evaluate(async () => { __qa.save().seen = true; await document.fonts.ready; });
    await p.click('[data-begin]');
    const sizes = new Set(), wide = [];
    for (const [bank, free, few] of [[5000, 0, 0], [12, 0, 0], [0, 0, 1], [999, 5, 1]]) {
      await p.evaluate(([bank, free, few]) => { const s = __qa.save(); s.bank = bank; s.free = free; s.keep ||= { ...s.own }; s.own = few ? { frog1: 1 } : { ...s.keep }; }, [bank, free, few]);
      await p.evaluate(() => { document.querySelector('.hd [data-go=title]')?.click(); document.querySelector('.menu [data-go=shop]').click(); });
      for (const q of [0, 1]) for (const k of [0, 1, 2, 3]) for (const e of k ? [...'EHWGZTLD'] : ['']) {
        const o = await p.evaluate(([q, k, e]) => {
          document.querySelector('#k-' + k).click(); if (e) document.querySelector('#e-' + e).click(); if (q) document.querySelector('#q-max').click();
          const r = x => { const b = document.querySelector(x).getBoundingClientRect(); return `${Math.round(b.width)}x${Math.round(b.height)}`; }, off = [...document.querySelectorAll('.offer,.offer *')].filter(x => x.scrollWidth > x.clientWidth + 1 && x.clientWidth && !x.closest('svg')).map(x => x.className + ':' + x.textContent.slice(0, 40));
          const g = document.querySelector('.page'); return { size: r('.mach') + ' ' + r('.offer'), off, over: g.scrollHeight - g.clientHeight };
        }, [q, k, e]);
        sizes.add(o.size); if (o.off.length || o.over > 0) wide.push(...o.off, o.over);
      }
    }
    console.log(W, H, [...sizes].join(' | '), [...new Set(wide)].slice(0, 5)); if (sizes.size > 1 || wide.length) process.exitCode = 1;
    await p.click('#k-3'); await p.click('#e-Z'); await p.waitForTimeout(200); await p.screenshot({ path: `/tmp/steady_${W}.png` }); await p.close();
  }
  await b.close();
})().catch(e => { console.log('FAIL', e.stack.slice(0, 500)); process.exit(1); });
