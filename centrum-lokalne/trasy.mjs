// Potencjalne trasy: ceny i zapasy z UEX (zgłoszenia graczy), czas i opłata załadunku z danych gry 5.0.205.
// Do UEX nie są wysyłane żadne dane gracza, tylko zapytania o ceny i odległości.
import fs from 'node:fs';
import path from 'node:path';
import {sctt} from './sctt.mjs';

// Źródło tabel: Hauling Loop Finder (citizen-starter-guide.com), dane 5.0.205. Opłaty zgodne z dwoma prawdziwymi zakupami gracza.
export const CZAS={1:2,2:3,4:5,8:8,16:12,24:15,32:18}, OPLATA={1:30,2:55,4:100,8:190,16:360,24:495,32:680};
const suma=(skrzynie,t)=>skrzynie.reduce((a,[r,n])=>a+n*(t[r]??0),0);
export const czasLad=s=>120+suma(s,CZAS)+.024*s.reduce((a,[r,n])=>a+r*n,0);
export const oplataLad=s=>150+suma(s,OPLATA);
// Podział ładunku na możliwie największe skrzynie
export function skrzynie(q,rozmiary,max){
  const w=[];for(const r of rozmiary.filter(r=>r<=max).sort((a,b)=>b-a)){const n=Math.floor(q/r);if(n){w.push([r,n]);q-=n*r}}return w;
}
// Lot: ok. 7 min skoku na MIC-L1 – HUR-L5 (UEX) i 3,5 min na start, dolot i lądowanie (zmierzone w logu gracza 23.12.2026: 10 min 22 s razem)
const STALE=210, LOT_WZOR=420;
// Statek, dla którego liczone są trasy, wybiera się z hangaru. Bez wyboru zostaje RAFT: baza podaje mu skrzynie do 16 SCU,
// ale 23.12.2026 gracz załadował nim sześć skrzyń po 32 SCU.
export const RAFT={id:'ARGO_RAFT',n:'Argo RAFT',cap:192,box:32,qs:275942800,pewny:1500};
// Od jakiego zapasu na stacji ładunek prawie zawsze się znajdzie (historia UEX, 937 par zgłoszeń, stacje w Stanton, 23.12.2026):
// 32 SCU od 128: ok. 95%; 64 SCU od 500: ok. 95%; 192 SCU od 1500: 97%; 576 SCU dopiero od 5000: 99%.
export const pewny=cap=>cap<=32?128:cap<=100?500:cap<=200?1500:Math.max(5000,cap);
// czas skoku skraca się i wydłuża z prędkością napędu kwantowego względem RAFT-a, którym zmierzono wzór
export const lot=(d,wzor,qs)=>d==null||!wzor?null:STALE+LOT_WZOR*d/wzor*(qs>0?RAFT.qs/qs:1);

const KOL={Hurston:['#e08a5b','#98603c'],MicroTech:['#dff1f6','#a9cfdd'],ArcCorp:['#c98d5a','#8a4b3a'],Crusader:['#f1cfa3','#d99a7c']};
const znak=t=>t.space_station_name?.split(' ')[0].match(/^[A-Z]{3}-L\d$/)?.[0]||t.nickname||t.displayname||t.name;
const WBUDOWANE={'54-48-51-114':'stanton','507-510-126-138':'pyro'};
export const TERMINALE={stanton:[54,48,51,114],pyro:[507,510,126,138]};
const API='https://api.uexcorp.space/2.0/';

// Skup w UEX: scu_sell to pojemność magazynu (0 = nieznana), scu_sell_stock to towar, który już w nim leży.
// Sprawdzone 23.12.2026: poziom status_sell zgadza się z ilorazem tych liczb w 289 z 290 wpisów.
export const wolne=p=>p.p>0?Math.max(0,p.p-p.m):null;

// Gdzie skoki mogą prowadzić: domyślnie tylko stacje, bo w miastach długo idzie się do terminala
export const CELE=['stacje','placowki','wszedzie'];
const pasuje=(t,cel)=>!!t&&(cel==='wszedzie'?t.auto||t.rodz!=='st':cel==='placowki'?t.rodz==='pl'||(t.rodz==='st'&&t.auto):t.rodz==='st'&&t.auto);

// Warunek zapasu na stacji zakupu, dla RAFT-a. Historia UEX (899 par zgłoszeń, stacje w Stanton, 23.12.2026): przy zapasie od 1500 SCU
// następne zgłoszenie w 98% miało pełny ładunek 192 SCU, a przy 192–1500 SCU tylko w 70–80%. Wiek zgłoszenia prawie nie miał znaczenia.
export const ZAPAS=['pewny','pelny','kazdy'];
const prog=(z,s)=>z==='kazdy'?1:z==='pelny'?s.cap:s.pewny;
const liczba=x=>+String(x).replace(/\s/g,'');

// w pętlach o rodzaju załadunku decyduje osobne pole, tu liczy się tylko miejsce
const miejsce=(t,cel)=>cel==='wszedzie'||t.rodz==='st'||(cel==='placowki'&&t.rodz==='pl');

export function trasy(dir){
  fs.mkdirSync(dir,{recursive:true});
  const F=path.join(dir,'uex.json'),FD=path.join(dir,'odleglosci.json');
  let d=null,odl={},trwa=null,ost=new Map(),mierzy=false;
  try{d=JSON.parse(fs.readFileSync(F,'utf8'));if(d.v!==4)d=null}catch{}
  try{odl=JSON.parse(fs.readFileSync(FD,'utf8'))}catch{}
  const drugie=sctt(dir);
  const get=async u=>{const r=await fetch(API+u,{signal:AbortSignal.timeout(25e3)}),j=await r.json();if(!r.ok||!Array.isArray(j.data))throw Error('UEX');return j.data};
  const klucz=(a,b)=>a<b?a+'-'+b:b+'-'+a;
  async function pobierz(){
    // drugie źródło nie może zatrzymać pierwszego: bez niego zostają ostatnio zapisane zgłoszenia
    const [p,t,c,b2]=await Promise.all([get('commodities_prices_all'),get('terminals'),get('commodities'),drugie.pobierz().then(()=>false,e=>{console.log('SC Trade Tools:',e.message);return true})]);
    const T={},C={};
    for(const x of t)if(x.type==='commodity'&&x.is_available_live&&!x.is_player_owned)T[x.id]={id:x.id,n:znak(x),pelna:x.space_station_name||x.city_name||x.outpost_name||x.displayname||x.name,sys:x.star_system_name,pl:x.planet_name||x.orbit_name||'',auto:!!x.is_auto_load,st:!!x.space_station_name,rodz:x.space_station_name?'st':x.city_name?'mi':'pl',
      nazwy:[...new Set([x.space_station_name,x.city_name,x.outpost_name,znak(x)].filter(s=>s&&s.length>3))]};
    for(const x of c)C[x.id]={n:x.name,zle:!!(x.is_illegal||x.is_volatile_qt||x.is_volatile_time||x.is_buggy)};
    d={v:4,at:Date.now(),T,C,P:p.filter(x=>T[x.id_terminal]&&C[x.id_commodity]).map(x=>({c:x.id_commodity,t:x.id_terminal,k:+x.price_buy||0,s:+x.price_sell||0,z:+x.scu_buy||0,m:+x.scu_sell_stock||0,p:+x.scu_sell||0,ss:+x.status_sell||0,r:String(x.container_sizes||'1').split(',').map(Number).filter(Boolean),at:x.date_modified*1e3}))};
    d.zr2={...drugie.naloz(d),blad:b2,at:drugie.at};
    fs.writeFileSync(F+'.tmp',JSON.stringify(d));fs.renameSync(F+'.tmp',F);
  }
  const swieze=(ms=36e5)=>d&&Date.now()-d.at<ms?Promise.resolve():(trwa??=pobierz().finally(()=>{trwa=null}));
  // samo SC Trade Tools, bez czekania na UEX: nowsze zgłoszenia trafiają na zapisane oferty
  async function zSctt(){
    if(trwa)await trwa.catch(()=>{});if(!d)await swieze();
    await drugie.pobierz();
    const w=drugie.naloz(d);d.zr2={...w,uzyte:d.P.filter(p=>p.zr==='sctt').length,blad:false,at:drugie.at};
    fs.writeFileSync(F+'.tmp',JSON.stringify(d));fs.renameSync(F+'.tmp',F);
    return {nowe:w.uzyte,uzyte:d.zr2.uzyte,razem:w.razem,ost:drugie.najnowsze};
  }
  // odległości między stacjami są stałe, więc wystarczy je pobrać raz
  async function zmierz(ids){
    if(mierzy)return;mierzy=true;
    try{for(const id of ids){
      if(odl['t'+id])continue;
      for(const x of await get('commodities_routes?id_terminal_origin='+id))if(x.distance>0)odl[klucz(x.id_terminal_origin,x.id_terminal_destination)]=+x.distance;
      odl['t'+id]=1;fs.writeFileSync(FD,JSON.stringify(odl));await new Promise(r=>setTimeout(r,800));
    }}catch{}finally{mierzy=false}
  }
  const zapisane=db=>{const l={...TERMINALE};for(const k in db)if(k.startsWith('routes/')){const r=db[k];l[r.id]=[r.ta,r.tb,...r.l.map(x=>x.ic)]}return l};
  // zakupy gracza z ostatniej doby: 'q-terminal-towar' → wizyty {q, t, malo}; malo = kupił wyraźnie mniej, niż mógł, więc zapas się skończył
  function zakupy(db){
    const tr=zapisane(db),w={},res=db['state/main']?.res||0,od=Date.now()-864e5;
    for(const e of Object.values(db).filter(e=>e?.k==='trade'&&!e.poza&&e.t>od).sort((a,b)=>a.t-b.t)){
      const m=String(e.x).match(/^Kupno ([\d\s]+) SCU/),r=tr[e.prev?.route],i=(e.prev?.step??0)<2?0:1;if(!m||!r||!r[2+i])continue;
      const k=`q-${r[i]}-${r[2+i]}`,l=w[k]??=[],p=e.pp?.['l'+i]||{},q=liczba(m[1]);let v=l.at(-1);const cap=e.prev?.statek?.cap||RAFT.cap;
      if(!v||e.t-v.t>36e5)l.push(v={q:0,t:0,plan:Math.min(cap,p.stock||cap,p.demAt&&p.dem!=null?p.dem:cap,p.buy?Math.floor(Math.max(0,(e.b||0)-(e.v||0)-res)/p.buy):cap)});
      v.q+=q;v.t=e.t;v.malo=v.q<v.plan*.8;
    }
    return w;
  }
  const zapas=(p,moje)=>{let z=p.z;for(const v of moje[`q-${p.t}-${p.c}`]||[])if(v.t>p.at)z=v.malo?0:Math.max(0,z-v.q);return z};
  // ceny z terminala gracza, świeższe niż zgłoszenie w UEX: 'k|s-terminal-towar' → [cena, czas]
  function wlasne(db){
    const w={},dodaj=(k,c,t)=>{if(c>0&&t>(w[k]?.[1]||0))w[k]=[c,t]};
    for(const [id,[a,b,c0,c1]] of Object.entries(zapisane(db)))[[a,b,c0],[b,a,c1]].forEach(([x,y,c],i)=>{
      const l=db['prices/'+id]?.['l'+i];if(!c||!l)return;dodaj(`k-${x}-${c}`,l.buy,l.buyAt);dodaj(`s-${y}-${c}`,l.sell,l.sellAt)});
    return Object.assign(w,zakupy(db));
  }
  // wszystkie opłacalne pary: skąd-dokąd → [{k: kupno, s: sprzedaż}]
  function pary({system,auto,wiek=7,moje={},zap='pewny',statek}){
    const min=prog(zap,statek),gr=Date.now()-wiek*864e5,K={},S={},o={};
    for(const p0 of d.P){let p=p0;const t=d.T[p.t],mk=p.k&&moje[`k-${p.t}-${p.c}`],ms=p.s&&moje[`s-${p.t}-${p.c}`];
      if(mk?.[1]>p.at)p={...p,k:mk[0],at:mk[1],moja:true};else if(ms?.[1]>p.at)p={...p,s:ms[0],at:ms[1],moja:true};
      if(d.C[p.c].zle||p.at<gr||(system&&t.sys!==system)||(auto&&!t.auto))continue;
      if(p.k&&p0.z){const z=zapas(p0,moje);if(z>=min)(K[p.c]??=[]).push({...p,z,zAt:p0.at,z2:p0.zr})}if(p.s&&p.ss<7&&wolne(p0)!==0)(S[p.c]??=[]).push({...p,dAt:p0.at})}
    for(const c in K)for(const k of K[c])for(const s of S[c]||[])if(k.t!==s.t&&s.s>k.k&&d.T[k.t].sys===d.T[s.t].sys)(o[k.t+'-'+s.t]??=[]).push({k,s});
    return o;
  }
  // najlepszy towar na odcinku przy danym budżecie
  function odcinek(o,a,b,B,{cap,box:max}){let w=null;for(const {k,s} of o[a+'-'+b]||[]){
      let q=Math.min(cap,k.z,wolne(s)??cap),au=d.T[a].auto,bu=d.T[b].auto;const mn=Math.min(...k.r);
      if(mn>max)continue;
      q=Math.min(q,Math.floor(B/k.k));let sk,op;
      for(let i=0;i<4;i++){q-=q%mn;if(q<=0)break;sk=skrzynie(q,k.r,max);op=au?oplataLad(sk):0;if(q*k.k+op<=B)break;q-=Math.max(mn,Math.ceil((q*k.k+op-B)/k.k))}
      if(q<=0)continue;
      // rozładunek jest bez opłaty: trzy sprzedaże gracza z 23.12.2026 dały pełną kwotę
      const z=q*(s.s-k.k)-op;if(z>0&&(!w||z>w.zysk))w={ic:k.c,c:d.C[k.c].n,q,box:mn,bmax:Math.max(...k.r),buy:k.k,sell:s.s,stock:k.z,stockAt:k.zAt,stockZr:k.z2||null,demZr:s.zr||null,dem:wolne(s),mag:s.m,poj:s.p||null,demAt:s.dAt,zysk:z,op,sk:sk[0],buyAt:k.at,sellAt:s.at,mk:!!k.moja,ms:!!s.moja,lad:au?czasLad(sk):null,roz:bu?czasLad(sk):null};
    }return w}
  function policz({budzet,system='Stanton',auto=true,statek=RAFT,wiek=7,znane=[],moje={},zap,cel='stacje'}){
    if(!d)return [];
    const wzor=odl[klucz(54,48)],o=pary({system,auto,wiek,moje,zap,statek}),odc=(a,b,B)=>odcinek(o,a,b,B,statek);
    const wyn=new Map();
    for(const x of Object.keys(o)){
      const [a,b]=x.split('-').map(Number);if(!miejsce(d.T[a],cel)||!miejsce(d.T[b],cel))continue;const l0=odc(a,b,budzet);if(!l0)continue;
      const l1=odc(b,a,budzet+l0.zysk),l=[l0,l1].filter(Boolean),D=odl[klucz(a,b)]??null,L=lot(D,wzor,statek.qs);
      const pelne=l.every(y=>y.lad!=null&&y.roz!=null),sek=L==null||!pelne?null:2*L+l.reduce((s,y)=>s+y.lad+y.roz,0);
      const surowy=[a,b,l0.ic,...(l1?[l1.ic]:[])].join('-'),id=WBUDOWANE[surowy]||'u-'+surowy,A=d.T[a],Bt=d.T[b],zysk=l.reduce((s,y)=>s+y.zysk,0);
      const r={id,n:`${A.sys}: ${A.n} – ${Bt.n}`,a:A.nazwy,b:Bt.nazwy,ta:a,tb:b,A:{n:A.n,pelna:A.pelna,pl:A.pl},B:{n:Bt.n,pelna:Bt.pelna,pl:Bt.pl},sys:A.sys,auto:A.auto&&Bt.auto,stacje:A.st&&Bt.st,miasto:A.rodz==='mi'||Bt.rodz==='mi',l,zysk,scu:zysk/l.reduce((s,y)=>s+y.q,0),wklad:l0.q*l0.buy,dyst:D,sek,godz:sek?zysk/sek*3600:null,wiek:Math.min(...l.flatMap(y=>[y.buyAt,y.sellAt]))};
      // ta sama para stacji liczy się raz: zostaje kierunek już używany, a bez niego lepszy
      const kp=klucz(a,b),st=wyn.get(kp),zna=x=>!x.id.startsWith('u-')||znane.includes(x.id);if(!st||(zna(r)===zna(st)?r.zysk>st.zysk:zna(r)))wyn.set(kp,r);
    }
    const w=[...wyn.values()].sort((x,y)=>y.zysk-x.zysk).slice(0,40);
    zmierz([54,...new Set(w.slice(0,25).flatMap(r=>[r.ta,r.tb]))]);
    for(const r of w)ost.set(r.id,r);
    return w;
  }
  // stacja, na której stoi gracz: nazwy z telemetrii → terminale z UEX; wygrywa najdłuższa pasująca nazwa
  const nrm=x=>String(x).toLowerCase().replace(/[^a-z0-9]/g,'');
  function stacja(h,sys='Stanton'){
    if(!d||!h?.length)return null;
    const t=nrm(h.join(' '));let w=null;
    for(const x of Object.values(d.T))if(x.sys===sys)for(const n of x.nazwy){const k=nrm(n.replace(/\(.*\)/,''));if(k&&t.includes(k)){if(!w||k.length>w.k.length)w={k,ids:[x.id],n:x.n};else if(k===w.k&&!w.ids.includes(x.id))w.ids.push(x.id)}}
    return w&&{ids:w.ids,n:w.ids.length>1?d.T[w.ids[0]].nazwy[0]:w.n};
  }
  // stacje, na których w ogóle da się coś kupić
  const lista=(sys='Stanton')=>d?[...new Set(d.P.filter(p=>p.k&&p.z&&d.T[p.t].sys===sys&&d.T[p.t].auto).map(p=>p.t))].map(id=>({id,n:d.T[id].n})).sort((a,b)=>a.n.localeCompare(b.n,'pl')):[];
  // Skoki: najlepszy towar z tej stacji do każdej innej, a przy każdym celu podpowiedź, co opłaca się stamtąd dalej
  function skoki({ids,budzet,moje={},system='Stanton',max=40,cel='stacje',zap,statek=RAFT}){
    if(!d||!ids?.length)return [];
    const wzor=odl[klucz(54,48)];const ok=t=>pasuje(d.T[t],cel);let o=pary({system,auto:cel==='stacje',moje,zap,statek});
    if(!Object.keys(o).some(k=>ids.includes(+k.split('-')[0])))o=pary({system,auto:false,moje,zap,statek});
    const par=Object.keys(o).map(k=>k.split('-').map(Number)),w=[];
    for(const [a,b] of par){
      if(!ids.includes(a)||ids.includes(b)||!ok(b))continue;
      const l=odcinek(o,a,b,budzet,statek);if(!l)continue;
      const A=d.T[a],Bt=d.T[b],D=odl[klucz(a,b)]??null,L=lot(D,wzor,statek.qs),sek=L==null||l.lad==null||l.roz==null?null:L+l.lad+l.roz;
      let dalej=null;for(const [x,c] of par)if(x===b&&ok(c)){const n=odcinek(o,b,c,budzet+l.zysk,statek);if(n&&(!dalej||n.zysk>dalej.zysk))dalej={c:n.c,n:d.T[c].n,zysk:n.zysk}}
      const r={id:`u-${a}-${b}-${l.ic}`,n:`${A.sys}: ${A.n} – ${Bt.n}`,a:A.nazwy,b:Bt.nazwy,ta:a,tb:b,A:{n:A.n,pelna:A.pelna,pl:A.pl},B:{n:Bt.n,pelna:Bt.pelna,pl:Bt.pl},sys:A.sys,auto:A.auto&&Bt.auto,stacje:Bt.st,rodz:Bt.rodz,l:[l],zysk:l.zysk,scu:l.zysk/l.q,dyst:D,sek,godz:sek?l.zysk/sek*3600:null,dalej};
      ost.set(r.id,r);w.push(r);
    }
    zmierz(ids);
    return w.sort((x,y)=>y.zysk-x.zysk).slice(0,max);
  }
  // Gdzie sprzedać towar, który już jest na pokładzie: największa wartość u kupca, najpierw wśród wybranych miejsc lądowania
  function kupiecDla({c,st,q,moje={},cel='stacje',statek=RAFT}){
    if(!d)return null;
    const ic=+Object.keys(d.C).find(i=>nrm(d.C[i].n)===nrm(c)),A=Object.values(d.T).find(t=>[t.n,...t.nazwy].some(n=>nrm(n)===nrm(st)));if(!ic||!A)return null;
    const wart=p=>{const m=moje[`s-${p.t}-${p.c}`];return Math.min(q,wolne(p)??q)*(m?.[1]>p.at?m[0]:p.s)},l=d.P.filter(p=>p.c===ic&&p.s&&p.ss<7&&p.t!==A.id&&d.T[p.t].sys===A.sys&&wolne(p)!==0&&p.at>Date.now()-7*864e5);
    const s=(l.some(p=>pasuje(d.T[p.t],cel))?l.filter(p=>pasuje(d.T[p.t],cel)):l).sort((x,y)=>wart(y)-wart(x))[0];if(!s)return null;
    const k=d.P.find(p=>p.t===A.id&&p.c===ic&&p.k),B=d.T[s.t],D=odl[klucz(A.id,B.id)]??null,r=k?.r?.length?k.r:[1,16],id=`u-${A.id}-${B.id}-${ic}`;zmierz([A.id]);
    ost.set(id,{id,n:`${A.sys}: ${A.n} – ${B.n}`,a:A.nazwy,b:B.nazwy,ta:A.id,tb:B.id,A:{n:A.n,pelna:A.pelna,pl:A.pl},B:{n:B.n,pelna:B.pelna,pl:B.pl},sys:A.sys,auto:A.auto&&B.auto,dyst:D,sek:null,
      l:[{ic,c:d.C[ic].n,box:Math.min(...r),bmax:Math.max(...r),buy:k?.k,buyAt:k?.at,stock:k?.z,stockAt:k?.at,sell:s.s,sellAt:s.at,dem:wolne(s),mag:s.m,poj:s.p||null,demAt:s.at}]});
    return wybierz(id);
  }
  // Najlepsze trasy w jedną stronę w całym układzie, także te, do których trzeba najpierw dolecieć na pusto
  function najlepsze({ids=[],budzet,moje={},system='Stanton',cel='stacje',ile=20,zap,statek=RAFT}){
    if(!d)return [];
    const wzor=odl[klucz(54,48)],o=pary({system,auto:cel==='stacje',moje,zap,statek}),par=Object.keys(o).map(k=>k.split('-').map(Number)).filter(([a,b])=>pasuje(d.T[a],cel)&&pasuje(d.T[b],cel)),w=[];
    for(const [a,b] of par){
      const l=odcinek(o,a,b,budzet,statek);if(!l)continue;
      const A=d.T[a],Bt=d.T[b],D=odl[klucz(a,b)]??null,L=lot(D,wzor,statek.qs),tu=ids.includes(a),dojs=ids.map(i=>odl[klucz(i,a)]).filter(x=>x!=null);
      // bez znanej pozycji dolot jest nieznany, a czas liczy się bez niego
      const doj=tu?0:dojs.length?Math.min(...dojs):null,dojS=tu?0:lot(doj,wzor,statek.qs),bez=L==null||l.lad==null||l.roz==null?null:L+l.lad+l.roz,sek=bez==null||(ids.length&&dojS==null)?null:bez+(dojS||0);
      w.push({id:`u-${a}-${b}-${l.ic}`,n:`${A.sys}: ${A.n} – ${Bt.n}`,a:A.nazwy,b:Bt.nazwy,ta:a,tb:b,A:{n:A.n,pelna:A.pelna,pl:A.pl},B:{n:Bt.n,pelna:Bt.pelna,pl:Bt.pl},sys:A.sys,auto:A.auto&&Bt.auto,stacje:Bt.st,rodz:Bt.rodz,l:[l],zysk:l.zysk,scu:l.zysk/l.q,dyst:D,tu,doj,dojS,sek,godz:sek?l.zysk/sek*3600:null});
    }
    const top=k=>[...w].sort((x,y)=>(y[k]??-1)-(x[k]??-1)).slice(0,ile),out=[...new Set([...top('zysk'),...top('godz'),...top('scu')])];
    for(const r of out){r.dalej=null;for(const [x,c] of par)if(x===r.tb){const n=odcinek(o,x,c,budzet+r.zysk,statek);if(n&&(!r.dalej||n.zysk>r.dalej.zysk))r.dalej={c:n.c,n:d.T[c].n,zysk:n.zysk}}ost.set(r.id,r)}
    zmierz([...ids,...new Set(top('zysk').map(r=>r.ta))]);
    return out;
  }
  // zapis trasy w dzienniku: kształt jak R w centrum-dowodzenia.html
  function wybierz(id){
    const r=ost.get(id);if(!r)return null;
    const kol=p=>KOL[p]||['#c9a0b8','#8f6183'];
    return {trasa:{id,n:r.n,a:[r.A.n,...r.a.filter(x=>x!==r.A.n)],b:[r.B.n,...r.b.filter(x=>x!==r.B.n)],pa:r.A.pl,pb:r.B.pl,ta:r.ta,tb:r.tb,l:r.l.map(({c,ic,box,bmax})=>({c,ic,box,bmax})),col:[...kol(r.A.pl),...kol(r.B.pl)],sys:r.sys,dyst:r.dyst,sek:r.sek,note:r.auto?'Obie stacje mają automatyczny załadunek.':'Co najmniej jedna stacja wymaga ręcznego załadunku.'},
      ceny:Object.fromEntries(r.l.map((y,i)=>['l'+i,{buy:y.buy,buyAt:y.buyAt,stock:y.stock,stockAt:y.stockAt,sell:y.sell,sellAt:y.sellAt,dem:y.dem,mag:y.mag,poj:y.poj,demAt:y.demAt}]))};
  }
  // nowsze ceny z UEX dla zapisanych tras; cena odczytana w terminalu wygrywa, gdy jest świeższa
  function uzupelnij(db){
    if(!d)return null;const next={...db};let nowe=0,popyt=0;
    const lista=zapisane(db);
    const cena=(t,c)=>d.P.find(p=>p.t===t&&p.c===c);
    for(const [id,[a,b,c0,c1]] of Object.entries(lista)){
      const key='prices/'+id,o={...(next[key]||{})};let zm=0,zp=0;
      [[a,b,c0],[b,a,c1]].forEach(([x,y,c],i)=>{if(!c)return;
        const l={...(o['l'+i]||{})},k=cena(x,c),s=cena(y,c);
        if(k?.k&&k.at>(l.buyAt||0)){l.buy=k.k;l.buyAt=k.at;zm++}
        // zapas idzie osobno od ceny, bo cenę nadpisuje własny zakup gracza
        if(k?.k&&k.at!==l.stockAt){l.stock=k.z;l.stockAt=k.at;zp++}
        if(s?.s&&s.at>(l.sellAt||0)){l.sell=s.s;l.sellAt=s.at;zm++}
        // popyt idzie osobno: cena z terminala gracza nie mówi, ile jeszcze przyjmie skup
        if(s?.s&&s.at!==l.demAt){l.dem=wolne(s);l.mag=s.m;l.poj=s.p||null;l.demAt=s.at;zp++}
        o['l'+i]=l});
      if(zm||zp){next[key]=o;nowe+=zm;popyt+=zp}
    }
    return nowe||popyt?{next,nowe}:null;
  }
  return {swieze,zSctt,kupiecDla,policz,zapasOk:(t,c,zap,moje={},statek=RAFT)=>{const p=d?.P.find(p=>p.t===t&&p.c===c);return !p||zapas(p,moje)>=prog(zap,statek)},stacjaPoCenie:(c,cena,kup)=>{ // jedyna stacja, która ma ten towar w tej cenie
    const w=d?[...new Set(d.P.filter(p=>nrm(d.C[p.c].n)===nrm(c)&&(kup?p.k:p.s)&&Math.abs((kup?p.k:p.s)/cena-1)<.002).map(p=>d.T[p.t].n))]:[];return w.length===1?w[0]:null},dozwolony:(id,cel='stacje')=>!d||!d.T[id]||pasuje(d.T[id],cel),nazwa:id=>d?.T[id]?.n,skoki,najlepsze,stacja,lista,wlasne,wybierz,uzupelnij,get zr2(){return d?.zr2||null},get at(){return d?.at||0},get mierzy(){return mierzy}};
}
