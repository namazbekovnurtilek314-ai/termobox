/* Все посылки: размеры, детали, вес. Общий файл для 3D-страницы и страницы «Расчёты». Без DOM.
   Координаты: x — ширина, y — глубина, z — высота, мм; pos — минимальный угол детали. */
(function(root){
'use strict';
const E=root.Engine,r1=x=>Math.round(x*10)/10;
const KG={20:[1.66,2.85],40:[1.47,3.09],60:[1.71,3.34]};           // PCM, кг: зима, лето
const KIT={20:[7100,8300],40:[7800,9400],60:[9000,10600]};          // комплект, сом, партия 100 (итог удешевления)
const RACK={20:[[4,5,1,1]],40:[[5,4,1,2]],60:[[2,10,3,1]]};         // гнёзд по ширине и глубине в подставке, подставок по ширине и глубине
const FIX=6625;                                                     // брокер, разрешение, документы, сборка — сом за рейс
/* доставка: 0,5 кг 13 000 и 1 кг 16 000 (DHL), дальше +3 000 за 0,5 кг (предположение) */
const dhl=kg=>kg<=.5?13000:16000+6000*(kg-1),up=x=>Math.max(.5,Math.ceil(x*2-1e-9)/2);
const vw=o=>o[0]*o[1]*o[2]/5e6;
const labels=(W,D,H,st)=>{const f=(w,h,mw,mh)=>{const k=Math.min(1,mw/w,mh/h);return [Math.round(w*k),Math.round(h*k)]};
 const a=f(100,50,D-24,H*.5),u=f(60,60,W-24,H*.52),g=f(60,40,D-24,H*.45),t=f(160,110,W-20,D-20);
 return [{k:'l_ex',type:'film',shape:'label',face:'+x',center:[D/2,H*.62],wh:a,text:'EXEMPT HUMAN SPECIMEN',mass:.002,at:[st]},{k:'l_up',type:'film',shape:'label',face:'±y',center:[W/2,H*.62],wh:u,text:'↑↑ THIS WAY UP',mass:.002,at:[st]},
  {k:'l_fr',type:'film',shape:'label',face:'-x',center:[D/2,H*.62],wh:g,text:'FRAGILE',mass:.002,at:[st]},{k:'l_awb',type:'film',shape:'label',face:'+z',center:[W/2,D/2],wh:t,text:'AWB / DOCUMENTS',mass:.01,at:[st]}]};

/* ---------- кровь ---------- */
function blood(n,s){
 const b=E.build({n,kg:KG[n][s],wall:'glass',d:15}),out=b.ext.map(x=>Math.round(x)),[W,D,H]=out,M=E.MOD[n],t=(W-60-M[0])/2,cw=W-60,cd=D-60,kg=KG[n][s],A=30,z0=A+t,P=[];
 const v=[cw*cd,cw*cd,cd*M[2],cd*M[2],M[0]*M[2],M[0]*M[2]],sv=v.reduce((a,x)=>a+x,0),pm=i=>({mass:kg*v[i]/sv,shell:kg*.04*v[i]/sv});
 const ve=a=>a[0]*a[1]*a[2]/1e9,eVip=290*(ve([W-30,D-30,H-30])-ve([cw,cd,H-60])),eEps=20*(ve([W-10,D-10,H-10])-ve([W-30,D-30,H-30])),card=b.gross-n*.024-kg*1.04-eVip-eEps-.035*(n/20)-.09;
 P.push({k:'carton',shape:'hollowBox',pos:[0,0,0],size:[W,D,H-5],wall:5,bottom:5,mat:'Гофрокартон',mass:card*.72,at:[2]},{k:'flaps',shape:'flaps',pos:[0,0,H-5],size:[W,D,5],mat:'Гофрокартон',mass:card*.18,at:[2,8]},
  {k:'liner',type:'film',shape:'box',pos:[5.5,5.5,5.5],size:[W-11,D-11,H-11],mat:'Плёнка ПЭ',mass:.01,at:[2]},
  {k:'eps',shape:'hollowBox',pos:[5,5,5],size:[W-10,D-10,H-35],wall:10,bottom:10,mat:'EPS',mass:eEps*.78,at:[3]},{k:'vip',shape:'hollowBox',pos:[15,15,15],size:[W-30,D-30,H-45],wall:15,bottom:15,mat:'VIP',mass:eVip*.84,at:[3]},
  {k:'pcm',sd:'b',shape:'box',pos:[A,A,A],size:[cw,cd,t],mat:'PCM',...pm(0),at:[4]},{k:'pcm',sd:'l',shape:'box',pos:[A,A,z0],size:[t,cd,M[2]],mat:'PCM',...pm(2),at:[4]},{k:'pcm',sd:'r',shape:'box',pos:[W-A-t,A,z0],size:[t,cd,M[2]],mat:'PCM',...pm(3),at:[4]},
  {k:'pcm',sd:'f',shape:'box',pos:[z0,A,z0],size:[M[0],t,M[2]],mat:'PCM',...pm(4),at:[4]},{k:'pcm',sd:'k',shape:'box',pos:[z0,D-A-t,z0],size:[M[0],t,M[2]],mat:'PCM',...pm(5),at:[4]});
 const [nx,ny,bx,by]=RACK[n][0],bw=M[0]/bx,bd=M[1]/by,R=[],bags=[],abs=[],racks=[],pads=[],grids=[];
 for(let i=0;i<bx;i++)for(let j=0;j<by;j++){const x=z0+i*bw,y=z0+j*bd,g=1.5;bags.push([x,y,z0]);abs.push([x+g,y+g,z0+.6]);racks.push([x+g,y+g,z0+3]);pads.push([x+g,y+g,z0+118]);grids.push({nx,ny,cx0:x+bw/2-(nx-1)*10,cy0:y+bd/2-(ny-1)*10,pitch:20})}
 const S=[r1(bw-3),r1(bd-3)],q=n/20,hol={nx,ny,pitch:20,ox:S[0]/2-(nx-1)*10,oy:S[1]/2-(ny-1)*10,d:16.5,depth:70};
 P.push({k:'bag',type:'envelope',shape:'boxes',pos:bags,size:[r1(bw),r1(bd),M[2]],mat:'Пакет 95 кПа',mass:.02*q,at:[1,5]},{k:'abs',shape:'boxes',pos:abs,size:[...S,2],mat:'Абсорбент',mass:.015*q,at:[1,5]},
  {k:'rack',shape:'racks',pos:racks,size:[...S,80],holes:hol,mat:'EPE',mass:.02*q,at:[1,5]},{k:'tube',shape:'tubeGrid',grids,z0:z0+13,mat:'Стекло',mass:.024*n,at:[1,5]},{k:'pad',shape:'boxes',pos:pads,size:[...S,10],mat:'EPE',mass:.004*q,at:[1,5]},
  {k:'logger',shape:'box',pos:[pads[0][0]+4,pads[0][1]+8,z0+128],size:n===60?[33,69,5]:[69,33,5],mat:'Логгер',mass:.03,at:[1,5]},
  {k:'pcm',sd:'t',shape:'box',pos:[A,A,z0+M[2]],size:[cw,cd,t],mat:'PCM',...pm(1),at:[6]},
  {k:'lidvip',shape:'box',pos:[15,15,H-30],size:[W-30,D-30,15],mat:'VIP',mass:eVip*.16,at:[7]},{k:'lidcap',shape:'lidCap',pos:[5,5,H-30],size:[W-10,D-10,25],rim:10,top:10,mat:'EPS',mass:eEps*.22,at:[7]},...labels(W,D,H,8));
 P.push({k:'tape',type:'virtual',shape:'none',mass:0,at:[8]});
 const sum=P.reduce((a,p)=>a+(p.mass||0)+(p.shell||0),0);P[P.length-1].mass=Math.max(0,b.gross-sum);
 return fin({kind:'blood',n,s,cap:n,outer:out,gross:b.gross,t,mod:M,bags:n/20,per:n/(n/20),parts:P,steps:8,into:5,kit:KIT[n][s],fix:FIX,sim:b})}

/* ---------- блоки и стёкла ---------- */
/* it — место на одну вещь вместе с пакетиком или плёнкой; grid — вещей по ширине, глубине, высоте */
const DRY={blocks:{it:[45,32,14],m:.0092,opt:[[[3,3,4]],[[4,4,5]]],sum:[2,4,5]},slides:{it:[94,49,30],m:.0371,opt:[[[1,3,3]],[[2,2,5]]],sum:[1,2,4]}};
function dry(kind,i,s){
 const q=DRY[kind],g=s?q.sum:q.opt[i][0],n=g[0]*g[1]*g[2],B=s?5:8,F=s?20:0,C=4,o=C+F+B,L=g.map((x,k)=>x*q.it[k]),gel=s?20:0,out=[L[0]+2*o,L[1]+2*o,L[2]+gel+2*o],[W,D,H]=out,P=[];
 const ar=2*(W*D+D*H+W*H)/1e6,card=ar*.45*1.35,ve=a=>a[0]*a[1]*a[2]/1e9,eps=s?20*(ve([W-8,D-8,H-8])-ve([W-48,D-48,H-48])):0,bub=ar*(s?.18:.27),last=s?7:5,z0=o;
 P.push({k:'carton',shape:'hollowBox',pos:[0,0,0],size:[W,D,H-C],wall:C,bottom:C,mat:'Гофрокартон',mass:card*.78,at:[2]},{k:'flaps',shape:'flaps',pos:[0,0,H-C],size:[W,D,C],mat:'Гофрокартон',mass:card*.22,at:[2,last]});
 if(s)P.push({k:'foam',shape:'hollowBox',pos:[C,C,C],size:[W-2*C,D-2*C,H-2*C-F],wall:F,bottom:F,mat:'EPS',mass:eps*.8,at:[3]});
 const b0=C+F,bh=H-2*b0-B;
 P.push({k:'bubble',shape:'hollowBox',pos:[b0,b0,b0],size:[W-2*b0,D-2*b0,bh],wall:B,bottom:B,mat:'Пузырьковая плёнка',mass:bub*.8,at:[s?3:2]},
  {k:'sbag',type:'envelope',shape:'box',pos:[o+.4,o+.4,z0+.4],size:[L[0]-.8,L[1]-.8,L[2]-.8],mat:'Общий пакет',mass:.015,at:[1,s?4:3]},
  {k:kind==='blocks'?'block':'mailer',shape:'cells',item:kind==='blocks'?'block':'mailer',pos:[o,o,z0],grid:g,pitch:q.it,size:q.it,mat:kind==='blocks'?'Парафин':'Футляр',mass:n*q.m,at:[1,s?4:3]});
 if(s)P.push({k:'gel',shape:'box',pos:[o+4,o+4,z0+L[2]+2],size:[L[0]-8,L[1]-8,gel-4],mat:'Гель',mass:.3,at:[5]});
 P.push({k:'btop',shape:'box',pos:[b0,b0,H-b0-B],size:[W-2*b0,D-2*b0,B],mat:'Пузырьковая плёнка',mass:bub*.2,at:[s?5:4]});
 if(s)P.push({k:'foamlid',shape:'box',pos:[C,C,H-C-F],size:[W-2*C,D-2*C,F],mat:'EPS',mass:eps*.2,at:[6]});
 P.push(...labels(W,D,H,last),{k:'papers',type:'virtual',shape:'none',mass:.012,at:[last]},{k:'tape',type:'virtual',shape:'none',mass:.008,at:[last]});
 const gross=P.reduce((a,p)=>a+(p.mass||0),0);
 return fin({kind,n,s,cap:n,i,outer:out.map(r1),gross,parts:P,steps:last,into:s?4:3,grid:g,B,F,C})}
function fin(d){const c={};d.parts.forEach(p=>{c[p.k]=(c[p.k]||0)+1;p.id=p.k+(p.sd?'_'+p.sd:'');p.type=p.type||'solid'});d.vol=vw(d.outer);d.billed=up(Math.max(d.gross,d.vol));d.dhl=dhl(d.billed);return d}
/* v: 20|40|60 — кровь; blocks|blocks1, slides|slides1 — до 0,5 и до 1 кг; s: 0 зима, 1 лето */
const LIST={20:'blood',40:'blood',60:'blood',blocks:'blocks',blocks1:'blocks',slides:'slides',slides1:'slides'};
const cache={};
function pack(v,s){const k=v+'/'+s;if(cache[k])return cache[k];const t=LIST[v];return cache[k]=t==='blood'?blood(+v,s):dry(t,/1$/.test(v)?1:0,s)}
root.Packs={pack,LIST,dhl,up,KG,DRY,FIX};
})(typeof window!=='undefined'?window:globalThis);
