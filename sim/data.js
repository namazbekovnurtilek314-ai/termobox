/* Маршруты и города. Время вылета и модель самолёта — из расписаний (flightmapper, табло Манаса, трекеры MNG: MB9345 Стамбул 22:05 → Лейпциг 00:00, MB9346 Лейпциг 04:35 → Стамбул 09:15), остальные часы — предположение,
   подогнанное под срок DHL: понедельник → четверг (калькулятор dct.dhl.com, 27.12.2026). */
(function(root){
const C={
 FRU:{ru:'Бишкек',en:'Bishkek',lat:43.061,lon:74.476,tz:6},LEJ:{ru:'Лейпциг',en:'Leipzig',lat:51.424,lon:12.236,tz:1,dst:1},
 IST:{ru:'Стамбул',en:'Istanbul',lat:41.275,lon:28.752,tz:3},SAW:{ru:'Стамбул, Сабиха',en:'Istanbul, Sabiha',lat:40.898,lon:29.309,tz:3},ESB:{ru:'Анкара',en:'Ankara',lat:40.128,lon:32.995,tz:3}};
const S=(k,c,h,ru,en,x)=>Object.assign({k,c,h,ru,en},x||{});
const START=7; /* 13:00 в Бишкеке, часы UTC */
/* term — часы в грузовом терминале Манаса до погрузки: подбираются под время вылета */
const start=term=>[S('room','FRU',.5,'Упаковка в клинике','Packing at the clinic'),S('courier','FRU',2.5,'Ждёт курьера в клинике','Waiting for the courier'),
 S('van','FRU',1.5,'Курьер везёт на склад DHL','Courier van to the DHL depot'),S('warehouse','FRU',7,'Склад DHL','DHL depot'),S('van','FRU',1,'Фургон в аэропорт','Van to the airport'),
 S('customs','FRU',term,'Грузовой терминал, таможня на вывоз','Cargo terminal, export customs'),S('apron','FRU',2,'Лётное поле, погрузка','Apron, loading')];
const last=c=>[S('van',c,7.5,'Грузовик в Анкару','Truck to Ankara',{to:'ESB'}),S('warehouse','ESB',5.3,'Склад DHL','DHL depot'),S('van','ESB',2,'Курьер везёт в лабораторию','Van to the laboratory'),S('lab','ESB',.5,'Приёмка в лаборатории','Received at the laboratory')];
const customs=(c,h)=>S('customs',c,h,'Таможня на ввоз','Import customs',{delay:1});
const tk=()=>[...start(7.7),S('flight','FRU',6,'Turkish Airlines, Airbus A321neo','Turkish Airlines, Airbus A321neo',{to:'IST'}),S('apron','IST',1,'Лётное поле, выгрузка','Apron, unloading')];
const ROUTES={
 a:{ru:'Через Стамбул, Turkish Airlines',en:'Via Istanbul, Turkish Airlines',stages:()=>[...tk(),S('warehouse','IST',5,'Склад в аэропорту','Airport warehouse'),customs('IST',18),S('warehouse','IST',6,'Склад, ждёт грузовик','Hub, waiting for the truck'),...last('IST')]},
 b:{ru:'Через Стамбул, AJet',en:'Via Istanbul, AJet',stages:()=>[...start(2.9),S('flight','FRU',5.75,'AJet, Boeing 737-800','AJet, Boeing 737-800',{to:'SAW',hd:-5}),S('apron','SAW',1,'Лётное поле, выгрузка','Apron, unloading'),S('warehouse','SAW',8,'Склад в аэропорту','Airport warehouse'),customs('SAW',18),S('warehouse','SAW',8.05,'Склад, ждёт грузовик','Hub, waiting for the truck'),...last('SAW')]},
 c:{ru:'Через Стамбул и Германию',en:'Via Istanbul and Germany',stages:()=>[...tk(),S('warehouse','IST',5.9,'Склад, ждёт рейс','Hub, waiting for the flight'),S('apron','IST',1,'Лётное поле, погрузка','Apron, loading'),
  S('flight','IST',3.9,'Грузовой самолёт в Лейпциг','Freighter to Leipzig',{to:'LEJ'}),S('apron','LEJ',.5,'Лётное поле, выгрузка','Apron, unloading'),S('warehouse','LEJ',3.55,'Ночная сортировка DHL','DHL overnight sorting'),S('apron','LEJ',.5,'Лётное поле, погрузка','Apron, loading'),
  S('flight','LEJ',2.7,'Грузовой самолёт в Стамбул','Freighter to Istanbul',{to:'IST'}),S('apron','IST',1,'Лётное поле, выгрузка','Apron, unloading'),customs('IST',10),...last('IST')]}};
/* этапы для отправки в момент ms (UTC): задержка на таможне, выходные и часы приёмки.
   Проверено по калькулятору DHL: пн→чт, вт→пт, ср→пн, чт→пн, пт→вт, сб→ср */
function plan(route,ms,delay){const s=ROUTES[route].stages(),wd=new Date(ms).getUTCDay(),q=s.find(x=>x.delay);q.h+=(delay||0)+(wd===5||wd===6?24:0);q.wk=wd===5||wd===6;
 const i=s.findIndex(x=>x.k==='lab'),w=s[i-2],loc=()=>new Date(ms+(s.slice(0,i).reduce((a,x)=>a+x.h,0)+3)*36e5);
 let l=loc(),h=l.getUTCHours()+l.getUTCMinutes()/60;if(h<9||h>17.5)w.h+=(35-h)%24; /* приёмка с 9 до 18: везём к 11 */
 while([0,6].includes(loc().getUTCDay())){w.h+=24;w.wk=true}return s}
/* погода: почасово UTC с W0, температура (x-80)/2 °C, солнце x*5 Вт/м² */
const W0=Date.UTC(2025,11,15);
function unpack(b){const s=root.atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function weather(enc){const D={};for(const k in enc)D[k]=[unpack(enc[k][0]),unpack(enc[k][1])];
 return (c,u)=>{const a=D[c],n=a[0].length-1;while(u>n-1)u-=8760;/* после конца архива: та же дата год назад */const x=Math.max(0,Math.min(n-.001,u)),i=x|0,f=x-i;return [(a[0][i]*(1-f)+a[0][i+1]*f-80)/2,(a[1][i]*(1-f)+a[1][i+1]*f)*5]}}
root.Trip={plan,START,C,ROUTES,W0,weather};
})(typeof window!=='undefined'?window:globalThis);
