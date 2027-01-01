{
const css=`
#v-home{flex:1;overflow:auto;display:grid;place-content:center;text-align:center;padding:24px;gap:14px}
#v-home h1{margin:0;font-size:40px;line-height:1.05}#v-home p{margin:0;color:var(--soft)}
#v-citas{overflow-y:auto;background:light-dark(#eef6f8,#0b1d25);padding:16px max(16px,3vw) 40px}
#v-citas .barra-c{display:flex;flex-wrap:wrap;gap:10px;align-items:center;max-width:1200px;margin:0 auto 8px}
#v-citas input,#v-citas select{height:44px;border:1px solid var(--soft);border-radius:8px;background:var(--bg);color:var(--ink);padding:0 12px;font:inherit;font-size:16px;max-width:100%}
#v-citas input{flex:1 1 180px}#v-citas select{flex:0 1 280px}
.barra-c button,#avisoc button,#ed button{min-height:44px;border:1px solid var(--soft);border-radius:8px;background:none;color:inherit;padding:0 14px;font:inherit;font-weight:600}
.barra-c button[aria-pressed=true],#ed [type=submit]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#total{max-width:1200px;margin:0 auto 14px;color:var(--soft);font-size:14px}
#lienzo{overflow-x:auto;overflow-y:hidden;padding-top:10px}
#muro.libre{position:relative;width:1200px;transform-origin:0 0}
#muro.lista{columns:260px;column-gap:22px;max-width:1200px;margin:0 auto}
.nota{break-inside:avoid;margin:0 0 22px;padding:20px 16px 12px;color:#1d2226;background:var(--p);box-shadow:0 1px 1px #0002,0 8px 16px -8px #0007;transform:rotate(var(--r));position:relative}
.libre .nota{position:absolute;width:270px;margin:0}
.nota .cinta{position:absolute;top:-9px;left:calc(50% - 40px);width:80px;height:22px;background:#ffffff90;box-shadow:0 1px 2px #0002}
.edita .libre .nota{cursor:grab;user-select:none;-webkit-user-select:none}
.edita .libre .cinta{touch-action:none;height:34px;top:-14px}
.nota.arrastra{cursor:grabbing;box-shadow:0 18px 30px -10px #0009}
.nota blockquote{margin:0 0 12px;font:400 17px/1.45 Kalam,cursive;overflow-wrap:anywhere}
.nota p{margin:0;font-size:13px;line-height:1.35}.nota p b{display:block}
.nota div{display:flex;justify-content:flex-end;gap:4px;margin-top:6px}
.nota div button{min-height:36px;border:0;background:#0000000d;border-radius:6px;padding:0 10px;color:inherit;font:inherit;font-size:13px;cursor:pointer}
#avisoc{position:fixed;left:16px;bottom:16px;z-index:5;display:flex;gap:12px;align-items:center;background:var(--bg);border:1px solid var(--rule);border-radius:10px;padding:4px 14px;min-height:52px;max-width:calc(100% - 32px)}
#ed textarea{width:100%;min-height:200px;font:400 17px/1.45 Kalam,cursive;background:var(--bg);color:var(--ink);border:1px solid var(--soft);border-radius:8px;padding:10px}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kalam:wght@400&display=swap">`);
const $=i=>document.getElementById(i),v=$('v-citas');
v.innerHTML=`<div class="barra-c"><button data-s="l" aria-pressed="true">Libros</button><button data-s="e" aria-pressed="false">Estudio</button>
<select id="libro" aria-label="Elegir libro"></select><input id="q" type="search" placeholder="Buscar en las citas" aria-label="Buscar en las citas">
<button id="papelera" hidden></button><button id="ordenar" hidden>Reordenar</button><button id="modoc" hidden></button></div>
<p id="total" role="status">Cargando las citas…</p><div id="lienzo"><div id="muro"></div></div>
<div id="avisoc" role="status" hidden><span></span><button id="deshacerc">Deshacer</button></div>`;
document.body.insertAdjacentHTML('beforeend',`<dialog id="ed" aria-label="Editar cita"><form method="dialog"><textarea id="texto" required></textarea><div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px"><button value="no" formnovalidate>Cancelar</button><button type="submit" value="si">Guardar</button></div></form></dialog>`);
const COL=['#fff3a3','#c9efc4','#ffd3de','#cfe6ff','#ffdfb3','#e6d9ff'];
const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return 'c'+(h>>>0).toString(36)};
const crear=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};

// ---- guardado: en GitHub (rama datos) o en la base del artifact ----
const GH=!!$('dlg'),API='https://api.github.com/repos/Helvetion2/mapa-lecturas',ARCH='/contents/tablero.json',KC='mapa-lecturas-clave',KP='tablero-pendiente';
let E={},pend={},clave='',db=null,timer,ocupado=false,estado='';
const leerLocal=k=>{try{return localStorage.getItem(k)}catch{return null}};
const guardarPend=()=>{try{localStorage.setItem(KP,JSON.stringify(pend))}catch{}};
if(GH){clave=leerLocal(KC)||'';if(clave)try{pend=JSON.parse(leerLocal(KP))||{}}catch{}}
const puede=()=>GH?!!clave:!!db;
const aplicar=(base,cambios)=>{for(const id in cambios)base[id]={...base[id],...cambios[id]};return base};
const pedir=(ruta,o={})=>fetch(API+ruta,{cache:'no-store',...o,headers:{Accept:'application/vnd.github+json',...(clave&&{Authorization:'Bearer '+clave})}});
const b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const de64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function leerGH(){
  const r=await pedir(ARCH+'?ref=datos');
  if(!r.ok)throw Object.assign(Error('leer'),{status:r.status});
  const j=await r.json();return {sha:j.sha,datos:JSON.parse(de64(j.content))};
}
const marca=t=>{estado=t;total()};
const programar=(ms=1500)=>{clearTimeout(timer);timer=setTimeout(guardar,ms)};
async function guardar(){
  clearTimeout(timer);
  if(ocupado||!puede()||!Object.keys(pend).length)return;
  ocupado=true;const envio={...pend};marca('Guardando…');
  try{
    if(GH)for(let i=0;;i++){
      const {sha,datos}=await leerGH();
      const r=await pedir(ARCH,{method:'PUT',body:JSON.stringify({message:'Actualiza las citas',branch:'datos',sha,content:b64(JSON.stringify(aplicar(datos,envio),null,1)+'\n')})});
      if(r.ok)break;
      if(r.status!==409||i>3)throw Object.assign(Error('guardar'),{status:r.status});
      await new Promise(f=>setTimeout(f,400*(i+1)));
    }
    else for(const id in envio)await db.doc('tablero/'+id).set(E[id]);
    for(const id in envio)if(pend[id]===envio[id])delete pend[id];
    guardarPend();ocupado=false;marca('Guardado');
    if(Object.keys(pend).length)programar();
  }catch(e){
    console.error(e);ocupado=false;
    if([401,403,404].includes(e.status))marca('Sin guardar: GitHub no aceptó la clave. Salí de edición y poné una nueva');
    else{marca('Sin guardar, reintentando…');programar(15000)}
  }
}
function cambiar(id,c){E[id]={...E[id],...c};pend[id]={...pend[id],...c};guardarPend();marca('Guardando…');programar()}
async function sincronizar(){
  if(GH){
    try{E=(await leerGH()).datos}
    catch{try{const r=await fetch('https://raw.githubusercontent.com/Helvetion2/mapa-lecturas/datos/tablero.json');if(!r.ok)throw 0;E=await r.json()}catch{}}
    aplicar(E,pend);pintar();guardar();
  }else{
    try{db=await window.claude?.use?.('db')||null}catch{db=null}
    if(!db)return;
    db.collection('tablero').onSnapshot(s=>{if(s.metadata?.fromCache&&!s.docs.length)return;E={};for(const d of s.docs)E[d.id]={...d.data()};aplicar(E,pend);if(!arrastre)pintar()},()=>marca('No se pudieron cargar tus cambios. Recargá la página'));
    pintar();guardar();
  }
}

// ---- pantalla ----
let D=[],T=[],sec='l',verBorradas=false,arrastre=null,ultimo=null,esc=1,resumen='Cargando las citas…';
const total=()=>$('total').textContent=resumen+(puede()&&estado?' · '+estado:'');
const filtrando=()=>verBorradas||$('q').value.trim()!==''||$('libro').value!=='';
function nota(c){
  const s=E[c.id]||{},a=crear('article','','nota'),p=crear('p');a.dataset.id=c.id;
  a.style.setProperty('--p',COL[c.b%COL.length]);a.style.setProperty('--r',[-1.2,.8,-.4,1.3,0][c.i%5]+'deg');
  p.append(crear('b',c.t),document.createTextNode(c.a));
  a.append(crear('span','','cinta'),crear('blockquote',s.c||c.c),p);
  if(puede()){const d=crear('div');for(const [k,t] of s.d?[['volver','Restaurar']]:[['editar','Editar'],['borrar','Borrar']]){const b=crear('button',t);b.dataset.a=k;d.append(b)}a.append(d)}
  return a;
}
function pintar(){
  if(!T.length||v.hidden)return;
  v.classList.toggle('edita',puede());
  const q=plano($('q').value.trim()),l=$('libro').value,libre=!filtrando(),muro=$('muro');
  const todas=T.filter(c=>c.s===sec);
  const r=todas.filter(c=>!!E[c.id]?.d===verBorradas&&(l===''||c.t===l)&&(!q||plano((E[c.id]?.c||c.c)+' '+c.t+' '+c.a).includes(q)));
  muro.className=libre?'libre':'lista';
  const lista=libre?todas.filter(c=>!E[c.id]?.d):r,els=lista.map(nota);muro.replaceChildren(...els);
  if(libre){
    const alto=[14,14,14,14];
    els.forEach((a,i)=>{const s=E[lista[i].id]||{},col=alto.indexOf(Math.min(...alto));
      a.style.left=(s.x??15+col*300)+'px';a.style.top=(s.y??alto[col])+'px';a.style.zIndex=s.z||0;
      alto[col]+=a.offsetHeight+24});
    medir();
  }else{muro.style.cssText='';$('lienzo').style.height='';esc=1}
  const n=new Set(r.map(c=>c.t)).size,bor=todas.filter(c=>E[c.id]?.d).length;
  resumen=r.length?`${r.length} ${r.length>1?'citas':'cita'} ${verBorradas?(r.length>1?'borradas':'borrada'):`de ${n} ${n>1?'textos':'texto'}`}`:'No hay citas para mostrar';
  total();
  $('papelera').hidden=!puede()||(!bor&&!verBorradas);$('papelera').textContent=verBorradas?'Volver al tablero':`Borradas (${bor})`;
  $('ordenar').hidden=!puede()||!libre||!todas.some(c=>E[c.id]?.x!=null);
  $('modoc').hidden=!GH;$('modoc').textContent=clave?'Salir de edición':'Editar';
}
function medir(){
  const muro=$('muro'),caja=$('lienzo');if(!muro.classList.contains('libre'))return;
  esc=Math.min(1,Math.max(.7,caja.clientWidth/1200));
  const h=Math.max(300,...[...muro.children].map(a=>a.offsetTop+a.offsetHeight))+60;
  muro.style.height=h+'px';muro.style.transform=`scale(${esc})`;muro.style.marginLeft=Math.max(0,(caja.clientWidth-1200*esc)/2)+'px';
  muro.style.marginRight=-1200*(1-esc)+'px';caja.style.height=h*esc+30+'px';
}
addEventListener('resize',medir);

// ---- arrastrar ----
$('muro').addEventListener('pointerdown',e=>{
  const a=e.target.closest('.nota');
  if(!a||!puede()||filtrando()||e.button||e.target.closest('button'))return;
  if(e.pointerType==='touch'&&!e.target.classList.contains('cinta'))return; // con el dedo se agarra de la cinta
  e.preventDefault();a.setPointerCapture(e.pointerId);
  arrastre={a,x:e.clientX,y:e.clientY,l:a.offsetLeft,t:a.offsetTop,movio:false};a.classList.add('arrastra');a.style.zIndex=2e9;
});
$('muro').addEventListener('pointermove',e=>{
  const g=arrastre;if(!g)return;const dx=(e.clientX-g.x)/esc,dy=(e.clientY-g.y)/esc;
  if(Math.abs(dx)+Math.abs(dy)>4)g.movio=true;
  if(g.movio){g.a.style.left=Math.max(0,Math.min(930,g.l+dx))+'px';g.a.style.top=Math.max(14,g.t+dy)+'px'}
});
let frente=1.9e9;
const soltar=()=>{const g=arrastre;if(!g)return;arrastre=null;g.a.classList.remove('arrastra');
  if(g.movio)cambiar(g.a.dataset.id,{x:Math.round(g.a.offsetLeft),y:Math.round(g.a.offsetTop),z:Math.floor(Date.now()/1000)-1.7e9});
  if(g.movio)pintar();else g.a.style.zIndex=++frente}; // un toque trae el post-it al frente
$('muro').addEventListener('pointerup',soltar);$('muro').addEventListener('pointercancel',soltar);

// ---- botones ----
let reloj;
function avisar(t,f){ultimo=f;const a=$('avisoc');a.firstElementChild.textContent=t;a.hidden=false;clearTimeout(reloj);reloj=setTimeout(()=>a.hidden=true,9000)}
$('deshacerc').onclick=()=>{$('avisoc').hidden=true;ultimo?.();pintar()};
v.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.a){const id=b.closest('.nota').dataset.id,c=T.find(x=>x.id===id);
    if(b.dataset.a==='borrar'){cambiar(id,{d:true});avisar('Cita borrada',()=>cambiar(id,{d:false}));pintar()}
    else if(b.dataset.a==='volver'){cambiar(id,{d:false});pintar()}
    else{$('texto').value=E[id]?.c||c.c;$('ed').returnValue='';$('ed').onclose=()=>{const t=$('texto').value.trim();if($('ed').returnValue==='si'&&t){cambiar(id,{c:t});pintar()}};$('ed').showModal()}}
  else if(b.dataset.s){sec=b.dataset.s;verBorradas=false;for(const x of v.querySelectorAll('[data-s]'))x.setAttribute('aria-pressed',x===b);libros();pintar()}
  else if(b.id==='papelera'){verBorradas=!verBorradas;pintar()}
  else if(b.id==='ordenar'){const antes=T.filter(c=>c.s===sec&&E[c.id]?.x!=null).map(c=>[c.id,{x:E[c.id].x,y:E[c.id].y}]);
    for(const [id] of antes)cambiar(id,{x:null,y:null,z:0});avisar('Post-its reordenados',()=>antes.forEach(([id,p])=>cambiar(id,p)));pintar()}
  else if(b.id==='modoc'){if(!clave)$('entrar').click();else if(Object.keys(pend).length){guardar();avisar('Esperá a que diga “Guardado” para salir',null)}else $('salir').click()}
});
$('libro').onchange=pintar;$('q').oninput=pintar;
addEventListener('modo',()=>{const c=leerLocal(KC)||'';if(c===clave)return;clave=c;if(!c){pend={};verBorradas=false}sincronizar()});
addEventListener('beforeunload',e=>{if(puede()&&Object.keys(pend).length)e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)guardar();else if(GH&&T.length&&!ocupado&&!Object.keys(pend).length)sincronizar()});
function libros(){$('libro').replaceChildren(new Option(sec==='l'?'Todos los libros':'Todos los textos',''),...D.filter(b=>b.s===sec).map(b=>new Option(b.t,b.t)).sort((a,b)=>a.text.localeCompare(b.text,'es')))}
let cargado=false;
async function cargar(){
  if(cargado){pintar();return}cargado=true;
  try{const r=await fetch('citas.json');if(!r.ok)throw 0;D=await r.json();
    T=D.flatMap((b,j)=>b.c.map((c,i)=>({c,t:b.t,a:b.a,s:b.s,b:j,i,id:hash(b.t+'|'+c)}))).sort((a,b)=>a.id.localeCompare(b.id));
    await document.fonts?.load('17px Kalam').catch(()=>{});libros();pintar();sincronizar()}
  catch(e){console.error(e);cargado=false;resumen='No se pudieron cargar las citas. Recargá la página.';total()}
}
function pestana(){
  const h=location.hash==='#citas'?'citas':location.hash==='#mapa'?'mapa':'inicio';
  $('v-home').hidden=h!=='inicio';v.hidden=h!=='citas';$('v-mapa').hidden=h!=='mapa';
  for(const a of document.querySelectorAll('nav a'))a.setAttribute('aria-current',a.hash==='#'+h?'page':'false');
  if(h==='citas')cargar();
}
addEventListener('hashchange',pestana);pestana();
}
