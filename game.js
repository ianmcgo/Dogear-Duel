import { makeArena } from './arena.js';

const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const app = $('#app'), modal = $('#modal'), fly = $('#fly');
const { byId, NAMES, RIVALS, RULES, STATUS, INKS } = Sim;
const KEY = 'dogear.v1';
const fresh = () => ({ v: 1, owned: [...Sim.STARTER, ...Sim.STARTER_EXTRA], decks: [Sim.STARTER.slice(), Sim.STARTER.slice(), Sim.STARTER.slice()], cur: 0, beat: {}, wins: 0, losses: 0, fresh: [], seen: false, all: false, set: { music: 55, sfx: 80, speed: 1, calm: matchMedia('(prefers-reduced-motion: reduce)').matches }, duel: null });
let save = fresh();
try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.v === 1) save = { ...save, ...j, set: { ...save.set, ...j.set } }; } catch (e) {}
save.owned = save.owned.filter(i => byId[i]);
save.decks = save.decks.map(d => { const k = [...new Set(d)].filter(i => byId[i]); return k; });
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const owned = () => save.all ? Sim.CARDS.map(c => c.id) : save.owned;
const deck = () => save.decks[save.cur];
const rivalOf = id => RIVALS.find(r => r.id === id);
const rnd = Math.random;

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
const words = c => Sim.text(c).map(f => `<p><b>${f.lead}${f.cost ? ' ' + f.cost.map(k => Art.ink(k, 18)).join('') : ''}:</b> ${inky(f.body)}</p>`).join('');
const plain = c => `${c.n}, ${NAMES[c.c]}, ${INKS[c.ink].name}, Bite ${c.p}, Speed ${c.s}. Rows: ${[...c.z].map(k => ({ F: 'fang', G: 'guard', '.': 'empty' })[k]).join(', ')}. ${Sim.text(c).map(f => f.lead + ': ' + f.body.replace(/\{(\w)\}/g, (_, k) => INKS[k].name + ' ink')).join(' ')}`;
function card(id, { side = 'r', tag = 'button', cls = '', attr = '' } = {}) {
  const c = byId[id];
  return `<${tag} class="card ${side} ink-${c.ink} ${cls}" data-id="${id}" ${tag === 'button' ? 'type="button"' : ''} aria-label="${plain(c)}" ${attr}>
<div class="stock"><div class="h">${Art.ink(c.ink, 20)}<b>${c.n}</b></div><div class="pic"><img alt="" data-art="${id}"><span>${NAMES[c.c]}</span></div>
<div class="stat"><span><i class="lg">Bite </i><i class="sm"><svg viewBox="0 0 12 13"><path d="M1 1 L11 6.500 L1 12Z" fill="#fff"/></svg></i>${c.p}</span><span><i class="lg">Speed </i><i class="sm"><svg viewBox="0 0 12 13"><path d="M7 0 L1 7.500 H5 L4 13 L11 5 H7Z" fill="#fff"/></svg></i>${c.s}</span></div>
<div class="tx">${words(c) || '<p><em>No tricks. Just teeth.</em></p>'}</div></div><div class="tabs">${tabs(c.z)}</div></${tag}>`;
}
const back = (ink, tag = 'div') => `<${tag} class="card back ink-${ink}"><div class="stock">${Art.ink(ink, 60)}</div></${tag}>`;
function paint(root) {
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

let parade = 0;
function title() {
  screen = 'title'; duel = null; parade++;
  Sound.play('title');
  const word = 'Dogear Duel';
  html(app, `<main class="title"><h1 class="logo" aria-label="${word}">${[...word].map((c, i) => c === ' ' ? '<i></i>' : `<span aria-hidden="true" style="--r:${[-5, 3, -2, 5, -4, 3, 0, -4, 4, -3, 5][i]}deg;--y:${[2, -3, 3, 0, -2, 3, 0, -2, 3, -3, 1][i]}%;--d:${.06 * i}s">${c}</span>`).join('')}</h1>
<nav class="menu"><button class="btn go" data-go="${save.duel ? 'resume' : 'rivals'}">${save.duel ? 'Resume duel' : 'Duel'}</button>${save.duel ? '<button class="btn" data-go="rivals">Rivals</button>' : ''}<button class="btn" data-go="deck">Cards and deck</button><button class="btn" data-go="how">How to play</button><button class="btn" data-go="set">Settings</button></nav></main>`);
  arena.lift(.02); arena.scene('meadow');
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

function rivals() {
  screen = 'rivals'; parade++;
  Sound.play('title');
  const reach = RIVALS.findIndex(r => !save.beat[r.id]);
  html(app, `<main class="page"><div class="wrap"><div class="hd"><h2>Choose a rival</h2><button class="btn" data-go="deck">Edit deck</button><button class="btn" data-go="title">Back</button></div><div class="rivals">${RIVALS.map((r, i) => {
    const open = save.all || reach < 0 || i <= reach, S = Art.SCENES[r.scene];
    return `<button class="rv panel" data-duel="${r.id}" ${open ? '' : 'disabled'}><div class="sc" style="background:${S.sky};--g:${S.page}"><img alt="" data-art="${Object.keys(byId).find(k => byId[k].c === r.c)}"></div><div class="bd"><h3>${open ? r.name : 'Not met yet'}</h3><p>${open ? `${r.title}, ${r.hp} HP` : `Beat ${RIVALS[i - 1].name} first`}</p></div>${save.beat[r.id] ? `<span class="dn">Beaten${save.beat[r.id] > 1 ? ' ' + save.beat[r.id] + ' times' : ''}</span>` : ''}</button>`;
  }).join('')}</div></div></main>`);
}

let filt = 'all';
function builder() {
  screen = 'deck'; parade++;
  const own = new Set(owned()), nw = new Set(save.fresh);
  const list = Sim.CARDS.filter(c => filt === 'all' || (filt === 'in' ? deck().includes(c.id) : c.ink === filt));
  const y = $('.page')?.scrollTop || 0, d = deck();
  const cnt = k => d.filter(i => byId[i].ink === k).length;
  html(app, `<main class="page"><div class="wrap"><div class="hd"><h2>Cards and deck</h2><button class="btn go" data-go="rivals">To the duel</button><button class="btn" data-go="title">Back</button></div>
<div class="build"><div><div class="filt" role="group" aria-label="Filter cards">${[['all', 'All'], ['in', 'In deck'], ...Object.keys(INKS).map(k => [k, Art.ink(k, 18) + INKS[k].name])].map(([k, t]) => `<button class="chip" id="f-${k}" data-filt="${k}" aria-pressed="${filt === k}">${t}</button>`).join('')}</div>
<div class="grid">${list.map(c => own.has(c.id) ? card(c.id, { cls: (d.includes(c.id) ? 'in' : '') + (nw.has(c.id) ? ' new' : ''), attr: `data-put="${c.id}" id="g-${c.id}" aria-pressed="${d.includes(c.id)}"` }) : `<div class="hid" title="Win duels to find this card">${back(c.ink)}</div>`).join('')}</div></div>
<aside class="side panel"><h3><span>Deck ${save.cur + 1}</span><span style="${d.length === RULES.deck ? '' : 'color:var(--red)'}">${d.length} of ${RULES.deck}</span></h3>
<div class="two" style="margin-top:10px">${[0, 1, 2].map(i => `<button class="chip" id="slot-${i}" data-slot="${i}" aria-pressed="${save.cur === i}" style="flex:1;justify-content:center;background:#f0e6d3" aria-label="Deck ${i + 1}">${i + 1}</button>`).join('')}</div>
<div class="list">${d.slice().sort((a, b) => 'ETHDB'.indexOf(byId[a].ink) - 'ETHDB'.indexOf(byId[b].ink)).map(i => `<button data-put="${i}" id="l-${i}" aria-label="Remove ${byId[i].n}">${Art.ink(byId[i].ink, 17)}<span>${byId[i].n}</span><small>Bite ${byId[i].p}</small></button>`).join('')}</div>
<p style="margin:0 0 10px;font-size:15px;color:var(--soft)">${own.size} of ${Sim.CARDS.length} cards found. ${cnt('B') > 9 ? 'Bare cards give no ink, so bursts will be rare.' : 'Fewer ink colours means more bursts.'}</p>
<div class="two"><button class="btn" data-auto id="auto">Fill for me</button><button class="btn" data-clear id="clear">Clear</button></div></aside></div></div></main>`);
  $('.page').scrollTop = y;
}
function put(id) {
  const d = deck(), i = d.indexOf(id);
  if (i >= 0) { d.splice(i, 1); click('fold'); }
  else if (d.length >= RULES.deck) { click('no'); return toast('Your deck is full. Take a card out first.'); }
  else { d.push(id); click('flip'); }
  save.fresh = save.fresh.filter(x => x !== id);
  store(); redraw();
}
function redraw() { const f = document.activeElement?.id; builder(); if (f) document.getElementById(f)?.focus({ preventScroll: true }); }
function auto() {
  const own = owned(), d = deck(), n = {};
  for (const i of own) if (byId[i].ink !== 'B') n[byId[i].ink] = (n[byId[i].ink] || 0) + 1 + d.includes(i) * .5;
  const best = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
  const rank = i => (best.includes(byId[i].ink) ? 2 : 0) + (byId[i].ink === 'B' ? 1 : 0) + byId[i].p * .3 + rnd() * .6;
  for (const i of own.filter(i => !d.includes(i)).sort((a, b) => rank(b) - rank(a))) if (d.length < RULES.deck) d.push(i);
  click('flip'); store(); redraw();
}
let toastT;
function toast(t) {
  $('.toast')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="toast say panel" role="status" style="position:fixed;bottom:24px;z-index:20">${t}</div>`);
  clearTimeout(toastT); toastT = setTimeout(() => $('.toast')?.remove(), 2600);
}

let lastFocus;
function open(body) { if (!modal.innerHTML) lastFocus = document.activeElement; html(modal, `<div class="dlg panel" role="dialog" aria-modal="true">${body}</div>`); ($('.go', modal) || $('button', modal))?.focus({ preventScroll: true }); modal.scrollTop = 0; }
function close() { if (modal.dataset.lock) return; modal.innerHTML = ''; lastFocus?.isConnected && lastFocus.focus(); }
function how(next) {
  open(`<h2>How to play</h2><p>You and your rival each pick a card in secret. Both cards open at once and their edges meet, row by row.</p>
<div class="demo"><div class="slot a">${card('moth1', { tag: 'div' })}</div><div class="slot b">${card('tusk1', { tag: 'div', side: 'l' })}</div></div>
<ul class="rules">
<li>${tab('F')}<span><b>A fang bites.</b> Facing an empty row, it deals the card's full Bite.</span></li>
<li>${tab('G')}<span><b>A guard blocks</b> the fang across from it.</span></li>
<li><svg viewBox="0 0 72 72"><g transform="translate(-4 0)">${TAB.F}</g><g transform="translate(76 0) scale(-1 1)">${TAB.F}</g></svg><span><b>Fang meets fang:</b> both still bite, for half, rounded up.</span></li>
<li>${Art.ink('E', 34)}<span><b>Ink.</b> Each coloured card you play leaves one drop. Spend drops on bursts.</span></li>
<li><svg viewBox="0 0 40 40"><path d="M4 4 H24 L36 16 V36 H4Z" fill="#fffaf0" stroke="#5a4a5a" stroke-width="3"/><path d="M24 4 V16 H36Z" fill="#5a4a5a"/></svg><span><b>Dog-eared card.</b> The oldest card in each hand is face up to the other player. So is yours.</span></li>
<li><svg viewBox="0 0 40 40"><path d="M23 2 L8 23 H19 L15 38 L32 16 H21Z" fill="#f2b632" stroke="#5a4a5a" stroke-width="2.500" stroke-linejoin="round"/></svg><span><b>Speed.</b> The faster card strikes first. A knockout stops the reply. Ties strike together.</span></li></ul>
<p style="margin-top:14px">You start with ${RULES.hp} HP. From round ${RULES.tearFrom} the pages tear and both sides lose HP, so nobody can stall.</p>
<div class="menu"><button class="btn go" ${next ? `data-duel="${next}"` : 'data-close'}>${next ? 'Start the duel' : 'Got it'}</button></div>`);
}
function settings() {
  const s = save.set;
  open(`<h2>Settings</h2><div class="set">
<label for="s-music">Music</label><input type="range" id="s-music" min="0" max="100" value="${s.music}">
<label for="s-sfx">Sound effects</label><input type="range" id="s-sfx" min="0" max="100" value="${s.sfx}">
<label for="s-speed">Duel speed</label><select id="s-speed">${[[.75, 'Slow'], [1, 'Normal'], [1.6, 'Fast'], [2.6, 'Very fast']].map(([v, t]) => `<option value="${v}" ${+s.speed === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
<label for="s-calm">Less motion</label><input type="checkbox" id="s-calm" ${s.calm ? 'checked' : ''}>
<label for="s-all">Unlock every card and rival</label><input type="checkbox" id="s-all" ${save.all ? 'checked' : ''}></div>
<p style="margin:16px 0 0;font-size:15px;color:var(--soft)">Your cards are saved in this browser only.</p>
<div class="menu"><button class="btn go" data-close>Done</button>${screen === 'duel' ? '<button class="btn" data-quit>Leave duel</button>' : '<button class="btn" data-reset>Start over</button>'}</div>`);
}

function start(id) {
  const r = rivalOf(id);
  if (deck().length !== RULES.deck) { modal.innerHTML = ''; toast(`Your deck needs ${RULES.deck} cards. It has ${deck().length}.`); return builder(); }
  modal.innerHTML = '';
  begin(r, Sim.create({ seed: (rnd() * 2 ** 31) | 0, a: deck(), b: r.deck, hpB: r.hp }), true);
}
function begin(r, s, intro) {
  screen = 'duel'; parade++;
  duel = { r, s, sel: null, busy: true, tip: !save.wins, n: Symbol() };
  save.duel = { r: r.id, s }; store();
  Sound.play(r.boss ? 'boss' : 'battle');
  html(app, `<main class="duel"><div class="bar"><section class="who panel" id="w0" aria-label="You"></section><div class="mid"><span class="rd"></span><button class="btn" data-go="set" aria-label="Menu">Menu</button></div><div><section class="who foe panel" id="w1" aria-label="${r.name}"></section><div class="rhand"></div></div></div>
<div class="stage"><div class="say panel"></div></div>
<div class="foot"><div class="hand away"></div><div class="detail panel"></div><div class="act"></div></div><div class="clash"></div></main>`);
  const f = $('.foot'), a = $('.act');
  if (!matchMedia('(max-width:760px),(max-height:620px)').matches) f.prepend(a);
  arena.lift(innerWidth < 761 ? .2 : .15);
  arena.fold(0); arena.fold(1); arena.scene(r.scene);
  hud([s.p[0].hp, s.p[1].hp], [s.p[0].ink, s.p[1].ink]); status();
  const me = duel.n;
  (async () => {
    if (intro) { msg(`<b>${r.name}:</b> ${r.say}`); await arena.wait(2100); }
    if (duel?.n === me) turn();
  })();
}
const msg = (t, big) => { const e = $('.stage .say'); if (e) { e.innerHTML = t; e.classList.toggle('big', !!big); } };
const TIPS = ['Pick a card. Your red fangs line up with the rival\'s card, row by row.', 'The rival\'s dog-eared card is face up, at the top right. Would you play it, in their place?', 'Ink drops collect under your HP. A card with a Burst can spend them.', 'Slow cards hit hard, but a faster card can knock you out before you reply.'];
function hud(hp, ink) {
  const { r, s } = duel;
  [0, 1].forEach(i => {
    const el = $('#w' + i), max = s.p[i].max;
    if (!el.firstChild) el.innerHTML = `<div class="nm"><span>${i ? r.name : 'You'}</span><b></b></div><div class="hp"><i></i><i></i></div><div class="well"></div><div class="sts"></div>`;
    $('.nm b', el).textContent = hp[i];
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
const GOOD = { rally: 1, ward: 1, quick: 1 };
function status() {
  const { s } = duel;
  [0, 1].forEach(i => {
    const st = s.p[i].st;
    $('#w' + i + ' .sts').innerHTML = Object.keys(st).map(k => `<span class="st ${GOOD[k] ? 'good' : ''}">${({ daze: 'Text blank', slow: 'Strikes last', sag: `Bite -${st[k]}`, rally: `Bite +${st[k]}`, ward: `Blocks ${st[k]}`, bleed: `Frays, ${st[k]} left`, open: 'Hand seen', quick: 'Strikes first' })[k]}</span>`).join('');
  });
  $('.rd').textContent = s.round >= RULES.tearFrom ? `Round ${s.round}, pages tearing` : `Round ${s.round}`;
}
function rhand() {
  const p = duel.s.p[1];
  html($('.rhand'), p.hand.map((id, i) => i === 0 || p.st.open ? `<button class="bk fc" data-peek="${id}" aria-label="Rival's card: ${byId[id].n}"><img alt="" data-art="${id}">${Art.ink(byId[id].ink, 18)}</button>` : `<div class="bk" style="background:${Art.INK[byId[id].ink].c}">${Art.ink(byId[id].ink, 22)}</div>`).join(''));
}
function turn() {
  const { s, r } = duel;
  duel.busy = false; duel.sel = null;
  arena.fold(0); arena.fold(1);
  $('.clash').innerHTML = ''; $('.clash').classList.remove('met');
  status(); rhand();
  html($('.hand'), s.p[0].hand.map((id, i) => card(id, { cls: i === 0 ? 'ear' : '', attr: `data-pick="${id}"` })).join(''));
  $('.hand').classList.remove('away');
  msg(duel.tip && TIPS[s.round - 1] || '');
  act();
  duel.reply = Sim.think(s, 1, r.skill, rnd);
  say(`Round ${s.round}. Choose a card.`);
}
function act() {
  const { s, sel } = duel, a = $('.act'), d = $('.detail');
  for (const c of $$('.hand .card')) { c.classList.toggle('sel', c.dataset.id === sel); c.setAttribute('aria-pressed', c.dataset.id === sel); }
  if (!sel) {
    a.innerHTML = ''; d.innerHTML = '<p>Tap a card to read it. Your first card is dog-eared: the rival can see it.</p>'; return;
  }
  const c = byId[sel], b = Sim.burstOf(c), can = Sim.canBurst(s.p[0], sel);
  a.innerHTML = `<button class="btn ${can ? '' : 'go'}" data-play>Play it</button>${b ? `<button class="btn ${can ? 'go' : ''}" data-play="burst" ${can ? '' : 'disabled'}>Burst ${Sim.text(c).find(f => f.cost).cost.map(k => Art.ink(k, 18)).join('')}</button>` : ''}`;
  d.innerHTML = `<h3>${Art.ink(c.ink, 20)}${c.n}<small>Bite ${c.p}, Speed ${c.s}</small></h3>${words(c) || '<p>No tricks. Just teeth.</p>'}`;
  if (sel === s.p[0].hand[0] && !duel.tip) msg('Careful, this card is dog-eared. Your rival can see it.');
  else if (!duel.tip) msg('');
}
function pick(id) { if (!duel || duel.busy) return; Sound.wake(); if (duel.sel === id) return; duel.sel = id; Sound.fx('pick'); act(); }

const float = (side, t, cls = '', y = 2.3) => {
  const [x, py] = arena.point(side, y), e = document.createElement('div');
  e.className = 'num ' + cls; e.textContent = t; e.style.left = x + (rnd() - .5) * 40 + 'px'; e.style.top = Math.max(120, py) + 'px';
  fly.append(e); setTimeout(() => e.remove(), 1200);
};
async function commit(useBurst) {
  if (!duel || duel.busy || !duel.sel) return;
  const D = duel, { s, r } = D, me = D.n, gone = () => duel?.n !== me;
  if (useBurst && !Sim.canBurst(s.p[0], D.sel)) return Sound.fx('no');
  D.busy = true;
  const picks = [{ id: D.sel, burst: !!useBurst }, D.reply];
  const wasOpen = [0, 1].map(i => ({ ...s.p[i].st }));
  const log = Sim.step(s, picks);
  save.duel = s.over ? null : { r: r.id, s };
  if (s.over) settle(r, s.over);
  store();
  msg(''); $('.act').innerHTML = ''; $('.hand').classList.add('away'); $('.rhand').innerHTML = '';
  Sound.fx('flip');
  const box = $('.clash');
  box.innerHTML = [0, 1].map(i => `<div class="slot ${i ? 'b' : 'a'} in">${back(byId[picks[i].id].ink)}</div>`).join('');
  await arena.wait(520); if (gone()) return;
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
  for (const e of log) {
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
      hud(e.hp, e.ink);
      if (e.dmg > 0) {
        Sound.fx(e.dmg >= 6 ? 'big' : 'clean'); float(foe, '-' + e.dmg);
        say(`${name} deal${you ? '' : 's'} ${e.dmg} damage.`);
        if (e.warded) float(foe, `Ward blocks ${e.warded}`, 'sm steel', 1.5);
        await Promise.all([arena.react(foe, 'hit', e.dmg), arena.back(e.who)]);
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
    else if (e.k === 'spill' || e.k === 'steal') { hud(e.hp, e.ink); Sound.fx('ink'); float(e.who, e.k === 'spill' ? `-${e.n} ink` : 'Stole ink', 'sm dusk'); await arena.wait(420); }
    else if (e.k === 'buff') { Sound.fx('good'); float(e.who, ({ bite: `Bite +${e.n}`, pierce: 'Pierce', drain: 'Drain', first: 'First', ward: `Ward ${e.n}` })[e.what], 'sm good'); await arena.wait(420); }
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
let prize = [];
function settle(r, over) {
  prize = [];
  if (over === 'a') {
    const first = !save.beat[r.id];
    save.beat[r.id] = (save.beat[r.id] || 0) + 1; save.wins++;
    const have = new Set(save.owned), mix = a => Sim.shuffle({ rng: (rnd() * 1e9) | 0 }, a);
    const pool = [...mix(r.deck.filter(i => !have.has(i))), ...mix(Sim.CARDS.map(c => c.id).filter(i => !have.has(i) && !r.deck.includes(i)))];
    prize = pool.slice(0, first ? 4 : 3);
    save.owned.push(...prize); save.fresh = [...save.fresh, ...prize].slice(-24);
  } else if (over === 'b') save.losses++;
}
async function finish(r, over) {
  const D = duel, me = D.n;
  msg(''); Sound.play(over === 'a' ? 'win' : 'lose');
  if (over !== 'a') await Promise.all([arena.fall(0), over === 'draw' && arena.fall(1)]);
  else { arena.fall(1); await arena.wait(350); await arena.cheer(0); }
  if (duel?.n !== me) return;
  const i = RIVALS.indexOf(r), nx = RIVALS[i + 1], done = over === 'a' && r.boss;
  $('.clash').innerHTML = '';
  modal.dataset.lock = 1;
  open(`<div class="res" style="margin:auto"><h2>${over === 'a' ? (done ? 'The book is open' : 'You win') : over === 'b' ? 'Torn up' : 'A draw'}</h2><p style="font-size:19px"><b>${r.name}:</b> ${over === 'a' ? r.win : over === 'b' ? r.lose : 'Neither of us, then.'}</p>
${prize.length ? `<p>${prize.length} new cards for your collection</p><div class="prize">${prize.map((id, k) => card(id, { tag: 'div', attr: `style="animation-delay:${k * .12}s"` })).join('')}</div>` : over === 'a' ? '<p>You already own every card.</p>' : '<p>Try fewer ink colours in your deck, so your bursts come up more often.</p>'}
<div class="menu">${over === 'a' && nx ? `<button class="btn go" data-duel="${nx.id}">Next: ${nx.name}</button><button class="btn" data-go="deck">Edit deck</button>` : `<button class="btn go" data-duel="${r.id}">Rematch</button><button class="btn" data-go="deck">Edit deck</button>`}<button class="btn" data-go="rivals">Rivals</button></div></div>`);
  $('.dlg', modal).style.maxWidth = '940px';
}

const GO = { title, rivals, deck: () => { Sound.play('title'); builder(); }, how: () => how(), set: settings, resume: () => { const d = save.duel; d ? begin(rivalOf(d.r), d.s) : rivals(); } };
function route(t) {
  const d = t.dataset;
  if (d.go) { click('tick'); if (!['set', 'how'].includes(d.go)) { delete modal.dataset.lock; modal.innerHTML = ''; if (d.go !== 'resume') duel = null; } return GO[d.go](); }
  if (d.duel) { click('tick'); delete modal.dataset.lock; if (!save.seen) { save.seen = true; store(); return how(d.duel); } return start(d.duel); }
  if (d.pick) return pick(d.pick);
  if ('play' in d) { Sound.wake(); return commit(d.play === 'burst'); }
  if (d.put) return put(d.put);
  if (d.filt) { click('tick'); filt = d.filt; return redraw(); }
  if (d.slot) { click('tick'); save.cur = +d.slot; store(); return redraw(); }
  if ('auto' in d) return auto();
  if ('clear' in d) { click('fold'); save.decks[save.cur] = []; store(); return redraw(); }
  if ('close' in d) { click('tick'); return close(); }
  if (d.peek) { click('flip'); return open(`<h2>${duel.r.name} holds</h2><div class="one">${card(d.peek, { tag: 'div', side: 'l' })}</div><div class="menu"><button class="btn go" data-close>Back</button></div>`); }
  if ('quit' in d) { click('tick'); modal.innerHTML = ''; return title(); }
  if ('reset' in d) { click('no'); if (t.dataset.sure) { const set = save.set; save = { ...fresh(), set }; store(); modal.innerHTML = ''; return title(); } t.dataset.sure = 1; t.textContent = 'Erase all progress?'; }
}
document.addEventListener('click', e => {
  Sound.wake();
  const t = e.target.closest('button');
  if (t && !t.disabled) return route(t);
  if (e.target === modal && modal.innerHTML) close();
});
document.addEventListener('input', e => {
  const id = e.target.id, s = save.set;
  if (id === 's-music') s.music = +e.target.value;
  else if (id === 's-sfx') s.sfx = +e.target.value;
  else if (id === 's-speed') s.speed = +e.target.value;
  else if (id === 's-calm') s.calm = e.target.checked;
  else if (id === 's-all') save.all = e.target.checked;
  else return;
  apply(); store();
});
document.addEventListener('change', e => { if (e.target.id === 's-sfx') Sound.fx('clean'); if (e.target.id === 's-all' && screen === 'rivals') rivals(); });
document.addEventListener('keydown', e => {
  Sound.wake();
  if (modal.innerHTML) {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = $$('button:not([disabled]),input,select', modal), i = f.indexOf(document.activeElement);
      if (f.length && ((e.shiftKey && i <= 0) || (!e.shiftKey && i === f.length - 1))) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
    return;
  }
  if (screen === 'duel' && duel) {
    if (e.key === 'Escape') return settings();
    const n = +e.key;
    if (n >= 1 && n <= RULES.hand && !duel.busy) return pick(duel.s.p[0].hand[n - 1]);
    if (e.key === 'Enter' && duel.sel && !e.target.closest('[data-play],[data-go],[data-peek]')) { e.preventDefault(); return commit(false); }
    if (e.key.toLowerCase() === 'b' && duel.sel) return commit(true);
  } else if (e.key === 'Escape' && screen !== 'title') title();
});

try { arena = await makeArena($('#arena')); } catch (e) { console.warn('3D unavailable', e.message); arena = stub(); }
apply();
window.__qa = { state: () => ({ screen, busy: duel?.busy, over: duel?.s.over, hp: duel?.s.p.map(p => p.hp), round: duel?.s.round }), arena, save: () => save, Sound };
title();
