// crear cuenta y recuperar la contraseña con el código, tocando la pantalla y con el servidor simulado: node cuenta.js [ANCHO] [ALTO] [carpeta]
const L=require('./lib');const W=+process.argv[2]||390,H=+process.argv[3]||664,OUT=process.argv[4];if(OUT)require('fs').mkdirSync(OUT,{recursive:true});
/* reemplaza fetch solo para Supabase; el código bueno es 123456 */
const falso=()=>{const real=window.fetch;window.__p=[];window.fetch=async(u,o)=>{u=String(u);if(!/supabase\.co/.test(u))return real(u,o);const p=new URL(u).pathname,b=o&&o.body?JSON.parse(o.body):{},j=(s,x)=>new Response(JSON.stringify(x),{status:s});
  await new Promise(r=>setTimeout(r,250));if(/auth/.test(p))__p.push(p.split('/').pop());
  if(/signup$/.test(p))return j(200,{id:'u1',email:b.email,identities:[{}]});if(/(resend|recover)$/.test(p))return j(200,{});
  if(/verify$/.test(p))return b.token==='123456'?j(200,{access_token:'t',refresh_token:'r',expires_in:3600,user:{id:'u1',email:b.email}}):j(403,{error_code:'otp_expired',msg:'Token has expired or is invalid'});
  if(/user$/.test(p))return j(200,{id:'u1'});return j(200,[]);};};
(async()=>{const s=await L.serve(__dirname+'/../..'),b=await L.browser(),p=await L.page(b,s.port,W,H,L.seed({}));let mal=0,k=0;const ev=(c,a)=>p.evaluate(c,a),ok=(n,c,x)=>{if(!c)mal++;console.log(c?'ok  ':'MAL ',n,c||x===undefined?'':JSON.stringify(x));};
const foto=async n=>{if(OUT)await p.screenshot({path:OUT+'/'+(++k)+'-'+n+'.png'});},ya=ms=>p.waitForTimeout(ms),tap=async q=>{await p.locator('#modal2 '+q).first().tap({timeout:5000});await ya(450);};
const modo=()=>ev(()=>S.m2&&S.m2.d&&S.m2.d.mode),foco=()=>ev(()=>document.activeElement&&document.activeElement.id);
await ya(1500);await ev(falso);await ev(()=>{clearTimeout(S.recapT);S.modal=null;render();ACTIONS.loginOpen('up');});await ya(700);
await p.locator('#modal2 input[type=email]').fill('juana@ejemplo.com');await p.locator('#pw_pw').fill('clave123');for(const i of [0,1])await p.locator('#modal2 input[type=checkbox]').nth(i).tap();await tap('.btn.pri');await ya(500);
ok('crear cuenta lleva al código con el cursor puesto',await modo()==='code'&&await foco()==='pw_code',[await modo(),await foco()]);await foto('codigo');
ok('mandar otro espera',await p.locator('#codOtro').isDisabled());const t0=await p.locator('#codOtro').innerText();await ya(2200);ok('la cuenta baja sola',t0!==await p.locator('#codOtro').innerText(),t0);
await p.locator('#pw_code').pressSequentially('99a99 99',{delay:60});await ya(800);ok('con 6 se comprueba solo, y lo avisa en el campo',/no va/.test(await p.locator('#pwe_code').innerText()),await modo());await foto('mal');
ok('después de un error sigue el cursor en el campo',await foco()==='pw_code',await foco());
await p.keyboard.type('12345',{delay:60});ok('después de uno malo, el teclado escribe de cero',await p.locator('#pw_code').inputValue()==='12345',await p.locator('#pw_code').inputValue());
await p.locator('#pw_code').fill('123 45');ok('pegado con espacios queda en números',await p.locator('#pw_code').inputValue()==='12345');
/* la app se cierra y se vuelve a abrir */
await p.reload();await ya(1800);await ev(falso);ok('al volver a abrir sigue en el código',await modo()==='code',await modo());await foto('volver');
await p.locator('#pw_code').pressSequentially('999999',{delay:60});await ya(800);await p.keyboard.type('123456',{delay:60});await ya(1800);ok('con el bueno, escrito después de uno malo, entra',await ev(()=>!!Sync.user()&&!S.m2),await modo());await foto('adentro');
/* desde Perfil, me olvidé la actual */
await ev(()=>{S.modal=null;ACTIONS.passOpen();});await ya(700);await tap('[data-v=forgot]');ok('con cuenta abierta, el mail no se escribe',await p.locator('#modal2 input').count()===0);await foto('olvide');
await tap('.btn.pri');await ya(500);ok('recuperar lleva al código',await modo()==='code');await p.locator('#pw_code').fill('123456');await ya(900);ok('pide la nueva con el cursor puesto',await modo()==='newpw'&&await foco()==='pw_pw',[await modo(),await foco()]);
await p.locator('#pw_pw').fill('nueva456');await p.locator('#pw_pw2').fill('nueva4');await p.locator('#modal2 .pwo').first().tap();ok('el ojito la muestra',await p.locator('#pw_pw').getAttribute('type')==='text');await tap('.btn.pri');await ya(300);ok('si no coinciden lo dice abajo',await p.locator('#pwe_pw2').count()===1);await foto('nueva');
await p.locator('#pw_pw2').fill('nueva456');await tap('.btn.pri');await ya(1000);ok('guarda y cierra',await ev(()=>!S.m2&&!!Sync.user()));await foto('guardada');
ok('nada de costado',await ev(()=>document.documentElement.scrollWidth<=innerWidth));console.log(p.errs.length?'ERRORES '+p.errs.join('\n'):'sin errores de consola',mal,'fallas');await b.close();s.close();process.exit(mal||p.errs.length?1:0);})().catch(e=>{console.log('FALLO',e.message.slice(0,800));process.exit(1)});
