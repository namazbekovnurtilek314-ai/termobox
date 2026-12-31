/* Расчётное ядро симулятора рейса. Без DOM: одинаково работает в браузере и в проверочном скрипте.
   Два узла с фазовым переходом (PCM и кровь) + пробирка у стенки. Всё в СИ, время наружу в часах. */
(function (root) {
'use strict';
const PCM = { Ts: 17, Tl: 19, L: 230e3, use: 0.9, c: 2000, rho: 780 };            // гексадекан +18 °C
const BLOOD = { Tf: -0.55, Te: -3, L: 214e3, mTube: 0.0105, cTube: 0.0105*3594 + 0.012*840 + 0.003*1800, gross: 0.024 };
const VIP = { glass: { k: 0.004, dead: 0.035, rho: 290 }, silica: { k: 0.0055, dead: 0.020, rho: 200 } };
const MOD = { 20: [96, 116, 133], 40: [116, 176, 133], 60: [136, 216, 133] };      // мм, место под пакет с кровью
const TP = 0.010, CARD = 0.005, KE = 0.036;
/* DHL Бишкек → Анкара до скидки, €. 0,5; 1; 3,5; 4; 5 кг назвал DHL 30.12.2026 (тариф 2027 года, со всеми надбавками).
   Остальное — калькулятор dct.dhl.com × 1,07: на столько пять цен DHL выше калькулятора. Курс НБКР 31.12.2026 */
const RATE = 92.7845, EUR = { 0.5: 139, 1: 175, 1.5: 199.6, 2: 224, 2.5: 243.7, 3: 263.4, 3.5: 283, 4: 301, 4.5: 318, 5: 335, 5.5: 350.4, 6: 365.4, 6.5: 380.5, 7: 395.5 };
const dhl = kg => Math.round((EUR[kg <= 0.5 ? 0.5 : kg] || 395.5 + 30*(kg - 7))*RATE/100)*100;
/* Скидка 50 % не действует на топливную надбавку (DHL, 30.12.2026). Надбавка 37,75 % к тарифу, значит платим (0,5 + 0,3775)/1,3775 полной цены */
const PAY = (0.5 + 0.3775)/1.3775, pay = full => Math.round(full*PAY/100)*100;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const ceil05 = x => Math.max(0.5, Math.ceil(x*2 - 1e-9)/2);
const area = a => 2*(a[0]*a[1] + a[1]*a[2] + a[2]*a[0]), vol = a => a[0]*a[1]*a[2], sum = a => a[0] + a[1] + a[2];
const shapeUA = (a, d, k) => k*(area(a)/d + 0.54*4*sum(a) + 0.15*d*8);

/* o: n, kg, wall glass|silica|foam, d мм, fail ''|'lid'|'one'|'all', разбросы kLam kPsi kL dT kUse */
function build(o) {
  const mod = MOD[o.n], need = o.kg/(PCM.rho*0.9)*1e9; let lo = 0, hi = 120;
  for (let i = 0; i < 45; i++) { const t = (lo + hi)/2; if (vol(mod.map(x => x + 2*t)) - vol(mod) < need) lo = t; else hi = t; }
  const t = (lo + hi)/2/1e3, d = o.d/1e3, foam = o.wall === 'foam', v = VIP[o.wall] || VIP.glass;
  const cav = mod.map(x => x/1e3 + 2*t), mid = cav.map(x => x + 2*d), out = mid.map(x => x + 2*TP), ext = out.map(x => x + 2*CARD);
  const Ao = area(ext), a = area(cav), k = v.k*(o.kLam || 1), psi = 0.010*Math.pow(20/o.d, 0.4)*(o.kPsi || 1);
  const j = psi*4*sum(mid)*2, Gec = 2*0.2*t*4*sum(cav)/0.04, faces = [cav[0]*cav[1], cav[1]*cav[2], cav[0]*cav[2]].sort((x, y) => x - y);
  const R0 = 1/shapeUA(mid, TP, KE) + CARD/0.065/Ao, h = 10, big = faces[2];
  let UA, phi = j/(j + Gec);
  if (foam) UA = 1/(1/shapeUA(cav, d, KE*1.3*(1 + ((o.kLam || 1.1) - 1.1)*0.3)) + R0 + 1/(h*Ao));
  else if (o.fail === 'all') UA = 1/(1/(shapeUA(cav, d, v.dead) + j) + R0 + 1/(h*Ao));
  else if (o.fail === 'one') {
    const f = big/a, R = R0 + 1/(h*Ao), ug = 1/(1/(shapeUA(cav, d, k) + j - k*big/d) + R/(1 - f)), ub = 1/(1/(v.dead*big/d) + R/f);
    UA = ug + ub; phi = Math.max(phi, ub/(ub + 0.2*t*4*Math.sqrt(big)/0.04));
  } else UA = 1/(1/(shapeUA(cav, d, k) + j) + R0 + 1/(h*Ao));
  if (o.fail === 'lid') UA += 0.3; /* крышка закрыта с щелью: добавка 0,3 Вт/К — грубая оценка */
  const mIns = (foam ? 20 : v.rho)*(vol(mid) - vol(cav)), mEps = 20*(vol(out) - vol(mid)), shell = o.kg*0.04, rack = 30*vol(mod.map(x => x/1e3))*0.45;
  const s = ext.slice().sort((x, y) => x - y), mCard = 0.75*(2*(s[1] + s[0])*(s[2] + s[0]) + (s[2] + s[0])*0.035);
  const gross = o.n*BLOOD.gross + o.kg + shell + mIns + mEps + mCard + rack + 0.035*Math.ceil(o.n/20) + 0.09;
  const vw = vol(ext)*1e6/5000, tariff = Math.max(ceil05(gross), ceil05(vw));
  return { n: o.n, kg: o.kg, d: o.d, wall: o.wall, fail: o.fail || '', t: t*1e3, mod, cav: cav.map(x => x*1e3), ext: ext.map(x => x*1e3), gross, vw, tariff, dhl: dhl(tariff),
    UA, Rfix: 1/UA - 1/(h*Ao), Ao, phi, G: 4*area(mod.map(x => x/1e3)), Cb: o.n*BLOOD.cTube + rack*1500, Cn: (mIns + mEps)*1000/3 + shell*1900,
    Lb: o.n*BLOOD.mTube*BLOOD.L, Lp: o.kg*PCM.L*(o.kUse || PCM.use)*(o.kL || 1), dT: o.dT || 0 };
}
const inv = (H, C, w, L, T0) => { const m = C*w + L; return H < 0 ? [T0 + H/C, 0] : H <= m ? [T0 + H/m*w, H/m] : [T0 + w + (H - m)/C, 1]; };

/* env(t) -> [T эффективная, h снаружи]; start: Tp, liq (доля жидкого), Tb */
function run(b, env, hours, start, o) {
  o = o || {}; const dt = o.dt || 60, N = Math.round(hours*3600/dt), ev = Math.max(1, Math.round((o.out || 0.25)*3600/dt));
  const Ts = PCM.Ts + b.dT, w = PCM.Tl - PCM.Ts, C = b.Cn + b.kg*PCM.c, Hm = C*w + b.Lp, wb = BLOOD.Tf - BLOOD.Te, Bm = b.Cb*wb + b.Lb;
  let H = start.liq >= 1 ? Hm + Math.max(0, start.Tp - Ts - w)*C : start.liq <= 0 ? Math.min(0, start.Tp - Ts)*C : start.liq*Hm;
  let B = Bm + (start.Tb - BLOOD.Tf)*b.Cb, Tw = start.Tb;
  const g1 = 2*b.G/b.n, S = o.series === false ? null : { t: [], a: [], p: [], q: [], b: [], w: [], ice: [], fl: [] };
  const r = { mn: 1e9, mx: -1e9, wmn: 1e9, wmx: -1e9, tHot: null, tCold: null, tIce: null, tWall: null, minT: 0, maxT: 0 };
  for (let i = 0; i <= N; i++) {
    const t = i*dt/3600, e = env(t), Te = e[0], P = inv(H, C, w, b.Lp, Ts), Q = inv(B, b.Cb, wb, b.Lb, BLOOD.Te), Tp = P[0], Tb = Q[0];
    if (Tb < r.mn) { r.mn = Tb; r.minT = t; } if (Tb > r.mx) { r.mx = Tb; r.maxT = t; }
    if (Tw < r.wmn) r.wmn = Tw; if (Tw > r.wmx) r.wmx = Tw;
    if (r.tHot === null && Tb > 24) r.tHot = t; if (r.tCold === null && Tb < 2) r.tCold = t; if (r.tIce === null && Q[1] < 1) r.tIce = t;
    if (r.tWall === null && (Tw < 2 || Tw > 24)) r.tWall = t;
    const qe = (Te - Tp)/(b.Rfix + 1/((e[1] || 10)*b.Ao)), qb = b.G*(Tp - Tb);
    if (S && (i % ev === 0 || i === N)) { S.t.push(t); S.a.push(Te); S.p.push(Tp); S.q.push(P[1]); S.b.push(Tb); S.w.push(Tw); S.ice.push(1 - Q[1]); S.fl.push(qe); }
    if (o.stop && (r.tHot !== null || r.tCold !== null)) break;
    const u = Te > Tp ? P[1] : 1 - P[1], s = clamp((u - 0.5)/0.3, 0, 1), Tm = Tp + 0.5*b.phi*s*(Te - Tp);
    if (Tb > BLOOD.Tf) Tw += g1*(Tm - Tw + Tb - Tw)*dt/BLOOD.cTube; else Tw = Tb;
    H += (qe - qb)*dt; B += qb*dt;
  }
  r.S = S; r.ok = r.tHot === null && r.tCold === null; return r;
}

/* ---- Подготовка PCM: квазистационарный Стефан, пакет толщиной d мм ---- */
const C16 = { rho: 773, L: 235e3, cs: 1800, cl: 2200, ks: 0.31, kl: 0.14, Tm: 18, Tf: 17, h: { fridge: 6, freezer: 6, room: 8, water: 150 } };
/* where, Ta, часы, d мм, sides 2|1, T0. Возвращает liq, Tp, full — часов до полного перехода */
function prep(where, Ta, hrs, d, sides, T0) {
  const h = C16.h[where], fr = Ta < C16.Tf, Tm = fr ? C16.Tf : C16.Tm, dT = fr ? Tm - Ta : Ta - Tm, s = d/1000/(sides || 2);
  if (T0 === undefined) T0 = fr ? 22 : 5;
  if (dT <= 0.05) return { liq: T0 > 18 ? 1 : 0, Tp: T0 > 18 ? 19.2 : 16.5, full: Infinity };
  const c = fr ? C16.cs : C16.cl, c0 = fr ? C16.cl : C16.cs, k = fr ? C16.ks : C16.kl, k0 = fr ? C16.kl : C16.ks;
  const ts = (T0 - Tm)*(Tm - Ta) > 0 ? C16.rho*c0*s*(1/h + s/(3*k0))*Math.log((T0 - Ta)/(Tm - Ta)) : 0;
  const Le = C16.rho*(C16.L + 0.5*c*dT), tl = Le*s*(1/h + s/(2*k))/dT, t = hrs*3600, full = (ts + tl)/3600;
  let x = 0; if (t > ts) x = Math.min(1, k*(-1/h + Math.sqrt(1/(h*h) + 2*dT*(t - ts)/(Le*k)))/s);
  let Tp;
  if (x >= 1) { const tau = C16.rho*c*s*(1/h + s/(3*k)); Tp = Ta + (Tm - Ta)*Math.exp(-(t - ts - tl)/tau); }
  else if (t < ts) { const tau = C16.rho*c0*s*(1/h + s/(3*k0)); Tp = Ta + (T0 - Ta)*Math.exp(-t/tau); }
  else Tp = Tm;
  return { liq: fr ? 1 - x : x, Tp, full };
}
/* выдержка на столе перед укладкой: твёрдый PCM греется до начала плавления, жидкий остывает к комнате */
function table(p, mins, d, Troom) {
  const s = d/2000; if (p.liq >= 1) { const q = C16.rho*C16.cl*s*(1/8 + s/(3*C16.kl)); return Object.assign({}, p, { Tp: Troom + (p.Tp - Troom)*Math.exp(-mins*60/q) }); }
  if (p.Tp >= 16.9) return p; const tau = C16.rho*C16.cs*s*(1/8 + s/(3*C16.ks));
  return Object.assign({}, p, { Tp: Math.min(16.9, Troom + (p.Tp - Troom)*Math.exp(-mins*60/tau)) });
}

/* ---- Среда по этапам. wx(город, tUTCчас) -> [°C, Вт/м²] ---- */
const HC = { room: 8, courier: 8, van: 8, warehouse: 8, customs: 8, apron: 17, flight: 7, lab: 8 };
const TAU = { room: 0.3, courier: 0.3, van: 0.7, warehouse: 0.7, customs: 0.7, apron: 0.2, flight: 1, lab: 0.3 };
/* грузовик между городами: погода плавно переходит от одного города к другому */
function road(s, wx, u, f) { const a = wx(s.c, u); if (s.k !== 'van' || !s.to) return a; const b = wx(s.to, u); return [a[0] + (b[0] - a[0])*(f || 0), a[1] + (b[1] - a[1])*(f || 0)]; }
/* p: hold, whMin, whMax, room, vanSun, shift */
function target(s, wx, u, p, f) {
  const o = road(s, wx, u, f), T = o[0] + (p.shift || 0), I = o[1];
  switch (s.k) {
    case 'room': case 'courier': case 'lab': return p.room;
    case 'van': return T + (p.vanSun || 0.018)*I;
    case 'apron': return T + 0.6*0.35*I/17 - 1;
    case 'flight': return p.hold + (s.hd || 0);
    default: return clamp(T, p.whMin, p.whMax);
  }
}
/* stages: [{k, c, h}], u0 — час UTC начала. Возвращает env(t), границы этапов, полный срок */
function journey(stages, wx, u0, p, step) {
  step = step || 0.1; const E = [], Hh = [], B = [0]; let t = 0, T = p.room;
  stages.forEach(s => B.push(B[B.length - 1] + s.h)); const tot = B[B.length - 1], n = Math.ceil(tot/step) + 1; let i = 0;
  for (let q = 0; q <= n; q++) { t = Math.min(q*step, tot - 1e-6); while (i < stages.length - 1 && t >= B[i + 1]) i++;
    const s = stages[i], g = target(s, wx, u0 + t, p, (t - B[i])/s.h); T += (g - T)*(1 - Math.exp(-step/TAU[s.k])); E.push(T); Hh.push(HC[s.k]); }
  return { env: t => { const x = clamp(t/step, 0, E.length - 1.001), j = Math.floor(x); return [E[j] + (E[j + 1] - E[j])*(x - j), Hh[j]]; }, B, tot };
}
/* генератор с зерном: один и тот же набор случаев при каждом пересчёте */
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
/* wh — самое холодное на складе: от −11 до +3 °C к настройке (при +14 это +3…+17): замеров нет, поэтому разброс в холодную сторону шире */
function draws(N, seed) {
  const r = rng(seed || 7), r2 = rng((seed || 7) + 100), tri = (a, m, b) => { const u = r(), f = (m - a)/(b - a); return u < f ? a + Math.sqrt(u*(b - a)*(m - a)) : b - Math.sqrt((1 - u)*(b - a)*(b - m)); };
  const g = () => Math.sqrt(-2*Math.log(1 - r()))*Math.cos(6.283185*r());
  return Array.from({ length: N }, () => ({ kLam: tri(.8, 1.1, 1.5), kPsi: tri(.5, 1, 2), kL: 1 + .07*g(), kUse: .8 + .2*r(), dT: clamp(.5*g(), -1.5, 1.5), kg: 1 + .02*g(), shift: -3 + 6*r(), hold: -10 + 15*r(), wh: -11 + 14*r2() }));
}
const api = { dhl, pay, RATE, build, run, prep, table, journey, target, road, draws, PCM, BLOOD, MOD, VIP, C16, clamp };
if (typeof module !== 'undefined' && module.exports) module.exports = api; root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
