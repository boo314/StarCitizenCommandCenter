import {czasLad,oplataLad,RAFT} from './trasy.mjs';
// Automatyczne księgowanie zmian salda z telemetrii. Czysta logika: bez sieci i plików.
const MIN=6e4;
// Nazwy miejsc i towarów muszą zgadzać się z tablicą R w centrum-dowodzenia.html
export const TRASY={
 stanton:{a:['MIC-L1','Shallow Frontier'],b:['HUR-L5','High Course'],l:[{c:'Medical Supplies',box:1},{c:'Methane',box:1}]},
 pyro:{a:['Ashland'],b:["Chawla's Beach"],l:[{c:'CK13-GID Seed Blend',box:8},{c:'Elespo',box:2}]}
};
// Red Wind 5.0.0 (SCMDB): [stawka od, do, reputacja]
const RW=[[301250,301250,250],[172250,258250,250],[747000,747000,200],[523000,523000,200],[326500,510500,200],[315000,745250,500],[958250,958250,1000],[795750,795750,1000],[1268250,1691000,2000],[2113750,2113750,4000]];
const PROGI={Rookie:200,Junior:500,Member:950,Experienced:2650,Senior:7400,Master:16600};
// Trasy wybrane z listy są w dokumentach routes/, dwie pierwsze są wbudowane.
const trasa=(db,id)=>db['routes/'+id]||TRASY[id]||TRASY.stanton;
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
const F=n=>Math.round(n).toLocaleString('pl-PL',{useGrouping:'always'});
const CORE=['tryb','route','step','hold','lapStart','lapPL','rep','repMin','rank','statek'];

export function nowaPamiec(){return {synced:false,bal:null,since:0,con:null,seen:0,od:0,uzyte:new Set()}}

// Zwraca nowe dokumenty bazy albo null, gdy nic się nie zmieniło.
// zd = ruchy z logu gry (dziennik-gry.mjs) albo null, gdy logu nie ma
export function krok(db,live,mem,now,zd=null){
  if(live.status!=='ok'||live.gra!==3||live.bal==null)return null;
  if(now-mem.seen>MIN)mem.synced=false; // po dłuższej przerwie nie zgadujemy, skąd różnica
  mem.seen=now;
  if(live.con?.title)mem.con={title:live.con.title.slice(0,100),giver:live.con.giver||'',t:now};
  if(live.bal!==mem.bal){if(!mem.od)mem.od=now;mem.bal=live.bal;mem.since=now;return null}
  if(now-mem.since<1500)return null;
  const S0=db['state/main'],S={...S0},out={...db};
  if(S.bal==null){S.bal=live.bal;mem.synced=true;out['state/main']=S;return out}
  const d=live.bal-S.bal;
  if(!d){mem.synced=true;mem.od=0;return null}
  const wl=mem.synced?zLogu(zd,mem,d):null;
  // log bywa zapisywany z opóźnieniem: zanim zaczniemy zgadywać, dajemy mu chwilę
  if(mem.synced&&zd&&!wl&&!S.expect&&now-mem.since<6000)return null;
  mem.od=0;wl?.ids.forEach(i=>mem.uzyte.add(i));
  const prev=Object.fromEntries(CORE.map(k=>[k,S0[k]??null])),place=live.loc?.h?.at(-1)||'';
  S.bal=live.bal;
  const t=Math.max(now,...Object.keys(db).filter(k=>k.startsWith('log/')).map(k=>db[k].t+1));
  const id=t.toString(36)+Math.random().toString(36).slice(2,6);
  const log=(k,x,extra={})=>{out['log/'+id]={id,t,k,x,v:d,b:live.bal,prev,auto:true,...extra}};
  const done=()=>{out['state/main']=S;return out};
  const gdzie=place?', '+place:'';
  if(!mem.synced){mem.synced=true;log('fix','Zmiana salda poza panelem');return done()}
  if(S.expect){ // ręczny wpis gracza, który wyprzedził zmianę salda
    const e=S.expect;delete S.expect;
    if(e.v===d&&now<e.until)return done();
  }
  const CAP=S.statek?.cap||RAFT.cap,r=trasa(db,S.route),i=S.step<2?0:1,buy=S.step%2===0,p=db['prices/'+S.route]?.['l'+i]||{},c=r.l[i].c;
  const at=k=>{const h=norm((live.loc?.h||[]).slice(1).join(' '));return r[k].some(n=>h.includes(norm(n)))};
  const kup=i===0?'a':'b',sprz=i===0?'b':'a',a=Math.abs(d);
  const ask=out['state/ask'];
  if(wl){
    if(wl.typ==='buy'||wl.typ==='sell'){
      const b=wl.typ==='buy',tu=krotko(place),w={b,c:wl.c,q:wl.q};
      if(wl.c){ // log podał towar: liczy się na trasie także wtedy, gdy część sprzedano na innej stacji
        const k=naTrase(out,S,w);
        if(k){const st=at(k.i===(b?0:1)?'a':'b');S.step=k.step;handel(out,S,{t,id,d,q:wl.q,pr:wl.pr,lad:wl.lad,opl:wl.opl,buy:b,prev,bal:live.bal,miejsce:st?r[k.i===(b?0:1)?'a':'b'][0]:tu||'stacja nieznana',obce:!st})}
        else out['log/'+id]=poza({id,t,b,q:wl.q,c:wl.c,m:tu,opl:wl.opl,v:d,bal:live.bal,prev});
        return done();
      }
      const ref=b?p.buy:p.sell,swoj=at(b?kup:sprz)&&(!ref||Math.abs(wl.pr/ref-1)<.25);
      if(swoj&&(b?wl.q<=CAP-(S.hold||0)&&(buy||S.hold>0):!buy&&wl.q<=S.hold)){handel(out,S,{t,id,d,q:wl.q,pr:wl.pr,lad:wl.lad,opl:wl.opl,buy:b,prev,bal:live.bal,miejsce:r[b?kup:sprz][0]});return done()}
      log(b?'exp':'inc',`${b?'Kupno':'Sprzedaż'} ${F(wl.q)} SCU towaru spoza trasy`+gdzie);return done();
    }
    if(wl.typ!=='job'){log('exp',wl.x+(wl.typ==='claim'?gdzie:''));return done()}
  }
  // zakup, także dokładka do ładunku kupionego przed chwilą
  if(d<0&&(buy||at(kup))){
    const free=CAP-(S.hold||0);
    if(p.buy&&a%p.buy===0&&a/p.buy<=free&&(at(kup)||a/p.buy>=5)){handel(out,S,{t,id,d,q:a/p.buy,buy:true,prev,bal:live.bal,miejsce:r[kup][0]});return done()}
    if(at(kup)&&p.buy&&a>=p.buy*r.l[i].box*.75&&a<=p.buy*free*1.5){pytaj(true,p.buy,free);return done()}
  }
  if(d>0&&!buy&&S.hold>0){
    const full=a/S.hold;
    if(p.sell&&a%p.sell===0&&a/p.sell<=S.hold&&(at(sprz)||a/p.sell>=5)){handel(out,S,{t,id,d,q:a/p.sell,buy:false,prev,bal:live.bal,miejsce:r[sprz][0]});return done()}
    if(at(sprz)){
      if(Number.isInteger(full)&&(!p.sell||Math.abs(full/p.sell-1)<.25)){handel(out,S,{t,id,d,q:S.hold,buy:false,prev,bal:live.bal,miejsce:r[sprz][0]});return done()}
      pytaj(false,p.sell||full,S.hold);return done();
    }
  }
  if(d<0){log('exp','Wydatek'+gdzie);return done()}
  const con=wl?.typ==='job'?{title:wl.x,giver:wl.firma}:mem.con&&now-mem.con.t<15*MIN?mem.con:null, stala=RW.find(x=>x[0]===x[1]&&x[0]===d);
  if(con||stala){
    const rw=stala||(/red ?wind/i.test(con.title+' '+con.giver)?RW.find(x=>d>=x[0]&&d<=x[1]):null),rep=rw?rw[2]:0;
    if(rep){if(S.rep!=null)S.rep+=rep;else S.repMin=(S.repMin??PROGI[S.rank]??0)+rep}
    log('job',(con?'Zlecenie: '+con.title:'Zlecenie Red Wind')+(rep?` (+${rep} rep.)`:''));mem.con=null;
  }else log('inc','Przychód'+gdzie);
  return done();

  function pytaj(b,pr,max){
    // kilka zakupów pod rząd łączy się w jedno pytanie
    const same=ask&&ask.buy===b&&ask.step===S.step&&ask.route===S.route,sum=(same?ask.d:0)+d;
    if(ask&&!same)Object.assign(out,{['log/'+ask.id]:inne(ask)});
    const q=b?Math.max(1,Math.min(max,Math.round(Math.abs(sum)/pr))):max;
    out['state/ask']={id:same?ask.id:id,t:same?ask.t:t,d:sum,q,max,buy:b,c,step:S.step,route:S.route,miejsce:r[b?kup:sprz][0],bal:live.bal,prev:same?ask.prev:prev};
  }
}
// Szacowany koniec automatycznego załadunku lub rozładunku
const lad=l=>{const a=l.filter(e=>e.auto&&e.sk?.length);if(!a.length)return null;
  // partie ładują się jedna po drugiej, więc czasy się sumują
  let k=0;a.sort((x,y)=>x.t-y.t).forEach(e=>{k=Math.max(k,e.t)+czasLad(e.sk)*1e3});return {od:a[0].t,do:Math.round(k)}};
// Kolejna partia w tę samą stronę wydłuża trwające odliczanie, zamiast je zastępować
export const dolicz=(p,l,buy,t)=>{const trwa=p&&p.buy===buy&&p.do>(l?l.od:t);return !l?(trwa?p:null):trwa?{od:p.od,do:p.do+l.do-l.od,buy}:{...l,buy}};
// Szuka w logu ruchu, który tłumaczy zmianę salda o d.
function zLogu(zd,mem,d){
  if(!zd)return null;
  const od=(mem.od||mem.since)-2e4,a=Math.abs(d),w=zd.filter(e=>!mem.uzyte.has(e.id)&&e.t>=od),sum=l=>l.reduce((s,e)=>s+e.kw,0);
  const z=(typ,l,x)=>({typ,x,ids:l.map(e=>e.id),c:l.every(e=>e.c&&e.c===l[0].c)?l[0].c:null});
  if(d<0){
    // najpierw wszystkie zakupy z tej chwili razem, potem sam ostatni
    const b=w.filter(e=>e.typ==='buy');
    for(const l of [b,b.slice(-1)]){const s=sum(l),o=a-s,q=l.reduce((n,e)=>n+e.q,0);if(q&&o>=-2&&o<=Math.max(2e4,s*.1))return {...z('buy',l),lad:lad(l),q:Math.round(q),pr:Math.round(s/q),opl:Math.max(0,Math.round(o))}}
    const i=w.filter(e=>e.typ==='item'||e.typ==='rent');
    for(const l of [i,i.slice(-1)])if(l.length&&Math.abs(sum(l)-a)<=l.length+1)return z('item',l,l.map(e=>(e.typ==='rent'?'Wynajem: ':'Zakup: ')+e.x+(e.ile>1?' × '+e.ile:'')).slice(0,3).join(', ')+(l.length>3?' i inne':'')+(l[0].sklep?', '+l[0].sklep:''));
    const g=zd.find(e=>e.typ==='fine'&&!mem.uzyte.has(e.id)&&e.kw===a);if(g)return z('fine',[g],'Grzywna');
    const c=w.filter(e=>e.typ==='claim');if(c.length)return z('claim',c,'Przyspieszony odbiór statku');
    return null;
  }
  const s=w.filter(e=>e.typ==='sell');
  for(const l of [s,s.slice(-1)]){const k=sum(l),o=k-a,q=l.reduce((n,e)=>n+e.q,0);if(q&&o>=-2&&o<=Math.max(5000,k*.1))return {...z('sell',l),lad:lad(l),q:Math.round(q),pr:Math.round(k/q),opl:Math.max(0,Math.round(o))}}
  const j=zd.filter(e=>e.typ==='job'&&!mem.uzyte.has(e.id)&&e.t>=od-4e4).at(-1);
  return j?{...z('job',[j],j.x||'Zlecenie'),firma:j.firma}:null;
}
const inne=a=>({id:a.id,t:a.t,k:a.d<0?'exp':'inc',x:(a.d<0?'Wydatek, ':'Przychód, ')+a.miejsce,v:a.d,b:a.bal,prev:a.prev,auto:true});

function handel(out,S,{t,id,d,q,buy,prev,bal,miejsce,pr:cena,opl=0,lad=null,obce=false}){
  const i=S.step<2?0:1,key='prices/'+S.route,pp=out[key]||{},pr=cena||Math.round(Math.abs(d)/q),tr=trasa(out,S.route),c=tr.l[i].c,ost=tr.l.length*2-1,e={};
  S.lad=dolicz(S.lad,lad,buy,t);
  // cena z innej stacji niż na trasie nie może zastąpić ceny trasy
  if(!obce)out[key]={...pp,['l'+i]:{...pp['l'+i],...(buy?{buy:pr,buyAt:t}:{sell:pr,sellAt:t})}};
  if(buy){
    if(!S.lapStart||S.step===0){S.lapStart=t;S.lapPL=0}
    S.hold=(S.hold||0)+q;if(S.step%2===0)S.step++;S.lapPL+=d;
  }else{
    S.hold=Math.max(0,S.hold-q);S.lapPL=(S.lapPL||0)+d;
    if(!S.hold){
      if(S.step===ost&&S.lapStart){e.lap={pl:S.lapPL,ms:t-S.lapStart}}
      if(S.step===ost){S.lapStart=null;S.lapPL=0}
      S.step=S.step>=ost?0:S.step+1;
    }
  }
  out['log/'+id]={id,t,k:'trade',x:`${buy?'Kupno':'Sprzedaż'} ${q} SCU ${c}, ${miejsce}${opl?` (w tym opłata ${F(opl)})`:''}`,v:d,b:bal,prev,pp,auto:true,...e};
}

const krotko=m=>String(m||'').match(/^[A-Z]{3}-L\d\b/)?.[0]||String(m||'').replace(/,/g,'');
// Czy transakcja dotyczy towaru z obecnej trasy: zwraca odcinek i krok, w którym trzeba ją zapisać
function naTrase(db,S,{b,c,q}){
  const CAP=S.statek?.cap||RAFT.cap,l=trasa(db,S.route).l,i=S.step<2?0:1,ten=k=>l[k]&&norm(l[k].c)===norm(c);
  if(!b)return S.hold>0&&S.step%2&&ten(i)?{i,step:S.step}:null;
  if(S.hold>0)return ten(i)&&q<=CAP-S.hold?{i,step:S.step}:null;
  const k=[i,1-i].find(ten);return k===undefined||q>CAP?null:{i:k,step:k*2};
}
// handel towarem spoza trasy: liczy się w statystykach towaru, ale nie zmienia kroków trasy
const poza=({id,t,b,q,c,m,opl,v,bal,prev,...r})=>({id,t,k:'trade',x:`${b?'Kupno':'Sprzedaż'} ${q} SCU ${c}, ${m||'stacja nieznana'}${opl?` (w tym opłata ${F(opl)})`:''}`,v,b:bal,prev,auto:true,poza:true,...r});

// Porównuje transakcje z logu gry z dziennikiem: dopisuje brakujące i poprawia te, których panel nie rozpoznał.
// h: [{t,typ,q,kw,c,mie,auto,sk}] od najstarszych, c = nazwa towaru. Zwraca null, gdy nie ma nic do zmiany.
export function synchronizuj(db,h,now,zywe=null){
  const out=structuredClone(db),J=()=>Object.values(out).filter(e=>e?.x&&e.k&&e.t).sort((a,b)=>a.t-b.t),l0=J();if(!l0.length)return null;
  const OKNO=[-1e4,12e4],wOknie=(e,m)=>e.t-m.t>=OKNO[0]&&e.t-m.t<=OKNO[1],uz=new Map(),brak=[];
  let znane=0;
  for(const m of h){
    if(!m.c||m.t<l0[0].t-6e4||m.t>now-6e4)continue;
    const typ=m.typ==='buy'?'Kupno':'Sprzedaż';
    // kilka partii mogło trafić do jednego wpisu, więc liczy się wolna ilość we wpisie
    const e=l0.find(e=>{if(e.k!=='trade'||!wOknie(e,m))return false;const w=e.x.match(/^(Kupno|Sprzedaż) ([\d\s]+) SCU (.+?), /);return w&&w[1]===typ&&norm(w[3])===norm(m.c)&&+w[2].replace(/\s/g,'')-(uz.get(e.id)||0)>=m.q-.5});
    if(e){uz.set(e.id,(uz.get(e.id)||0)+m.q);znane=Math.max(znane,m.t);continue}
    const opl=m.typ==='buy'&&m.auto&&m.sk?.length?oplataLad(m.sk):0,v=m.typ==='buy'?-Math.round(m.kw+opl):Math.round(m.kw);
    const zly=l0.find(e=>(e.k==='inc'||e.k==='exp')&&!uz.has(e.id)&&wOknie(e,m)&&Math.abs(e.v-v)<=Math.max(2,m.typ==='buy'?opl:0));
    if(zly)uz.set(zly.id,1);
    brak.push({...m,opl,v:zly?zly.v:v,zly});
  }
  if(!brak.length)return null;
  let S={...out['state/main']},popr=0,dop=0;
  for(const m of brak){
    const b=m.typ==='buy',id=m.zly?.id||(m.t+1).toString(36)+'s'+Math.random().toString(36).slice(2,6),t=m.zly?.t||m.t+1,l=J(),wcz=l.filter(e=>e.t<t).at(-1),poz=l.find(e=>e.t>t&&e.id!==id);
    let bal=m.zly?.b;
    if(m.zly)popr++;else{
      dop++;bal=(wcz?.b??S.bal??0)+m.v;
      // różnicę salda z czasu bez panelu ujął już wpis zbiorczy, więc oddaje tę kwotę; bez niego saldo jeszcze jej nie zna
      const f=l.find(e=>e.t>t&&e.k==='fix');
      if(f){const n={...f,v:f.v-m.v};if(n.v)out['log/'+f.id]=n;else delete out['log/'+f.id]}
      else if(zywe==null||S.bal!==zywe)S.bal=(S.bal??0)+m.v;
    }
    const biez=m.t>znane,prev=Object.fromEntries(CORE.map(k=>[k,(biez?S:poz?.prev||S)[k]??null])),k=biez?naTrase(out,S,{b,c:m.c,q:m.q}):null,mie=krotko(m.mie);
    if(k){
      const r=trasa(out,S.route),cel=r[k.i===(b?0:1)?'a':'b'],ref=out['prices/'+S.route]?.['l'+k.i]?.[b?'buy':'sell'],st=mie?cel.some(n=>norm(n)===norm(mie)):!!ref&&Math.abs(m.kw/m.q/ref-1)<.02;S.step=k.step; // bez miejsca w logu stację trasy potwierdza cena
      handel(out,S,{t,id,d:m.v,q:m.q,pr:Math.round(m.kw/m.q),opl:m.opl,buy:b,prev,bal,miejsce:st?cel[0]:mie||'stacja nieznana',obce:!st});
      out['log/'+id].zlogu=true;
    }else{
      const r=trasa(out,prev.route),swoj=!biez&&r.l.some(x=>norm(x.c)===norm(m.c));
      out['log/'+id]=poza({id,t,b,q:m.q,c:m.c,m:mie,opl:m.opl,v:m.v,bal,prev,zlogu:true});if(swoj)delete out['log/'+id].poza;
    }
  }
  if(S.lad&&S.lad.do<now)S.lad=null;
  out['state/main']=S;return {db:out,dopisane:dop,poprawione:popr};
}

// Towar kupiony poza trasą i jeszcze niesprzedany trafia na pokład: na obecną trasę, jeśli do niej pasuje,
// a jeśli nie, na skok do kupca, którego poda znajdz(towar, stacja, ilość) → {trasa, ceny} albo null.
// h: funkcja zwracająca ruchy z logu gry, potrzebna tylko do czasu załadunku. Zwraca null, gdy nie ma czego przyjąć.
export function naPoklad(db,znajdz,now,h=null){
  const S0=db['state/main'];if(!S0||S0.hold>0||S0.step%2||db['state/ask'])return null;
  const otw={};
  for(const e of Object.values(db).filter(e=>e?.k==='trade'&&e.x).sort((a,b)=>a.t-b.t)){
    const w=e.x.match(/^(Kupno|Sprzedaż) ([\d\s]+) SCU (.+?), (.+?)(?: \(w tym opłata ([\d\s]+)\))?$/);if(!w)continue;
    const n=s=>+String(s||0).replace(/\s/g,''),k=norm(w[3]),q=n(w[2]);
    if(w[1]==='Kupno'){if(e.poza)(otw[k]??=[]).push({e,q,c:w[3],st:w[4],opl:n(w[5])});continue}
    let r=q;for(const x of otw[k]||[]){const m=Math.min(r,x.zost??x.q);x.zost=(x.zost??x.q)-m;r-=m}
    if(otw[k])otw[k]=otw[k].filter(x=>(x.zost??x.q)>0);
  }
  // po kilku godzinach nie wiadomo, czy ładunek jeszcze istnieje
  const l=Object.values(otw).map(l=>l.filter(x=>now-x.e.t<6*36e5)).filter(l=>l.length).sort((a,b)=>b.at(-1).e.t-a.at(-1).e.t)[0];if(!l)return null;
  const {c,st}=l.at(-1),zost=l.reduce((s,x)=>s+(x.zost??x.q),0),q=l.reduce((s,x)=>s+x.q,0);
  if(zost>(S0.statek?.cap||RAFT.cap))return null;
  const cur=S0.step<2?0:1,noga=(r,tu)=>[cur,1-cur].find(i=>r.l[i]&&norm(r.l[i].c)===norm(c)&&(!tu||r[i?'b':'a'].some(n=>norm(n)===norm(st))));
  let out={...db},i=noga(trasa(db,S0.route),true);
  if(i===undefined){
    const w=znajdz(c,st,zost);
    if(w){const sk=S0.tryb==='skoki',n=zmienTrase(db,w.trasa,w.ceny,now,sk?{tryb:'skoki'}:{});if(n.error)return null;
      out=n.db;if(!sk&&w.trasa.id!==S0.route)out['state/main']={...out['state/main'],wroc:S0.route};i=0}
    else if((i=noga(trasa(db,S0.route),false))===undefined)return null;
  }
  const S={...out['state/main']},key='prices/'+S.route,pp=out[key]||{};
  if(!S.lapStart||i===0){S.lapStart=l[0].e.t;S.lapPL=0}
  let hold=0;
  for(const {e,q} of l){const n={...e,pp,prev:{...e.prev,tryb:S.tryb??null,route:S.route,step:i*2+(hold?1:0),hold,lapStart:hold||i?S.lapStart:null,lapPL:S.lapPL||0}};delete n.poza;out['log/'+e.id]=n;hold+=q;S.lapPL=(S.lapPL||0)+e.v}
  // część mogła już zostać sprzedana poza trasą: jej przychód należy do tego samego okrążenia
  if(zost<q)for(const e of Object.values(out).filter(e=>e?.k==='trade'&&e.poza&&e.t>l[0].e.t&&e.x.startsWith('Sprzedaż')&&norm(e.x).includes('scu'+norm(c)))){const n={...e,prev:{...e.prev,route:S.route}};delete n.poza;out['log/'+e.id]=n;S.lapPL+=e.v}
  S.step=i*2+1;S.hold=zost;S.dolot=null;
  const o=l.at(-1),pr=Math.round((Math.abs(o.e.v)-o.opl)/o.q);if(pr>0)out[key]={...pp,['l'+i]:{...pp['l'+i],buy:pr,buyAt:o.e.t}};
  const cz=lad((h?.()||[]).filter(m=>m.typ==='buy'&&m.c&&norm(m.c)===norm(c)&&l.some(x=>x.e.t-m.t>-1e4&&x.e.t-m.t<12e4)));if(cz)S.lad=dolicz(S.lad,cz,true,o.e.t);
  out['state/main']=S;return {db:out,q:zost,c};
}

// Odpowiedź gracza na pytanie o ilość: q = liczba SCU, null = to nie był handel
export function odpowiedz(db,q){
  const a=db['state/ask'];if(!a)return null;
  const out={...db},S={...db['state/main']};delete out['state/ask'];
  if(q==null||S.step!==a.step||S.route!==a.route){out['log/'+a.id]=inne(a);return out}
  if(!Number.isInteger(q)||q<1||q>a.max||(!a.buy&&q>S.hold))return null;
  handel(out,S,{t:a.t,id:a.id,d:a.d,q,buy:a.buy,prev:a.prev,bal:a.bal,miejsce:a.miejsce});
  out['state/main']=S;return out;
}

// Zmiana trasy: dozwolona bez ładunku i bez otwartego pytania. Rozpoczęte okrążenie zostaje zamknięte we wpisie.
// o: {tryb:'skoki', z: stacja}, w trybie skoków zmiana celu nie zaśmieca dziennika
export function zmienTrase(db,trasa,ceny,now,o={}){
  const tryb={tryb:o.tryb||null,wroc:null,...(o.z!==undefined?{skokZ:o.z}:{})};
  const S={...db['state/main']},out={...db};
  if(S.route===trasa.id&&S.step===0){out['state/main']={...S,...tryb};return {db:out}}
  if(S.hold>0)return {error:'Najpierw sprzedaj ładunek z obecnej trasy.'};
  if(db['state/ask'])return {error:'Najpierw odpowiedz na pytanie o ostatnią zmianę salda.'};
  const id=now.toString(36)+Math.random().toString(36).slice(2,6),prev=Object.fromEntries(CORE.map(k=>[k,S[k]??null]));
  if(!TRASY[trasa.id])out['routes/'+trasa.id]=trasa;
  const st=out['prices/'+trasa.id]||{},n={...st};
  for(const k of Object.keys(ceny)){const a=st[k]||{},b=ceny[k];n[k]={...a,...((b.buyAt||0)>=(a.buyAt||0)?{buy:b.buy,buyAt:b.buyAt,stock:b.stock}:{}),...((b.sellAt||0)>=(a.sellAt||0)?{sell:b.sell,sellAt:b.sellAt}:{}),...(b.stockAt?{stock:b.stock,stockAt:b.stockAt}:{}),...(b.demAt?{dem:b.dem,mag:b.mag,poj:b.poj,demAt:b.demAt}:{})}}
  out['prices/'+trasa.id]=n;
  const lap=S.lapStart&&S.lapPL?{lap:{pl:S.lapPL,ms:now-S.lapStart}}:null;
  if(!o.tryb||lap)out['log/'+id]={id,t:now,k:'skip',x:'Zmiana trasy na: '+trasa.n,v:0,b:S.bal,prev,auto:true,...lap};
  Object.assign(S,{route:trasa.id,step:0,hold:0,lapStart:null,lapPL:0,lad:S.lad&&!S.lad.buy&&S.lad.do>now?S.lad:null},tryb);out['state/main']=S;
  return {db:out};
}
