module.exports = async p => {
  await p.click('.rv.next');
  if (await p.$('.dlg [data-face]')) return p.click('.dlg [data-face]');
  await p.waitForSelector('.map');
  for (let i = 0; i < 4; i++) {
    await p.evaluate(() => { const d = __qa.save().dun; d.rooms = d.rooms.map((r, i) => i >= d.at.length ? 'eee' : r); });
    await p.click('.spot.way');
    await p.click('[data-on]');
  }
  await p.click('#fight');
};
