// Controller support. Moves the keyboard focus around the screen and presses what is focused,
// so every button in the game works without its own controller code.
(() => {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const A = 0, B = 1, X = 2, Y = 3, START = 9, FIRST = 380, NEXT = 110;
  const STOPS = 'button:not([disabled]):not(.mn),a[href],input,select,summary'; // .mn, the duel menu, is on Start
  let on = false, last = null, place = '', editing = false, held = {}, hint = null;

  const scope = () => $('#modal').childElementCount ? $('#modal') : $('#app');
  const seen = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().width > 0 && !e.closest('.away');
  const stops = () => $$(STOPS, scope()).filter(seen);
  const now = () => { const e = document.activeElement; return e && e !== document.body && scope().contains(e) && e.matches(STOPS) && seen(e) ? e : null; };
  const mid = r => [r.left + r.width / 2, r.top + r.height / 2];

  function focus(e) {
    if (!e) return;
    editing = false;
    e.focus({ preventScroll: true });
    e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    last = e.getBoundingClientRect();
  }
  // The game redraws whole screens, which drops the focus. Go back to the closest thing to it.
  function settle() {
    const e = now();
    if (e) { last = e.getBoundingClientRect(); return e; }
    editing = false;
    const all = stops();
    if (!all.length || $('.hand.away') && !$('#modal').childElementCount) return null; // cards are fighting
    if ($('.hand') && !$('#modal').childElementCount && !all.some(q => q.dataset.pick)) return null; // or still sliding in
    const page = $('#app').firstElementChild?.className, same = page === place; place = page;
    let to = $$('.go:not([disabled]),.next:not([disabled])', scope()).find(seen) || all.find(q => !q.closest('.hd')) || all[0];
    if (last && same && !$('#modal').childElementCount) {
      const [x, y] = mid(last), far = q => { const [a, b] = mid(q.getBoundingClientRect()); return Math.hypot(a - x, b - y); }, near = all.reduce((p, q) => far(q) < far(p) ? q : p);
      if (far(near) < 160 || $('.hand')) to = near;
    }
    if ($('.hand')) to = all.find(q => q.dataset.pick && q.getAttribute('aria-pressed') === 'true') || (to.dataset.pick ? to : all.find(q => q.dataset.pick)) || to;
    focus(to);
    return to;
  }
  function move(dir) {
    const from = settle();
    if (!from) return;
    const [dx, dy] = DIR[dir];
    if (editing) return change(from, dx + dy);
    if (from.type === 'range' && dx) return change(from, dx);
    const a = from.getBoundingClientRect(), [ax, ay] = mid(a);
    let best = null, low = Infinity;
    for (const e of stops()) {
      if (e === from) continue;
      const b = e.getBoundingClientRect(), [bx, by] = mid(b);
      if ((bx - ax) * dx + (by - ay) * dy <= 4) continue;
      const along = Math.max(0, dx > 0 ? b.left - a.right : dx < 0 ? a.left - b.right : dy > 0 ? b.top - a.bottom : a.top - b.bottom);
      const gap = dx ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
      // Overlapping boxes that mostly lie sideways are not "below" or "beside".
      const over = dx ? Math.min(a.right, b.right) - Math.max(a.left, b.left) : Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (over > 0.6 * Math.min(dx ? a.width : a.height, dx ? b.width : b.height)) continue;
      if (dx && gap > 60) continue; // left and right stay on the same row
      const side = dx ? Math.abs(by - ay) : Math.abs(bx - ax), score = along + gap * 3 + side * .3;
      if (score < low) { low = score; best = e; }
    }
    if (best) focus(best); else scroll(dy * 90);
  }
  function change(e, by) {
    if (!by) return;
    if (e.tagName === 'SELECT') {
      const i = e.selectedIndex + by;
      if (i < 0 || i >= e.options.length) return;
      e.selectedIndex = i;
    } else e.value = +e.value + by * 5;
    const id = e.id;
    for (const n of ['input', 'change']) e.dispatchEvent(new Event(n, { bubbles: true }));
    const again = id && document.getElementById(id); // filters redraw the page and make a new menu
    if (again && again !== e) again.focus({ preventScroll: true });
  }
  function scroll(px) {
    let e = now();
    while (e && !(e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY))) e = e.parentElement;
    e ||= $$('.page,.dlg,#modal').find(x => x.scrollHeight > x.clientHeight + 4 && seen(x));
    e?.scrollBy(0, px);
  }
  const key = k => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
  function press(b) {
    if (b === A) {
      const e = settle();
      if (!e) { const f = $('.finale'); return f ? f.click() : key('Unidentified'); } // skips dice and moves the ending on
      if (e.tagName === 'SELECT') { editing = !editing; return; }
      if (e.type === 'range') return;
      if (e.dataset.pick && e.getAttribute('aria-pressed') === 'true') return $('.act [data-play=""]:not([disabled])')?.click();
      e.click();
    } else if (b === B) { if (editing) editing = false; else if ($('.duel') && !$('#modal').childElementCount) return; else if ($('.look [data-close],.sett [data-close]')) $('.look [data-close],.sett [data-close]').click(); else key('Escape'); }
    else if (b === X) $('.act [data-play=burst]:not([disabled])')?.click();
    else if (b === START || b === Y) {
      if ($('#modal').childElementCount) return;
      const m = $('.mn'); // "Menu" in a duel, "Skip" in the tutorial
      if (m) { if (seen(m) && !m.disabled && !m.classList.contains('off')) m.click(); } else $('[data-go=set]')?.click();
    }
    setTimeout(settle, 60);
  }

  function hints() {
    const e = now(), out = [], duel = $('.duel') && !$('#modal').childElementCount;
    if (editing) out.push(['\u2195', 'Change'], ['A', 'Done']);
    else {
      if (e?.dataset.pick && e.getAttribute('aria-pressed') === 'true') { if ($('.act [data-play=""]:not([disabled])')) out.push(['A', 'Play it']); }
      else if (e) out.push(['A', 'Select']);
      if (duel) { if ($('.act [data-play=burst]:not([disabled])')) out.push(['X', 'Burst']); if (e) out.push(['\u2630', $('.mn')?.textContent || 'Menu']); }
      else if ($('#modal').childElementCount ? !$('#modal').dataset.lock : !$('.title')) out.push(['B', 'Back']);
    }
    const t = out.map(([k, n]) => `<i>${k}</i>${n}`).join(' ');
    if (hint.innerHTML !== t) hint.innerHTML = t;
    hint.hidden = !t;
    e?.classList.toggle('editing', editing);
    if (!editing) $('.editing')?.classList.remove('editing');
  }
  function mode(v) {
    if (on === v) return;
    on = v; document.body.classList.toggle('pad', v);
    if (!hint) { hint = document.createElement('div'); hint.className = 'padhint'; document.body.append(hint); }
    hint.hidden = !v;
    if (!v) { editing = false; $('.editing')?.classList.remove('editing'); }
  }
  addEventListener('mousemove', e => { if (e.movementX || e.movementY) mode(false); });
  addEventListener('pointerdown', () => mode(false));

  function tick(t) {
    requestAnimationFrame(tick);
    if (!document.hasFocus()) { held = {}; return; }
    const down = {}; let look = 0;
    for (const p of navigator.getGamepads()) {
      if (!p?.connected || p.mapping !== 'standard') continue;
      p.buttons.forEach((b, i) => { if (b.pressed) down[i] = 1; });
      const [x, y, , ry = 0] = p.axes, big = Math.abs(x) > Math.abs(y);
      if (down[12] || !big && y < -.55) down.up = 1;
      if (down[13] || !big && y > .55) down.down = 1;
      if (down[14] || big && x < -.55) down.left = 1;
      if (down[15] || big && x > .55) down.right = 1;
      if (Math.abs(ry) > .2) look = ry;
    }
    for (const k of Object.keys(held)) if (!down[k]) delete held[k];
    if (Object.keys(down).length || look) mode(true);
    if (!on) return;
    if (look) scroll(look * 18);
    for (const k of Object.keys(down)) {
      const first = !(k in held);
      if (!first && !(k in DIR && t >= held[k])) continue;
      held[k] = t + (first ? FIRST : NEXT);
      if (k in DIR) move(k); else if (first) press(+k);
    }
    if (!editing) settle();
    hints();
  }
  requestAnimationFrame(tick);
})();
