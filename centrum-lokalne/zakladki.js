// Zakładki „Postać” i „Hangar” w wersji lokalnej.
addEventListener('DOMContentLoaded',()=>{
const C=window.centrumLokal,$=i=>document.getElementById(i);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const N=(x,d=0)=>x==null?'–':Number(x).toLocaleString('pl-PL',{maximumFractionDigits:d,useGrouping:'always'});
const pc=x=>x==null?'–':Math.round(x*100)+'%',cl=x=>Math.max(0,Math.min(100,x));
const kiedy=t=>new Date(t).toLocaleString('pl-PL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'});
const last={};const set=(id,h)=>{if(last[id]!==h){last[id]=h;$(id).innerHTML=h}};

const st=document.createElement('style');st.textContent=`
#zk{padding-block:12px 0}#zk div{display:flex;flex-wrap:wrap;gap:6px;border-bottom:2px solid var(--line)}
#zk a{padding:10px 18px;min-height:46px;color:var(--dim);text-decoration:none;font-weight:600;border-radius:4px 4px 0 0}
#zk a[aria-current]{background:var(--ink);color:var(--dark)}#zk i{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--coral);margin-left:8px}
body:not([data-tab=handel])>.band:not(.zk){display:none}
body:not([data-tab=postac])>.p1,body:not([data-tab=hangar])>.p2{display:none}
.p1 .two{align-items:start}.p1 h1,.p2 h1{overflow-wrap:anywhere}
.pasek{display:grid;grid-template-columns:120px minmax(0,1fr) 92px;gap:12px;align-items:center;padding:7px 0}
.pasek span+span{height:18px;background:var(--up);border-radius:2px;overflow:hidden}.pasek i{display:block;height:100%;background:var(--cyan);transition:width .5s}
.pasek.zle i{background:var(--coral)}.pasek b{text-align:right;white-space:nowrap}
.dane{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px 28px;margin:14px 0 0}.dane div{border-top:2px solid var(--line);padding-top:8px}
.dane dt{color:var(--dim);font-size:15px}.dane dd{margin:0;font-size:19px;font-weight:600;line-height:1.25;overflow-wrap:anywhere}
.jasna .dim,.jasna .dane dt{color:var(--dim)}.jasna .dane div{border-color:var(--line)}.jasna a{color:var(--cyan)}
.hero{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:32px;align-items:end}.hero svg{display:block;width:100%;height:auto}
#flota{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px;margin-top:18px}
#flota button{display:block;padding:0;text-align:left;background:var(--up);overflow:hidden;border:3px solid transparent}
#flota button[aria-pressed=true]{border-color:var(--coral)}#flota .f{display:block;height:130px;background:#16213f center/cover}
#flota .o{display:block;padding:12px 14px}#flota b{display:block;font-size:19px;line-height:1.2}#flota small{display:block;font-size:15px;color:var(--dim);margin-top:4px}
#zlogu{background:var(--sand);color:var(--dark);border-radius:4px;padding:14px 16px;margin-top:18px}#zlogu .w{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;border-top:2px solid #cfae88;padding:10px 0;margin-top:10px}#zlogu .w>div:first-child{flex:1 1 220px}#zlogu small{display:block;font-size:15px}#zlogu button{color:var(--dark);border-color:#8d6a45}
#nowy{background:var(--sand);color:var(--dark);border-radius:4px;padding:14px 16px;margin-top:18px}#nowy button{color:var(--dark);border-color:#8d6a45}#nowy .flex{margin-top:10px}
.jasna button{border-color:#6177ab}.jasna button:hover{background:var(--up)}.jasna td,.jasna th{border-color:var(--line)}.jasna th{color:var(--dim)}
.foto{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:32px;align-items:start}.foto img{display:block;width:100%;border-radius:4px}
@media(max-width:760px){.foto{grid-template-columns:minmax(0,1fr)}.hero{grid-template-columns:minmax(0,1fr) 110px;gap:16px}}
@media(max-width:480px){#zk div{gap:2px}#zk a{padding:10px 9px}}@media(max-width:420px){.pasek{grid-template-columns:92px minmax(0,1fr) 76px}}
@media(prefers-reduced-motion:reduce){.pasek i{transition:none}}`;
document.head.append(st);

const mk=(cls,html,id)=>{const s=document.createElement('section');s.className='band zk '+cls;if(id)s.id=id;s.innerHTML='<div>'+html+'</div>';return s};
const nav=document.createElement('nav');nav.className='band zk';nav.id='zk';nav.setAttribute('aria-label','Zakładki');
nav.innerHTML='<div><a href="#handel">Handel</a><a href="#postac">Postać</a><a href="#hangar">Hangar<span id="zn"></span></a><a href="#narzedzia">Narzędzia</a></div>';
$('msg').after(nav);
const skaf='<svg viewBox="0 0 220 210" aria-hidden="true"><path d="M20 210q0-62 58-72h64q58 10 58 72Z" fill="#e9d5cf"/><path d="M142 138q58 10 58 72h-62q18-36 4-72Z" fill="#a98792"/><path d="M74 210v-34h72v34Z" fill="#ff7a59"/><path d="M86 188h48v8H86Z" fill="#0a0f1f"/><rect x="72" y="122" width="76" height="24" rx="10" fill="#34456f"/><path d="M50 76q0-62 60-62t60 62q0 54-60 54T50 76Z" fill="#fff4ef"/><path d="M134 18q36 14 36 58 0 40-34 50 18-52-2-108Z" fill="#8fa0c8"/><path d="M66 74q0-32 44-32t44 32q0 34-44 34T66 74Z" fill="#1d0712"/><path d="M74 72q0-22 32-24-18 14-16 48-16-6-16-24Z" fill="#9be7ee"/></svg>';
const wst=[
 mk('p1',`<div class="hero"><div><h1 id="pn">Postać</h1><p id="pp" class="dim" style="margin-top:10px;font-size:18px"></p><dl class="dane" id="pf"></dl></div>${skaf}</div>`),
 mk('p1 jasna','<h2>Otoczenie</h2><dl class="dane" id="po"></dl>'),
 mk('p1','<div class="two"><section><h2>Stan zdrowia</h2><div id="pz" style="margin-top:12px"></div></section><section><h2>Śledzony kontrakt</h2><div id="pk"></div><h2 style="margin-top:32px">Śmierci i odrodzenia</h2><div id="ph"></div></section></div>'),
 mk('p1 jasna','<div class="two"><section><h2>Wyposażenie</h2><div id="lw"></div></section><section><h2>Dziennik zdarzeń</h2><div id="lz"></div></section></div><h2 id="lsh" style="margin-top:32px">Twoja gra</h2><dl class="dane" id="lst"></dl><p class="dim" style="margin-top:20px">Te dane pochodzą z logu gry. Reputacji gra nie zapisuje.</p>'),
 mk('p2',`<h1>Hangar</h1><p class="dim" style="margin-top:10px">Lista statków wskazanych przez Ciebie. Gra podaje dane tylko tego, którym właśnie sterujesz.</p>
  <div id="nowy" hidden><b id="nt"></b><div class="flex"><button data-n="own">Mój statek</button><button data-n="rent">Wynajęty</button><button data-n="no">Nie mój, pomiń</button></div></div>
  <p id="hileS" style="margin-top:14px;font-size:18px" hidden></p>
  <div id="zlogu" hidden></div>
  <div id="flota"></div>
  <form id="dod" class="flex" style="margin-top:22px;max-width:760px"><label for="ds" style="flex:1 1 260px">Dodaj statek<input id="ds" list="dl" autocomplete="off" placeholder="np. Argo RAFT"><datalist id="dl"></datalist></label><label for="dw" style="flex:0 1 150px">Rodzaj<select id="dw"><option value="own">Mój</option><option value="rent">Wynajęty</option></select></label><button class="main">Dodaj</button></form><p id="dm" class="warn" role="status" style="margin-top:8px"></p>`),
 mk('p2 jasna','<div id="sz"></div><div id="sl"></div><div id="sd"></div>','statek')];
wst.forEach(s=>document.querySelector('body>script:last-of-type').before(s));

// Red Wind, zlecenia z logu i dziennik zarobków są w zakładce Postać
const lh=document.createElement('section');lh.className='band zk p1 jasna';lh.id='logh';lh.hidden=true;
lh.innerHTML='<div><h2>Zlecenia transportowe</h2><p id="lmi" style="font-size:18px"></p><div id="lma"></div><div id="lml"></div><h2 style="margin-top:36px">Zakupy i wynajmy</h2><p id="lwy" style="font-size:18px"></p><div id="lza"></div><p class="dim" style="margin-top:14px">Z logu gry. Nagród i reputacji log nie podaje, dlatego nagrody znajdziesz w dzienniku zarobków.</p></div>';
const rw=$('wind'),dz=$('log').closest('section');[rw,dz].forEach(x=>x.classList.add('zk','p1'));
document.querySelector('body>script:last-of-type').before(rw,lh,dz);
$('rank').closest('div').hidden=true;
// wspólny formularz poprawek pojawia się przy przycisku, który go otwiera
$('repb').addEventListener('click',()=>$('repb').after($('edit')),true);
$('balb').addEventListener('click',()=>document.querySelector('.figs').after($('edit')),true);
$('addl').addEventListener('submit',()=>$('addl').after($('edit')),true);

const TABS=['handel','postac','hangar','narzedzia'];
const tab=()=>{const h=location.hash.slice(1),t=TABS.includes(h)?h:'handel';document.body.dataset.tab=t;nav.querySelectorAll('a').forEach(a=>a.hash==='#'+t?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};
addEventListener('hashchange',tab);tab();

// ---------- postać
const dl=a=>a.filter(Boolean).map(([k,v])=>`<div><dt>${E(k)}</dt><dd>${E(v)}</dd></div>`).join('');
const LOCO={1:'Pieszo',2:'W przestrzeni kosmicznej',3:'Siedzisz'},ROLE={1:'pilot',2:'strzelec',3:'członek załogi'};
const OP={2:'lot',3:'walka',4:'wieżyczka',5:'rakiety',6:'skanowanie',7:'wydobycie',8:'nawigacja kwantowa',9:'tankowanie',11:'salvage'};
const TOX=['Trzeźwość','Lekkie odurzenie','Odurzenie','Przedawkowanie'];
const pasek=(n,g,j='%')=>g&&g.max>0?`<div class="pasek ${g.cur/g.max<.3?'zle':''}"><span>${n}</span><span><i style="width:${cl(g.cur/g.max*100)}%"></i></span><b>${Math.round(g.cur/g.max*100)}${j}</b></div>`:'';
function postac(){
  const l=C.live,a=l.status==='ok'?l.act:null,s=C.stan;
  $('pn').textContent=a?.name||'Postać';
  $('pp').textContent=!a?(l.status==='ok'?'Wejdź postacią do gry, żeby zobaczyć dane.':'Brak połączenia z grą. Stan połączenia jest w zakładce Handel.')
   :[LOCO[a.loco],a.loco===3&&ROLE[a.role],OP[a.op]&&'tryb: '+OP[a.op],l.veh?.name].filter(Boolean).join(' · ');
  set('pf',a?dl([['Saldo',N(l.bal)+' aUEC'],['Miejsce',l.loc?.h.at(-1)||'Nieznane'],['Poziom przestępstw',l.crime||'Brak']]):'');
  set('po',a?dl([['Jurysdykcja',l.loc?.jur||'Brak, bezprawie'],['Broń',l.loc?.arm?'Strefa bez broni':'Można używać broni'],a.env&&['Powietrze',a.env.air?'Można oddychać':'Nie zdejmuj hełmu'],a.env&&['Temperatura',N(a.env.temp)+' °C'],a.env&&['Promieniowanie',a.env.rad>0?N(a.env.rad,2):'Brak'],['Ciśnienie',N(a.press,2)+' atm'],['Grawitacja',N(a.grav,2)+' G'],l.loc&&['Układ i ciało',l.loc.h.slice(0,-1).filter((n,i)=>n!==l.loc.h[i+1]+' System').join(', ')||'–']]):'<p class="dim">Pojawi się po połączeniu z grą.</p>');
  set('pz',a?pasek('Zdrowie',a.health)+pasek('Tlen we krwi',a.oxygen)+pasek('Najedzenie',a.hunger)+pasek('Nawodnienie',a.thirst)+`<dl class="dane">${dl([['Tętno',N(a.heart)+' / min'],a.temp&&['Temperatura ciała',N(a.temp.cur,1)+' °C'],['Odurzenie',TOX[a.tox]||a.tox]])}</dl>`:'<p class="dim">Pojawi się po połączeniu z grą.</p>');
  set('pk',l.con&&a?`<b style="font-size:19px">${E(l.con.title)}</b><p>${E(l.con.obj)}</p><p class="dim">${[l.con.giver&&E(l.con.giver),l.con.total&&`${l.con.done} z ${l.con.total} celów`,l.con.ends&&'do '+kiedy(l.con.ends)].filter(Boolean).join(' · ')}</p>`:'<p class="dim">Nie śledzisz teraz kontraktu.</p>');
  const K={smierci:'Śmierć',odrodzenia:'Odrodzenie',powalenia:'Powalenie'};
  set('ph',s?`<dl class="dane">${dl([['Śmierci',s.smierci],['Powalenia',s.powalenia],['Odrodzenia',s.odrodzenia]])}</dl><p class="dim" style="margin-top:10px">Liczone od ${kiedy(s.od)}, gdy panel jest włączony.</p>${s.ev.length?'<ul class="list">'+s.ev.slice(0,8).map(e=>`<li><span>${kiedy(e.t)}</span><span>${K[e.k]||''}${e.m?', '+E(e.m):''}</span></li>`).join('')+'</ul>':''}`:'');
}

// ---------- dane z logu
const PORTY={Armor_Helmet:'Hełm',Armor_Torso:'Tułów',Armor_Arms:'Ręce',Armor_Legs:'Nogi',Armor_Undersuit:'Kombinezon',backpack:'Plecak',wep_sidearm:'Broń boczna',wep_stocked_2:'Broń na plecach',wep_stocked_3:'Broń na plecach'};
const PRZEW={'Trespassing (Second Degree)':'wtargnięcie na zamknięty teren'};
const STM={ok:'ukończone',zle:'nieudane',porzucone:'porzucone',trwa:'w trakcie',brak:'bez zakończenia w logu'};
const czasGry=ms=>{const m=Math.round(ms/6e4);return m<60?m+' min':Math.floor(m/60)+' h '+m%60+' min'};
let wiecej={};
const tabela=(id,gl,w,ile)=>{const c=wiecej[id]?w:w.slice(0,ile);set(id,w.length?`<table><thead><tr>${gl}</tr></thead><tbody>${c.join('')}</tbody></table>${w.length>ile?`<button data-wiecej="${id}" style="margin-top:12px">${wiecej[id]?'Pokaż mniej':'Pokaż wszystkie: '+w.length}</button>`:''}`:'<p class="dim">Brak wpisów.</p>')};
function zlogu(){
  const g=C.log;
  lh.hidden=!g;if(!g){['lw','lz'].forEach(i=>set(i,'<p class="dim">Nie znaleziono logu gry.</p>'));return}
  const tr=g.misje.filter(m=>m.st==='trwa'),u=Object.entries(g.ukonczone);
  set('lmi','Ukończone'+(g.wersja?' w '+E(g.wersja):'')+': '+(u.map(([f,n])=>`${E(f)} <b>${n}</b>`).join(', ')||'<b>0</b>'));
  set('lma',tr.map(m=>`<div style="border:2px solid var(--line);border-radius:4px;padding:14px 16px;margin-top:14px"><b style="font-size:19px">${E(m.x)}</b><p class="dim">W trakcie, ${E(m.firma)}, przyjęte ${kiedy(m.t)}</p><ul class="list">${m.cele.map(c=>`<li>${E(c)}</li>`).join('')}</ul></div>`).join(''));
  tabela('lml','<th>Przyjęte</th><th>Zlecenie</th><th>Wynik</th><th class="r">Czas</th>',g.misje.filter(m=>m.st!=='trwa').map(m=>`<tr><td>${kiedy(m.t)}</td><td>${E(m.x)}<br><span class="dim">${E(m.firma)}</span></td><td>${STM[m.st]}</td><td class="r">${m.kon?czasGry(m.kon-m.t):'–'}</td></tr>`),5);
  const TY={buy:'Towar, kupno',sell:'Towar, sprzedaż',rent:'Wynajem'};
  set('lwy',`Statki, wynajmy i wyposażenie razem: <b>${N(g.wydane)}</b> aUEC`);
  tabela('lza','<th>Kiedy</th><th>Co</th><th class="r">Kwota</th>',g.zakupy.map(z=>`<tr><td>${kiedy(z.t)}</td><td>${E([TY[z.typ],z.x].filter(Boolean).join(': '))}${z.typ==='buy'||z.typ==='sell'?`, ${N(z.q)} SCU`:z.q>1?' × '+z.q:''}<br><span class="dim">${E(z.sklep)}</span></td><td class="r">${z.typ==='sell'?'+':'−'}${N(z.kw)}</td></tr>`),6);
  set('lw',g.stroj.length?'<ul class="list">'+g.stroj.map(s=>`<li><span class="dim" style="flex:0 0 125px">${PORTY[s.p]||(/^medPen|^oxyPen/.test(s.p)?'Apteczka':/^utility/.test(s.p)?'Narzędzie':'Inne')}</span><span>${E(s.x)}</span></li>`).join('')+'</ul><p class="dim" style="margin-top:8px">Ostatnio założone. Zdjęte rzeczy mogą tu jeszcze zostać.</p>':'<p class="dim">Pojawi się po wejściu do gry.</p>');
  set('lz',g.zdarzenia.length?'<ul class="list">'+g.zdarzenia.slice(0,10).map(z=>`<li><span class="dim" style="flex:0 0 105px">${kiedy(z.t)}</span><span>${E(z.n)}${z.x?': '+E(z.n==='Grzywna'?N(z.x)+' aUEC':PRZEW[z.x]||z.x):''}</span></li>`).join('')+'</ul>':'<p class="dim">Brak zdarzeń.</p>');
  $('lsh').textContent='Twoja gra'+(g.wersja?' w '+g.wersja:'');
  set('lst',dl([['Czas w grze',czasGry(g.czas)],['Uruchomienia gry',g.sesje],['Skoki kwantowe',g.skoki],['Zgłoszenia statku do ubezpieczenia',g.zgloszenia]]));
}
document.addEventListener('click',e=>{const k=e.target.dataset?.wiecej;if(k){wiecej[k]=!wiecej[k];zlogu()}});

// ---------- hangar
let kat=null,wyb=null,dane={},pyt={};
const flota=()=>Object.keys(C.docs).filter(k=>k.startsWith('ships/')).map(k=>C.docs[k]).filter(s=>s.own!=='no').sort((a,b)=>a.added-b.added);
const czytaj=async id=>{if(dane[id]||pyt[id]>Date.now())return;pyt[id]=Date.now()+6e4;try{dane[id]=await C.api('/api/statek?id='+encodeURIComponent(id))}catch(e){dane[id]=null}hangar()};
const TYP={Shield:'Osłony',PowerPlant:'Reaktor',Cooler:'Chłodzenie',QuantumDrive:'Napęd kwantowy',JumpDrive:'Napęd skokowy',Radar:'Radar',LifeSupportGenerator:'Podtrzymywanie życia',WeaponGun:'Broń',MissileLauncher:'Wyrzutnia rakiet',Missile:'Rakieta',TractorBeam:'Promień ściągający',WeaponMining:'Laser górniczy',SalvageHead:'Głowica salvage',WeaponDefensive:'Wabiki i zakłócacze',EMP:'EMP',QuantumInterdictionGenerator:'Zakłócacz skoku'};
const PWN={powerplants:'reaktor',engines:'silniki',weapons:'broń',coolers:'chłodzenie',life:'podtrzymywanie życia',gravity:'grawitacja',sensors:'sensory',shields:'osłony'};
const MODE={1:'nawigacja',2:'SCM',3:'skryty'},GEAR={1:'schowane',2:'wysuwa się',3:'wysunięte',4:'chowa się'};
const safe=u=>u?.startsWith('https://media.starcitizen.tools/')?u.replace(/["'()\\\s]/g,encodeURIComponent):null;
function hangar(){
  const f=flota(),l=C.live,v=l.status==='ok'?l.veh:null,s=C.stan;
  if(!f.some(x=>x.id===wyb))wyb=(f.find(x=>x.id===v?.id)||f[0])?.id||null;
  const obcy=v?.id&&!C.docs['ships/'+v.id],lg=C.docs['state/main']?C.log:null,pod=(lg?.statki||[]).filter(x=>!C.docs['ships/'+x.id]&&x.id!==v?.id&&!x.czyj);
  $('nowy').hidden=!obcy;$('zn').innerHTML=obcy||pod.length?'<i title="Nowy statek"></i>':'';
  if(obcy)$('nt').textContent=`Sterujesz statkiem ${v.name}. Czyj to statek?`;
  if(document.body.dataset.tab!=='hangar')return;
  const n=lg?.liczba,br=n?n.n-f.length:0;
  $('hileS').hidden=!n;if(n)$('hileS').textContent=`Pojazdy na Twoim koncie według gry: ${n.n} (odczyt ${kiedy(n.t)}). Na liście: ${f.length}`+(br>0?`, brakuje ${br}.`:br<0?', czyli więcej. Usuń te, których już nie masz.':'. Lista jest pełna.');
  $('zlogu').hidden=!pod.length;
  set('zlogu',pod.length?'<b>Statki rozpoznane w logu gry</b>'+pod.map(x=>`<div class="w"><div><b>${E(x.name)}</b><small>${x.wyw||x.czyj===''?'Wywołany przez Ciebie':'Tylko prowadzony, mógł być cudzy'}, ostatnio ${kiedy(x.t)}</small></div><div class="flex">${[['own','Mój'],['rent','Wynajęty'],['no','Pomiń']].map(([o,t])=>`<button data-l="${E(x.id)}" data-o="${o}" aria-label="${E(x.name)}: ${t}">${t}</button>`).join('')}</div></div>`).join(''):'');
  f.forEach(x=>czytaj(x.id));
  set('flota',f.map(x=>{const d=dane[x.id],img=safe(d?.img),m=s?.statki[x.id];
    return `<button data-s="${E(x.id)}" aria-pressed="${x.id===wyb}"><span class="f"${img?` style="background-image:url('${E(img)}')"`:''}></span><span class="o"><b>${E(x.name)}</b><small>${x.own==='rent'?'Wynajęty':'Mój'}${d?.scu?' · '+N(d.scu)+' SCU':''}</small><small>${x.id===v?.id?'Sterujesz nim teraz':m?'Ostatnio '+kiedy(m.t)+(m.m?', '+E(m.m):''):'Jeszcze niewidziany w grze'}</small></span></button>`}).join('')||'<p class="dim">Nie masz jeszcze statków na liście.</p>');
  const x=f.find(q=>q.id===wyb),d=x&&dane[x.id];
  $('statek').hidden=!x;if(!x)return;
  set('sz',`<div class="flex" style="justify-content:space-between"><h2 style="font-size:32px;margin:0">${E(x.name)}</h2><div class="flex"><button data-r="${x.own==='rent'?'own':'rent'}">${x.own==='rent'?'Oznacz jako mój':'Oznacz jako wynajęty'}</button><button data-u="1">Usuń z listy</button></div></div>`);
  const m=s?.statki[x.id],on=x.id===v?.id,z=on?v:m;
  set('sl',z?`<h2 style="margin-top:22px">${on?'Na żywo':'Ostatni znany stan'}</h2>${on?'':`<p class="dim">${kiedy(m.t)}${m.m?', '+E(m.m):''}. Od tego czasu mógł się zmienić.</p>`}<dl class="dane">${dl([['Kadłub',pc(z.health)],['Osłony',pc(z.sh)],['Paliwo wodorowe',pc(z.h2)],z.qf!=null&&['Paliwo kwantowe',pc(z.qf)],
    ...(on?[['Prędkość',N(v.speed)+' m/s'],v.alt!=null&&['Wysokość',N(v.alt)+' m'],v.g!=null&&['Przeciążenie',N(v.g,1)+' G'],MODE[v.mode]&&['Tryb',MODE[v.mode]],GEAR[v.gear]&&['Podwozie',GEAR[v.gear]],['Światła',v.lights?'włączone':'wyłączone'],v.doors&&['Drzwi',v.doors===1?'otwarte':'zamknięte'],
     v.power&&['Bez zasilania',Object.keys(PWN).filter(k=>!v.power[k]).map(k=>PWN[k]).join(', ')||'nic, wszystko działa'],v.wpn.length&&['Broń gotowa',`${v.wpn.filter(w=>w.ready).length} z ${v.wpn.length}`],...v.cm.map(c=>[c.type===1?'Wabiki':c.type===2?'Zakłócacze':'Środki obronne',c.n])]:[])])}</dl>`:'<p class="dim" style="margin-top:18px">Dane na żywo pojawią się, gdy usiądziesz za sterami.</p>');
  if(d===undefined){set('sd','<p class="dim" style="margin-top:18px">Wczytuję szczegóły…</p>');return}
  if(!d){set('sd','<p style="margin-top:18px">Nie udało się wczytać szczegółów tego statku. Odśwież stronę, żeby spróbować ponownie.</p>');return}
  const gdzie=(t,a)=>a.length?`<tr><td>${t}</td><td>${a.map(c=>`${E([c.m,c.s].filter(Boolean).join(', '))}: <b>${N(c.p)}</b> <span class="dim">(${E(c.v)}, ${new Date(c.t).toLocaleDateString('pl-PL')})</span>`).join('<br>')}</td></tr>`:'';
  const img=safe(d.img);
  set('sd',`<h2 style="margin-top:30px">Dane fabryczne</h2><p class="dim">${d.ver?'Dane z wersji '+E(d.ver)+(d.ver.startsWith('5.')?'':', w 5.0 mogły się zmienić')+'. ':''}Nie pokazują Twoich zmian w wyposażeniu.</p>
  <div class="${img?'foto':''}" style="margin-top:14px">${img?`<div><img src="${E(img)}" alt="${E(d.name)}" loading="lazy"><p class="dim" style="font-size:14px;margin-top:6px">Zdjęcie: <a href="https://starcitizen.tools/" target="_blank" rel="noopener noreferrer">Star Citizen Wiki</a></p></div>`:''}
  <dl class="dane" style="margin-top:0">${dl([d.man&&['Producent',d.man],d.role&&['Rola',d.role],d.scu!=null&&['Ładownia',N(d.scu)+' SCU'],d.box&&['Największa skrzynia',d.box+' SCU'],d.crew&&['Załoga',d.crew[0]===d.crew[1]||d.crew[1]==null?d.crew[0]:d.crew.join('–')],d.dim&&['Długość, szerokość, wysokość',d.dim.map(q=>N(q,1)).join(' × ')+' m'],d.mass&&['Masa',N(d.mass/1000)+' t'],d.pad&&['Lądowisko',d.pad],d.hull&&['Kadłub',N(d.hull)+' HP'],d.shield&&['Osłony',N(d.shield)+' HP'],d.scm&&['Prędkość SCM / maks.',N(d.scm)+' / '+N(d.max)+' m/s'],d.range&&['Zasięg kwantowy',N(d.range/1e9)+' Gm'],d.claim!=null&&['Odbiór z ubezpieczenia',N(d.claim,1)+' min'],d.expc&&['Przyspieszony odbiór',N(d.exp,1)+' min, '+N(d.expc)+' aUEC']])}</dl></div>
  ${d.parts.length?`<h2 style="margin-top:30px">Fabryczne wyposażenie</h2><table><thead><tr><th>Rodzaj</th><th>Nazwa</th><th class="r">Rozmiar</th><th class="r">Sztuk</th></tr></thead><tbody>${Object.keys(TYP).flatMap(t=>d.parts.filter(p=>p.type===t)).map(p=>`<tr><td>${TYP[p.type]}</td><td>${E(p.name)}</td><td class="r">${E(p.size??'–')}</td><td class="r">${p.n}</td></tr>`).join('')}</tbody></table>`:''}
  ${d.rent.length||d.buy.length?`<h2 style="margin-top:30px">Ceny w grze</h2><table><tbody>${gdzie('Wynajem na dobę',d.rent)}${gdzie('Kupno',d.buy)}</tbody></table>`:''}
  <p class="dim" style="margin-top:14px">Źródła: Wiki API${d.wiki?` (<a href="${E(d.wiki)}" target="_blank" rel="noopener noreferrer">pełna karta statku</a>)`:''} i UEX.</p>`);
}
const kom=t=>{$('dm').textContent=t};
const zapisz=async(id,o)=>{try{await C.put([['ships/'+id,o]]);kom('')}catch(e){kom(e.pokaz||'Nie udało się zapisać zmiany.')}hangar()};
$('nowy').addEventListener('click',e=>{const o=e.target.dataset.n,v=C.live.veh;if(o&&v?.id){if(o!=='no')wyb=v.id;zapisz(v.id,{id:v.id,name:v.name,own:o,added:Date.now()})}});
$('zlogu').addEventListener('click',e=>{const {l,o}=e.target.dataset,x=l&&C.log?.statki.find(s=>s.id===l);if(x){if(o!=='no')wyb=l;zapisz(l,{id:l,name:x.name,own:o,added:Date.now()})}});
$('flota').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){wyb=b.dataset.s;hangar();$('flota').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}});
let us=0;
$('statek').addEventListener('click',e=>{const x=C.docs['ships/'+wyb],b=e.target;if(!x)return;
  if(b.dataset.r)zapisz(wyb,{...x,own:b.dataset.r});
  if(b.dataset.u){if(Date.now()-us>4000){us=Date.now();b.textContent='Na pewno usunąć?';setTimeout(()=>{if(b.isConnected)b.textContent='Usuń z listy'},4000)}else{us=0;zapisz(wyb,null)}}});
const lista=async()=>{if(kat)return;try{kat=await C.api('/api/statki');$('dl').innerHTML=kat.map(k=>`<option value="${E(k.name)}">`).join('')}catch(e){kom('Lista statków jeszcze się pobiera. Spróbuj za chwilę.')}};
$('ds').addEventListener('focus',lista);
const naHangar=()=>{if(document.body.dataset.tab==='hangar')lista()};addEventListener('hashchange',naHangar);naHangar();
$('dod').addEventListener('submit',async e=>{e.preventDefault();await lista();const q=$('ds').value.trim().toLowerCase();if(!q||!kat)return;
  const t=kat.filter(k=>k.name.toLowerCase()===q),h=t.length?t:kat.filter(k=>q.split(/\s+/).every(w=>k.name.toLowerCase().includes(w)));
  if(h.length!==1){kom(h.length?'Pasuje kilka statków: '+h.slice(0,6).map(k=>k.name).join(', ')+'. Wybierz jeden z listy.':'Nie znam takiego statku. Wybierz go z listy podpowiedzi.');return}
  const k=h[0],s=C.docs['ships/'+k.id];if(s&&s.own!=='no'){wyb=k.id;kom('Ten statek już jest na liście.');hangar();return}
  $('ds').value='';wyb=k.id;zapisz(k.id,{id:k.id,name:k.name,own:$('dw').value,added:Date.now()})});
C.odswiez=()=>{postac();zlogu();hangar()};addEventListener('hashchange',C.odswiez);C.odswiez();
});
