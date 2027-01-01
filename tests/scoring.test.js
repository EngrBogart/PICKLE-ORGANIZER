const { test } = require('node:test'), assert = require('node:assert/strict');
const { session, bracket, playOut } = require('./app.js');

const points = o => [o.w, Math.max(o.r.sa, o.r.sb), Math.min(o.r.sa, o.r.sb)];

for (const [w, loser, want] of [[1, 0, 11], [1, 10, 11], [2, 9, 11], [2, 10, 12], [2, 14, 16]])
  test(`to 11, win by ${w}: loser on ${loser} means the winner has ${want}`, () => {
    const app = session(3, { w });
    app.A.draw();
    const m = app.div().gm[0];
    app.score(m.id, m.b, loser);
    assert.deepEqual(points(app.result(m.id)), [m.b, want, loser]);
    assert.equal(app.result(m.id).r.sb, want, 'the points belong to the right team');
  });

test('semifinals and finals use their own points', () => {
  const app = bracket(8), d = app.div(), to = id => app.target(d, d.ms.find(m => m.id === id));
  const want = { w1m1: 11, w2m1: 15, w3m1: 21, l1m1: 11, l2m1: 11, l3m1: 15, l4m1: 21, gf1: 21, gf2: 21 };
  for (const [id, t] of Object.entries(want)) assert.equal(to(id), t, id);
});

test('a score moves the winner and the loser on', () => {
  const app = bracket(4);
  app.score('w1m1', 't4', 7);
  assert.equal(app.result('w2m1').a, 't4');
  assert.equal(app.result('l1m1').a, 't1');
  assert.equal(app.result('w2m1').st, 'wait');
});

test('fixing points without changing the winner keeps later results', () => {
  const app = bracket(4);
  playOut(app);
  const later = JSON.stringify(app.div().res.gf1);
  app.score('w1m1', 't1', 3);
  assert.equal(app.dlg, null, 'nothing to confirm');
  assert.equal(app.div().res.w1m1.sb, 3);
  assert.equal(JSON.stringify(app.div().res.gf1), later);
});

test('changing a winner asks first, then clears only the later results it affects', () => {
  const app = bracket(4);
  app.score('w1m1', 't1', 5); app.score('w1m2', 't2', 5); app.score('w2m1', 't1', 5);
  app.score('w1m1', 't4', 5);
  assert.equal(app.dlg.k, 'ask');
  assert.equal(app.div().res.w1m1.w, 't1', 'nothing changes before the answer');
  app.A.go();
  assert.deepEqual(Object.keys(app.div().res).sort(), ['w1m1', 'w1m2']);
  assert.deepEqual([app.result('w2m1').a, app.result('w2m1').b, app.result('w2m1').st], ['t4', 't2', 'ready']);
});

test('cancelling that question changes nothing', () => {
  const app = bracket(4);
  app.score('w1m1', 't1', 5); app.score('w1m2', 't2', 5); app.score('w2m1', 't1', 5);
  const before = JSON.stringify(app.S), steps = app.past.length;
  app.score('w1m1', 't4', 5);
  app.A.x();
  assert.equal(JSON.stringify(app.S), before);
  assert.equal(app.past.length, steps);
});

test('fixing the grand final so the winners side won removes the deciding final', () => {
  const app = bracket(4);
  playOut(app, o => o.id === 'gf1' ? o.b : o.a < o.b ? o.a : o.b);
  app.score('gf1', app.result('gf1').a, 5);
  app.A.go();
  assert.equal(app.div().res.gf2, undefined);
  assert.equal(app.result('gf2').st, 'skip');
  assert.equal(app.calc(app.div()).champ, 't1');
});

test('a removed score makes the match playable again', () => {
  const app = bracket(4);
  app.score('w1m1', 't1', 5);
  app.A.score('w1m1'); app.A.clear();
  assert.equal(app.result('w1m1').st, 'ready');
  assert.equal(app.result('l1m1').a, undefined);
});

test('a finished match leaves its court', () => {
  const app = bracket(4);
  app.A.start('w1m1', 0, 1); app.A.start('w1m2', 0, 2);
  app.score('w1m1', 't1', 5);
  assert.deepEqual(app.S.live.map(l => l.id), ['w1m2']);
});
