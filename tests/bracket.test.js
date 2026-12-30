const { test } = require('node:test'), assert = require('node:assert/strict');
const { bracket, playOut, random } = require('./app.js');

const sizeOf = n => n <= 4 ? 4 : n <= 8 ? 8 : n <= 16 ? 16 : 32;
const losses = played => played.reduce((c, m) => (c[m.l] = (c[m.l] || 0) + 1, c), {});

for (let n = 3; n <= 32; n++) {
  test(`double elimination with ${n} entries: byes go to the best seeds`, () => {
    const app = bracket(n), d = app.div(), size = sizeOf(n), c = app.calc(d);
    assert.equal(d.ms.length, 2 * size - 1);
    assert.deepEqual(Object.values(d.seeds).flatMap(s => [s.a, s.b]).filter(Boolean).sort(), d.teams.map(t => t.id).sort());
    const byes = Object.keys(d.seeds).map(id => c[id]).filter(o => o.how === 'bye').map(o => o.w);
    assert.deepEqual(byes.sort(), d.teams.slice(0, size - n).map(t => t.id).sort());
  });

  test(`double elimination with ${n} entries: the best seed wins and seed 2 is runner-up`, () => {
    const app = bracket(n), played = playOut(app);
    assert.equal(app.calc(app.div()).champ, 't1');
    assert.equal(played.length, 2 * n - 2);
    assert.deepEqual(played.at(-1), { id: 'gf1', w: 't1', l: 't2' });
    assert.equal(app.result('gf2').st, 'skip');
  });

  test(`double elimination with ${n} entries: out after two losses, whatever the results`, () => {
    for (let seed = 1; seed <= 20; seed++) {
      const app = bracket(n), rnd = random(seed * 1000 + n), played = playOut(app, o => rnd() < .5 ? o.a : o.b);
      const champ = app.calc(app.div()).champ, lost = losses(played), decided = played.some(m => m.id === 'gf2');
      assert.ok(champ, 'there is a champion');
      for (const t of app.div().teams) if (t.id !== champ) assert.equal(lost[t.id], 2, `${t.id} lost twice (run ${seed})`);
      assert.equal(lost[champ] || 0, decided ? 1 : 0);
      const out = {};
      for (const m of played) {
        assert.ok(!(out[m.w] >= 2) && !(out[m.l] >= 2), 'nobody plays on after two losses');
        out[m.l] = (out[m.l] || 0) + 1;
      }
    }
  });
}

test('the deciding final is played only when the losers side wins the grand final', () => {
  const app = bracket(4), d = app.div();
  playOut(app, o => o.id === 'gf1' ? o.b : better(o));
  assert.equal(d.res.gf1.w, 't2');
  assert.equal(app.result('gf2').how, 'score');
  assert.equal(app.calc(d).champ, 't1');
  function better(o) { return o.a < o.b ? o.a : o.b }
});

test('losers drop to the losers bracket and do not meet the same team again at once', () => {
  // 8 entries, best seed always wins: 5 to 8 lose first, then 3 and 4 drop in against the survivors
  const app = bracket(8);
  playOut(app);
  const met = id => [app.result(id).a, app.result(id).b].sort();
  assert.deepEqual([met('l1m1'), met('l1m2')].sort(), [['t5', 't8'], ['t6', 't7']]);
  assert.deepEqual([met('l2m1'), met('l2m2')].sort(), [['t3', 't5'], ['t4', 't6']]);
  assert.deepEqual(met('l3m1'), ['t3', 't4']);
  assert.deepEqual(met('l4m1'), ['t2', 't3']);
});

test('a withdrawn team loses every match still to come', () => {
  const app = bracket(8);
  app.A.team('t1'); app.A.out(); app.A.go();
  assert.equal(app.result('w1m1').how, 'walkover');
  assert.equal(app.result('w1m1').w, 't8');
  assert.equal(app.result('l1m1').a, 't1', 'the withdrawn team is still shown in the losers bracket');
  const played = playOut(app);
  assert.ok(played.every(m => m.w !== 't1' && m.l !== 't1'));
  assert.equal(app.calc(app.div()).champ, 't2');
});

for (const n of [3, 5, 8, 13, 32]) test(`a bracket of ${n} still finishes when teams withdraw at any point`, () => {
  for (let seed = 1; seed <= 40; seed++) {
    const app = bracket(n), d = app.div(), rnd = random(seed * 77 + n);
    playOut(app, o => {
      if (rnd() < .15) { const left = d.teams.filter(t => !d.out[t.id] && t.id !== o.a && t.id !== o.b); if (left.length) d.out[left[Math.floor(rnd() * left.length)].id] = 1 }
      return rnd() < .5 ? o.a : o.b;
    });
    const champ = app.calc(d).champ;
    assert.ok(champ, `there is a champion (run ${seed})`);
  }
});

test('teams that have not started can swap bracket places', () => {
  const app = bracket(8);
  app.A.team('t1'); app.choose('sw', 't2'); app.A.swap();
  assert.deepEqual([app.result('w1m1').a, app.result('w1m1').b], ['t2', 't8']);
  const seeded = Object.values(app.div().seeds).flatMap(s => [s.a, s.b]);
  assert.equal(new Set(seeded).size, 8);
});
