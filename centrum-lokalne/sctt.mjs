// Drugie źródło cen i zapasów: zgłoszenia graczy z SC Trade Tools (publiczne API bez tokenu, bez danych gracza w zapytaniu).
// Dane są niefiltrowane i pochodzą z odczytu ekranu, więc zdarza się dodatkowa cyfra (83 500 zamiast 3 500).
// Dlatego zgłoszenie tylko odświeża ofertę znaną z UEX: musi być nowsze, a jego cena może różnić się najwyżej o 10%.
import fs from 'node:fs';
import path from 'node:path';
const URL0='https://sc-trade.tools/api/crowdsource/commodity-listings',DNI=7*864e5,MAX=40;
const nm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');

export function sctt(dir){
  const F=path.join(dir,'sctt.json');let m={at:0,L:[]};
  try{const x=JSON.parse(fs.readFileSync(F,'utf8'));if(Array.isArray(x.L))m=x}catch{}
  async function pobierz(){
    // kolejne pobrania biorą tylko nowe zgłoszenia, z zapasem na godzinną pamięć po stronie serwisu
    const teraz=Date.now(),od=new Date(Math.max(teraz-DNI,m.at-3*36e5)).toISOString(),nowe=[];
    for(let p=0,n=1;p<n&&p<MAX;p++){
      if(p)await new Promise(r=>setTimeout(r,300));
      const r=await fetch(`${URL0}?page=${p}&submitedAtOrAfter=${encodeURIComponent(od)}`,{signal:AbortSignal.timeout(15e3)});if(!r.ok)throw Error('SC Trade Tools '+r.status);
      const j=await r.json();if(!Array.isArray(j.content))throw Error('SC Trade Tools');
      n=j.page?.totalPages||1;for(const x of j.content)nowe.push({l:x.location,k:x.transaction==='SELLS',c:x.commodity,p:+x.price,q:x.quantity,s:x.saturation,t:Date.parse(x.timestamp)});
    }
    const w=new Map();for(const x of [...m.L,...nowe])if(x.t>teraz-DNI&&x.t<=teraz+6e5){const k=[x.l,x.k,x.c].join('|');if(!(w.get(k)?.t>x.t))w.set(k,x)}
    m={at:teraz,L:[...w.values()]};fs.writeFileSync(F+'.tmp',JSON.stringify(m));fs.renameSync(F+'.tmp',F);
  }
  // nakłada nowsze zgłoszenia na oferty z UEX i zwraca, ile ich użyto
  function naloz(d){
    const T=Object.values(d.T),C=Object.fromEntries(Object.entries(d.C).map(([i,c])=>[nm(c.n),+i])),P=new Map(d.P.map(p=>[p.t+'-'+p.c,p])),mj={};
    const miejsce=l=>{
      const cz=l.split(' > '),s=cz[0].toLowerCase(),n=nm(cz.at(-1)),w=[];
      for(const t of T)if(t.sys.toLowerCase()===s)for(const x of [...t.nazwy,t.pelna]){const k=nm(x.replace(/\(.*\)/,''));if(k&&(k===n||(k.length>4&&n.includes(k))||(n.length>4&&k.includes(n))))w.push([k===n?1e3:k.length,t.id])}
      const g=Math.max(...w.map(x=>x[0]));return [...new Set(w.filter(x=>x[0]===g).map(x=>x[1]))];
    };
    let uzyte=0,odrzucone=0;
    for(const x of m.L){
      const c=C[nm(x.c)];if(!c||!(x.p>0)||x.q==null)continue;
      const of=(mj[x.l]??=miejsce(x.l)).map(t=>P.get(t+'-'+c)).filter(p=>p&&(x.k?p.k:p.s));
      if(of.length!==1)continue; // w miastach z dwoma terminalami nie wiadomo, o który chodzi
      const p=of[0];if(p.k&&p.s||x.t<=p.at)continue;
      const stara=x.k?p.k:p.s;if(Math.abs(x.p/stara-1)>.1){odrzucone++;continue}
      p.at=x.t;p.zr='sctt';uzyte++;
      // duży zapas przy niskim wskaźniku zapełnienia wygląda na błąd odczytu: zostaje mniejsza liczba
      if(x.k){p.k=x.p;p.z=x.s<.5?Math.min(x.q,p.z):x.q}
      else{p.s=x.p;p.m=x.q;p.ss=1+Math.round((x.s||0)*6)}
    }
    return {uzyte,odrzucone,razem:m.L.length};
  }
  return {pobierz,naloz,get at(){return m.at},get najnowsze(){return m.L.reduce((a,x)=>Math.max(a,x.t),0)}};
}
