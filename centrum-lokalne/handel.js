// Zakładka „Handel” w wersji lokalnej: etapy obecnej trasy oraz wysuwane panele z trasami (lewa) i statystykami (prawa).
addEventListener('DOMContentLoaded',()=>{
const C=window.centrumLokal,H=C.H,$=i=>document.getElementById(i);if(!H)return;
const {E,F,R}=H,last={},set=(id,h)=>{if(last[id]!==h){last[id]=h;$(id).innerHTML=h}};
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]/g,'');
const min=s=>s==null?'brak danych':s<90?Math.round(s)+' s':s<3600?Math.round(s/60)+' min':Math.floor(s/3600)+' h '+Math.round(s%3600/60)+' min';
const zegar=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const wiek=t=>{const h=(Date.now()-t)/36e5;return h<1?'przed chwilą':h<48?Math.round(h)+' h temu':Math.round(h/24)+' dni temu'};
const zn=n=>(n>0?'+':n<0?'−':'')+F(Math.abs(n));

const st=document.createElement('style');st.textContent=`
.head label[for=route]{display:none}#steps,#age{display:none}
#ob{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px 32px;align-items:end;margin-bottom:18px}#ob h2{margin:2px 0 8px;font-size:clamp(24px,3vw,32px);line-height:1.1}
#okr{display:flex;flex-wrap:wrap;gap:10px 32px;margin:0;font-variant-numeric:tabular-nums}#okr dt{color:var(--dim);font-size:15px}#okr dd{margin:0;font-size:21px;font-weight:600;line-height:1.2}#okr div:first-child dd{font-size:32px;font-weight:700;line-height:1;color:var(--coral)}
#now .grid{border:1px solid var(--coral);border-radius:12px;background:radial-gradient(120% 160% at 0 0,#ff8f6b2e,#0000 55%),linear-gradient(180deg,#18244a,#0c1430);padding:20px 22px;gap:18px 36px;align-items:center;margin-bottom:18px}
#uwz:empty,#ilu:empty,#ladn:empty{display:none}#odc{display:grid;gap:14px}
.od2{container:karty/inline-size;border:1px solid var(--line);border-radius:12px;background:linear-gradient(180deg,#121c3d,#0c1430);overflow:hidden}.od2.pot{opacity:.78}.od2.akt{border-color:#7d95d0}
.kro{list-style:none;margin:0;padding:16px 18px 12px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));text-align:center;font-size:15px;line-height:1.25;color:var(--dim)}.kro li{position:relative}.kro li+li::before{content:'';position:absolute;top:18px;right:calc(50% + 24px);width:calc(100% - 48px);height:2px;background:var(--line)}
.kro i{display:grid;place-items:center;width:38px;height:38px;margin:0 auto 6px;border:2px solid var(--line);border-radius:50%;background:#0a1126}.kro svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.kro .d i{background:#1c4a4f;border-color:var(--cyan);color:var(--cyan)}.kro li.d+li::before{background:var(--cyan)}.kro .c{color:var(--ink);font-weight:700}.kro .c i{background:var(--coral);border-color:var(--coral);color:var(--dark);box-shadow:0 0 0 5px #ff8f6b33}
#now>#tryb{display:flex;gap:6px;background:none;border:0;border-radius:0;padding:0}
#tryb button{flex:0 1 300px;display:block;text-align:left;padding:12px 20px 14px;border:1px solid #7d95d052;border-bottom:0;border-radius:12px 12px 0 0;background:#0a1126b0;color:var(--dim);font-size:20px;font-weight:600;line-height:1.25}#tryb small{display:block;font-size:14px;font-weight:400;color:var(--dim)}
#tryb button:hover{background:var(--up)}#tryb button[aria-selected=true]{background:#080e20;color:var(--ink);box-shadow:inset 0 4px var(--coral);position:relative;margin-bottom:-1px;z-index:1}
#now>#tresc{background:#080e20;border-radius:0 12px 12px 12px}#trs{margin:0 0 14px}#trs:empty{display:none}
#sta{display:flex;flex-wrap:wrap;align-items:end;gap:10px 18px;border-bottom:1px solid var(--line);padding-bottom:18px;margin-bottom:20px}#sta label{flex:0 1 340px}#sta p{margin:0;color:var(--dim);font-size:15px;padding-bottom:9px}#sta .warn{color:inherit;flex-basis:100%;padding:0}#sta .warn:empty{display:none}#sta a{color:var(--cyan)}
#skok{border-top:1px solid var(--line);margin-top:30px;padding-top:26px}
@media(max-width:560px){#tryb button{flex:1 1 0;padding:10px 12px 12px;font-size:17px}#tryb small{display:none}#now>#tresc{border-radius:0 0 12px 12px}}
#skok .flt{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,300px));gap:12px 18px;margin:14px 0 6px}#skok h2{margin:0 0 4px}
#skw{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}#skw button[aria-pressed=true]{background:var(--coral);border-color:var(--coral);color:var(--dark)}#skp{margin:10px 0 0}#skp:empty{display:none}#skp b{font-weight:700}
#ile{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0}#ile div{background:#080e2099;border:1px solid var(--line);border-radius:10px;padding:10px 14px}#ile dt{color:var(--dim);font-size:14px}#ile dd{margin:0;font-size:20px;font-weight:600;line-height:1.2;font-variant-numeric:tabular-nums}#ile div:nth-child(-n+2) dd{font-size:28px;font-weight:700}#ile small{display:block;font-size:13px;font-weight:400;color:var(--dim)}#ilu{margin:12px 0 0;font-size:15px}#pom{margin-top:14px}
.figs{background:var(--pan);border:1px solid #7d95d052;border-radius:12px;padding:16px clamp(16px,2.4vw,32px)}@media(max-width:860px){#tim{grid-column:span 2}}
#tim dd{font-size:clamp(34px,5vw,48px);font-weight:700;line-height:1.05;font-variant-numeric:tabular-nums}#tim dd.nic{font-size:24px;font-weight:600;line-height:1.2}#tim i{display:block;height:4px;margin-top:8px;border-radius:2px;background:linear-gradient(var(--coral),var(--coral)) 0/var(--p,0%) 100% no-repeat #34456f}#tim i[hidden]{display:none}#dzw{display:inline-flex;gap:7px;min-height:32px;margin:10px 0 0;padding:3px 10px;border-width:1px;font-size:14px;color:var(--dim)}#dzw svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#dzw.gra{color:var(--cyan)}#dzw.czeka{color:#1d1200;background:#ffb52e;border-color:#ffb52e}
.pas{display:block;height:8px;border-radius:4px;margin:6px 0;background:linear-gradient(#8fa3d6,#8fa3d6) 0/var(--p) 100% no-repeat #22304f}
#teraz{font-size:17px;font-weight:600;line-height:1.35;color:#ffc2ab;margin:0 0 6px}
#trasy .flt{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px 18px;align-items:end;margin:16px 0 6px}
#trasy .flt .cz{display:flex;gap:10px;align-items:center;min-height:46px;color:var(--ink);font-size:16px}#trasy .cz input{width:22px;height:22px;margin:0;flex:none;accent-color:var(--coral)}
#trl,#skl{container:karty/inline-size}
.tr{border:1px solid var(--line);border-radius:12px;background:linear-gradient(180deg,#121c3d,#0c1430);margin-top:16px;overflow:hidden}.tr.moja{border-color:var(--coral)}
.tr .tg{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;padding:16px 18px 0}.tr h3{margin:0 auto 0 0;font-size:22px;line-height:1.2}
.plk{display:inline-flex;gap:6px;align-items:center;border-radius:99px;padding:3px 11px;font-size:14px;line-height:1.35;border:1px solid var(--line);color:var(--dim)}.plk svg{width:15px;height:15px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.plk.ok{color:#8ce6ba;border-color:#3b8566;background:#10302b}.plk.zle{color:#1d1200;background:#ffb52e;border-color:#ffb52e;font-weight:700}.plk.tu{color:var(--cyan);border-color:#3c7f8c}
.tr .st{display:grid;grid-template-columns:1.35fr 1.25fr 1fr 1fr;gap:10px 18px;padding:12px 18px 14px;margin:0}.st dt{font-size:14px;color:var(--dim)}.st dd{margin:0;font-size:19px;font-weight:600;line-height:1.2;white-space:nowrap;font-variant-numeric:tabular-nums}.st div:first-child dd{font-size:28px;font-weight:700;line-height:1;color:var(--coral)}
.ng{display:grid;grid-template-columns:minmax(0,1fr) minmax(130px,.8fr) minmax(0,1fr);gap:8px 20px;padding:14px 18px;border-top:1px solid var(--line);background:#080e2066}
.ng>div{display:flex;flex-direction:column;gap:5px;align-items:flex-start;font-size:15px;color:var(--dim)}.ng .do{align-items:flex-end;text-align:right}.ng b{color:var(--ink);font-size:17px;line-height:1.25}.ng strong{color:var(--ink);font-size:17px;font-variant-numeric:tabular-nums}.ng small{font-size:13px;line-height:1.35}
.ng .ln{align-items:center;text-align:center;justify-content:center}.ln i{display:block;position:relative;width:calc(100% - 12px);height:12px;margin-right:12px;background:linear-gradient(90deg,var(--cyan) var(--q),#33446f var(--q));-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(100%/12 - 3px),#0000 0 calc(100%/12));mask:repeating-linear-gradient(90deg,#000 0 calc(100%/12 - 3px),#0000 0 calc(100%/12))}
.ln span{display:flex;gap:8px;align-items:center}.ln span::after{content:'';border:5px solid #0000;border-left:8px solid var(--cyan);margin-right:-5px}
.tr footer{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;padding:12px 18px;border-top:1px solid var(--line);font-size:15px;color:var(--dim)}.tr footer p{margin:0;flex:1 1 240px}.tr footer p b{color:var(--ink);font-weight:600}.tr footer button{min-width:120px}
@container karty (max-width:560px){.tr .st{grid-template-columns:repeat(2,minmax(0,1fr))}.ng{grid-template-columns:repeat(2,minmax(0,1fr))}.ng .ln{grid-column:1/-1;order:-1}.tr footer button{width:100%}.plk{border-radius:12px;padding-inline:9px}}
#uwz{margin:14px 0 0}#uwz .plk{border-radius:8px;padding:8px 14px;font-size:16px}
#trk{min-height:26px;margin-top:10px}
#ssu{display:grid;grid-template-columns:minmax(0,1.5fr) repeat(2,minmax(0,1fr));gap:12px}#ssu>div{border:1px solid var(--line);border-radius:12px;background:linear-gradient(180deg,#18244a,#0c1430);padding:14px 18px;font-size:15px;line-height:1.35;color:var(--dim)}#ssu b{display:block;font-size:26px;line-height:1.15;color:var(--ink);font-variant-numeric:tabular-nums;white-space:nowrap}
#ssu>.sx1{grid-row:span 2;display:flex;flex-direction:column;justify-content:center;border-color:var(--coral);background:radial-gradient(120% 160% at 0 0,#ff8f6b2e,#0000 55%),linear-gradient(180deg,#18244a,#0c1430)}#ssu>.sx1 b{font-size:clamp(34px,5vw,46px);line-height:1.05;color:var(--coral);margin:4px 0}
#staty h3{display:flex;gap:9px;align-items:center}#staty h3 svg{width:21px;height:21px;flex:none;fill:none;stroke:var(--cyan);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#stt{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}#stt button{gap:8px;border-width:1px;border-radius:99px;padding:6px 18px;color:var(--dim);font-weight:600}#stt svg{width:19px;height:19px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#stt button[aria-selected=true]{background:var(--coral);border-color:var(--coral);color:var(--dark)}
.sxt{display:grid;gap:12px}.sxt>div,.sxg>div{border:1px solid var(--line);border-radius:12px;background:linear-gradient(180deg,#121c3d,#0c1430);padding:14px 18px}
.sxn{display:flex;gap:6px 16px;align-items:baseline;justify-content:space-between}.sxn h4{margin:0;font-size:19px;line-height:1.25}.sxn b{font-size:22px;line-height:1.2;white-space:nowrap;font-variant-numeric:tabular-nums}
.sxb{height:10px;margin:9px 0 11px;border-radius:0 4px 4px 0;background:linear-gradient(var(--cyan),var(--cyan)) 0/var(--q) 100% no-repeat #22304f}.sxb.strata{background-image:linear-gradient(#ffb52e,#ffb52e)}
.sxc{display:flex;flex-wrap:wrap;gap:4px 24px;font-size:15px;color:var(--dim)}.sxc strong{color:var(--ink);font-variant-numeric:tabular-nums}
.sxg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr));gap:12px}.sxg .ce{display:flex;align-items:center;gap:12px;margin:12px 0;font-size:14px;line-height:1.3;color:var(--dim)}.sxg .ce strong{display:block;font-size:20px;color:var(--ink);font-variant-numeric:tabular-nums}.sxg .ce svg{width:22px;height:22px;flex:none;fill:none;stroke:var(--cyan);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.sxg i{display:block;height:10px;margin-bottom:5px;background:linear-gradient(90deg,var(--cyan) var(--q),#33446f var(--q));-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(100%/12 - 3px),#0000 0 calc(100%/12));mask:repeating-linear-gradient(90deg,#000 0 calc(100%/12 - 3px),#0000 0 calc(100%/12))}.sxg small{font-size:14px;white-space:nowrap;color:var(--dim)}
.sxo{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:12px;background:linear-gradient(180deg,#121c3d,#0c1430)}.sxo li{display:grid;grid-template-columns:104px minmax(0,1fr) auto 70px 104px;gap:4px 14px;align-items:center;padding:12px 18px;font-size:15px;color:var(--dim)}.sxo li+li{border-top:1px solid var(--line)}.sxo b{color:var(--ink);font-size:17px}.sxo b:last-child{text-align:right;font-size:19px;font-variant-numeric:tabular-nums}.sxo span:nth-of-type(3){text-align:right}
@container szuf (max-width:600px){#ssu{grid-template-columns:repeat(2,minmax(0,1fr))}#ssu>.sx1{grid-column:1/-1;grid-row:auto}#ssu>div{padding:12px 14px}#ssu b{font-size:21px}#stt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}#stt button{padding:6px 10px}.sxo li{grid-template-columns:minmax(0,1fr) auto}.sxo li>*{grid-row:auto}.sxo .zn{order:1}.sxo .zn:empty{display:none}.sxo b:nth-of-type(1){order:-2}.sxo b:last-child{order:-1}}
.szuf{width:min(var(--w),100vw);max-width:none;height:100dvh;max-height:none;margin:0;padding:0;border:0;background:var(--deep);color:var(--ink);overscroll-behavior:contain}
.szuf.p{margin-left:auto}.szuf::backdrop{background:#02040cc8}.szuf>div{container:szuf/inline-size;padding:0 24px 32px}
.szuf[open]{animation:zl .28s cubic-bezier(.2,.8,.2,1)}.szuf.p[open]{animation-name:zp}@keyframes zl{from{transform:translateX(-100%)}}@keyframes zp{from{transform:translateX(100%)}}
.szuf header{position:sticky;top:0;z-index:3;display:flex;justify-content:space-between;align-items:center;gap:16px;background:var(--deep);padding:16px 0 12px;border-bottom:2px solid var(--line);margin-bottom:14px}.szuf header h2{margin:0;font-size:28px}
html:has(.szuf[open]){overflow:hidden}
.uch{position:fixed;top:50%;z-index:5;writing-mode:vertical-rl;min-height:0;padding:20px 9px;background:var(--coral);border-color:var(--coral);color:var(--dark);font-weight:700}.uch:hover{background:#ffab8d}
.uch.l{left:0;transform:translateY(-50%) rotate(180deg);border-radius:4px 0 0 4px}.uch.pr{right:0;transform:translateY(-50%);border-radius:4px 0 0 4px}
body:not([data-tab=handel]) .uch,body[data-tryb=skoki] .uch.l{display:none}
@media(max-width:1180px){.uch{padding:16px 5px;font-size:15px;line-height:1.3}body[data-tab=handel] :is(.band,#top,#zk){padding-inline:max(4vw,40px)}body[data-tab=handel] #scene{margin-inline:calc(-1*max(4vw,40px))}}
.wyk{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:14px;margin-top:14px}.wyk section{border:1px solid var(--line);border-radius:12px;background:linear-gradient(180deg,#121c3d,#0c1430);padding:16px 18px 12px}
.wyk h3,#staty h3{margin:0;font-size:19px}.wyk .gl{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:space-between;align-items:center;min-height:46px}.wyk .gl select{width:auto;flex:0 1 auto;max-width:100%}.wyk select{height:44px}
.wk{position:relative;margin-top:8px}.wk svg{display:block;width:100%;height:210px;outline-offset:2px}.wk text{fill:var(--dim);font-size:13px;font-family:inherit}
.wk .tip{position:absolute;top:0;left:0;pointer-events:none;background:var(--ink);color:var(--dark);border-radius:4px;padding:7px 11px;font-size:14px;line-height:1.35;max-width:230px;z-index:2}.wk .tip b{display:block;font-size:17px}
.leg{display:flex;gap:18px;font-size:14px;color:var(--dim)}.leg i{display:inline-block;width:16px;height:3px;margin-right:7px;vertical-align:middle}

@media(max-width:700px){#ob{grid-template-columns:minmax(0,1fr)}#now .grid{padding:16px}}
@media(max-width:480px){.kro{padding-inline:4px;font-size:13px}#ile{gap:8px}#ile div{padding:9px 10px}#ile dd{font-size:17px}#ile div:nth-child(-n+2) dd{font-size:21px}}
@media(prefers-reduced-motion:reduce){.szuf[open]{animation:none}}
@media(max-width:560px){.szuf>div{padding-inline:16px}}`;
document.head.append(st);

// ---------- obecna trasa
const now=$('now').querySelector('.grid');
$('what').insertAdjacentHTML('beforebegin','<p id="teraz" role="status"></p>');now.insertAdjacentHTML('afterend','<div id="odc"></div><p class="dim" id="ladn" style="margin-top:14px;font-size:15px"></p>');
now.insertAdjacentHTML('beforebegin','<p id="trs" class="warn" role="status"></p><div id="ob"><div id="obn"></div><dl id="okr"></dl></div>');
// wszystko w jednym panelu
const box=document.createElement('div');$('now').prepend(box);box.append(...[...$('now').children].slice(1));
box.id='tresc';box.setAttribute('role','tabpanel');
box.insertAdjacentHTML('beforebegin','<div id="tryb" role="tablist" aria-label="Tryb handlu"><button type="button" role="tab" id="tr-p" aria-controls="tresc" data-tryb="">Stała trasa<small>Ta sama pętla, okrążenie za okrążeniem</small></button><button type="button" role="tab" id="tr-s" aria-controls="tresc" data-tryb="skoki">Skoki<small>Zawsze najlepszy następny cel</small></button></div>');
document.querySelector('.figs').insertAdjacentHTML('beforeend','<div id="tim"><dt></dt><dd></dd><i hidden></i></div>');
$('steps').insertAdjacentHTML('beforebegin','<dl id="ile"></dl>');
const sk=()=>H.S.tryb==='skoki';
const jestem=k=>{const l=C.live;if(l?.status!=='ok'||!l.loc)return false;const h=norm(l.loc.h.slice(1).join(' '));return R[H.S.route][k].some(n=>h.includes(norm(n)))};
// gdzie gracz stoi, także poza trasą; ost pamięta ostatnie miejsce na czas lotu
const orb=x=>x.some(n=>/-L\d|station|gateway|harbor|point|tressler|port /i.test(n)),skrot=n=>n.match(/^[A-Z]{3}-L\d/)?.[0]||n;
const miejsce=()=>{const l=C.live,h=l?.status==='ok'&&l.qt?.state!==4&&l.loc?.h||[],n=h.at(-1);return h.length>1&&(orb([n])||l.loc.arm)?n:null};
let ost=null;
// skoki: poprzedni skok skończony, a następnego nie ma. Stara trasa nie jest wtedy celem
const bezCelu=()=>sk()&&H.S.step%2===0&&!H.S.hold&&!H.S.dolot&&C.live?.status==='ok'&&!!C.live.loc&&!jestem(H.S.step<2?'a':'b');
C.poCenach=()=>{obecna();wczytaj(true);if(sk())wczytajSkoki(true)};
C.bezCelu=()=>H.gotowe&&bezCelu()?'Wybierz następny skok':'';
function etap(){
  const S=H.S,r=R[S.route],i=S.step<2?0:1,kup=S.step%2===0,skad=i?'b':'a',dokad=i?'a':'b',L=S.lad,l=C.live,zost=L?(L.do-Date.now())/1e3:0;
  const naz=L?.buy?'Załadunek':'Rozładunek',ladT=zost>0?`${naz} w toku.`:'';
  if(bezCelu()){const m=miejsce(),b=m&&sl?.z&&!sl.skoki.length&&skrot(m).startsWith(sl.z.n);return {n:i*4,t:ladT||(m?`Jesteś na ${skrot(m)}. ${b?'Nie ma stąd teraz opłacalnego skoku. ':''}Wybierz trasę z listy niżej.`:'Po dolocie na stację panel poszuka następnego skoku.')}}
  if(kup)return {n:i*4,t:ladT||(jestem(skad)?'Jesteś na miejscu. Kup towar w terminalu.':S.lapStart||S.step?'Kup towar w terminalu.':`Leć na ${r[skad][0]} i ${sk()?'kup towar':'zacznij okrążenie'}.`)};
  if(L?.buy&&zost>0&&(jestem(skad)||!(l?.status==='ok'&&l.loc)))return {n:i*4+1,t:ladT};
  if(jestem(dokad))return {n:i*4+3,t:zost>0&&!L.buy?ladT:'Jesteś na miejscu. Sprzedaj towar w terminalu.'};
  if(jestem(skad))return {n:i*4+1,t:L?.buy?`Załadunek powinien być gotowy. Wywołaj statek i leć na ${r[dokad][0]}.`:`Załaduj towar i leć na ${r[dokad][0]}.`};
  const q=l?.status==='ok'&&l.qt;
  return {n:i*4+2,t:q?.eta>0?`Skok kwantowy${q.dest?' do: '+q.dest:''}.`:`W drodze na ${r[dokad][0]}.`};
}
// ---------- scena: gdzie jest statek i co ma na pokładzie
const pola=[...document.querySelectorAll('#ship .kf')];
let lotP={k:'',p:.06},sprz={g:null,q:0};
function scena(e){
  const S=H.S,r=R[S.route],l=C.live,ok=l?.status==='ok'&&!!l.loc,i=S.step<2?0:1,kup=S.step%2===0,et=e.n%4,L=S.lad,zost=L?(L.do-Date.now())/1e3:0,cz=L?Math.max(0,Math.min(1,(Date.now()-L.od)/(L.do-L.od))):1;
  const skad=i?'b':'a',dokad=i?'a':'b',q=ok&&l.qt?.eta>0?l.qt:null;
  let gdzie=et===3?dokad:et===2?'':skad,cel=dokad,scu=S.hold||0,t,x;
  const m=miejsce(),bez=bezCelu();if(m)ost=m;
  // pusty lot po towar: po lewej ostatnie miejsce gracza, po prawej cel
  const pusty=kup&&ok&&!jestem(skad),wl=pusty&&(ost||bez),n={a:r.a,b:r.b};
  if(pusty){gdzie='';cel=skad}
  if(wl){n.a=ost?[skrot(ost),skrot(ost)===ost?'':ost]:null;n.b=bez?q?.dest?[skrot(q.dest),'']:['Bez celu','Wybierz trasę niżej']:r[skad];cel='b';gdzie=m?'a':''}
  if(!gdzie){
    const k=[S.route,S.step,S.lapStart].join();if(lotP.k!==k)lotP={k,p:ok?.06:.5};
    if(wl){if(q&&skok.max)lotP.p=Math.max(.06,Math.min(.94,1-q.eta/skok.max))}else if(q?.dist>0&&r.dyst)lotP.p=Math.max(.06,Math.min(.94,1-q.dist/(r.dyst*1e9)));else if(ok&&lotP.p>.6)lotP.p=.94;
    t=`${bez&&!q?.dest?'W locie':'Lot na '+n[cel][0]}${q?', jeszcze '+zegar(q.eta):''}`;
  }else t=wl?`Na ${n.a[0]}`:et===3?`Na ${r[dokad][0]}, czas sprzedać`:kup?`Na ${r[skad][0]}, czas na zakupy`:zost>0?`Załadunek, zostało ${zegar(zost)}`:'Załadowany, gotowy do lotu';
  if(!kup&&et===1&&L?.buy&&zost>0){const m=Math.round(scu*cz);x=`${m} z ${scu} SCU na pokładzie`;scu=m}
  else if(kup&&gdzie&&L&&!L.buy&&zost>0){
    if(sprz.g!==H.G){const s=H.G.filter(g=>g.k==='trade'&&g.x.startsWith('Sprzedaż')).sort((a,b)=>b.t-a.t)[0];sprz={g:H.G,q:+(s?.x.match(/^Sprzedaż ([\d\s]+) SCU/)?.[1]||'0').replace(/\s/g,'')}}
    scu=Math.round(sprz.q*(1-cz));t=`Rozładunek, zostało ${zegar(zost)}`;x=`jeszcze ${scu} SCU na pokładzie`;
  }else x=scu?`${scu} SCU ${r.l[i].c}`:'Pusta ładownia';
  const p=gdzie?(gdzie==='a'?0:1):cel==='b'?lotP.p:1-lotP.p,s=$('ship');
  s.style.left=31+38*p+'%';s.className=[(wl?false:gdzie?et===3?cel==='a':skad==='b':cel==='a')?'back':'',gdzie?'':'leci'].join(' ').trim();
  $('laneD').style.cssText=gdzie?'width:0':cel==='b'?`width:${p*100}%`:`left:auto;right:0;width:${(1-p)*100}%`;
  pola.forEach((f,j)=>{f.style.transform=`scaleY(${Math.max(0,Math.min(1,scu/H.statek().cap*6-j))})`});
  set('shipt',`${E(t)}<small>${E(x)}</small>`);
  for(const k of ['a','b']){const x=n[k],brak=wl&&bez&&k==='b'&&!q?.dest;set('t'+k,x?`${E(x[0])}<small>${E(x[1]||'')}</small>`:'');$('t'+k).style.visibility=x?'':'hidden';$('t'+k).classList.toggle('on',gdzie===k);document.querySelector('.stc.'+k).style.visibility=x&&!brak&&orb(x)?'':'hidden'}
}
// ---------- timer u góry: skok ma pierwszeństwo, potem załadunek lub rozładunek
let skok={k:'',max:0};
function timer(){
  const S=H.S,L=S.lad,l=C.live,q=l?.status==='ok'&&l.qt?.eta>0?l.qt:null,zost=L?(L.do-Date.now())/1e3:0,d=$('tim'),[dt,dd,pas]=d.children;
  let n,c,p=null;
  if(q&&(q.state===4||!(zost>0))){
    const k=(q.dest||'')+q.state;if(skok.k!==k)skok={k,max:q.eta};skok.max=Math.max(skok.max,q.eta);
    n=q.state===4?`Skok${q.dest?' do '+q.dest:' kwantowy'}`:`Czas skoku${q.dest?' do '+q.dest:''}`;c=zegar(q.eta);if(q.state===4){const m=R[S.route].dyst;p=m&&q.dist>0&&etap().n%4===2?1-q.dist/(m*1e9):1-q.eta/skok.max}
  }else if(zost>0){n=(L.buy?'Załadunek':'Rozładunek')+', około';c=zegar(zost);p=1-zost/((L.do-L.od)/1e3)}
  else if(L?.buy&&S.step%2&&etap().n%4===1){n='Załadunek';c='Gotowy'}
  else{n='Odliczanie';c='Brak'}
  if(dt.textContent!==n)dt.textContent=n;if(dd.textContent!==c)dd.textContent=c;
  dd.className=/\d/.test(c)?'':'nic';pas.hidden=p===null;if(p!==null)pas.style.setProperty('--p',Math.max(0,Math.min(1,p))*100+'%');
}
// ---------- sygnał, gdy kończy się skok, załadunek albo rozładunek
let dzA=null,dzOn=localStorage.getItem('sc-dzwonek')!=='0',dzL=0,dzQ=0,dzP=0;
$('tim').insertAdjacentHTML('beforeend','<button type="button" id="dzw"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4"/></svg><span></span></button>');
const dzStan=()=>{const b=$('dzw'),g=dzA?.state==='running',t=!dzOn?'Sygnał wyłączony':g?'Sygnał włączony':'Włącz sygnał';b.className=dzOn?g?'gra':'czeka':'';b.setAttribute('aria-pressed',String(dzOn&&g));if(b.lastChild.textContent!==t)b.lastChild.textContent=t};
// przeglądarka pozwala na dźwięk dopiero po pierwszym kliknięciu na stronie
const dzBudz=async()=>{try{dzA??=new AudioContext();if(dzA.state!=='running')await dzA.resume()}catch{}dzStan()};
// komputer pokładowy: dwa krótkie sygnały i trzeci wyższy, z cichym echem
C.sygnal=(c,t)=>{
  const o=c.createGain(),d=c.createDelay(1),l=c.createBiquadFilter(),r=c.createGain();o.gain.value=1.6;d.delayTime.value=.12;l.frequency.value=3000;r.gain.value=.2;
  o.connect(c.destination);o.connect(d);d.connect(l).connect(r);r.connect(d);r.connect(c.destination);
  const ton=(typ,f,f2,g,s,dl)=>{const x=c.createOscillator(),v=c.createGain();x.type=typ;x.frequency.setValueAtTime(f,s);if(f2)x.frequency.exponentialRampToValueAtTime(f2,s+dl*.8);v.gain.setValueAtTime(.0001,s);v.gain.linearRampToValueAtTime(g,s+.003);v.gain.exponentialRampToValueAtTime(.0001,s+dl);x.connect(v).connect(o);x.start(s);x.stop(s+dl+.05)};
  [[0,880,.08,.06],[.1,880,.08,.06],[.2,1318.5,.32,.2]].forEach(([p,f,a,b])=>{ton('triangle',f,f*1.02,.22,t+p,a);ton('square',f*2,0,.018,t+p,b)});
  setTimeout(()=>[o,d,l,r].forEach(x=>x.disconnect()),3e3);
};
function dzwon(){
  if(!dzOn||dzA?.state!=='running')return false;const t=dzA.currentTime+.03;
C.sygnal(dzA,t);
  C.dzwonki=(C.dzwonki||0)+1;return true;
}
$('dzw').addEventListener('click',async()=>{const g=dzA?.state==='running';dzOn=dzOn&&g?false:true;localStorage.setItem('sc-dzwonek',dzOn?'1':'0');if(dzOn){await dzBudz();dzwon()}dzStan()});
['pointerdown','keydown'].forEach(n=>document.addEventListener(n,e=>{if(dzOn&&!e.target.closest?.('#dzw'))dzBudz()}));
C.tyk=()=>{
  const k=H.S.lad?.do||0,t=Date.now(),l=C.live;
  if(dzL&&k===dzL&&t>=k){dzL=0;dzwon()}else dzL=k>t?k:0;
  // koniec skoku: co najmniej 3 odczyty w skoku, potem 2 kolejne poza nim; utrata połączenia niczego nie kończy
  if(l?.status==='ok'){if(l.qt?.state===4){dzQ++;dzP=0}else if(dzQ){if(++dzP>1){if(dzQ>2)dzwon();dzQ=dzP=0}}}
  dzStan();
};
// ---------- skup: ile towaru stacja jeszcze przyjmie (UEX) i co gracz sprzedał tam po tym zgłoszeniu
const poZgl=(c,st,t)=>H.G.reduce((a,e)=>{const m=e.k==='trade'&&e.t>t&&e.x.match(/^Sprzedaż ([\d\s]+) SCU (.+), (.+)$/);return a+(m&&m[2]===c&&m[3]===st?+m[1].replace(/\s/g,''):0)},0);
const ik=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`,IKR=[ik('M3 4h3l2.500 11h9L20 7H7M10 20v.1M16 20v.1'),ik('M4 8l8-4 8 4v8l-8 4-8-4ZM4 8l8 4 8-4M12 12v8'),ik('M4 12h15M13 6l6 6-6 6'),ik('M12 3v18M16.500 7.500C16 6 14.500 5.500 12 5.500S7.500 6.500 7.500 8.700 9 11.500 12 12s4.700 1.200 4.700 3.400-2 3.100-4.700 3.100-4.500-1-5-2.500')],IKG=ik('M5 12.500l4.500 4.500L19 7.500');
// odcinki trasy: cztery kroki, a pod nimi skąd, co i dokąd
function odcinki(e){
  // następny odcinek liczy się z pieniędzmi ze sprzedaży towaru, który jest na pokładzie
  const S=H.S,r=R[S.route],po=(S.bal||0)+(S.hold||0)*(H.pri(S.route,S.step<2?0:1).sell||0);
  set('odc',r.l.map((x,i)=>{const p=H.pri(S.route,i),akt=(S.step<2?0:1)===i,a=(i?r.b:r.a)[0],b=(i?r.a:r.b)[0],zrob=e.n>i*4+3,q=akt&&S.hold?S.hold:zrob?H.statek().cap:H.maxBuy(akt?S.bal:po,p.buy,p.stock,x,p.demAt?p.dem:null);
    return `<div class="od2${akt?' akt':zrob?' pot':''}"><ol class="kro">${['Kup','Załadunek','Lot','Sprzedaj'].map((k,j)=>{const n=i*4+j;return `<li class="${n<e.n?'d':n===e.n?'c':''}"${n===e.n?' aria-current="step"':''}><i>${n<e.n?IKG:IKR[j]}</i>${k}</li>`}).join('')}</ol>${noga({...p,c:x.c,q,pelny:H.statek().cap,ile:zrob?'Zrobione':q?'':'–'},a,b)}</div>`}).join(''));
}
// ---------- paliwo kwantowe na następny skok: zmierzone zużycie razy odległość
const prc=x=>Math.max(0,Math.round(x*100))+'%',Gm=x=>x.toLocaleString('pl-PL',{maximumFractionDigits:0})+' Gm';
C.paliwo=()=>{
  if(!H.gotowe)return null;
  const l=C.live,mem=Object.entries(C.stan?.statki||{}).sort((a,b)=>(b[0]===H.statek().id)-(a[0]===H.statek().id)||b[1].t-a[1].t)[0];
  // poza statkiem gra nie podaje paliwa: liczy się ostatni zapamiętany stan
  const v=l?.veh?.qf!=null?l.veh:mem&&(!l?.veh||l.veh.id===mem[0])?{id:mem[0],qf:mem[1].qf}:null,z=v&&C.stan?.zuz?.[v.id];if(v?.qf==null)return null;
  if(!z)return {k:'?',t:'Jeszcze nie wiem',o:'Zużycie poznam podczas pierwszego skoku tym statkiem.'};
  const S=H.S,r=R[S.route],i=S.step<2?0:1,kup=S.step%2===0,skad=r[i?'b':'a'][0],dokad=r[i?'a':'b'][0],q=l.qt?.dist>0&&(l.qt.state===3||l.qt.state===4)?l.qt:null,leci=q?.state===4;
  const d0=r.dyst??sl?.skoki.find(t=>t.id===S.route)?.dyst??null,sn=sk()&&S.hold>0&&sl?.z?.ids.includes(i?r.ta:r.tb)?sl.skoki[0]:null;
  // po dolocie do celu: w pętli z powrotem, w skokach najlepszy następny cel
  const po=sk()?{gm:sn?.dyst??null,cel:sn?.B.n}:S.wroc?{gm:null}:{gm:d0,cel:skad};
  let zost=v.qf,gdzie,n;
  if(leci){zost-=q.dist/1e9*z.r;
    if(zost<0)return {k:'zle',t:'Za mało',o:`Do celu ${Gm(q.dist/1e9)}, a paliwa starczy na ${Gm(v.qf/z.r)}.`,a:'Za mało paliwa kwantowego, żeby dokończyć ten skok!'};
    gdzie=kup?skad:dokad;n=kup?{gm:d0,cel:dokad}:po;
  }else if(!kup&&jestem(i?'a':'b')){gdzie=dokad;n=po}
  else if(q){gdzie='';n={gm:q.dist/1e9,cel:q.dest||(kup&&!jestem(i?'b':'a')?skad:dokad)}}
  else if(kup&&!jestem(i?'b':'a')){gdzie='';n=bezCelu()?{gm:null}:{gm:sl?.tu&&sl.naj?.find(t=>t.id===S.route)?.doj||null,cel:skad}}
  else if(jestem(i?'b':'a')){gdzie=skad;n={gm:d0,cel:dokad}}
  else{ // w kosmosie po skoku: ile zostało z odcinka
    const lot=C.stan?.lot?.gm,rest=lot==null||d0==null?null:Math.max(0,d0-lot);
    if(rest!=null&&rest<d0*.1){gdzie=dokad;n=po}else{gdzie='';n={gm:rest,cel:dokad}}
  }
  if(n.gm==null)return {k:'?',t:'Jeszcze nie wiem',o:`Nie znam długości następnego skoku. Paliwa starczy na ok. ${Gm(zost/z.r)}.`};
  const p=n.gm*z.r,k=zost<p*1.05?'zle':zost<p*1.25?'styk':'ok',cel=n.cel?' do '+n.cel:'',tank=gdzie?` Zatankuj na ${gdzie}.`:' Zatankuj przed skokiem.';
  return {k,t:k==='zle'?'Za mało':k==='styk'?'Na styk':'Wystarczy',o:`${leci?'Po dolocie zostanie '+prc(zost)+', skok':'Skok'}${cel} zużyje ok. ${prc(p)} (${Gm(n.gm)}).`,
    a:k==='zle'?`Brakuje paliwa kwantowego na następny skok${cel}.${tank}`:k==='styk'?`Paliwa kwantowego na następny skok${cel} starczy na styk.${tank}`:''};
};

// ---------- informacja zamiast formularza: ile kupić albo sprzedać i za ile
$('step').hidden=true;$('why').hidden=true;
$('step').insertAdjacentHTML('afterend','<p id="uwz"></p><p id="ilu" class="dim"></p><button type="button" id="pom" hidden>Leć bez tego towaru</button>');
$('pom').addEventListener('click',()=>$('skip').click());
// cofanie zostaje przy dzienniku, na wypadek błędnego wpisu
$('logh').querySelector('h2').after($('undo'));$('undo').style.margin='0 0 14px';
function kupSprzedaj(){
  if(!H.gotowe)return;
  const S=H.S,x=H.info(),p=x.p,st=x.pl[0],P=[],u=[];let uw='';
  if(x.b){
    const q=x.sug,koszt=q*p.buy+H.opl(q,x.r.l[x.i]),cel=(x.i?x.r.a:x.r.b)[0];
    P.push(['Ile kupić',p.buy?q+' SCU':'–'],['Cena za SCU',p.buy?F(p.buy):'brak',p.buy?wiek(p.buyAt):''],['Koszt z załadunkiem',q?F(koszt):'–'],['Saldo po zakupie',q?F(S.bal-koszt):'–']);
    if(!p.buy)u.push('Brak ceny. Pojawi się po zakupie albo po odświeżeniu z UEX.');
    else if(x.box>H.statek().box)u.push(`Ten towar jest w skrzyniach od ${x.box} SCU, a ${H.statek().n} mieści skrzynie do ${H.statek().box} SCU. Wybierz inną trasę.`);
    else if(!q)u.push(`Saldo nie wystarcza na zakup po odjęciu rezerwy ${F(S.res||0)} aUEC.`);
    else{
      const g=[[H.statek().cap,'ładownia statku '+H.statek().n],[p.stock||1e9,'zapas na stacji według zgłoszeń graczy'],[p.demAt&&p.dem!=null?p.dem:1e9,`wolne miejsce w skupie na ${cel}`]].sort((a,b)=>a[0]-b[0])[0];
      u.push('Ilość ogranicza '+(q+x.box>g[0]?g[1]:`saldo, po odjęciu rezerwy ${F(S.res||0)} aUEC na paliwo`)+'.');
      if(p.stock&&p.stock<H.statek().pewny&&!jestem(x.i?'b':'a'))uw=`Na ${st} może zabraknąć towaru. Ostatnio było ${F(p.stock)} SCU${p.stockAt?', zgłoszenie '+wiek(p.stockAt):''}.`;
      if(p.sell)u.push(p.sell>p.buy?`Potem sprzedasz na ${cel} po ${F(p.sell)}.`:`Nie kupuj: na ${cel} sprzedasz tylko po ${F(p.sell)}.`);
    }
  }else{
    P.push(['Ile sprzedać',S.hold+' SCU'],['Cena za SCU',p.sell?F(p.sell):'brak',p.sell?wiek(p.sellAt):''],['Dostaniesz',p.sell?F(S.hold*p.sell):'–'],['Saldo po sprzedaży',p.sell?F(S.bal+S.hold*p.sell):'–']);
    if(p.demAt&&p.dem!=null&&p.dem<S.hold)uw=`Skup na ${st} miał miejsce tylko na ${F(p.dem)} SCU.`;
    // drugie podejście do terminala, zanim statek odleci
    const jest=x.i?'b':'a',m=jestem(jest)?H.maxBuy(S.bal,p.buy,p.stock?Math.max(0,p.stock-S.hold)||-1:null,x.r.l[x.i],p.demAt&&p.dem!=null?Math.max(0,p.dem-S.hold):null,H.statek().cap-S.hold):0;
    if(m>0)u.push(`Możesz jeszcze dokupić do ${m} SCU po ${F(p.buy)}.`);
  }
  set('ile',P.map(a=>`<div><dt>${a[0]}</dt><dd>${a[1]}${a[2]?`<small>${a[2]}</small>`:''}</dd></div>`).join(''));set('ilu',E(u.join(' ')));set('uwz',uw?plak('zle',E(uw)):'');
  $('pom').hidden=!(x.b&&S.step===2&&!S.hold);$('pom').disabled=false;
}
// ---------- statek z hangaru, dla którego liczą się wszystkie trasy
box.insertAdjacentHTML('afterbegin','<div id="sta"><label for="stw">Statek do tras<select id="stw"></select></label><p id="sti"></p><button type="button" id="stb" hidden></button><p id="stk" class="warn" role="status"></p></div>');
const ladowne={};
const doczytaj=async id=>{if(ladowne[id]||ladowne[id]===null)return;ladowne[id]=null;try{ladowne[id]=await C.api('/api/statek?id='+encodeURIComponent(id))}catch{setTimeout(()=>{delete ladowne[id]},6e4)}};
function wybStatku(){
  const s=H.statek(),id=s.id||'ARGO_RAFT',f=Object.keys(C.docs).filter(k=>k.startsWith('ships/')).map(k=>C.docs[k]).filter(x=>x.own!=='no').sort((a,b)=>a.added-b.added),e=$('stw'),stop=H.S.hold>0;
  f.forEach(x=>doczytaj(x.id));
  const op=(i,n,d)=>`<option value="${E(i)}"${d&&!(d.scu>0)?' disabled':''}>${E(n)}${d?d.scu>0?`, ${F(d.scu)} SCU`:', bez ładowni':''}</option>`;
  if(document.activeElement!==e||e.disabled){set('stw',(f.some(x=>x.id===id)?'':op(id,s.n,{scu:s.cap}))+f.map(x=>op(x.id,x.name,ladowne[x.id])).join(''));e.value=id}
  e.disabled=stop;
  set('sti',stop?'Zmienisz go po sprzedaży ładunku.':f.length?`Skrzynie do ${s.box} SCU. Zmiana przelicza wszystkie trasy.`:'Dodaj swój statek w zakładce <a href="#hangar">Hangar</a>, żeby wybrać go tutaj.');
  // gracz siedzi w innym statku z hangaru niż ten, dla którego liczą się trasy
  const v=C.live?.status==='ok'&&C.live.veh?.id,inny=!stop&&v&&v!==id&&ladowne[v]?.scu>0&&f.find(x=>x.id===v);
  $('stb').hidden=!inny;$('stb').disabled=false;if(inny){$('stb').dataset.id=v;const t=`Lecisz ${inny.name}. Licz trasy dla niego`;if($('stb').textContent!==t)$('stb').textContent=t}
}
async function zmienStatek(id){
  $('stk').textContent='';
  try{await C.api('/api/statek-tras',{id});await C.wczytaj()}catch(x){$('stk').textContent=x.message==='brak'?'Uruchom ponownie „Uruchom centrum.cmd”.':x.message}
  $('stw').blur();last.stw='';obecna();wczytaj(true);if(sk())wczytajSkoki(true);
}
$('stw').addEventListener('change',e=>zmienStatek(e.target.value));
$('stb').addEventListener('click',e=>zmienStatek(e.currentTarget.dataset.id));
function obecna(){
  const S=H.S,r=R[S.route],e=etap(),n=r.l.length;
  scena(e);timer();wybStatku();odcinki(e);widok();kupSprzedaj();
  const lap=staty().tr[S.route];
  set('obn',`<span class="dim">${sk()?'Obecny skok':'Obecna trasa'}</span><h2>${E(r.n.replace(/^\w+: /,''))}</h2>${plak('',sk()?(lap?.okr?'Ten skok zrobiony: '+lap.okr+(lap.okr===1?' raz':' razy'):'Pierwszy raz na tej trasie'):lap?.okr?'Okrążenia na tej trasie: '+lap.okr:'Pierwsze okrążenie na tej trasie')}`);
  if($('teraz').textContent!==e.t)$('teraz').textContent=e.t;
  const bc=C.bezCelu();document.body.classList.toggle('bez',!!bc);if(bc&&$('what').textContent!==bc)$('what').textContent=bc;
  // zysk całego okrążenia: dotychczasowy wynik, towar na pokładzie i reszta kroków przy obecnych cenach
  const i=S.step<2?0:1,kup=S.step%2===0,p=H.pri(S.route,i);
  let wyn=S.lapStart?S.lapPL||0:0,bal=S.bal||0,pewne=true;
  const odc=j=>{const c=H.pri(S.route,j);if(!c.buy||!c.sell){pewne=false;return}const q=H.maxBuy(bal,c.buy,c.stock,r.l[j],c.demAt?c.dem:null),z=q?Math.max(0,q*(c.sell-c.buy)-H.opl(q,r.l[j])):0;wyn+=z;bal+=z};
  if(!kup){if(p.sell){wyn+=S.hold*p.sell;bal+=S.hold*p.sell}else pewne=false}else odc(i);
  if(i===0&&n>1)odc(1);
  set('okr',[[sk()?'Zysk z tego skoku':'Zysk z tego okrążenia',pewne?F(wyn)+' aUEC':'brak ceny'],['Wynik do tej pory',S.lapStart?zn(S.lapPL||0):'0']].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join(''));
  set('ladn',S.lad?`Ostatni ${S.lad.buy?'załadunek':'rozładunek'}: szacowany czas ${zegar((S.lad.do-S.lad.od)/1e3)} min. Gra go nie podaje, więc liczę go z liczby i rozmiaru skrzyń.`:'');
}

// ---------- skoki: z tej stacji tam, gdzie zysk jest największy
const sek=document.createElement('div');sek.id='skok';sek.hidden=true;
sek.innerHTML=`<div id="skw" role="group" aria-label="Która lista"><button type="button" data-w="tu">Z tego miejsca</button><button type="button" data-w="naj">Najlepsze trasy</button></div><h2 id="skh">Dokąd dalej</h2><p class="dim" id="ski"></p><p id="skp"></p><div class="flt"><label for="sks">Stacja startowa<select id="sks"></select></label><label for="sko">Najpierw pokaż<select id="sko"><option value="zysk">największy zysk</option><option value="godz">największy zysk na godzinę</option><option value="scu">największy zysk na SCU</option></select></label><label for="skc">Gdzie lądować<select id="skc" data-cel><option value="stacje">tylko stacje</option><option value="placowki">stacje i placówki, bez miast</option><option value="wszedzie">wszędzie, także miasta</option></select></label><label for="skz">Zapas towaru<select id="skz" data-zap><option value="pewny">tylko pewny, od 1500 SCU</option><option value="pelny">na pełny ładunek, od 192 SCU</option><option value="kazdy">każdy, także mniejszy</option></select></label></div><p class="warn" id="ske" role="status"></p><div id="skl"></div><p class="dim" style="margin-top:16px;font-size:15px">Tylko układ Stanton i legalne towary. <span data-sto></span> Ceny, zapasy i popyt: UEX i nowsze dane z SC Trade Tools, zgłoszenia graczy z ostatnich 7 dni, a Twoja cena, gdy jest nowsza. Zysk uwzględnia opłatę za załadunek, ale nie paliwo. Czas i zysk na godzinę są szacowane, a przy najlepszych trasach obejmują pusty dolot.</p>`;
box.append(sek);
let wid=localStorage.getItem('sc-skoki')==='naj'?'naj':'tu';
let sl=null,slK='',slT=0,slB=false,ileS=6;
function widok(){
  const on=sk(),lp=$('lap').previousElementSibling;
  $('tryb').querySelectorAll('button').forEach(b=>{const v=(b.dataset.tryb==='skoki')===on;b.setAttribute('aria-selected',String(v));b.tabIndex=v?0:-1;b.disabled=false});
  box.setAttribute('aria-labelledby',on?'tr-s':'tr-p');document.body.dataset.tryb=on?'skoki':'petla';
  const wr=!on&&H.S.wroc&&R[H.S.wroc]?`Dokończ ten skok. Po sprzedaży panel wróci na trasę ${R[H.S.wroc].n}.`:'';if(!trBlad&&$('trs').textContent!==wr)$('trs').textContent=wr;
  const a=on?'Czas od zakupu':'Czas okrążenia';if(lp.textContent!==a)lp.textContent=a;
  sek.hidden=!on;if(on)wczytajSkoki();
}
// zapas na stacji zakupu: próg zależy od ładowni statku, patrz pewny() w trasy.mjs
const zrd=z=>z?' z SC Trade Tools':'';
const IK={zle:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2 15 14H1zM8 6.5v3.5M8 12v.1"/></svg>',ok:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3.5 3.5L13 4.5"/></svg>'};
const plak=(k,t)=>`<span class="plk ${k}">${IK[k]||''}${t}</span>`;
const zapO=y=>y.stock==null?'':plak(y.stock<H.statek().pewny?'zle':'ok',y.stock<H.statek().cap?`Za mało: ${F(y.stock)} SCU`:y.stock<H.statek().pewny?`Może zabraknąć: ${F(y.stock)} SCU`:`Zapas ${F(y.stock)} SCU`)+(y.stockAt?`<small>zgłoszenie ${wiek(y.stockAt)}${zrd(y.stockZr)}</small>`:'');
// jeden przewóz: skąd, co i ile (12 skrzyń to pełna ładownia), dokąd
const noga=(y,A,B)=>{const moje=y.demAt?poZgl(y.c,B,y.demAt):0;return `<div class="ng"><div class="od"><b>${E(A)}</b><span>${y.buy?`kup po <strong>${F(y.buy)}</strong>`:'brak ceny zakupu'}${y.mk?' (Twoja cena)':''}</span>${zapO(y)}</div>
<div class="ln"><b>${E(y.c)}</b><i style="--q:${Math.min(100,y.q/H.statek().cap*100)}%"></i><span>${y.ile||F(y.q)+' SCU'}</span></div>
<div class="do"><b>${E(B)}</b><span>${y.sell?`sprzedaj po <strong>${F(y.sell)}</strong>`:'brak ceny sprzedaży'}${y.ms?' (Twoja cena)':''}</span>${y.dem==null?plak('','Popyt nieznany'):plak(y.dem<Math.max(y.q,y.pelny||0)?'zle':'ok',`Skup przyjmie ${F(y.dem)} SCU`)}<small>${y.dem==null&&y.mag?`w magazynie ${F(y.mag)} SCU, `:''}${y.demAt?`zgłoszenie ${wiek(y.demAt)}${zrd(y.demZr)}`:'brak zgłoszeń'}${moje?`, potem sprzedałeś tam ${F(moje)} SCU`:''}</small></div></div>`};
const karta=({m,tyt,znaki,t,jedn,nogi,stopka,akcja})=>`<article class="tr${m?' moja':''}"><div class="tg"><h3>${E(tyt)}</h3>${znaki.filter(Boolean).join('')}</div><dl class="st">${[[jedn,F(t.zysk)],['Na godzinę',t.godz?'ok. '+F(Math.round(t.godz/1e3)*1e3):'–'],['Czas',t.sek?'ok. '+min(t.sek):'nieznany'],['Na SCU',F(t.scu)]].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>${nogi.join('')}<footer><p>${stopka}</p>${akcja}</footer></article>`;
const zapWybor=()=>{const s=H.statek(),o=`Trasy dla statku ${s.n}: ${F(s.cap)} SCU, skrzynie do ${s.box} SCU.`;document.querySelectorAll('[data-sto]').forEach(e=>{if(e.textContent!==o)e.textContent=o});
  document.querySelectorAll('[data-zap]').forEach(e=>[`tylko pewny, od ${F(s.pewny)} SCU`,`na pełny ładunek, od ${F(s.cap)} SCU`].forEach((t,i)=>{if(e.options[i].text!==t)e.options[i].text=t}));
  document.querySelectorAll('[data-zap],[data-cel]').forEach(s=>{s.disabled=false;if(document.activeElement!==s)s.value='zap' in s.dataset?H.S.zap||'pewny':H.S.cel||'stacje'})};
document.addEventListener('change',async e=>{const s=e.target,z='zap' in (s.dataset||{});if(!z&&!('cel' in (s.dataset||{})))return;const bl=$(s.id.startsWith('sk')?'ske':'trk');bl.textContent='';
  try{await C.api(z?'/api/zapas':'/api/cel',z?{zap:s.value}:{cel:s.value});await C.wczytaj();s.blur();obecna();wczytaj(true);if(sk())wczytajSkoki(true)}catch(x){s.blur();zapWybor();bl.textContent=x.message==='brak'?'Uruchom ponownie „Uruchom centrum.cmd”.':x.message}});
async function wczytajSkoki(sila){
  if(slB)return;const S=H.S,r=R[S.route],st=$('sks').value||(S.hold>0?(S.step<2?r.tb:r.ta)||'':''),bud=Math.round(budzet()),k=[st,Math.round(bud/1e3),C.live?.loc?.h?.at(-1),S.step,S.route,S.cel,S.zap,H.statek().id].join();
  if(!sila&&k===slK&&Date.now()-slT<(sl?.licze?4e3:3e5)){pokazSkoki();return}
  slB=true;
  try{sl=await C.api(`/api/skoki?z=${st}&budzet=${bud}`);slK=k;slT=Date.now()}catch(e){sl??={skoki:[],stacje:[],blad:true};slK=k;slT=Date.now()-27e4}
  slB=false;pokazSkoki();
}
function pokazSkoki(){
  if(!sl)return;const S=H.S,wiezie=S.hold>0,z=sl.z,o=$('sko').value;
  const opc='<option value="">'+(wiezie?'Cel obecnego skoku':'Tu, gdzie jestem')+'</option>'+sl.stacje.map(x=>`<option value="${x.id}">${E(x.n)}</option>`).join('');
  if(last.sks!==opc){const v=$('sks').value;set('sks',opc);$('sks').value=v}$('sks').disabled=false;$('sko').disabled=false;zapWybor();
  const naj=wid==='naj',lista=(naj?sl.naj:sl.skoki)||[];sek.querySelectorAll('[data-w]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.w===wid)));
  const h=naj?'Najlepsze trasy w Stanton':z?`Dokąd dalej z ${z.n}`:'Dokąd dalej';if($('skh').textContent!==h)$('skh').textContent=h;
  set('ski',(sl.blad?'UEX teraz nie odpowiada. ':'')+(sl.zr2?.blad?'SC Trade Tools teraz nie odpowiada. ':'')+(naj?`Tylko w jedną stronę, z punktu A do punktu B. ${z?`Pusty dolot liczony z ${z.n}.`:'Nie widzę, gdzie jesteś, więc czas nie obejmuje dolotu.'}${wiezie?' Trasę wybierzesz po sprzedaży obecnego ładunku.':''}`:wiezie?'Podgląd następnego skoku po sprzedaży obecnego ładunku. Po niej panel sam ustawi najlepszy cel.':'Po każdej sprzedaży panel sam ustawia pierwszy cel według zysku. Możesz wybrać inny.')+` Budżet: ${F(budzet())} aUEC.`);
  // krótka podpowiedź na liście z tego miejsca: czy opłaca się dolecieć na pusto gdzie indziej
  const best=(l,k)=>(l||[]).reduce((m,t)=>t[k]!=null&&(!m||t[k]>m[k])?t:m,null),bt=best(sl.skoki,'godz'),bn=best((sl.naj||[]).filter(t=>!t.tu&&t.doj!=null),'godz'),god=t=>'ok. '+F(Math.round(t.godz/1e3)*1e3);
  set('skp',naj||!z||!bn?'':!bt||bn.godz>bt.godz*1.1?`<b>Lepiej dolecieć na pusto:</b> ${E(bn.A.n)} – ${E(bn.B.n)}, ${E(bn.l[0].c)}, zysk ${F(bn.zysk)}. Razem z dolotem ${god(bn)} na godzinę${bt?`, a najlepszy skok stąd daje ${god(bt)}`:''}.`:`Pusty dolot się teraz nie opłaca. Najlepszy skok stąd daje ${god(bt)} na godzinę, a najlepsza inna trasa z dolotem ${god(bn)}.`);
  const w=lista.slice().sort((a,b)=>(b[o]??-1)-(a[o]??-1));
  set('skl',!z&&!naj?'<p style="margin-top:14px">Nie widzę, na której stacji jesteś. Wybierz stację startową albo podleć do stacji.</p>':w.length?w.slice(0,ileS).map(t=>{const y=t.l[0],m=t.id===S.route&&!wiezie;
    return karta({m,t,tyt:`${t.A.n} – ${t.B.n}`,jedn:'Zysk',nogi:[noga(y,t.A.n,t.B.n)],
      znaki:[m&&plak('tu','Wybrany cel'),naj&&z&&(t.tu?plak('tu','Startujesz stąd'):plak('',t.doj!=null?`Pusty dolot ${F(Math.round(t.doj))} Gm, ok. ${min(t.dojS)}`:'Długość dolotu nieznana')),t.rodz==='mi'&&plak('','Miasto'),t.rodz==='pl'&&plak('','Placówka'),!t.auto&&plak('','Ręczny załadunek')],
      stopka:t.dalej?`Stamtąd najlepiej: <b>${E(t.dalej.c)}</b> do <b>${E(t.dalej.n)}</b>, zysk ${F(t.dalej.zysk)}`:'Stamtąd nie ma opłacalnego ładunku',
      akcja:m||wiezie?'':`<button data-sk="${E(t.id)}">${naj?'Wybierz':'Leć tam'}</button>`})}).join('')+(w.length>6?`<button data-wt style="margin-top:14px">${ileS>6?'Pokaż mniej':'Pokaż więcej'}</button>`:''):`<p style="margin-top:14px">${naj?'Nie ma teraz opłacalnej trasy':'Z tej stacji nie ma teraz opłacalnego skoku'} przy tym budżecie${S.cel==='wszedzie'?'':' i wybranych miejscach lądowania'}. ${S.zap==='kazdy'?'':'Możesz złagodzić warunek zapasu towaru.'}</p>`);
  sek.querySelectorAll('button').forEach(b=>{b.disabled=false});
}
sek.addEventListener('click',async e=>{
  if(e.target.dataset.w){wid=e.target.dataset.w;localStorage.setItem('sc-skoki',wid);ileS=6;pokazSkoki();return}
  if('wt' in e.target.dataset){ileS=ileS>6?6:20;pokazSkoki();return}
  const id=e.target.dataset.sk;if(!id)return;e.target.disabled=true;$('ske').textContent='';
  try{await C.api('/api/trasa',{id,tryb:'skoki'});await C.wczytaj();$('sks').value='';obecna();wczytajSkoki(true);$('now').scrollIntoView()}catch(x){$('ske').textContent=x.message}
});
$('sks').addEventListener('change',()=>wczytajSkoki(true));$('sko').addEventListener('change',pokazSkoki);
let trBlad=false;
$('tryb').addEventListener('click',async e=>{const t=e.target.closest('[data-tryb]')?.dataset.tryb;if(t===undefined||(t==='skoki')===sk())return;
  trBlad=false;
  try{await C.api('/api/tryb',{tryb:t||null});await C.wczytaj();$('sks').value='';obecna()}catch(x){trBlad=true;$('trs').textContent=x.message}
});
$('tryb').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;const b=[...$('tryb').children].find(x=>x!==document.activeElement);b.focus();b.click()});

// ---------- statystyki: zysk ze sprzedaży liczony od średniego kosztu zakupu razem z opłatami
let pamG=null,pam=null;
function staty(){
  if(pamG===H.G&&pam?.len===H.G.length)return pam;
  const w={len:H.G.length,tr:{},tow:{},zysk:0,scu:0,op:0,okr:[],kum:[],sal:[],ceny:{}},mag={};
  const T=id=>w.tr[id]??={id,okr:0,zysk:0,scu:0,op:0,ms:0,okrZysk:0};
  for(const e of H.G.slice().sort((a,b)=>a.t-b.t)){
    const id=e.poza?'poza':e.prev?.route||'stanton';if(e.b!=null)w.sal.push({t:e.t,y:e.b,x:e.x});
    if(e.lap){const t=T(id);if(e.k==='trade'){t.okr++;t.ms+=e.lap.ms;t.okrZysk+=e.lap.pl}w.okr.push({id,t:e.t,...e.lap,cale:e.k==='trade'})}
    const m=e.k==='trade'&&e.x.match(/^(Kupno|Sprzedaż) ([\d\s]+) SCU (.+?), /);if(!m)continue;
    const q=+m[2].replace(/\s/g,''),c=m[3],o=+(e.x.match(/opłata ([\d\s]+)\)/)?.[1]||'0').replace(/\s/g,''),t=T(id),g=w.tow[c]??={c,kup:0,koszt:0,sprz:0,przych:0,zysk:0,scu:0},M=mag[c]??={q:0,k:0};
    t.op+=o;w.op+=o;(w.ceny[c]??=[]).push({t:e.t,kup:m[1]==='Kupno',y:(Math.abs(e.v)-o)/q,x:e.x});
    if(m[1]==='Kupno'){g.kup+=q;g.koszt-=e.v;M.q+=q;M.k-=e.v}
    else{g.sprz+=q;g.przych+=e.v;const zn=Math.min(q,M.q);
      if(zn){const k=M.k/M.q*zn,z=e.v*zn/q-k;M.q-=zn;M.k-=k;g.zysk+=z;g.scu+=zn;t.zysk+=z;t.scu+=zn;w.zysk+=z;w.scu+=zn;w.kum.push({t:e.t,y:w.zysk,d:z,x:e.x})}}
  }
  pamG=H.G;return pam=w;
}
const szuflada=(id,cls,w,tyt,html)=>{const d=document.createElement('dialog');d.id=id;d.className='szuf '+cls;d.style.setProperty('--w',w);d.setAttribute('aria-labelledby',id+'-h');
  d.innerHTML=`<div><header><h2 id="${id}-h">${tyt}</h2><button type="button" data-zam>Zamknij</button></header>${html}</div>`;
  d.addEventListener('click',e=>{if(e.target===d||'zam' in e.target.dataset)d.close()});document.body.append(d);
  const u=document.createElement('button');u.type='button';u.className='uch '+(cls?'pr':'l');u.dataset.szuf=id;u.textContent=tyt;document.body.append(u);return d};
document.addEventListener('click',e=>{const id=e.target.dataset?.szuf;if(id){$(id).showModal();krok()}});
addEventListener('hashchange',()=>document.querySelectorAll('.szuf[open]').forEach(d=>d.close()));

// ---------- wykresy: jedna seria w jednym kolorze; ceny kupna i sprzedaży w dwóch, z legendą
const K1='#f0694a',K2='#35a7b8',data=t=>new Date(t).toLocaleString('pl-PL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'});
const skr=n=>{const a=Math.abs(n),f=(x,d)=>x.toLocaleString('pl-PL',{maximumFractionDigits:d});return a>=1e6?f(n/1e6,2)+' mln':a>=1e4?f(n/1e3,0)+' tys.':a>=1e3?f(n/1e3,1)+' tys.':f(n,0)};
function skala(a,b){if(a===b){a=Math.min(0,a);b=Math.max(b,a+1)}const s0=(b-a)/4,p=10**Math.floor(Math.log10(s0)),s=[1,2,2.5,5,10].find(k=>k*p>=s0)*p,l=Math.floor(a/s)*s,w=[];for(let v=l;v<b+s*.999;v+=s)w.push(+v.toPrecision(12));return w}
const wykresy={};
// o: {typ:'linia'|'slupki', p:[{y,t,k?,tip}], zero, opis}
function wykres(id,o){
  const el=$(id),W=Math.round(el.clientWidth);if(!W)return;
  const klucz=JSON.stringify([W,o]);if(wykresy[id]?.klucz===klucz)return;
  const P=o.p,Hh=210,ys=P.map(p=>p.y),sk=skala(o.zero?Math.min(0,...ys):Math.min(...ys),o.zero?Math.max(0,...ys):Math.max(...ys)),lo=sk[0],hi=sk.at(-1);
  const L=Math.max(...sk.map(v=>skr(v).length))*7+10,Rr=10,T=12,D=26,w=W-L-Rr,h=Hh-T-D,Y=v=>T+h*(1-(v-lo)/(hi-lo)),n=P.length;
  const X=i=>o.typ==='slupki'?L+w*(i+.5)/Math.max(n,4):L+(n>1?w*i/(n-1):w/2);
  let g=sk.map(v=>`<line x1="${L}" x2="${W-Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v===0?'#6177ab':'#22304f'}"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end">${skr(v)}</text>`).join('');
  if(o.typ==='slupki'){const b=Math.min(24,w/Math.max(n,4)-2);
    P.forEach((p,i)=>{const y0=Y(0),y1=Y(p.y),hh=Math.max(1,Math.abs(y1-y0)),x=X(i)-b/2,r=Math.min(4,hh,b/2);
      g+=`<path data-i="${i}" fill="${K1}" d="${p.y>=0?`M${x} ${y0}V${y0-hh+r}q0 ${-r} ${r} ${-r}h${b-2*r}q${r} 0 ${r} ${r}V${y0}Z`:`M${x} ${y0}V${y0+hh-r}q0 ${r} ${r} ${r}h${b-2*r}q${r} 0 ${r} ${-r}V${y0}Z`}"/>`});
  }else for(const [k,kol] of o.serie||[[undefined,K1]]){
    const q=P.map((p,i)=>[X(i),Y(p.y),p.k]).filter(p=>p[2]===k);if(!q.length)continue;
    if(!o.serie&&q.length>1)g+=`<path fill="url(#${id}g)" d="M${q[0][0]} ${Y(Math.max(lo,Math.min(hi,0)))}L${q.map(a=>a[0]+' '+a[1]).join('L')}V${Y(Math.max(lo,Math.min(hi,0)))}Z"/>`;
    g+=`<path fill="none" stroke="${kol}" stroke-width="2" stroke-linejoin="round" d="M${q.map(a=>a[0]+' '+a[1]).join('L')}"/>`;
    for(const a of q.length<=16?q:q.slice(-1))g+=`<circle cx="${a[0]}" cy="${a[1]}" r="4.5" fill="${kol}" stroke="#0e1735" stroke-width="2"/>`;
  }
  const dz=t=>new Date(t).toLocaleDateString('pl-PL',{day:'numeric',month:'numeric'}),jeden=dz(P[0].t)===dz(P[n-1].t),kr=t=>jeden?new Date(t).toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'}):dz(t),ta=kr(P[0].t),tb=kr(P[n-1].t);
  g+=o.typ==='slupki'?P.map((p,i)=>n<=10||i%Math.ceil(n/8)===0?`<text x="${X(i)}" y="${Hh-6}" text-anchor="middle">${i+1+(o.od||0)}</text>`:'').join(''):`<text x="${n>1?L:X(0)}" y="${Hh-6}"${n>1?'':' text-anchor="middle"'}>${ta}</text>${n>1?`<text x="${W-Rr}" y="${Hh-6}" text-anchor="end">${tb}</text>`:''}`;
  el.innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" role="img" tabindex="0" aria-label="${E(o.opis)}"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${K1}" stop-opacity=".34"/><stop offset="1" stop-color="${K1}" stop-opacity=".03"/></linearGradient></defs>${g}<line class="kr" y1="${T}" y2="${T+h}" stroke="#b3c0e0" stroke-width="1" visibility="hidden"/></svg><div class="tip" role="status" hidden></div>`;
  const svg=el.firstChild,tip=el.lastChild,li=svg.querySelector('.kr');let ak=-1;
  const pokaz=i=>{ak=i;const p=P[i],x=X(i);tip.hidden=false;tip.innerHTML=`<b>${E(p.tip[0])}</b>${p.tip.slice(1).map(E).join('<br>')}`;
    tip.style.transform=`translate(${Math.max(0,Math.min(W-tip.offsetWidth,x>W/2?x-tip.offsetWidth-12:x+12))}px,${Math.max(0,Math.min(Hh-tip.offsetHeight,Y(p.y)-tip.offsetHeight/2))}px)`;
    li.setAttribute('x1',x);li.setAttribute('x2',x);li.setAttribute('visibility',o.typ==='slupki'?'hidden':'visible');svg.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('opacity',b.dataset.i==i?1:.55))};
  const schowaj=()=>{ak=-1;tip.hidden=true;li.setAttribute('visibility','hidden');svg.querySelectorAll('[data-i]').forEach(b=>b.removeAttribute('opacity'))};
  svg.addEventListener('pointermove',e=>{const x=e.clientX-svg.getBoundingClientRect().left;let b=0;for(let i=1;i<n;i++)if(Math.abs(X(i)-x)<Math.abs(X(b)-x))b=i;pokaz(b)});
  svg.addEventListener('pointerleave',schowaj);svg.addEventListener('blur',schowaj);
  svg.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();pokaz(Math.max(0,Math.min(n-1,ak<0?(d>0?0:n-1):ak+d)))}});
  wykresy[id]={klucz};
}
const pusty=(id,t)=>{const h=`<p class="dim" style="padding:20px 0">${t}</p>`;if(wykresy[id]?.klucz!==h){$(id).innerHTML=h;wykresy[id]={klucz:h}}};

const IS={wzrost:ik('M4 18l6-6 4 3 6-8M15 7h5v5'),slupki:ik('M5 20v-7M12 20V5M19 20v-10'),saldo:ik('M4 7h15v12H4ZM4 7l11-3v3M15 13h4'),cena:ik('M4 4h8l8 8-8 8-8-8ZM8 8v.1'),trasa:ik('M6 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7'),towar:ik('M4 8l8-4 8 4v8l-8 4-8-4ZM4 8l8 4 8-4M12 12v8'),okr:ik('M19 12a7 7 0 1 1-2-5M19 4v4h-4')};
const odm=n=>n===1?'okrążenie':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'okrążenia':'okrążeń';
szuflada('staty','p','940px','Statystyki handlu',`<div id="stt" role="tablist" aria-label="Rodzaj statystyk">${[['prz','wzrost','Przegląd'],['tra','trasa','Trasy'],['tow','towar','Towary'],['okr','okr','Okrążenia']].map(([k,i,n])=>`<button type="button" role="tab" id="st-${k}" data-st="${k}" aria-controls="sp-${k}">${IS[i]}${n}</button>`).join('')}</div>
<div role="tabpanel" id="sp-prz" aria-labelledby="st-prz"><div id="ssu"></div><div class="wyk"><section><div class="gl"><h3>${IS.wzrost}Łączny zysk z handlu</h3></div><div class="wk" id="w1"></div></section>
<section><div class="gl"><h3>${IS.saldo}Saldo</h3></div><div class="wk" id="w3"></div></section></div></div>
<div role="tabpanel" id="sp-tra" aria-labelledby="st-tra"><div id="str"></div></div>
<div role="tabpanel" id="sp-tow" aria-labelledby="st-tow"><div id="sto"></div><div class="wyk"><section><div class="gl"><h3>${IS.cena}Ceny za SCU</h3><select id="wto" aria-label="Towar"></select></div><div class="leg"><span><i style="background:${K1}"></i>kupno</span><span><i style="background:${K2}"></i>sprzedaż</span></div><div class="wk" id="w4"></div></section></div></div>
<div role="tabpanel" id="sp-okr" aria-labelledby="st-okr"><div class="wyk" style="margin:0 0 14px"><section><div class="gl"><h3>${IS.slupki}Kolejne okrążenia</h3><select id="wmi" aria-label="Co pokazać"><option value="pl">zysk</option><option value="h">zysk na godzinę</option><option value="m">czas w minutach</option></select></div><div class="wk" id="w2"></div></section></div><div id="sok"></div></div>
<p class="dim" style="margin-top:16px;font-size:15px">Zysk to wartość sprzedaży minus koszt zakupu z opłatą za załadunek. Towar na pokładzie jeszcze się nie liczy.</p>`);
let stT=localStorage.getItem('sc-staty');
const stTab=k=>{stT=$('sp-'+k)?k:'prz';localStorage.setItem('sc-staty',stT);$('stt').querySelectorAll('button').forEach(b=>{const v=b.dataset.st===stT;b.setAttribute('aria-selected',String(v));b.tabIndex=v?0:-1;$('sp-'+b.dataset.st).hidden=!v});$('staty').scrollTop=0;pokazStaty()};
$('stt').addEventListener('click',e=>{const k=e.target.closest('[data-st]')?.dataset.st;if(k)stTab(k)});
$('stt').addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const b=[...$('stt').children],n=b[(b.findIndex(x=>x.dataset.st===stT)+d+b.length)%b.length];stTab(n.dataset.st);n.focus()});
for(const i of ['wmi','wto'])$(i).addEventListener('change',()=>pokazStaty());
addEventListener('resize',()=>pokazStaty());
function pokazStaty(){
  if(!$('staty').open)return;
  const w=staty(),okr=w.okr.filter(o=>o.cale),n=t=>t==='poza'?'Poza trasami':(R[t]?.n||t).replace(/^Stanton: /,''),ms=okr.reduce((a,o)=>a+o.ms,0),naj=okr.reduce((a,o)=>!a||o.pl>a.pl?o:a,null);
  set('ssu',`<div class="sx1">Zysk z handlu<b>${F(w.zysk)}</b>${okr.length?`${okr.length} ${odm(okr.length)}, średnio ${F(okr.reduce((a,o)=>a+o.pl,0)/okr.length)} w ${min(ms/okr.length/1e3)}`:'Jeszcze bez pełnego okrążenia'}</div>`+[['Zysk na SCU',w.scu?F(w.zysk/w.scu):'–'],['Sprzedane SCU',F(w.scu)],['Najlepsze okrążenie',naj?F(naj.pl):'–'],['Opłaty za załadunek',F(w.op)]].map(a=>`<div>${a[0]}<b>${a[1]}</b></div>`).join(''));
  w.kum.length?wykres('w1',{typ:'linia',zero:true,opis:'Łączny zysk po kolejnych sprzedażach, teraz '+F(w.zysk)+' aUEC',p:[{t:w.kum[0].t,y:0,tip:['0 aUEC','Początek']},...w.kum.map(k=>({t:k.t,y:k.y,tip:[F(k.y)+' aUEC',zn(k.d)+' z tej sprzedaży',k.x.replace(/ \(.*/,''),data(k.t)]}))]}):pusty('w1','Wykres pojawi się po pierwszej sprzedaży.');
  const mi=$('wmi').value,os=okr.slice(-20),war=o=>mi==='pl'?o.pl:mi==='m'?o.ms/6e4:o.pl/o.ms*36e5;
  os.length?wykres('w2',{typ:'slupki',zero:true,od:okr.length-os.length,opis:'Wyniki kolejnych okrążeń',p:os.map(o=>({t:o.t,y:war(o),tip:[mi==='m'?min(o.ms/1e3):F(war(o))+(mi==='h'?' aUEC/h':' aUEC'),n(o.id),mi==='m'?F(o.pl)+' aUEC':min(o.ms/1e3),data(o.t)]}))}):pusty('w2','Wykres pojawi się po pierwszym pełnym okrążeniu.');
  const sa=w.sal.slice(-60);
  sa.length?wykres('w3',{typ:'linia',zero:true,opis:'Saldo po kolejnych wpisach w dzienniku',p:sa.map(k=>({t:k.t,y:k.y,tip:[F(k.y)+' aUEC',k.x,data(k.t)]}))}):pusty('w3','Wykres pojawi się po pierwszym wpisie w dzienniku.');
  const tw=Object.keys(w.ceny),op=tw.map(c=>`<option>${E(c)}</option>`).join(''),byl=$('wto').value;
  if(last.wto!==op){set('wto',op);if(tw.includes(byl))$('wto').value=byl}
  const ce=(w.ceny[$('wto').value]||[]).slice(-40);
  ce.length?wykres('w4',{typ:'linia',serie:[[true,K1],[false,K2]],opis:'Ceny kupna i sprzedaży: '+$('wto').value,p:ce.map(k=>({t:k.t,y:k.y,k:k.kup,tip:[F(k.y)+' aUEC za SCU',k.x.replace(/ \(.*/,''),data(k.t)]}))}):pusty('w4','Wykres pojawi się po pierwszym zakupie.');
  const tr=Object.values(w.tr).filter(t=>t.scu||t.okr||t.op).sort((a,b)=>b.zysk-a.zysk);
  const mt=Math.max(1,...tr.map(t=>Math.abs(t.zysk))),kom=t=>`<p class="dim">${t}</p>`;
  set('str',tr.length?`<div class="sxt">${tr.map(t=>{const pelna=(R[t.id]?.l.length||2)>1;return `<div><div class="sxn"><h4>${E(n(t.id))}</h4>${t.scu?`<b>${F(t.zysk)}</b>`:plak('','Jeszcze bez sprzedaży')}</div>${t.scu?`<div class="sxb${t.zysk<0?' strata':''}" style="--q:${Math.abs(t.zysk)/mt*100}%"></div><div class="sxc"><span><strong>${F(t.zysk/t.scu)}</strong> na SCU</span>${t.okr?`<span><strong>${t.okr}</strong> ${odm(t.okr)}</span><span>średnio <strong>${F(t.okrZysk/t.okr)}</strong> w ${min(t.ms/t.okr/1e3)}</span>${pelna&&t.ms>6e4?`<span><strong>${F(t.okrZysk/t.ms*36e5)}</strong> na godzinę</span>`:''}`:'<span>Bez pełnego okrążenia</span>'}</div>`:''}</div>`}).join('')}</div>`:kom('Statystyki pojawią się po pierwszej sprzedaży.'));
  const to=Object.values(w.tow).sort((a,b)=>b.zysk-a.zysk);
  set('sto',to.length?`<div class="sxg">${to.map(g=>{const k=g.kup?g.koszt/g.kup:0,p=g.sprz?g.przych/g.sprz:0,m=k&&p?Math.round((p/k-1)*100):null;return `<div><div class="sxn"><h4>${E(g.c)}</h4><b>${g.scu?F(g.zysk):'–'}</b></div><div class="ce"><span>śr.&nbsp;kupno<strong>${k?F(k):'–'}</strong></span>${IKR[2]}<span>śr.&nbsp;sprzedaż<strong>${p?F(p):'–'}</strong></span></div>${(mr=>g.kup?`<i style="--q:${Math.min(100,g.sprz/g.kup*100)}%"></i><div class="sxn"><small>Sprzedane ${F(g.sprz)} z ${F(g.kup)} SCU</small>${mr}</div>`:`<div class="sxn"><small>Sprzedane ${F(g.sprz)} SCU</small>${mr}</div>`)(m==null?'':`<span class="plk ${m>0?'ok':'zle'}">${m>0?'+':m<0?'−':''}${Math.abs(m)}%</span>`)}</div>`}).join('')}</div>`:kom('Brak zakupów.'));
  set('sok',okr.length?`<ol class="sxo">${okr.slice(-20).reverse().map(o=>`<li><span>${data(o.t)}</span><b>${E(n(o.id))}</b><span class="zn">${o===naj&&okr.length>1?plak('ok','Najlepsze'):''}</span><span>${min(o.ms/1e3)}</span><b>${F(o.pl)}</b></li>`).join('')}</ol>`:kom('Tu pojawi się każde pełne okrążenie.'));
}
stTab(stT);

// ---------- potencjalne trasy
const lt=szuflada('trasy','','780px','Potencjalne trasy',`<p class="dim" id="tri"></p>
<div class="flt"><label for="tsy">Układ<select id="tsy"><option>Stanton</option><option>Pyro</option><option>Nyx</option></select></label>
<label for="tso">Najpierw pokaż<select id="tso"><option value="zysk">największy zysk na okrążenie</option><option value="godz">największy zysk na godzinę</option><option value="scu">największy zysk na SCU</option><option value="sek">najkrótsze okrążenie</option></select></label>
<label for="tsc">Gdzie lądować<select id="tsc" data-cel><option value="stacje">tylko stacje</option><option value="placowki">stacje i placówki, bez miast</option><option value="wszedzie">wszędzie, także miasta</option></select></label>
<label for="tsz">Zapas towaru<select id="tsz" data-zap><option value="pewny">tylko pewny, od 1500 SCU</option><option value="pelny">na pełny ładunek, od 192 SCU</option><option value="kazdy">każdy, także mniejszy</option></select></label>
<label for="tbu">Budżet aUEC<input id="tbu" inputmode="numeric" autocomplete="off"></label>
<label class="cz" for="tau"><input type="checkbox" id="tau" checked>Tylko automatyczny załadunek</label></div>
<p id="trk" class="warn" role="status"></p><div id="trl"></div><p id="trw"></p>
<p class="dim" style="margin-top:16px;font-size:15px">Ceny, zapasy i popyt: UEX i nowsze dane z SC Trade Tools, zgłoszenia graczy z ostatnich 7 dni. Twoja cena z terminala zastępuje je, gdy jest nowsza. Tylko legalne towary. <span data-sto></span> Zysk uwzględnia opłatę za załadunek, ale nie paliwo. Ładunek nie przekracza znanego wolnego miejsca w skupie. Czas i zysk na godzinę są szacowane: tabela załadunku z danych gry 5.0 plus lot przeliczony z przelotu MIC-L1 – HUR-L5 i prędkości napędu statku.</p>`);
let lista=null,wlasny=null,ile=6,licz=0,klucz='',kiedy=0,trwa=false;
const budzet=()=>{if(wlasny!=null)return wlasny;const S=H.S,p=H.pri(S.route,S.step<2?0:1);return Math.max(0,(S.bal||0)+(S.hold||0)*(p.sell||0)-(S.res||0))};
async function wczytaj(sila){
  if(!H.gotowe||document.body.dataset.tab!=='handel'||trwa)return;
  const k=[$('tsy').value,$('tau').checked,H.S.zap,H.S.cel,H.statek().id,Math.round(budzet()/1e3),JSON.stringify(C.docs['prices/'+H.S.route])].join();
  if(!sila&&k===klucz&&Date.now()-kiedy<(lista?.licze?4e3:6e5))return;
  trwa=true;const nr=++licz;
  try{const j=await C.api(`/api/trasy?system=${encodeURIComponent($('tsy').value)}&auto=${$('tau').checked?1:0}&budzet=${Math.round(budzet())}`);if(nr===licz){lista=j;klucz=k;kiedy=Date.now()}}
  catch(e){lista??={trasy:[],blad:true,at:0};klucz=k;kiedy=Date.now()-54e4}
  trwa=false;pokazTrasy();
}
function pokazTrasy(){
  zapWybor();
  if(document.activeElement!==$('tbu'))$('tbu').value=F(budzet());
  if(!lista){set('tri','Pobieram ceny z UEX…');return}
  set('tri',(lista.blad?'UEX teraz nie odpowiada. ':'')+(lista.zr2?.blad?'SC Trade Tools teraz nie odpowiada. ':'')+(lista.at?'Ceny pobrane '+wiek(lista.at)+'. ':'')+(wlasny==null?'Budżet to Twoje saldo i spodziewana wartość ładunku, bez rezerwy.':'Budżet wpisany ręcznie. Wyczyść pole, żeby wrócić do salda.')+(lista.licze?' Doliczam odległości…':'')+(H.S.cel==='placowki'&&$('tau').checked?' Placówki mają tylko ręczny załadunek. Odznacz „Tylko automatyczny załadunek”, żeby je zobaczyć.':''));
  const s=$('tso').value,S=H.S,w=lista.trasy.slice().sort((a,b)=>s==='sek'?(a.sek??1e9)-(b.sek??1e9):(b[s]??-1)-(a[s]??-1)),zm=staty().tr;
  const stop=S.hold>0?'Najpierw sprzedaj ładunek':C.docs['state/ask']?'Najpierw odpowiedz na pytanie':'';
  set('trl',w.length?w.slice(0,ile).map(t=>{
    const m=t.id===S.route,z=zm[t.id],tu=C.live?.status==='ok'&&C.live.loc&&t.a.some(n=>norm(C.live.loc.h.slice(1).join(' ')).includes(norm(n)));
    return karta({m,t,tyt:t.n.replace(/^\w+: /,''),jedn:'Zysk na okrążenie',nogi:t.l.map((y,i)=>noga(y,(i?t.B:t.A).n,(i?t.A:t.B).n)),
      znaki:[m&&plak('tu','Lecisz tą trasą'),tu&&plak('tu','Zaczynasz tutaj'),!t.stacje&&plak('',t.miasto?'Miasto':'Placówka'),!t.auto&&plak('','Ręczny załadunek'),t.sys!=='Stanton'&&plak('','Układ bez ochrony')],
      stopka:[t.l.length<2?'Powrót bez ładunku.':'',z?.okr?`Twoja średnia: <b>${F(z.okrZysk/z.okr)}</b> w ${min(z.ms/z.okr/1e3)}.`:'',`Najstarsza cena ${wiek(t.wiek)}.`].filter(Boolean).join(' '),
      akcja:m?'':`<button data-tr="${E(t.id)}"${stop?` disabled title="${stop}"`:''}>Wybierz</button>`})}).join(''):`<p style="margin-top:14px">${lista.blad&&!lista.at?'Nie udało się pobrać cen. Spróbuję ponownie za minutę.':'Przy tych ustawieniach nie ma opłacalnej trasy. Możesz złagodzić warunek zapasu albo miejsca lądowania.'}</p>`);
  set('trw',w.length>6?`<button data-wt style="margin-top:14px">${ile>6?'Pokaż mniej':'Pokaż więcej tras'}</button>`:'');
  lt.querySelectorAll('[data-tr]').forEach(b=>{b.disabled=!!stop});
  const k=stop&&w.length?stop+', żeby zmienić trasę.':'';if(!blad&&$('trk').textContent!==k)$('trk').textContent=k;
}
let blad=0;
lt.addEventListener('click',async e=>{
  if('wt' in e.target.dataset){ile=ile>6?6:20;pokazTrasy();return}
  const id=e.target.dataset.tr;if(!id)return;
  e.target.disabled=true;
  try{await C.api('/api/trasa',{id});await C.wczytaj();lt.close();obecna();pokazTrasy();$('now').scrollIntoView()}
  catch(x){$('trk').textContent=x.message;clearTimeout(blad);blad=setTimeout(()=>{blad=0;last.trl='';pokazTrasy()},6000)}
});
for(const i of ['tsy','tau'])$(i).addEventListener('change',()=>wczytaj(true));
$('tso').addEventListener('change',pokazTrasy);
$('tbu').addEventListener('change',e=>{const d=e.target.value.replace(/\D/g,'');wlasny=d?Math.min(+d,1e10):null;e.target.blur();wczytaj(true)});
const krok=()=>{if(!H.gotowe||document.body.dataset.tab!=='handel')return;obecna();pokazStaty();pokazTrasy();wczytaj()};
setInterval(krok,1000);addEventListener('hashchange',krok);
});
