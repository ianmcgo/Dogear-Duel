// Steam achievements. `id` is the API name in Steamworks, so never change one after release.
// `when` looks at the saved game after every change. The ones without it are earned in game.js.
(() => {
  const S = typeof Sim === 'object' ? Sim : require('../sim.js');
  const has = (s, f) => Object.keys(s.own).some(i => s.own[i] > 0 && S.byId[i] && f(S.byId[i]));
  const dex = (s, f) => s.dex.filter(i => S.byId[i] && f(S.byId[i])).length;
  const LIST = [
    { id: 'FIRST_WIN', n: 'Opening Page', d: 'Win a duel.', art: ['kilnback', 0, 'meadow'], when: s => s.wins >= 1 },
    { id: 'WINS_25', n: 'Page Turner', d: 'Win 25 duels.', art: ['blotterpus', 1, 'kiln', '25'], when: s => s.wins >= 25 },
    { id: 'WINS_100', n: 'Well Thumbed', d: 'Win 100 duels.', art: ['mossbear', 2, 'night', '100'], when: s => s.wins >= 100 },
    { id: 'PERFECT', n: 'Not a Crease', d: 'Win a duel and finish with full HP.', art: ['scissorcrab', 0, 'harbour'] },
    { id: 'FIRST_LOSS', n: 'Paper Cut', d: 'Lose a duel.', art: ['kitesprite', 0, 'night'], when: s => s.losses >= 1 },
    { id: 'DUNGEON_1', n: 'Loose Pages', d: 'Clear the first dungeon in a full run.', art: ['jolthare', 0, 'meadow', '1'], when: s => s.best >= 1 || s.clears >= 1 },
    { id: 'DUNGEON_5', n: 'Halfway Marked', d: 'Clear five dungeons in one full run.', art: ['strikemantis', 0, 'harbour', '5'], when: s => s.best >= 5 || s.clears >= 1 },
    { id: 'DUNGEON_8', n: 'Deep Reader', d: 'Clear eight dungeons in one full run.', art: ['parasoljelly', 1, 'kiln', '8'], when: s => s.best >= 8 || s.clears >= 1 },
    { id: 'ENDING', n: 'The Last Page', d: 'Clear all ten dungeons in one full run.', art: ['weftspinner', 0, 'night', '10'], when: s => s.clears >= 1 },
    { id: 'ENDING_3', n: 'Trilogy', d: 'Clear all ten dungeons three times.', art: ['bookwyrm', 2, 'night', 'x3'], when: s => s.clears >= 3 },
    { id: 'DEX_50', n: 'Small Collection', d: 'Find 50 different cards.', art: ['ribbondrake', 0, 'meadow', '50'], when: s => s.dex.length >= 50 },
    { id: 'DEX_100', n: 'Half the Book', d: 'Find 100 different cards.', art: ['drumulus', 0, 'kiln', '100'], when: s => s.dex.length >= 100 },
    { id: 'DEX_200', n: 'Complete Edition', d: `Find all ${S.CARDS.length} cards.`, art: ['cinderfox', 0, 'harbour', '200'], when: s => s.dex.length >= S.CARDS.length },
    { id: 'ELEMENT', n: 'True Colors', d: 'Find every card of one element.', art: ['snapdragonet', 1, 'meadow'], when: s => Object.keys(S.INKS).some(k => dex(s, c => c.ink === k) >= S.CARDS.filter(c => c.ink === k).length) },
    { id: 'RARE_10', n: 'Gilt Edges', d: 'Find 10 different rare cards.', art: ['bellwraith', 0, 'night'], when: s => dex(s, c => c.r === 'R') >= 10 },
    { id: 'SHINY_1', n: 'Catching the Light', d: 'Find a shiny card.', art: ['cobblegolem', 0, 'harbour'], when: s => s.shiny.length >= 1 },
    { id: 'SHINY_25', n: 'Foil Finish', d: 'Find 25 different shiny cards.', art: ['sunmane', 2, 'kiln', '25'], when: s => s.shiny.length >= 25 },
    { id: 'GOD_PACK', n: 'God Pack', d: 'Open a pack with three shiny cards.', art: ['tintoy', 0, 'night'] },
    { id: 'PACKS_100', n: 'Vending Regular', d: 'Open 100 packs.', art: ['lanternjaw', 0, 'kiln', '100'], when: s => s.packs >= 100 },
    { id: 'UPGRADE_1', n: 'Handmade', d: 'Upgrade a card.', art: ['sirstagbug', 1, 'meadow'], when: s => has(s, c => c.up) },
    { id: 'UPGRADE_3', n: 'Masterwork', d: `Upgrade one card ${S.ECON.ups} times.`, art: ['thouscrane', 0, 'harbour', 'x3'], when: s => has(s, c => c.up?.n >= S.ECON.ups) },
    { id: 'RIVALS_10', n: 'Making Enemies', d: 'Duel 10 different rivals.', art: ['gustgoose', 1, 'kiln', '10'], when: s => Object.keys(s.met).length >= 10 },
    { id: 'RIVALS_30', n: 'Know Them All', d: `Duel all ${S.RIVALS.length} rivals.`, art: ['glowbee', 1, 'night', '30'], when: s => Object.keys(s.met).length >= S.RIVALS.length },
    { id: 'BOX', n: 'Kept in Reserve', d: 'Buy the reserve box.', art: ['singemoth', 0, 'harbour'], when: s => s.box > 0 },
    { id: 'RICH', n: 'Deep Pockets', d: 'Hold 500 coins at once.', art: ['tuskberg', 0, 'meadow', '500'], when: s => s.bank >= 500 }
  ];
  if (typeof module === 'object') { module.exports = LIST; return; }

  const queue = [];
  let showing = false;
  function next() {
    const a = queue.shift();
    showing = !!a;
    if (!a) return;
    const e = document.createElement('div');
    e.className = 'trophy panel'; e.setAttribute('role', 'status');
    e.innerHTML = `<img alt="" src="achievements/${a.id}_ACHIEVED.png"><div><small>Achievement</small><b>${a.n}</b><span>${a.d}</span></div>`;
    document.body.append(e);
    setTimeout(() => { e.remove(); next(); }, 4200);
  }
  let sent = false;
  function earn(save, id) {
    save.ach ||= [];
    if (save.ach.includes(id)) return;
    save.ach.push(id); globalThis.desktop.unlock([id]);
    queue.push(LIST.find(a => a.id === id)); if (!showing) next();
  }
  function check(save) {
    // Once per start, tell Steam about all of them again, in case Steam was closed when one was earned.
    if (!sent) { sent = true; if (save.ach?.length) globalThis.desktop.unlock(save.ach); }
    for (const a of LIST) if (a.when && !save.ach?.includes(a.id) && a.when(save)) earn(save, a.id);
  }
  globalThis.Trophies = { LIST, earn, check };
})();
