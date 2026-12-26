/* Рисунок сцены: что вокруг коробки и коробка в разрезе. Размеры слоёв в разрезе — в масштабе. */
(function(root){
'use strict';
const P=(d,f,x)=>`<path d="${d}" fill="${f}" ${x||''}/>`,R=(x,y,w,h,f,a)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" fill="${f}" ${a||''}/>`,Ci=(x,y,r,f,a)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a||''}/>`;
const cap=(x,y,a,b,c,d,o)=>{const f=.42,A=[x+(a-x)*f,y+(b-y)*f],B=[x+(c-x)*f,y+(d-y)*f],w=B[0]-A[0];return P(`M${x} ${y}L${B}L${B[0]-w*.18} ${B[1]-9}L${B[0]-w*.34} ${B[1]+5}L${x+w*.02} ${y+(B[1]-y)*.72}L${A[0]+w*.3} ${A[1]+6}L${A[0]+w*.15} ${A[1]-8}L${A}Z`,'#fff',`opacity="${o}"`)};
const G=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c?`<stop offset=".55" stop-color="${c}"/>`:''}<stop offset="1" stop-color="${b}"/></linearGradient>`;
function light(I,h){return I<4?'night':I<110?'dusk':'day'}
const SKY={night:['#0c1730','#31476e'],dusk:['#53679a','#f3bd92'],day:['#5fa6e0','#dff0fa']};
const TONE={night:['#3d5078','#2c3d61','#141d33'],dusk:['#7d7f9f','#66688a','#4a4d6b'],day:['#a9c0d4','#8fa9bf','#6f8aa1']};
function city(c,l,snow){const [a,b,d]=TONE[l],w=l==='night'?'#ffd98a':l==='dusk'?'#ffe3b0':'#e9f2f8',wn=(x,y,n,m,s)=>{let o='';for(let i=0;i<n;i++)for(let j=0;j<m;j++)if((i*7+j*5+x)%3)o+=R(x+i*s,y+j*(s+3),3,5,w,'opacity=".75"');return o};
 if(c==='FRU')return P('M-20 420V300L70 190 130 245 215 120 300 230 372 165 452 262 545 140 640 250 700 205 790 300V420Z',a)+[[215,120,130,245,300,230],[545,140,452,262,640,250],[70,190,-20,300,130,245],[372,165,300,230,452,262],[700,205,640,250,790,300]].map(q=>cap(...q,l==='night'?.6:.95)).join('')+P('M-20 420V345Q90 300 200 338T420 332T640 342T790 330V420Z',b)+(snow?P('M-20 420V368Q150 345 330 366T790 356V420Z',l==='night'?'#7f92b3':'#f1f6fa'):P('M-20 420V368Q150 345 330 366T790 356V420Z',l==='night'?'#1f3040':'#8aa876'));
 if(c==='DXB'){const t=(x,w,h,f)=>R(x,420-h,w,h,f)+wn(x+6,430-h,Math.floor((w-6)/9),Math.floor((h-20)/12),9);return t(30,44,150,b)+t(84,34,210,a)+t(150,52,120,b)+t(560,46,190,a)+t(620,38,140,b)+t(668,54,230,a)+P('M452 420 458 250 466 190 472 110 475 60 478 110 484 190 492 250 498 420Z',b)+P('M225 420Q226 270 262 236V420Z',a)+R(500,300,40,120,b)+wn(506,310,4,9,9)+P('M-20 420V396Q160 378 330 398T790 388V420Z',l==='night'?'#3a3b4c':'#e6cfa2')}
 if(c==='LEJ')return P('M-20 420V340Q180 312 400 336T790 320V420Z',a)+R(560,190,22,200,b)+P('M540 190H602L594 158H548Z',d)+R(552,166,38,14,w)+P('M40 420V330Q135 285 230 330V420Z',b)+R(70,356,130,64,d)+P('M640 420V350Q710 318 790 350V420Z',b)+[270,300,322,350,378,404].map((x,i)=>P(`M${x} 420l13-${50+i%3*14} 13 ${50+i%3*14}Z`,d)).join('');
 if(c==='IST'){const m=(x,s)=>`<g transform="translate(${x} 400) scale(${s})">`+P('M-60 0V-46H60V0Z',b)+P('M-46-46A46 44 0 0 1 46-46Z',b)+P('M-2-90h4v-14h-4Z',b)+P('M-84 0V-100L-79-122-74-100V0ZM74 0V-100L79-122 84-100V0Z',a)+P('M-100-10h200V0H-100Z',d)+'</g>';return P('M-20 420V346Q120 316 260 340T560 330T790 322V420Z',a)+m(150,1.35)+m(620,1)+P('M-20 420V398H790V420Z',l==='night'?'#1c3a5c':'#5f9cc4')}
 return P('M-20 420V322Q100 262 230 312T470 300T790 292V420Z',a)+P('M-20 420V366Q160 330 340 360T790 346V420Z',b)+[60,104,150,196,548,596,640,690].map((x,i)=>R(x,420-52-i%3*22,34,52+i%3*22,d)+wn(x+5,420-44-i%3*22,3,2+i%3,9)).join('')}
const cloud=(x,y,s,o)=>`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o||.9}">`+P('M-60 14Q-78 14-76-2T-46-16Q-38-42-6-38T28-20Q58-28 64-4T48 14Z','#fff')+'</g>';
function sun(l,I){return l==='night'?Ci(640,78,20,'#e9eefb')+Ci(632,72,18,'#0f1c38'):l==='dusk'?Ci(640,300,34,'#ffd9a0'):Ci(640,84,I>650?44:34,'#fff3c4','opacity=".55"')+Ci(640,84,I>650?32:25,'#ffd34d')}
function interior(k,c,l,T,I,snow){const wall=k==='lab'||k==='room'||k==='courier',a=wall?'#eef1f3':'#d6dbe0',b=wall?'#dfe4e8':'#c2c9d0';
 const win=`<g><clipPath id="wn"><rect x="560" y="80" width="150" height="150" rx="6"/></clipPath><g clip-path="url(#wn)">${R(560,80,150,150,'url(#sky)')}<g transform="translate(478 58) scale(.42)">${city(c,l,snow)}</g></g><rect x="560" y="80" width="150" height="150" rx="6" fill="none" stroke="#fff" stroke-width="9"/><path d="M635 80v150" stroke="#fff" stroke-width="6"/></g>`;
 let o=R(0,0,760,430,a)+R(0,420,760,80,b);
 if(wall)o+=win+R(40,170,120,250,'#fff')+R(40,170,120,250,'#0001')+R(48,178,104,92,'#f7fafb')+R(48,278,104,134,'#f7fafb')+R(138,200,5,44,'#aab2ba')+R(138,300,5,60,'#aab2ba')+(k==='lab'?R(196,300,70,8,'#8d98a3')+[206,222,238,254].map(x=>R(x,262,7,40,'#cfe3ee','rx="3"')+R(x,282,7,20,'#a01329','rx="3"')).join(''):R(196,150,60,76,'#fff')+R(204,160,44,5,'#c5ccd3')+R(204,172,34,5,'#c5ccd3')+R(204,184,40,5,'#c5ccd3'))+R(180,404,400,16,'#b98f63')+R(200,420,16,80,'#a27a51')+R(544,420,16,80,'#a27a51');
 else o+=win+[0,1,2].map(i=>R(20+i*78,120,7,300,'#5f7488')).join('')+[0,1,2,3].map(j=>R(20,170+j*76,163,8,'#d9822b')+[0,1,2].map(i=>(i+j)%4===3?'':R(32+i*50,136+j*76+(i%2)*6,38,34-(i%2)*6,i%2?'#c49a6c':'#b58a5c')).join('')).join('')+[230,380,530].map(x=>R(x-46,34,92,9,'#fff')+P(`M${x-46} 43h92l40 60h-172Z`,'#fff','opacity=".28"')).join('')+R(170,412,430,12,'#4a5560')+[186,238,290,342,394,446,498,550,584].map(x=>Ci(x,428,7,'#7b8794')).join('')+R(196,436,10,64,'#4a5560')+R(566,436,10,64,'#4a5560')+(k==='customs'?R(600,300,110,120,'#5f7488')+R(612,314,86,50,'#bcd6e6')+R(600,290,110,12,'#34495c'):'');
 return o}
function plane(x,y,s,c,flip){return `<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})">`+P('M-150 0Q-158-26-120-28H120Q150-24 164-4Q150 8 118 8H-120Q-146 8-150 0Z',c||'#f4f6f8')+P('M-150 0Q-146 8-120 8H118Q150 8 164-4Q120 2-150-6Z','#c5ced7')+P('M-138-26-164-78H-138L-104-28Z','#e0a93b')+P('M10 0-46 46H-22L62 2Z','#aab6c1')+P('M-122-6-152 12H-138L-100-4Z','#aab6c1')+[..."abcdefghij"].map((q,i)=>R(-86+i*19,-18,7,8,'#8fb6cf','rx="3"')).join('')+P('M134-20 152-10 130-10Z','#54748a')+'</g>'}
function back(s,w){const l=light(w.I),snow=w.T<1,k=s.k;let sky=k==='flight'?(l==='night'?['#050b1d','#27406b']:l==='dusk'?['#2b4a86','#f0a878']:['#1a5fae','#a9d4f2']):SKY[l].slice();
 if(l==='day'&&w.T<0&&k!=='flight')sky=['#8fb4cf','#eaf2f6'];if(l==='day'&&w.T>36&&k!=='flight')sky=['#5aa0d6','#f7e3bd'];
 let o=`<defs>${G('sky',sky[0],sky[1])}${G('rd',l==='night'?'#2a303b':'#6d747d',l==='night'?'#1d222b':'#585f68')}</defs>`;
 if(k==='room'||k==='courier'||k==='lab'||k==='warehouse'||k==='customs')return o+interior(k,s.c,l,w.T,w.I,snow);
 o+=R(0,0,760,500,'url(#sky)');
 if(k==='flight'){if(l==='night')for(let i=0;i<46;i++)o+=Ci(i*173%760,i*97%300,i%3?1.1:1.8,'#fff','opacity=".8"');else o+=Ci(676,70,28,'#fff2c2');
  o+=[[120,452,1.5],[420,476,1.9],[700,446,1.4],[980,468,1.7],[1300,456,1.5],[1500,470,1.8]].map((c,i)=>`<g class="cl" style="animation-duration:${26+i%2*8}s">${cloud(c[0],c[1],c[2],l==='night'?.25:.95)}</g>`).join('');
  return o+Ci(380,268,238,'#dfe5ea')+Ci(380,268,238,'none','stroke="#9fadb9" stroke-width="3"')+Ci(380,268,220,'#8e9ba7')+Ci(380,268,214,'#f3f0e8')+P('M166 268A214 214 0 0 1 594 268Z','#fbf9f4')+P('M178 340H582A214 214 0 0 1 178 340Z','#c9ced3')+R(176,404,408,10,'#7b8794')+P('M150 214 -20 262V286L146 262ZM610 214 780 262V286L614 262Z',l==='night'?'#7d8ea3':'#c2ccd5')+[250,315,445,510].map(x=>R(x-24,72+Math.abs(x-380)*.18,48,5,'#fff')).join('')}
 o+=sun(l,w.I)+(l==='day'?cloud(150,90,.8,.75)+cloud(430,60,.6,.6):'')+city(s.c,l,snow);
 if(k==='van'){o+=R(0,420,760,80,'url(#rd)')+[20,190,360,530,700].map(x=>R(x,456,84,6,'#fff','opacity=".7"')).join('');
  return o+P('M118 100H560Q574 100 580 112L590 160H640Q662 160 672 182L700 250Q712 262 712 286V398Q712 408 702 408H118Q104 408 104 394V114Q104 100 118 100Z','#f3f5f7')+P('M104 380H712V398Q712 408 702 408H118Q104 408 104 394Z','#c3cbd3')+P('M604 176H636Q650 176 656 190L680 250H604Z','#9cc3da')+R(134,126,436,262,'#d8d3c8')+R(134,126,436,262,'none','stroke="#aeb7bf" stroke-width="4"')+R(134,376,436,12,'#8c8577')+[196,628].map(x=>Ci(x,410,38,'#23282f')+Ci(x,410,17,'#c3cbd3')).join('')+R(694,296,18,20,'#ffd97a')}
 o+=R(0,414,760,86,'url(#rd)')+plane(250,372,1.18,'',0)+R(0,414,760,5,l==='night'?'#8f7c3a':'#f0c84a','opacity=".8"');
 return o+R(196,430,372,14,'#d9822b')+[230,290,470,534].map(x=>Ci(x,452,11,'#23282f')).join('')+P('M568 434 640 420','none','stroke="#8a94a0" stroke-width="6"')}
const FLOOR={room:404,courier:404,lab:404,warehouse:412,customs:412,flight:404,van:376,apron:430};
function front(s,w){let o='';const out=s.k==='van'||s.k==='apron';if(out&&w.T<1.5)for(let i=0;i<34;i++){const x=i*137%800,v=5+i%5*1.4;o+=`<circle class="sn" cx="${x}" cy="${-20-i%7*6}" r="${1.6+i%3}" fill="#fff" opacity=".9" style="animation-duration:${v}s;animation-delay:${-(i*1.7%v).toFixed(2)}s"/>`}
 if(out&&w.T>30&&w.I>300)o+=[448,462,476].map((y,i)=>`<path d="M${40+i*30} ${y}q30-7 60 0t60 0 60 0 60 0" fill="none" stroke="#fff" stroke-width="2.5" opacity=".35"/>`).join('');return o}
/* коробка: b из Engine.build; возвращает разметку; id используются в paint() */
function box(b,k){const z=1.02,W=b.ext[1]*z,H=b.ext[2]*z,fl=FLOOR[k],x=380-W/2,y=fl-H,L=[];let i=0;const ins=q=>[x+q*z,y+q*z,W-2*q*z,H-2*q*z],r=(q,f,a)=>{const v=ins(q);return R(v[0],v[1],v[2],v[3],f,a)};
 const c=5,e=c+10,v=e+b.d,p=v+b.t,foam=b.wall==='foam',bad=b.fail;
 let o=`<defs><pattern id="ht" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0v9" stroke="#fff" stroke-width="2" opacity=".55"/></pattern><pattern id="fm" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.5" fill="#c6ccd2"/><circle cx="6.5" cy="6.5" r="1.5" fill="#c6ccd2"/></pattern></defs>`;
 o+=`<ellipse cx="380" cy="${fl+3}" rx="${W/2+12}" ry="7" fill="#000" opacity=".22"/>`+r(0,'#c49a6c','rx="3"')+r(1.8,'none','stroke="#8f6a42" stroke-width="1.6" stroke-dasharray="5 4"')+r(c,'#fdfdfb')+r(e,foam?'#eef1f3':bad==='all'?'#c98d8d':'#aeb8c2')+(foam?r(e,'url(#fm)'):r(e+b.d*.18,'none',`stroke="#fff" stroke-width="${1.4}" opacity=".7"`));
 if(bad==='one'&&!foam){const g=ins(e);o+=R(g[0],g[1],g[2],b.d*z,'#d46a6a')+P(`M${g[0]+g[2]*.4} ${g[1]-6}l10 12-9 5 12 14`,'none','stroke="#8c1022" stroke-width="3"')}
 o+=`<g id="pc"></g>`+r(p,'#fbf4ea');
 const m=ins(p),n=Math.max(3,Math.round((b.mod[1]-16)/20)),sp=20*z,x0=380-(n-1)*sp/2,by=m[1]+m[3]-13*z;
 o+=R(m[0]+3,by-70*z,m[2]-6,81*z,'#dfe4ea','rx="3"');
 for(i=0;i<n;i++){const cx=x0+i*sp;o+=R(cx-8*z,by-92*z,16*z,95*z,'#ffffff','rx="7" opacity=".85"')+R(cx-7*z,by-74*z,14*z,75*z,'#a01329','rx="6" class="bl"')+R(cx-8.6*z,by-105*z,17.2*z,15*z,'#3b4450','rx="2.5"')}
 o+=`<g id="ar"></g>`;
 box.g={v:ins(v),p:m,t:b.t*z,ext:ins(0)};return o}
/* f: liq, tb, ice, w (Вт), solidStart */
function paint(el,f){const g=box.g,a=f.liq,out=(q,c,x)=>R(g.v[0]+q,g.v[1]+q,g.v[2]-2*q,g.v[3]-2*q,c,x);
 const S='#a9d8f2',Q='#ffc861';el.querySelector('#pc').innerHTML=f.solidStart?out(0,a>0?Q:S)+(a<1?out(g.t*a,S)+out(g.t*a,'url(#ht)'):''):out(0,a<1?S:Q)+(a<1?out(0,'url(#ht)'):'')+(a>0?out(g.t*(1-a),Q):'');
 const c=f.ice>0?'#8fb3d1':f.tb>24?'#e2571c':f.tb<2?'#5b4a86':'#a01329';el.querySelectorAll('.bl').forEach(n=>n.setAttribute('fill',c));
 const w=f.w,s=Math.min(1,Math.abs(w)/3.5),e=g.ext,cx=e[0]+e[2]/2,cy=e[1]+e[3]/2,l=16+30*s,hw=6+9*s,col=w>0?'#d8361f':'#1d6fd0';let o='';
 if(Math.abs(w)>.06)[[e[0]-9,cy,0],[cx-e[2]*.27,e[1]-9,90],[cx+e[2]*.27,e[1]-9,90],[e[0]+e[2]+9,cy,180]].forEach(q=>{o+=`<g transform="translate(${q[0]} ${q[1]}) rotate(${q[2]})"><path d="${w>0?`M0 0L${-hw*1.3} ${-hw}V${-hw*.42}H${-l-hw}V${hw*.42}H${-hw*1.3}V${hw}Z`:`M${-l-hw} 0L${-l+hw*.3} ${-hw}V${-hw*.42}H0V${hw*.42}H${-l+hw*.3}V${hw}Z`}" fill="${col}" stroke="#fff" stroke-width="2"/></g>`});
 el.querySelector('#ar').innerHTML=o}
root.Scene={back,front,box,paint,light};
})(window);
