// Dodatek do centrum-dowodzenia.html w wersji lokalnej: zapis na dysku i dane na żywo z gry.
{
window.centrumLokal={get docs(){return docs},get live(){return off?{status:'off'}:live},get stan(){return stan},get log(){return glog},get H(){return H},api:(u,b)=>api(u,b),put:o=>batch(o),wczytaj:()=>load(),odswiez:null};
let stan=null,glog=null,docs={},rev=0,subs=[],H=null,live={status:'laczy'},off=false,auto=false,askId='';
const api=async(u,b)=>{const r=await fetch(u,b?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}:{});const j=await r.json();if(!r.ok)throw Error(j.error||'błąd');return j};
const snap=p=>({id:p.split('/')[1],exists:p in docs,data:()=>structuredClone(docs[p]),metadata:{fromCache:false}});
const col=c=>({docs:Object.keys(docs).filter(k=>k.startsWith(c+'/')).map(snap),metadata:{fromCache:false}});
const fire=()=>subs.forEach(f=>f());
const load=async()=>{const j=await api('/api/db');docs=j.docs;rev=j.rev;for(const k in docs)if(k.startsWith('routes/')&&H)H.R[docs[k].id]=docs[k];fire()};
let first=null;
const sub=f=>{subs.push(f);(first??=load()).then(f)};
const batch=async ops=>{
  try{const j=await api('/api/db',{ops,rev});for(const [p,d] of ops)d===null?delete docs[p]:docs[p]=structuredClone(d);rev=j.rev;setTimeout(fire)}
  catch(e){await load().catch(()=>{});e.pokaz=e.message;throw e}
};
const wr=(p,d)=>batch([[p,d]]);
const db={batch,doc:p=>({set:d=>wr(p,d),delete:()=>wr(p,null),onSnapshot:(f,e)=>{sub(()=>f(snap(p)));first.catch(e)}}),
 collection:c=>({onSnapshot:(f,e)=>{sub(()=>f(col(c)));first.catch(e)}})};
window.claude={use:async n=>n==='db'?db:null};

const css=`#lg{container:gra/inline-size;margin-top:18px}#lg:empty{display:none}.gk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.gk>div,.gd>div{border:1px solid var(--line);border-radius:12px;background:linear-gradient(180deg,#18244acc,#0c1430cc);padding:16px 18px}
.gn{display:flex;gap:9px;align-items:center;font-size:15px;color:var(--dim);margin-bottom:6px}.gn svg{width:20px;height:20px;flex:none;fill:none;stroke:var(--cyan);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.gk h3{margin:0;font-size:24px;line-height:1.15;overflow-wrap:anywhere}.gk p,.gd p{font-size:15px;line-height:1.4;color:var(--dim);margin-top:4px}.gz{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.gs{border-top:1px solid var(--line);margin-top:14px;padding-top:12px}.gs b{display:flex;justify-content:space-between;gap:12px;font-size:17px;line-height:1.3}.gs b span+span{color:var(--coral);font-size:20px;font-variant-numeric:tabular-nums;white-space:nowrap}
.gm{display:grid;grid-template-columns:auto auto;justify-content:space-between;gap:5px 12px;margin-top:12px;font-size:15px;color:var(--dim)}.gm b{color:var(--ink);font-size:17px;font-variant-numeric:tabular-nums}.gm i{grid-column:1/-1;height:10px;background:linear-gradient(90deg,var(--k,var(--cyan)) var(--q),#33446f var(--q));-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(10% - 3px),#0000 0 10%);mask:repeating-linear-gradient(90deg,#000 0 calc(10% - 3px),#0000 0 10%)}.gm.malo{--k:#ffb52e}.gm.malo b{color:#ffb52e}.gm.zero{--k:#ff6b6b}.gm.zero b{color:#ff9d9d}
.gd{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:14px;margin-top:14px}.gd>div{padding:12px 18px}.gd b{font-size:17px;line-height:1.3;overflow-wrap:anywhere}.gd .prz{border-color:#ffb52e;background:#3a2a12e0}.gd .prz .gn svg{stroke:#ffb52e}
@container gra (max-width:760px){.gk{grid-template-columns:repeat(2,minmax(0,1fr))}.gk>div:first-child{grid-column:1/-1}}@container gra (max-width:480px){.gk{grid-template-columns:minmax(0,1fr)}}
#ls{display:flex;align-items:center;gap:12px}#ls::before{content:'';width:12px;height:12px;border-radius:50%;flex:none;background:#8895b8}#live.gra #ls::before{background:#5fe3a1;box-shadow:0 0 0 5px #5fe3a130,0 0 14px #5fe3a1}#live.brak #ls::before{background:#ffb52e}
#lh button{font-size:15px;padding:4px 12px;border-width:1px}
#live.alarm>div{background:#5e0f1ef5;border-color:#ff8080;--dim:#f6cdd2;--line:#b5505d}#live.styk>div{border-color:var(--sand)}#lal{margin:12px 0 0;font-size:20px;font-weight:700;line-height:1.35}#lal:empty{display:none}#lsv{margin:12px 0 0;padding:12px 16px;border-radius:4px;background:var(--sand);color:var(--dark);font-weight:600}#live.styk #lal{color:var(--sand)}
#lh{display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:space-between}#lh h2{margin:0}
#ld{margin-top:16px;padding:14px 16px;background:var(--sand);color:var(--dark);border-radius:4px}#ld button{color:var(--dark);border-color:#8d6a45}#ld button:hover{background:#ffe5c2}#ld .flex{margin-top:10px}
#ld input{background:#fff;color:var(--dark);border-color:#8d6a45}#ld label{color:var(--dark);flex:0 1 170px}
.na-zywo #balb,.na-zywo #addl{display:none}
#lp{margin-top:14px}#lp ol{margin:0 0 12px;padding-left:22px}`;
const html=`<div><div id="lh"><h2 id="ls">Łączę z grą…</h2><div class="flex"><button id="lsy">Synchronizuj transakcje</button><button id="lu">Odśwież ceny z UEX</button><button id="lsctt">Odśwież z SC Trade Tools</button><button id="lc" hidden>Zmień hasło</button></div></div><p id="lsv" role="alert" hidden>Działa stara wersja panelu, więc nowe opcje i filtry nie są uwzględniane. Kliknij jeszcze raz „Uruchom centrum.cmd”, żeby uruchomić nową. Dane zostaną.</p><p id="lal" role="alert"></p><p id="lm" class="dim" role="status"></p>
<div id="lp" hidden><ol><li>W grze otwórz Options, Comms, FOIP, VR &amp; Head Tracking i przewiń na koniec.</li><li>Ustaw Game Telemetry na Yes. Local Services Access zostaw na Local Only.</li><li>Kliknij Game Telemetry Passphrase, żeby skopiować hasło, i wklej je tutaj.</li></ol>
<form id="lf" class="flex" style="max-width:560px"><label for="lpw">Hasło telemetrii z gry<input id="lpw" type="password" autocomplete="off" maxlength="128"></label><button class="main">Połącz</button></form></div>
<div id="lg"></div><form id="ld" hidden><b id="lt"></b><div class="flex"><label for="lq">Liczba SCU<input id="lq" inputmode="numeric" autocomplete="off"></label><button class="main">Zapisz</button><button type="button" id="ln0">To nie był handel</button></div></form></div>`;
const $=i=>document.getElementById(i);
const pct=x=>x==null?'brak danych':Math.round(x*100)+'%';
const QS={3:'Celowanie',4:'W skoku',5:'Studzenie napędu'};
const ST={laczy:'Łączę z grą…',czeka:'Łączę z grą…',haslo:'Połącz panel z grą','zle-haslo':'Hasło nie pasuje','brak-gry':'Czekam na grę',cisza:'Gra nie wysyła danych','blad-danych':'Nieznany format danych'};
const HINT={'zle-haslo':'Skopiuj hasło z gry jeszcze raz.','brak-gry':'Uruchom grę i sprawdź, czy opcja Game Telemetry jest ustawiona na Yes. Panel połączy się sam.',cisza:'To normalne podczas ładowania. Panel czeka na kolejne dane.','blad-danych':'Gra mogła zmienić telemetrię w nowym patchu. Panel działa dalej bez danych na żywo.'};
let edit=false,lgH='';
const ig=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,IG={miejsce:ig('M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12ZM12 11.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z'),skok:ig('M4 6l6 6-6 6M12 6l6 6-6 6'),statek:ig('M12 3l4 8 5 5v3l-6-2h-6l-6 2v-3l5-5ZM12 8v4'),paliwo:ig('M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M8 7h4M15 11h2a2 2 0 0 1 2 2v3a1.500 1.500 0 0 0 3 0V9l-3-3'),zlec:ig('M8 4h8v3H8ZM8 5H5v16h14V5h-3M9 12h6M9 16h4'),uwaga:ig('M12 3 22 20H2ZM12 10v4M12 17v.1')};
function draw(){
  if(!H)return;const {E,F,R}=H,l=live,ok=l.status==='ok';
  $('ls').textContent=off?'Serwer panelu nie działa':ok?(l.gra===3?'Połączono z grą':'Połączono, gra jest w menu lub się ładuje'):ST[l.status]||'Brak połączenia';
  const need=l.status==='haslo'||l.status==='zle-haslo'||edit;
  $('lp').hidden=off||!need;$('lc').hidden=off||need;
  if(off)$('lm').textContent='Uruchom ponownie plik „Uruchom centrum.cmd”. Nie wpisuj teraz zmian.';
  else if(!$('lm').dataset.k)$('lm').textContent=HINT[l.status]||'';
  const c=[],d=[],pal=ok&&!off&&l.gra===3?window.centrumLokal.paliwo?.():null;
  $('live').classList.toggle('alarm',pal?.k==='zle');$('live').classList.toggle('styk',pal?.k==='styk');if($('lal').textContent!==(pal?.a||''))$('lal').textContent=pal?.a||'';
  $('live').classList.toggle('gra',ok&&!off&&l.gra===3);$('live').classList.toggle('brak',off||!ok);
  if(ok&&!off){
    const kaf=(ik,n,h)=>c.push(`<div><div class="gn">${IG[ik]}${n}</div>${h}</div>`),z=(k,t)=>`<span class="plk ${k}">${E(t)}</span>`;
    const pas=(n,x)=>x==null?'':`<div class="gm${x<.1?' zero':x<.3?' malo':''}"><span>${n}</span><b>${pct(x)}</b><i style="--q:${Math.max(0,Math.min(100,x*100))}%"></i></div>`;
    const czas=t=>t<60?Math.round(t)+' s':Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
    let sk='';if(l.qt&&(QS[l.qt.state]||l.qt.dest)){const o=[l.qt.dest?QS[l.qt.state]:'',l.qt.dist>0?(l.qt.dist/1e9).toLocaleString('pl-PL',{maximumFractionDigits:1})+' Gm':''].filter(Boolean).join(' · ');
      sk=`<div class="gs"><div class="gn">${IG.skok}Skok kwantowy</div><b><span>${E(l.qt.dest||QS[l.qt.state])}</span>${l.qt.eta>0?`<span>${czas(l.qt.eta)}</span>`:''}</b>${o?`<p>${E(o)}</p>`:''}</div>`}
    const h=l.loc?.h||[],tu=h.length&&h.join(' ').toLowerCase().includes(H.info().pl[0].toLowerCase()),gdz=h.slice(0,-1).filter((n,i)=>n!==h[i+1]+' System').join(', ');
    if(l.loc||sk)kaf('miejsce','Gdzie jesteś',`<h3>${E(h.at(-1)||'Nieznane miejsce')}</h3><div class="gz">${tu?z('tu','Miejsce następnego kroku'):''}${gdz?z('',gdz):''}${l.loc?.arm?z('','Strefa bez broni'):''}</div>${sk}`);
    if(l.veh)kaf('statek','Statek',`<h3>${E(l.veh.name||'Nieznany')}</h3><p>${l.veh.landed?'Wylądował':'Prędkość '+Math.round(l.veh.speed)+' m/s'}</p>${pas('Kadłub',l.veh.health)}${pas('Osłony',l.veh.sh)}`);
    if(l.veh||pal)kaf('paliwo','Paliwo',`${l.veh?pas('Kwantowe',l.veh.qf)+pas('Wodór',l.veh.h2):''}${pal?`<div class="${l.veh?'gs':''}"><b><span>Następny skok</span></b><div class="gz">${z({ok:'ok',styk:'zle',zle:'zle'}[pal.k]||'',pal.t)}</div><p>${E(pal.o+(l.veh?.qf!=null?'':' Według ostatniego odczytu paliwa ze statku.'))}</p></div>`:''}`);
    if(l.con)d.push(`<div><div class="gn">${IG.zlec}Śledzony kontrakt</div><b>${E(l.con.title)}</b>${l.con.obj||l.con.total?`<p>${E([l.con.obj,l.con.total?`${l.con.done} z ${l.con.total} celów`:''].filter(Boolean).join(' · '))}</p>`:''}</div>`);
    if(l.crime)d.push(`<div class="prz"><div class="gn">${IG.uwaga}Poziom przestępstw</div><b>${E(l.crime)}</b><p>Uważaj na strażników</p></div>`);
  }
  const lg=(c.length?`<div class="gk">${c.join('')}</div>`:'')+(d.length?`<div class="gd">${d.join('')}</div>`:'');if(lgH!==lg){lgH=lg;$('lg').innerHTML=lg}
  document.body.classList.toggle('na-zywo',ok&&!off&&auto);
  const a=docs['state/ask'];
  $('ld').hidden=!a||off;
  if(a&&askId!==a.id+a.d){askId=a.id+a.d;$('lq').value=a.q;
    $('lt').textContent=`Saldo ${a.d<0?'spadło':'wzrosło'} o ${F(Math.abs(a.d))} aUEC na ${a.miejsce}. Ile SCU ${a.c} ${a.buy?'kupiłeś':'sprzedałeś'}?`}
  if(H.live!==(ok&&!off&&auto)){H.live=ok&&!off&&auto;H.draw()}
}
// odmierzanie w osobnym wątku: w karcie zasłoniętej przez grę przeglądarka spowalnia zwykłe liczniki nawet do minuty
const zegar=new Worker('/zegar.js');zegar.onmessage=()=>{czeka=false;poll()};
let bezZegara=false,czeka=false;zegar.onerror=()=>{bezZegara=true;if(czeka){czeka=false;setTimeout(poll,1000)}}; // starszy serwer nie zna zegar.js
async function poll(){
  try{
    const j=await api('/api/live');off=false;live=j.live;$('lsv').hidden=j.stara===false;auto=!!j.auto;stan=j.stan||null;glog=j.log||null;
    if(!auto)note('Zamknij czarne okno i uruchom „Uruchom centrum.cmd” jeszcze raz, żeby włączyć nową wersję.');
    if(first&&rev&&j.rev!==rev&&!H?.busy)await load();
  }catch(e){off=true}
  draw();window.centrumLokal.odswiez?.();window.centrumLokal.tyk?.();if(bezZegara)setTimeout(poll,1000);else{czeka=true;zegar.postMessage(0)}
}
window.centrumHook=h=>{
  H=h;
  const st=document.createElement('style');st.textContent=css;document.head.append(st);
  const s=document.createElement('section');s.className='band';s.id='live';s.innerHTML=html;$('top').after(s);
  $('lf').addEventListener('submit',async e=>{e.preventDefault();const v=$('lpw').value.trim();if(!v)return;try{await api('/api/haslo',{haslo:v});$('lpw').value='';edit=false;live={status:'czeka'};draw()}catch(x){note(x.message)}});
  $('lc').addEventListener('click',()=>{edit=true;draw();$('lpw').focus()});
  $('lu').addEventListener('click',async()=>{$('lu').disabled=true;note('Pobieram ceny…');try{const j=await api('/api/ceny',{});if(!j.error){await load();window.centrumLokal.poCenach?.()}note(j.error||(j.nowe?`Zaktualizowane ceny: ${j.nowe}.`:'UEX nie ma nowszych cen niż zapisane.'))}catch(x){note('Nie udało się pobrać cen.')}$('lu').disabled=false});
  $('lsctt').addEventListener('click',async()=>{$('lsctt').disabled=true;note('Pobieram zgłoszenia z SC Trade Tools…',3e4);
    try{const j=await api('/api/sctt',{});if(!j.error){await load();window.centrumLokal.poCenach?.()}
      const o=j.ost?` Ostatnie zgłoszenie graczy: ${new Date(j.ost).toLocaleString('pl-PL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}.`:'';
      note(j.error||(j.nowe?`SC Trade Tools: nowsze dane dla ${j.nowe} ofert.`:'SC Trade Tools nie ma nowszych danych niż zapisane.')+o,12e3)}
    catch(x){note(x.message==='brak'?'Uruchom ponownie „Uruchom centrum.cmd”.':x.message)}$('lsctt').disabled=false});
  $('lsy').addEventListener('click',async()=>{$('lsy').disabled=true;note('Porównuję dziennik z logiem gry…');
    try{const w=await api('/api/synchro',{});await load();
      note((w.dopisane||w.poprawione?`Z logu gry: dopisane transakcje ${w.dopisane}, poprawione ${w.poprawione}.`:w.ladunek?'Przeniosłem na pokład towar kupiony poza trasą.':'Dziennik zgadza się z logiem gry. Transakcje z ostatniej minuty panel dopisuje sam.')+` Na pokładzie: ${w.hold} SCU${w.c?' '+w.c:''}.`+(w.nieznane?` Bez nazwy towaru zostało: ${w.nieznane}. Spróbuj za minutę.`:''),2e4)}
    catch(x){note(x.message==='brak'?'Uruchom ponownie „Uruchom centrum.cmd”.':x.message)}$('lsy').disabled=false});
  const odp=async q=>{try{await api('/api/odp',{q});await load();draw()}catch(x){note(x.message)}};
  $('ld').addEventListener('submit',e=>{e.preventDefault();const q=parseInt($('lq').value,10);if(q>0)odp(q)});
  $('ln0').addEventListener('click',()=>odp(null));
  poll();
};
let nt;const note=(t,ms=8000)=>{const m=$('lm');m.textContent=t;m.dataset.k=1;clearTimeout(nt);nt=setTimeout(()=>{delete m.dataset.k;m.textContent='';draw()},ms)};
}
