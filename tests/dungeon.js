const { chromium } = require('playwright'), A = require('assert');
const [, , W = '384', H = '650', sec = '80', kind = 'run'] = process.argv;
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: +W, height: +H } });
  await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a); }; });
  let bad = 0; p.on('pageerror', e => { bad++; console.log('ERR', e.message, e.stack?.split('\n')[1]); });
  const S = () => p.evaluate(() => __qa.save()), seen = {}, count = k => { seen[k] = (seen[k] || 0) + 1; }, pick = a => a[Math.floor(Math.random() * a.length)];
  const boot = async () => { await p.waitForFunction(() => window.__qa); await p.evaluate(() => { __qa.save().seen = true; __qa.save().set.calm = true; __qa.save().set.speed = 2.6; __qa.arena.setSpeed(20); }); await p.click('[data-begin]'); };
  await p.goto('http://localhost:8123/'); await boot();
  await p.evaluate(() => { const s = __qa.save(); s.best = 4; s.bank = 30; s.scraps = 9; for (const c of Sim.CARDS.slice(0, 60)) s.own[c.id] = 2; });
  const end = Date.now() + sec * 1000; let turns = 0;
  while (Date.now() < end) {
    const q = await p.evaluate(() => { const m = document.querySelector('#modal'), v = s => [...(m.innerHTML ? m : document).querySelectorAll(s)].filter(e => !e.disabled).length; return { ...__qa.state(), dlg: !!m.innerHTML, rip: v('[data-mark]'), grab: v('[data-grab]'), on: v('[data-on]'), face: v('[data-face]'), way: v('.spot.way'), res: !!m.querySelector('.res'), h: document.querySelector('.map') ? document.querySelector('.map').scrollHeight - innerHeight : 0, wide: document.documentElement.scrollWidth - innerWidth, shr: !!m.querySelector('.shr') }; });
    const s = await S();
    A(s.bank >= 0 && s.scraps >= 0); A(q.h <= 0 && q.wide <= 0, 'overflow'); A(s.decks[0].every(i => s.decks[0].filter(x => x === i).length <= s.own[i]), 'deck holds a missing card');
    if (s.dun) A(s.live && s.dun.at.length <= 4);
    if (q.shr) { await p.waitForTimeout(100); continue; }
    if (q.screen === 'duel' && !q.dlg) {
      if (q.busy === false) { if (Math.random() < .6) await p.evaluate(() => { __qa.save().duel.s.p[1].hp = 3; }); await p.keyboard.press(String(1 + turns++ % 3)); await p.keyboard.press('Enter'); }
      else await p.waitForTimeout(60);
      continue;
    }
    if (q.rip) { count(s.dun.now.k); const k = s.dun.now.k, n = Object.values(s.own).reduce((a, b) => a + b, 0); await p.click(`[data-mark="${Math.floor(Math.random() * q.rip)}"]`); await p.click('[data-settle]'); const t = await S(); A.equal(Object.values(t.own).reduce((a, b) => a + b, 0), n - 1); A.equal(t.dun.now, null); continue; }
    if (q.grab) { count('k'); const n = Object.values(s.own).reduce((a, b) => a + b, 0); await p.click(`[data-grab="${Math.floor(Math.random() * 3)}"]`); const t = await S(); A.equal(Object.values(t.own).reduce((a, b) => a + b, 0), n + 1); A.equal(t.dun.now, null); await p.waitForSelector('[data-on]:not([disabled])'); await p.click('[data-on]'); continue; }
    if (q.on) { count(s.dun.now.k); if (Math.random() < .2) { const a = await S(); await p.reload(); await boot(); A.deepEqual((await S()).dun, a.dun); await p.click('[data-go=rivals]'); count('reload'); } await p.click('[data-on]'); continue; }
    if (q.face) { count(s.dun.now?.k === 'f' ? 'f' : 'boss'); if (s.decks[0].length) await p.locator(q.dlg ? '.dlg [data-face]' : '#fight').click(); else await p.click(`${q.dlg ? '.dlg' : '.under'} [data-go=refill]`); continue; }
    if (q.dlg) { const g = await p.$('.dlg .menu .go'); count((await p.$eval('.dlg h2', e => e.textContent)).replace(/^.* (blocks)/, '$1')); await g.click(); continue; }
    if (q.screen === 'map') { if (Math.random() < .1) { await p.click('.under [data-go=deck]'); await p.click('.hd .go'); count('look'); } const w = await p.$$('.spot.way'); if (w.length) await pick(w).click(); continue; }
    if (q.screen === 'refill') { count('refill'); if (await p.$('#luckyall:not([disabled])')) await p.click('#luckyall'); else if (await p.$('#lucky:not([disabled])')) { await p.click('#lucky'); await p.keyboard.press('Escape'); } else if (await p.$('#onward')) await p.click('#onward'); else break; continue; }
    if (q.screen === 'rivals') { await p.evaluate(() => { const s = __qa.save(); if (!s.live) for (const c of Sim.CARDS.slice(0, 60)) s.own[c.id] = 2; }); if (!s.live) { await p.click(`[data-mode=${kind}]`); await pick(await p.$$('.rv:not([disabled])')).click(); } else await p.click('.rv.next'); count('enter'); continue; }
    if (q.screen === 'title') { count('title'); await p.evaluate(() => { __qa.save().free = 0; }); await p.click('[data-go=rivals]'); continue; }
    if (q.screen === 'deck') { count('deck'); await p.click('#auto'); await p.click('.hd [data-go=title]'); continue; }
    if (q.screen === 'shop') { await p.click('.hd [data-go=title]'); continue; }
    await p.waitForTimeout(50);
  }
  const v = await S(); console.log(kind, W, JSON.stringify(seen), 'best', v.best, 'runs', v.runs, 'errors', bad); A.equal(bad, 0); await b.close();
})().catch(e => { console.log('FAIL', e.message.slice(0, 500)); process.exit(1); });
