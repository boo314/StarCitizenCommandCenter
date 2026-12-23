// Zużycie paliwa kwantowego, uczone z telemetrii: część zbiornika na 1 Gm lotu.
// Dane fabryczne (4.10.3) dla RAFT-a dają 0,09% na Gm, a pomiar w 5.0 0,278%, dlatego liczy się pomiar.
export const START={ARGO_RAFT:{r:.00278,gm:13.6}}; // zmierzone u gracza 23.12.2026, 13,6 Gm lotu
const KROK=3,PAMIEC=30; // Gm między pomiarami; waga starszych pomiarów, żeby nowy napęd szybko zmienił wynik
export function ucz(m,stare,{id,state,dist,qf}){
  if(state!==4||!(dist>0)||qf==null||!id){m.s=null;return null}
  const p=m.s;
  if(!p||p.id!==id||dist>p.dist+1e8||qf>p.qf+.001){m.s={id,dist,qf};return null}
  const gm=(p.dist-dist)/1e9;if(gm<KROK)return null;
  const r=(p.qf-qf)/gm;m.s={id,dist,qf};
  if(!(r>2e-4&&r<.05))return null;
  const w=Math.min(stare?.gm||0,PAMIEC);return {r:((stare?.r||0)*w+r*gm)/(w+gm),gm:Math.round(((stare?.gm||0)+gm)*10)/10};
}
// Droga skokami od ostatniej stacji (Gm). W kosmosie gra nie podaje nazwy stacji, więc tak widać, że lot się skończył.
export function droga(m,lot,{state,dist,h}){
  if((h?.length||0)>=3&&state!==4){m.d=null;return lot?.gm===0?null:{gm:0}}
  if(state!==4||!(dist>0)){m.d=null;return null}
  const p=m.d;m.d=dist;if(!lot||p==null||dist>=p)return null;
  return {gm:lot.gm+(p-dist)/1e9};
}
