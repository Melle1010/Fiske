// Räknar ut egenskaperna och priserna för spön, beten och båtar i de nya världarna ur Nordens stegar, och skriver stege.json. Kör: node varldar/stege.mjs
const S={storlek:[1,1.15,1.3,1.45,1.6,1.85,2.05,2.3,2.6,2.9,3.2],sallsynt:[1,1.1,1.25,1.4,1.6,1.8,2.1,2.5,3,3.6,4.3],napp:[1,.92,.86,.8,.76,.72,.68,.64,.6,.56,.52],pris:[0,400,1500,4500,12000,30000,60000,140000,330000,700000,1600000],chans:[0,0,0,0,0,.06,.1,.13,.17,.21,.26],max:[1,1,1,1,1,2,2,3,3,4,5]};
const B={sallsynt:[1,1.04,1.08,1.12,1.17,1.22,1.28,1.34,1.4,1.47,1.55,1.65],storlek:[1,1.03,1.06,1.1,1.13,1.17,1.2,1.24,1.28,1.32,1.36,1.4],napp:[1,.97,.95,.93,.91,.89,.87,.85,.83,.81,.79,.76],pris:[0,150,600,1800,5000,9000,16000,40000,70000,160000,350000,850000],fler:[0,0,0,0,0,0,.02,.03,.04,.05,.06,.08]};
const T={fart:[1,1.5,2,2.6,3.2,4],broms:[1,1.4,1.8,2.3,2.8,3.4],pris:[0,6000,25000,70000,230000,950000]};
const ip=(L,n,i)=>{const x=i/(n-1)*(L.length-1),a=Math.min(L.length-2,Math.floor(x));return L[a]+(L[a+1]-L[a])*(x-a)}, ig=(L,n,i)=>{if(!i)return 0;const x=1+(i-1)/(n-2)*(L.length-2),a=Math.min(L.length-2,Math.floor(x));return Math.exp(Math.log(L[a])+(Math.log(L[a+1])-Math.log(L[a]))*(x-a))};
const r2=x=>+x.toFixed(2),rund=x=>{if(!x)return 0;const p=10**(Math.floor(Math.log10(x))-1);return Math.round(x/p)*p};
export const stege=(ns,nb,nt,k)=>{const f=(L,n)=>i=>rund(ig(L,n,i)*(i<3?1:k**Math.min(1,(i-2)/3)));
 return {spon:Array.from({length:ns},(_,i)=>{const c=ip(S.chans,ns,i),m=Math.round(ip(S.max,ns,i));return{pris:f(S.pris,ns)(i),storlek:r2(ip(S.storlek,ns,i)),sallsynt:r2(ip(S.sallsynt,ns,i)),napp:r2(ip(S.napp,ns,i)),...(c>=.05?{fler:{max:Math.max(2,m),chans:r2(c)}}:{})}}),
 beten:Array.from({length:nb},(_,i)=>{const c=ip(B.fler,nb,i);return{pris:f(B.pris,nb)(i),sallsynt:r2(ip(B.sallsynt,nb,i)),storlek:r2(ip(B.storlek,nb,i)),napp:r2(ip(B.napp,nb,i)),...(c>=.018?{fler:r2(c)}:{})}}),
 batar:Array.from({length:nt},(_,i)=>({pris:f(T.pris,nt)(i),fart:r2(ip(T.fart,nt,i)),broms:r2(ip(T.broms,nt,i))}))}};
const V={nordamerika:[12,12,6,1.5],amazonas:[13,13,7,2.2],afrika:[14,14,8,3],korallhavet:[16,16,9,4.2],urtiden:[17,17,10,4.8]};
import fs from 'fs';
const ut={};for(const v in V){ut[v]=stege(...V[v]);const s=x=>x.reduce((a,b)=>a+b.pris,0);console.log(v,s(ut[v].spon),s(ut[v].beten),s(ut[v].batar), ut[v].spon.map(x=>x.pris).join(' '))}
fs.writeFileSync(new URL('stege.json', import.meta.url),'{\n'+Object.entries(ut).map(([v,o])=>` "${v}": {\n`+Object.entries(o).map(([k,L])=>`  "${k}": [\n`+L.map(x=>'   '+JSON.stringify(x)).join(',\n')+'\n  ]').join(',\n')+'\n }').join(',\n')+'\n}\n');
