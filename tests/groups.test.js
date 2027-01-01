const { test } = require('node:test'), assert = require('node:assert/strict');
const { startApp, session, playOut } = require('./app.js');

test('entries are split into even groups', () => {
  const { sizes } = startApp();
  const want = { 3: [3], 4: [4], 5: [5], 6: [6], 7: [4, 3], 8: [4, 4], 9: [5, 4], 12: [6, 6], 13: [5, 4, 4], 19: [5, 5, 5, 4], 25: [5, 5, 5, 5, 5], 32: [6, 6, 5, 5, 5, 5] };
  for (const [n, groups] of Object.entries(want)) assert.deepEqual(sizes(+n), groups, `${n} entries`);
});

for (let n = 3; n <= 32; n++) test(`round robin with ${n} entries: everyone plays everyone in their group once`, () => {
  const app = session(n);
  app.A.draw();
  const d = app.div();
  assert.equal(d.phase, 'groups');
  assert.deepEqual(d.groups.flatMap(g => g.ids).sort(), d.teams.map(t => t.id).sort(), 'each team is in exactly one group');
  assert.equal(new Set(d.gm.map(m => m.id)).size, d.gm.length, 'match ids are unique');
  for (const g of d.groups) {
    const ms = d.gm.filter(m => 'Group ' + m.g === g.name), size = g.ids.length;
    const pairs = new Set(ms.map(m => [m.a, m.b].sort().join()));
    assert.equal(ms.length, size * (size - 1) / 2);
    assert.equal(pairs.size, ms.length, 'no pair meets twice');
    assert.ok(ms.every(m => m.a !== m.b && g.ids.includes(m.a) && g.ids.includes(m.b)));
    for (const r of new Set(ms.map(m => m.round))) {
      const busy = ms.filter(m => m.round === r).flatMap(m => [m.a, m.b]);
      assert.equal(new Set(busy).size, busy.length, `nobody plays twice in round ${r}`);
    }
  }
});

test('groups cannot be drawn with fewer than 3 entries', () => {
  const app = session(2);
  app.A.draw();
  assert.equal(app.div().phase, 'reg');
  assert.equal(app.div().gm.length, 0);
});

/* One group of three: t1, t2 and t3, with chosen scores */
function trio(scores) {
  const app = session(3);
  app.A.draw();
  const d = app.div();
  for (const [w, l, points] of scores) app.score(d.gm.find(m => [w, l].includes(m.a) && [w, l].includes(m.b)).id, w, points);
  return app;
}
const table = app => app.standings(app.div())[0].rows.map(r => [r.id, r.w, r.l, r.f, r.a]);

test('standings rank by wins', () => {
  assert.deepEqual(table(trio([['t3', 't1', 9], ['t3', 't2', 9], ['t1', 't2', 0]])),
    [['t3', 2, 0, 22, 18], ['t1', 1, 1, 20, 11], ['t2', 0, 2, 9, 22]]);
});

test('equal wins are separated by point difference', () => {
  assert.deepEqual(table(trio([['t1', 't2', 9], ['t2', 't3', 2], ['t3', 't1', 5]])),
    [['t2', 1, 1, 20, 13], ['t3', 1, 1, 13, 16], ['t1', 1, 1, 16, 20]]);
});

test('equal wins and point difference are separated by points scored', () => {
  // every team is 1-1 and level on difference; only the points scored differ
  const app = trio([['t1', 't2', 9], ['t2', 't3', 9], ['t3', 't1', 9]]), d = app.div();
  const set = (w, l, hi, lo) => { const m = d.gm.find(m => [w, l].includes(m.a) && [w, l].includes(m.b)); Object.assign(d.res[m.id], { sa: m.a === w ? hi : lo, sb: m.a === w ? lo : hi }) };
  set('t1', 't2', 11, 9); set('t2', 't3', 13, 11); set('t3', 't1', 12, 10);
  assert.deepEqual(table(app), [['t3', 1, 1, 23, 23], ['t2', 1, 1, 22, 22], ['t1', 1, 1, 21, 21]]);
});

test('a forfeit counts as a win and a loss but adds no points', () => {
  const app = session(3);
  app.A.draw();
  const m = app.div().gm[0];
  app.A.team(m.a);
  app.A.ff(m.id);
  const rows = Object.fromEntries(table(app).map(([id, ...r]) => [id, r]));
  assert.deepEqual(rows[m.b], [1, 0, 0, 0]);
  assert.deepEqual(rows[m.a], [0, 1, 0, 0]);
});

test('the top teams of each group advance, group winners first', () => {
  const app = session(8);
  app.A.draw();
  playOut(app);
  const d = app.div(), byGroup = d.groups.map(g => [...g.ids].sort((x, y) => x.slice(1) - y.slice(1)));
  const ids = app.advancing(d, 2);
  assert.deepEqual(ids.slice(0, 2).sort(), byGroup.map(g => g[0]).sort());
  assert.deepEqual(ids.slice(2).sort(), byGroup.map(g => g[1]).sort());
});

test('a withdrawn team does not advance to the bracket', () => {
  const app = session(5);
  app.A.draw();
  playOut(app);
  app.A.team('t1'); app.A.out(); app.A.go();
  app.A.mkb();
  assert.equal(app.div().phase, 'bracket');
  assert.deepEqual(Object.values(app.div().seeds).flatMap(s => [s.a, s.b]).filter(Boolean).sort(), ['t2', 't3', 't4', 't5']);
});
