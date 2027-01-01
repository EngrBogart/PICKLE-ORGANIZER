const { test } = require('node:test'), assert = require('node:assert/strict');
const { session, bracket, playOut } = require('./app.js');

/* Each change is made on its own, then undone. The session must be exactly as it was. */
const changes = {
  'a score': [() => bracket(4), app => app.score('w1m1', 't1', 5)],
  'a changed winner that cleared later results': [() => { const app = bracket(4); playOut(app); return app }, app => { app.score('w1m1', 't4', 5); app.A.go() }],
  'a removed score': [() => { const app = bracket(4); app.score('w1m1', 't1', 5); return app }, app => { app.A.score('w1m1'); app.A.clear() }],
  'a forfeit': [() => bracket(4), app => { app.A.team('t1'); app.A.ff('w1m1') }],
  'a withdrawal': [() => bracket(4), app => { app.A.team('t1'); app.A.out(); app.A.go() }],
  'a swap': [() => bracket(8), app => { app.A.team('t1'); app.choose('sw', 't2'); app.A.swap() }],
  'the group draw': [() => session(9), app => app.A.draw()],
  'reopened registration': [() => { const app = session(5); app.A.draw(); return app }, app => app.A.reopen()],
  'creating the bracket': [() => { const app = session(5); app.A.draw(); playOut(app); return app }, app => app.A.mkb()],
  'going back to groups': [() => { const app = session(5); app.A.draw(); playOut(app); app.A.mkb(); return app }, app => app.A.unb()],
};
for (const [name, [setup, act]] of Object.entries(changes)) test(`undo takes back ${name}`, () => {
  const app = setup(), before = structuredClone(app.S);
  act(app);
  assert.notDeepEqual(app.S, before, 'the change happened');
  app.A.undo();
  assert.deepEqual(app.S, before);
});

test('undo goes back one change at a time and stops at the first', () => {
  const app = bracket(4), states = [structuredClone(app.S)];
  for (const id of ['w1m1', 'w1m2', 'w2m1']) { app.score(id, app.result(id).a, 5); states.push(structuredClone(app.S)) }
  states.pop();
  while (states.length) { app.A.undo(); assert.deepEqual(app.S, states.pop()) }
  const first = structuredClone(app.S);
  app.A.undo();
  assert.deepEqual(app.S, first);
});

test('undo is saved in the browser too', () => {
  const app = bracket(4);
  app.score('w1m1', 't1', 5);
  app.A.undo();
  assert.deepEqual(JSON.parse(app.localStorage.getItem('pickleball-sessions-v1')).list[0].S.D[0].res, {});
});
