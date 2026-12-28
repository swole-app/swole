'use strict';
/* v131: el tutorial nuevo. Lo que se ve y se toca lo controla tools/pantallas/flujo.js; acá, cuándo aparece y que no toque los datos */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { cargarApp } = require('./cargar.js');
const raiz = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

/* cargar la app tarda: se carga una vez y cada prueba arranca con los datos de cero */
const { g: app } = cargarApp();
function nueva() {
  const g = app;
  g("db=normalize({profile:{sex:'m',age:17,height:178,weight:70,goal:'bulk',nick:'Nico',sports:[],week:{},activity:'auto'},settings:{}});S.modal=S.m2=S.picker=null;MEMO=null");
  return g;
}

test('aparece solo a quien todavía no entrenó, una vez y sin nada adelante', () => {
  const g = nueva(), toca = () => g('Tour.toca()');
  assert.equal(toca(), true);
  for (const [pone, saca] of [
    ['db.settings.tourSeen=1', 'delete db.settings.tourSeen'],
    ["db.logs.push({id:'a',date:today(),entries:[]})", 'db.logs.length=0'],
    ["db.active={id:'x',entries:[]}", 'db.active=null'],
    ["S.m2={t:'install'}", 'S.m2=null'],
    ["S.picker={target:'routine'}", 'S.picker=null'],
    ["S.modal={t:'recap',i:0}", 'S.modal=null'],
    ["S.modal={t:'onb',step:3,d:{}}", 'S.modal=null'],
    ["S.modal={t:'onb',step:ONB_N-1,d:{}}", 'S.modal=null'],
    ["S.modal={t:'onb',step:ONB_N-1,planned:1,d:{}}", 'S.modal=null'],
    ['Tour.nube(false)', 'Tour.nube(true)'],
  ]) {
    g(pone); assert.equal(toca(), false, pone);
    g(saca); assert.equal(toca(), true, saca);
  }
  /* el plan recién armado se ve sin nada encima: queda anotado y sale después, aunque haga un entreno antes */
  g("S.modal={t:'onb',step:ONB_N-1,planned:1,d:{}};Tour.auto()");
  assert.equal(g('db.settings.tourPend'), 1);
  g("S.modal=null;db.logs.push({id:'a',date:today(),entries:[]})");
  assert.equal(toca(), true, 'después del plan y del primer entreno');
  g('S.modal=null;db.profile=null');
  assert.equal(toca(), false, 'sin perfil');
});

test('las pantallas de ejemplo tienen todo lo que se marca y no tocan los datos ni lo que estabas mirando', () => {
  const g = nueva();
  g("S.tab='perfil';S.ntab='carta';S.etab='cal'");
  const antes = g('JSON.stringify([db,S])');
  g('var __d=db;var __v=Tour.pantallas()');
  assert.equal(g('JSON.stringify([db,S])'), antes);
  assert.equal(g('db===__d'), true);
  const v = g('__v');
  for (const [k, que] of [['inicio', /class="card[^"]*today/], ['inicio', /btn pri/], ['sess', /data-a="setDone"/], ['sess', /Última vez: /], ['entrenar', /data-a="newrOpen"/], ['niveles', /Por grupo muscular/], ['ej', /class="[^"]*\bex\b/], ['nutri', /meals-card/], ['menu', /qtile/], ['avatar', /avatar/]])
    assert.match(v[k], que, k);
});

test('si una pantalla falla, los datos vuelven igual', () => {
  const g = nueva(), antes = g('JSON.stringify([db,S])');
  g("var __n=VIEWS.nutri;VIEWS.nutri=()=>{throw new Error('prueba')}");
  assert.throws(() => g('Tour.pantallas()'));
  g('VIEWS.nutri=__n');
  assert.equal(g('JSON.stringify([db,S])'), antes);
});

test('textos cortos y nada del tutorial viejo', () => {
  const pasos = nueva()('Tour.pasos');
  assert.equal(pasos.length, 10);
  for (const s of pasos) { assert.ok(s.h.length <= 20, s.h); assert.ok(s.p.length <= 125, s.p); }
  const css = raiz('app.css'), js = ['tour', 'pantallas', 'acciones'].map(f => raiz('js/' + f + '.js')).join('');
  assert.doesNotMatch(css, /\.t-spot|\.t-card|\.t-topics|\.touring/);
  assert.doesNotMatch(js, /S\.masT|Tour\.topic|tourGo/);
});
