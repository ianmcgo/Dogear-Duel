// Plays the desktop app with a made-up controller. Needs Playwright. On Linux: xvfb-run -a npm test
// FLAT=1 skips 3D and is faster. EXE=path tests a packaged app. SHOTS=folder saves screenshots.
const { _electron } = require('playwright'), A = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const saves = require('../saves');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dogear-')), file = path.join(dir, 'save', 'save.json'), shots = process.env.SHOTS;
const disk = () => JSON.parse(fs.readFileSync(file, 'utf8'));

// The save file on its own
{
  const f = path.join(dir, 'unit', 'save.json');
  A.equal(saves.read(f), null);
  saves.write(f, '{"a":1}'); A.equal(saves.read(f), '{"a":1}');
  saves.write(f, '{"a":2}'); fs.writeFileSync(f, '{"a":'); A.equal(saves.read(f), '{"a":1}');
  A(fs.readdirSync(path.dirname(f)).some(n => n.includes('damaged')));
  A.throws(() => saves.write(f, 'nope'));
}

let running = null;
const start = async () => {
  const app = await _electron.launch({ executablePath: process.env.EXE || require('electron'), args: [...(process.env.EXE ? [] : [path.join(__dirname, '..')]), '--no-sandbox', ...(process.env.FLAT ? ['--disable-gpu', '--disable-3d-apis'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])], env: { ...process.env, DOGEAR_DATA: dir } });
  running = app;
  const p = await app.firstWindow(), web = [];
  p.setDefaultTimeout(8000);
  p.on('pageerror', e => { console.log('ERR', e.message); process.exitCode = 1; });
  p.on('console', m => { if (m.type() === 'error' && !/WebGL/.test(m.text())) { console.log('CONSOLE', m.text().slice(0, 300)); process.exitCode = 1; } });
  p.on('request', r => { if (!/^(app|data|blob):/.test(r.url())) web.push(r.url()); });
  await p.waitForFunction(() => window.__qa, null, { timeout: 15000 });
  await p.evaluate(() => {
    window.pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
    navigator.getGamepads = () => [window.pad]; document.hasFocus = () => true; __qa.arena.setSpeed(20);
  });
  // Holds a button until the game has drawn two frames, then lets go for two.
  const hold = (i, on) => p.evaluate(([i, on]) => { pad.buttons[i].pressed = on; return new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok()))); }, [i, on]);
  const hit = async (i, n = 1) => { while (n--) { await hold(i, true); await hold(i, false); await p.waitForTimeout(70); } };
  const at = () => p.evaluate(() => { const e = document.activeElement; return e.id || e.textContent.trim().slice(0, 30) || e.tagName; });
  // Walks the focus to an element the way a player would, one direction at a time.
  const go = async q => {
    const been = new Set();
    for (let n = 0; n < 40; n++) {
      const me = await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return [r.x, r.y].map(Math.round).join(); }), again = been.has(me); been.add(me);
      const d = await p.evaluate(([q, again]) => { const a = document.activeElement, b = document.querySelector(q); if (!b) return 'none'; if (a === b) return ''; const r = a.getBoundingClientRect(), s = b.getBoundingClientRect(), x = s.left + s.width / 2 - r.left - r.width / 2, y = s.top + s.height / 2 - r.top - r.height / 2; return Math.abs(y) > Math.min(r.height, s.height) / 2 !== (again && Math.random() < .5) ? (y > 0 ? 13 : 12) : (x > 0 ? 15 : 14); }, [q, again]);
      if (d === '') return; A.notEqual(d, 'none', 'missing ' + q); await hit(d);
    }
    A.fail(`the controller can't reach ${q}, stuck on ${await at()}`);
  };
  const shot = async n => { if (shots) await p.screenshot({ path: path.join(shots, n + '.png') }); };
  return { app, p, web, hit, at, go, shot };
};

(async () => {
  let g = await start(), { p } = g;
  A.deepEqual(await p.evaluate(() => Promise.all(['800 20px Grandstander', '600 20px Grandstander', '800 20px Nunito', '600 16px Nunito'].map(f => document.fonts.load(f).then(a => a.length)))), [1, 1, 1, 1]);
  const maker = async () => { A.equal(await p.textContent('.maker'), 'made by Cabal Coffers Gaming'); A(await p.isVisible('.maker')); A(!await p.$('a[href]')); };
  await maker(); await g.hit(13); await g.shot('front');
  await g.go('[data-begin]'); await g.hit(0);
  A.equal(await p.textContent('.dlg h2'), 'New here?');
  await g.shot('newhere'); // The tutorial by controller. Its last round needs a Burst, which is X.
  await g.go('[data-tut]'); await g.hit(0);
  let x = 0;
  for (let n = 0; n < 300 && !/You know the basics/.test(await p.evaluate(() => document.querySelector('#modal').textContent)); n++) {
    if (await p.$('.act [data-play=burst]:not([disabled])')) { x++; await g.hit(2); } else if (await p.evaluate(() => document.activeElement.dataset.pick !== undefined)) await g.hit(0);
    await p.waitForTimeout(80);
  }
  A.equal(x, 1); await g.go('.dlg [data-go=title]'); await g.hit(0);
  A(await p.isVisible('[data-exit]')); await g.shot('menu');

  // Settings: slider, menu, fold, fullscreen, back
  await g.go('.menu [data-go=set]'); await g.hit(0); await p.waitForSelector('.sett'); await maker(); await g.shot('made-by');
  await g.go('#f-audio summary'); await g.hit(0); await g.go('#s-music'); await g.hit(14, 3); A.equal(disk().set.music, 40);
  await g.go('#s-speed'); await g.hit(0); await g.hit(13); await g.shot('settings'); await g.hit(0); A.equal(disk().set.speed, 1.6);
  A.match(await p.textContent('.sett'), /on this computer/);
  await g.go('#s-full'); await g.hit(0); await p.waitForTimeout(700); A.equal(disk().set.full, true); A(await p.isChecked('#s-full'));
  await g.hit(0); await p.waitForTimeout(700); A.equal(disk().set.full, false);
  await g.hit(1); A(!await p.$('.sett'));

  // Collection filters and scrolling
  await g.go('.menu [data-go=deck]'); await g.hit(0); await g.go('#o-sort'); await g.hit(0); await g.hit(13); await g.hit(0); A.equal(disk().set.sort, 'name'); A.equal(await g.at(), 'o-sort');
  await g.hit(13, 2); await g.shot('collection'); await g.hit(1); A(await p.$('.title'));

  // Vending machine, and achievements for a pack of three shinies, coins and a box
  await p.evaluate(() => { __qa.save().bank = 600; });
  await g.go('.menu [data-go=shop]'); await g.hit(0); await g.go('#buy');
  await p.evaluate(() => { window.odds = Sim.ECON.shiny; Sim.ECON.shiny = { three: 1, two: 0, one: 0 }; });
  await g.hit(0); await p.waitForSelector('.bigpack'); await p.evaluate(() => { Sim.ECON.shiny = odds; });
  await g.hit(0); await p.waitForSelector('.trophy'); await p.waitForTimeout(500); await g.shot('trophy');
  A(await p.$eval('.trophy img', i => i.complete && i.naturalWidth === 256));
  A.deepEqual(disk().ach.sort(), ['GOD_PACK', 'RICH', 'SHINY_1']);
  await p.waitForSelector('[data-turn=all]'); await g.go('[data-turn=all]'); await g.hit(0); await p.waitForSelector('[data-more]'); await p.waitForTimeout(500);
  await g.go('.dlg .menu [data-go=title]').catch(async () => { await g.go('.dlg .menu [data-go=shop]'); }); await g.hit(0); await p.waitForTimeout(200);
  if (!await p.$('.title')) await g.hit(1);

  // A whole run by controller: cards, bursts, menu, and results
  await g.go('.menu [data-go=rivals]'); await g.hit(0); await p.waitForTimeout(200); await g.shot('run');
  const stop = Date.now() + (process.env.EXE ? 300000 : 60000);
  const rounds = [];
  let menu = false, lost = 0, duels = 0, burst = 0, seen = new Set();
  for (let n = 0; n < 1200 && Date.now() < stop; n++) {
    const s = await p.evaluate(() => ({ ...__qa.state(), modal: document.querySelector('#modal .dlg h2')?.textContent, pick: document.activeElement.dataset.pick, can: !!document.querySelector('.act [data-play=burst]:not([disabled])'), hand: !!document.querySelector('.hand:not(.away) .card'), live: __qa.save().live, loss: __qa.save().losses, focus: document.activeElement.tagName }));
    if (s.loss && !s.live) break;
    const k = s.modal || s.screen; if (!seen.has(k)) { seen.add(k); await g.shot('run-' + seen.size + '-' + k.replace(/\W+/g, '_').slice(0, 20)); }
    if (s.screen === 'duel' && !s.modal) {
      if (s.busy || !s.hand) { await p.waitForTimeout(80); continue; }
      if (!menu) { menu = true; await g.hit(9); A(await p.$('.sett')); await g.hit(1); A(!await p.$('.sett')); continue; }
      if (s.pick === undefined) { A(++lost < 6, 'focus is on a card, not ' + await g.at()); await p.waitForTimeout(100); if (await p.$('.hand:not(.away) .card')) await g.go('[data-pick="0"]'); continue; }
      lost = 0; await g.hit(15, n % 3); await g.hit(0);
      if (!duels++) await g.shot('duel');
      if (await p.$('.act [data-play=burst]:not([disabled])')) { burst++; await g.hit(2); } else await g.hit(0);
      const then = await p.evaluate(() => ({ ...__qa.state(), modal: !!document.querySelector('#modal .dlg'), focus: document.activeElement.outerHTML.slice(0, 160), act: document.querySelector('.act')?.textContent }));
      A(then.busy || then.modal || then.screen !== 'duel' || then.round > s.round, 'the card was not played: ' + JSON.stringify(then));
      rounds.push(s.round);
    } else { if (await p.$('[data-settle]:not([disabled])')) await g.go('[data-settle]'); await g.hit(0); }
    await p.waitForTimeout(60);
  }
  const end = disk(); console.log('rounds', rounds.length, 'bursts', burst, 'wins', end.wins, 'losses', end.losses, 'screens', [...seen].join(' | '), 'achievements', end.ach.join());
  A(end.wins + end.losses > 0, 'a duel was finished'); A(end.ach.includes(end.wins ? 'FIRST_WIN' : 'FIRST_LOSS')); await g.shot('over');

  // Steam isn't running here, but its library must have loaded.
  const steam = await g.app.evaluate(({ app }) => { try { process.mainModule.require(app.getAppPath() + '/node_modules/steamworks.js').init(); return 'connected'; } catch (e) { return String(e.message || e); } });
  console.log('Steam says:', steam); A(!/Cannot find module|module could not be found|not a valid Win32/.test(steam));

  // A mouse takes over again, links stay out of the game, nothing came from the web
  await p.mouse.move(300, 300); await p.mouse.move(320, 310); A(!await p.evaluate(() => document.body.classList.contains('pad')));
  A.deepEqual(g.web, []); A(!await p.$('.fresh'));
  const before = JSON.stringify(disk()); await g.app.close();

  // Closing and opening again keeps the game, and Quit quits
  g = await start(); p = g.p; A.equal(JSON.stringify(await p.evaluate(() => __qa.save())), before);
  await p.waitForTimeout(300); A(!await p.$('.trophy'), 'achievements show only once');
  // The ending by controller, with the credits in the middle
  await p.evaluate(() => { __qa.save().fin = { won: 14, shred: 63, lost: 41, secs: 4320, coins: 412, vol: 1, team: [] }; });
  await g.go('[data-begin]'); await g.hit(0); await p.waitForTimeout(600); await g.hit(0); await p.waitForSelector('.fin.roll');
  A.equal(await p.textContent('.fin .maker'), 'made by Cabal Coffers Gaming'); A(!await p.$('a[href]')); await p.waitForTimeout(600); await g.shot('credits');
  await g.hit(0); await p.waitForTimeout(600); await g.hit(0); await p.waitForSelector('.title.home');
  const shut = new Promise(ok => g.app.on('close', ok)); await p.click('[data-exit]').catch(() => {}); await shut;
  console.log('desktop app OK');
})().catch(async e => { console.log('FAIL', e.stack.slice(0, 900)); await running?.close().catch(() => {}); process.exit(1); });
