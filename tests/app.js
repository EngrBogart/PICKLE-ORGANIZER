/* Runs the real app code from src/ in Node, with just enough of a browser around it.
   Drawing does nothing here. Saving, dialogs, undo and backups use the app's own code. */
const fs = require('node:fs'), path = require('node:path');
const src = path.join(__dirname, '..', 'src');
const read = name => fs.readFileSync(path.join(src, name), 'utf8');

// The parts of the app the tests use. The app keeps them inside a block, so they are handed out at its end.
const NAMES = 'sizes,drawGroups,standings,advancing,doubleElim,calc,target,newDiv,okSession,fromOld,change,A';
const END = /\}\s*<\/script><\/body><\/html>\s*$/;
// build.py says which files make up the app, and in what order
const files = [...fs.readFileSync(path.join(__dirname, '..', 'build.py'), 'utf8').matchAll(/read\("(\w+\.js)"\)/g)].map(m => m[1]);
const code = files.map(read).join('').replace('/*DATA*/', 'null');
if (!END.test(code)) throw Error('src/views.js no longer ends the way tests/app.js expects');
const program = `"use strict";{${code.replace(END, '')}
return{${NAMES},get S(){return S},get DB(){return DB},get V(){return V},get dlg(){return dlg},get past(){return past}}}`;

function storage(saved = {}) {
  const m = new Map(Object.entries(saved));
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), dump: () => Object.fromEntries(m) };
}

/* Starts a separate copy of the app. `saved` is what the browser had stored before. */
function startApp(saved) {
  const els = {}, listeners = {}, blobs = [];
  const element = () => ({
    innerHTML: '', textContent: '', value: '', hidden: false, open: false, dataset: {}, style: {},
    classList: { toggle() {} }, addEventListener() {}, setAttribute() {}, focus() {}, click() {}, select() {},
    querySelector: element, showModal() { this.open = true }, close() { this.open = false },
  });
  const document = {
    body: element(), documentElement: { clientWidth: 1200 }, getElementById: id => els[id] ??= element(),
    createElement: element, querySelectorAll: () => [], querySelector: () => null,
    addEventListener: (type, f) => (listeners[type] ??= []).push(f),
  };
  const localStorage = storage(saved), window = {};
  window.top = window;
  const env = {
    window, self: window, document, localStorage, sessionStorage: storage(), innerWidth: 1200, innerHeight: 800,
    devicePixelRatio: 1, matchMedia: () => ({ matches: true }), addEventListener() {}, scrollTo() {},
    requestAnimationFrame: () => 0, setTimeout: () => 0, clearTimeout() {},
    URL: { createObjectURL: b => (blobs.push(b), 'blob:test'), revokeObjectURL() {} },
  };
  const app = new Function(...Object.keys(env), program)(...Object.values(env));
  return Object.assign(app, {
    localStorage,
    div: () => app.S.D[app.V.div],
    result: id => app.calc(app.div())[id],
    toast: () => els.toast.innerHTML,
    choose(id, value) { document.getElementById(id).value = value },
    /* the same taps a person makes to enter a score */
    score(id, winner, loserPoints) { app.A.score(id); app.A.w(winner); app.A.l(loserPoints); app.A.save() },
    async backup() { await app.A.bak(); return blobs.at(-1).text() },
    /* choosing a file under "Open a backup" */
    async restore(text, name = 'backup.json') {
      const target = { id: 'rst', dataset: {}, files: [{ name, text: async () => text }] };
      listeners.change.forEach(f => f({ target }));
      await new Promise(r => setImmediate(r));
    },
  });
}

const teams = n => Array.from({ length: n }, (_, i) => ({ id: 't' + (i + 1), name: 'Team ' + (i + 1), players: ['Player ' + (i + 1)], av: [{ g: '', s: i }] }));
const rules = { t: 11, w: 2, semi: 15, final: 21 };

/* Opens a new session with one singles division of n registered players */
function session(n, { saved, ...r } = {}) {
  const app = startApp(saved), { t, w, semi, final } = { ...rules, ...r };
  const d = app.newDiv('open_singles', 'novice', { t, w, b: 1 }, { semi, final }, teams(n));
  app.DB.list.push({ id: 's1', name: 'Test day', date: '2026-01-31', lock: false, S: { courts: 2, live: [], D: [d] } });
  app.A.open('s1');
  return app;
}

/* The same, already in the bracket, with t1 as seed 1, t2 as seed 2 and so on */
function bracket(n, r) {
  const app = session(n, r), d = app.div();
  Object.assign(d, app.doubleElim(d.teams.map(t => t.id)), { phase: 'bracket' });
  return app;
}

const seedNo = id => +id.slice(1);
const better = o => seedNo(o.a) < seedNo(o.b) ? o.a : o.b;

/* Plays every match that is ready until none is left, and returns the matches that were played */
function playOut(app, pick = better) {
  const d = app.div(), played = [];
  for (let o; o = Object.values(app.calc(d)).find(o => o?.st === 'ready');) {
    const w = pick(o);
    d.res[o.id] = { a: o.a, b: o.b, w, sa: w === o.a ? 11 : 5, sb: w === o.a ? 5 : 11 };
    played.push({ id: o.id, w, l: w === o.a ? o.b : o.a });
    if (played.length > 200) throw Error('the bracket never finishes');
  }
  return played;
}

/* Random numbers that are the same on every run */
const random = seed => () => (seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x6d2b79f5 >>> 0, (seed ^ seed >>> 14) >>> 0) / 2 ** 32;

module.exports = { startApp, session, bracket, playOut, random, teams };
