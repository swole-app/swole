'use strict';
/* v130: confirmar la cuenta y recuperar la contraseña con un código de 6 números, sin salir de la app */
const test = require('node:test');
const assert = require('node:assert/strict');
const { nube, celu } = require('./nube.js');

/* la nube de mentira con códigos: el bueno es 123456 */
function conCodigo() {
  const n = nube(), base = n.fetch;
  Object.assign(n, { pedidos: [], confirmada: false, clave: 'vieja123', falla: {}, quien: null });
  n.fetch = async (url, o) => {
    const u = new URL(url), p = u.pathname.replace('/auth/v1/', ''), body = o && o.body ? JSON.parse(o.body) : {};
    const r = (status, j) => ({ ok: status < 400, status, text: async () => JSON.stringify(j) });
    if (!u.pathname.startsWith('/auth/v1/')) return base(url, o);
    if (n.caida) throw new TypeError('Failed to fetch');
    n.pedidos.push(p + (body.type ? ':' + body.type : ''));
    if (n.antes) n.antes(p);
    if (n.falla[p]) return r(...n.falla[p]);
    if (p === 'signup') return r(200, { id: 'u1', email: body.email, identities: [{}] });
    if (p === 'resend' || p === 'recover') return r(200, {});
    if (p === 'token') return n.confirmada ? base(url, o) : r(400, { error_code: 'email_not_confirmed', msg: 'Email not confirmed' });
    if (p === 'verify') {
      if (body.token !== '123456' || body.email !== 'a@b.c') return r(403, { error_code: 'otp_expired', msg: 'Token has expired or is invalid' });
      n.confirmada = true;
      return r(200, { access_token: 'tok-u1', refresh_token: 'ref-u1', expires_in: 3600, user: { id: 'u1', email: 'a@b.c' } });
    }
    if (p === 'user') { n.quien = o.headers.Authorization; n.clave = body.password; return r(200, { id: 'u1' }); }
    return base(url, o);
  };
  return n;
}
const nuevo = () => { const n = conCodigo(), A = celu(n, { uid: null }); return { n, A }; };
const abre = (A, d) => A.run('S.m2=' + JSON.stringify({ t: 'login', d: Object.assign({ email: 'a@b.c', pw: '', busy: false }, d) }));
const go = (A, d) => { if (d) A.run(`Object.assign(S.m2.d,${JSON.stringify(d)})`); return A.run('Sync.loginGo()'); };
const d = (A, k) => A.run('S.m2&&S.m2.d.' + k);
const pend = A => A.run("localStorage.getItem('swole.cod')");
const alta = async A => { abre(A, { mode: 'up', pw: 'clave123', ok: true, salud: true }); await go(A); };

test('crear cuenta: pide el código y con el bueno entra directo', async () => {
  const { n, A } = nuevo();
  await alta(A);
  assert.equal(d(A, 'mode') + d(A, 'para'), 'codesignup');
  assert.equal(A.run('Sync.user()||null'), null);
  assert.doesNotMatch(pend(A), /clave123/, 'la contraseña nunca queda anotada');
  await go(A, { code: '123456' });
  assert.equal(A.run('S.m2'), null);
  assert.equal(A.run('Sync.user().email'), 'a@b.c');
  assert.equal(A.run('db.settings.salud.v'), 2);
  assert.equal(pend(A), null);
  assert.deepEqual(n.pedidos.slice(0, 2), ['signup', 'verify:signup']);
});

test('código corto no sale a la red; mal o vencido lo dice en el campo y se puede corregir', async () => {
  const { n, A } = nuevo();
  await alta(A);
  await go(A, { code: '123' });
  assert.equal(d(A, 'err.f'), 'code');
  assert.equal(n.pedidos.length, 1);
  await go(A, { code: '999999' });
  assert.match(d(A, 'err.t'), /error o estar vencido/);
  assert.equal(d(A, 'code') + d(A, 'busy'), 'false', 'el campo queda vacío para escribir el bueno');
  assert.match(A.run('loginHTML(S.m2.d)'), /aria-invalid="true"/);
  await go(A, { code: '123456' });
  assert.ok(A.run('!!Sync.user()'));
});

test('sin conexión o con el servidor caído, el código queda escrito y no se da por malo', async () => {
  const { n, A } = nuevo();
  await alta(A);
  n.caida = true; await go(A, { code: '123456' });
  assert.equal(d(A, 'code') + d(A, 'busy') + d(A, 'err'), '123456falsenull');
  n.caida = false; n.falla.verify = [500, {}]; await go(A);
  assert.equal(d(A, 'err'), null);
  n.falla = {}; await go(A);
  assert.ok(A.run('!!Sync.user()'));
});

test('mandar otro: uno por minuto, y si el servidor pide esperar se respeta', async () => {
  const { n, A } = nuevo();
  await alta(A);
  await A.run('Sync.codeOtro()');
  assert.equal(n.pedidos.length, 1, 'todavía no pasó el minuto');
  A.run('S.m2.d.espera=0');
  await A.run('Sync.codeOtro()');
  assert.equal(n.pedidos[1], 'resend:signup');
  assert.ok(A.run('codFalta(S.m2.d)') > 55);
  A.run('S.m2.d.espera=0'); n.falla.resend = [429, { error_code: 'over_email_send_rate_limit', msg: 'For security purposes, you can only request this after 43 seconds.' }];
  await A.run('Sync.codeOtro()');
  const f = A.run('codFalta(S.m2.d)'); assert.ok(f > 38 && f <= 43, String(f));
  assert.match(A.run('loginHTML(S.m2.d)'), /id="codOtro"[^>]*disabled/);
});

test('entrar con la cuenta sin confirmar lleva al código', async () => {
  const { A } = nuevo();
  abre(A, { mode: 'in', pw: 'clave123' }); await go(A);
  assert.equal(d(A, 'mode') + d(A, 'para') + d(A, 'busy'), 'codesignupfalse');
  assert.match(A.run('loginHTML(S.m2.d)'), /Falta confirmar tu cuenta/);
  assert.equal(A.run('codFalta(S.m2.d)'), 0);
  await go(A, { code: '123456' });
  assert.ok(A.run('!!Sync.user()'));
});

test('recuperar: código, contraseña nueva dos veces, y recién ahí entra', async () => {
  const { n, A } = nuevo();
  abre(A, { mode: 'forgot' }); await go(A);
  assert.equal(d(A, 'mode') + d(A, 'para'), 'coderecovery');
  await go(A, { code: '123456' });
  assert.equal(d(A, 'mode'), 'newpw');
  assert.equal(A.run('Sync.user()||null'), null, 'sin contraseña nueva no entra');
  await go(A, { pw: 'nueva456', pw2: 'nueva457' });
  assert.equal(d(A, 'err.f'), 'pw2');
  assert.equal(n.clave, 'vieja123');
  await go(A, { pw2: 'nueva456' });
  assert.equal(n.clave + n.quien, 'nueva456Bearer tok-u1');
  assert.ok(A.run('!!Sync.user()&&!S.m2'));
  assert.deepEqual(n.pedidos.slice(0, 3), ['recover', 'verify:recovery', 'user']);
});

test('recuperar: contraseña fácil o repetida lo dice en el campo; si pasó mucho tiempo, pide otro código', async () => {
  const { n, A } = nuevo();
  abre(A, { mode: 'forgot' }); await go(A); await go(A, { code: '123456' });
  for (const c of ['weak_password', 'same_password']) { n.falla.user = [422, { error_code: c }]; await go(A, { pw: 'nueva456', pw2: 'nueva456' }); assert.equal(d(A, 'err.f') + d(A, 'busy'), 'pwfalse'); }
  n.falla.user = [403, { error_code: 'session_not_found' }]; await go(A);
  assert.equal(d(A, 'mode'), 'forgot');
  assert.equal(A.run('Sync.user()||null'), null);
});

test('pedir dos veces seguidas lleva al código que ya se mandó', async () => {
  const { n, A } = nuevo();
  n.falla.recover = [429, { error_code: 'over_email_send_rate_limit', msg: 'you can only request this after 20 seconds.' }];
  abre(A, { mode: 'forgot' }); await go(A);
  assert.equal(d(A, 'mode'), 'code');
  n.falla.recover = [429, { error_code: 'over_email_send_rate_limit', msg: 'email rate limit exceeded' }];
  abre(A, { mode: 'forgot' }); await go(A);
  assert.equal(d(A, 'mode'), 'forgot', 'si no se mandó nada, no se queda esperando un código');
});

test('si el celu cierra la app al ir al mail, al volver sigue en el código; cerrada a mano no insiste', async () => {
  const { A } = nuevo();
  await alta(A);
  A.run('S.m2=null');
  assert.equal(A.run('Sync.codVuelve()'), true);
  assert.equal(d(A, 'mode') + d(A, 'email'), 'codea@b.c');
  A.run("closeLayer('m2')");
  assert.equal(A.run('Sync.codVuelve()'), false);
  await alta(A); A.run('S.m2=null');
  A.run("localStorage.setItem('swole.cod',JSON.stringify({para:'signup',email:'a@b.c',t:Date.now()-37e5}))");
  assert.equal(A.run('Sync.codVuelve()'), false, 'vencido no se ofrece');
});

test('cerrar la ventana mientras comprueba no entra solo', async () => {
  const { n, A } = nuevo();
  await alta(A);
  n.antes = p => { if (p === 'verify') A.run('S.m2=null'); };
  await go(A, { code: '123456' });
  assert.equal(A.run('Sync.user()||null'), null);
});

test('registrarse de nuevo con otra contraseña: vale la última, y nunca queda anotada', async () => {
  const { n, A } = nuevo();
  await alta(A);
  A.run("ACTIONS.loginMode('up')");
  n.falla.signup = [429, { error_code: 'over_email_send_rate_limit', msg: 'you can only request this after 20 seconds.' }];
  await go(A, { pw: 'otra4567', ok: true, salud: true });
  assert.equal(d(A, 'mode'), 'code');
  assert.doesNotMatch(pend(A), /otra4567/);
  await go(A, { code: '123456' });
  assert.equal(n.clave + n.quien, 'otra4567Bearer tok-u1');
  assert.ok(A.run('!!Sync.user()'));
});

test('cambiar de mail o cerrar mientras se manda otro código: la respuesta vieja no molesta', async () => {
  for (const que of ["ACTIONS.loginMode('up')", "closeLayer('m2')"]) {
    const { n, A } = nuevo();
    await alta(A);
    A.run('S.m2.d.espera=0');
    n.antes = p => { if (p === 'resend') A.run(que); };
    await A.run('Sync.codeOtro()');
    assert.equal(A.run("S.m2?S.m2.d.mode+S.m2.d.busy:'cerrada'"), que.includes('up') ? 'upfalse' : 'cerrada');
    assert.equal(pend(A), null);
  }
});

test('cuenta sin confirmar que se cierra: al volver dice lo mismo, sin hacer esperar', async () => {
  const { A } = nuevo();
  abre(A, { mode: 'in', pw: 'clave123' }); await go(A);
  A.run('S.m2=null;Sync.codVuelve()');
  assert.equal(A.run('codFalta(S.m2.d)'), 0);
  assert.match(A.run('loginHTML(S.m2.d)'), /Falta confirmar tu cuenta[\s\S]*data-v="in">Cambiarlo/);
});

test('la pantalla del código: teclado de números, autocompletar y el mail escapado', () => {
  const { A } = nuevo();
  const h = A.run(`loginHTML({mode:'code',para:'recovery',email:'<b>x@y.z',code:''})`);
  assert.match(h, /inputmode="numeric" autocomplete="one-time-code"/);
  assert.doesNotMatch(h, /<b>x@y/);
});
