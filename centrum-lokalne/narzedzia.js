// Zakładka „Narzędzia”: katalog narzędzi społeczności. Listę (C, T, BAD) serwer wstawia z panel-narzedzi.html, żeby była w jednym miejscu.
addEventListener('DOMContentLoaded',()=>{
/*DANE*/
const $=i=>document.getElementById(i),E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const V={ok:'Dane 5.0',nv:'Wersja niepodana',old:'Dane starsze niż 5.0',of:'Oficjalne',na:'Nie zależy od patcha'};
const st=document.createElement('style');st.textContent=`
body:not([data-tab=narzedzia])>.p3{display:none}
#nzr{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-top:20px}
#nzr a{display:flex;flex-direction:column;justify-content:space-between;gap:14px;min-height:116px;padding:15px 17px;color:var(--dark);text-decoration:none;border-radius:6px;border:3px solid #0004;background:repeating-linear-gradient(90deg,#0000 0 14px,#0000001c 14px 18px,#ffffff1f 18px 20px),var(--c);transition:transform .15s}
#nzr a:hover{transform:translateY(-4px)}#nzr b{font-size:21px;line-height:1.1}#nzr span{font-size:15px;line-height:1.3;font-weight:500}
#nzr p{grid-column:1/-1;border:2px dashed var(--line);border-radius:6px;padding:24px 18px;max-width:none}
#nzf{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;margin-top:18px}#nzf>input{flex:1 1 260px;width:auto}#nzf label{display:flex;align-items:center;gap:8px;min-height:44px;font-size:16px;color:var(--ink);cursor:pointer}#nzf label input{width:20px;height:20px;margin:0;accent-color:var(--coral)}
#nzc{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 16px}#nzc button[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--dark);font-weight:600}
.nzg{margin-top:28px}.nzg h2{padding-bottom:10px;border-bottom:3px solid var(--c)}
.nzw{display:grid;grid-template-columns:minmax(0,1fr) 180px 190px;gap:8px 24px;align-items:center;padding:16px 0;border-bottom:1px solid var(--line)}.nzw h3{margin:0;font-size:19px;line-height:1.2}.nzw p{margin-top:4px}.nzw .warn{font-size:15px}
.nzv{font-size:15px;line-height:1.35;color:var(--dim)}.nzv b{display:block;font-weight:600;color:var(--ink)}.nzv.ok b{color:var(--cyan)}.nzv.old b{color:var(--sand)}
.nza{display:flex;gap:8px}.nza a{flex:1;text-align:center}.nza button{width:46px;padding:0;flex:none}.nza svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2}.nza button[aria-pressed=true]{background:var(--cyan);border-color:var(--cyan);color:var(--dark)}.nza button[aria-pressed=true] svg{fill:currentColor}
#nzb{list-style:none;padding:0;margin:16px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:0 32px}#nzb li{padding:14px 0;border-top:1px solid var(--line)}#nzb b{display:block}
@media(max-width:760px){.nzw{grid-template-columns:minmax(0,1fr) 190px}.nzw>div:first-child{grid-column:1/-1}}
@media(max-width:480px){#nzr{grid-template-columns:repeat(2,minmax(0,1fr))}#nzr a{padding:12px}#nzr b{font-size:18px}.nzw{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){#nzr a{transition:none}}`;
document.head.append(st);
const mk=h=>{const s=document.createElement('section');s.className='band zk p3';s.innerHTML='<div>'+h+'</div>';document.querySelector('body>script:last-of-type').before(s)};
mk('<h1>Narzędzia</h1><p class="dim" style="margin-top:10px">Kliknij kontener, a narzędzie otworzy się w nowej karcie. Znacznikiem na liście poniżej dodasz je tutaj lub zdejmiesz.</p><div id="nzr"></div>');
mk('<h2>Wszystkie narzędzia</h2><p class="dim">Adresy i wersje danych sprawdzono 23 grudnia 2026, przy Alpha 5.0.0. Strony społeczności są nieoficjalne.</p><div id="nzf"><input type="search" id="nzq" placeholder="Szukaj, np. ładownia, ceny, joystick" aria-label="Szukaj narzędzia"><label><input type="checkbox" id="nz5"> Tylko z danymi 5.0</label><label><input type="checkbox" id="nzi"> Bez instalacji</label></div><div id="nzc" role="group" aria-label="Kategorie"></div><p id="nzn" class="dim" aria-live="polite"></p><div id="nzl"></div>');
mk('<h2>Tych nie używaj</h2><p class="dim">Wciąż pojawiają się na listach poleceń, ale nie działają, są przestarzałe, prowadzą gdzie indziej albo nie dało się ich sprawdzić. Celowo nie mają linków.</p><ul id="nzb"></ul>');

const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
const KEY='sc-panel-v1';let s={pins:['scmdb','cargodeck','uex','carborn','erkul','status'],cat:'all',f5:false,fw:false};
try{const o=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(o?.pins))s={...s,...o}}catch{}
if(!C[s.cat])s.cat='all';
const zapisz=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}},link='target="_blank" rel="noopener noreferrer"';
function rampa(){
  const p=s.pins.map(i=>T.find(t=>t.id===i)).filter(Boolean);
  $('nzr').innerHTML=p.map(t=>`<a style="--c:${C[t.c][1]}" href="${E(t.u)}" ${link}><b>${E(t.n)}</b><span>${E(C[t.c][0])}</span></a>`).join('')||'<p>Nie masz przypiętych narzędzi. Kliknij znacznik przy dowolnym narzędziu na liście.</p>';
}
function lista(){
  // ucięta końcówka słowa obsługuje polską odmianę
  const q=norm($('nzq').value.trim()).split(/\s+/).filter(Boolean).map(w=>w.length>5?w.slice(0,-2):w.length>3?w.slice(0,-1):w);
  const hit=T.filter(t=>(s.cat==='all'||t.c===s.cat)&&(!s.f5||t.s==='ok')&&(!s.fw||t.k==='w')&&q.every(w=>norm([t.n,t.d,t.w,C[t.c][0]].join(' ')).includes(w)));
  $('nzn').textContent=`Pokazano ${hit.length} z ${T.length}`;
  $('nzl').innerHTML=Object.keys(C).map(c=>{const g=hit.filter(t=>t.c===c);return g.length?`<div class="nzg" style="--c:${C[c][1]}"><h2>${E(C[c][0])}</h2>${g.map(t=>{const on=s.pins.includes(t.id),a=t.k==='w'?'Uruchom':'Strona pobierania',p=on?'Odepnij':'Przypnij';
    return `<div class="nzw"><div><h3>${E(t.n)}</h3><p>${E(t.d)}</p>${t.w?`<p class="warn">${E(t.w)}</p>`:''}</div><div class="nzv ${t.s}"><b>${V[t.s]}</b>${E(t.v)}</div><div class="nza"><a class="btn main" href="${E(t.u)}" ${link} aria-label="${a}: ${E(t.n)}">${a}</a><button type="button" data-p="${t.id}" aria-pressed="${on}" aria-label="${p}: ${E(t.n)}" title="${p}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg></button></div></div>`}).join('')}</div>`:''}).join('')||'<p style="margin-top:20px">Nic nie pasuje. Zmień szukane słowo albo wyłącz filtry.</p>';
}
const kat=()=>{$('nzc').innerHTML=[['all','Wszystkie'],...Object.entries(C).map(([k,v])=>[k,v[0]])].map(([k,n])=>`<button type="button" data-c="${k}" aria-pressed="${s.cat===k}">${E(n)}</button>`).join('')};
$('nz5').checked=s.f5;$('nzi').checked=s.fw;
$('nzb').innerHTML=BAD.map(b=>`<li><b>${E(b[0])}</b><span class="dim">${E(b[1])}</span></li>`).join('');
$('nzq').addEventListener('input',lista);
[['nz5','f5'],['nzi','fw']].forEach(([i,k])=>$(i).addEventListener('change',e=>{s[k]=e.target.checked;zapisz();lista()}));
$('nzc').addEventListener('click',e=>{const c=e.target.dataset.c;if(!c)return;s.cat=c;zapisz();kat();lista();$('nzc').querySelector(`[data-c="${c}"]`).focus()});
$('nzl').addEventListener('click',e=>{const i=e.target.closest('[data-p]')?.dataset.p;if(!i)return;s.pins=s.pins.includes(i)?s.pins.filter(x=>x!==i):[...s.pins,i];zapisz();rampa();lista();$('nzl').querySelector(`[data-p="${i}"]`)?.focus({preventScroll:true})});
rampa();kat();lista();
});
