{
const css=`
#v-citas{overflow-y:auto;background:light-dark(#eef6f8,#0b1d25);padding:20px max(16px,3vw) 40px}
#v-citas .barra-c{display:flex;flex-wrap:wrap;gap:10px;align-items:center;max-width:1240px;margin:0 auto 6px}
#v-citas input,#v-citas select{height:44px;border:1px solid var(--soft);border-radius:8px;background:var(--bg);color:var(--ink);padding:0 12px;font:inherit;font-size:16px;max-width:100%}
#v-citas input{flex:1 1 200px}#v-citas select{flex:0 1 300px}
#v-citas button{min-height:44px;border:1px solid var(--soft);border-radius:8px;background:none;padding:0 14px;font-weight:600}
#v-citas button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
#total{max-width:1240px;margin:0 auto 16px;color:var(--soft);font-size:14px}
#muro{columns:260px;column-gap:22px;max-width:1240px;margin:0 auto}
.nota{break-inside:avoid;margin:0 0 22px;padding:20px 18px 14px;color:#1d2226;background:var(--p);box-shadow:0 1px 1px #0002,0 8px 16px -8px #0007;transform:rotate(var(--r));position:relative}
.nota::before{content:"";position:absolute;top:-8px;left:calc(50% - 34px);width:68px;height:18px;background:#ffffff80;box-shadow:0 1px 2px #0001}
.nota blockquote{margin:0 0 12px;font:500 17px/1.45 Kalam,cursive;overflow-wrap:anywhere}
.nota p{margin:0;font-size:13px;line-height:1.35}.nota p b{display:block}
#v-citas #vermas{display:block;margin:8px auto 0;background:var(--bg)}
@media(max-width:600px){.nota{transform:none}}`;
document.head.insertAdjacentHTML('beforeend',`<style>${css}</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kalam:wght@400&display=swap">`);
const $=i=>document.getElementById(i),v=$('v-citas');
v.innerHTML=`<div class="barra-c"><button data-s="l" aria-pressed="true">Libros</button><button data-s="e" aria-pressed="false">Estudio</button>
<select id="libro" aria-label="Elegir libro"></select><input id="q" type="search" placeholder="Buscar en las citas" aria-label="Buscar en las citas"><button id="mezclar">Mezclar</button></div>
<p id="total" role="status">Cargando las citas…</p><div id="muro"></div><button id="vermas" hidden>Ver más</button>`;
const COL=['#fff3a3','#c9efc4','#ffd3de','#cfe6ff','#ffdfb3','#e6d9ff'];
const plano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let D=[],T=[],sec='l',n=48;
const crear=(t,x)=>{const e=document.createElement(t);if(x)e.textContent=x;return e};
function ver(){
  const q=plano($('q').value.trim()),l=$('libro').value;
  const r=T.filter(c=>c.s===sec&&(l===''||c.t===l)&&(!q||c.k.includes(q)));
  $('muro').replaceChildren(...r.slice(0,n).map(c=>{
    const a=crear('article');a.className='nota';a.style.setProperty('--p',COL[c.b%COL.length]);a.style.setProperty('--r',[-1.2,.8,-.4,1.3,0][c.i%5]+'deg');
    const p=crear('p');p.append(crear('b',c.t),document.createTextNode(c.a));a.append(crear('blockquote',c.c),p);return a}));
  $('total').textContent=r.length?`${r.length} ${r.length>1?'citas':'cita'} de ${new Set(r.map(c=>c.t)).size} ${new Set(r.map(c=>c.t)).size>1?'textos':'texto'}`:'No hay citas con esa búsqueda.';
  $('vermas').hidden=r.length<=n;
}
function libros(){
  $('libro').replaceChildren(new Option(sec==='l'?'Todos los libros':'Todos los textos',''),...D.filter(b=>b.s===sec).map(b=>new Option(`${b.t} (${b.c.length})`,b.t)).sort((a,b)=>a.text.localeCompare(b.text,'es')));
}
function mezclar(){for(let i=T.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[T[i],T[j]]=[T[j],T[i]]}}
const cambia=()=>{n=48;ver();v.scrollTop=0};
v.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.s){sec=b.dataset.s;for(const x of v.querySelectorAll('[data-s]'))x.setAttribute('aria-pressed',x===b);libros();cambia()}
  else if(b.id==='mezclar'){mezclar();cambia()}
  else if(b.id==='vermas'){n+=48;ver()}});
$('libro').onchange=cambia;$('q').oninput=cambia;
let cargado=false;
async function cargar(){
  if(cargado)return;cargado=true;
  try{const r=await fetch('citas.json');if(!r.ok)throw 0;D=await r.json();
    T=D.flatMap((b,j)=>b.c.map((c,i)=>({c,t:b.t,a:b.a,s:b.s,b:j,i,k:plano(c+' '+b.t+' '+b.a)})));mezclar();libros();ver()}
  catch(e){console.error(e);cargado=false;$('total').textContent='No se pudieron cargar las citas. Recargá la página.'}
}
function pestana(){
  const c=location.hash==='#citas';
  $('v-mapa').hidden=c;v.hidden=!c;
  for(const a of document.querySelectorAll('nav a'))a.setAttribute('aria-current',(a.hash==='#citas')===c?'page':'false');
  if(c)cargar();
}
addEventListener('hashchange',pestana);pestana();
}
