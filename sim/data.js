/* Маршруты и города. Длительности наземных этапов — предположение, полёты — расчёт по расстоянию. */
(function(root){
const C={
 FRU:{ru:'Бишкек',en:'Bishkek',lat:43.061,lon:74.476,tz:6},DXB:{ru:'Дубай',en:'Dubai',lat:25.253,lon:55.366,tz:4},
 LEJ:{ru:'Лейпциг',en:'Leipzig',lat:51.424,lon:12.236,tz:1,dst:1},IST:{ru:'Стамбул',en:'Istanbul',lat:41.275,lon:28.752,tz:3},ESB:{ru:'Анкара',en:'Ankara',lat:40.128,lon:32.995,tz:3}};
const S=(k,c,h,ru,en,x)=>Object.assign({k,c,h,ru,en},x||{});
const start=()=>[S('room','FRU',.5,'Упаковка в клинике','Packing at the clinic'),S('courier','FRU',3,'Ждёт курьера в клинике','Waiting for the courier'),
 S('van','FRU',2,'Курьер везёт на склад DHL','Courier van to the DHL depot'),S('warehouse','FRU',6,'Склад DHL','DHL depot'),S('customs','FRU',3,'Таможня на вывоз','Export customs'),
 S('van','FRU',1,'Фургон в аэропорт','Van to the airport'),S('apron','FRU',2,'Перрон, погрузка','Apron, loading')];
const viaDxb=()=>[S('flight','FRU',3.8,'Самолёт в Дубай','Flight to Dubai',{to:'DXB'}),S('apron','DXB',2,'Перрон, выгрузка','Apron, unloading'),S('warehouse','DXB',14,'Склад, ждёт рейс','Hub, waiting for the flight'),
 S('apron','DXB',2,'Перрон, погрузка','Apron, loading'),S('flight','DXB',6.3,'Самолёт в Лейпциг','Flight to Leipzig',{to:'LEJ'}),S('apron','LEJ',1,'Перрон, выгрузка','Apron, unloading'),
 S('warehouse','LEJ',8,'Ночная сортировка','Overnight sorting'),S('apron','LEJ',1,'Перрон, погрузка','Apron, loading'),S('flight','LEJ',2.6,'Самолёт в Стамбул','Flight to Istanbul',{to:'IST'})];
const ist=()=>[S('apron','IST',1,'Перрон, выгрузка','Apron, unloading'),S('warehouse','IST',5,'Склад','Hub'),S('customs','IST',8,'Таможня на ввоз','Import customs',{delay:1})];
const last=()=>[S('warehouse','ESB',7,'Склад DHL','DHL depot'),S('van','ESB',3,'Курьер везёт в лабораторию','Van to the laboratory'),S('lab','ESB',.5,'Приёмка в лаборатории','Received at the laboratory')];
const air=()=>[S('apron','IST',1,'Перрон, погрузка','Apron, loading'),S('flight','IST',1,'Самолёт в Анкару','Flight to Ankara',{to:'ESB'}),S('apron','ESB',1,'Перрон, выгрузка','Apron, unloading')];
const ROUTES={
 a:{ru:'Дубай, Лейпциг, Стамбул',en:'Dubai, Leipzig, Istanbul',stages:()=>[...start(),...viaDxb(),...ist(),...air(),...last()]},
 b:{ru:'То же, но в Анкару на грузовике',en:'Same, truck to Ankara',stages:()=>[...start(),...viaDxb(),...ist(),S('van','IST',7,'Грузовик в Анкару','Truck to Ankara',{to:'ESB'}),...last()]},
 c:{ru:'Сразу в Стамбул',en:'Direct to Istanbul',stages:()=>[...start(),S('flight','FRU',5.2,'Самолёт в Стамбул','Flight to Istanbul',{to:'IST'}),...ist(),...air(),...last()]}};
/* погода: почасово UTC с W0, температура (x-80)/2 °C, солнце x*5 Вт/м² */
const W0=Date.UTC(2025,11,15);
function unpack(b){const s=root.atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function weather(enc){const D={};for(const k in enc)D[k]=[unpack(enc[k][0]),unpack(enc[k][1])];
 return (c,u)=>{const a=D[c],n=a[0].length-1;while(u>n-1)u-=8760;/* после конца архива: та же дата год назад */const x=Math.max(0,Math.min(n-.001,u)),i=x|0,f=x-i;return [(a[0][i]*(1-f)+a[0][i+1]*f-80)/2,(a[1][i]*(1-f)+a[1][i+1]*f)*5]}}
/* лаборатория принимает с 9 до 18 (FRM 60): если коробка приходит позже, она ждёт утра на складе DHL в Анкаре */
function labHours(s){const i=s.findIndex(x=>x.k==='lab'),l=(7+s.slice(0,i).reduce((a,x)=>a+x.h,0))%24;if(l<9||l>17.5)s[i-2].h+=(33-l)%24;return s}
root.Trip={labHours,C,ROUTES,W0,weather};
})(typeof window!=='undefined'?window:globalThis);
