const MATERIALS={"Гофрокартон": {"color": "#C49A6C", "opacity": 1.0}, "Плёнка ПЭ": {"color": "#A0D8FF", "opacity": 0.12}, "EPS": {"color": "#F2F2F2", "opacity": 1.0}, "VIP": {"color": "#B8BEC6", "opacity": 1.0, "metalness": 0.1, "roughness": 0.35}, "PCM": {"color": "#3FA7D6", "opacity": 0.9}, "Пакет 95 кПа": {"color": "#FFFFFF", "opacity": 0.25}, "Абсорбент": {"color": "#FFF3C4", "opacity": 1.0}, "EPE": {"color": "#E9EEF2", "opacity": 1.0}, "Стекло": {"color": "#CFE8FF", "opacity": 0.45}, "Кровь": {"color": "#7A0010", "opacity": 1.0}, "Крышка": {"color": "#6A1B9A", "opacity": 1.0}, "Футляр": {"color": "#DCE9F2", "opacity": 0.3}, "Кассета": {"color": "#4CAF50", "opacity": 1.0}, "Логгер": {"color": "#FFD54F", "opacity": 1.0}, "Ячейка": {"color": "#445566", "opacity": 1.0}, "Пузырьковая плёнка": {"color": "#BFDDF0", "opacity": 0.4}, "Общий пакет": {"color": "#FFFFFF", "opacity": 0.16}, "Парафин": {"color": "#F2E4C4", "opacity": 1}, "Ткань": {"color": "#C2567C", "opacity": 1}, "Срез": {"color": "#E9C7D3", "opacity": 1}, "Гель": {"color": "#4E9FDC", "opacity": 1}, "Пакетик": {"color": "#E8F4FB", "opacity": 0.22}, "Предметное стекло": {"color": "#CFE6F2", "opacity": 0.6}, "Подпись": {"color": "#FFFFFF", "opacity": 1}};
const TUBE={body_r:8,body_h:100,blood_r:7,blood_h:75,blood_z:2,cap_r:9,cap_h:15,cap_z:90};
// ===================== ЯДРО (проверено в браузере, Three.js r128) =====================
// Наши координаты: x — ширина, y — глубина, z — высота, мм; pos = минимальный угол.
// Three.js: X = x − W/2, Y = z, Z = −(y − D/2). 1 единица = 1 мм.
function c3(pos, size, W, D) {
  return new THREE.Vector3(pos[0] + size[0] / 2 - W / 2, pos[2] + size[2] / 2, -(pos[1] + size[1] / 2 - D / 2));
}
const CLIP = [];                       // общий массив плоскостей отсечения для всех материалов
const MATS = {}; const ALLMATS = [];
function mat(name) {
  if (MATS[name]) return MATS[name];
  const m = MATERIALS[name];
  const mm = new THREE.MeshStandardMaterial({
    color: m.color, transparent: m.opacity < 1, opacity: m.opacity,
    metalness: m.metalness || 0, roughness: (m.roughness !== undefined ? m.roughness : 0.7),
    side: THREE.DoubleSide, clippingPlanes: CLIP, depthWrite: m.opacity >= 0.6
  });
  mm.color.convertSRGBToLinear();
  MATS[name] = mm; ALLMATS.push(mm); return mm;
}
function boxMesh(pos, size, m, W, D) {
  const ms = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[2], size[1]), m); // (x, высота, глубина)
  ms.position.copy(c3(pos, size, W, D)); return ms;
}
// Разложение формы на прямоугольные плиты [pos, size] — используется и для рендера, и для проверки пересечений
function slabs(p) {
  const s = p.shape;
  if (s === 'box') return [[p.pos, p.size]];
  if (s === 'cells') return cellPos(p).map(q => [q, p.size]);
  if (s === 'boxes' || s === 'racks') return p.pos.map(q => [q, p.size]);
  const [x, y, z] = p.pos, [dx, dy, dz] = p.size;
  if (s === 'hollowBox') { const w = p.wall, b = p.bottom; return [
    [[x, y, z], [dx, dy, b]], [[x, y, z + b], [w, dy, dz - b]], [[x + dx - w, y, z + b], [w, dy, dz - b]],
    [[x + w, y, z + b], [dx - 2 * w, w, dz - b]], [[x + w, y + dy - w, z + b], [dx - 2 * w, w, dz - b]]]; }
  if (s === 'lidCap') { const r = p.rim, t = p.top, h = dz - t; return [
    [[x, y, z + h], [dx, dy, t]], [[x, y, z], [r, dy, h]], [[x + dx - r, y, z], [r, dy, h]],
    [[x + r, y, z], [dx - 2 * r, r, h]], [[x + r, y + dy - r, z], [dx - 2 * r, r, h]]]; }
  if (s === 'flaps') return [[p.pos, p.size]];
  return [];
}
function cellPos(p) { const o = [], [a, b, c] = p.grid; for (let k = 0; k < c; k++) for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) o.push([p.pos[0] + i * p.pitch[0], p.pos[1] + j * p.pitch[1], p.pos[2] + k * p.pitch[2]]); return o; }
// Из чего нарисована одна вещь: [позиция, размер, материал]
function itemBoxes(item, [x, y, z]) {
  if (item === 'block') return [[[x + 2, y + 1.75, z + .7], [41, 28.5, 5.5], 'Кассета'], [[x + 4, y + 3.75, z + 6.2], [37, 24.5, 6], 'Парафин'], [[x + 14, y + 10, z + 11.6], [17, 12, 1], 'Ткань']];
  const o = [[[x + 3, y + 3, z + 3], [88, 43, 24], 'Футляр']];
  for (let i = 0; i < 3; i++) { const h = z + 6 + i * 8; o.push([[x + 9, y + 12, h], [75, 25, 1.2], 'Предметное стекло'], [[x + 9, y + 12, h + 1.2], [18, 25, .4], 'Подпись'], [[x + 46, y + 18, h + 1.2], [16, 13, .4], i === 2 ? 'Ткань' : 'Срез']); }
  return o;
}
function tubeCenters(p) { const out = []; p.grids.forEach(g => { for (let i = 0; i < g.nx; i++) for (let j = 0; j < g.ny; j++) out.push([g.cx0 + g.pitch * i, g.cy0 + g.pitch * j]); }); return out; }
function tubeMesh(cx, cy, z0, W, D) {
  const t = TUBE, g = new THREE.Group(), X = cx - W / 2, Z = -(cy - D / 2);
  const a = new THREE.Mesh(new THREE.CylinderGeometry(t.body_r, t.body_r, t.body_h, 24), mat('Стекло')); a.position.set(X, z0 + t.body_h / 2, Z);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(t.blood_r, t.blood_r, t.blood_h, 20), mat('Кровь')); b.position.set(X, z0 + t.blood_z + t.blood_h / 2, Z);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(t.cap_r, t.cap_r, t.cap_h, 24), mat('Крышка')); c.position.set(X, z0 + t.cap_z + t.cap_h / 2, Z);
  g.add(b, a, c); return g;
}
function rackHoles(p, W, D, at) {   // тёмные диски ячеек на верхней грани ложемента
  const g = new THREE.Group(), h = p.holes, o = at || p.pos[0];
  for (let i = 0; i < h.nx; i++) for (let j = 0; j < h.ny; j++) {
    const cx = o[0] + h.ox + h.pitch * i, cy = o[1] + h.oy + h.pitch * j;
    const d = new THREE.Mesh(new THREE.CircleGeometry(h.d / 2, 24), mat('Ячейка'));
    d.rotation.x = -Math.PI / 2; d.position.set(cx - W / 2, o[2] + p.size[2] + 0.3, -(cy - D / 2)); g.add(d);
  }
  return g;
}
function labelMeshes(p, W, D, H) {
  const faces = p.face === '±y' ? ['-y', '+y'] : [p.face], out = [];
  faces.forEach(f => {
    const [w, h] = p.wh, cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w);
    const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = '#c00'; g.lineWidth = 10; g.strokeRect(5, 5, cv.width - 10, cv.height - 10);
    g.fillStyle = '#c00'; const fs = Math.min(cv.height * 0.42, 1.4 * cv.width / Math.max(6, p.text.length));
    g.font = 'bold ' + Math.round(fs) + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.text, cv.width / 2, cv.height / 2);
    const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide, clippingPlanes: CLIP }); m.map.encoding = THREE.sRGBEncoding; m.map.anisotropy = 8; ALLMATS.push(m);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), e = 0.6, c = p.center;
    // center: для ±x = [y, z]; для ±y = [x, z]; для +z = [x, y]
    if (f === '+x') { pl.position.set(W / 2 + e, c[1], -(c[0] - D / 2)); pl.rotation.y = Math.PI / 2; }
    if (f === '-x') { pl.position.set(-W / 2 - e, c[1], -(c[0] - D / 2)); pl.rotation.y = -Math.PI / 2; }
    if (f === '-y') { pl.position.set(c[0] - W / 2, c[1], D / 2 + e); }
    if (f === '+y') { pl.position.set(c[0] - W / 2, c[1], -D / 2 - e); pl.rotation.y = Math.PI; }
    if (f === '+z') { pl.position.set(c[0] - W / 2, H + e, -(c[1] - D / 2)); pl.rotation.x = -Math.PI / 2; }
    out.push(pl);
  });
  return out;
}
function flapsGroup(p, W, D) {  // два больших клапана, шарниры по передней и задней верхней кромке
  const [dx, dy, t] = p.size, zH = p.pos[2], g = new THREE.Group(), m = mat(p.mat), pivots = [];
  [[+1, D / 2], [-1, -D / 2]].forEach(([sgn, zEdge]) => {
    const pv = new THREE.Group(); pv.position.set(0, zH, zEdge);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(dx, t, dy / 2), m); fl.position.set(0, t / 2, -sgn * dy / 4);
    pv.add(fl); pv.userData.sgn = sgn; g.add(pv); pivots.push(pv);
  });
  g.userData.setOpen = a => pivots.forEach(pv => { pv.rotation.x = pv.userData.sgn * a; }); // a в радианах, 0 = закрыто
  return g;
}
// Построить деталь → THREE.Group (в собранном положении)
function buildPart(p, W, D, H) {
  const g = new THREE.Group();
  if (p.type === 'virtual') return g;
  if (p.shape === 'tubeGrid') tubeCenters(p).forEach(([cx, cy]) => g.add(tubeMesh(cx, cy, p.z0, W, D)));
  else if (p.shape === 'label') labelMeshes(p, W, D, H).forEach(m => g.add(m));
  else if (p.shape === 'flaps') g.add(flapsGroup(p, W, D));
  else if (p.shape === 'cells') cellPos(p).forEach(c => itemBoxes(p.item, c).forEach(([q, s, m]) => g.add(boxMesh(q, s, mat(m), W, D))));
  else { slabs(p).forEach(([q, s]) => g.add(boxMesh(q, s, mat(p.mat), W, D))); if (p.shape === 'racks') p.pos.forEach(o => g.add(rackHoles(p, W, D, o))); }
  return g;
}
// Простая орбитальная камера (вместо OrbitControls, которого нет на cdnjs r128)
function makeOrbit(camera, dom) {
  const st = { theta: 0.7, phi: 1.05, r: 900, target: new THREE.Vector3(0, 130, 0) };
  function apply() {
    st.phi = Math.max(0.05, Math.min(Math.PI - 0.05, st.phi));
    camera.position.set(st.target.x + st.r * Math.sin(st.phi) * Math.sin(st.theta), st.target.y + st.r * Math.cos(st.phi), st.target.z + st.r * Math.sin(st.phi) * Math.cos(st.theta));
    camera.lookAt(st.target);
  }
  let drag = null, last = [0, 0], pinch = 0;
  dom.addEventListener('contextmenu', e => e.preventDefault());
  dom.addEventListener('mousedown', e => { drag = e.button === 2 ? 'pan' : 'rot'; last = [e.clientX, e.clientY]; });
  window.addEventListener('mouseup', () => drag = null);
  window.addEventListener('mousemove', e => {
    if (!drag) return; const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY];
    if (drag === 'rot') { st.theta -= dx * 0.008; st.phi -= dy * 0.008; }
    else { const k = st.r * 0.0015; const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0); const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1);
      st.target.addScaledVector(right, -dx * k).addScaledVector(up, dy * k); }
    apply();
  });
  dom.addEventListener('wheel', e => { e.preventDefault(); st.r *= Math.exp(e.deltaY * 0.001); st.r = Math.max(60, Math.min(5000, st.r)); apply(); }, { passive: false });
  dom.addEventListener('touchstart', e => { if (e.touches.length === 1) { drag = 'rot'; last = [e.touches[0].clientX, e.touches[0].clientY]; } else if (e.touches.length === 2) { drag = null; pinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); } }, { passive: true });
  dom.addEventListener('touchmove', e => {
    if (e.touches.length === 1 && drag === 'rot') { const dx = e.touches[0].clientX - last[0], dy = e.touches[0].clientY - last[1]; last = [e.touches[0].clientX, e.touches[0].clientY]; st.theta -= dx * 0.008; st.phi -= dy * 0.008; apply(); }
    else if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pinch) { st.r *= pinch / d; st.r = Math.max(60, Math.min(5000, st.r)); apply(); } pinch = d; }
  }, { passive: true });
  dom.addEventListener('touchend', () => { drag = null; pinch = 0; });
  st.apply = apply; st.fit = (center, radius) => { st.target.copy(center); st.r = radius / Math.sin(camera.fov * Math.PI / 360) * 1.15; apply(); };
  apply(); return st;
}
