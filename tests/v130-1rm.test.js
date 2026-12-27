'use strict';
/* v130: con 1 repetición el 1RM es el peso levantado (Epley daba 103,3 para 100 × 1); con más, igual que siempre */
const test = require('node:test');
const assert = require('node:assert/strict');
const { appConPerfil } = require('./cargar.js');
const { g } = appConPerfil(), EX = g('EX'), exById = g('exById'), e1 = g('e1'), perfil = g('db').profile;
const cerca = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, (m || '') + ' ' + a + ' ≠ ' + b);

test('1RM: con 1 repetición da el peso levantado, en todos los ejercicios con pesas', () => {
  assert.equal(e1(exById('bench'), 100, 1), 100);
  for (const ex of EX.filter(x => x.st && !x.sk)) for (const kg of [20, 62.5, 100]) cerca(e1(ex, kg, 1), (ex.bw || 0) * perfil.weight + kg, ex.id);
});
test('1RM: con 2 o más sigue la misma fórmula y siempre da más que con una menos', () => {
  const b = exById('bench');
  for (let r = 2; r <= 15; r++) { cerca(e1(b, 100, r), 100 * (1 + r / 30)); assert.ok(e1(b, 100, r) > e1(b, 100, r - 1)); }
});
test('1RM: la barra de "¿y si subís la marca?" hace la cuenta al revés sin desviarse', () => {
  const kgDe = g('kgDe'), b = exById('bench');
  for (const r of [1, 2, 5, 12]) cerca(kgDe(b, e1(b, 80, r), r), 80, 'reps ' + r);
});
test('1RM: lo que falta para un nivel nunca pide menos de 1 repetición, y lo que pide alcanza', () => {
  const need = g('needE'), equiv = g('equiv'), lv = g('levelVal');
  for (const w of [60, 78, 100]) { perfil.weight = w;
    for (const id of ['pullup', 'chinup', 'dips']) for (let L = 0; L <= 18; L++) {
      const ex = exById(id), t = equiv(ex, need(ex, L)); assert.doesNotMatch(t, /^(-|0 )/, id + ' ' + L + ': ' + t);
      const n = /^(\d+) repetici/.exec(t); if (n) assert.ok(lv(ex, e1(ex, 0, +n[1])) >= L - 1e-6, id + ' ' + L + ': ' + t);
    } }
});
test('1RM: 100 kg en banca es Diamante II con 60 kg de peso y Plata III con 100 (lo que dice el Reel)', () => {
  const p = g('db').profile, n = w => { p.weight = w; return g('lvlName')(g('levelVal')(exById('bench'), e1(exById('bench'), 100, 1))); };
  Object.assign(p, { sex: 'm', age: 24 });
  assert.equal(n(60), 'Diamante II'); assert.equal(n(100), 'Plata III');
});
