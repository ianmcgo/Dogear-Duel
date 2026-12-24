const { chromium } = require('playwright'), A = require('assert'), walk = require('./walk.js');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  await Promise.all([[384, 650], [320, 568], [844, 390], [1280, 720]].map(async ([W, H]) => {
    const p = await b.newPage({ viewport: { width: W, height: H } });
    p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
    await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; });
    await p.goto('http://localhost:8123/'); await p.waitForFunction(() => window.__qa);
    const fits = async n => { await p.waitForTimeout(900); await p.screenshot({ path: `/tmp/end_${W}_${n}.png` }); const o = await p.$eval('#modal', e => [e.scrollHeight - e.clientHeight, e.scrollWidth - e.clientWidth]); console.log(W, n, 'overflow', o.join()); };
    const S = () => p.evaluate(() => { const s = __qa.save(); return { tale: s.tale, fin: s.fin, live: s.live, best: s.best, met: s.met, clears: s.clears, wins: s.wins, own: Object.values(s.own).reduce((a, x) => a + x, 0) }; });
    await p.evaluate(() => { const s = __qa.save(); s.seen = true; for (const c of Sim.CARDS.slice(0, 80)) s.own[c.id] = 2; const d = []; for (const c of Sim.CARDS.slice(0, 80)) if (d.length < 60) d.push(c.id); s.decks[0] = d; Object.assign(s, { live: true, mode: 'run', stage: 9, beat: 9, won: 412, dun: null, tale: { won: 14, shred: 63, lost: 41, secs: 4320 } }); s.set.speed = 2.6; });
    await p.click('[data-begin]'); await p.click('.menu [data-go=rivals]'); await walk(p);
    let own = (await S()).own, n = 0, over = false;
    while (!over && n++ < 40) {
      await p.waitForFunction(() => { const s = __qa.state(); return s.over || s.screen === 'duel' && !s.busy && document.querySelector('.hand .card'); }, null, { timeout: 60000 });
      if (over = await p.evaluate(() => { const d = __qa.save().duel; if (d) { d.s.p[0].hp = 500; if (d.s.round > 1) d.s.p[1].hp = 1; } return !!__qa.state().over; })) break;
      await p.click('.hand .card:not([disabled])'); await p.click('[data-play]'); await p.waitForTimeout(300);
    }
    await p.waitForSelector('.res [data-fin="0"]', { timeout: 60000 }); await fits('result');
    const s = await S();
    A.equal(s.live, false); A.equal(s.best, 8); A.equal(s.clears, 1); A.equal(s.tale.won, 15); A.equal(s.fin.lost, 41 + own - s.own); A(s.fin.shred >= 63); A(s.fin.secs > 4320 && s.fin.secs < 4500, 'secs ' + s.fin.secs); A(s.fin.coins > 412); A(!s.fin.part); A.equal(Object.values(s.met)[0][0], 1); A.equal(s.fin.team.length, 3);
    await p.click('[data-fin]'); await fits('stats'); A.match(await p.textContent('.tale'), /Duels won15/); A.match(await p.textContent('.tale'), /1 h 1\d min/);
    await p.reload(); await p.waitForFunction(() => window.__qa); await p.click('[data-begin]'); A(await p.$('.tale'));
    await p.waitForTimeout(500); await p.click('.fin h2'); await fits('credits'); A.match(await p.textContent('.fin'), /created by Ian McGonigal/); A.equal((await p.$$('.fin a')).length, 2);
    await p.click('[data-fin]'); await fits('won'); A.match(await p.textContent('.fin'), /Congratulations!You won!/);
    await p.click('[data-fin]'); await p.waitForTimeout(500); A(!await p.$('.dlg')); A(await p.$('.title.home')); A.equal((await S()).fin, null);
    await p.close(); console.log(W, 'ending ok');
  }));
  await b.close();
})().catch(e => { console.log('FAIL', e.stack.slice(0, 700)); process.exit(1); });
