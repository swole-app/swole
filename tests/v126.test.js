'use strict';
/* v126: en las imágenes para compartir ningún nombre sale cortado ni se va de la hoja. */
const test = require('node:test'), assert = require('node:assert/strict');
const { appConPerfil } = require('./cargar.js');

test('v126: el nombre del entreno va entero, en uno o dos renglones', () => {
  const { g } = appConPerfil(), t2 = g('titulo2'), ancho = g('anchoTxt');
  for (const n of ['Hoy', 'Empuje', 'Empuje: pecho, hombro y tríceps', 'Día 3: espalda, bíceps y antebrazo 💪', 'Tracción pesada + core y movilidad larga', 'Supercalifragilisticoespialidosodefuerza', '  Dos   espacios ']) {
    const r = t2(n, 900, 84, 62);
    assert.equal(r.l.join(' '), n.trim().replace(/\s+/g, ' '), n); assert.ok(r.l.length <= 2 && r.px > 20, n + ' ' + r.px);
    for (const l of r.l) assert.ok(ancho(l, r.px, 800) <= 901, l);
  }
  assert.equal(t2('Empuje', 900, 84, 62).px, 84, 'uno corto queda como estaba');
});

test('v126: el resumen y la carta escriben el nombre completo', () => {
  const { g } = appConPerfil(), db = g('db'), n = 'Tracción pesada + core y movilidad larga';
  const svg = g('summarySVG')({ log: { name: n, date: '2026-12-26', dur: 60, entries: [] }, sets: 8, vol: 4200, ups: [], prs: [] });
  assert.equal([...svg.matchAll(/letter-spacing="-2">([^<]*)</g)].map(m => m[1]).join(' '), n);
  db.profile.nick = 'Maximiliano Rodrígue'; assert.match(g('cardSVG')(), />MAXIMILIANO RODRÍGUE</); assert.match(g('cardBackSVG')(), />MAXIMILIANO RODRÍGUE</);
});
