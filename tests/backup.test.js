const { test } = require('node:test'), assert = require('node:assert/strict');
const { startApp, session, bracket, playOut } = require('./app.js');

const stages = {
  registration: () => session(5),
  'group play': () => { const app = session(9); app.A.draw(); app.score('g0m1', app.result('g0m1').a, 4); return app },
  'a bracket in progress': () => { const app = bracket(6); app.score('w1m2', app.result('w1m2').a, 4); return app },
  'a finished bracket': () => { const app = bracket(6); playOut(app); return app },
};
for (const [name, setup] of Object.entries(stages)) test(`a backup made during ${name} opens on another device unchanged`, async () => {
  const app = setup(), text = await app.backup(), other = startApp();
  await other.restore(text);
  assert.equal(other.DB.list.length, 1);
  const s = other.DB.list[0];
  assert.deepEqual([s.name, s.date], ['Test day', '2026-01-31']);
  assert.deepEqual(s.S, app.S);
  assert.deepEqual(other.calc(s.S.D[0]).champ, app.calc(app.div()).champ);
});

test('opening a backup next to the original keeps both', async () => {
  const app = bracket(4), text = await app.backup();
  await app.restore(text);
  await app.restore(text);
  assert.deepEqual(app.DB.list.map(s => s.name), ['Test day', 'Test day (backup)', 'Test day (backup) (backup)']);
  assert.equal(new Set(app.DB.list.map(s => s.id)).size, 3);
  app.score('w1m1', 't1', 5);
  assert.deepEqual(app.DB.list[1].S.D[0].res, {}, 'a score in one does not reach the other');
});

test('sessions are still there after the page is closed and opened', () => {
  const app = bracket(4);
  app.score('w1m1', 't1', 5);
  assert.deepEqual(startApp(app.localStorage.dump()).DB.list, app.DB.list);
});

const damage = {
  'text that is not JSON': () => 'hello',
  'JSON from another app': () => '{"app":"notes"}',
  'a backup with no session': () => '{"app":"pickleball-tournaments","v":1}',
  'a result for an unknown team': o => { o.session.S.D[0].res.w1m1 = { a: 't1', b: 'zz', w: 'zz', sa: 1, sb: 11 }; return JSON.stringify(o) },
  'a missing match': o => { o.session.S.D[0].ms.splice(2, 1); return JSON.stringify(o) },
  'a negative score': o => { o.session.S.D[0].res.w1m1 = { a: 't1', b: 't4', w: 't1', sa: 11, sb: -1 }; return JSON.stringify(o) },
  'an id that holds HTML': o => { o.session.S.D[0].teams[0].id = '"><img>'; return JSON.stringify(o) },
};
for (const [name, spoil] of Object.entries(damage)) test(`a file is refused: ${name}`, async () => {
  const text = spoil(JSON.parse(await bracket(4).backup())), app = startApp();
  await app.restore(text);
  assert.deepEqual(app.DB.list, []);
  assert.match(app.toast(), /isn’t a tournament backup|incomplete or damaged/);
});

// Known bug, not fixed yet: the file is accepted, and then the session crashes when it is opened.
test('a file is refused: a court with an unknown match', { todo: 'okSession does not check that a match on court exists' }, async () => {
  const o = JSON.parse(await bracket(4).backup()), app = startApp();
  o.session.S.live = [{ court: 1, div: 0, id: 'nope', st: 'play', el: 0, at: 1 }];
  await app.restore(JSON.stringify(o));
  assert.deepEqual(app.DB.list, []);
});

/* The older app's format, as src/core.js reads it */
const old = () => ({
  name: 'Old day', divs: [{
    cat: 'open_singles', skill: 'novice', cfg: { t: 11, w: 1, b: 1 }, bracketScores: { semi: 15, final: 21 }, brackets: [],
    teams: ['Ana', 'Ben', 'Cy'].map((n, i) => ({ id: 'p' + i, name: n, players: [{ n, g: i ? 'male' : 'female' }] })),
    groups: [{ id: 'x', teamIds: ['p0', 'p1', 'p2'] }],
    matches: [['p1', 'p2', 1], ['p0', 'p2', 2], ['p0', 'p1', 3]].map(([a, b, round], i) => i ? { gid: 'x', a, b, round, status: 'pending' } : { gid: 'x', a, b, round, status: 'completed', winner: 'p2', games: [[8, 11]] }),
  }],
});

test('a backup from the earlier Tournament Manager opens with its results', async () => {
  const app = startApp();
  await app.restore(JSON.stringify(old()), 'old-2025-11-30.json');
  const [s] = app.DB.list, d = s.S.D[0];
  assert.deepEqual([s.name, s.date, d.phase], ['Old day', '2025-11-30', 'groups']);
  assert.deepEqual(d.res, { g0m1: { a: 'p1', b: 'p2', w: 'p2', sa: 8, sb: 11 } });
  assert.deepEqual(d.gm.map(m => app.calc(d)[m.id].st), ['done', 'ready', 'ready']);
  assert.deepEqual(d.bs, { semi: 15, final: 21 });
});

test('an earlier backup with best-of-3 matches is refused with the reason', async () => {
  const o = old(), app = startApp();
  o.divs[0].cfg.b = 3;
  await app.restore(JSON.stringify(o));
  assert.deepEqual(app.DB.list, []);
  assert.match(app.toast(), /Best-of-3/);
});
