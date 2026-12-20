// Luvo — intro 3D: la torre Flying Fish SWD-15 se arma pieza por pieza y la cámara entra al tambor.
// Inspirada en la intro de igloo.inc: cargador ASCII, plano en líneas, piezas flotando con cotas,
// ensamblaje con el scroll, inmersión con aberración cromática y grano.
{
const sec = document.getElementById('intro');
const fail = () => { document.body.classList.remove('in-intro'); document.body.classList.add('no3d'); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const loader = document.getElementById('loader'), lt = document.getElementById('loaderTxt'), lp = document.getElementById('loaderPct');
const fade = document.getElementById('introFade');

/* ---------- cargador ASCII (como el de igloo, pero con olas) ---------- */
const glyphs = '~≈=-+·';
let pct = 0, ready = false, t0 = performance.now();
const loaderTick = () => {
  if (!loader.isConnected) return;
  let s = ''; for (let i = 0; i < 12; i++) s += glyphs[(Math.floor(performance.now() / 90) + i * 3 + Math.floor(Math.sin(i + performance.now() / 300) * 2 + 2)) % glyphs.length];
  lt.textContent = s;
  const target = ready ? 100 : Math.min(90, (performance.now() - t0) / 18);
  pct += (target - pct) * .12; lp.textContent = String(Math.round(pct)).padStart(3, '0') + '%';
  if (ready && pct > 99.2 && performance.now() - t0 > 1300) { loader.classList.add('gone'); setTimeout(() => loader.remove(), 900); return; }
  requestAnimationFrame(loaderTick);
};
requestAnimationFrame(loaderTick);

if (!window.THREE) { fail(); loader.remove(); }
else try { start(); } catch (e) { console.error(e); fail(); loader.remove(); }

function start() {
const T = window.THREE;
const canvas = document.getElementById('gl');
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const DPR = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 1.75);
renderer.setPixelRatio(DPR);
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const FOG = new T.Color('#a7b1b1');
const scene = new T.Scene();
scene.background = FOG.clone();
scene.fog = new T.FogExp2(FOG, .12);
const camera = new T.PerspectiveCamera(32, 1, .05, 80);

/* ---------- entorno para reflejos del acero ---------- */
{
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#e9ecec'); g.addColorStop(.55, '#9aa2a4'); g.addColorStop(1, '#5e6466');
  x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  x.fillStyle = '#ffffff'; [[60, 40, 90, 50], [300, 30, 120, 40], [420, 70, 50, 70]].forEach(r => x.fillRect(...r));
  x.fillStyle = '#7fdde0'; x.fillRect(200, 150, 70, 14);
  const tex = new T.CanvasTexture(c); tex.mapping = T.EquirectangularReflectionMapping; tex.encoding = T.sRGBEncoding;
  const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(tex).texture; pm.dispose(); tex.dispose();
}
scene.add(new T.HemisphereLight('#ffffff', '#b9b3ab', .55));
const key = new T.DirectionalLight('#fff6ea', 1.25); key.position.set(-3, 5, 4); scene.add(key);
const rim = new T.DirectionalLight('#cfe9ea', .7); rim.position.set(4, 3, -3); scene.add(rim);
const glow = new T.PointLight('#2fc0c6', 0, 3.2, 2); glow.position.set(0, .55, .3); scene.add(glow);

/* ---------- texturas dibujadas en canvas ---------- */
const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
const brushed = (x, w, h, base = '#c3c8ca') => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d9dddf'); g.addColorStop(.5, base); g.addColorStop(1, '#b4b9bc');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < h; i += 2) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '60,66,70'},${Math.random() * .05})`; x.fillRect(0, i, w, 1); }
};
const rr = (x, X, Y, W, H, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
const emboss = (x, X, Y, W, H, r) => { rr(x, X, Y, W, H, r); x.lineWidth = 6; x.strokeStyle = 'rgba(255,255,255,.55)'; x.stroke(); rr(x, X + 3, Y + 3, W, H, r); x.lineWidth = 3; x.strokeStyle = 'rgba(70,76,80,.25)'; x.stroke(); };
// medidas en milímetros → 1 px = 1 mm (panel frontal de 900 mm)
const tUpper = tex(900, 1000, (x, w, h) => {
  brushed(x, w, h);
  x.fillStyle = 'rgba(70,76,80,.55)'; x.font = 'italic 700 46px Nunito, sans-serif'; x.fillText('Flying Fish', 70, 92);
  emboss(x, 90, 140, 720, 640, 60);
  x.fillStyle = '#1b1d1e'; rr(x, 225, 920, 450, 60, 6); x.fill();
  x.fillStyle = '#b9bec2'; x.beginPath(); x.arc(450, 950, 14, 0, 7); x.fill();
});
const tCtrl = tex(900, 140, (x, w, h) => {
  x.fillStyle = '#121314'; x.fillRect(0, 0, w, h);
  x.strokeStyle = '#e8e8e8'; x.lineWidth = 3; rr(x, 10, 10, w - 20, h - 20, 6); x.stroke();
  // pago Luvo en lugar de monederos
  [[95, 'PAGO'], [805, 'PAGO']].forEach(([cx]) => {
    x.fillStyle = '#019da4'; rr(x, cx - 48, 26, 96, 88, 12); x.fill();
    x.strokeStyle = '#ffffff'; x.lineWidth = 5; for (let k = 1; k <= 3; k++) { x.beginPath(); x.arc(cx - 14, 70, k * 11, -.8, .8); x.stroke(); }
  });
  const lcd = (X, Y, W, H) => { x.fillStyle = '#e8eef0'; rr(x, X, Y, W, H, 4); x.fill(); x.fillStyle = '#7d9fb0'; x.fillRect(X + 8, Y + 8, W - 16, H - 16); };
  x.fillStyle = '#1e2022'; rr(x, 190, 24, 170, 92, 6); x.fill(); lcd(215, 32, 120, 46);
  for (let i = 0; i < 4; i++) { x.fillStyle = i ? '#2a2c2e' : '#0f9d71'; x.beginPath(); x.arc(225 + i * 34, 96, 9, 0, 7); x.fill(); }
  x.fillStyle = '#1e2022'; rr(x, 380, 22, 130, 96, 6); x.fill(); x.fillStyle = '#d0d0d0'; x.font = '700 13px sans-serif'; x.fillText('INSTRUCCIONES', 395, 42);
  for (let i = 0; i < 4; i++) { x.fillStyle = '#9a9a9a'; x.fillRect(395, 54 + i * 14, 90 - i * 12, 5); }
  x.fillStyle = '#1e2022'; rr(x, 530, 24, 200, 92, 6); x.fill(); lcd(545, 32, 110, 46);
  for (let i = 0; i < 6; i++) { x.fillStyle = '#e6e6e6'; rr(x, 545 + (i % 3) * 38, 84 + Math.floor(i / 3) * 0, 30, 26, 4); if (i < 3) x.fill(); }
  x.fillStyle = '#0f9d71'; x.beginPath(); x.arc(700, 96, 10, 0, 7); x.fill();
});
const tLower = tex(900, 910, (x, w, h) => {
  brushed(x, w, h);
  x.fillStyle = '#141516'; rr(x, 330, 40, 240, 100, 6); x.fill(); x.fillStyle = '#c9cdd0'; rr(x, 380, 66, 140, 50, 4); x.fill();
  [[60], [750]].forEach(([X]) => { x.fillStyle = '#141516'; x.fillRect(X, 46, 90, 90); x.fillStyle = '#c9cdd0'; x.beginPath(); x.arc(X + 45, 91, 16, 0, 7); x.fill(); });
  emboss(x, 90, 170, 720, 700, 80);
  x.fillStyle = '#fffbe6'; x.fillRect(110, 190, 46, 60); x.fillStyle = '#d9a400'; x.fillRect(110, 190, 46, 12);
});
const tPlinth = tex(910, 100, (x, w, h) => { x.fillStyle = '#1a1b1c'; x.fillRect(0, 0, w, h); x.fillStyle = '#019da4'; x.font = '900 46px Nunito, sans-serif'; x.textAlign = 'center'; x.fillText('LUVO', w / 2, 66); });
const tSide = tex(600, 1036, (x, w, h) => {
  x.fillStyle = '#e9ecec'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < h; i += 3) { x.fillStyle = `rgba(90,96,100,${Math.random() * .03})`; x.fillRect(0, i, w, 1); }
  [[20, 20, h / 2 - 30], [20, h / 2 + 10, h / 2 - 30]].forEach(([X, Y, H]) => {
    emboss(x, X, Y, w - 40, H, 34);
    const cx = w / 2, cy = Y + H / 2, a = (w - 120) / 2, b = H / 2 - 40;
    x.beginPath(); x.moveTo(cx, cy - b); x.lineTo(cx + a, cy); x.lineTo(cx, cy + b); x.lineTo(cx - a, cy); x.closePath();
    x.lineWidth = 7; x.strokeStyle = 'rgba(255,255,255,.7)'; x.stroke(); x.lineWidth = 3; x.strokeStyle = 'rgba(70,76,80,.22)'; x.stroke();
  });
});
const tDrum = tex(512, 256, (x, w, h) => { brushed(x, w, h, '#b8bec1'); x.fillStyle = '#3d4447'; for (let r = 0; r < 12; r++) for (let c = 0; c < 24; c++) { x.beginPath(); x.arc(c * 21.33 + (r % 2) * 10.67 + 5, r * 21.33 + 10.67, 5, 0, 7); x.fill(); } });
tDrum.wrapS = tDrum.wrapT = T.RepeatWrapping; tDrum.repeat.set(4, 1);

/* ---------- materiales ---------- */
const M = {
  steel: new T.MeshStandardMaterial({ color: '#d2d6d8', metalness: .85, roughness: .32 }),
  side: new T.MeshStandardMaterial({ map: tSide, metalness: .35, roughness: .45 }),
  upper: new T.MeshStandardMaterial({ map: tUpper, metalness: .7, roughness: .33 }),
  lower: new T.MeshStandardMaterial({ map: tLower, metalness: .7, roughness: .33 }),
  ctrl: new T.MeshStandardMaterial({ map: tCtrl, metalness: .1, roughness: .5 }),
  plinth: new T.MeshStandardMaterial({ map: tPlinth, metalness: .1, roughness: .7 }),
  black: new T.MeshStandardMaterial({ color: '#1b1c1d', metalness: .2, roughness: .6 }),
  rubber: new T.MeshStandardMaterial({ color: '#2a2c2e', metalness: 0, roughness: .8 }),
  chrome: new T.MeshStandardMaterial({ color: '#eef1f2', metalness: 1, roughness: .12 }),
  glass: new T.MeshStandardMaterial({ color: '#2b5357', metalness: .2, roughness: .05, transparent: true, opacity: .32, depthWrite: false }),
  drum: new T.MeshStandardMaterial({ map: tDrum, metalness: .85, roughness: .38, side: T.DoubleSide }),
  back: new T.MeshStandardMaterial({ color: '#9ea4a7', metalness: .5, roughness: .5 })
};
const allMats = Object.values(M);
allMats.forEach(m => { m.transparent = true; m.userData.o = m.opacity; m.opacity = 0; });

/* ---------- la torre SWD-15: 910 × 1210 × 2150 mm ---------- */
const W = .91, D = 1.21, H = 2.15, zf = D / 2;
const tower = new T.Group(); scene.add(tower);
const box = (w, h, d, mat) => new T.Mesh(new T.BoxGeometry(w, h, d), mat);
const parts = [];
const part = (name, obj, pos, off, rot, label) => {
  obj.position.copy(pos); tower.add(obj);
  parts.push({ name, obj, home: pos.clone(), off: new T.Vector3(...off), rot: new T.Euler(...rot), label, seed: Math.random() * 6 });
  return obj;
};
const V = (x, y, z) => new T.Vector3(x, y, z);
const sideMats = [M.side, M.side, M.steel, M.steel, M.steel, M.steel];
part('left', box(.012, 2.05, D - .02, M.side), V(-W / 2 + .006, 1.125, 0), [-1.5, .3, .1], [0, .5, .18]);
part('right', box(.012, 2.05, D - .02, M.side), V(W / 2 - .006, 1.125, 0), [1.6, .15, -.2], [0, -.6, -.14]);
part('top', box(W, .014, D, M.steel), V(0, H - .007, 0), [.25, 1.35, -.35], [.45, .3, .1], '910 × 1210 × 2150 mm');
part('back', box(W - .03, 2.05, .012, M.back), V(0, 1.125, -zf + .01), [0, .25, -1.7], [.2, 0, 0]);
// paneles frontales con el hueco de la puerta (para que la cámara pueda entrar al tambor)
const holed = (w, h, hy, r, mat) => {
  const sh = new T.Shape(); sh.moveTo(-w / 2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2, h / 2); sh.lineTo(-w / 2, h / 2); sh.lineTo(-w / 2, -h / 2);
  const hole = new T.Path(); hole.absarc(0, hy, r, 0, Math.PI * 2, true); sh.holes.push(hole);
  const g = new T.ShapeGeometry(sh, 48), pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  return new T.Mesh(g, mat);
};
part('upper', holed(W, 1.0, .05, .25, M.upper), V(0, 1.65, zf), [-.55, .7, 1.4], [-.2, .45, .1]);
part('ctrl', box(W, .14, .03, [M.black, M.black, M.black, M.black, M.ctrl, M.black]), V(0, 1.08, zf + .008), [1.0, .3, 1.6], [0, -.3, .25], 'Pago central · sin monedas');
part('lower', holed(W, .91, -.005, .25, M.lower), V(0, .555, zf), [.65, -.25, 1.5], [.15, -.35, -.1]);
part('plinth', box(W, .1, D, [M.black, M.black, M.black, M.black, M.plinth, M.black]), V(0, .05, 0), [0, -.55, .7], [0, .3, 0], '783 kg · 220 V trifásica');
// puertas: aro cromado, empaque y vidrio
const door = (r, chromeW, handle) => {
  const g = new T.Group();
  const ring = new T.Mesh(new T.TorusGeometry(r, chromeW, 24, 72), M.chrome); g.add(ring);
  const gasket = new T.Mesh(new T.TorusGeometry(r - chromeW * 1.6, chromeW * .7, 16, 72), M.rubber); gasket.position.z = -.01; g.add(gasket);
  const glass = new T.Mesh(new T.CircleGeometry(r - chromeW, 64), M.glass); glass.position.z = .005; g.add(glass);
  if (handle) { const hd = box(.16, .035, .04, M.black); hd.position.set(-r + .02, 0, .04); g.add(hd); }
  return g;
};
const dryerDoor = part('dryerDoor', door(.27, .035, false), V(0, 1.70, zf + .03), [-1.2, 1.1, 1.7], [0, .8, .3], 'Secadora a gas · 15 kg');
// la lavadora abre con bisagra a la derecha (manija a la izquierda, como en la foto)
const wPivot = new T.Group(); const wDoor = door(.27, .05, true); wDoor.position.x = -.3; wPivot.add(wDoor);
part('washerDoor', wPivot, V(.3, .55, zf + .035), [1.35, -.1, 2.0], [0, -.9, -.2], 'Lavado 15 kg · 750 rpm');
// tambores (Ø670 × 430 lavadora, Ø700 × 580 secadora)
const drumMesh = (r, d) => { const g = new T.Group(), s = new T.Group(); g.add(s); g.userData.spin = s;
  const c = new T.Mesh(new T.CylinderGeometry(r, r, d, 64, 1, true), M.drum); c.rotation.x = Math.PI / 2; s.add(c);
  const back = new T.Mesh(new T.CircleGeometry(r, 48), M.drum); back.position.z = -d / 2; s.add(back);
  for (let k = 0; k < 3; k++) { const l = box(.05, .06, d * .9, M.chrome); const a = k * 2.094; l.position.set(Math.cos(a) * (r - .03), Math.sin(a) * (r - .03), 0); l.rotation.z = a; s.add(l); }
  return g; };
const wDrum = part('washerDrum', drumMesh(.335, .43), V(0, .55, zf - .25), [-1.0, -.35, 1.2], [.5, .6, 0], 'Tambor Ø670 × 430 mm');
const dDrum = part('dryerDrum', drumMesh(.35, .58), V(0, 1.70, zf - .32), [1.05, .95, .9], [-.4, -.5, 0], 'Secadora Ø700 × 580 mm');

// plano en líneas (como el boceto del iglú) sobre la posición final
const ghost = new T.Group(); scene.add(ghost);
const lineMat = new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 });
tower.updateMatrixWorld(true);
tower.traverse(o => { if (o.isMesh && o.geometry.type !== 'CircleGeometry') { const e = new T.LineSegments(new T.EdgesGeometry(o.geometry, 25), lineMat); o.updateMatrixWorld(); e.applyMatrix4(o.matrixWorld); ghost.add(e); } });

// sombra suave en el piso y piso infinito
const shadowTex = tex(256, 256, (x) => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(40,44,46,.55)'); g.addColorStop(1, 'rgba(40,44,46,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); });
const shadow = new T.Mesh(new T.PlaneGeometry(2.6, 3), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0 }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = .002; scene.add(shadow);
const floor = new T.Mesh(new T.CircleGeometry(30, 64), new T.MeshStandardMaterial({ color: '#b3bcbb', roughness: .95, metalness: 0 }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);

// burbujas (en lugar de la nieve de igloo)
const bubbleTex = tex(64, 64, (x) => { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 3; x.beginPath(); x.arc(32, 32, 26, 0, 7); x.stroke(); x.strokeStyle = 'rgba(1,157,164,.6)'; x.beginPath(); x.arc(32, 32, 24, .3, 1.6); x.stroke(); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(22, 22, 5, 0, 7); x.fill(); });
const NB = innerWidth < 700 ? 140 : 320, bpos = new Float32Array(NB * 3), bsp = new Float32Array(NB);
for (let i = 0; i < NB; i++) { bpos[i * 3] = (Math.random() - .5) * 9; bpos[i * 3 + 1] = Math.random() * 4.5; bpos[i * 3 + 2] = (Math.random() - .5) * 7; bsp[i] = .002 + Math.random() * .006; }
const bgeo = new T.BufferGeometry(); bgeo.setAttribute('position', new T.BufferAttribute(bpos, 3));
const bubbles = new T.Points(bgeo, new T.PointsMaterial({ map: bubbleTex, size: .07, transparent: true, depthWrite: false, opacity: 0, sizeAttenuation: true }));
scene.add(bubbles);

/* ---------- post: aberración cromática, grano y viñeta ---------- */
let rt = new T.WebGLRenderTarget(2, 2, { encoding: T.sRGBEncoding });
const postScene = new T.Scene(), postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const post = new T.ShaderMaterial({
  uniforms: { tDiffuse: { value: rt.texture }, uAb: { value: .002 }, uTime: { value: 0 }, uGrain: { value: .05 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uAb,uTime,uGrain;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 d=vUv-.5;float l=length(d);vec2 o=d*uAb*(.4+l*2.);
  vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
  c+=(h(vUv*vec2(913.,577.)+uTime)-.5)*uGrain;c*=1.-smoothstep(.45,.95,l)*.28;gl_FragColor=vec4(c,1.);}`,
  depthTest: false, depthWrite: false
});
postScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), post));

/* ---------- etiquetas con cotas (HTML) ---------- */
const tagsEl = document.getElementById('tags'), svg = document.getElementById('leaders');
const tagged = parts.filter(p => p.label);
tagged.forEach((p, i) => { const d = document.createElement('div'); d.className = 'tag3d'; d.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b>`; d.append(document.createTextNode(p.label)); tagsEl.appendChild(d); p.el = d;
  p.line = document.createElementNS('http://www.w3.org/2000/svg', 'line'); svg.appendChild(p.line); });

/* ---------- tamaño ---------- */
let vw = 1, vh = 1;
const resize = () => { vw = canvas.clientWidth; vh = canvas.clientHeight; renderer.setSize(vw, vh, false); camera.aspect = vw / vh; camera.updateProjectionMatrix(); rt.setSize(vw * DPR, vh * DPR); svg.setAttribute('viewBox', `0 0 ${vw} ${vh}`); };
new ResizeObserver(resize).observe(canvas); resize();

/* ---------- cámara: recorrido ---------- */
const K = [
  { p: V(4.4, 2.6, 7.6), t: V(0, 1.15, 0) },   // vista general, piezas sueltas
  { p: V(2.5, 1.5, 4.6), t: V(0, 1.1, 0) },    // torre armada, tres cuartos
  { p: V(.1, .6, 2.9), t: V(0, .55, 0) },    // frente a la puerta de la lavadora
  { p: V(0, .55, .32), t: V(0, .55, -2) }      // adentro del tambor
];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const smooth = (a, b, v) => clamp((v - a) / (b - a));
const camP = new T.Vector3(), camT = new T.Vector3(), tmp = new T.Vector3();
const portrait = () => Math.max(1, 1.25 / camera.aspect);
let mx = 0, my = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

/* ---------- textos del HUD ---------- */
const stateEl = document.getElementById('introState'), hint = document.getElementById('introHint');
const progress = () => { const r = sec.getBoundingClientRect(); const run = r.height - innerHeight; return run > 0 ? clamp(-r.top / run) : 0; };

/* ---------- sonido (motor y agua, generado en vivo) ---------- */
const sndBtn = document.getElementById('sound');
let ac = null, master = null;
sndBtn.addEventListener('click', async () => {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      const hum = ac.createOscillator(); hum.frequency.value = 50; const hg = ac.createGain(); hg.gain.value = .025;
      const lfo = ac.createOscillator(); lfo.frequency.value = .45; const lg = ac.createGain(); lg.gain.value = .35;
      master = ac.createGain(); master.gain.value = 0;
      const swish = ac.createGain(); swish.gain.value = .6; lfo.connect(lg).connect(swish.gain);
      src.connect(lp).connect(swish).connect(master); hum.connect(hg).connect(master); master.connect(ac.destination);
      src.start(); hum.start(); lfo.start();
    }
    const on = sndBtn.getAttribute('aria-pressed') !== 'true';
    if (on) await ac.resume();
    master.gain.setTargetAtTime(on ? .35 : 0, ac.currentTime, .3);
    sndBtn.setAttribute('aria-pressed', on); sndBtn.lastElementChild.textContent = on ? 'Sonido: on' : 'Sonido: off';
  } catch { sndBtn.lastElementChild.textContent = 'Sin sonido'; }
});

/* ---------- bucle ---------- */
ready = true;
const born = performance.now();
let running = true, visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(sec);
const setIn = () => document.body.classList.toggle('in-intro', sec.getBoundingClientRect().bottom > innerHeight * .5);
addEventListener('scroll', setIn, { passive: true }); setIn();
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) requestAnimationFrame(frame); });
const q = new T.Quaternion(), qi = new T.Quaternion(), eu = new T.Euler();

function frame(now) {
  if (!running) return;
  requestAnimationFrame(frame);
  if (!visible) return;
  const t = (now - born) / 1000;
  const p = reduce ? .5 : progress();
  // aparición: niebla → plano en líneas → piezas
  const appear = reduce ? 1 : smooth(.8, 2.6, t), lines = reduce ? 0 : smooth(.4, 1.6, t);
  const asm = reduce ? 1 : ease(smooth(.06, .52, p));
  const toDoor = ease(smooth(.55, .72, p)), dive = ease(smooth(.72, .97, p));
  scene.fog.density = .12 - appear * .07 + dive * .03;
  allMats.forEach(m => m.opacity = m.userData.o * appear);
  lineMat.opacity = Math.min(lines, 1 - asm * .95) * .75;
  shadow.material.opacity = appear * (.35 + asm * .55);
  bubbles.material.opacity = appear * .8;

  // piezas: de sueltas (con flotación) a su sitio, en escalonado
  parts.forEach((pt, i) => {
    const k = ease(clamp(asm * 1.35 - i * .03));
    const float = (1 - k);
    tmp.copy(pt.off).multiplyScalar(1 - k);
    tmp.y += Math.sin(t * .9 + pt.seed) * .06 * float;
    pt.obj.position.copy(pt.home).add(tmp);
    eu.set(pt.rot.x * (1 - k) + Math.sin(t * .6 + pt.seed) * .05 * float, pt.rot.y * (1 - k), pt.rot.z * (1 - k));
    q.setFromEuler(eu); pt.obj.quaternion.copy(q);
  });
  // la puerta de la lavadora se abre y el tambor gira
  if (toDoor > 0) wPivot.quaternion.setFromEuler(eu.set(0, toDoor * 1.75, 0));
  wDrum.userData.spin.rotation.z = t * (.3 + dive * 5);
  dDrum.userData.spin.rotation.z = t * .15;
  glow.intensity = toDoor * 1.6 + dive * 2.5;

  // cámara
  const a = asm, b = toDoor, c = dive;
  camP.lerpVectors(K[0].p, K[1].p, a); camT.lerpVectors(K[0].t, K[1].t, a);
  camP.lerp(K[2].p, b); camT.lerp(K[2].t, b);
  camP.lerp(K[3].p, c); camT.lerp(K[3].t, c);
  const f = portrait() * (1 - b) + 1 * b;
  camP.sub(camT).multiplyScalar(f).add(camT);
  camP.x += mx * .35 * (1 - b); camP.y -= my * .2 * (1 - b);
  if (!reduce) { camP.x += Math.sin(t * .2) * .12 * (1 - b); }
  camera.position.copy(camP); camera.lookAt(camT);

  // burbujas que suben
  const arr = bgeo.attributes.position.array;
  for (let i = 0; i < NB; i++) { arr[i * 3 + 1] += reduce ? 0 : bsp[i]; arr[i * 3] += Math.sin(t + i) * .0008; if (arr[i * 3 + 1] > 4.5) arr[i * 3 + 1] = 0; }
  bgeo.attributes.position.needsUpdate = true;

  // etiquetas con cotas (visibles con las piezas sueltas)
  const tagOp = appear * (1 - smooth(.18, .4, p));
  tagged.forEach((pt, i) => {
    if (vw < 700 && [2, 5, 6].includes(i)) { pt.el.style.opacity = 0; pt.line.style.opacity = 0; return; }
    pt.obj.getWorldPosition(tmp); tmp.project(camera);
    const x = (tmp.x * .5 + .5) * vw, y = (-tmp.y * .5 + .5) * vh;
    const small = vw < 700, side = i % 2 ? 1 : -1, w = pt.el.offsetWidth;
    let lx = x + side * (small ? 36 : 90); const ly = y - (small ? 30 : 56) - (i % 3) * (small ? 14 : 18);
    let left = side < 0 ? lx - w : lx; left = clamp(left, 10, vw - w - 10); lx = side < 0 ? left + w : left;
    pt.el.style.transform = `translate(${left}px,${ly}px) translateY(-50%)`;
    pt.el.style.opacity = tagOp;
    pt.line.setAttribute('x1', x); pt.line.setAttribute('y1', y); pt.line.setAttribute('x2', lx); pt.line.setAttribute('y2', ly);
    pt.line.style.opacity = tagOp;
  });

  // HUD de estado
  const st = p < .06 ? 'Piezas sueltas' : asm < .999 ? `Ensamblando ${Math.round(asm * 100)}%` : b < .99 ? 'Torre lista · abriendo' : 'Entrando al tambor';
  if (stateEl.textContent !== st) stateEl.textContent = st;
  hint.style.opacity = 1 - smooth(.02, .1, p);

  // post y fundido final hacia la página
  post.uniforms.uAb.value = .0025 + dive * .035 + (1 - appear) * .02;
  post.uniforms.uTime.value = t % 10; post.uniforms.uGrain.value = .045 + dive * .05;
  fade.style.opacity = smooth(.86, .99, p);
  renderer.setRenderTarget(rt); renderer.render(scene, camera);
  renderer.setRenderTarget(null); renderer.render(postScene, postCam);
}
requestAnimationFrame(frame);
}
}
