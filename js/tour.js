'use strict';
/* ============ Tutorial (v131) ============
   Arriba, un celu en miniatura con las pantallas de verdad, dibujadas por la app con datos de ejemplo (una cuenta nueva está vacía y no
   habría nada que mostrar). Abajo, los pasos: se deslizan con el dedo o con Siguiente, y el celu va solo a la zona, la marca y la toca.
   Aparece solo una vez, cuando alguien nuevo ya vio su plan y entra a la app (Tour.auto, desde syncLayers), y queda en Perfil → Ver el tutorial.
   Paso: v = pantalla, q = qué marcar, t = qué toca el dedo, f = qué pasa al tocarlo, z = zona, i = ícono, h = título, p = texto. */
const Tour=(()=>{
  const PASOS=[
    {v:'inicio',pasea:1,h:'Así funciona Swole',p:'En un minuto sabés qué hay en cada parte. Deslizá hacia arriba o tocá Siguiente. Los números son de ejemplo.'},
    {v:'inicio',q:'.today',t:'.today .btn.pri',z:'Inicio',i:'home',h:'Lo que te toca hoy',p:'Abrís la app y ya está tu rutina del día. Tocás Empezar y arrancás.'},
    {v:'sess',q:'[data-tu="ult"],[data-tu="serie"]',t:'[data-tu="tilde"]',f:'hecha',z:'Entreno',i:'timer',h:'Tildá cada serie',p:'Ves lo que hiciste la última vez y cuánto te toca hoy. Al tildar arranca el descanso.'},
    {v:'entrenar',q:'[data-tu="nueva"],[data-tu="rut"]',t:'[data-tu="nueva"]',z:'Entrenar',i:'dumb',h:'Tus rutinas',p:'Acá están las de tu semana. Con Nueva te armo otra según tus días, tu tiempo y tu equipo.'},
    {v:'niveles',q:'[data-tu="grupos"]',z:'Nivel',i:'rank',h:'Tu rango',p:'De Bronce a Élite. Sale de tus mejores marcas, comparadas con gente de tu edad, peso y sexo.'},
    {v:'ej',q:'.ex',z:'Nivel',i:'rank',h:'Cuánto te falta',p:'Cada ejercicio tiene su rango y te dice qué peso necesitás para el próximo.'},
    {v:'nutri',q:'.meals-card',z:'Nutrición',i:'flame',h:'Lo que comés',p:'Buscalo, escaneá el código de barras o sacale una foto al plato. Las calorías se suman solas.'},
    {v:'inicio',q:'.fab',t:'.fab',f:'menu',z:'El botón +',i:'plus',h:'Todo a un toque',p:'Desde cualquier pantalla: entrenar, cargar una marca, anotar comida o agua.'},
    {v:'inicio',q:'[data-tu="amigos"]',t:'[data-tu="amigos"]',z:'Amigos',i:'users',h:'Entrená con amigos',p:'Con tu cuenta te comparás con ellos y arman torneos.'},
    {v:'inicio',q:'.avatar',t:'.avatar',z:'Perfil',i:'user',h:'Tus cosas',p:'Tus datos, tu semana y los avisos. Este tutorial queda ahí por si lo querés ver de nuevo.'}
  ];
  const ANCHO=390,ALTO=640,ORDEN=['inicio','sess','entrenar','niveles','ej','nutri'],TAB={inicio:'inicio',entrenar:'entrenar',niveles:'niveles',ej:'niveles',nutri:'nutri'};
  let st=null; /* {c, i, dest, k, foco, t:[...]} mientras está abierto */

  /* ---- las pantallas, con datos de ejemplo ---- */
  function ejemplo(){
    const h=today(),hoy=new Date().getDay(),S3=(kg,reps)=>[1,2,3].map(()=>({kg,reps,done:true})),logs=[];
    for(let i=1;i<=9;i++)logs.push({id:'tu'+i,date:addDays(h,-i*2),name:['Piernas','Empuje','Tirón'][i%3],routineId:'tr'+(i%3),dur:55,prs:[],
      entries:[[['squat',100-i,5],['legpress',160,10]],[['bench',72.5-i,8],['ohp',42.5-i*.5,8]],[['deadlift',120-i,5],['pullup',0,9]]][i%3].map(x=>({ex:x[0],sets:S3(x[1],x[2])}))});
    const it=(ex,sets,reps)=>({ex,sets,reps});
    return normalize({profile:{sex:'m',age:24,height:178,weight:76,goal:'bulk',nick:(db.profile&&db.profile.nick)||'Vos',sports:[],week:{1:{gym:'solo'},3:{gym:'solo'},5:{gym:'solo'}},activity:'auto'},
      routines:[{id:'tr1',name:'Empuje',days:[hoy],since:addDays(h,-20),rest:90,min:55,items:[it('bench',3,8),it('ohp',3,8),it('lateral',3,12)]},
        {id:'tr2',name:'Tirón',days:[(hoy+2)%7],since:addDays(h,-20),rest:90,min:50,items:[it('deadlift',3,5),it('pullup',3,8)]},{id:'tr0',name:'Piernas',days:[(hoy+4)%7],since:addDays(h,-20),rest:120,min:60,items:[it('squat',3,5),it('legpress',3,10)]}],
      logs,weights:[{date:h,kg:76}],settings:Object.assign({},db.settings,{homeMore:false,big:false,rest:90,sleep:{}}),
      meals:[{id:'tm1',date:h,m:'des',n:'Avena con banana',g:250,k:340,p:12,c:58,f:7},{id:'tm2',date:h,m:'alm',n:'Pollo con arroz',g:350,k:560,p:45,c:62,f:12}]});
  }
  /* se cambia db un instante para dibujar y vuelve siempre, aunque algo falle. Nada de acá guarda */
  function pantallas(){
    const db0=db,m0=MEMO,rc0=RC,s0=Object.assign({},S),V={};
    try{
      db=ejemplo();MEMO=null;RC=null;S.social=null;S.fd=null;S.modal=S.m2=S.picker=null;
      const ver=(k,tab,f)=>{S.tab=tab;if(f)f();V[k]=VIEWS[tab]();};
      ver('inicio','inicio');ver('entrenar','entrenar',()=>{S.etab='rutinas';S.rtab='rut';});ver('niveles','niveles',()=>{S.ntab='res';});ver('ej','niveles',()=>{S.ntab='ej';});ver('nutri','nutri');
      V.menu=quickHTML();V.avatar=avatarHTML();
      const r=db.routines[0];db.active={id:'tua',name:r.name,routineId:r.id,date:today(),t0:Date.now()-6e4,note:'',entries:r.items.map(x=>mkEntry(x.ex,x.sets,x.reps,0,{rid:r.id}))};
      V.sess=sessHTML();
    }finally{db=db0;MEMO=m0;RC=rc0;Object.keys(S).forEach(k=>{if(!(k in s0))delete S[k];});Object.assign(S,s0);}
    return V;
  }
  /* copia sin vida: las marcas del paso se ponen antes de sacar acciones, ids (los de adentro de un svg son sus degradés) y foco */
  function quieta(html){
    const b=document.createElement('div');b.innerHTML=html;
    const pon=(e,n)=>{if(e)e.dataset.tu=n;};
    const nv=b.querySelector('[data-a="newrOpen"]');pon(nv,'nueva');if(nv)pon([...b.querySelectorAll('.card')].find(e=>nv.compareDocumentPosition(e)&4),'rut');pon([...b.querySelectorAll('.card')].find(e=>/Por grupo muscular/.test(e.textContent)),'grupos');
    pon(b.querySelector('.card.entry>p.mut'),'ult');pon(b.querySelector('.card.entry .set'),'serie');pon(b.querySelector('[data-a="setDone"]'),'tilde');pon(b.querySelector('#socBtn'),'amigos');
    b.querySelectorAll('*').forEach(e=>{if(e.id&&!e.closest('svg'))e.removeAttribute('id');['a','v','i','n','lp','dl','di'].forEach(k=>{if(e.dataset&&e.dataset[k]!=null)delete e.dataset[k];});});
    return b;
  }

  /* en la compu, los estilos de pantalla ancha también le llegarían al celu en miniatura: mientras el tutorial tapa todo, la hoja de estilos
     se comporta como en un celu de 390. Devuelve cómo dejarla como estaba */
  function comoCelu(){
    const era=[];if(innerWidth<520)return era;
    for(const h of document.styleSheets){let rs;try{rs=h.cssRules;}catch(e){continue;}
      for(const r of rs||[]){if(!r.media)continue;const t=r.media.mediaText,m=/^\(\s*(min|max)-width:\s*([\d.]+)px\s*\)$/.exec(t);
        if(m&&(m[1]==='min')===(+m[2]>ANCHO)){era.push([r,t]);r.media.mediaText=m[1]==='min'?'not all':'all';}}}
    return era;
  }

  /* ---- abrir y cerrar ---- */
  const calmo=()=>calmMotion();
  let cerrando=null;
  function start(){
    if(st)return;if(cerrando)cerrando();let V;
    try{V=pantallas();}catch(e){console.error(e);db.settings.tourSeen=1;save();return toast('No se pudo abrir el tutorial');}
    const n=PASOS.length,c=document.createElement('div');c.id='tour';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label','Tutorial de Swole');c.tabIndex=-1;
    c.innerHTML='<p class="tu-voz" aria-live="polite"></p><div class="tu-sc">'+PASOS.map((s,i)=>'<section class="tu-p"'+(i?' aria-hidden="true"':'')+'><div class="tu-t">'+(s.z?'<span class="tu-z">'+ic(s.i,16)+s.z+'</span>':'')+'<h2>'+s.h+'</h2><p>'+s.p+'</p></div></section>').join('')+'</div>'+
      '<div class="tu-top"><div class="tu-bar" role="progressbar" aria-label="Avance" aria-valuemin="1" aria-valuemax="'+n+'" aria-valuenow="1"><i></i></div><button class="tu-x" data-a="tourEnd">Saltar</button></div>'+
      '<div class="tu-esc" aria-hidden="true"><div class="tu-cel"><div class="tu-app"><div class="cab tu-cab"></div><div class="tu-vs">'+ORDEN.map(k=>'<div class="tu-v" data-p="'+k+'"><div class="tu-c"></div></div>').join('')+'</div>'+
        '<div class="nav tu-nav"></div><div class="tu-desc">'+ic('timer',20)+'<b>Descanso</b><span>1:30</span></div><div class="tu-menu"></div><div class="tu-foco"></div><div class="tu-dedo"></div></div></div></div>'+
      '<div class="tu-pie"><button class="ib" data-a="tourPrev" aria-label="Anterior">'+ic('up',20)+'</button><button class="btn pri" data-a="tourNext">Siguiente</button></div>';
    const cab=quieta(document.querySelector('#cab .top').outerHTML);cab.querySelector('.avatar')?.parentNode.replaceChildren(...quieta(V.avatar).childNodes);cab.querySelector('.notif-b')?.remove();
    c.querySelector('.tu-cab').append(...cab.childNodes);
    c.querySelector('.tu-nav').append(...quieta(document.getElementById('nav').innerHTML).childNodes);
    c.querySelector('.tu-menu').append(...quieta(V.menu).childNodes);
    c.querySelector('.tu-esc').toggleAttribute('inert',true);
    const era=comoCelu();if(era.length)c.classList.add('ya');document.body.appendChild(c);
    st={c,V,era,i:-1,dest:0,t:[],foco:document.activeElement,atras:[...document.body.children].filter(e=>e!==c&&e.id!=='toast'&&!e.hasAttribute('inert')&&!/^(SCRIPT|STYLE)$/.test(e.tagName))};
    st.atras.forEach(e=>e.setAttribute('inert',''));
    c.querySelector('.tu-sc').addEventListener('scroll',alDeslizar,{passive:true});c.addEventListener('wheel',rueda,{passive:false});
    mide();paso(0,true);syncLayers();void c.offsetWidth;c.classList.add('on');c.focus({preventScroll:true});
  }
  function end(){
    if(!st)return;const{c,foco,atras,t,era}=st;t.forEach(clearTimeout);st=null;db.settings.tourSeen=1;delete db.settings.tourPend;save();
    era.forEach(([r,m])=>{r.media.mediaText=m;});c.classList.remove('on');
    /* ya no se ve, pero sigue tragando los toques un momento: un toque de más en Empezar no aprieta lo que quedó atrás */
    const tm=setTimeout(()=>cerrando&&cerrando(),380);
    cerrando=()=>{clearTimeout(tm);cerrando=null;atras.forEach(e=>e.removeAttribute('inert'));c.remove();if(foco&&foco.isConnected&&foco.focus)try{foco.focus({preventScroll:true});}catch(e){}};
    syncLayers();
  }
  /* una sola vez, apenas no haya nada adelante. El plan recién armado se ve primero, sin nada encima: ahí solo se anota (tourPend) que
     falta el tutorial, y sale al entrar a la app, aunque antes haya hecho un entreno. No sale si se abrió con un link que lleva a otra
     cosa, ni antes de que la nube conteste (puede ser alguien que ya entrena y cambió de celu) */
  const conLink=/[?&](go|rutina|amigo)=/.test(location.search)||/access_token/.test(location.hash);let hayNube=true,esp=0;
  const toca=()=>!st&&!conLink&&hayNube&&!!db.profile&&!db.settings.tourSeen&&(!db.logs.length||!!db.settings.tourPend)&&!db.active&&!S.m2&&!S.picker&&!S.modal;
  function auto(){
    const m=S.modal;if(m&&m.t==='onb'&&m.step===ONB_N-1&&m.planned&&!db.settings.tourSeen&&!db.settings.tourPend){db.settings.tourPend=1;saveSoon();}
    if(esp||!toca())return;
    /* un respiro: primero se pinta la app */
    esp=setTimeout(()=>{esp=0;if(!toca())return;const s=document.getElementById('splash');if(s&&!s.hidden&&s.isConnected&&!s.classList.contains('out'))return auto();start();},350);
  }
  const nube=v=>{hayNube=v;if(v)auto();};

  /* ---- deslizar ---- */
  const sc=()=>st.c.querySelector('.tu-sc');
  function mide(){const a=st.c.querySelector('.tu-cel'),ap=st.c.querySelector('.tu-app'),e=a.parentNode,w=Math.min(e.clientWidth-52,360,e.clientHeight*ANCHO/330);st.k=w/ANCHO;st.w=e.clientHeight;st.alto=Math.max(ALTO*st.k,st.w-16);a.style.width=w+'px';a.style.height=st.alto+'px';ap.style.height=st.alto/st.k+'px';ap.style.transform='scale('+st.k+')';}
  function alDeslizar(){if(!st)return;const e=sc(),n=PASOS.length,max=e.scrollHeight-e.clientHeight,f=max>0?e.scrollTop/max*(n-1):0;
    st.c.querySelector('.tu-bar i').style.transform='scaleX('+(f+1)/n+')';const i=clamp(Math.round(f),0,n-1);if(i!==st.i)paso(i);}
  function ir(i){if(!st)return;if(i>=PASOS.length)return end();i=Math.max(0,i);st.dest=i;const e=sc();
    e.scrollTo({top:(e.scrollHeight-e.clientHeight)*i/(PASOS.length-1),behavior:calmo()?'auto':'smooth'});buzz(6);}
  /* varios toques seguidos avanzan de a uno aunque el deslizado anterior no haya llegado */
  let ult=0;const mueve=d=>{if(!st)return;const h=performance.now(),b=h-ult<450?st.dest:st.i;ult=h;ir(b+d);};

  /* una muesca de la rueda es un paso; el envión de un trackpad no cuenta varias veces */
  let rT=0,rM=0,rS=0;function rueda(e){if(!st||e.ctrlKey)return;e.preventDefault();const h=performance.now();if(h-rT>200)rS=0;rT=h;if(h-rM<450)return;rS+=e.deltaMode?e.deltaY*40:e.deltaY;if(Math.abs(rS)<40)return;rM=h;const d=Math.sign(rS);rS=0;mueve(d);}

  /* ---- el celu ---- */
  /* cada pantalla se arma recién cuando hace falta: armar las seis juntas trababa los celus lentos. Vivas: la de ahora, la que se va y la que sigue */
  const pant=k=>st.c.querySelector('.tu-v[data-p="'+k+'"]');
  function viva(k){const e=pant(k);if(st.V[k]){e.querySelector('.tu-c').append(...quieta(st.V[k]).childNodes);st.V[k]='';}e.classList.add('viva');}
  /* el celu es más alto que su lugar: la cámara sube y baja hasta la parte que se explica. r: zona, en medidas de la app */
  function camara(r){const k=st.k,h=st.w/k,H=st.alto/k,m=8/k,y=r?clamp(r.h+40>h?r.y-20:r.y+r.h/2-h/2,-m,Math.max(-m,H-h+m)):-m,a=st.c.querySelector('.tu-cel');
    a.style.transform='translateY('+-y*k+'px)';a.style.setProperty('--fondo',Math.max(0,H-h-y)+'px');}
  function paso(i,ya){
    const s=PASOS[i],c=st.c,app=c.querySelector('.tu-app'),antes=st.i;st.i=i;if(performance.now()-ult>450)st.dest=i;st.t.forEach(clearTimeout);st.t=[];
    viva(s.v);{const va=PASOS[antes]&&PASOS[antes].v,sg=PASOS[i+1]&&PASOS[i+1].v,c0=c;
      c.querySelectorAll('.tu-v.viva').forEach(e=>{if(e.dataset.p!==s.v&&e.dataset.p!==va)e.classList.remove('viva');});
      if(sg&&sg!==s.v)st.t.push(setTimeout(()=>{if(st&&st.c===c0&&st.i===i)viva(sg);},900));}
    if(antes>=0)c.querySelector('.tu-voz').textContent=s.h+'. '+s.p;
    const luego=(ms,f)=>{if(calmo())f();else st.t.push(setTimeout(()=>{if(st&&st.i===i)f();},ms));};
    c.querySelectorAll('.tu-p').forEach((e,k)=>{e.classList.toggle('on',k===i);e.toggleAttribute('aria-hidden',k!==i);if(k!==i)e.setAttribute('aria-hidden','true');});
    c.querySelector('.tu-bar').setAttribute('aria-valuenow',i+1);
    const b=c.querySelector('[data-a="tourNext"]');b.textContent=i===PASOS.length-1?'Empezar':'Siguiente';c.querySelector('[data-a="tourPrev"]').hidden=!i;c.querySelector('.tu-x').style.visibility=i===PASOS.length-1?'hidden':'';
    /* pantalla: entra de costado, como al cambiar de pestaña. El entreno sube y tapa todo, como en la app */
    const k0=ORDEN.indexOf(s.v);
    c.querySelectorAll('.tu-v').forEach(e=>{const k=ORDEN.indexOf(e.dataset.p),on=k===k0,se=e.dataset.p==='sess';e.classList.toggle('on',on);e.style.transform=on?'none':se?'translateY(103%)':'translateX('+(k<k0?-34:103)+'%)';});
    app.classList.toggle('ses',s.v==='sess');
    const nav=[...c.querySelectorAll('.tu-nav>button:not(.fab)')],ti=TABS.findIndex(t=>t.id===TAB[s.v]);if(ti>=0){nav.forEach((e,k)=>e.classList.toggle('on',k===ti));const ind=c.querySelector('.tu-nav .nav-ind');if(ind){ind.style.setProperty('--s',ti<2?ti:ti+1);ind.style.opacity=1;}}
    c.querySelector('.tu-menu').classList.remove('on');c.querySelector('.tu-desc').classList.remove('on');c.querySelectorAll('.set.done').forEach(e=>e.classList.remove('done'));
    /* scroll de la pantalla y zona marcada: se calculan al final del movimiento, sin esperar a que termine */
    const v=c.querySelector('.tu-v[data-p="'+s.v+'"]'),cont=v.querySelector('.tu-c'),foco=c.querySelector('.tu-foco'),dedo=c.querySelector('.tu-dedo'),alto=v.clientHeight;
    dedo.classList.remove('on','ap');
    const junta=l=>{const x=Math.min(...l.map(r=>r.x)),y=Math.min(...l.map(r=>r.y));return{x,y,w:Math.max(...l.map(r=>r.x+r.w))-x,h:Math.max(...l.map(r=>r.y+r.h))-y};};
    const caja=(e,r)=>{const a=e.getBoundingClientRect(),o=r.getBoundingClientRect();return{x:(a.left-o.left)/st.k,y:(a.top-o.top)/st.k,w:a.width/st.k,h:a.height/st.k};};
    const enV=x=>x.split(',').map(y=>(/^\.(fab|avatar)|amigos/.test(y)?'':'.tu-v[data-p="'+s.v+'"] ')+y).join(','),
      qs=s.q?[...app.querySelectorAll(enV(s.q))].slice(0,s.q.split(',').length):[],q=qs[0],dentro=q&&cont.contains(q);let y=0;
    if(dentro){const r=junta(qs.map(e=>caja(e,cont)));y=clamp(r.h>alto-40?r.y-16:r.y-(alto-r.h)/2,0,Math.max(0,cont.offsetHeight-alto));}
    cont.classList.toggle('pasea',!!s.pasea&&!calmo());cont.style.setProperty('--fin',-Math.min(420,Math.max(0,cont.offsetHeight-alto))+'px');
    cont.style.transform='translateY('+-y+'px)';
    foco.classList.toggle('on',!!q);if(!q)return camara();
    const pos=e=>{if(!cont.contains(e))return caja(e,app);const r=caja(e,cont);r.x+=v.offsetLeft;r.y+=v.parentNode.offsetTop+v.offsetTop-y;return r;},r=junta(qs.map(pos)),m=7,min=v.parentNode.offsetTop+(s.v==='sess'?-v.parentNode.offsetTop:0),top=dentro?Math.max(min+3,r.y-m):r.y-m,
      piso=dentro?min+alto-3:app.clientHeight-3,x=Math.max(4,r.x-m);
    camara({y:top,h:Math.min(piso,r.y+r.h+m)-top+(s.f==='hecha'?84:0)}); /* lugar para el cartel del descanso */
    if(antes<0||ya)foco.style.transition='none';
    Object.assign(foco.style,{transform:'translate('+x+'px,'+top+'px)',width:Math.min(ANCHO-4,r.x+r.w+m)-x+'px',height:Math.min(piso,r.y+r.h+m)-top+'px',borderRadius:r.w<80?'26px':'28px'});
    if(antes<0||ya){void foco.offsetWidth;foco.style.transition='';}
    const t=s.t&&app.querySelector(enV(s.t));if(!t)return;
    const d=pos(t);dedo.style.left=d.x+d.w/2+'px';dedo.style.top=d.y+d.h/2+'px';
    luego(620,()=>dedo.classList.add('on'));
    luego(1050,()=>{dedo.classList.add('ap');
      if(s.f==='hecha'){t.closest('.set').classList.add('done');c.querySelector('.tu-desc').classList.add('on');}
      if(s.f==='menu')luego(180,()=>{const mn=c.querySelector('.tu-menu');mn.classList.add('on');camara({y:mn.offsetTop,h:mn.offsetHeight});foco.classList.remove('on');dedo.classList.remove('on');});});
  }
  addEventListener('resize',()=>{if(!st)return;if(innerWidth>=520&&!st.era.length)st.era=comoCelu();mide();const i=st.i;const e=sc();e.scrollTop=(e.scrollHeight-e.clientHeight)*i/(PASOS.length-1);paso(i,true);});
  document.addEventListener('keydown',e=>{if(!st)return;
    if(e.key==='Escape')end();else if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();mueve(1);}else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();mueve(-1);}});
  return{start,end,next:()=>mueve(1),prev:()=>mueve(-1),auto,nube,on:()=>!!st,toca,pantallas,pasos:PASOS};
})();
Object.assign(ACTIONS,{tourOpen(){Tour.start();},tourNext(){Tour.next();},tourPrev(){Tour.prev();},tourEnd(){Tour.end();}});
