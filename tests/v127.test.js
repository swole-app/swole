'use strict';
/* v127: cerrar sesión saca los datos del celu, vuelve al inicio con el mail puesto y no pierde nada */
const test = require('node:test');
const assert = require('node:assert/strict');
const { nube, celu, idsNube } = require('./nube.js');

const cerrar = async A => { A.run('ACTIONS.logoutAsk()'); await A.run('ACTIONS.logoutGo()'); };
const listo = async () => { const n = nube(), A = celu(n); A.perfil({ nick: 'juan' }); A.entreno('e1'); await A.sync(); return { n, A }; };

test('cerrar sesión: sin datos en el celu, en el inicio y con el mail puesto', async () => {
  const { n, A } = await listo();
  A.run('goTab("perfil");db.settings.theme="light";save()');
  A.entreno('ultimo'); // todavía sin subir
  await cerrar(A);
  assert.deepEqual(idsNube(n), ['e1', 'ultimo'], 'lo último se sube antes de cerrar');
  assert.deepEqual(A.ids(), []);
  assert.equal(A.db().profile, null);
  assert.equal(A.db().settings.theme, 'light');
  assert.equal(A.run('Sync.user()'), null);
  assert.equal(A.run('S.tab+"/"+S.modal.t+"/"+S.modal.step+"/"+S.m2.t+"/"+S.m2.d.mode+"/"+S.m2.d.email'), 'inicio/onb/0/login/in/a@b.c');
  assert.ok(!/juan|ultimo/.test(A.run('localStorage.getItem("swole.v1")')));
});

test('volver a entrar trae los entrenos y el perfil', async () => {
  const { A } = await listo();
  await cerrar(A); await A.entrar();
  assert.deepEqual(A.ids(), ['e1']);
  assert.equal(A.db().profile.nick, 'juan');
  assert.equal(A.run('S.modal'), null);
});

test('sin conexión o con la nube caída no cierra ni pierde nada', async () => {
  const { n, A } = await listo();
  A.entreno('off'); A.sinRed(); await cerrar(A);
  assert.deepEqual(A.ids(), ['e1', 'off']);
  assert.match(A.run('S.m2.err'), /sin conexión/);
  A.conRed(); n.caida = true; await A.run('ACTIONS.logoutGo()');
  assert.deepEqual(A.ids(), ['e1', 'off']);
  assert.ok(A.run('!!Sync.user()&&!!S.m2.err'));
  n.caida = false; await A.run('ACTIONS.logoutGo()');
  assert.deepEqual(A.ids(), []);
  assert.deepEqual(idsNube(n), ['e1', 'off']);
});

test('una sincronización que venía en camino no devuelve los datos', async () => {
  const { n, A } = await listo();
  n.entreLeerYEscribir = async () => { A.run('ACTIONS.wipeGo()'); };
  await A.sync();
  assert.deepEqual(A.ids(), []);
  assert.equal(A.db().profile, null);
});

test('con un entreno en curso avisa y no cierra', async () => {
  const { A } = await listo();
  A.run('db.active={id:"x",entries:[]};S.m2=null;ACTIONS.logoutAsk()');
  assert.equal(A.run('S.m2'), null);
});

test('otra cuenta no ve nada de la anterior; las comidas aprendidas vuelven con la suya', async () => {
  const { n, A } = await listo();
  A.run('FoodMem.learn(null,"arroz",200);FoodMem.learn(null,"arroz",200)');
  await cerrar(A); await A.entrar('otro@b.c');
  assert.deepEqual(A.ids(), []); assert.deepEqual(idsNube(n, 'u2'), []);
  assert.equal(A.run('FoodMem.portion("arroz")'), 0);
  await cerrar(A);
  assert.equal(A.run('S.m2.d.email'), 'otro@b.c');
  await A.entrar();
  assert.equal(A.run('FoodMem.portion("arroz")'), 200);
});

test('Perfil: la cuenta es lo último, Cerrar sesión arriba de Eliminar, y dice la versión', async () => {
  const { A } = await listo();
  const h = A.run('S.m2=null;S.modal=null;viewPerfil()');
  const c = h.indexOf('id="salirCard"');
  assert.ok(c > h.indexOf('Reportar'));
  assert.ok(h.indexOf('logoutAsk') > c && h.indexOf('delAccAsk') > h.indexOf('logoutAsk'));
  assert.equal(h.split('logoutAsk').length, 2);
  assert.match(h, /versión 125</);
  assert.ok(!/v?1(2[789]|30)\b/.test(h));
});
