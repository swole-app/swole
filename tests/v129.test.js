'use strict';
/* v129: "Sin equipo" sin banco ni paralelas, con qué entrenás en la bienvenida, permiso de datos de salud y cartel para instalar */
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { appConPerfil, cargarApp } = require('./cargar.js');

const PARQUE = /^(Paralelas|Banco|Anillas|Cajón)$/;
const una = appConPerfil();
const usaParque = ex => ex.id === 'dips' || PARQUE.test(ex.eq);

test('sin equipo: ningún ejercicio del plan pide banco, paralelas, anillas ni cajón', () => {
  const { g } = una, genPlan = g('genPlan'), exById = g('exById');
  for (const lvl of ['beg', 'int', 'adv']) for (const goals of [['hip'], ['fuerza'], ['dep'], ['grasa'], ['salud']])
    for (const days of [2, 3, 4, 5, 6]) for (const min of [0, 45, 90]) for (const seed of [0, 1, 2]) {
      const p = genPlan({ eq: 'bw', lvl, goals, days, min, seed, sports: ['rugby'] });
      for (const r of p) {
        assert.ok(r.items.length >= 3, lvl + ' ' + goals + ' ' + days + ': "' + r.name + '" con ' + r.items.length);
        for (const it of r.items) assert.ok(!usaParque(exById(it.ex)), lvl + ' ' + goals + ' ' + days + ': ' + it.ex);
      }
    }
});

test('sin equipo: tampoco en el entreno de hoy, el plan de una habilidad ni al cambiar un ejercicio', () => {
  const { g, ctx } = una, run = c => vm.runInContext(c, ctx);
  const exById = g('exById');
  for (const lvl of ['beg', 'int', 'adv']) {
    run("db.settings.gen={v2:1,goals:['hip'],eq:'bw',lvl:'" + lvl + "'}");
    for (let s = 0; s < 6; s++) for (const it of g('todayPlan')(s).items) assert.ok(!usaParque(exById(it.ex)), 'hoy: ' + it.ex);
  }
  assert.ok(!run("skillPlan('diamond').items.some(i=>i.ex==='dips')"));
  assert.ok(!run("similarEx('diamond',{eq:'bw',lv:2}).some(sinBarras)"));
});

test('solo calistenia sigue teniendo paralelas', () => {
  const { g } = una;
  const p = g('genPlan')({ eq: 'gym', lvl: 'int', goals: ['cali'], days: 6, min: 90 });
  assert.ok(p.some(r => r.items.some(i => ['dips', 'benchdip'].includes(i.ex))));
});

test('crear cuenta pide aparte el permiso de datos de salud', () => {
  const { g } = una;
  const up = g("loginHTML({mode:'up',email:'',pw:''})");
  assert.equal((up.match(/type="checkbox"/g) || []).length, 2);
  assert.match(up, /data-v="salud"/);
  assert.doesNotMatch(g("loginHTML({mode:'in',email:'',pw:''})"), /salud/);
});

const IPH = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1';
const AND = 'Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36';
/* un solo celu (cargar la app tarda): arranca como iPhone y después se le cambia el navegador */
const tel = cargarApp({ antes(s) { s.navigator.userAgent = IPH; } });
const run = c => vm.runInContext(c, tel.ctx);
const arranque = run("S.m2&&S.m2.t") + '/' + run('S.modal.t');
const como = (ua, puesta) => run('navigator.userAgent=' + JSON.stringify(ua) + ';navigator.standalone=' + !!puesta + ";S.m2=null;db.profile=null;localStorage.removeItem('swole.inst')");
const primera = (q, h) => run('Inst.first(' + JSON.stringify(q || '') + ',' + JSON.stringify(h || '') + ')');

test('cartel de instalar: sale solo al abrir por primera vez, encima de la bienvenida, y una sola vez', () => {
  assert.equal(arranque, 'install/onb');
  for (const ua of [IPH, AND]) {
    como(ua);
    assert.equal(primera(), true);
    run('S.m2=null');
    assert.equal(primera(), false);
  }
});

test('cartel de instalar: no sale en la compu, ya instalada, ni tapando un link', () => {
  como('Mozilla/5.0 (Windows NT 10.0) Chrome/140.0'); assert.equal(primera(), false);
  como(IPH, true); assert.equal(primera(), false);
  como(IPH);
  for (const q of ['?amigo=ABC234', '?go=entreno', '?x=1&rutina=abc']) assert.equal(primera(q), false, q);
  assert.equal(primera('', '#access_token=x&type=recovery'), false);
  assert.equal(primera(), true);
});

test('cartel de instalar: cada celu ve lo suyo', () => {
  como(IPH); assert.match(run('instHTML()'), /Agregar a inicio/);
  run("db.profile={sex:'m',age:20,height:175,weight:70}");
  assert.match(run('instHTML()'), /Primero creá tu cuenta/);
  como(AND); assert.match(run('instHTML()'), /Instalar app/);
  como(IPH + ' Instagram 400.0');
  const ig = run('instHTML()');
  assert.match(ig, /Safari/); assert.match(ig, /instCopy/); assert.doesNotMatch(ig, /Agregar a inicio/);
});

test('crear la cuenta en la bienvenida lleva al final y deja las rutinas armadas', async () => {
  const { nube, celu } = require('./nube.js');
  const n = nube(), base = n.fetch;
  n.fetch = async (url, o) => (new URL(url).pathname === '/auth/v1/signup'
    ? { ok: true, status: 200, text: async () => JSON.stringify({ access_token: 'tok-u9', refresh_token: 'r', expires_in: 3600, user: { id: 'u9', email: 'n@b.c' } }) } : base(url, o));
  const A = celu(n);
  A.run("Sync.logout();Store.wipe();db=normalize(null);snap=syncKeys(db);ACTIONS.startOnb();Object.assign(S.modal,{step:ONB_SLIDES.length+3,d:{sex:'m',age:20,height:175,weight:70,nick:'n',goals:['hip'],eq:'bw'}});ACTIONS.onbNext();S.modal.step=ONB_SLIDES.length+5");
  A.run("S.m2={t:'login',d:{mode:'up',email:'n@b.c',pw:'123456',ok:true,salud:true}}");
  await A.run('Sync.loginGo()');
  assert.equal(A.run("S.modal&&S.modal.t+(S.modal.step===ONB_N-1)"), 'onbtrue');
  A.run('onbHTML(S.modal)');
  assert.ok(A.run('db.routines.length') > 0);
  assert.equal(A.run("db.settings.gen.eq"), 'bw');
});
