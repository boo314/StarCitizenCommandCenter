// Katalog statków i ich szczegóły z Wiki API i UEX. Telemetria nie jest tu wysyłana: rozpoznawanie statku odbywa się lokalnie.
import fs from 'node:fs';
import path from 'node:path';
const W='https://api.star-citizen.wiki/api/v3/vehicles', U='https://api.uexcorp.space/2.0/', DZIEN=864e5;
// Największa skrzynia widziana w grze, gdy baza podaje mniejszą (zakup gracza 23.12.2026: 6 × 32 SCU)
const SKRZYNIA={ARGO_RAFT:32};
const n=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const get=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(25e3)});if(!r.ok)throw Error(u+' '+r.status);return r.json()};

export function statki(dir){
  fs.mkdirSync(dir,{recursive:true});
  const F=path.join(dir,'katalog.json');let kat=null,trwa=null;
  const cache=(f,max)=>{try{const s=fs.statSync(f);if(Date.now()-s.mtimeMs<max)return JSON.parse(fs.readFileSync(f,'utf8'))}catch{}return null};
  async function pobierz(){
    const [p1,uex]=await Promise.all([get(W+'?page=1'),get(U+'vehicles')]),w=[...p1.data],last=Math.min(20,p1.meta.last_page);
    for(let i=2;i<=last;i+=3)for(const r of await Promise.all([i,i+1,i+2].filter(x=>x<=last).map(x=>get(W+'?page='+x))))w.push(...r.data);
    const m=new Map(),used=new Set();
    // kilka klas może mieć tę samą nazwę (np. egzemplarze wystawowe): zostaje najkrótsza, reszta to aliasy
    for(const x of w.sort((a,b)=>(a.class_name||'zzz').length-(b.class_name||'zzz').length)){
      const name=x.game_name||x.name,k=n(name);if(!k)continue;
      if(m.has(k)){if(x.class_name)m.get(k).alt.push(x.class_name);continue}
      const u=uex.data.find(v=>v.uuid&&v.uuid===x.uuid)||uex.data.find(v=>n(v.name_full)===k||n(v.name)===n(x.name));
      if(u)used.add(u.id);
      m.set(k,{id:x.class_name||'uex-'+(u?.id??k),cls:x.class_name||null,alt:[],ref:x.uuid||x.slug,name,uex:u?.id??null});
    }
    for(const u of uex.data)if(!used.has(u.id)&&!m.has(n(u.name_full)))m.set(n(u.name_full),{id:'uex-'+u.id,cls:null,alt:[],ref:null,name:u.name_full,uex:u.id,concept:!!u.is_concept});
    const out=[...m.values()].filter(x=>/^[\w-]{1,60}$/.test(x.id)).sort((a,b)=>a.name.localeCompare(b.name));
    fs.writeFileSync(F,JSON.stringify(out));return out;
  }
  const katalog=()=>kat?Promise.resolve(kat):trwa??=(async()=>{
    kat=cache(F,7*DZIEN);
    if(!kat)try{kat=await pobierz()}catch(e){kat=cache(F,1/0);if(!kat)throw e}
    return kat;
  })().finally(()=>{trwa=null});
  function rozpoznaj(v){
    if(!v)return null;
    const c=(v.cls||'').toLowerCase(),pas=kat||[];
    const dl=x=>Math.max(0,...[x.cls,...x.alt].filter(Boolean).map(k=>k.toLowerCase()).filter(k=>c===k||c.startsWith(k+'_')).map(k=>k.length));
    const e=pas.find(x=>[x.cls,...x.alt].some(k=>k&&k.toLowerCase()===c))||pas.find(x=>n(x.name)===n(v.name))||pas.filter(x=>dl(x)).sort((a,b)=>dl(b)-dl(a))[0];
    return e?{id:e.id,name:e.name}:/^\w{1,60}$/.test(v.cls||'')?{id:v.cls,name:v.name||v.cls}:null;
  }
  const TYPY=new Set(['Shield','PowerPlant','Cooler','QuantumDrive','JumpDrive','Radar','LifeSupportGenerator','WeaponGun','MissileLauncher','Missile','TractorBeam','WeaponMining','SalvageHead','WeaponDefensive','EMP','QuantumInterdictionGenerator']);
  function czesci(ports){
    const m=new Map(),go=ps=>{for(const p of ps||[]){
      const e=p.equipped_item;
      if(e&&TYPY.has(e.type)&&e.name&&!e.name.includes('PLACEHOLDER')){const k=[e.type,e.name,e.size].join('|'),o=m.get(k)||{type:e.type,name:e.name,size:e.size??null,grade:e.grade??null,cls:e.class??null,n:0};o.n++;m.set(k,o)}
      go(p.ports);
    }};go(ports);return [...m.values()];
  }
  async function szczegoly(id){
    const e=(await katalog()).find(x=>x.id===id);if(!e)return null;
    const f=path.join(dir,id+'.json'),c=cache(f,DZIEN);if(c&&'qs' in c)return c;
    const [w,u,r,b]=await Promise.all([e.ref?get(`${W}/${encodeURIComponent(e.ref)}`).then(j=>j.data).catch(()=>null):null,
      ...(e.uex?[get(U+'vehicles?id='+e.uex).then(j=>j.data?.find?.(x=>x.id===e.uex)),get(U+'vehicles_rentals_prices?id_vehicle='+e.uex).then(j=>j.data),get(U+'vehicles_purchases_prices?id_vehicle='+e.uex).then(j=>j.data)].map(p=>p.catch(()=>null)):[null,null,null])]);
    if(!w&&!u){const s=cache(f,1/0);if(s)return s;throw Error('brak danych')}
    const ceny=(a,k)=>(a||[]).filter(x=>x[k]>0).map(x=>({p:x[k],m:x.city_name||x.space_station_name||x.outpost_name||x.terminal_name||'',s:x.star_system_name||'',v:x.game_version||'',t:x.date_modified*1e3})).sort((x,y)=>x.p-y.p).slice(0,4);
    const im=w?.images?.[0];
    const o={id,name:e.name,man:w?.manufacturer?.name||u?.company_name||'',role:w?.role||'',size:w?.size_class??null,
      scu:w?.cargo_capacity??u?.scu??null,box:SKRZYNIA[id]??w?.cargo_limits?.max_scu_box??null,qs:w?.quantum?.quantum_speed??null,crew:w?.crew?[w.crew.min,w.crew.max]:u?.crew?[u.crew,u.crew]:null,
      dim:w?.dimension?.length?[w.dimension.length,w.dimension.width,w.dimension.height]:u?.length?[u.length,u.width,u.height]:null,
      mass:w?.mass_total??u?.mass??null,hull:w?.health??null,shield:w?.shield?.hp??null,scm:w?.speed?.scm??null,max:w?.speed?.max??null,
      range:w?.quantum?.quantum_range??null,claim:w?.insurance?.claim_time??null,exp:w?.insurance?.expedite_time??null,expc:w?.insurance?.expedite_cost??null,
      pad:u?.pad_type||null,parts:w?czesci(w.ports):[],rent:ceny(r,'price_rent'),buy:ceny(b,'price_buy'),
      img:im?.thumbnail_url?.startsWith('https://media.starcitizen.tools/')?im.thumbnail_url:null,
      ver:w?.version?.split('-')[0]||u?.game_version||null,uver:u?.game_version||null,concept:!!u?.is_concept,wiki:w?.web_url?.startsWith('https://api.star-citizen.wiki/')?w.web_url:null};
    fs.writeFileSync(f,JSON.stringify(o));return o;
  }
  return {katalog,rozpoznaj,szczegoly};
}
