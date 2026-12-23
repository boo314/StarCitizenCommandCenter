// Lokalne centrum dowodzenia: odczytuje oficjalną telemetrię Star Citizen i podaje panel pod http://127.0.0.1:8787
// Bez zależności. Tylko odczyt: program nie wysyła żadnych akcji do gry. Dane z telemetrii zostają na tym komputerze (folder dane/).
import http from 'node:http';
import http2 from 'node:http2';
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {exec,execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {statki} from './statki.mjs';
import {dziennikGry} from './dziennik-gry.mjs';
import {krok,odpowiedz,synchronizuj,naPoklad,nowaPamiec,zmienTrase,TRASY} from './automat.mjs';
import {ucz,droga,START as ZUZYCIE} from './paliwo.mjs';
import {trasy,TERMINALE,CELE,ZAPAS,RAFT,pewny} from './trasy.mjs';

const DIR=path.dirname(fileURLToPath(import.meta.url));
const PORT=+process.env.CENTRUM_PORT||8787, GRA=+process.env.SC_PORT||2942;
// Nowe uruchomienie zastępuje poprzednie, zanim wczyta dane. Zamyka wyłącznie ten sam program na tym samym porcie.
const zajety=()=>new Promise(r=>{const c=net.connect(PORT,'127.0.0.1');c.once('connect',()=>{c.destroy();r(true)});c.once('error',()=>r(false))});
if(await zajety()){
  console.log('Zamykam poprzednio uruchomione centrum.');
  try{execFileSync('powershell.exe',['-NoProfile','-Command',`
$o=(Get-NetTCPConnection -LocalPort ${PORT} -State Listen).OwningProcess|Select-Object -First 1
$p=Get-CimInstance Win32_Process -Filter "ProcessId=$o"
if($p.Name -eq 'node.exe' -and $p.CommandLine -like '*centrum-lokalne*serwer.mjs*'){
  $r=Get-CimInstance Win32_Process -Filter "ProcessId=$($p.ParentProcessId)"
  if($r.Name -eq 'cmd.exe' -and $r.CommandLine -like '*Uruchom centrum.cmd*'){Stop-Process -Id $r.ProcessId -Force}
  Stop-Process -Id $o -Force -ErrorAction SilentlyContinue
}`],{stdio:'ignore',timeout:20e3})}catch{}
  for(let i=0;i<20&&await zajety();i++)await new Promise(r=>setTimeout(r,250));
}
const DATA=process.env.CENTRUM_DANE||path.join(DIR,'dane');
const URL0=`http://127.0.0.1:${PORT}/`;
fs.mkdirSync(DATA,{recursive:true});
const F_DB=path.join(DATA,'dziennik.json'), F_PASS=process.env.CENTRUM_HASLO||path.join(DATA,'haslo-telemetrii.txt');

// ---------- dane panelu
const START={
 'state/main':{bal:null,route:'stanton',step:0,hold:0,lapStart:null,lapPL:0,rep:null,rank:null,res:10000}
};
let db=START, rev=Date.now();
if(fs.existsSync(F_DB)){
  try{db=JSON.parse(fs.readFileSync(F_DB,'utf8'))}
  catch(e){console.error(`Plik ${F_DB} jest uszkodzony. Zmień jego nazwę i uruchom ponownie.`);process.exit(1)}
}
function zapisz(next){
  fs.writeFileSync(F_DB+'.tmp',JSON.stringify(next,null,1));
  fs.renameSync(F_DB+'.tmp',F_DB);
  db=next;rev++;
}

// ---------- telemetria: minimalny klient gRPC (HTTP/2) i dekoder protobuf
// Numery pól z oficjalnego SDK sc-5.0.4 (types.proto, api.proto). Pola nieużywane są pomijane.
const G={1:['cur','f'],2:['max','f']}, Loc={1:['id','s'],2:['name','s']};
const QT={1:['state','v'],2:['spool','f'],3:['cal','f'],4:['dest',Loc],5:['eta','f'],6:['dist','d']};
const PW={1:['powerplants','b'],2:['engines','b'],3:['weapons','b'],4:['coolers','b'],5:['life','b'],6:['gravity','b'],7:['sensors','b'],8:['shields','b']};
const Veh={2:['s',{1:['name','s'],2:['cls','s'],5:['lights','b'],6:['doors',{1:['open','v'],2:['lock','v']}],8:['flight',{1:['st',{1:['landed','b'],2:['gear','v']}],3:['ins',{1:['speed','f'],2:['h2','f'],3:['qf','f'],4:['g',G],6:['alt','f']}]}],9:['power',PW],10:['shields',{1:['level','f'],2:['faces','fs']}],11:['health','f'],12:['mode',{1:['m','v']}],13:['qt',QT]}]};
const Wpn={4:['w',{1:['name','s'],2:['on','b'],3:['ready','b']},1],5:['cm',{1:['type','v'],2:['n','v']},1]};
const Act={1:['vit',{1:['health',G],2:['oxygen',G],3:['hunger',G],4:['thirst',G],5:['temp',G],7:['heart','f'],8:['grav','f'],9:['press','f'],10:['tox','v']}],3:['env',{1:['temp','f'],2:['rad','f'],3:['air','b']}],2:['s',{1:['loco','v'],2:['role','v'],3:['seat','s'],5:['op','v'],9:['name','s'],4:['bal','v'],6:['loc',{1:['h',Loc,1],2:['jur',Loc],3:['arm','b']}],7:['con',{1:['rev','v'],2:['d',{1:['id','s'],2:['title','s'],3:['giver','s'],4:['obj',{1:['text','s']}],5:['done','v'],6:['total','v'],7:['ends','v']}]}],8:['crime','v']}]};
const Frame={3:['veh',Veh],4:['wpn',Wpn],5:['ev',{1:['e',{1:['type','v']},1]}],6:['act',Act],9:['game',{1:['state','v']}]};
function decode(b,spec){
  const o={};let p=0;
  const vi=()=>{let r=0n,s=0n,c;do{if(p>=b.length||s>63n)throw Error('protobuf');c=b[p++];r|=BigInt(c&127)<<s;s+=7n}while(c&128);return r};
  while(p<b.length){
    const k=Number(vi()),n=k>>>3,w=k&7,f=spec[n];let v;
    if(w===0)v=vi();
    else if(w===1){v=b.subarray(p,p+=8)}
    else if(w===5){v=b.subarray(p,p+=4)}
    else if(w===2){const l=Number(vi());v=b.subarray(p,p+=l)}
    else throw Error('protobuf');
    if(p>b.length)throw Error('protobuf');
    if(!f)continue;
    const [name,t,rep]=f;let x;
    if(t==='v'&&w===0)x=Number(BigInt.asIntN(64,v));
    else if(t==='b'&&w===0)x=v!==0n;
    else if(t==='f'&&w===5)x=v.readFloatLE(0);
    else if(t==='d'&&w===1)x=v.readDoubleLE(0);
    else if(t==='fs'&&(w===2||w===5)){(o[name]??=[]);for(let i=0;i+4<=v.length;i+=4)o[name].push(v.readFloatLE(i));continue}
    else if(t==='s'&&w===2)x=v.toString('utf8');
    else if(typeof t==='object'&&w===2)x=decode(v,t);
    else continue; // typ inny niż w SDK 5.0.4
    if(rep)(o[name]??=[]).push(x);else o[name]=x;
  }
  return o;
}
let pass='';try{pass=fs.readFileSync(F_PASS,'utf8').trim()}catch{}
let live={status:pass?'czeka':'haslo'}, contract=null, ses=null, timer=null, last=0;
function frame(m){
  last=Date.now();
  const a=m.act?.s, v=m.veh?.s, q=v?.qt;
  // gra wysyła szczegóły kontraktu tylko przy zmianie numeru wersji
  if(a){if(!a.con)contract=null;else if(a.con.d)contract={rev:a.con.rev,...a.con.d};else if(contract&&contract.rev!==a.con.rev)contract=null}
  live={status:'ok',gra:m.game?.state??0,
   bal:a?(a.bal??0):null, crime:a?.crime??0,
   loc:a?.loc?{h:(a.loc.h||[]).map(l=>l.name||'').filter(Boolean),jur:a.loc.jur?.name||null,arm:!!a.loc.arm}:null,
   act:a?{name:a.name||'',loco:a.loco??0,role:a.role??0,op:a.op??0,seat:a.seat||'',tox:m.act.vit?.tox??0,heart:m.act.vit?.heart??0,grav:m.act.vit?.grav??0,press:m.act.vit?.press??0,
    ...Object.fromEntries(['health','oxygen','hunger','thirst','temp'].map(k=>[k,m.act.vit?.[k]?{cur:m.act.vit[k].cur??0,max:m.act.vit[k].max??0}:null])),
    env:m.act.env?{temp:m.act.env.temp??0,rad:m.act.env.rad??0,air:!!m.act.env.air}:null}:null,
   con:a&&contract?{title:contract.title||'',obj:contract.obj?.text||'',giver:contract.giver||'',done:contract.done??0,total:contract.total??0,ends:contract.ends??null}:null,
   veh:v?{name:v.name||'',health:v.health??null,sh:v.shields?v.shields.level??0:null,speed:v.flight?.ins?.speed??0,h2:v.flight?.ins?v.flight.ins.h2??0:null,qf:v.flight?.ins?.qf??null,landed:!!v.flight?.st?.landed,
    ...flota.rozpoznaj(v),cls:v.cls||'',tel:v.name||'',gear:v.flight?.st?.gear??null,alt:v.flight?.ins?.alt??null,g:v.flight?.ins?.g?.cur??null,mode:v.mode?.m??0,lights:!!v.lights,doors:v.doors?.open??null,faces:v.shields?.faces||[],
    power:v.power?Object.fromEntries(Object.values(PW).map(([k])=>[k,!!v.power[k]])):null,
    wpn:(m.wpn?.w||[]).map(w=>({name:w.name||'',on:!!w.on,ready:!!w.ready})),cm:(m.wpn?.cm||[]).map(c=>({type:c.type??0,n:c.n??0}))}:null,
   qt:q?{state:q.state??0,dest:q.dest?.name||null,eta:q.eta??null,dist:q.dist??null}:null};
}
// ---------- pamięć postaci i statków, osobno od dziennika
const F_STAN=path.join(DATA,'stan-gry.json');
let stan={od:Date.now(),smierci:0,odrodzenia:0,powalenia:0,ev:[],statki:{}},brudny=true;
if(fs.existsSync(F_STAN))try{stan={...stan,...JSON.parse(fs.readFileSync(F_STAN,'utf8'))};brudny=false}catch{fs.renameSync(F_STAN,F_STAN+'.uszkodzony-'+Date.now())}
stan.zuz={...ZUZYCIE,...stan.zuz};
const flota=statki(path.join(DATA,'statki'));
const logGry=dziennikGry(flota.rozpoznaj);
flota.katalog().catch(e=>console.log('Nie pobrano katalogu statków:',e.message));
const evT={},pomiar={};
function pamietaj(m){
  const miejsce=live.loc?.h.at(-1)||'';
  for(const {type} of m.ev?.e||[]){
    const k={2:'smierci',5:'odrodzenia',6:'powalenia'}[type];
    if(!k||Date.now()-(evT[k]||0)<3000)continue;
    evT[k]=Date.now();stan[k]++;stan.ev=[{t:Date.now(),k,m:miejsce},...stan.ev].slice(0,20);brudny=true;
  }
  const v=live.veh;
  const z=ucz(pomiar,stan.zuz[v?.id],{id:v?.id,qf:v?.qf,...live.qt});if(z){stan.zuz[v.id]=z;brudny=true}
  const dr=live.loc?droga(pomiar,stan.lot,{...live.qt,h:live.loc.h}):null;if(dr){stan.lot=dr;brudny=true}
  if(v?.id&&db['ships/'+v.id]&&db['ships/'+v.id].own!=='no'){
    // wyłączony statek wysyła puste paliwo: zostaje ostatni prawdziwy odczyt
    const st=stan.statki[v.id],pal=v.qf==null&&st?.qf!=null?{h2:st.h2,qf:st.qf}:{h2:v.h2,qf:v.qf};
    stan.statki[v.id]={t:Date.now(),health:v.health,sh:v.sh,...pal,m:miejsce};brudny=true;
  }
}
setInterval(()=>{if(!brudny)return;brudny=false;try{fs.writeFileSync(F_STAN+'.tmp',JSON.stringify(stan));fs.renameSync(F_STAN+'.tmp',F_STAN)}catch(e){brudny=true}},5000);

function connect(){
  clearTimeout(timer);ses?.destroy();ses=null;contract=null;
  if(!pass){live={status:'haslo'};return}
  let done=false,buf=Buffer.alloc(0);
  const s=ses=http2.connect(`http://127.0.0.1:${GRA}`);
  const end=st=>{ // jedno zakończenie na połączenie; błędne hasło czeka na nowe
    if(done||s!==ses)return;done=true;live={status:st};contract=null;s.destroy();
    if(st!=='zle-haslo')timer=setTimeout(connect,3000);
  };
  const grpc=h=>{const c=h['grpc-status'];if(c!==undefined&&c!=='0')end(c==='16'?'zle-haslo':'brak-gry')};
  s.on('error',()=>end('brak-gry'));s.on('close',()=>end('brak-gry'));
  const r=s.request({':method':'POST',':path':'/sc.game.telemetry.v1.GameTelemetryService/TelemetryStream','content-type':'application/grpc',te:'trailers',authorization:'Bearer '+pass});
  r.on('response',h=>{if(h[':status']!==200)end('brak-gry');else grpc(h)});
  r.on('trailers',grpc);
  r.on('error',()=>end('brak-gry'));r.on('close',()=>end('brak-gry'));
  r.on('data',d=>{
    buf=buf.length?Buffer.concat([buf,d]):d;
    try{
      while(buf.length>=5){
        const n=buf.readUInt32BE(1);if(n>8e6||buf[0])throw Error('ramka');
        if(buf.length<5+n)break;
        const m=decode(buf.subarray(5,5+n),Frame);frame(m);pamietaj(m);buf=buf.subarray(5+n);
      }
    }catch(e){end('blad-danych')}
  });
  r.end(Buffer.alloc(5)); // puste TelemetryStreamRequest
}
connect();
const pamiec=nowaPamiec();
// ---------- nazwy towarów: log zna tylko identyfikator, nazwę podaje Star Citizen Wiki (wysyłany jest sam identyfikator)
const F_TOW=path.join(DATA,'uex','towary.json');let towary={};const pytam={};
try{towary=JSON.parse(fs.readFileSync(F_TOW,'utf8'))}catch{}
async function poznaj(g){
  if(towary[g]||pytam[g]>Date.now()||!/^[0-9a-f-]{36}$/.test(g))return;pytam[g]=Date.now()+6e4;
  try{const r=await fetch('https://api.star-citizen.wiki/api/commodities/'+g,{signal:AbortSignal.timeout(1e4)}),n=(await r.json()).data?.name;
    if(r.ok&&n){towary[g]=String(n).slice(0,60).replace(/,/g,'');fs.mkdirSync(path.dirname(F_TOW),{recursive:true});fs.writeFileSync(F_TOW,JSON.stringify(towary))}}catch{}
}
const nazwij=l=>l&&l.map(e=>{if(!e.guid)return e;if(!towary[e.guid])poznaj(e.guid);return {...e,c:towary[e.guid]||null}});
// ---------- synchronizacja dziennika z logiem gry
async function synchro(){
  let h=logGry.handel();if(!h)return {error:'Nie widzę logu gry. Uruchom grę choć raz przez RSI Launcher i spróbuj ponownie.'};
  const od=Math.min(...Object.values(db).filter(e=>e?.x&&e.t).map(e=>e.t))-6e4;h=h.filter(e=>e.t>=od);
  for(const g of new Set(h.map(e=>e.guid)))await poznaj(g);
  await kupiec.swieze().catch(()=>{});
  h=nazwij(h);const nn=h.filter(e=>!e.c).length;
  if(db['state/ask'])return {error:'Najpierw odpowiedz na pytanie o ostatnią zmianę salda.'};
  const w=synchronizuj(db,h.map(e=>({...e,mie:e.mie||(e.c?kupiec.stacjaPoCenie(e.c,e.kw/e.q,e.typ==='buy'):null)})),Date.now(),live.status==='ok'?live.bal:null);
  if(w){fs.copyFileSync(F_DB,path.join(DATA,'dziennik-przed-synchronizacja.json'));h.forEach(e=>pamiec.uzyte.add(e.id));zapisz(w.db)}
  const p=przyjmij(),S=db['state/main'],r=trasaTeraz();
  return {rev,dopisane:w?.dopisane||0,poprawione:w?.poprawione||0,nieznane:nn,hold:S.hold||0,ladunek:p?.c||null,c:S.hold?r.l[S.step<2?0:1]?.c:null};
}
// towar kupiony, gdy panel miał ustawioną inną trasę, też jest ładunkiem na pokładzie
function przyjmij(){
  if(!kupiec.at)return null;
  const S=db['state/main'],w=naPoklad(db,(c,st,q)=>kupiec.kupiecDla({c,st,q,moje:kupiec.wlasne(db),cel:S.cel,statek:statekTras()}),Date.now(),()=>nazwij(logGry.handel()));
  if(w){zapisz(w.db);console.log(`Ładunek spoza trasy na pokładzie: ${w.q} SCU ${w.c}.`)}
  return w;
}
// po włączeniu panelu transakcje z przerwy dopisują się same
let poStarcie=false;
function synchroPoStarcie(){if(!logGry.handel()&&logGry.stan())return;poStarcie=true;setTimeout(()=>synchro().then(w=>{if(w.dopisane||w.poprawione)console.log(`Synchronizacja z logiem gry: dopisane ${w.dopisane}, poprawione ${w.poprawione}.`)}).catch(e=>console.error('Synchronizacja:',e.message)),3e3)}
setInterval(()=>{
  if(live.status!=='ok'||Date.now()-last>5000)return;
  try{const n=krok(db,live,pamiec,Date.now(),nazwij(logGry.ruchy()));if(n)zapisz(n);if(pamiec.synced&&!poStarcie)synchroPoStarcie()}catch(e){console.error('Automat:',e.message)}
},500);

// ---------- ceny i trasy z UEX (wysyłane są wyłącznie zapytania o ceny, bez danych gracza)
const kupiec=trasy(path.join(DATA,'uex'));
let uexLast=0;
const dopisz=()=>{const n=kupiec.uzupelnij(db);if(n)zapisz(n.next);return n?.nowe||0};
async function ceny(){
  if(Date.now()-uexLast<6e4)return {error:'Ceny można odświeżać raz na minutę.'};
  uexLast=Date.now();await kupiec.swieze(0);return {nowe:dopisz()};
}
let scttLast=0;
async function cenySctt(){
  if(Date.now()-scttLast<6e4)return {error:'SC Trade Tools można odświeżać raz na minutę.'};
  scttLast=Date.now();const w=await kupiec.zSctt();dopisz();return w;
}
const statekTras=()=>db['state/main']?.statek||RAFT;
async function listaTras(q){
  const at=kupiec.at;let blad=false;
  await kupiec.swieze().catch(()=>{blad=true});if(kupiec.at!==at)dopisz();
  const b=Math.min(1e10,Math.max(0,+q.get('budzet')||0)),sys=q.get('system');
  return {at:kupiec.at,zr2:kupiec.zr2,blad,licze:kupiec.mierzy,trasy:kupiec.policz({budzet:b,system:['Stanton','Pyro','Nyx'].includes(sys)?sys:null,auto:q.get('auto')!=='0',zap:db['state/main']?.zap,cel:db['state/main']?.cel,statek:statekTras(),moje:kupiec.wlasne(db),znane:Object.keys(db).filter(k=>k.startsWith('routes/')).map(k=>k.slice(7))})};
}

// ---------- skoki: po sprzedaży panel sam wybiera najlepszy odcinek ze stacji, na której stoi gracz
const naStacji=()=>live.status==='ok'&&Date.now()-last<5000&&/stanton/i.test(live.loc?.h?.[0]||'')?kupiec.stacja(live.loc.h.slice(1)):null;
const trasaTeraz=()=>{const id=db['state/main']?.route;return db['routes/'+id]||{...TRASY[id],id,n:id,ta:TERMINALE[id]?.[0],tb:TERMINALE[id]?.[1]}};
const doWydania=S=>Math.max(0,(S.bal||0)-(S.res||0));
// S.dolot: trasa wybrana z listy najlepszych, na którą gracz leci na pusto; stacje po drodze jej nie zmieniają
const juz=(S,z)=>{const r=trasaTeraz();if(!kupiec.dozwolony(r.tb,S.cel))return false;return S.dolot&&S.dolot===S.route&&!z.ids.includes(r.ta)?kupiec.dozwolony(r.ta,S.cel):z.ids.includes(S.skokZ)};
let planuje=false,planOd=0,odNowa=false; // odNowa: po zmianie statku cel wybiera się od początku
async function plan(){
  const gotowy=()=>{const S=db['state/main'];return S?.tryb==='skoki'&&!S.hold&&!db['state/ask']&&S.bal===live.bal?S:null};
  if(planuje||!gotowy()||Date.now()<planOd)return;
  if(kupiec.at){const z=naStacji();if(!z||juz(db['state/main'],z))return}
  planuje=true;planOd=Date.now()+1e4;
  try{
    await kupiec.swieze().catch(()=>{});
    const S=gotowy(),z=naStacji();if(!S||!z||juz(S,z))return;
    const r=trasaTeraz();
    // cel wybrany ręcznie z tej stacji zostaje
    if(!odNowa&&z.ids.includes(r.ta)&&r.l.length===1&&S.step===0&&kupiec.dozwolony(r.tb,S.cel)&&(S.dolot===S.route||kupiec.zapasOk(r.ta,r.l[0].ic,S.zap,kupiec.wlasne(db),statekTras()))){zapisz({...db,'state/main':{...S,skokZ:z.ids[0],dolot:null}});return}
    const w=kupiec.skoki({ids:z.ids,budzet:doWydania(S),moje:kupiec.wlasne(db),cel:S.cel,zap:S.zap,statek:statekTras()})[0];odNowa=false;if(!w)return;
    const k=kupiec.wybierz(w.id),n=zmienTrase(db,k.trasa,k.ceny,Date.now(),{tryb:'skoki',z:z.ids[0]});if(!n.error)zapisz(n.db);
  }catch(e){console.error('Skoki:',e.message)}finally{planuje=false}
}
setInterval(()=>{if(process.uptime()<8)return; // po starcie najpierw wczytuje się log gry, z niego jest czas załadunku
  try{if(przyjmij())return}catch(e){console.error('Ładunek:',e.message)}const S=db['state/main'];if(S?.dolot&&(S.hold>0||S.dolot!==S.route)){zapisz({...db,'state/main':{...S,dolot:null}});return}
  if(S?.wroc&&S.tryb!=='skoki'&&!S.hold&&!db['state/ask']){naPetle(S.wroc);return}plan()},500);
async function listaSkokow(q){
  const at=kupiec.at;let blad=false;await kupiec.swieze().catch(()=>{blad=true});if(kupiec.at!==at)dopisz();
  const tu=naStacji(),stacje=kupiec.lista(),id=+q.get('z')||0,w=id&&stacje.find(x=>x.id===id),z=w?{ids:[w.id],n:w.n}:id&&kupiec.nazwa(id)?{ids:[id],n:kupiec.nazwa(id)}:tu;
  return {at:kupiec.at,zr2:kupiec.zr2,blad,licze:kupiec.mierzy,z,tu,stacje,skoki:kupiec.skoki({ids:z?.ids,budzet:Math.min(1e10,Math.max(0,+q.get('budzet')||0)),moje:kupiec.wlasne(db),max:20,cel:db['state/main']?.cel,zap:db['state/main']?.zap,statek:statekTras()}),
    naj:kupiec.najlepsze({ids:z?.ids,budzet:Math.min(1e10,Math.max(0,+q.get('budzet')||0)),moje:kupiec.wlasne(db),cel:db['state/main']?.cel,zap:db['state/main']?.zap,statek:statekTras()})};
}
// Statek do liczenia tras: z hangaru, bez ładunku na pokładzie
async function ustawStatek(id){
  const zle=()=>{const s=db['ships/'+id];return !s||s.own==='no'?'Tego statku nie ma w Twoim hangarze.':db['state/main'].hold>0?'Statek zmienisz po sprzedaży ładunku.':db['state/ask']?'Najpierw odpowiedz na pytanie o ostatnią zmianę salda.':''};
  if(zle())return {error:zle()};
  const d=await flota.szczegoly(id).catch(()=>null);
  if(!d)return {error:'Nie udało się pobrać danych tego statku. Spróbuj za minutę.'};
  if(!(d.scu>0))return {error:'Ten statek nie ma ładowni.'};
  if(zle())return {error:zle()};
  zapisz({...db,'state/main':{...db['state/main'],statek:{id,n:db['ships/'+id].name,cap:d.scu,box:d.box||16,qs:d.qs||null,pewny:pewny(d.scu)},skokZ:null,dolot:null}});
  odNowa=true;planOd=0;await plan();return {rev};
}
function ustawTryb(t){
  const S=db['state/main'];
  if(t==='skoki'){
    if(S.tryb!=='skoki'){zapisz({...db,'state/main':{...S,tryb:'skoki',petla:S.wroc||S.route,wroc:null,skokZ:null}});planOd=0;plan()}
    return {rev};
  }
  if(S.tryb!=='skoki')return {rev};
  if(S.route===S.petla){zapisz({...db,'state/main':{...S,tryb:null,wroc:null}});return {rev}}
  // z ładunkiem na pokładzie najpierw kończymy skok, pętla wraca po sprzedaży
  if(S.hold>0){zapisz({...db,'state/main':{...S,tryb:null,wroc:S.petla||'stanton'}});return {rev}}
  return naPetle(S.petla);
}
function naPetle(p){
  const id=db['routes/'+p]||TRASY[p]?p:'stanton',n=zmienTrase(db,{id,...(db['routes/'+id]||{n:id==='pyro'?"Pyro: Ashland – Chawla's Beach":'Stanton: MIC-L1 – HUR-L5'})},{},Date.now());
  if(n.error)return n;zapisz(n.db);return {rev};
}

// ---------- serwer panelu, dostępny tylko z tego komputera
// Strona czyta pliki na bieżąco, a serwer tylko przy starcie. Gdy jego kod jest nowszy niż start, panel prosi o ponowne uruchomienie.
const KOD=()=>Math.max(...fs.readdirSync(DIR).filter(f=>f.endsWith('.mjs')).map(f=>fs.statSync(path.join(DIR,f)).mtimeMs)),kodStart=KOD();
let stT=0,stW=false;const stara=()=>{if(Date.now()-stT>5e3){stT=Date.now();try{stW=KOD()>kodStart}catch{}}return stW};
const HOSTS=new Set([`127.0.0.1:${PORT}`,`localhost:${PORT}`]);
const CSP="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://media.starcitizen.tools; frame-ancestors 'none'";
const send=(res,c,b,t='application/json')=>{res.writeHead(c,{'content-type':t+'; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':CSP});res.end(t==='application/json'?JSON.stringify(b):b)};
const body=req=>new Promise((ok,no)=>{let s='';req.setEncoding('utf8');req.on('data',d=>{s+=d;if(s.length>2e6){no(Error('za duże'));req.destroy()}});req.on('end',()=>{try{ok(JSON.parse(s||'{}'))}catch(e){no(e)}});req.on('error',no)});
const srv=http.createServer(async(req,res)=>{
  try{
    if(!HOSTS.has(req.headers.host))return send(res,403,{error:'host'});
    const u=req.url.split('?')[0];
    if(req.method==='GET'){
      if(u==='/'){
        const h=fs.readFileSync(path.join(DIR,'..','centrum-dowodzenia.html'),'utf8').replace('<body>','<body>\n<script src="/lokalne.js"></script>\n<script src="/zakladki.js"></script>\n<script src="/handel.js"></script>\n<script src="/narzedzia.js"></script>');
        return send(res,200,h,'text/html');
      }
      if(['/lokalne.js','/zakladki.js','/handel.js','/zegar.js'].includes(u))return send(res,200,fs.readFileSync(path.join(DIR,u.slice(1)),'utf8'),'text/javascript');
      if(u==='/narzedzia.js'){ // lista narzędzi ma jedno źródło: panel-narzedzi.html
        const p=fs.readFileSync(path.join(DIR,'..','panel-narzedzi.html'),'utf8'),a=p.indexOf('const C={'),b=p.indexOf('const V=');if(a<0||b<a)throw Error('panel-narzedzi.html');
        return send(res,200,fs.readFileSync(path.join(DIR,'narzedzia.js'),'utf8').replace('/*DANE*/',()=>p.slice(a,b)),'text/javascript');
      }
      if(u==='/centrum-lokalne/tlo.jpg'){res.writeHead(200,{'content-type':'image/jpeg','cache-control':'max-age=86400','x-content-type-options':'nosniff'});return res.end(fs.readFileSync(path.join(DIR,'tlo.jpg')))}
      if(u==='/api/statki')return send(res,200,(await flota.katalog()).map(({id,name,concept})=>({id,name,concept})));
      if(u==='/api/statek'){const s=await flota.szczegoly(new URL(req.url,URL0).searchParams.get('id'));return s?send(res,200,s):send(res,404,{error:'Nie ma tego statku w bazach.'})}
      if(u==='/api/trasy')return send(res,200,await listaTras(new URL(req.url,URL0).searchParams));
      if(u==='/api/skoki')return send(res,200,await listaSkokow(new URL(req.url,URL0).searchParams));
      if(u==='/api/db')return send(res,200,{rev,docs:db});
      if(u==='/api/live')return send(res,200,{stara:stara(),rev,auto:1,stan,log:logGry.stan(),live:live.status==='ok'&&Date.now()-last>5000?{status:'cisza'}:live});
      return send(res,404,{error:'brak'});
    }
    // zapis tylko z własnej strony panelu
    const o=req.headers.origin;
    if(req.method!=='POST'||!o||!HOSTS.has(o.replace('http://',''))||!req.headers['content-type']?.startsWith('application/json'))return send(res,403,{error:'odmowa'});
    const b=await body(req);
    if(u==='/api/db'){
      if(!Array.isArray(b.ops)||!b.ops.every(([p,d])=>/^(state|prices|log|tasks|ships|routes)\/[\w-]{1,60}$/.test(p)&&(d===null||typeof d==='object')))return send(res,400,{error:'dane'});
      if(b.rev!==rev)return send(res,409,{error:'Dane zmieniły się w międzyczasie. Wczytałem nowe, powtórz ostatnią zmianę.'});
      const next={...db};for(const [p,d] of b.ops)d===null?delete next[p]:next[p]=d;
      zapisz(next);return send(res,200,{rev});
    }
    if(u==='/api/odp'){
      const n=odpowiedz(db,b.q??null);if(!n)return send(res,400,{error:'Ta liczba SCU nie pasuje do ładunku.'});
      zapisz(n);return send(res,200,{rev});
    }
    if(u==='/api/trasa'){
      const w=kupiec.wybierz(String(b.id||''));if(!w)return send(res,400,{error:'Tej trasy nie ma już na liście. Odśwież listę.'});
      const n=zmienTrase(db,w.trasa,w.ceny,Date.now(),b.tryb==='skoki'?{tryb:'skoki',z:naStacji()?.ids[0]??null}:{});if(n.error)return send(res,400,n);
      if(b.tryb==='skoki')n.db['state/main'].dolot=naStacji()?.ids.includes(w.trasa.ta)?null:w.trasa.id;
      zapisz(n.db);return send(res,200,{rev});
    }
    if(u==='/api/zapas'){
      if(!ZAPAS.includes(b.zap))return send(res,400,{error:'dane'});
      zapisz({...db,'state/main':{...db['state/main'],zap:b.zap,skokZ:null,dolot:null}});planOd=0;await plan();return send(res,200,{rev});
    }
    if(u==='/api/statek-tras'){const w=await ustawStatek(String(b.id||''));return send(res,w.error?400:200,w)}
    if(u==='/api/cel'){
      if(!CELE.includes(b.cel))return send(res,400,{error:'dane'});
      // obecny cel zostaje, jeśli pasuje do nowego wyboru albo ładunek już jest na pokładzie
      zapisz({...db,'state/main':{...db['state/main'],cel:b.cel,skokZ:null}});planOd=0;await plan();return send(res,200,{rev});
    }
    if(u==='/api/synchro'){const w=await synchro();return send(res,w.error?400:200,w)}
    if(u==='/api/tryb'){const w=ustawTryb(b.tryb);return send(res,w.error?400:200,w)}
    if(u==='/api/haslo'){
      const p=String(b.haslo??'').trim();
      if(p&&!/^[\x20-\x7e]{1,128}$/.test(p))return send(res,400,{error:'To hasło ma niedozwolone znaki.'});
      if(p)fs.writeFileSync(F_PASS,p);else fs.rmSync(F_PASS,{force:true});
      pass=p;live={status:'czeka'};connect();return send(res,200,{ok:true});
    }
    if(u==='/api/sctt')return send(res,200,await cenySctt().catch(e=>{console.error('SC Trade Tools:',e.message);return {error:'SC Trade Tools nie odpowiada. Spróbuj za minutę.'}}));
    if(u==='/api/ceny')return send(res,200,await ceny().catch(()=>({error:'UEX nie odpowiada. Spróbuj za minutę.'})));
    send(res,404,{error:'brak'});
  }catch(e){if(!res.headersSent)send(res,500,{error:'Błąd serwera'});}
});
const otworz=()=>{if(!process.env.CENTRUM_CICHO)exec(`start "" "${URL0}"`)};
srv.on('error',e=>{
  if(e.code==='EADDRINUSE'){console.error(`Port ${PORT} zajmuje inny program albo poprzednie okno centrum. Zamknij je i uruchom ponownie.`);process.exit(1)}
  else{console.error(e.message);process.exit(1)}
});
srv.listen(PORT,'127.0.0.1',()=>{console.log(`Centrum dowodzenia: ${URL0}\nNie zamykaj tego okna podczas gry. Zamknięcie okna wyłącza panel.`);otworz()});
