import { makeArena } from './arena.js';

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const app = $('#app'), modal = $('#modal'), fly = $('#fly');
const { byId, base, NAMES, RIVALS, RULES, STATUS, INKS, ECON, RARITY, LEVELS } = Sim;
const VERSION = 20;
const LINKS = [
  { name: 'Website', url: 'https://ianmcgo.github.io/website/' },
  { name: 'Patreon', url: 'https://www.patreon.com/cw/ianmcg' }
];
const NEWS = [
  { v: 20, date: 'December 24, 2026', did: ['A proper ending. Beat the level 10 boss in a full run to see your run statistics, the credits and a victory screen.', 'Each run now counts duels won, cards shredded, cards lost, coins earned and time played.'] },
  { v: 19, date: 'December 24, 2026', did: ['Every card has its own line of flavor text. Tap a card to zoom in and read it.', 'New Rival Dex inside Collection. It keeps every rival you have dueled, with their story and your wins and losses.', 'Card Dex and Rival Dex now sit side by side at the top of Collection.'] },
  { v: 18, date: 'December 24, 2026', did: ['Three new dungeons and nine new rivals, so there are ten levels now. The final bosses wait in the tenth.', 'You and the rival now always have the same HP: 24 each in the first dungeon, and 5 more each in every harder one.', 'New dungeons only unlock by clearing the one before in a full run. The last one can only be played in a full run.', 'The practice option with every card and rival is gone.'] },
  { v: 17, date: 'December 24, 2026', did: ['Settings fits on a phone screen. Audio and Updates are folded, so tap one to open it.'] },
  { v: 16, date: 'December 24, 2026', did: ['New Fullscreen switch in Settings. Leave it on, and the game goes fullscreen again when you tap Start.', 'The vending machine stays the same size whichever pack or element you pick.'] },
  { v: 15, date: 'December 24, 2026', did: ['Element packs. Pick an element and get 1 sure card of it for 15 coins, 2 for 20, or all 3 for 25. Rarity and shiny odds are the same as in a mixed pack.', 'Buy up to 10 packs at once from the vending machine, and open all the cards together.', 'Turn cards over one at a time, or tap Reveal all.', 'Tap a card you have turned over to zoom in.', 'Cards have a proper card back now, in packs and in duels.', 'Card chests in dungeons show three cards face down. Pick one, and it turns over to show what you got. Then you see the two you missed.'] },
  { v: 14, date: 'December 24, 2026', did: ['Runs now go through dungeons. Each one is a new set of branching paths, and you can\'t see what is ahead.', 'Chests hold coins, scraps, or three cards to pick one from. Traps take coins or scraps, or make you shred a card from your deck.', 'A rival may block the way, and a guardian always waits at the end. Beat the guardian to clear the dungeon.', 'Full run: all seven dungeons in a row until you lose or quit. It pays the most, with fewer traps and fewer chests.', 'One dungeon: pick a single dungeon you have reached. It pays half, with more traps and more chests.', 'You need a full deck to enter a dungeon. Inside, you can fight with fewer cards or fill the gaps from the map.'] },
  { v: 13, date: 'December 24, 2026', did: ['14 new rivals. Each of the seven levels now has three, including three final bosses.', 'Every run picks one rival per level at random. The New run screen shows who is coming.', 'Each rival has their own kind of deck: rock walls, healing tea, kites that strike first, and more.'] },
  { v: 12, date: 'December 24, 2026', did: ['104 new cards, for 200 in all. Every element now has 25.', 'Eight new creatures: Cinderfox, Parasol Jelly, Mossbear, Moonbat, Ribbondrake, Bouldillo, Glowbee and Tin Toy.', 'Every older creature has two new cards with new colors.', 'New abilities: protect a card from the shredder, match the rival\'s Bite, turn every row into a guard, and hit harder for each card you have lost.', 'The Card Dex counts all 200 cards, so your percent goes down until you find the new ones.', 'The Collection and Card Dex can show just your commons, uncommons or rares.'] },
  { v: 11, date: 'December 24, 2026', did: ['You keep the coins from every win right away. If you lose, the run ends and you only miss the coins for that duel.', 'Each rival needs a bigger deck: 15 cards for the first, then 5 more each time, up to 45 for the last.', 'Rivals have less HP and play a little worse, and wins pay more.', 'If you don\'t have enough cards for the next rival, the run ends. You only get 5 free packs when you can\'t make a deck for the first rival.', 'New players can play a short tutorial or skip it. You can play it any time from Settings, under How to play.', 'If you had coins from a run in progress, they are in your bank now.'] },
  { v: 10, date: 'December 24, 2026', did: ['Cards have a cleaner layout. The monster\'s name moved off the picture and into the bar under it.', 'Bite is the number on the red fang at the bottom left. Speed is the number on the blue badge at the bottom right. The rarity symbol sits between them.', 'What a card is strong and weak against is no longer on the card. Tap a card to zoom in and read it below, or see the chart in How to play.'] },
  { v: 9, date: 'December 24, 2026', did: ['Eight elements replace the old colors: Fire, Life, Wind, Earth, Lightning, Water, Light and Dark.', 'Every element has an enemy. Water beats Fire, Fire beats Life, Life beats Wind, Wind beats Earth, Earth beats Lightning, and Lightning beats Water. The winner deals double and takes half.', 'Light and Dark deal double to each other. The same element is normal damage.', '36 new cards and 12 new monsters, so there are 96 cards to find. Your Card Dex percent drops because there is more to collect.', 'You keep all your cards. Ember is now Fire, Tide is Water, Thorn is Life and Dusk is Dark. The old Bare cards became Wind, Earth and Light.', 'Pick a card in a duel to see x2 or \u00bd on the rival cards you can see. The rival list shows which elements each rival uses.', 'Show, Element and Sort are now three menus on one line in your Collection. Card Dex has Element and Sort.', 'Cards and deck is now called Collection, and the Card Dex button is in there. On a computer, the deck list shows all 15 cards at once.', 'Bursts now need fewer drops of one element, wins pay more, and rivals have new decks.'] },
  { v: 8, date: 'December 24, 2026', did: ['You now have one active deck. Coins spent on extra deck spots were returned to your bank, and no cards were lost.', 'New reserve box for 10 coins. It holds 3 cards. Each extra space costs 15 coins, then 20, then 25, and so on.', 'Between duels, fill the empty spaces in your deck with cards you pick from the reserve box, or with random cards from your collection.', 'Your deck and reserve box are locked during a run, so pack them before you start.'] },
  { v: 7, date: 'December 24, 2026', did: ['Tap a card in Cards and deck or Card Dex to zoom in. The monster pops up and moves like it does in a duel, and so do the rival\'s cards you peek at.', 'Sort Cards and deck and Card Dex by color, name or rarity.', 'Card Dex has its own page for shiny cards, with its own percent.', 'Uncommon cards have a blue border and rare cards a gold one.', 'Upgraded cards keep their full size picture.'] },
  { v: 6, date: 'December 24, 2026', did: ['When a clash ties, both sides roll dice for their card. One roll of 4 or more saves it. Commons roll 1 die, uncommons 2, rares 3, and shiny cards 1 extra.', 'The duel screen is clearer. The round number shows briefly before the reveal, and statuses no longer stretch the boxes.', 'Each round, both sides roll a d4 and show that many random cards from their hand. This replaces the oldest card always being face up.', 'How to play has moved to Settings.', 'Wins pay more and most rivals have a little less HP, to make up for cards lost to dice.'] },
  { v: 5, date: 'December 24, 2026', did: ['Shiny cards: 1 pack in 4 has one, and 1 in 10 has two.', 'God Pack: 1 pack in 100 has three shiny cards.', 'Card Dex marks the cards you have found as shiny.'] },
  { v: 4, date: 'December 24, 2026', did: ['Shredding duplicates now gives scraps instead of coins.', 'Spend 3 scraps to improve a random stat on a card, or 5 to add a random ability.', 'Upgraded cards are named after their upgrades, like Hop In of Power 2 and Speed.', 'New opening screen with Start and Load.', 'Settings shows this list and the links.', 'You start with one deck spot. Buy more on the Cards and deck screen: 10 coins, then 15, then 20.', 'New Card Dex shows every card you have ever found. Cards and deck shows only cards you own.', 'Menus are tidier and fit on a phone screen.'] },
  { v: 3, date: 'December 24, 2026', did: ['The vending machine opens only between runs and takes banked coins.', 'Save your game to a file and load it back.', 'A Refresh button appears when a new version is out.', 'Wins pay more.'] },
  { v: 2, date: 'December 24, 2026', did: ['Runs: beat seven rivals in a row, or cash out and keep your coins.', 'Booster packs from a vending machine. You start with 15 common cards.', 'The harder-hit card in each clash is shredded for good.', 'Five free packs if a run leaves you short of a deck.'] },
  { v: 1, date: 'December 24, 2026', did: ['First version: 60 cards, seven rivals and a deck builder.'] }
];
const KEY = 'dogear.v2', BOXMAX = 99;
const rnd = Math.random;
// The Windows app (desktop/) sets this and keeps the save in a file. In a browser it is undefined.
const Desk = globalThis.desktop;
const read = k => { try { return JSON.parse(Desk ? (k === KEY ? Desk.loaded : null) : localStorage.getItem(k)); } catch (e) { return null; } };
const old = read('dogear.v1');
const newTale = () => ({ won: 0, shred: 0, lost: 0, secs: 0 });
const newBook = (keep = {}) => {
  const d = Sim.starter(rnd);
  return { v: 2, own: Object.fromEntries(d.map(i => [i, 1])), bank: 0, scraps: 0, run: 0, won: 0, home: [], levels: LEVELS, route: Sim.route(rnd), live: false, stage: 0, mode: 'run', dun: null, beat: 0, vol: 0, best: 0, free: 0, runs: 0, clears: 0, wins: 0, losses: 0, packs: 0, decks: [d], box: 0, hold: [], dex: d.slice(), shiny: [], met: {}, tale: newTale(), fin: null, cur: 0, fresh: [], seen: false, duel: null, ...keep };
};
let save = newBook({ set: { music: 55, sfx: 80, speed: 1, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, ...old?.set } });
const kept = read(KEY);
if (kept?.v === 2) JSON.stringify(kept).match(/[a-z]+\d-\w+/g)?.forEach(Sim.known);
if (kept?.v === 2) { for (const k of ['all', 'pdecks', 'pduel']) delete kept[k]; save = { ...save, ...kept, beat: kept.beat ?? (kept.live ? kept.stage : 0), set: { ...save.set, ...kept.set } }; payUp(save); }
if (kept?.v === 2) tenUp(save, kept);
function tenUp(b, x) { if (x.levels !== LEVELS && b.clears > 0) b.best = LEVELS - 2; b.best = Math.min(b.best, LEVELS - 2); b.levels = LEVELS; }
function payUp(b) { if (b.run > 0) { b.bank += b.run; b.won = (b.won || 0) + b.run; } b.run = 0; b.won = b.won || 0; return b; }
function oneDeck(b, kept) {
  if (Number.isInteger(kept?.box)) { b.cur = 0; return b; }
  const n = b.decks.length, at = b.duel ? b.duel.d : b.cur || 0;
  if (kept?.spots) for (let i = 0; i < n - 1; i++) b.back = (b.back || 0) + 10 + 5 * i;
  b.bank += b.back || 0;
  b.decks = [b.decks[at]?.length ? b.decks[at] : b.decks.slice().sort((x, y) => y.length - x.length)[0] || []];
  b.cur = 0;
  if (b.duel) b.duel.d = 0;
  b.box = 0; b.hold = []; delete b.spots;
  return b;
}
function found(b, had = [], glossy = []) {
  const p = b.duel?.s.p[0], all = [...Object.keys(b.own), ...b.fresh, ...(p ? [...p.deck, ...p.hand, ...p.used, ...p.torn] : [])], uniq = a => [...new Set(a.map(base))].filter(i => byId[i]);
  b.shiny = uniq([...glossy, ...all.filter(i => byId[i]?.shiny)]);
  b.dex = uniq([...had, ...b.shiny, ...all]);
  return b;
}
const share = k => Math.floor(save[k].length / Sim.CARDS.length * 100);
const SORTS = { ink: 'Element', name: 'A to Z', rare: 'Rarity' };
const rung = Object.keys(INKS);
const sorted = a => {
  const by = (x, y) => byId[x.id].n.localeCompare(byId[y.id].n), r = c => 'RUC'.indexOf(c.r), k = save.set.sort;
  return k === 'name' ? a.slice().sort(by) : k === 'rare' ? a.slice().sort((x, y) => r(x) - r(y) || by(x, y)) : a.slice().sort((x, y) => rung.indexOf(x.ink) - rung.indexOf(y.ink));
};
const drop = (k, t, now, all) => `<label class="drop"><small>${t}</small><select id="o-${k}" data-drop="${k}">${all.map(([v, n]) => `<option value="${v}" ${v === now ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
const sorter = (show = '') => `<div class="drops" role="group" aria-label="Filter and sort cards">${show}${drop('elem', 'Element', elem, [['all', 'All'], ...Object.keys(INKS).map(k => [k, INKS[k].name])])}${drop('rare', 'Rarity', rare, [['all', 'All'], ...Object.entries(RARITY).map(([k, n]) => [k, n[0].toUpperCase() + n.slice(1)])])}${drop('sort', 'Sort', save.set.sort || 'ink', Object.entries(SORTS))}</div>`;
if (kept?.v === 2) { oneDeck(save, kept); found(save, kept.dex, kept.shiny); }
save.cur = 0;
const has = id => save.own[id] || 0;
const inDeck = (d, id) => d.reduce((n, x) => n + (x === id), 0);
const likes = (d, id) => d.reduce((n, x) => n + (base(x) === base(id)), 0);
const deck = () => save.decks[save.cur];
const tidy = () => {
  save.decks = save.decks.map(d => d.filter((id, i) => byId[id] && likes(d.slice(0, i), id) < RULES.copies && inDeck(d.slice(0, i), id) < (save.own[id] || 0)));
  save.hold = save.hold.filter((id, i) => byId[id] && i < save.box && inDeck(save.hold.slice(0, i), id) + inDeck(save.decks[0], id) < (save.own[id] || 0));
};
tidy();
const store = () => {
  if (Desk) globalThis.Trophies.check(save);
  if (Desk) return void Desk.save(JSON.stringify(save)).then(ok => { if (!ok) toast("Couldn't write your saved game. Check that your disk isn't full."); });
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {}
};
store();

const boxPrice = () => save.box ? ECON.slot + ECON.slotStep * (save.box - ECON.boxSize) : ECON.box;
const cap = () => !save.live ? RULES.deck : Sim.need(save.stage);
const ready = d => d.length === cap();
const legal = () => Sim.usable(save.own);
const reach = () => legal() + 3 * (save.free + Math.floor(save.bank / ECON.price));
const canShop = () => ECON.packsMidRun || !save.live;
const between = () => save.live && !save.duel;
const locked = () => save.live;
const canEnd = () => between() && !save.dun && (save.stage > 0 || save.mode === 'solo');
const solo = () => save.live && save.mode === 'solo';
const volume = () => solo() ? 0 : save.vol;
const place = () => Sim.DUNGEONS[save.stage];
function endRun(why) {
  const e = { why, at: save.beat, coins: save.won, left: legal(), need: cap(), pity: 0, inside: !!save.dun, solo: solo(), name: place()?.name };
  const run = save.decks[0], home = [];
  for (const i of [...save.home, ...run]) if (home.length < RULES.deck && inDeck(home, i) < inDeck(run, i)) home.push(i);
  save.decks[0] = home; save.home = [];
  save.won = 0; save.live = false; save.duel = null; save.dun = null; save.beat = 0; save.stage = 0; save.runs++; save.route = Sim.route(rnd);
  if (why === 'clear') { save.vol++; save.clears++; save.fin = { ...save.tale, coins: e.coins, vol: save.vol, team: starTeam(run) }; } else if (why === 'lost' && !e.solo) save.vol = 0;
  if (e.left < RULES.deck) { e.pity = ECON.pity; save.free += ECON.pity; }
  store();
  return e;
}
const starTeam = run => {
  const seen = new Set;
  return [...run].sort((a, b) => 'RUC'.indexOf(byId[a].r) - 'RUC'.indexOf(byId[b].r)).filter(i => !seen.has(byId[i].c) && seen.add(byId[i].c)).slice(0, 3);
};
function checkRun() {
  if (!save.duel && save.live && save.dun) return deck().length || loose().length || save.hold.length ? null : endRun('short');
  if (save.duel || (save.live ? legal() : reach()) >= cap()) return null;
  if (save.live) return endRun('short');
  while (reach() < RULES.deck) save.free++;
  store();
  return null;
}
const rivalOf = id => RIVALS.find(r => r.id === id);
const foe = lv => rivalOf(save.route[lv]);
function setRoute(b, x) {
  const fresh = Sim.route(rnd);
  b.route = Array.isArray(x.route) ? fresh.map((id, i) => rivalOf(x.route[i])?.lv === i ? x.route[i] : id) : fresh;
  if (b.live && b.duel && rivalOf(b.duel.r).lv === b.stage) b.route[b.stage] = b.duel.r;
}
if (kept?.v === 2) { setRoute(save, kept); save.met = goodMet(kept); save.tale = goodTale(kept); save.fin = goodFin(kept.fin); }
function goodTale(x) {
  const t = newTale(), y = x.tale && typeof x.tale === 'object' ? x.tale : null;
  for (const k of Object.keys(t)) if (Number.isInteger(y?.[k]) && y[k] >= 0 && y[k] < 1e7) t[k] = y[k];
  if (y ? y.part === true : x.live === true) { t.part = true; if (!y) t.won = Number.isInteger(x.beat) && x.beat > 0 && x.beat <= LEVELS ? x.beat : 0; }
  return t;
}
function goodFin(x) {
  if (!x || typeof x !== 'object') return null;
  const n = k => Number.isInteger(x[k]) && x[k] >= 0 && x[k] < 1e7 ? x[k] : 0;
  return { ...goodTale({ tale: x }), coins: n('coins'), vol: n('vol'), team: Array.isArray(x.team) ? x.team.filter(i => typeof i === 'string' && byId[i]).slice(0, 3) : [] };
}
function goodMet(x) {
  const m = {}, n = k => Number.isInteger(k) && k >= 0 && k < 1e6 ? k : 0;
  if (x.met && typeof x.met === 'object') { for (const r of RIVALS) { const a = Object.hasOwn(x.met, r.id) && x.met[r.id]; if (Array.isArray(a)) m[r.id] = [n(a[0]), n(a[1])]; } }
  else if (x.live && x.mode !== 'solo' && Array.isArray(x.route)) x.route.slice(0, x.stage).forEach(id => { if (rivalOf(id)) m[id] = [1, 0]; });
  return m;
}

let arena, screen = '', duel = null;

const stub = () => {
  const box = $('#fallback'), im = $$('img', box), z = async () => {};
  box.hidden = false; $('#arena').hidden = true;
  return { scene: async n => { box.style.background = Art.SCENES[n].page; }, pop: async (s, k, v) => { im[s].src = await Art.flat(k, v); im[s].hidden = false; }, fold: async s => { im[s].hidden = true; }, fall: z, windup: z, lunge: z, back: z, react: z, cheer: z, burst: z, point: s => { const b = im[s].getBoundingClientRect(); return [b.x + b.width / 2, b.y]; }, lift() {}, setSpeed() {}, setCalm() {}, wait: ms => new Promise(r => setTimeout(r, ms / save.set.speed)) };
};

const TAB = {
  F: '<path d="M3 8 L39 36 L3 64Z" fill="#d8432b" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M8 18 L30 36 L8 36Z" fill="#ff8a63"/>',
  G: '<path d="M3 5 H19 Q29 8 29 18 V54 Q29 64 19 67 H3Z" fill="#33556f" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M10 15 H16 Q20 17 20 22 V50 Q20 55 16 57 H10Z" fill="#7fa3bd"/>',
  '.': '<circle cx="15" cy="36" r="5" fill="#fffaf0" stroke="#cdbfa8" stroke-width="3"/>'
};
const tab = k => `<svg viewBox="0 0 40 72">${TAB[k]}</svg>`;
const tabs = z => [...z].map(tab).join('');
const inky = s => s.replace(/\{(\w)\}/g, (_, k) => Art.ink(k, 18));
const words = c => Sim.text(c).map(f => `<p${f.added ? ' class="add"' : ''}><b>${f.lead}${f.cost ? ' ' + f.cost.map(k => Art.ink(k, 18)).join('') : ''}:</b> ${inky(f.body)}</p>`).join('');
const versus = k => { const { strong, weak } = Sim.matchup(k), n = x => `${Art.ink(x, 18)}<b>${INKS[x].name}</b>`; return strong === weak ? `${n(k)} and ${n(strong)} deal double damage to each other.` : `Double damage to ${n(strong)}, half from it. Half damage to ${n(weak)}, double from it.`; };
const versusText = k => versus(k).replace(/<svg.*?<\/svg>|<\/?b>/g, '');
const BADGE = {
  b: '<path d="M2 4 L42 20.500 L2 37Z" fill="#d8402b" stroke="#fffaf0" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/><path d="M4 7 L36 20.300 L4 18Z" fill="#ff7d5e" opacity=".55"/>',
  s: '<path d="M16 7 H2 M12 20 H-3 M16 33 H2" fill="none" stroke="#1f6f8f" stroke-width="4" stroke-linecap="round"/><circle cx="22" cy="20" r="16" fill="#1f6f8f" stroke="#fffaf0" stroke-width="2.6"/><path d="M12.500 11.500 A13 13 0 0 1 31.500 11.500" fill="none" stroke="#7fcbe6" stroke-width="2.400" stroke-linecap="round"/>'
};
const badge = (k, n = '', up) => `<svg class="bdg ${up ? 'plus' : ''}" viewBox="-5 0 46 41" aria-hidden="true">${BADGE[k]}<text x="${k === 'b' ? 13 : 22}" y="28" text-anchor="middle">${n}</text></svg>`;
const plain = c => `${c.shiny ? 'Shiny ' : ''}${c.n}, ${c.up ? `${plural(c.up.n, 'upgrade')}, ` : ''}${RARITY[c.r]} ${NAMES[c.c]}, ${INKS[c.ink].name}, Bite ${c.p}, Speed ${c.s}. Rows: ${[...c.z].map(k => ({ F: 'fang', G: 'guard', '.': 'empty' })[k]).join(', ')}. ${Sim.text(c).map(f => f.lead + ': ' + f.body.replace(/\{(\w)\}/g, (_, k) => INKS[k].name + ' ink')).join(' ')} ${versusText(c.ink)}`;
const GEM = {
  C: '<circle cx="12" cy="12" r="7" fill="#8b8175"/>',
  U: '<path d="M12 2 L22 12 L12 22 L2 12Z" fill="#2a7fb8"/>',
  R: '<path d="M12 1 L15.300 8.400 L23 9.200 L17.200 14.500 L18.900 22.400 L12 18.300 L5.100 22.400 L6.800 14.500 L1 9.200 L8.700 8.400Z" fill="#e59a12"/>'
};
const gem = k => `<svg class="gem" viewBox="0 0 24 24" aria-hidden="true"><g stroke="#fffaf0" stroke-width="3" paint-order="stroke" stroke-linejoin="round">${GEM[k]}</g></svg>`;
const COIN = '<svg class="coin" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="17.500" r="14" fill="#a86a08"/><circle cx="16" cy="15" r="14" fill="#f2b632"/><circle cx="16" cy="15" r="10.500" fill="none" stroke="#c98612" stroke-width="2"/><path d="M11 9 H18 L22 13 V21 H11Z" fill="#fffaf0"/><path d="M18 9 V13 H22Z" fill="#a86a08"/></svg>';
const coins = n => `<b class="amt">${COIN}${n}</b>`;
const SCRAP = '<svg class="coin" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 9 L15 4 L17 14 L6 19Z" fill="#7a55b3" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round"/><path d="M17 8 L29 11 L25 21 L15 17Z" fill="#e4572e" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round"/><path d="M7 18 L20 17 L23 28 L10 29Z" fill="#2a7fb8" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round"/></svg>';
const scraps = n => `<b class="amt">${SCRAP}${n}</b>`;
const scrapTag = () => `<span class="purses"><span class="purse panel" aria-label="${plural(save.scraps, 'scrap')}">${SCRAP}<b>${save.scraps}</b><small>scraps</small></span></span>`;
const purseTag = () => `<span class="purses"><span class="purse panel" aria-label="${save.bank} coins banked">${COIN}<b>${save.bank}</b><small>banked</small></span></span>`;
const bankTag = () => `<span class="purses"><span class="purse panel" aria-label="${save.bank} coins banked">${COIN}<b>${save.bank}</b><small>banked</small></span></span>`;
const repurse = () => { const e = $('.purses'); if (e) e.outerHTML = bankTag(); };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const pips = c => c.up ? `<i class="pips" aria-hidden="true">${'<svg viewBox="0 0 24 24"><path d="M12 2 L22 13 H16 V22 H8 V13 H2Z" fill="#fff" stroke="#2f6b27" stroke-width="2.500" stroke-linejoin="round"/></svg>'.repeat(c.up.n)}</i>` : '';
const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0 Q13.500 10.500 24 12 Q13.500 13.500 12 24 Q10.500 13.500 0 12 Q10.500 10.500 12 0Z"/></svg>';
const foil = c => c.shiny ? `<i class="foil" aria-hidden="true">${STAR.repeat(4)}</i>` : '';
function card(id, { side = 'r', tag = 'button', cls = '', attr = '' } = {}) {
  const c = byId[id];
  return `<${tag} class="card ${side} ink-${c.ink} r-${c.r} ${c.up ? 'up' : ''} ${c.shiny ? 'shiny' : ''} ${cls}" data-id="${id}" ${tag === 'button' ? 'type="button"' : ''} aria-label="${plain(c)}" ${attr}>
<div class="stock"><div class="h">${Art.ink(c.ink, 20)}<b>${c.up ? `${c.name}<i>${c.of}</i>` : c.n}</b></div><div class="pic">${foil(c)}<img alt="" data-art="${id}">${pips(c)}</div>
<div class="stat">${NAMES[c.c]}</div>
<div class="tx">${words(c) || '<p><em>No tricks. Just teeth.</em></p>'}</div><div class="ft">${badge('b', c.p, c.up?.b)}${gem(c.r)}${badge('s', c.s, c.up?.s)}</div></div><div class="tabs">${tabs(c.z)}</div></${tag}>`;
}
const back = (tag = 'div') => `<${tag} class="card back"><div class="stock"></div></${tag}>`;
const gleam = new IntersectionObserver(a => { for (const e of a) e.isIntersecting ? e.target.classList.add('on') : (e.target.classList.remove('on'), e.target.isConnected || gleam.unobserve(e.target)); });
function paint(root) {
  for (const k of ['snug', 'tight', 'tiny']) for (const e of $$('.card.up .stock', root).filter(e => e.scrollHeight > e.clientHeight + 1)) e.classList.add(k);
  for (const f of $$('.foil', root)) gleam.observe(f);
  for (const im of $$('img[data-art]', root)) {
    const id = im.dataset.art; im.removeAttribute('data-art');
    Art.flat(byId[id].c, Art.variant(id)).then(u => { im.src = u; });
  }
}
const html = (el, s) => { el.innerHTML = s; paint(el); return el; };
const say = t => { $('#live').textContent = t; };
const click = n => { Sound.wake(); Sound.fx(n); };

function apply() {
  Sound.volume({ music: save.set.music / 100, sfx: save.set.sfx / 100 });
  document.body.classList.toggle('calm', !!save.set.calm);
  arena.setCalm(!!save.set.calm); arena.setSpeed(+save.set.speed);
}

const links = () => { if (Desk) return '<p class="maker">made by Cabal Coffers Gaming</p>'; const l = LINKS.filter(x => /^https:\/\//.test(x.url)); return l.length ? `<nav class="links" aria-label="Links">${l.map(x => `<a class="panel" href="${encodeURI(x.url)}" target="_blank" rel="noopener">${x.name}</a>`).join('')}</nav>` : ''; };
const leave = Desk ? '<button class="btn" data-exit>Quit</button>' : '';
let parade = 0;
let begun = false;
function title() {
  screen = 'title'; duel = null; amount = 1; parade++;
  Sound.play('title');
  const word = 'Dogear Duel';
  html(app, `<main class="title ${begun ? 'home' : ''}"><h1 class="logo" aria-label="${word}">${[...word].map((c, i) => c === ' ' ? '<i></i>' : `<span aria-hidden="true" style="--r:${[-5, 3, -2, 5, -4, 3, 0, -4, 4, -3, 5][i]}deg;--y:${[2, -3, 3, 0, -2, 3, 0, -2, 3, -3, 1][i]}%;--d:${.06 * i}s">${c}</span>`).join('')}</h1>
${begun ? `<div class="foot2">${purseTag()}<nav class="menu"><button class="btn go" data-go="${save.duel ? 'resume' : 'rivals'}">${save.duel ? 'Resume duel' : save.live ? 'Continue run' : 'New run'}</button><button class="btn" data-go="shop">Vending machine${save.free ? `<i class="tick">${save.free} free</i>` : ''}</button><button class="btn" data-go="deck">Collection</button><button class="btn" data-go="set">Settings</button>${leave}</nav></div>` : `<div class="foot2 front"><nav class="menu"><button class="btn go" data-begin>Start</button><button class="btn" data-import>Load</button>${leave}</nav>${links()}</div>`}</main>`);
  arena.lift(innerWidth < 761 && innerHeight > innerWidth ? .07 : .02, 1.12); arena.scene('meadow');
  const me = parade;
  (async () => {
    const order = Sim.shuffle({ rng: Date.now() | 0 }, Art.keys.slice());
    for (let i = 0; screen === 'title' && me === parade; i++) {
      const s = i % 2;
      await arena.fold(s);
      if (screen !== 'title' || me !== parade) return;
      await arena.pop(s, order[i % order.length], Math.floor(i / 20) % 3);
      if (i) await arena.wait(2200);
    }
  })();
}

const portrait = c => Object.keys(byId).find(k => byId[k].c === c);
const kin = r => Object.keys(INKS).filter(k => r.deck.filter(i => byId[i].ink === k).length > 3);
const face1 = (r, scene = r.scene) => `<div class="sc" style="background:${Art.SCENES[scene].sky};--g:${Art.SCENES[scene].page}"><img alt="" data-art="${portrait(r.c)}"></div>`;
const elems = r => `<span class="els" aria-label="${kin(r).map(k => INKS[k].name).join(' and ')} cards">${kin(r).map(k => Art.ink(k, 22)).join('')}</span>`;
let mode = 'run';
const onward = () => save.duel ? GO.resume() : save.dun ? map() : solo() ? enter() : rivals();
function rivals() {
  const e = checkRun();
  if (!save.duel && !e) {
    if (legal() < RULES.deck) { shop(); return toast(`You need ${RULES.deck} cards to start a run.`); }
    if (!ready(deck())) {
      if (save.live) return refill();
      const n = deck().length; pack = 'deck'; builder(); return toast(`Your deck has ${n} of ${RULES.deck} cards. Fill it to start a run.`);
    }
  }
  screen = 'rivals'; parade++;
  Sound.play('title');
  const one = !save.live && mode === 'solo';
  const list = save.route.map(rivalOf).map((r, i) => {
      const D = Sim.DUNGEONS[i], open = i <= save.best, on = one ? open : i === save.stage, done = !one && i < save.stage, vol = one ? 0 : save.vol;
      return `<button class="rv panel ${on && !one ? 'next' : ''}" data-enter="${one ? i : 'run'}" ${on ? '' : 'disabled'}>${face1(r, D.scene)}<div class="bd"><h3>${D.name}</h3><p>${r.name} ${elems(r)}</p><p>${Sim.life(i)} HP each, ${Sim.need(i)} cards</p>${done ? '' : `<p class="pay">${one && i === LEVELS - 1 ? 'Full run only' : one && !open ? `Locked. Clear ${Sim.DUNGEONS[i - 1].name} in a full run.` : `Pays ${coins(Sim.reward(i, vol, one ? 'solo' : 'run'))}`}</p>`}</div>${done ? '<span class="dn">Cleared</span>' : on && !one ? '<span class="dn up">Enter</span>' : ''}</button>`;
    });
  html(app, `<main class="page"><div class="wrap"><div class="hd solo"><h2>${save.live ? 'Full run' : 'New run'}</h2>${canEnd() ? '<button class="btn" data-end>End run</button>' : ''}<button class="btn" data-go="title">Main menu</button></div>
${save.live ? '' : `<div class="tabs2" role="group" aria-label="Kind of run">${[['run', 'Full run'], ['solo', 'One dungeon']].map(([k, t]) => `<button class="chip" id="m-${k}" data-mode="${k}" aria-pressed="${mode === k}">${t}</button>`).join('')}</div>`}
<p class="note">${one ? 'Pick one dungeon. It pays half, with more traps and more chests.' : `All ten in a row, until you lose or quit. Pays the most, with fewer traps and fewer chests.${save.vol ? ` Volume ${save.vol + 1}: rivals have rarer cards, play better, and pay more.` : ''}`}</p>
<div class="rivals">${list.join('')}</div></div></main>`);
  $('.rv.next')?.scrollIntoView({ block: 'nearest' });
  if (e) runOver(e);
}
function enter(to = '') {
  modal.innerHTML = '';
  if (save.duel || save.dun) return onward();
  if (!save.live) {
    const lv = to === 'run' || to === '' ? 0 : +to;
    if (lv > save.best || !(lv in Sim.DUNGEONS)) return rivals();
    if (!ready(deck()) || legal() < RULES.deck) return rivals();
    if (legal() < Sim.need(lv)) return toast(`${Sim.DUNGEONS[lv].name} needs ${Sim.need(lv)} cards. You have ${legal()} you can use.`);
    Object.assign(save, { home: deck().slice(), live: true, mode: to === 'run' || to === '' ? 'run' : 'solo', stage: lv, beat: 0, won: 0, tale: newTale() });
    store();
  }
  const e = checkRun();
  if (e) { rivals(); return runOver(e); }
  if (!ready(deck())) return refill();
  save.dun = { ...Sim.dungeon(save.mode, rnd), at: [], fought: false, now: null };
  store(); Sound.fx('good'); map();
}
const TRAP = '<path d="M4 30 Q20 44 36 30 L33 24 L28 30 L24 23 L20 30 L16 23 L12 30 L7 24Z" fill="#5a4a5a" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round" paint-order="stroke"/><path d="M4 12 Q20 -2 36 12 L33 18 L28 12 L24 19 L20 12 L16 19 L12 12 L7 18Z" fill="#d8432b" stroke="#fffaf0" stroke-width="2" stroke-linejoin="round" paint-order="stroke"/>';
const DUEL = '<path d="M3 6 L19 20 L3 34Z" fill="#d8432b" stroke="#fffaf0" stroke-width="2.500" stroke-linejoin="round" paint-order="stroke"/><path d="M37 6 L21 20 L37 34Z" fill="#1f6f8f" stroke="#fffaf0" stroke-width="2.500" stroke-linejoin="round" paint-order="stroke"/>';
const STEPS = '<path d="M14 23 C9 23 8 16 11 11 C14 7 18 10 18 15 C18 20 17 23 14 23Z M11 26 H17 V29 Q14 32 11 29Z M27 30 C22 30 21 23 24 18 C27 14 31 17 31 22 C31 27 30 30 27 30Z M24 33 H30 V35 Q27 38 24 35Z" fill="#8b7f8b"/>';
const PICKS = '<rect x="7" y="9" width="17" height="24" rx="3" fill="#7a55b3" stroke="#fffaf0" stroke-width="2.500" transform="rotate(-9 15 21)"/><rect x="16" y="8" width="17" height="24" rx="3" fill="#f2b632" stroke="#fffaf0" stroke-width="2.500" transform="rotate(8 24 20)"/><path d="M25 13 L30 20 L24 27 L19 19Z" fill="#fffaf0"/>';
const chest = open => `<svg class="chest" viewBox="0 0 120 104" aria-hidden="true"><ellipse cx="60" cy="97" rx="52" ry="6" fill="#2b2230" opacity=".18"/>${open ? '<path d="M14 40 L24 10 Q26 5 32 5 H88 Q94 5 96 10 L106 40Z" fill="#7d3f1d"/><path d="M24 36 L31 14 H89 L96 36Z" fill="#4b2413"/><path d="M60 -2 L66 22 L88 12 L76 32 H44 L32 12 L54 22Z" fill="#ffd45e"/><ellipse cx="60" cy="42" rx="44" ry="10" fill="#f2b632"/>' : '<path d="M12 44 V28 Q12 12 28 12 H92 Q108 12 108 28 V44Z" fill="#a85a2a"/><path d="M12 32 H108 V44 H12Z" fill="#8a4520"/>'}<path d="M10 44 H110 V88 Q110 95 103 95 H17 Q10 95 10 88Z" fill="#a85a2a"/><path d="M10 44 H110 V56 H10Z" fill="#c9783c"/><path d="M22 44 H34 V95 H22Z M86 44 H98 V95 H86Z" fill="#f2b632"/><path d="M50 44 H70 V64 Q60 74 50 64Z" fill="#f2b632"/><circle cx="60" cy="56" r="4.500" fill="#4b2413"/></svg>`;
const ico = k => k === 'c' ? COIN : k === 's' ? SCRAP : `<svg viewBox="0 0 40 40" aria-hidden="true">${k === 'k' ? PICKS : k === 'f' ? DUEL : k === 'e' ? STEPS : TRAP}</svg>`;
const ROOM = { c: 'Coins', s: 'Scraps', k: 'Card chest', g: 'Trap', h: 'Trap', x: 'Trap', f: 'Rival', e: 'Empty' };
const QUIET = ['Nothing here but dust.', 'A blank page. You catch your breath.', 'Someone was here. They left crumbs.', 'Only the sound of pages turning.'];
function map() {
  if (!save.dun) return rivals();
  if (save.duel) return GO.resume();
  const over = checkRun();
  if (over) { rivals(); return runOver(over); }
  screen = 'map'; parade++; duel = null;
  Sound.play('title');
  const d = save.dun, n = d.at.length, D = place(), boss = foe(save.stage), S = Art.SCENES[D.scene], gap = cap() - deck().length, ways = d.now ? [] : Sim.doors(d), end = n === Sim.DUN.rows && (!d.now || d.now.k === 'end');
  const X = [18, 50, 82], Y = i => 81 - i * 18, here = n ? [X[d.at[n - 1]], Y(n - 1)] : [50, 97];
  const line = (a, b, c) => `<path class="${c}" d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}"/>`, trail = [[50, 97], ...d.at.map((c, i) => [X[c], Y(i)])];
  html(app, `<main class="page map" style="--sky:${S.sky};--g:${S.page}"><div class="wrap"><div class="hd solo"><h2>${D.name}</h2><button class="btn" data-go="title">Main menu</button></div>
<div class="trail" role="group" aria-label="Paths"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${trail.slice(1).map((p, i) => line(trail[i], p, 'been')).join('')}${ways.map(c => line(here, [X[c], Y(n)], 'may')).join('')}${end ? line(here, [50, 9], 'may') : ''}</svg>
<button class="gate panel ${end ? 'way' : ''}" style="left:50%;top:9%" data-face id="gate" ${end ? '' : 'disabled'}>${face1(boss, D.scene)}<span><b>${boss.name}</b><small>${Sim.life(boss.lv)} HP each, pays ${coins(Sim.reward(save.stage, volume(), save.mode))}</small></span></button>
${d.rooms.map((r, i) => [0, 1, 2].map(c => {
    const at = `style="left:${X[c]}%;top:${Y(i)}%"`, k = r[c];
    if (d.at[i] === c) return `<span class="spot been ${i === n - 1 ? 'here' : ''}" ${at} role="img" aria-label="${ROOM[k]}${i === n - 1 ? ', you are here' : ''}">${ico(k)}</span>`;
    return i === n && ways.includes(c) ? `<button class="spot way" ${at} data-step="${c}" id="w-${c}" aria-label="Take the ${['left', 'middle', 'right'][c]} path">?</button>` : `<i class="spot fog" ${at}></i>`;
  }).join('')).join('')}
<span class="spot start ${n ? '' : 'here'}" style="left:50%;top:97%" role="img" aria-label="Entrance"></span></div>
<div class="under panel"><p><b>${end ? `${boss.name} guards the way out.` : n ? 'Pick your next path.' : 'Pick a path.'}</b><span>Deck ${deck().length} of ${cap()}</span></p><div class="two">${end ? `<button class="btn go" data-face id="fight">Fight ${boss.name}</button>` : ''}${gap > 0 ? '<button class="btn" data-go="refill" id="fillup">Fill deck</button>' : ''}<button class="btn" data-go="deck">Collection</button></div></div></div></main>`);
  if (d.now && d.now.k !== 'end') event();
}
function step(c) {
  const d = save.dun;
  if (!d || d.now || !Sim.doors(d).includes(c)) return click('no');
  const row = d.at.length, has = id => save.own[id] > 0;
  let k = d.rooms[row][c];
  if (k === 'f' && d.fought) k = 'e';
  if (k === 'x' && deck().length < 2) k = 'e';
  if (k === 'g' && !save.bank) k = save.scraps ? 'h' : 'e';
  if (k === 'h' && !save.scraps) k = save.bank ? 'g' : 'e';
  d.rooms[row] = d.rooms[row].slice(0, c) + k + d.rooms[row].slice(c + 1);
  d.at.push(c);
  const e = d.now = { k };
  if ('csgh'.includes(k)) e.n = Sim.loot(k, save.stage, save.mode, rnd);
  if (k === 'c') { save.bank += e.n; save.won += e.n; }
  if (k === 's') save.scraps += e.n;
  if (k === 'g') { e.n = Math.min(e.n, save.bank); save.bank -= e.n; }
  if (k === 'h') { e.n = Math.min(e.n, save.scraps); save.scraps -= e.n; }
  if (k === 'k') e.ids = Sim.polish(Sim.pack(rnd), rnd);
  if (k === 'x') e.ids = Sim.shuffle({ rng: (rnd() * 2 ** 31) | 0 }, [...new Set(deck().filter(has))]).slice(0, Sim.DUN.choose);
  if (k === 'f') { const a = Sim.foes(save.stage).filter(r => r.id !== save.route[save.stage]); e.r = a[Math.floor(rnd() * a.length)].id; d.fought = true; }
  if (k === 'e') e.n = Math.floor(rnd() * QUIET.length);
  store();
  click({ c: 'coin', s: 'good', k: 'good', f: 'bad', e: 'fold' }[k] || 'bad');
  map();
}
let marked = -1;
function event() {
  const e = save.dun.now, on = t => `<div class="menu"><button class="btn go" data-on>${t}</button></div>`, box = s => { open(`<div class="res find">${s}</div>`); modal.dataset.lock = 1; };
  marked = -1;
  if (e.k === 'c' || e.k === 's') return box(`<h2>A chest!</h2>${chest(true)}<div class="earn">${e.k === 'c' ? COIN : SCRAP}<b>+${e.n}</b></div><p>${e.k === 'c' ? `${plural(e.n, 'coin')}, straight to your bank.` : `${plural(e.n, 'scrap')} for upgrades.`}</p>${on('Take it')}`);
  if (e.k === 'g' || e.k === 'h') return box(`<h2>A trap!</h2><svg class="snap" viewBox="0 -4 40 48" aria-hidden="true">${TRAP}</svg><div class="earn less">${e.k === 'g' ? COIN : SCRAP}<b>&minus;${e.n}</b></div><p>You dropped ${plural(e.n, e.k === 'g' ? 'coin' : 'scrap')} getting out.</p>${on('Go on')}`);
  if (e.k === 'e') return box(`<h2>All quiet</h2><p>${QUIET[e.n % QUIET.length]}</p>${on('Go on')}`);
  if (e.k === 'f') {
    const r = rivalOf(e.r), n = deck().length;
    return box(`<h2>${r.name} blocks the way</h2><div class="nxt">${face1(r)}<div><p><b>${r.title[0].toUpperCase() + r.title.slice(1)}</b></p><p>${Sim.life(r.lv)} HP each ${elems(r)}</p><p>Pays ${coins(Sim.reward(save.stage, volume(), save.mode, true))}</p></div><div class="stake"><b>${n}</b><small>of ${cap()} cards</small></div></div><p>If you lose, the run ends.</p><div class="menu">${n ? '<button class="btn go" data-face>Fight</button>' : ''}${n < cap() ? '<button class="btn" data-go="refill">Fill deck</button>' : ''}</div>`);
  }
  if (e.k === 'k') {
    open(`<div class="res rip"><h2>Card chest</h2><p class="found">Three cards, face down. Pick one.</p><div class="pulls three">${e.ids.map((id, i) => `<div class="pull" style="--i:${i}"><button class="turn" data-grab="${i}" aria-label="Pick card ${i + 1}">${back('span')}</button></div>`).join('')}</div><div class="menu"><button class="btn go" data-on disabled>Go on</button></div></div>`);
    $('.dlg', modal).classList.add('wide'); modal.dataset.lock = 1;
    return;
  }
  if (!(e.ids = e.ids.filter(i => deck().includes(i))).length) return moveOn();
  open(`<div class="res rip"><h2>Shredder trap!</h2><p>Pick one card from your deck to lose for good.</p><div class="pulls three">${e.ids.map((id, i) => `<div class="pull up g-${byId[id].r}" style="--i:${i}">${card(id, { attr: `data-mark="${i}" aria-pressed="false"` })}</div>`).join('')}</div><div class="menu"><button class="btn go" data-settle disabled>Shred this card</button></div></div>`);
  $('.dlg', modal).classList.add('wide'); modal.dataset.lock = 1;
}
function mark(i) {
  if (!save.dun?.now?.ids?.[i] || $('.shr', modal)) return;
  marked = i; click('tick');
  $$('.pull', modal).forEach((p, j) => { p.classList.toggle('on', j === i); $('.card', p).setAttribute('aria-pressed', j === i); });
  $('[data-settle]').disabled = false;
}
async function grab(i) {
  const d = save.dun, e = d?.now, id = e?.k === 'k' && e.ids[i];
  if (!id) return;
  const spots = $$('.pull', modal), n = byId[id], all = e.ids, fit = !ready(deck()) && likes(deck(), id) < RULES.copies;
  save.own[id] = (save.own[id] || 0) + 1;
  if (!save.dex.includes(base(id))) save.dex.push(base(id));
  if (n.shiny && !save.shiny.includes(base(id))) save.shiny.push(base(id));
  const first = bulk(id) === 1;
  if (first) save.fresh = [...save.fresh, id].slice(-24);
  if (fit) deck().push(id);
  d.now = null; store();
  $$('.turn', modal).forEach(b => { b.disabled = true; });
  const flip = (k, cls) => { html(spots[k], card(all[k], { tag: 'div' })); spots[k].classList.add('up', 'g-' + byId[all[k]].r, cls); };
  flip(i, 'got'); click(n.shiny ? 'shiny' : n.r === 'R' ? 'rare' : n.r === 'U' ? 'good' : 'flip');
  $('.found').innerHTML = `<b>${n.n}</b> is in your ${fit ? 'deck' : 'collection'}${first ? ', and it\'s new' : ''}.`;
  say(`${$('.found').textContent} ${plain(n)}`);
  await arena.wait(900);
  if (!spots[i].isConnected) return;
  Sound.fx('flip'); all.forEach((x, k) => k !== i && flip(k, 'miss'));
  const go = $('[data-on]'); go.disabled = false; go.focus({ preventScroll: true });
}
async function choose() {
  const d = save.dun, e = d?.now, id = e?.ids?.[marked];
  if (!id || e.k !== 'x') return click('no');
  const slotAt = $$('.pull', modal)[marked], n = byId[id];
  if (--save.own[id] < 1) delete save.own[id];
  deck().splice(deck().lastIndexOf(id), 1);
  save.tale.lost++;
  d.now = null; store();
  $('[data-settle]').disabled = true;
  click('grind'); shredder(slotAt); say(`${n.n} was shredded.`);
  await arena.wait(1900);
  if (!slotAt.isConnected) return;
  delete modal.dataset.lock; modal.innerHTML = ''; map();
}
function moveOn() {
  if (save.dun?.now && save.dun.now.k !== 'f') save.dun.now = null;
  store(); delete modal.dataset.lock; modal.innerHTML = ''; onward();
}
function face() {
  const d = save.dun;
  if (!d) return onward();
  delete modal.dataset.lock; modal.innerHTML = '';
  if (save.duel) return GO.resume();
  const mid = d.now?.k === 'f';
  if (!mid && d.at.length < Sim.DUN.rows) return map();
  if (!deck().length) { refill(); return toast('Your deck is empty.'); }
  if (!mid) d.now = { k: 'end' };
  const r = mid ? rivalOf(d.now.r) : foe(save.stage), v = volume();
  begin(r, Sim.create({ seed: (rnd() * 2 ** 31) | 0, a: deck(), b: Sim.rivalDeck(r, v), hpA: Sim.life(r.lv), hpB: Sim.life(r.lv) }), true);
}
function stopRun(sure) {
  if (!canEnd()) return;
  if (solo() && !save.beat) { click('tick'); endRun('end'); mode = 'solo'; return rivals(); }
  if (!sure) { click('tick'); return open(`<h2>End this run?</h2><p>You keep your coins and cards. The next full run starts again at the first dungeon.</p><div class="menu"><button class="btn go" data-close>Keep going</button><button class="btn" data-end="yes">End run</button></div>`); }
  click('coin'); const e = endRun('end'); rivals(); runOver(e);
}
function endText(e) {
  const beat = e.at ? `You cleared ${plural(e.at, 'dungeon')}. ` : '';
  const kept = e.coins ? `You keep the ${plural(e.coins, 'coin')} you found and won.` : '';
  const t = {
    lost: `${beat}${kept || 'You only earn coins for wins.'}`,
    short: `${beat}${e.inside ? 'You have no cards left to fight with.' : `The next dungeon needs a ${e.need}-card deck, and you have ${plural(e.left, 'usable card')}.`} ${kept}`,
    end: `${beat}${kept}`,
    solo: `You cleared ${e.name}. ${kept}`,
    clear: 'You cleared all ten dungeons.'
  }[e.why];
  return `<p>${t}</p>${e.pity ? `<p>You can't fill a ${RULES.deck}-card deck, so you get <b>${e.pity} free packs</b>. They are in the vending machine on the main menu.</p>` : `<p>Your ${plural(e.left, 'usable card')} carry over to the next run.</p>`}`;
}
const endMenu = e => e?.why === 'clear' ? '<div class="menu"><button class="btn go" data-fin="0">Continue</button></div>' : `<div class="menu">${save.free ? '<button class="btn go" data-go="title">Main menu</button>' : '<button class="btn go" data-go="rivals">New run</button><button class="btn" data-go="deck">Edit deck</button><button class="btn" data-go="title">Main menu</button>'}</div>`;
function runOver(e) {
  modal.dataset.lock = 1;
  open(`<div class="res" style="margin:auto"><h2>${{ end: 'Run ended', clear: 'The book is open', solo: 'Dungeon cleared' }[e.why] || 'Run over'}</h2>${endText(e)}${endMenu(e)}</div>`);
}

let filt = 'all', elem = 'all', rare = 'all', pack = 'deck';
const holding = () => pack === 'hold' && save.box > 0;
const target = () => holding() ? save.hold : deck();
const used = id => inDeck(save.decks[0], id) + inDeck(save.hold, id);
const bulk = id => Sim.owned(save.own)[base(id)] || 0;
const why = id => { const n = save.own[id] || 0; return save.duel ? 'Finish your duel first' : bulk(id) < 2 ? 'Your only copy' : n <= used(id) ? (n > 1 ? 'All copies are packed' : 'Packed') : bulk(id) <= RULES.copies && legal() <= RULES.deck ? `You need ${RULES.deck} cards` : ''; };
const spare = id => save.own[id] > 0 && !why(id);
const pay = id => ECON.scrap[byId[id].r];
const extra = id => id === base(id) ? Math.max(0, Math.min(save.own[id] - used(id), bulk(id) - RULES.copies)) : 0;
const over = () => Object.keys(save.own).filter(extra);
const overPay = () => over().reduce((n, i) => n + extra(i) * pay(i), 0);
const overBtn = () => !save.duel && overPay() ? `<button class="btn" data-over id="over">Shred extras past ${RULES.copies}, get ${scraps(overPay())}</button>` : '';
function entry(id) {
  const c = byId[id], own = save.own[id] || 0, t = target(), n = inDeck(t, id), away = used(id) - n, shut = locked(), room = !shut && used(id) < has(id) && (holding() || likes(t, id) < RULES.copies);
  return `<div class="own">${card(id, { cls: (n ? 'in' : '') + (save.fresh.includes(id) ? ' new' : ''), attr: `data-look="${id}" id="g-${id}"` })}
<div class="ct"><button data-cut="${id}" id="c-${id}" aria-label="Take out ${c.n}" ${n && !shut ? '' : 'disabled'}>&minus;</button><span><b>${n}</b> in ${holding() ? 'box' : 'deck'}<small>${away ? `${away} in ${holding() ? 'deck' : 'box'}` : `Own ${own}`}</small></span><button data-put="${id}" id="p-${id}" aria-label="Add ${c.n}" ${room ? '' : 'disabled'}>+</button></div>
${`<button class="sh ${(c.up?.n || 0) >= ECON.ups ? 'done' : 'upg'}" data-up="${id}" id="u-${id}">${(c.up?.n || 0) >= ECON.ups ? 'Fully upgraded' : 'Upgrade'}</button>`}${bulk(id) > 1 ? `<button class="sh" data-shred="${id}" id="s-${id}" ${spare(id) ? '' : 'disabled'} aria-label="Shred one ${c.n} for ${plural(pay(id), 'scrap')}">${spare(id) ? `Shred one, get ${scraps(pay(id))}` : why(id)}</button>` : ''}</div>`;
}
const mine = c => Object.keys(save.own).filter(i => base(i) === c.id).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));

const fits = c => (elem === 'all' || c.ink === elem) && (rare === 'all' || c.r === rare);
function builder() {
  screen = 'deck'; parade++;
  const d = target(), max = holding() ? save.box : cap(), shut = locked();
  const list = sorted(Sim.CARDS).filter(c => fits(c) && (filt !== 'in' || likes(d, c.id)) && (filt !== 'dup' || bulk(c.id) > 1)).flatMap(c => { const m = mine(c); return m.filter(i => filt === 'in' ? d.includes(i) : filt === 'up' || filt === 'shiny' ? byId[i][filt] : true); });
  const y = $('.page')?.scrollTop || 0, kinds = Object.keys(Sim.owned(save.own)).length;
  const cnt = k => d.filter(i => byId[i].ink === k).length;
  const rows = Sim.CARDS.slice().sort((x, y) => rung.indexOf(x.ink) - rung.indexOf(y.ink)).flatMap(c => [...new Set(d.filter(i => base(i) === c.id))]).map(i => byId[i]);
  html(app, `<main class="page"><div class="wrap"><div class="hd solo"><h2>Collection</h2>${scrapTag()}${between() ? '<button class="btn go" data-go="rivals">Done</button>' : '<button class="btn" data-go="title">Main menu</button>'}</div>
<div class="tabs2 dexes"><button class="chip" data-go="dex">Card Dex<small>${share('dex')}%</small></button><button class="chip" data-go="foes">Rival Dex<small>${faced()}%</small></button></div>
<div class="build"><div>${sorter(drop('filt', 'Show', filt, [['all', 'All'], ['in', holding() ? 'In reserve' : 'In deck'], ['dup', 'Duplicates'], ['up', 'Upgraded'], ['shiny', 'Shiny']]))}
${list.length ? '' : `<p class="note">${elem !== 'all' || rare !== 'all' ? 'No cards match. Try another element or rarity.' : filt === 'shiny' ? 'No shiny cards yet. They turn up in booster packs.' : filt === 'up' ? 'No upgrades yet. Shred duplicates for scraps, then upgrade a card.' : filt === 'dup' ? 'No duplicates yet. Booster packs can hold cards you already own.' : 'No cards here yet.'}</p>`}
<div class="grid">${list.map(entry).join('')}</div></div>
<aside class="side panel"><h3><span>${holding() ? 'Reserve box' : 'Active deck'}</span><span style="${d.length === max || holding() ? '' : 'color:var(--red)'}">${d.length} of ${max}</span></h3>
<div class="spots">${`<button class="chip" id="k-deck" data-pack="deck" aria-pressed="${!holding()}">Active deck</button>${save.box ? `<button class="chip" id="k-hold" data-pack="hold" aria-pressed="${holding()}">Reserve<small>${save.hold.length}/${save.box}</small></button>` : `<button class="chip lock" id="box" data-box aria-label="Buy the reserve box for ${boxPrice()} coins" ${shut ? 'disabled' : ''}>Reserve ${coins(boxPrice())}</button>`}`}</div>
${shut ? `<p class="lockd">Locked during a run. You can still upgrade cards.</p>` : ''}
<div class="list ${holding() ? 'hold' : ''}">${rows.map(c => `<button ${c.up ? 'class="long" ' : ''}data-cut="${c.id}" id="l-${c.id}" ${shut ? 'disabled' : ''} aria-label="Take out one ${c.n}">${Art.ink(c.ink, 17)}<span>${c.shiny ? STAR : ''}${c.n}</span>${gem(c.r)}${inDeck(d, c.id) > 1 ? `<small>x${inDeck(d, c.id)}</small>` : ''}</button>`).join('')}</div>
<p class="facts">${holding() ? 'Between duels, you pick which of these cards fill your deck.' : ''} ${`You own ${plural(Object.values(save.own).reduce((a, b) => a + b, 0), 'card')}, ${kinds} different.`} ${`Up to ${RULES.copies} copies of a card. Fewer elements means more bursts.`}</p>
<div class="two">${shut ? '' : `${holding() ? (save.box < BOXMAX ? `<button class="btn" data-box id="box">+1 space ${coins(boxPrice())}</button>` : '') : '<button class="btn" data-auto id="auto">Fill for me</button>'}<button class="btn" data-clear id="clear">Clear</button>`}${overBtn()}</div></aside></div></div></main>`);
  $('.page').scrollTop = y;
}
const loose = () => Object.keys(save.own).flatMap(i => likes(deck(), i) < RULES.copies ? Array(Math.max(0, save.own[i] - used(i))).fill(i) : []);
let added = [];
function refill() {
  if (!between()) return rivals();
  const e = checkRun();
  if (e) { rivals(); return runOver(e); }
  if (screen !== 'refill') added = [];
  screen = 'refill'; parade++;
  const d = deck(), gap = cap() - d.length, y = $('.page')?.scrollTop || 0, any = loose().length, full = !gap;
  html(app, `<main class="page"><div class="wrap"><div class="hd solo"><h2>Fill your deck</h2>${canEnd() ? '<button class="btn" data-end>End run</button>' : ''}<button class="btn" data-go="title">Main menu</button></div>
<section class="panel fill"><h3><span>${full ? 'Your deck is full' : `${plural(gap, 'empty space')}`}</span><span style="${full ? '' : 'color:var(--red)'}">${d.length} of ${cap()}</span></h3>${full ? '' : `<p>${save.dun ? 'You can go on without filling them.' : `${place().name} needs a ${cap()}-card deck.`}</p>`}
${added.length ? `<div class="gone"><div>${added.map(id => `<button data-look="${id}">${Art.ink(byId[id].ink, 17)}${byId[id].n}${gem(byId[id].r)}</button>`).join('')}</div></div>` : ''}
${full ? '<div class="two"><button class="btn go" data-go="rivals" id="onward">Continue</button></div>' : `<div class="two"><button class="btn go" data-lucky="1" id="lucky" ${any ? '' : 'disabled'}>Random card</button>${gap > 1 ? `<button class="btn" data-lucky="${gap}" id="luckyall" ${any ? '' : 'disabled'}>Fill all at random</button>` : ''}</div>${save.dun ? '<button class="btn backto" data-go="rivals" id="onward">Back to the map</button>' : ''}<p class="hint">${any ? 'Random cards come from your collection, and you can\'t swap them.' : 'Your collection has no other card that fits. Use your reserve box.'}</p>`}</section>
<h3 class="rsv">Reserve box${save.box ? ` <small>${save.hold.length} of ${save.box}</small>` : ''}</h3>
${save.hold.length ? '' : `<p class="note">${save.box ? 'Your reserve box is empty. Pack it before your next run.' : `You don't have one yet. Buy it for ${plural(ECON.box, 'coin')} in your Collection between runs, and you can pick the cards that go in here.`}</p>`}
<div class="grid">${save.hold.map((id, i) => `<div class="own">${card(id, { attr: `data-look="${id}" id="h-${i}"` })}<button class="sh upg" data-draft="${i}" id="r-${i}" ${full || likes(d, id) >= RULES.copies ? 'disabled' : ''}>${full ? 'Deck is full' : likes(d, id) >= RULES.copies ? `${RULES.copies} already in deck` : 'Add to deck'}</button></div>`).join('')}</div></div></main>`);
  $('.page').scrollTop = y;
}
function draft(i) {
  const id = save.hold[i];
  if (!between() || !id || ready(deck()) || likes(deck(), id) >= RULES.copies) return click('no');
  save.hold.splice(i, 1); deck().push(id); added.push(id); store();
  click('flip'); refill(); say(`${byId[id].n} added to your deck.`);
}
function lucky(n) {
  if (!between()) return click('no');
  const got = [];
  while (n-- > 0 && !ready(deck())) {
    const pool = loose(); if (!pool.length) break;
    const id = pool[Math.floor(rnd() * pool.length)]; deck().push(id); got.push(id);
  }
  if (!got.length) return click('no');
  added.push(...got); store(); refill();
  if (got.length === 1) return look(got[0], 'r', 'Random card');
  click('flip'); say(`Added ${got.map(i => byId[i].n).join(', ')}.`);
}
let dexTab = 'dex';
function dex() {
  screen = 'dex'; parade++;
  const glossy = dexTab === 'shiny', got = sorted(Sim.CARDS.filter(c => save[dexTab].includes(c.id) && fits(c))), y = $('.page')?.scrollTop || 0;
  html(app, `<main class="page"><div class="wrap"><div class="hd solo"><h2>Card Dex</h2><span class="purses"><span class="purse pct panel"><b>${share(dexTab)}%</b><small>${glossy ? 'shiny' : 'found'}</small></span></span><button class="btn" data-go="deck">Collection</button></div>
<div class="tabs2" role="group" aria-label="Card Dex pages">${[['dex', 'Cards'], ['shiny', `${STAR}Shiny`]].map(([k, t]) => `<button class="chip" id="x-${k}" data-dex="${k}" aria-pressed="${dexTab === k}">${t}<small>${save[k].length} of ${Sim.CARDS.length}</small></button>`).join('')}</div>
${sorter()}
${got.length ? '' : elem !== 'all' || rare !== 'all' ? `<p class="note">No ${glossy ? 'shiny ' : ''}${rare !== 'all' ? RARITY[rare].toLowerCase() + ' ' : ''}${elem !== 'all' ? INKS[elem].name + ' ' : ''}cards found yet.</p>` : '<p class="note">No shiny cards found yet. They turn up in booster packs.</p>'}
<div class="grid">${got.map(c => { const id = glossy ? Sim.gloss(c.id) : c.id; return `<div class="own">${card(id, { attr: `data-look="${id}" id="g-${id}"` })}</div>`; }).join('')}</div></div></main>`);
  $('.page').scrollTop = y;
}
const faced = () => Math.floor(Object.keys(save.met).length / RIVALS.length * 100);
const score = r => { const [w, l] = save.met[r.id]; return w + l ? `Won ${w}, lost ${l}` : 'No winner yet'; };
function foes() {
  screen = 'foes'; parade++;
  const got = RIVALS.filter(r => save.met[r.id]), y = $('.page')?.scrollTop || 0;
  html(app, `<main class="page"><div class="wrap"><div class="hd solo"><h2>Rival Dex</h2><span class="purses"><span class="purse pct panel"><b>${faced()}%</b><small>found</small></span></span><button class="btn" data-go="deck">Collection</button></div>
<p class="note">${got.length ? `You have dueled ${got.length} of ${RIVALS.length} rivals. Tap one to read about them.` : 'No rivals yet. Duel one and they show up here, win or lose.'}</p>
<div class="rivals">${got.map(r => `<button class="rv panel" data-rival="${r.id}" id="r-${r.id}">${face1(r)}<div class="bd"><h3>${r.name}</h3><p>Level ${r.lv + 1} ${elems(r)}</p><p>${r.title[0].toUpperCase() + r.title.slice(1)}</p><p class="pay">${score(r)}</p></div></button>`).join('')}</div></div></main>`);
  $('.page').scrollTop = y;
}
function meet(id) {
  const r = rivalOf(id), S = Art.SCENES[r.scene];
  if (!save.met[id]) return click('no');
  click('flip');
  open(`<div class="bio"><h2>${r.name}</h2><p class="who2">Level ${r.lv + 1}, ${r.title} ${elems(r)}</p><div class="stand" style="--sky:${S.sky};--g:${S.page}"><img alt="" data-art="${portrait(r.c)}"></div><p class="fl">${Flavor.RIVALS[id]}</p><p><b>${score(r)}</b></p><div class="menu"><button class="btn go" data-close>Back</button></div></div>`);
  return stand($('.stand', modal), r.c, Art.variant(portrait(r.c)));
}
async function look(id, side = 'r', head = '') {
  const c = byId[id];
  click('flip');
  open(`<h2>${head ? head : side === 'l' && duel ? `${duel.r.name} holds` : RARITY[c.r] + (c.shiny ? ', shiny' : '')}</h2><div class="one look">${card(id, { tag: 'div', side })}</div><p class="vs">${versus(c.ink)}</p><div class="menu"><button class="btn go" data-close>Back</button></div>`);
  const flavor = Flavor.CARDS[base(id)];
  if (flavor) $('.look .tx', modal).insertAdjacentHTML('beforeend', `<p class="fl">${flavor}</p>`);
  return stand($('.look .pic', modal), c.c, Art.variant(id));
}
async function stand(pic, c, v) {
  const parts = await Art.cutout(c, v, 512);
  if (!pic.isConnected) return;
  const pup = document.createElement('div'), lean = document.createElement('div');
  pup.className = 'pup'; lean.className = 'lean'; pup.append(lean);
  parts.forEach((p, i) => {
    const leaf = document.createElement('div'), k = document.createElement('canvas');
    leaf.className = 'leaf'; leaf.style.setProperty('--i', i);
    k.width = p.width; k.height = p.height; k.getContext('2d').drawImage(p, 0, 0);
    leaf.append(k); lean.append(leaf);
  });
  $('img', pic).replaceWith(pup); Sound.fx('pop');
}
function put(id) {
  if (locked()) return click('no');
  const d = target(), box = holding(), full = !box && likes(d, id) >= RULES.copies, n = save.own[id];
  if (full || used(id) >= has(id)) { click('no'); return toast(full ? `A deck holds up to ${RULES.copies} copies of a card.` : n > 1 ? `All ${n} copies are packed.` : 'Your only copy is packed.'); }
  if (d.length >= (box ? save.box : cap())) { click('no'); return toast(`Your ${box ? 'reserve box' : 'deck'} is full. Take a card out first.`); }
  d.push(id); click('flip');
  save.fresh = save.fresh.filter(x => x !== id);
  store(); redraw();
}
function cut(id) { if (locked()) return click('no'); const d = target(), i = d.lastIndexOf(id); if (i < 0) return; d.splice(i, 1); click('fold'); store(); redraw(); }
function askBox() {
  if (locked()) return click('no');
  const price = boxPrice(), ok = save.bank >= price, first = !save.box;
  click('tick');
  open(`<h2>${first ? 'Buy the reserve box?' : 'Add 1 space?'}</h2><p>It costs ${coins(price)}. You have ${coins(save.bank)} banked${ok ? '' : `, so you need ${plural(price - save.bank, 'more coin')}`}.</p><p>${first ? `The box holds ${ECON.boxSize} cards from your collection. Between duels, you can pick cards from it to fill your deck. Without it, only random cards fill in. Extra spaces cost ${ECON.slot} coins, then ${ECON.slot + ECON.slotStep}, and so on.` : `Your reserve box will hold ${save.box + 1} cards.`}</p><div class="menu"><button class="btn go" data-close>${ok ? 'Not now' : 'Back'}</button>${ok ? '<button class="btn" data-buybox>Buy it</button>' : ''}</div>`);
}
function buyBox() {
  const price = boxPrice(), first = !save.box;
  if (locked() || save.bank < price || save.box >= BOXMAX) return click('no');
  save.bank -= price; save.box = first ? ECON.boxSize : save.box + 1; pack = 'hold'; store();
  modal.innerHTML = ''; click('good'); redraw(); toast(first ? 'Your reserve box is ready. Use the + buttons to pack it.' : `Your reserve box holds ${save.box} cards now.`);
}
function shred(id, sure) {
  if (!spare(id)) return click('no');
  const c = byId[id];
  if ((c.up || c.shiny) && !sure) {
    click('tick');
    return open(`<h2>Shred ${c.shiny ? 'a shiny' : 'an upgraded'} card?</h2><div class="one">${card(id, { tag: 'div' })}</div><p style="text-align:center">You get ${scraps(pay(id))} back and lose ${c.up ? `its ${plural(c.up.n, 'upgrade')}` : ''}${c.up && c.shiny ? ' and ' : ''}${c.shiny ? 'the shiny' : ''}.</p><div class="menu"><button class="btn go" data-close>Keep it</button><button class="btn" data-sure="${id}">Shred it</button></div>`);
  }
  if (--save.own[id] < 1) delete save.own[id];
  save.scraps += pay(id); save.fresh = save.fresh.filter(x => save.own[x]); store();
  modal.innerHTML = ''; click('shred'); redraw(); toast(`Shredded one ${c.n} for ${plural(pay(id), 'scrap')}.`);
}
function shredOver() {
  const n = overPay(); if (!n || save.duel) return;
  for (const i of over()) { save.own[i] -= extra(i); if (save.own[i] < 1) delete save.own[i]; }
  save.scraps += n; store(); click('shred'); redraw(); toast(`Shredded the extras for ${plural(n, 'scrap')}.`);
}
const KINDS = { stat: ['Improve a stat', 'Power, Speed or Guard', 'No stat left to improve'], skill: ['Add an ability', 'One random ability', 'No ability left to add'] };
function bench(id, from) {
  const c = byId[id], left = ECON.ups - (c.up?.n || 0), n = save.own[id] || 0;
  let gain = '';
  if (from) {
    const o = byId[from];
    gain = c.p > o.p ? `Power up: Bite ${o.p} is now ${c.p}` : c.s > o.s ? `Speed up: ${o.s} is now ${c.s}` : c.z !== o.z ? `New guard in row ${[...c.z].findIndex((k, i) => k !== o.z[i]) + 1}` : `New ability: ${c.of.match(/\w+$/)[0]}`;
    say(`${gain}. ${plain(c)}`);
  }
  const opt = k => { const price = ECON[k], any = Sim.choices(id, k).length; return `<button class="btn upk" data-improve="${k}" data-of="${id}" ${any && save.scraps >= price && !save.duel ? '' : 'disabled'}><span>${KINDS[k][0]}<small>${any ? KINDS[k][1] : k === 'skill' && c.up?.x ? 'This card has its extra ability' : KINDS[k][2]}</small></span>${scraps(price)}</button>`; };
  open(`<h2>${from ? c.n : `Upgrade ${c.n}`}</h2>${from ? `<p class="gain">${gain}.</p>` : ''}<div class="bench"><div class="one ${from ? 'glow' : ''}">${card(id, { tag: 'div' })}</div><div><p class="have">You have ${scraps(save.scraps)} ${save.scraps === 1 ? 'scrap' : 'scraps'}.</p>
${left ? opt('stat') + opt('skill') : '<p><b>This card is fully upgraded.</b></p>'}
<p class="hint">${save.duel ? 'Finish your duel first.' : left ? `Random, and it goes into the card's name. ${from ? '' : n > 1 ? `This upgrades one of your ${n} copies. ` : ''}${plural(left, 'upgrade')} left, one ability at most.` : ''} If this card is shredded, its upgrades are gone.</p></div></div><div class="menu"><button class="btn ${from ? 'go' : ''}" data-close>Done</button></div>`);
}
function improve(kind, id) {
  if (save.duel || !save.own[id] || save.scraps < ECON[kind]) return click('no');
  const to = Sim.upgrade(id, kind, rnd);
  if (!to) return click('no');
  save.scraps -= ECON[kind];
  if (--save.own[id] < 1) delete save.own[id];
  save.own[to] = (save.own[to] || 0) + 1;
  for (const d of [save.decks[0], save.hold]) { const i = d.indexOf(id); if (i >= 0) { d[i] = to; break; } }
  save.fresh = save.fresh.filter(x => x !== id);
  store(); click('good'); redraw(); bench(to, id);
}
function redraw() {
  const f = document.activeElement?.id; (screen === 'shop' ? shop : screen === 'rivals' ? rivals : screen === 'dex' ? dex : screen === 'refill' ? refill : screen === 'map' ? map : builder)();
  const e = f && document.getElementById(f); if (e) (e.disabled ? e.closest('.own')?.querySelector('button') : e)?.focus({ preventScroll: true });
}
function auto() {
  if (locked() || holding()) return click('no');
  const d = deck(), n = {}, own = Object.keys(save.own);
  for (const i of own) n[byId[i].ink] = (n[byId[i].ink] || 0) + Math.min(RULES.copies, has(i)) * ({ C: 1, U: 1.5, R: 2.5 })[byId[i].r] + inDeck(d, i) * .5;
  const best = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
  const rank = i => ({ C: 0, U: 1.2, R: 3 })[byId[i].r] + (byId[i].up?.n || 0) - (byId[i].shiny ? .6 : 0) + (best.includes(byId[i].ink) ? 1.5 : 0) + rnd() * .5;
  const pool = own.flatMap(i => Array(Math.max(0, Math.min(RULES.copies, has(i) - used(i)))).fill(i)).map(i => [i, rank(i)]).sort((a, b) => b[1] - a[1]);
  for (const [i] of pool) if (d.length < RULES.deck && likes(d, i) < RULES.copies) d.push(i);
  let from = 0;
  for (const i of save.hold.slice()) if (d.length < RULES.deck && likes(d, i) < RULES.copies) { save.hold.splice(save.hold.indexOf(i), 1); d.push(i); from++; }
  click('flip'); store(); redraw();
  if (from) toast(`Used ${plural(from, 'card')} from your reserve box.`);
}

const PK = { E: ['#e4572e', '#a83218'], H: ['#4c9141', '#2d5f28'], W: ['#17a398', '#0c5853'], G: ['#a06a3a', '#5f3c1f'], Z: ['#454d73', '#2a3050'], T: ['#2a7fb8', '#17527c'], L: ['#e59a12', '#7d5200'], D: ['#7a55b3', '#4a2f78'], god: ['#f2b632', '#a86a08'] };
const crimp = (y, s) => `M0 ${y} ${Array.from({ length: 10 }, (_, i) => `L${i * 10 + 5} ${y + s} L${i * 10 + 10} ${y}`).join(' ')}`;
const wrapper = k => `<g class="pk"><g class="pk-b"><path d="M0 22 H100 V140 ${Array.from({ length: 10 }, (_, i) => `L${95 - i * 10} 146 L${90 - i * 10} 140`).join(' ')}Z" fill="${PK[k][0]}"/><path d="M0 126 H100 V140 H0Z" fill="${PK[k][1]}" opacity=".55"/><path d="M0 92 L100 58 V84 L0 118Z" fill="#fffaf0" opacity=".28"/><path d="M27 42 H60 L75 57 V108 H27Z" fill="#fffaf0"/><path d="M60 42 V57 H75Z" fill="${PK[k][1]}"/><path d="M36 66 L64 82 L36 98Z" fill="${PK[k][0]}"/></g><g class="pk-t"><path d="${crimp(0, -6)} V24 H0Z" fill="${PK[k][1]}"/><path d="M0 9 H100 M0 15 H100" stroke="#fffaf0" stroke-width="2" opacity=".5"/></g></g>`;
const wraps = Object.keys(INKS);
function machine() {
  const spot = (x, y, i) => `<g transform="translate(${x} ${y}) scale(.58)" class="${i === 7 ? 'mp' : ''}">${wrapper(wrapInk(i * 3))}</g>`;
  return `<svg class="mach" viewBox="0 0 340 480" role="img" aria-label="Booster pack vending machine"><defs><clipPath id="mw"><rect x="32" y="82" width="206" height="272" rx="6"/></clipPath><clipPath id="mt"><rect x="52" y="378" width="166" height="62" rx="6"/></clipPath></defs>
<path d="M30 462 H78 V476 H30Z M262 462 H310 V476 H262Z" fill="#2b2230"/>
<path d="M14 20 Q14 8 28 7 L312 4 Q326 5 326 18 L329 452 Q329 465 316 466 L24 467 Q11 466 11 454Z" fill="#96240f"/>
<path d="M14 14 Q14 4 28 3 L312 0 Q326 1 326 13 L328 444 Q328 457 316 458 L24 459 Q12 458 12 446Z" fill="#d8432b" stroke="#fffaf0" stroke-width="5" stroke-linejoin="round"/>
<path d="M30 22 L310 18 L308 62 L32 64Z" fill="#fffaf0"/><text x="170" y="53" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="800" font-size="34" fill="#2b2230">Boosters</text>
<rect x="26" y="76" width="218" height="284" rx="9" fill="#fffaf0"/><rect x="32" y="82" width="206" height="272" rx="6" fill="#33556f"/>
<g clip-path="url(#mw)">${[0, 1, 2].map(r => `<path d="M32 ${171 + r * 90} H238 V${178 + r * 90} H32Z" fill="#7fa3bd"/>`).join('')}${Array.from({ length: 9 }, (_, i) => spot(42 + (i % 3) * 64, 87 + ((i / 3) | 0) * 90, i)).join('')}<path d="M52 82 H96 L44 354 H4Z M120 82 H134 L82 354 H68Z" fill="#fff" opacity=".14"/></g>
<rect x="256" y="76" width="58" height="170" rx="7" fill="#fffaf0"/><rect x="265" y="86" width="40" height="30" rx="4" fill="#2b2230"/><text x="285" y="109" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="800" font-size="22" fill="#f2b632">${price()}</text>
${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${275 + (i % 2) * 20}" cy="${134 + ((i / 2) | 0) * 20}" r="7" fill="${['#e4572e', '#2a7fb8', '#4c9141', '#7a55b3', '#f2b632', '#8b8175'][i]}"/>`).join('')}
<rect x="272" y="196" width="26" height="40" rx="5" fill="#cdbfa8"/><rect x="282" y="202" width="6" height="28" rx="3" fill="#2b2230"/>
<rect x="46" y="372" width="178" height="74" rx="9" fill="#fffaf0"/><rect x="52" y="378" width="166" height="62" rx="6" fill="#2b2230"/>
<g clip-path="url(#mt)"><g class="tp" transform="translate(66 384)"><g transform="rotate(90 55 27) translate(20 -26) scale(.72)">${wrapper(wrapInk(21))}</g></g></g>
<path d="M52 378 H218 V390 H52Z" fill="#7a1c0c"/>
<g class="mc"><circle cx="285" cy="216" r="15" fill="#a86a08"/><circle cx="285" cy="214" r="15" fill="#f2b632"/><circle cx="285" cy="214" r="10" fill="none" stroke="#c98612" stroke-width="2.500"/></g></svg>`;
}
let vending = false;
const PACKS = 10;
let amount = 1;
let sure = 0, want = 'E';
const price = () => ECON.price + ECON.sure * sure;
const gratis = () => !sure && save.free > 0;
const most = () => Math.min(PACKS, gratis() ? save.free : Math.floor(save.bank / price()));
const many = () => Math.max(1, Math.min(amount, most()));
const kindName = n => `${sure ? `${INKS[want].name} ` : ''}${n === 1 ? 'pack' : 'packs'}`;
const buyText = n => gratis() ? (n > 1 ? `Open ${n} free packs` : `Free pack, ${save.free} left`) : `Buy ${n > 1 ? n : 'a'} ${kindName(n)} ${coins(n * price())}`;
const wrapInk = i => sure ? want : wraps[(i + save.packs) % 8];
function setSure(k) { sure = +k; click('tick'); redraw(); }
function setWant(k) { want = k; sure ||= 1; click('tick'); redraw(); }
function setAmount(k) {
  amount = k === 'max' ? most() : Math.max(1, Math.min(most(), many() + +k));
  click('tick'); redraw();
}
function shop() {
  const e = checkRun();
  screen = 'shop'; parade++;
  Sound.play('title');
  const shut = !canShop(), n = many(), ok = !shut && most() > 0, short = price() - save.bank, need = RULES.deck - legal();
  html(app, `<main class="page vend"><div class="wrap shopw"><div class="hd solo"><h2>Vending machine</h2>${bankTag()}<button class="btn" data-go="title">Main menu</button></div>
<div class="shop">${machine()}<div class="offer panel">
<div class="kinds" role="group" aria-label="Kind of pack">${[0, 1, 2, 3].map(k => `<button data-kind="${k}" id="k-${k}" aria-pressed="${sure === k}"><b>${k ? `${k} sure` : 'Mixed'}</b><small>${!k && save.free ? `${save.free} free` : `${COIN}${ECON.price + ECON.sure * k}`}</small></button>`).join('')}</div>
<div class="wants" role="group" aria-label="Element">${Object.keys(INKS).map(k => `<button data-want="${k}" id="e-${k}" aria-pressed="${sure > 0 && want === k}" aria-label="${INKS[k].name}">${Art.ink(k, 28)}</button>`).join('')}</div>
<p class="what">${sure ? `<b>${sure === 3 ? `All 3 cards are ${INKS[want].name}.` : `${sure} of 3 cards ${sure > 1 ? 'are' : 'is'} ${INKS[want].name} for sure.`}</b>` : '<b>Three cards of any element.</b>'}<span>2 commons, 1 uncommon (80%) or rare (20%)</span></p>
<div class="many"><span class="qty" role="group" aria-label="How many packs"><button data-qty="-1" id="q-less" aria-label="One pack less" ${ok && n > 1 ? '' : 'disabled'}>&minus;</button><b aria-live="polite">${n}</b><button data-qty="1" id="q-more" aria-label="One pack more" ${ok && n < most() ? '' : 'disabled'}>+</button><button data-qty="max" id="q-max" ${ok && n < most() ? '' : 'disabled'}>Max</button></span>
<span class="hint">${shut ? 'Closed during a run.' : !ok ? `You need ${plural(short, 'more coin')}.` : need > 0 ? `You need ${plural(need, 'more card')} for a deck.` : gratis() ? '' : `You can afford ${Math.floor(save.bank / price())}.`}</span></div>
<button class="btn go buy" data-buy id="buy" ${ok ? '' : 'disabled'}>${buyText(n)}</button></div></div></div></main>`);
  if (e) runOver(e);
}
async function buy() {
  if (vending || !canShop()) return;
  const free = gratis();
  if (!free && save.bank < price()) return click('no');
  vending = true;
  const count = many(), ink = wrapInk(21), ids = Array.from({ length: count }, () => Sim.polish(Sim.pack(rnd, want, sure), rnd)).flat(), pulls = [];
  if (free) save.free -= count; else save.bank -= count * price();
  save.packs += count;
  for (const id of ids) {
    save.own[id] = (save.own[id] || 0) + 1; const n = bulk(id); if (!save.dex.includes(base(id))) save.dex.push(base(id)); if (byId[id].shiny && !save.shiny.includes(base(id))) save.shiny.push(base(id));
    if (n === 1) save.fresh = [...save.fresh, id].slice(-24);
    pulls.push({ id, n });
  }
  if (Desk) for (let i = 0; i < ids.length; i += 3) if (ids.slice(i, i + 3).every(x => byId[x].shiny)) globalThis.Trophies.earn(save, 'GOD_PACK');
  store();
  repurse(); $('#buy').disabled = true;
  const m = $('.mach');
  if (!free) { m.classList.add('pay'); click('coin'); await arena.wait(620); }
  m.classList.add('drop'); Sound.fx('fold');
  await arena.wait(520); Sound.fx('drop');
  await arena.wait(560);
  vending = false;
  if (screen !== 'shop') return;
  shop(); rip(pulls, ink);
}
let pulls = [];
const packs = () => pulls.length / 3;
const godly = () => pulls.some((x, i) => i % 3 === 0 && pulls.slice(i, i + 3).every(y => byId[y.id].shiny));
const packName = () => godly() ? 'God Pack!' : `${packs() > 1 ? packs() : sure ? '' : 'Booster'} ${kindName(packs())}`;
function rip(p, ink) {
  pulls = p.map(x => ({ ...x, up: false }));
  const god = godly(), n = packs();
  open(`<div class="res rip ${god ? 'god' : ''}"><h2>${packName()}</h2>${god ? `<p class="gods">${n > 1 ? 'One of these packs has three shiny cards.' : 'All three cards are shiny.'}</p>` : ''}<span class="tear"><button class="bigpack" data-rip aria-label="Tear ${n > 1 ? `all ${n} packs` : 'the pack'} open"><svg viewBox="-8 -10 116 162">${wrapper(god ? 'god' : ink)}</svg></button>${n > 1 ? `<b class="x">x${n}</b>` : ''}</span><div class="menu"><button class="btn go" data-rip>Tear ${n > 1 ? 'them' : 'it'} open</button></div></div>`);
  $('.dlg', modal).classList.add('wide'); modal.dataset.lock = 1;
  if (god) { Sound.fx('god'); say('God Pack. All three cards are shiny.'); }
}
async function tearOpen() {
  const b = $('.bigpack'); if (!b || b.classList.contains('torn')) return;
  b.classList.add('torn'); $('.tear .x')?.remove(); $('.rip .menu .btn').disabled = true;
  Sound.fx('tear'); await arena.wait(560);
  if (!b.isConnected) return;
  spread(); Sound.fx('flip'); $('[data-turn=all]').focus({ preventScroll: true });
}
const upSide = (x, i) => {
  const c = byId[x.id], extra = x.n > RULES.copies, face = card(x.id, { attr: `data-view="${i}"` });
  return packs() > 1 ? `${face}${x.n === 1 ? '<i class="nw">New</i>' : ''}` : `${face}<p class="cap">${gem(c.r)}<b>${c.shiny ? `Shiny ${RARITY[c.r].toLowerCase()}` : RARITY[c.r]}</b><span>${x.n === 1 ? 'New card' : extra && !c.shiny ? `Copy ${x.n}, worth ${plural(ECON.scrap[c.r], 'scrap')}` : `You now own ${x.n}`}</span></p>`;
};
const ripMenu = () => {
  if (!pulls.every(x => x.up)) return '<button class="btn go" data-turn="all">Reveal all</button>';
  const n = many();
  return `${most() > 0 ? `<button class="btn go" data-more>${gratis() ? buyText(n).replace('Free', 'Next free') : `Buy ${n > 1 ? n : 'another'}${n > 1 ? ' more' : ''} ${coins(n * price())}`}</button>` : ''}<button class="btn ${most() > 0 ? '' : 'go'}" data-go="shop">Done</button>`;
};
const tallyUp = () => {
  if (packs() < 2 || !pulls.every(x => x.up)) return packs() > 1 ? 'Tap a card to turn it over.' : '';
  const n = f => pulls.filter(f).length, bits = [[n(x => x.n === 1), 'new'], [n(x => byId[x.id].r === 'R'), 'rare'], [n(x => byId[x.id].shiny), 'shiny']].filter(x => x[0]);
  return `${bits.length ? bits.map(([k, w]) => `<b>${k}</b> ${w}`).join(', ') : 'No new cards this time'}`;
};
function spread(still) {
  const n = packs(), bulky = n > 1;
  if (still) open(`<div class="res rip ${godly() ? 'god' : ''}"></div>`);
  html($('.rip'), `<h2>${packName()}</h2><div class="pulls ${bulky ? 'bulk' : ''} ${n < 5 ? 'few' : ''} ${still ? 'still' : ''}" style="--p:${n}">${pulls.map((x, i) => `<div class="pull ${x.up ? `up g-${byId[x.id].r}` : ''}" style="--i:${i}">${x.up ? upSide(x, i) : `<button class="turn" data-turn="${i}" aria-label="Turn over card ${i + 1}">${back('span')}</button>${bulky ? '' : '<p class="cap"></p>'}`}</div>`).join('')}</div>${bulky ? `<p class="sum">${tallyUp()}</p>` : ''}<div class="menu">${ripMenu()}</div>`);
  $('.dlg', modal).classList.add(bulky ? 'huge' : 'wide'); modal.dataset.lock = 1;
}
let sweeping = false;
function turnUp(i, quiet) {
  const x = pulls[i], el = $$('.pull', modal)[i]; if (!x || x.up || !el) return;
  x.up = true;
  const c = byId[x.id], held = el.contains(document.activeElement);
  html(el, upSide(x, i));
  el.classList.add('up', 'g-' + c.r);
  if (!quiet || c.shiny || c.r === 'R' || i % 3 === 0) Sound.fx(c.shiny ? 'shiny' : c.r === 'R' ? 'rare' : c.r === 'U' && !quiet ? 'good' : 'flip');
  if (!quiet) say(`${RARITY[c.r]}: ${plain(c)}`);
  if (pulls.every(p => p.up)) {
    $('.menu', modal).innerHTML = ripMenu();
    if ($('.sum')) { $('.sum').innerHTML = tallyUp(); say($('.sum').textContent); }
    $('.menu .go', modal).focus({ preventScroll: true });
  } else if (held) $('[data-turn]', modal)?.focus({ preventScroll: true });
}
async function turnAll() {
  if (sweeping) return;
  const b = $('[data-turn=all]'), bulky = packs() > 1, mine = pulls; if (b) b.disabled = true;
  sweeping = true;
  for (let i = 0; i < mine.length; i++) if (!mine[i].up) { turnUp(i, bulky); await arena.wait(bulky ? 70 : i === 1 ? 620 : 360); if (!$('.pulls', modal) || pulls !== mine) break; }
  sweeping = false;
}
function viewPull(i) {
  if (sweeping || !pulls[i]?.up) return;
  delete modal.dataset.lock;
  look(pulls[i].id); after = () => spread(true);
}

let toastT;
function toast(t) {
  $('.toast')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="toast say panel" role="status" style="position:fixed;bottom:24px;z-index:20">${t}</div>`);
  clearTimeout(toastT); toastT = setTimeout(() => $('.toast')?.remove(), 2600);
}

let lastFocus;
function lasted(n) {
  const h = Math.floor(n / 3600), m = Math.floor(n % 3600 / 60);
  return h ? `${h} h ${m} min` : m ? `${m} min` : `${n} s`;
}
let turned = 0;
function ending(at) {
  const e = save.fin;
  if (Date.now() - turned < 450) return true;
  turned = Date.now();
  if (duel) { duel = null; title(); }
  delete modal.dataset.lock; modal.innerHTML = '';
  if (!e) { title(); return true; }
  if (at > 2) { save.fin = null; store(); click('good'); title(); return true; }
  const go = t => `<div class="menu"><button class="btn go" data-fin="${at + 1}">${t}</button></div>`;
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  if (at === 0) {
    click('coin');
    open(`<div class="fin"><h2>Your run</h2><dl class="tale">${row('Duels won', e.won)}${row('Cards you shredded', e.shred)}${row('Cards you lost', e.lost)}${row('Coins earned', coins(e.coins))}${row('Time played', lasted(e.secs))}</dl>${e.part ? '<p class="hint">This run began before statistics were added, so some of these started counting partway.</p>' : ''}${go('Next')}</div>`);
  } else if (at === 1) {
    click('fold');
    open(`<div class="fin roll"><p class="big">Dogear Duel</p><h2>created by Ian McGonigal</h2>${links()}<p class="small">3D pages: three.js, MIT License<br>Lettering: Grandstander and Nunito, SIL Open Font License<br>Instrument sounds: GeneralUser GS by S. Christian Collins</p>${go('Next')}</div>`);
  } else {
    Sound.play('win'); Sound.fx('good');
    const bits = Array.from({ length: 36 }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100}%;--d:${(i * 53 % 40) / 10}s;--t:${3 + i * 29 % 25 / 10}s;--c:var(--k${i % 5})"></i>`).join('');
    open(`<div class="fin yay"><div class="bits" aria-hidden="true">${bits}</div><h2>Congratulations!</h2><p class="big">You won!</p><div class="team">${e.team.map(i => `<img alt="${NAMES[byId[i].c]}" data-art="${i}">`).join('')}</div><p>You cleared all ten dungeons and beat the last page. The next full run is volume ${e.vol + 1}, with tougher rivals that pay more.</p>${go('Main menu')}</div>`);
  }
  modal.dataset.lock = 1;
  $('.dlg', modal).classList.add('finale');
  return true;
}
setInterval(() => { if (save.live && begun && !document.hidden && duel?.tut === undefined) save.tale.secs++; }, 1000);
let after = null;
function open(body) { after = null; delete modal.dataset.back; if (!modal.innerHTML) lastFocus = document.activeElement; html(modal, `<div class="dlg panel" role="dialog" aria-modal="true">${body}</div>`); ($('.go', modal) || $('button', modal))?.focus({ preventScroll: true }); modal.scrollTop = 0; }
function close() { if (modal.dataset.lock) return; if (after) return after(); if (modal.dataset.back) return settings(); modal.innerHTML = ''; lastFocus?.isConnected && lastFocus.focus(); }
function how() {
  open(`<h2>How to play</h2><button class="btn howb" data-tut>Play the tutorial</button><p>You and your rival each pick a card in secret. Both cards open at once and their edges meet, row by row.</p>
<div class="demo"><div class="slot a">${card('moth1', { tag: 'div' })}</div><div class="slot b">${card('tusk1', { tag: 'div', side: 'l' })}</div></div>
<ul class="rules">
<li>${tab('F')}<span><b>A fang bites.</b> Facing an empty row, it deals the card's full Bite.</span></li>
<li>${badge('b', 3)}<span><b>Bite</b> is the number at the bottom left of a card.</span></li>
<li>${tab('G')}<span><b>A guard blocks</b> the fang across from it.</span></li>
<li><svg viewBox="0 0 72 72"><g transform="translate(-4 0)">${TAB.F}</g><g transform="translate(76 0) scale(-1 1)">${TAB.F}</g></svg><span><b>Fang meets fang:</b> both still bite, for half, rounded up.</span></li>
<li>${Art.ink('E', 34)}<span><b>Ink.</b> Each card you play leaves one drop of its element. Spend drops on bursts. A grey dot means any drop.</span></li>
<li>${d4(3)}<span><b>Showing cards.</b> Each round, both sides roll a d4 and show that many random cards from their hand. Yours get a folded corner.</span></li>
<li>${die(5)}<span><b>Ties roll dice.</b> If both cards take the same damage, each side rolls for its card. One ${RULES.safe} or more saves it.</span></li>
<li>${badge('s', 4)}<span><b>Speed</b> is at the bottom right. The faster card strikes first. A knockout stops the reply. Ties strike together.</span></li></ul>
<h3 class="nh">Elements</h3><p>Fangs deal double damage to the element they beat, and half to the element that beats them. Everything else is normal, and so is the same element. Tap a card to zoom in and see what it is strong and weak against.</p>
<ul class="wheel">${Object.keys(INKS).filter(k => k !== 'D').map(k => `<li>${Art.ink(k, 26)}<span><b>${INKS[k].name}</b> ${k === 'L' ? 'and' : INKS[k].verb} <b>${INKS[INKS[k].beats].name}</b>${k === 'L' ? ' deal double to each other' : ''}</span>${Art.ink(INKS[k].beats, 26)}</li>`).join('')}</ul>
<p style="margin-top:14px"><b>The harder-hit card is shredded.</b> Whichever card costs its owner more HP in a clash is destroyed for good, from the deck and the collection. If the damage is equal, both sides roll dice for their card: 1 die for a common, 2 for an uncommon, 3 for a rare, and 1 extra for a shiny. If no die shows ${RULES.safe} or more, the card is shredded. A duelist with no cards left loses, whatever their HP. Bleeding and torn pages don't count.</p>
<p><b>Dungeons.</b> Every run goes through dungeons, and each one is a new set of branching paths. You only see what a room holds when you step in: a chest, a trap, a rival, or nothing. Chests hold coins, scraps, or three cards face down, and you pick one. Traps take coins or scraps, or make you shred a card from your deck. A guardian always waits at the end. Beat them to clear the dungeon. You can't leave halfway.</p>
<p><b>Two ways to play.</b> A full run is all ten dungeons in a row, until you lose or quit. It pays the most, with fewer traps and fewer chests. You can also play one dungeon on its own, once you have cleared the one before it in a full run. That pays half, with more traps and more chests.</p>
<p><b>Coins and decks.</b> Each win pays coins, and you keep them. Lose any duel and the run ends, with no coins for that duel. You need a full deck to enter a dungeon: ${RULES.deck} cards for the first, then ${RULES.grow} more each time, up to ${Sim.need(LEVELS - 1)}. Your deck is locked during a run. Fill empty spaces with cards you pick from your reserve box, or with random cards from your collection. Inside a dungeon you can fight with fewer cards. A deck holds up to ${RULES.copies} copies of a card. Between runs, spend coins on packs in the vending machine, up to ${PACKS} at a time. Element packs cost more and have 1, 2 or 3 sure cards of the element you pick. If you can't make a ${RULES.deck}-card deck, you get ${ECON.pity} free packs.</p>
<p><b>Reserve box.</b> Buy it in your Collection for ${ECON.box} coins. It holds ${ECON.boxSize} cards. Each extra space costs ${ECON.slot} coins, then ${ECON.slot + ECON.slotStep}, then ${ECON.slot + 2 * ECON.slotStep}, and so on. Pack it between runs.</p>
<p><b>Scraps.</b> Shred duplicates in your collection for scraps: ${ECON.scrap.C} for a common, ${ECON.scrap.U} for an uncommon, ${ECON.scrap.R} for a rare. Spend ${ECON.stat} to improve a random stat on one card, or ${ECON.skill} to add a random ability. Power raises Bite, and Guard fills an empty row. A card can take ${ECON.ups} upgrades, and they show in its name. Cards shredded in a duel give no scraps.</p>
<p><b>Shiny cards.</b> 1 pack in 4 has one shiny card, 1 in 10 has two, and 1 in 100 is a God Pack with three. A shiny has the same stats as any other copy, but rolls 1 extra die when a clash ties. If it is shredded, the shiny is gone too.</p>
<p>You start the first dungeon's duels with ${RULES.hp} HP. Each harder dungeon gives both you and the rival ${RULES.tough} more. From round ${RULES.tearFrom} the pages tear and both sides lose HP, so nobody can stall.</p>
<div class="menu"><button class="btn go" data-close>Got it</button></div>`);
  modal.dataset.back = 1;
}
const page = document.documentElement;
const wide = () => Desk ? Desk.isFull() : document.fullscreenElement || document.webkitFullscreenElement;
const canWide = () => !!Desk || !!(page.requestFullscreen || page.webkitRequestFullscreen) && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
let away = 0;
async function goWide(on) {
  if (!canWide() || !!wide() === on) return;
  if (Desk) return Desk.setFull(on);
  try { await (on ? (page.requestFullscreen || page.webkitRequestFullscreen).call(page, { navigationUI: 'hide' }) : (document.exitFullscreen || document.webkitExitFullscreen).call(document)); }
  catch (e) { return false; }
}
function wideChanged() {
  const box = $('#s-full');
  if (box) box.checked = !!wide();
  if (Desk) { save.set.full = wide(); return store(); }
  if (wide() || !save.set.full || Date.now() - away < 3000) return;
  setTimeout(() => { if (!wide() && !document.hidden) { save.set.full = false; store(); } }, 300);
}
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, wideChanged);
Desk?.onFull(wideChanged);
function settings() {
  const s = save.set;
  open(`<h2>Settings</h2><button class="btn howb" data-go="how">How to play</button>
<details class="fold" name="set" id="f-audio"><summary>Audio</summary><div class="set">
<label for="s-music">Music</label><input type="range" id="s-music" min="0" max="100" value="${s.music}">
<label for="s-sfx">Sound effects</label><input type="range" id="s-sfx" min="0" max="100" value="${s.sfx}">
</div></details>
<div class="set">
<label for="s-speed">Duel speed</label><select id="s-speed">${[[.75, 'Slow'], [1, 'Normal'], [1.6, 'Fast'], [2.6, 'Very fast']].map(([v, t]) => `<option value="${v}" ${+s.speed === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
${canWide() ? `<label for="s-full">Fullscreen</label><input type="checkbox" id="s-full" ${wide() ? 'checked' : ''}>` : ''}
<label for="s-calm">Less motion</label><input type="checkbox" id="s-calm" ${s.calm ? 'checked' : ''}>
</div>
<p class="hint">Your game saves itself ${Desk ? 'on this computer' : 'in this browser'}. A file lets you move it.</p>
<div class="two"><button class="btn" data-export>Save to file</button>${screen === 'duel' ? '' : '<button class="btn" data-import>Load from file</button>'}</div>
<details class="fold" name="set" id="f-news"><summary>Updates<small>Version ${VERSION}</small></summary><div class="news" tabindex="0" role="region" aria-label="Update history">${NEWS.map(n => `<h4>Version ${n.v}<small>${n.date}</small></h4><ul>${n.did.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}</div></details>
${links()}
<div class="menu"><button class="btn go" data-close>Done</button>${screen === 'duel' ? '<button class="btn" data-quit>Leave duel</button>' : '<button class="btn" data-reset>Start over</button>'}</div>`);
  $('.dlg', modal).classList.add('sett');
  $$('.fold', modal).forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('.fold', modal).forEach(o => { if (o !== d) o.open = false; }); }));
}

const num = (x, lo, hi, or = 0) => Number.isInteger(x) && x >= lo && x <= hi ? x : or;
const real = id => Sim.known(id);
const ids = (a, max) => Array.isArray(a) && a.length <= max && a.every(real);
const plainIds = a => Array.isArray(a) ? a.filter(i => real(i) && base(i) === i) : [];
const MOST = Sim.need(LEVELS - 1);
function goodDuel(d) {
  if (!d || !rivalOf(d.r) || !d.s || !Array.isArray(d.s.p) || d.s.p.length !== 2 || d.s.over || !Number.isInteger(d.s.rng) || num(d.s.round, 1, 99) < 1) return null;
  for (const p of d.s.p) {
    if (!num(p?.max, 1, 999) || !num(p.hp, 1, p.max) || !Array.isArray(p.ink) || p.ink.length > RULES.ink || !p.ink.every(k => typeof k === 'string' && Object.hasOwn(INKS, k))) return null;
    if (![p.deck, p.hand, p.used, p.torn].every(a => ids(a, MOST)) || !p.hand.length || p.hand.length > RULES.hand) return null;
    if (p.shown === undefined) { p.roll = 0; p.shown = []; }
    if (![0, 1, 2, 3, 4].includes(p.roll) || !Array.isArray(p.shown) || new Set(p.shown).size !== p.shown.length || !p.shown.every(i => Number.isInteger(i) && i >= 0 && i < p.hand?.length)) return null;
    if (!p.st || !Object.entries(p.st).every(([k, v]) => Object.hasOwn(STATUS, k) && num(v, 1, 99))) return null;
  }
  const side = p => ({ size: [p.deck, p.hand, p.used, p.torn].reduce((n, a) => n + a.length, 0), hp: p.hp, max: p.max, ink: [...p.ink], st: { ...p.st }, deck: [...p.deck], hand: [...p.hand], used: [...p.used], torn: [...p.torn], roll: p.roll, shown: [...p.shown] });
  return { r: d.r, d: num(d.d, 0, 19), s: { rng: d.s.rng, round: d.s.round, over: null, p: d.s.p.map(side) } };
}
function goodDun(d, lv) {
  const all = (a, n, f) => Array.isArray(a) && a.length === n && a.every(f);
  if (!d || !all(d.rooms, Sim.DUN.rows, r => typeof r === 'string' && /^[cskghxfe]{3}$/.test(r)) || !all(d.links, Sim.DUN.rows - 1, l => all(l, Sim.DUN.cols, t => typeof t === 'string' && /^[0-2]{1,3}$/.test(t)))) return null;
  if (!Array.isArray(d.at) || d.at.length > Sim.DUN.rows || !d.at.every(c => [0, 1, 2].includes(c))) return null;
  const e = d.now, fine = e && (e.k === 'end' || 'csghe'.includes(e.k) && e.k.length === 1 || 'kx'.includes(e.k) && e.k.length === 1 && ids(e.ids, 3) && e.ids.length || e.k === 'f' && rivalOf(e.r)?.lv === lv);
  return { rooms: [...d.rooms], links: d.links.map(l => [...l]), at: [...d.at], fought: d.fought === true, now: fine ? { k: e.k, n: num(e.n, 0, 9999), ...(e.as === 's' ? { as: 's' } : {}), ...(e.ids ? { ids: [...e.ids] } : {}), ...(e.r ? { r: e.r } : {}) } : null };
}
function readSave(j) {
  const x = j?.game === 'Dogear Duel' ? j.save : null;
  if (!x || x.v !== 2 || !x.own || typeof x.own !== 'object' || !Object.keys(x.own).every(real)) return null;
  const n = newBook(), big = 1e6;
  for (const k of ['bank', 'scraps', 'run', 'won', 'vol', 'free', 'runs', 'clears', 'wins', 'losses', 'packs']) n[k] = num(x[k], 0, k === 'vol' || k === 'free' ? 999 : big);
  n.own = Object.fromEntries(Object.entries(x.own).filter(([, c]) => num(c, 1, 9999)));
  n.stage = num(x.stage, 0, LEVELS - 1); n.best = num(x.best, 0, LEVELS - 1); tenUp(n, x); n.cur = num(x.cur, 0, 19);
  n.live = x.live === true; n.seen = x.seen === true;
  n.fresh = ids(x.fresh, 24) ? [...x.fresh] : [];
  n.decks = Array.isArray(x.decks) && x.decks.length ? x.decks.slice(0, 20).map(d => ids(d, MOST) ? [...d] : []) : [[]]; n.home = ids(x.home, RULES.deck) ? [...x.home] : []; payUp(n); n.duel = n.live ? goodDuel(x.duel) : null;
  found(n, plainIds(x.dex), plainIds(x.shiny)); n.box = num(x.box, 0, BOXMAX); n.hold = ids(x.hold, n.box) ? [...x.hold] : []; oneDeck(n, x); n.decks.length = 1; if (n.duel) n.duel.d = 0; setRoute(n, x); n.met = goodMet(x); n.tale = goodTale(x); n.fin = goodFin(x.fin);
  n.mode = x.mode === 'solo' ? 'solo' : 'run'; n.beat = num(x.beat, 0, LEVELS, n.live ? n.stage : 0); n.dun = n.live ? goodDun(x.dun, n.stage) : null;
  const s = x.set || {}, vol = (v, or) => num(v, 0, 100, or);
  n.set = { music: vol(s.music, save.set.music), sfx: vol(s.sfx, save.set.sfx), speed: [.75, 1, 1.6, 2.6].includes(+s.speed) ? +s.speed : 1, calm: s.calm === true, ...(save.set.full ? { full: true } : {}), ...(Object.hasOwn(SORTS, s.sort) ? { sort: s.sort } : {}) };
  return n;
}
let saver = null;
globalThis.claude?.use?.('downloads').then(d => { saver = d; }, () => {});
async function exportSave() {
  click('tick');
  const now = new Date(), pad = n => String(n).padStart(2, '0'), filename = `dogear-duel-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
  const data = JSON.stringify({ game: 'Dogear Duel', saved: now.toISOString(), save }, null, 1);
  if (saver) {
    try { await saver.save({ filename, data }); return toast('Game saved to a file.'); }
    catch (e) { if (e?.code === 'declined') return; if (e?.code === 'rate_limited') return toast('Wait a moment, then try again.'); }
  } else if (!globalThis.claude) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = filename;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return toast('Game saved to a file.');
  }
  open(`<h2>Save to file</h2><p>This page can't save files here. Copy this text into a file named ${filename}.</p><textarea class="dump" readonly aria-label="Your saved game"></textarea><div class="menu"><button class="btn go" data-copy>Copy</button><button class="btn" data-close>Done</button></div>`);
  $('.dump').value = data;
}
let incoming = null;
function importSave() {
  click('tick');
  const f = document.createElement('input'); f.type = 'file'; f.accept = '.json,application/json'; f.hidden = true;
  f.addEventListener('change', async () => {
    const file = f.files[0]; f.remove(); if (!file) return;
    let j = null;
    try { if (file.size < 2e6) j = JSON.parse(await file.text()); } catch (e) {}
    incoming = readSave(j);
    if (!incoming) { Sound.fx('no'); return toast("That file isn't a Dogear Duel save. Nothing was changed."); }
    const sum = s => `${plural(Object.values(s.own).reduce((a, b) => a + b, 0), 'card')} and ${plural(s.bank, 'coin')}`, when = new Date(j.saved);
    open(`<h2>Load this game?</h2><p>The file has ${sum(incoming)}${isNaN(when) ? '' : `, saved ${when.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`}.</p><p>It replaces your current game, which has ${sum(save)}. You can't undo this.</p><div class="menu"><button class="btn go" data-close>Keep my game</button><button class="btn" data-load>Load the file</button></div>`);
  });
  document.body.append(f); f.click();
}
function loadSave() {
  if (!incoming) return;
  if (save.ach) incoming.ach = save.ach;
  save = incoming; incoming = null; begun = true; tidy(); store(); apply();
  modal.innerHTML = ''; click('good'); title(); if (!refund()) toast('Game loaded.');
}
function refund() {
  const n = save.back; if (!n) return false;
  delete save.back; store();
  open(`<h2>One active deck</h2><p>You now have one active deck, and you still own every card. You got ${coins(n)} back for your extra decks.</p><p>You can buy a reserve box in your Collection. It lets you pick which cards fill your deck between duels.</p><div class="menu"><button class="btn go" data-close>Got it</button></div>`);
  return true;
}
let checked = 0;
async function checkVersion() {
  if (Desk || $('.fresh') || document.hidden || Date.now() - checked < 60000) return;
  checked = Date.now();
  try {
    const j = await (await fetch(`version.json?t=${checked}`, { cache: 'no-store' })).json();
    if (j.version > VERSION) document.body.insertAdjacentHTML('beforeend', '<button class="btn go fresh" data-refresh>New version. Refresh</button>');
  } catch (e) {}
}
async function refresh(b) {
  b.disabled = true; b.textContent = 'Refreshing';
  store();
  await Promise.allSettled(['./', 'index.html', 'style.css', 'card-back.svg', 'sim.js', 'art.js', 'audio.js', 'arena.js', 'game.js'].map(f => fetch(f, { cache: 'reload' })));
  location.reload();
}
setInterval(checkVersion, 300000);
document.addEventListener('visibilitychange', checkVersion);

const LESSONS = [
  { mine: ['boar1', 'stag1', 'cran1', 'frog1'], at: 1, foe: ['hare2', 'kiln1', 'owl1', 'goos1'],
    a: 'Red fangs bite and blue guards block. Pick the glowing card.',
    b: 'Its fang bites for 4, the number at the bottom left. Its guard will block one of Pim\'s fangs. Tap <b>Play it</b>.' },
  { mine: ['boar1', 'cran1', 'tusk2', 'frog1'], at: 2, foe: ['kiln1', 'owl1', 'goos1', 'crab1'],
    a: 'Your card hit harder, so Pim\'s card was shredded. Now Pim shows a Fire card. Water beats Fire, so pick the glowing Water card.',
    b: 'See the x2 under Pim\'s card? You deal double damage and take half. Tap <b>Play it</b>.' },
  { mine: ['boar1', 'cran1', 'angl3', 'frog1'], at: 2, foe: ['owl1', 'goos1', 'crab1', 'moth1'], burst: true,
    a: 'Each card you play leaves an ink drop under your HP. You have two now, enough for a Burst. Pick the glowing card.',
    b: 'A Burst spends ink for a stronger effect. This one bites for 2 more and heals you. Tap <b>Burst</b>.' }
];
const lesson = () => duel?.tut === undefined ? null : LESSONS[duel.tut];
function deal(s, k) {
  const L = LESSONS[k];
  s.p.forEach((p, i) => {
    p.hand = (i ? L.foe : L.mine).slice(); p.used = []; p.roll = 1; p.shown = [0];
    p.deck = Array(Math.max(0, RULES.deck - RULES.hand - p.torn.length)).fill('snai2');
  });
}
function tutorial() {
  save.seen = true; store();
  delete modal.dataset.lock; modal.innerHTML = '';
  const fill = Array(RULES.deck).fill('snai2'), s = Sim.create({ seed: 1, a: fill, b: fill });
  deal(s, 0);
  begin(rivalOf('pim'), s, true, 0);
}
function offer() {
  if (save.seen || save.wins || save.losses || save.runs) return false;
  save.seen = true; store();
  open(`<h2>New here?</h2><p>Learn the game in a short practice duel. It takes about a minute, and nothing in it counts.</p><div class="menu"><button class="btn go" data-tut>Play the tutorial</button><button class="btn" data-close>Skip</button></div><p class="hint">You can play it later from Settings, under How to play.</p>`);
  return true;
}
function taught() {
  Sound.play('win'); modal.dataset.lock = 1; $('.clash').innerHTML = '';
  open(`<div class="res" style="margin:auto"><h2>You know the basics</h2><p>Nothing in that duel counted. In a real one:</p><ul class="rules one">
<li>${tab('F')}<span>The card that takes more damage is <b>shredded for good</b>.</span></li>
<li>${die(5)}<span>If both take the same, each side rolls dice. A ${RULES.safe} or more saves the card.</span></li>
<li>${COIN}<span>Wins pay coins. Spend them on packs, because each dungeon needs a deck ${RULES.grow} cards bigger.</span></li></ul>
<div class="menu"><button class="btn go" data-go="title">Main menu</button><button class="btn" data-tut>Play it again</button></div></div>`);
}
function begin(r, s, intro, tut) {
  screen = 'duel'; parade++;
  if (!s.p[0].roll) Sim.reveal(s);
  duel = { r, s, sel: null, busy: true, tip: !save.wins, n: Symbol(), tut };
  if (tut === undefined) { save.duel = { r: r.id, s, d: save.cur }; store(); }
  Sound.play(r.boss ? 'boss' : 'battle');
  html(app, `<main class="duel ${tut === undefined ? '' : 'tut'}"><div class="bar"><section class="who panel" id="w0" aria-label="You"></section><section class="who foe panel" id="w1" aria-label="${r.name}"></section><div class="mine"></div><div class="rhand"></div></div>
<div class="stage"><div class="say panel"></div></div>
<div class="foot"><div class="hand away"></div><div class="detail panel"></div><div class="row"><div class="act"></div>${tut === undefined ? '<button class="btn mn off" data-go="set">Menu</button>' : '<button class="btn mn" data-skip>Skip</button>'}</div></div><div class="clash"></div></main>`);
  const f = $('.foot'), a = $('.row');
  if (!matchMedia('(max-width:760px),(max-height:620px)').matches) f.prepend(a);
  arena.lift(innerWidth < 761 ? .17 : .15);
  arena.fold(0); arena.fold(1); arena.scene(tut === undefined && save.dun ? place().scene : r.scene);
  hud([s.p[0].hp, s.p[1].hp], [s.p[0].ink, s.p[1].ink]); status();
  const me = duel.n;
  (async () => {
    if (intro) { msg(tut === undefined ? `<b>${r.name}:</b> ${r.say}` : `Pim will show you how a duel works. You have three rounds.`); await arena.wait(2100); }
    if (duel?.n === me) turn();
  })();
}
const msg = (t, big) => { const e = $('.stage .say'); if (e) { e.innerHTML = t; e.classList.toggle('big', !!big); } };
const TIPS = ['Pick a card. Your red fangs line up with the rival\'s card, row by row.', 'The rival rolls a d4 each round and shows you that many cards. Tap one to read it.', 'If both cards take the same damage, each side rolls dice. A 4 or more saves the card.', 'Ink drops collect under your HP. A card with a Burst can spend them.', 'Slow cards hit hard, but a faster card can knock you out before you reply.'];
function hud(hp, ink) {
  const { r, s } = duel;
  [0, 1].forEach(i => {
    const el = $('#w' + i), max = s.p[i].max;
    if (!el.firstChild) el.innerHTML = `<div class="nm"><span>${i ? r.name : 'You'}</span><i class="left" title="Cards left"></i></div><div class="life"><div class="hp"><i></i><i></i></div><b></b></div><div class="well"></div><div class="sts"></div>`;
    $('.life b', el).textContent = hp[i];
    el.classList.toggle('low', hp[i] <= 8);
    for (const b of $$('.hp i', el)) b.style.transform = `scaleX(${hp[i] / max})`;
    const w = $('.well', el), key = ink[i].join('');
    if (w.dataset.k !== key) {
      const old = w.dataset.k || ''; w.dataset.k = key;
      w.innerHTML = Array.from({ length: RULES.ink }, (_, k) => `<span>${ink[i][k] ? Art.ink(ink[i][k], 18) : ''}</span>`).join('');
      if (key.length <= old.length) for (const x of $$('.ink', w)) x.style.animation = 'none';
      else [...w.children].slice(0, old.length).forEach(x => { if (x.firstChild) x.firstChild.style.animation = 'none'; });
      w.setAttribute('aria-label', 'Ink: ' + (ink[i].map(k => INKS[k].name).join(', ') || 'none'));
    }
  });
}
const cards = p => p.hand.length + p.deck.length + p.used.length;
const left = () => [0, 1].forEach(i => { const n = cards(duel.s.p[i]), e = $('#w' + i + ' .left'); e.innerHTML = `<svg viewBox="0 0 18 22" aria-hidden="true"><path d="M2 2 H11 L16 7 V20 H2Z" fill="#fffaf0" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"/></svg>${n}<span class="sr"> cards left</span>`; e.classList.toggle('few', n <= 4); });
const GOOD = { rally: 1, ward: 1, quick: 1 };
function status() {
  const { s } = duel;
  left();
  [0, 1].forEach(i => {
    const st = s.p[i].st;
    $('#w' + i + ' .sts').innerHTML = Object.keys(st).map(k => `<span class="st ${GOOD[k] ? 'good' : ''}">${({ daze: 'Blank', slow: 'Last', sag: `Bite -${st[k]}`, rally: `Bite +${st[k]}`, ward: `Block ${st[k]}`, bleed: `Frays ${st[k]}`, open: 'Seen', quick: 'First' })[k]}</span>`).join('');
  });
}
const d4 = n => `<svg class="d4" viewBox="0 0 44 40" aria-hidden="true"><path d="M22 3 L41 36 H3Z"/><text x="22" y="32" text-anchor="middle">${n}</text></svg>`;
function rhand() {
  const [me, p] = duel.s.p;
  html($('.rhand'), `${d4(p.roll)}${p.hand.map((id, i) => p.shown.includes(i) ? `<button class="bk fc" data-peek="${id}" aria-label="Rival's card: ${byId[id].n}"><img alt="" data-art="${id}">${Art.ink(byId[id].ink, 18)}</button>` : '<div class="bk"></div>').join('')}`);
  $('.mine').innerHTML = `${d4(me.roll)}<span>You show ${me.shown.length}</span>`;
  $('.rhand').classList.remove('off'); $('.mine').classList.remove('off');
  if (!save.set.calm) $$('.bar .d4 text').forEach(t => {
    const n = t.textContent; let k = 6;
    const spin = () => { t.textContent = k-- ? 1 + Math.floor(rnd() * 4) : n; if (k >= 0) setTimeout(spin, 70); };
    spin();
  });
  return p.shown.length;
}
function turn() {
  const { s, r } = duel, L = lesson();
  duel.busy = false; duel.sel = null;
  arena.fold(0); arena.fold(1);
  $('.clash').innerHTML = ''; $('.clash').classList.remove('met');
  status(); const seen = rhand(); $('.mn').classList.remove('off');
  html($('.hand'), s.p[0].hand.map((id, i) => card(id, { cls: s.p[0].shown.includes(i) ? 'ear' : '', attr: `data-pick="${i}" ${L && i !== L.at ? 'disabled' : ''}` })).join(''));
  $('.hand').classList.remove('away');
  msg(L ? L.a : duel.tip && TIPS[s.round - 1] || '');
  act();
  duel.reply = L ? { id: L.foe[0], at: 0, burst: false } : Sim.think(s, 1, Sim.wits(r, volume()), rnd);
  say(`Round ${s.round}. ${r.name} shows ${plural(seen, 'card')}. You show ${s.p[0].shown.length}. Choose a card.`);
}
function act() {
  const { s, sel } = duel, a = $('.act'), d = $('.detail');
  for (const c of $$('.hand .card')) { const on = +c.dataset.pick === sel; c.classList.toggle('sel', on); c.setAttribute('aria-pressed', on); }
  for (const e of $$('.rhand .fc')) { const x = sel === null ? 1 : Sim.factor(byId[s.p[0].hand[sel]].ink, byId[e.dataset.peek].ink); e.dataset.x = x > 1 ? 'x2' : x < 1 ? '\u00bd' : ''; }
  if (sel === null) {
    a.innerHTML = ''; d.innerHTML = '<p>Tap a card to read it. The rival can see your cards with a folded corner.</p>'; return;
  }
  const id = s.p[0].hand[sel], c = byId[id], b = Sim.burstOf(c), can = Sim.canBurst(s.p[0], id);
  a.innerHTML = `<button class="btn ${can ? '' : 'go'}" data-play>Play it</button>${b ? `<button class="btn ${can ? 'go' : ''}" data-play="burst" ${can ? '' : 'disabled'}>Burst ${Sim.text(c).find(f => f.cost).cost.map(k => Art.ink(k, 18)).join('')}</button>` : ''}`;
  d.innerHTML = `<h3>${Art.ink(c.ink, 20)}${c.n}<small>Bite ${c.p}, Speed ${c.s}</small></h3>${words(c) || '<p>No tricks. Just teeth.</p>'}<p class="vs">${versus(c.ink)}</p>`;
  if (lesson()) { msg(lesson().b); if (lesson().burst) $('[data-play=""]', a).disabled = true; }
  else if (!duel.tip) msg('');
}
function pick(id) { if (!duel || duel.busy || lesson() && lesson().at !== id) return; Sound.wake(); if (duel.sel === id) return; duel.sel = id; Sound.fx('pick'); act(); }

const float = (side, t, cls = '', y = 2.3) => {
  const [x, py] = arena.point(side, y), e = document.createElement('div');
  e.className = 'num ' + cls; e.textContent = t; e.style.left = x + (rnd() - .5) * 40 + 'px'; e.style.top = Math.max(120, py) + 'px';
  fly.append(e); setTimeout(() => e.remove(), 1200);
};
async function commit(useBurst) {
  if (!duel || duel.busy || duel.sel === null) return;
  const D = duel, { s, r } = D, id = s.p[0].hand[D.sel], me = D.n, gone = () => duel?.n !== me;
  if (useBurst && !Sim.canBurst(s.p[0], id) || lesson()?.burst && !useBurst) return Sound.fx('no');
  D.busy = true;
  const picks = [{ id, at: D.sel, burst: !!useBurst }, D.reply];
  const wasOpen = [0, 1].map(i => ({ ...s.p[i].st }));
  const round = s.round, log = Sim.step(s, picks);
  const real = D.tut === undefined;
  if (real) for (const torn of log.filter(e => e.k === 'shred' && e.who === 0)) {
    if (--save.own[torn.id] < 1) delete save.own[torn.id];
    save.tale.lost++;
    const d = save.decks[0], at = d.lastIndexOf(torn.id);
    if (at >= 0) d.splice(at, 1);
    tidy();
  }
  if (real) {
    save.tale.shred += log.filter(e => e.k === 'shred' && e.who === 1).length;
    save.duel = s.over ? null : { r: r.id, s, d: save.duel?.d ?? save.cur };
    if (s.over) settle(r, s.over);
    store();
  } else if (!s.over) deal(s, ++D.tut);
  msg(''); $('.act').innerHTML = ''; $('.hand').classList.add('away'); for (const x of ['.mn', '.mine', '.rhand']) $(x).classList.add('off');
  Sound.fx('flip');
  const box = $('.clash');
  box.innerHTML = [0, 1].map(i => `<div class="slot ${i ? 'b' : 'a'} in">${back()}</div>`).join('');
  $('.duel').insertAdjacentHTML('beforeend', `<div class="round">Round ${round}${round >= RULES.tearFrom ? '<small>The pages are tearing</small>' : ''}</div>`);
  await arena.wait(1000); if (gone()) return;
  $('.round').remove();
  const slots = $$('.slot', box);
  picks.forEach((p, i) => { slots[i].classList.remove('in'); slots[i].classList.add('flip'); html(slots[i], card(p.id, { tag: 'div', side: i ? 'l' : 'r' })); });
  Sound.fx('flip');
  await arena.wait(260); if (gone()) return;
  Sound.fx('pop'); setTimeout(() => Sound.fx('pop'), 90);
  say(`You play ${plain(byId[picks[0].id])}. ${r.name} plays ${plain(byId[picks[1].id])}.`);
  await Promise.all(picks.map((p, i) => arena.pop(i, byId[p.id].c, Art.variant(p.id))));
  if (gone()) return;
  box.classList.add('met');
  await arena.wait(420);
  const strikes = log.filter(e => e.k === 'strike').length;
  let tie = false, done = 0;
  for (const [at, e] of log.entries()) {
    if (gone()) return;
    const you = e.who === 0, name = you ? 'You' : r.name;
    if (e.k === 'reveal') {
      for (const i of [0, 1]) if (e.burst[i]) {
        Sound.fx('burst'); msg(`${i ? r.name + ' spends' : 'You spend'} ink. Burst!`, true); hud(e.hp, e.ink);
        await arena.burst(i, Art.INK[byId[picks[i].id].ink].c); await arena.wait(420);
      }
      for (const i of [0, 1]) if (e.dazed[i]) { msg(i ? `${r.name}'s card text is blank.` : 'Your card text is blank this round.'); $('.tx', slots[i]).style.opacity = .2; await arena.wait(700); }
    } else if (e.k === 'form') { $('.tabs', slots[e.who]).innerHTML = tabs(e.z); Sound.fx('pop'); await arena.wait(420); }
    else if (e.k === 'order') {
      tie = e.first < 0;
      msg(tie ? 'Same speed. Both strike together!' : e.first ? `${r.name} strikes first` : 'You strike first', true);
      await arena.wait(650);
    } else if (e.k === 'strike') {
      const foe = 1 - e.who, T = [0, 1].map(i => $$('.tabs svg', slots[i])), fangs = e.rows.map((x, i) => x && i).filter(x => x !== null && x !== undefined && e.rows[x]);
      done++;
      if (!tie && strikes > 1 && done === 2) msg(you ? 'Now you strike' : `Now ${r.name} strikes`, true);
      T.forEach(t => t.forEach(x => x.classList.add('dim')));
      await arena.windup(e.who);
      for (const i of fangs) {
        const x = e.rows[i];
        T.forEach(t => { t[i].classList.remove('dim'); t[i].classList.add('now'); });
        const n = document.createElement('div'); n.className = 'rown ' + (x.r === 'guard' ? 'g' : ''); n.textContent = x.r === 'guard' ? 'Block' : x.n;
        const a = slots[0].getBoundingClientRect(), b = T[0][i].getBoundingClientRect(), q = box.getBoundingClientRect();
        n.style.top = b.top + b.height / 2 - q.top + 'px'; box.append(n);
        Sound.fx(x.r);
        await arena.wait(330); if (gone()) return;
        T.forEach(t => t[i].classList.remove('now'));
      }
      if (!fangs.length) { msg(`${name} ${you ? 'have' : 'has'} no fangs this round.`); await arena.wait(500); }
      await arena.lunge(e.who, tie); if (gone()) return;
      if (e.x !== 1 && e.dmg + e.warded > 0) {
        const [a, b] = [e.who, foe].map(i => byId[picks[i].id].ink), hot = Sim.factor(a, b);
        msg(e.x < 1 ? `${INKS[a].name} is weak against ${INKS[b].name}. Half damage.` : hot > 1 ? `${INKS[a].name} ${INKS[a].verb} ${INKS[b].name}! Double damage!` : 'Double damage!', true);
        const m = document.createElement('div'); m.className = 'rown mx ' + (e.x < 1 ? 'g' : ''); m.textContent = e.x < 1 ? '\u00bd' : 'x2'; box.append(m);
      }
      hud(e.hp, e.ink);
      if (e.dmg > 0) {
        Sound.fx(e.dmg >= 6 ? 'big' : 'clean'); float(foe, '-' + e.dmg);
        say(`${name} deal${you ? '' : 's'} ${e.dmg} damage.`);
        if (e.warded) float(foe, `Ward blocks ${e.warded}`, 'sm steel', 1.5);
        await Promise.all([arena.react(foe, 'hit', e.dmg), arena.back(e.who)]);
        if (e.x !== 1) await arena.wait(650);
      } else {
        Sound.fx('guard'); float(foe, e.warded ? 'Warded' : fangs.length ? 'Blocked' : 'No bite', 'sm steel');
        await Promise.all([arena.react(foe, 'guard'), arena.back(e.who)]);
      }
      $$('.rown', box).forEach(x => x.remove());
      T.forEach(t => t.forEach(x => x.classList.remove('dim')));
      await arena.wait(180);
    } else if (e.k === 'hurt') {
      hud(e.hp, e.ink);
      if (e.why === 'tear') { if (e.who === 0) { msg('The pages tear!', true); Sound.fx('tear'); } } else Sound.fx('clash');
      float(e.who, '-' + e.n, e.why === 'bleed' ? 'dusk' : ''); await arena.react(e.who, 'hit', 1); await arena.wait(180);
    } else if (e.k === 'heal') { hud(e.hp, e.ink); Sound.fx('heal'); float(e.who, '+' + e.n, 'good'); await arena.wait(480); }
    else if (e.k === 'ink') { hud(e.hp, e.ink); Sound.fx('ink'); if (!e.own) float(e.who, `+${e.n} ink`, 'sm good'); await arena.wait(e.own ? 120 : 380); }
    else if (e.k === 'dice') await rollOff(e, slots);
    else if (e.k === 'kept') { Sound.fx('good'); float(e.who, 'Not shredded', 'sm good'); await arena.wait(420); }
    else if (e.k === 'shred') {
      const both = log[at + 1]?.k === 'shred', pair = both || log[at - 1]?.k === 'shred', n = byId[e.id].n;
      msg(pair ? 'Both cards are shredded for good.' : you ? `${n} is shredded for good.` : `${r.name} loses ${n}.`);
      say(pair ? 'Both cards are shredded.' : e.took[0] === e.took[1] ? `${n} failed its roll and is shredded.` : `${name} lost ${e.took[e.who]} HP to ${e.took[1 - e.who]} in this clash. ${n} is shredded.`);
      if (!s.over) arena.fold(e.who);
      $('.dice', slots[e.who])?.remove();
      Sound.fx('grind'); shredder(slots[e.who]); left();
      if (!both) await arena.wait(1650);
    }
    else if (e.k === 'spill' || e.k === 'steal') { hud(e.hp, e.ink); Sound.fx('ink'); float(e.who, e.k === 'spill' ? `-${e.n} ink` : 'Stole ink', 'sm dusk'); await arena.wait(420); }
    else if (e.k === 'buff') { Sound.fx('good'); float(e.who, ({ bite: `Bite +${e.n}`, pierce: 'Pierce', drain: 'Drain', first: 'First', sturdy: 'Resists', prism: 'Double', keep: 'Protected', ward: `Ward ${e.n}` })[e.what], 'sm good'); await arena.wait(420); }
    else if (e.k === 'stagger') { Sound.fx('bad'); float(e.who, e.n > 5 ? 'Bite 0' : `Bite -${e.n}`, 'sm dusk'); await arena.wait(420); }
    else if (e.k === 'status') {
      if (e.st === 'open' && e.who === 0) continue;
      Sound.fx(GOOD[e.st] ? 'good' : 'bad'); float(e.who, STATUS[e.st], 'sm ' + (GOOD[e.st] ? 'good' : 'dusk')); await arena.wait(420);
    }
  }
  await arena.wait(260); if (gone()) return;
  if (s.over) return finish(r, s.over);
  turn();
}
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const die = (n, cls = '') => `<svg class="die ${cls}" viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="8"/>${PIPS[n].map(i => `<circle cx="${10 + i % 3 * 10}" cy="${10 + (i / 3 | 0) * 10}" r="3.600"/>`).join('')}</svg>`;
async function rollOff(e, slots) {
  let skip; const tap = new Promise(go => { skip = go; }), hold = ms => Promise.race([arena.wait(ms), tap]);
  addEventListener('pointerdown', skip); addEventListener('keydown', skip);
  const safe = e.rolls.map(a => a.some(n => n >= RULES.safe));
  msg(`A tie! Roll ${RULES.safe} or more to save your card.`);
  slots.forEach(x => x.insertAdjacentHTML('beforeend', '<div class="dice panel"><div></div><b></b></div>'));
  const box = slots.map(x => $('.dice', x)), face = () => 1 + Math.floor(rnd() * 6);
  Sound.fx('dice');
  for (let k = 0; k < (save.set.calm ? 1 : 7); k++) { box.forEach((b, i) => { b.firstChild.innerHTML = e.rolls[i].map(() => die(face(), 'spin')).join(''); }); await hold(85); }
  box.forEach((b, i) => { b.firstChild.innerHTML = e.rolls[i].map(n => die(n, n >= RULES.safe ? 'ok' : 'no')).join(''); b.lastChild.textContent = safe[i] ? 'Safe' : 'Shredded'; b.classList.add(safe[i] ? 'safe' : 'lost'); });
  say(e.rolls.map((a, i) => `${i ? duel?.r.name + ' rolls' : 'A tie. You roll'} ${a.join(', ')}: ${safe[i] ? 'safe' : 'shredded'}.`).join(' '));
  Sound.fx(safe[0] ? 'good' : 'bad');
  await hold(900); await arena.wait(120);
  removeEventListener('pointerdown', skip); removeEventListener('keydown', skip);
}
function shredder(el) {
  const inner = el.innerHTML, n = 9;
  el.style.setProperty('--v', save.set.speed);
  el.innerHTML = `<div class="shr"><div class="feed">${inner}</div>${Array.from({ length: n }, (_, i) => `<div class="cut" style="--i:${i};--x:${i * 100 / n}%;--r:${((i * 37) % 23) - 11}deg;--d:${((i * 53) % 9) * .02}s"><div>${inner}</div></div>`).join('')}<div class="jaw"></div></div>`;
}
let gain = 0, ended = null;
function settle(r, over) {
  gain = 0; ended = null;
  const tally = save.met[r.id] ||= [0, 0];
  if (over !== 'draw') tally[over === 'a' ? 0 : 1]++;
  if (over === 'a') {
    save.tale.won++;
    if (Desk && duel.s.p[0].hp === duel.s.p[0].max) globalThis.Trophies.earn(save, 'PERFECT');
    const mid = save.dun?.now?.k === 'f', alone = solo();
    gain = Sim.reward(save.stage, volume(), save.mode, mid);
    save.bank += gain; save.won += gain; save.wins++;
    if (mid) save.dun.now = null;
    else {
      save.beat++; if (!alone) save.best = Math.max(save.best, Math.min(LEVELS - 2, save.stage + 1));
      if (alone) ended = endRun('solo');
      else { save.dun = null; save.stage++; if (save.stage === LEVELS) ended = endRun('clear'); }
    }
  } else if (over === 'b') { save.losses++; ended = endRun('lost'); }
  ended ||= checkRun();
}
async function finish(r, over) {
  const D = duel, me = D.n;
  msg('');
  if (D.tut !== undefined) { arena.fall(1); await arena.wait(350); await arena.cheer(0); if (duel?.n === me) taught(); return; }
  Sound.play(over === 'a' ? 'win' : 'lose');
  if (over !== 'a') await Promise.all([arena.fall(0), over === 'draw' && arena.fall(1)]);
  else { arena.fall(1); await arena.wait(350); await arena.cheer(0); }
  if (duel?.n !== me) return;
  $('.clash').innerHTML = '';
  modal.dataset.lock = 1;
  const b = (t, a, go) => `<button class="btn ${go ? 'go' : ''}" ${a}>${t}</button>`;
  const out = D.s.why === 'cards', inside = !!save.dun, nx = inside && over === 'draw' ? r : foe(save.stage), d = deck().length, own = legal(), full = cap(), short = !inside && own < full;
  const head = over === 'a' ? (ended?.why === 'clear' ? 'The book is open' : ended?.why === 'solo' ? 'Dungeon cleared' : 'You win') : over === 'b' ? (ended ? 'Run over' : 'Torn up') : 'A draw';
  const tornList = D.s.p[0].torn.length ? `<div class="gone"><p><b>Shredded for good</b></p><div>${D.s.p[0].torn.map(id => `<span>${Art.ink(byId[id].ink, 17)}${byId[id].n}${gem(byId[id].r)}</span>`).join('')}</div></div>` : '<p>You kept every card.</p>';
  const N = Sim.DUNGEONS[save.stage], tally = `<div class="stake"><b>${inside ? d : full}</b><small>${inside ? `of ${full} cards` : 'card deck'}</small></div>`;
  const next = ended ? '' : inside && over === 'a' ? `<p>The way is clear. Your deck has ${d} of ${full} cards.</p>`
    : `<div class="nxt">${face1(nx, N.scene)}<div><h3>${inside ? `Again: ${nx.name}` : `Next: ${N.name}`}</h3><p>${inside ? '' : `${nx.name}, `}${Sim.life(nx.lv)} HP each. Pays ${coins(Sim.reward(save.stage, volume(), save.mode, save.dun?.now?.k === 'f'))}</p></div>${tally}</div>${inside ? '' : `<p>${short ? `You own ${own} usable cards. The next dungeon needs ${full}.` : d < full ? `Your deck has ${d} of ${full} cards. Fill it from ${save.hold.length ? 'your reserve box, or at random' : 'your collection at random'} to go on.` : 'Your deck is ready.'}</p>`}`;
  const menu = ended ? endMenu(ended)
    : inside ? `<div class="menu">${over === 'a' ? b('Back to the map', 'data-go="rivals"', true) : b('Fight again', 'data-face', true)}${d < full ? b('Fill deck', 'data-go="refill"') : ''}</div>`
    : `<div class="menu">${short ? b('Main menu', 'data-go="title"', true) : d < full ? b('Fill deck', 'data-go="refill"', true) : b(`Enter ${N.name}`, 'data-enter="run"', true)}${canEnd() ? b('End run', 'data-end') : ''}${d < full && !short ? '' : b('Collection', 'data-go="deck"')}</div>`;
  open(`<div class="res" style="margin:auto"><h2>${head}</h2><p style="font-size:19px"><b>${r.name}:</b> ${over === 'a' ? r.win : over === 'b' ? r.lose : 'Neither of us, then.'}</p>
${out ? `<p>${over === 'a' ? `${r.name} ran out of cards.` : 'You ran out of cards.'}</p>` : ''}${gain ? `<div class="earn">${COIN}<b>+${gain}</b></div>` : over === 'b' ? '<p>No coins for this duel.</p>' : ''}${tornList}${ended ? endText(ended) : next}${menu}</div>`);
  if (gain) Sound.fx('coin');
  $('.dlg', modal).style.maxWidth = '760px';
}

const GO = { dex, foes, title, rivals: onward, shop, refill, deck: () => { Sound.play('title'); builder(); }, how: () => how(), set: settings, resume: () => { const d = save.duel; d ? begin(rivalOf(d.r), d.s) : onward(); } };
function route(t) {
  const d = t.dataset;
  if (d.go) { click('tick'); if (!['set', 'how'].includes(d.go)) { delete modal.dataset.lock; modal.innerHTML = ''; if (d.go !== 'resume') duel = null; } return GO[d.go](); }
  if (d.mode) { click('tick'); mode = d.mode; $('.page').scrollTop = 0; return redraw(); }
  if (d.enter) { click('tick'); return enter(d.enter); }
  if (d.step) return step(+d.step);
  if ('face' in d) { click('tick'); return face(); }
  if ('on' in d) { click('tick'); return moveOn(); }
  if (d.grab) return grab(+d.grab);
  if (d.mark) return mark(+d.mark);
  if ('settle' in d) return choose();
  if (d.pick) return pick(+d.pick);
  if ('play' in d) { Sound.wake(); return commit(d.play === 'burst'); }
  if (d.put) return put(d.put);
  if (d.cut) return cut(d.cut);
  if (d.peek) return look(d.peek, 'l');
  if (d.look) return look(d.look);
  if (d.fin) return ending(+d.fin);
  if (d.rival) return meet(d.rival);
  if (d.dex) { click('tick'); dexTab = d.dex; $('.page').scrollTop = 0; return redraw(); }
  if (d.shred) return shred(d.shred);
  if (d.sure) return shred(d.sure, true);
  if (d.up) { click('tick'); return bench(d.up); }
  if (d.improve) return improve(d.improve, d.of);
  if ('over' in d) return shredOver();
  if ('buy' in d) return buy();
  if ('more' in d) { delete modal.dataset.lock; close(); return buy(); }
  if ('rip' in d) return tearOpen();
  if (d.kind) return setSure(d.kind);
  if (d.want) return setWant(d.want);
  if (d.qty) return setAmount(d.qty);
  if (d.view) return viewPull(+d.view);
  if (d.turn) return d.turn === 'all' ? turnAll() : turnUp(+d.turn);
  if ('end' in d) { const sure = d.end === 'yes'; if (sure || modal.innerHTML) { delete modal.dataset.lock; modal.innerHTML = ''; } if (screen === 'duel') { duel = null; rivals(); } return stopRun(sure); }
  if (d.pack) { click('tick'); pack = d.pack; return redraw(); }
  if ('box' in d) return askBox();
  if ('buybox' in d) return buyBox();
  if (d.draft) return draft(+d.draft);
  if (d.lucky) return lucky(+d.lucky);
  if ('auto' in d) return auto();
  if ('clear' in d) { if (locked()) return click('no'); click('fold'); target().length = 0; store(); return redraw(); }
  if ('close' in d) { click('tick'); return close(); }
  if ('begin' in d) { click('good'); begun = true; title(); return refund() || (save.fin ? ending(0) : offer()); }
  if ('export' in d) return exportSave();
  if ('import' in d) return importSave();
  if ('load' in d) return loadSave();
  if ('copy' in d) { const x = $('.dump'); x.select(); return navigator.clipboard?.writeText(x.value).then(() => { t.textContent = 'Copied'; }, () => toast('Select the text and copy it.')); }
  if ('exit' in d) return Desk.quit();
  if ('refresh' in d) return refresh(t);
  if ('tut' in d) { click('good'); return tutorial(); }
  if ('skip' in d) { click('tick'); return title(); }
  if ('quit' in d) { click('tick'); modal.innerHTML = ''; return title(); }
  if ('reset' in d) { click('no'); if (t.dataset.again) { const set = save.set; save = newBook({ set, ...(save.ach ? { ach: save.ach } : {}) }); store(); modal.innerHTML = ''; return title(); } t.dataset.again = 1; t.textContent = 'Erase cards and coins?'; }
}
document.addEventListener('click', e => {
  Sound.wake();
  const t = e.target.closest('button');
  if (e.target.closest('a') || t && ('import' in t.dataset || 'refresh' in t.dataset)) away = Date.now();
  else if (t && !t.disabled && save.set.full && !wide()) goWide(true);
  if (t && !t.disabled) return route(t);
  if (!e.target.closest('a') && $('.finale')) return ending(+$('[data-fin]').dataset.fin);
  if (e.target === modal && modal.innerHTML) close();
});
document.addEventListener('input', e => {
  const id = e.target.id, s = save.set;
  if (id === 's-music') s.music = +e.target.value;
  else if (id === 's-sfx') s.sfx = +e.target.value;
  else if (id === 's-speed') s.speed = +e.target.value;
  else if (id === 's-calm') s.calm = e.target.checked;
  else if (id === 's-full') {
    const on = e.target.checked, box = e.target;
    s.full = on; store();
    return void goWide(on).then(r => { if (r === false && on) { s.full = false; box.checked = false; store(); toast("Your browser didn't allow fullscreen."); } });
  }
  else return;
  apply(); store();
});
document.addEventListener('change', e => {
  const k = e.target.dataset.drop, v = e.target.value;
  if (k) { click('tick'); if (k === 'sort') { save.set.sort = v; store(); } else if (k === 'elem') elem = v; else if (k === 'rare') rare = v; else filt = v; return redraw(); }
  if (e.target.id === 's-sfx') Sound.fx('clean');
});
document.addEventListener('keydown', e => {
  Sound.wake();
  if (modal.innerHTML) {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = $$('button:not([disabled]),input,select,textarea', modal), i = f.indexOf(document.activeElement);
      if (f.length && ((e.shiftKey && i <= 0) || (!e.shiftKey && i === f.length - 1))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
    return;
  }
  if (screen === 'duel' && duel) {
    if (e.key === 'Escape') return settings();
    const n = +e.key;
    if (n >= 1 && n <= RULES.hand && !duel.busy) return pick(n - 1);
    if (e.key === 'Enter' && duel.sel !== null && !e.target.closest('[data-play],[data-go],[data-peek]')) { e.preventDefault(); return commit(false); }
    if (e.key.toLowerCase() === 'b' && duel.sel !== null) return commit(true);
  } else if (e.key === 'Escape' && screen !== 'title') title();
});

try { arena = await makeArena($('#arena')); } catch (e) { console.warn('3D unavailable', e.message); arena = stub(); }
apply();
window.__qa = { state: () => ({ screen, tut: duel?.tut, busy: duel?.busy, over: duel?.s.over, hp: duel?.s.p.map(p => p.hp), round: duel?.s.round }), arena, save: () => save, Sound };
title();
checkVersion();
if (old && !kept) open(`<h2>New rules</h2><p>Cards now come from booster packs, which you buy with coins from duels. You start with 15 common cards.</p><p>In each clash, the card that takes more damage is destroyed for good.</p><p>Your old collection does not carry over, but your settings do.</p><div class="menu"><button class="btn go" data-close>Start fresh</button></div>`);
