'use strict';
/* v128: cambiar la contraseña desde Perfil (actual + nueva dos veces), ojito para verlas, y mails de Supabase */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { nube, celu } = require('./nube.js');

/* la nube de mentira, con contraseñas */
function conClave() {
  const n = nube(), base = n.fetch, p = n.pedidos = [];
  n.clave = 'vieja123';
  n.fetch = async (url, o) => {
    const u = new URL(url), body = o && o.body ? JSON.parse(o.body) : {};
    const r = (status, j) => ({ ok: status < 400, status, text: async () => JSON.stringify(j) });
    if (n.caida) throw new TypeError('Failed to fetch');
    if (u.pathname === '/auth/v1/token') { p.push('entra'); if (n.antes) n.antes(); if (body.password !== n.clave) return r(400, { error_code: 'invalid_credentials' }); }
    if (u.pathname === '/auth/v1/user' && o.method === 'PUT') { p.push('cambia'); if (n.rechaza) return r(422, { error_code: n.rechaza }); n.clave = body.password; return r(200, { id: 'u1' }); }
    return base(url, o);
  };
  return n;
}
const cambiar = async (A, cur, pw, pw2) => {
  A.run('ACTIONS.passOpen()');
  A.run(`Object.assign(S.m2.d,${JSON.stringify({ cur, pw, pw2 })})`);
  await A.run('Sync.loginGo()');
  return JSON.parse(A.run('JSON.stringify(S.m2&&S.m2.d.err||null)'));
};

test('con la actual bien y las nuevas iguales, cambia y sigue conectado', async () => {
  const n = conClave(), A = celu(n);
  assert.equal(await cambiar(A, 'vieja123', 'nueva456', 'nueva456'), null);
  assert.equal(n.clave, 'nueva456');
  assert.deepEqual(n.pedidos, ['entra', 'cambia']);
  assert.equal(A.run('S.m2'), null);
  assert.ok(A.run('!!Sync.user()'));
});

test('con la actual mal no cambia nada y lo dice en ese campo, sin borrar lo escrito', async () => {
  const n = conClave(), A = celu(n);
  assert.equal((await cambiar(A, 'otra1234', 'nueva456', 'nueva456')).f, 'cur');
  assert.deepEqual(n.pedidos, ['entra']);
  assert.equal(n.clave, 'vieja123');
  assert.equal(A.run('S.m2.d.pw+S.m2.d.busy'), 'nueva456false');
  assert.ok(A.run('!!Sync.user()'));
});

test('lo que se puede ver antes no sale a la red', async () => {
  const n = conClave(), A = celu(n);
  assert.equal((await cambiar(A, '', 'nueva456', 'nueva456')).f, 'cur');
  assert.equal((await cambiar(A, 'vieja123', 'abc', 'abc')).f, 'pw');
  assert.equal((await cambiar(A, 'vieja123', 'vieja123', 'vieja123')).f, 'pw');
  assert.equal((await cambiar(A, 'vieja123', 'nueva456', 'nueva457')).f, 'pw2');
  assert.deepEqual(n.pedidos, []);
});

test('sin conexión o si el servidor la rechaza, queda la vieja y se puede reintentar', async () => {
  const n = conClave(), A = celu(n);
  n.caida = true; await cambiar(A, 'vieja123', 'nueva456', 'nueva456');
  assert.equal(A.run('S.m2.d.busy'), false);
  n.caida = false; n.rechaza = 'weak_password';
  assert.equal((await cambiar(A, 'vieja123', 'nueva456', 'nueva456')).f, 'pw');
  assert.equal(n.clave, 'vieja123');
});

test('si cerrás sesión mientras comprueba, no vuelve a entrar ni cambia', async () => {
  const n = conClave(), A = celu(n);
  n.antes = () => A.run('Sync.logout()');
  await cambiar(A, 'vieja123', 'nueva456', 'nueva456');
  assert.equal(A.run('Sync.user()'), null);
  assert.equal(n.clave, 'vieja123');
});

/* token vencido y una renovación que tarda: `suelta()` la deja volver */
function renovando(estado) {
  const n = conClave(), base = n.fetch; let suelta; const espera = new Promise(r => { suelta = r; });
  n.fetch = async (url, o) => {
    if (!/grant_type=refresh_token/.test(url)) return base(url, o);
    await espera;
    return estado === 200 ? { ok: true, status: 200, text: async () => JSON.stringify({ access_token: 'tok-viejo', refresh_token: 'ref-viejo', expires_in: 3600, user: { id: 'u1', email: 'a@b.c' } }) }
      : { ok: false, status: 400, text: async () => '{"msg":"Invalid Refresh Token"}' };
  };
  const A = celu(n);
  n.vence = () => A.run('Sync.__v=Date.now;Date.now=()=>4e12+Sync.__v()%1e6');
  return { n, A, suelta };
}

test('una renovación que llega tarde no revive la sesión cerrada ni pisa la nueva', async () => {
  const { n, A, suelta } = renovando(200);
  n.vence(); const p = A.run('Sync.run(false)');
  A.run('Sync.logout()'); suelta(); await p;
  assert.equal(A.run('Sync.user()'), null);
});

test('si la sesión venció mientras tanto, lo dice en español y pide entrar', async () => {
  const { n, A, suelta } = renovando(400);
  n.vence(); const p = A.run('Sync.run(false)');
  suelta(); await cambiar(A, 'vieja123', 'nueva456', 'nueva456'); await p;
  assert.equal(A.run('S.m2.d.mode'), 'in');
  assert.equal(n.clave, 'vieja123');
});

test('Perfil tiene el botón, y todas las contraseñas tienen ojito', () => {
  const A = celu(conClave());
  assert.match(A.run('salirCard()'), /data-a="passOpen"/);
  const ojos = m => A.run(`loginHTML({mode:'${m}',email:'a@b.c'})`).split('data-a="verPw"').length - 1;
  assert.deepEqual(['in', 'up', 'newpw', 'chgpw', 'forgot'].map(ojos), [1, 1, 2, 3, 0]);
  assert.match(A.run(`loginHTML({mode:'forgot',email:''})`), /data-v="chgpw">Volver/);
});

test('mails: el código de Supabase bien grande, ningún link y nada que un correo borre', () => {
  for (const f of ['recuperar', 'confirmar']) {
    const h = fs.readFileSync(path.join(__dirname, '../supabase/mails', f + '.html'), 'utf8');
    assert.doesNotMatch(h, /href=|ConfirmationURL|\blink\b/);
    assert.match(h, /font-size:40px[^>]*>\{\{ \.Token \}\}</);
    assert.doesNotMatch(h, /<script|<style|<link|laburodigital/i);
  }
});
