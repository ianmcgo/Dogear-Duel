const { chromium } = require('playwright'), A = require('assert');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [W, H] of [[384, 650], [320, 568], [844, 390], [1280, 720]]) {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; });
    await p.goto('http://localhost:8123/'); await p.waitForFunction(() => window.__qa);
    const shot = n => p.screenshot({ path: `/tmp/dx_${W}_${n}.png` }), over = q => p.$eval(q, e => [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth]);
    await p.evaluate(() => { const s = __qa.save(); s.seen = true; s.scraps = 9; s.own = { 'spid2-pskx': 1, 'kiln3': 1, 'boar5-z': 1, 'jar2': 2, ...s.own }; for (const i of Object.keys(s.own)) if (!Sim.known(i)) { delete s.own[i]; } });
    await p.click('[data-begin]'); await p.click('.menu [data-go=deck]'); await p.waitForTimeout(300); await shot('deck'); A((await over('.page'))[1] <= 1);
    await p.click('[data-go=foes]'); A.match(await p.textContent('.note'), /No rivals yet/); A.match(await p.textContent('.pct'), /0%/);
    await p.evaluate(() => { Sim.RIVALS.forEach((r, i) => { if (i % 4 !== 1) __qa.save().met[r.id] = [i % 5, i % 3]; }); });
    await p.click('[data-go=deck]'); await p.click('[data-go=foes]'); A.equal((await p.$$('.rv')).length, 22); A.match(await p.textContent('.pct'), /73%/); await p.waitForTimeout(400); await shot('foes'); A((await over('.page'))[1] <= 1);
    let worst = -99, who = '';
    for (const id of await p.$$eval('[data-rival]', a => a.map(x => x.dataset.rival))) { await p.click('#r-' + id); await p.waitForSelector('.stand .pup'); const o = await over('#modal'); if (o[0] > worst) { worst = o[0]; who = id; } if (id === 'binder') { await p.waitForTimeout(1100); await shot('bio'); } await p.click('[data-close]'); }
    await p.click('[data-go=deck]'); await p.click('[data-go=dex]'); await p.evaluate(() => { __qa.save().dex = Sim.CARDS.map(c => c.id); }); await p.click('#x-dex');
    let cw = -99, cid = ''; const pic = new Set();
    for (const id of await p.$$eval('[data-look]', a => a.map(x => x.dataset.look).filter((x, i) => i % (innerWidth === 384 ? 1 : 5) === 0))) {
      await p.evaluate(i => document.getElementById('g-' + i).click(), id); await p.waitForSelector('.look .fl');
      const o = await p.evaluate(() => { const s = document.querySelector('.look .stock'), m = document.querySelector('#modal'), q = document.querySelector('.look .pic'); return [m.scrollHeight - m.clientHeight, s.scrollHeight - s.clientHeight, +(q.offsetHeight / parseFloat(getComputedStyle(q).fontSize)).toFixed(1)]; });
      pic.add(o[2]); if (o[0] > cw) { cw = o[0]; cid = id; } if (id === "owl2" || !globalThis["c" + W]) { globalThis["c" + W] = 1; await p.waitForTimeout(1000); await shot('card'); } await p.click('.dlg [data-close]');
    }
    console.log(W, H, 'rival overflow', worst, who, 'card overflow', cw, cid, 'picture', [...pic].join());
    A.equal(pic.size, 1); await p.close();
  }
  await b.close();
})().catch(e => { console.log('FAIL', e.stack.slice(0, 600)); process.exit(1); });
