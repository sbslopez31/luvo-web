// Cómo sale la mancha: tela tejida en primer plano, jabón, espuma y agua. Canvas 2D, sin librerías.
{
const { t, paint, reduce } = window.Luvo;
const $ = s => document.querySelector(s);
const scene = $('#scene'), cv = $('#fiber'), g = cv.getContext('2d'), rub = $('#rub'), spot = $('#spot');
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), rnd = (a, b) => a + Math.random() * (b - a);

const STAINS = [
  ['Café', '#7a4a26', 'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3.500v2.500M12.500 3.500v2.500', 'Café: seca el exceso con papel, sin frotar, y lávala pronto. Programa P2.'],
  ['Salsa', '#d2412a', 'M12 8c5-3 8.500 0 8.500 4.500S17 20.500 12 20.500 3.500 17 3.500 12.500 7 5 12 8zM12 8c0-2 .8-3.500 2.500-4.500M12 8L8.500 6M12 8l3.500-1.500', 'Salsa: retira el exceso con una cuchara y enjuaga por el revés con agua fría. Programa P2.'],
  ['Pasto', '#5a9a35', 'M4 20.500h16M8 20.500C8 14 6.500 10 4 7.500M12 20.500C12 13 12.500 8 14.500 3.500M16 20.500c0-5 1.500-8 4-10', 'Pasto: ponle un poco de jabón líquido y espera cinco minutos antes de lavar. Programa P1 si la etiqueta lo permite.'],
  ['Grasa', '#a08d4c', 'M12 3.500c4 5 6 7.800 6 11a6 6 0 0 1-12 0c0-3.200 2-6 6-11zM9.500 14.500a2.500 2.500 0 0 0 2.500 2.500', 'Grasa: ponle una gota de jabón de platos antes de lavar. Programa P1 si la etiqueta lo permite.']
];
const STORY = [
  ['La mancha se agarra', 'Se mete entre los hilos. El agua sola no alcanza a sacarla.', 2.6],
  ['Llega el jabón', 'La máquina lo mezcla con el agua y entra hasta donde está la mancha.', 3.4],
  ['La espuma la suelta', 'El jabón rodea la suciedad, la parte en pedacitos y la despega de la tela.', 5],
  ['El agua se la lleva', 'El enjuague y el centrifugado la sacan del tambor. La tela queda limpia.', 5]
];
let pace = .016; // segundos por cuadro; si el equipo va lento, sale menos espuma
let W = 1, H = 1, small = false, sprites = {}, kind = 0, step = 0, age = 0;
// tres capas: tela (fija), mancha (pequeña, se funde con la tela) y espuma con agua
const base = $('#cloth'), spill = $('#spill'), s2 = spill.getContext('2d');
let blobs = [], drops = [], foam = [], bits = [], sparks = [], hand = null, rubbed = false;

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
// tejido en diagonal, como una camiseta gruesa vista con lupa
function weave(d) {
  const c = canvas(W * d, H * d), x = c.getContext('2d'), p = small ? 17 : 22; x.scale(d, d);
  x.fillStyle = '#bcd6d8'; x.fillRect(0, 0, W, H);
  for (let y = 0; y < H + p; y += p) { const f = x.createLinearGradient(0, y, 0, y + p); f.addColorStop(0, '#b4d0d2'); f.addColorStop(.4, '#edf6f6'); f.addColorStop(1, '#a9c8cb'); x.fillStyle = f; x.fillRect(0, y, W, p); }
  const w = p * .94, h = p * 2.35, one = canvas(p * d * 1.2, h * d), o = one.getContext('2d'); o.scale(d, d); // un hilo, repetido
  const f = o.createLinearGradient(0, 0, w, 0); f.addColorStop(0, '#cfe3e5'); f.addColorStop(.35, '#ffffff'); f.addColorStop(.7, '#f6fbfb'); f.addColorStop(1, '#bdd7d9');
  o.beginPath(); o.roundRect(0, 0, w, h, w * .48); o.fillStyle = f; o.fill(); o.clip();
  o.strokeStyle = 'rgba(110,158,163,.2)'; o.lineWidth = 1.1; for (let y = -w; y < h + w; y += p * .27) { o.beginPath(); o.moveTo(0, y + w * .5); o.lineTo(w, y); o.stroke(); }
  const s = o.createLinearGradient(0, 0, 0, h); s.addColorStop(0, 'rgba(80,130,136,.42)'); s.addColorStop(.17, 'rgba(80,130,136,0)'); s.addColorStop(.83, 'rgba(80,130,136,0)'); s.addColorStop(1, 'rgba(80,130,136,.42)'); o.fillStyle = s; o.fillRect(0, 0, w, h);
  for (let i = 0; i * p < W + p; i++) for (let j = -3; j * p < H + p; j++) if ((((i + j) % 3) + 3) % 3 === 0) x.drawImage(one, i * p, j * p - p * .17, p * 1.2, h);
  return c;
}
const sprite = (n, f) => { const c = canvas(n, n), x = c.getContext('2d'); f(x, n / 2); return c; };
function makeSprites() {
  const col = STAINS[kind][1];
  sprites.blob = sprite(128, (x, r) => { const f = x.createRadialGradient(r, r, r * .1, r, r, r); f.addColorStop(0, col); f.addColorStop(.55, col + 'd0'); f.addColorStop(1, col + '00'); x.fillStyle = f; x.fillRect(0, 0, 128, 128); });
  if (sprites.foam) return;
  sprites.foam = sprite(96, (x, r) => { // espuma: blanca y con brillo
    const f = x.createRadialGradient(r * .75, r * .65, r * .1, r, r, r * .96);
    f.addColorStop(0, 'rgba(255,255,255,1)'); f.addColorStop(.62, 'rgba(250,254,254,.96)'); f.addColorStop(.9, 'rgba(206,236,238,.95)'); f.addColorStop(1, 'rgba(126,203,207,.85)');
    x.beginPath(); x.arc(r, r, r * .95, 0, TAU); x.fillStyle = f; x.fill();
  });
  sprites.gel = sprite(160, (x, r) => { // jabón que se extiende sobre la tela
    const f = x.createRadialGradient(r, r, r * .1, r, r, r); f.addColorStop(0, 'rgba(70,205,209,.7)'); f.addColorStop(.6, 'rgba(90,214,217,.6)'); f.addColorStop(.85, 'rgba(150,230,232,.45)'); f.addColorStop(1, 'rgba(150,230,232,0)');
    x.fillStyle = f; x.fillRect(0, 0, 160, 160);
  });
  sprites.drop = sprite(160, (x, r) => { // gota de jabón líquido
    const f = x.createRadialGradient(r * .75, r * .65, r * .05, r, r, r * .95);
    f.addColorStop(0, '#8be6e8'); f.addColorStop(.45, '#1fb9be'); f.addColorStop(1, '#037a7f');
    x.beginPath(); x.arc(r, r, r * .93, 0, TAU); x.fillStyle = f; x.fill();
    x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(r * .7, r * .55, r * .22, r * .12, -.6, 0, TAU); x.fill();
  });
}
const cx = () => W * (small ? .5 : .56), cy = () => H * (small ? .4 : .48), R = () => Math.min(W * (small ? .34 : .24), H * (small ? .27 : .36));
function stain() {
  blobs = [];
  for (let i = 0; i < 96; i++) { const a = i * 2.4, q = Math.sqrt(i / 96), w = 1 + .22 * Math.sin(a * 3 + 1) + .14 * Math.sin(a * 5); blobs.push({ x: cx() + Math.cos(a) * q * R() * w * 1.15, y: cy() + Math.sin(a) * q * R() * w, r: R() * rnd(.2, .34), life: 1, a: rnd(.26, .46) }); }
  for (let i = 0; i < 9; i++) { const a = rnd(0, TAU), q = R() * rnd(1.3, 1.6); blobs.push({ x: cx() + Math.cos(a) * q, y: cy() + Math.sin(a) * q * .9, r: R() * rnd(.05, .1), life: 1, a: .9 }); }
}
const dirt = () => blobs.reduce((s, b) => s + b.life, 0) / blobs.length;
const addFoam = (x, y, s = 1) => { if (foam.length < (small ? 150 : 260) * (pace > .04 ? .5 : 1)) foam.push({ x, y, r: 0, to: R() * (.05 + .15 * Math.random() ** 2) * s, vx: rnd(-9, 9), vy: rnd(-12, 4), w: rnd(0, TAU), a: 1 }); };
const addBit = b => { bits.push({ x: b.x + rnd(-6, 6), y: b.y + rnd(-6, 6), r: R() * rnd(.05, .11), vx: rnd(-26, 26), vy: rnd(-34, 10), w: rnd(0, TAU), a: 1 }); };

function enter(i) {
  step = i; age = 0; rubbed = false;
  if (i === 0) { stain(); drops = []; foam = []; bits = []; sparks = []; }
  if (i === 1) { stain(); foam = []; bits = []; sparks = []; drops = Array.from({ length: small ? 9 : 13 }, (_, k) => { const a = k * 2.4, q = Math.sqrt(k / 13) * R() * 1.05; return { x: cx() + Math.cos(a) * q, y: cy() + Math.sin(a) * q, r: R() * rnd(.16, .27), at: .15 + k * .13 }; }); }
  if (i === 2) { if (dirt() < .6) stain(); if (!drops.length) { enter(1); step = 2; age = 0; drops.forEach(d => { d.at = -1; }); } }
  if (i === 3) { if (foam.length < 40) for (let k = 0; k < (small ? 140 : 240); k++) { const a = rnd(0, TAU), q = Math.sqrt(Math.random()) * R() * 1.3; addFoam(cx() + Math.cos(a) * q, cy() + Math.sin(a) * q); foam.at(-1).r = foam.at(-1).to; }
    blobs.forEach(b => { if (b.life > .12) { b.life = .12; addBit(b); } }); drops = []; }
  labels();
}
function advance(dt) {
  age += dt;
  if (step === 1) drops.forEach(d => { if (age > d.at + .45 && !d.hit) { d.hit = 1; for (let k = 0; k < 6; k++) { const a = rnd(0, TAU); addFoam(d.x + Math.cos(a) * d.r * 1.3, d.y + Math.sin(a) * d.r * 1.3, .7); } } });
  if (step === 2) {
    for (let k = dt * (small ? 90 : 150); k > Math.random(); k--) { const a = rnd(0, TAU), q = Math.sqrt(Math.random()) * R() * 1.2; addFoam(cx() + Math.cos(a) * q, cy() + Math.sin(a) * q); }
    blobs.forEach((b, i) => { const at = .3 + (i * 37 % 105) / 105 * 3; if (age > at && b.life > .1) { if (!b.off) { b.off = 1; addBit(b); } b.life = Math.max(.1, b.life - dt * 1.3); } });
  }
  if (step === 3) {
    const f = front();
    blobs.forEach(b => { if (b.x < f - 10) b.life = Math.max(0, b.life - dt * 2.5); });
    if (age > 2.5 && sparks.length < 5 && Math.random() < dt * 5) sparks.push({ x: cx() + rnd(-1, 1) * R() * 1.2, y: cy() + rnd(-1, 1) * R(), l: 0, s: rnd(9, 19) });
  }
  if (hand && step < 3) { // frotar: la espuma sale bajo el dedo
    const reach = R() * .55; if (step === 0) enter(1);
    for (let k = dt * 90; k > Math.random(); k--) addFoam(hand.x + rnd(-.6, .6) * reach, hand.y + rnd(-.6, .6) * reach, .8);
    blobs.forEach(b => { if (b.life > .1 && Math.hypot(b.x - hand.x, b.y - hand.y) < reach) { if (!b.off) { b.off = 1; addBit(b); } b.life = Math.max(.1, b.life - dt * 3); } });
  }
  const f = step === 3 ? front() : -1e4, move = p => {
    p.w += dt * 2;
    if (p.x < f && p.x > f - W * .8) { p.vx += dt * W * 3.4; p.vy += Math.sin(p.w * 2) * dt * 260; }
    p.x += p.vx * dt; p.y += (p.vy + Math.sin(p.w) * 7) * dt; p.vx *= 1 - dt * 1.1; p.vy *= 1 - dt * 1.4;
    return p.x < W + 80;
  };
  foam = foam.filter(b => { b.r += (b.to - b.r) * Math.min(1, dt * 5); return move(b); }); bits = bits.filter(move);
  sparks.forEach(s => { s.l += dt * 1.3; }); sparks = sparks.filter(s => s.l < 1);
  if (step < 3 && step > 0 && dirt() < .14) enter(3);
  else if (age > STORY[step][2]) enter((step + 1) % 4);
}
const front = () => -W * .12 + W * 2.15 * clamp(age / 3) ;
const edge = (y, f) => f + Math.sin(y / H * 5 + age * 5) * W * .035 + Math.sin(y / H * 11 - age * 7) * W * .012;
function water(f) {
  const back = f - W * .95; g.beginPath(); g.moveTo(edge(0, f), 0);
  for (let y = 0; y <= H; y += 12) g.lineTo(edge(y, f), y);
  g.lineTo(edge(H, f), H); for (let y = H; y >= 0; y -= 12) g.lineTo(edge(y, back), y); g.closePath();
  const l = g.createLinearGradient(back, 0, f, 0); l.addColorStop(0, 'rgba(5,165,170,0)'); l.addColorStop(.35, 'rgba(5,165,170,.34)'); l.addColorStop(.9, 'rgba(5,165,170,.55)'); l.addColorStop(1, 'rgba(160,230,232,.85)');
  g.fillStyle = l; g.fill();
  g.lineCap = 'round'; // hilos de luz dentro del agua
  for (let i = 0; i < 9; i++) { const y = (i + .5) / 9 * H, x0 = back + W * (.3 + (i * 37 % 10) / 22), len = W * .3; g.beginPath(); for (let k = 0; k <= 12; k++) { const x = x0 + len * k / 12, yy = y + Math.sin(k * .8 + age * 6 + i) * 8; k ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = i % 2 ? 3 : 5; g.stroke(); }
  g.beginPath(); for (let y = -6; y <= H + 6; y += 10) y < 0 ? g.moveTo(edge(y, f), y) : g.lineTo(edge(y, f), y); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 7; g.stroke();
}
function draw() {
  s2.clearRect(0, 0, W, H);
  blobs.forEach(b => { if (b.life > .01) { s2.globalAlpha = b.a * b.life; s2.drawImage(sprites.blob, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); } });
  if (step === 1 || step === 2) { const k = step === 1 ? clamp((age - .4) / 2) : 1, q = R() * (1 + k * .9); s2.globalAlpha = k * .5; s2.drawImage(sprites.gel, cx() - q, cy() - q, q * 2, q * 2); } // tela mojada
  g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  drops.forEach(d => { const k = age - d.at, p = clamp(k / .45), out = step === 2 ? 1 - clamp(age / 2.4) : 1; if (p <= 0 || out <= 0) return;
    if (p < 1) { const fall = (1 - p) ** 2, r = d.r * .62; g.globalAlpha = clamp(p * 4); g.save(); g.translate(d.x, d.y - fall * H * .7); g.scale(1, 1 + fall * .7); g.drawImage(sprites.drop, -r, -r, r * 2, r * 2); g.restore(); }
    else { const q = d.r * (1 + 1.1 * (1 - Math.exp(-(k - .45) * 2.4))); g.globalAlpha = .8 * out; g.drawImage(sprites.gel, d.x - q, d.y - q * .9, q * 2, q * 1.8); } });
  const dirty = b => { g.globalAlpha = .75; g.drawImage(sprites.blob, b.x - b.r, b.y - b.r * .7, b.r * 2, b.r * 1.4); };
  bits.forEach((b, i) => { if (i % 4) dirty(b); }); // la mayoría de la suciedad queda atrapada bajo la espuma
  g.globalAlpha = 1; foam.forEach(b => { g.drawImage(sprites.foam, b.x - b.r, b.y - b.r, b.r * 2, b.r * 2); });
  bits.forEach((b, i) => { if (!(i % 4)) dirty(b); });
  g.globalAlpha = 1; if (step === 3) water(front());
  g.fillStyle = '#05a5aa';
  sparks.forEach(s => { const k = Math.sin(s.l * Math.PI) * s.s, q = k * .16; g.save(); g.translate(s.x, s.y); g.beginPath(); g.moveTo(0, -k); g.quadraticCurveTo(q, -q, k, 0); g.quadraticCurveTo(q, q, 0, k); g.quadraticCurveTo(-q, q, -k, 0); g.quadraticCurveTo(-q, -q, 0, -k); g.fill(); g.restore(); });
  const d = step === 3 ? dirt() * 3 : dirt(); spot.style.fill = STAINS[kind][1]; spot.style.opacity = clamp(d); fill.forEach((e, i) => { e.style.transform = `scaleX(${i < step ? 1 : i === step ? clamp(age / STORY[i][2]) : 0})`; });
  const clean = d < .05; if (clean !== wasClean) { wasClean = clean; $('#shirtT').textContent = t(clean ? 'Como nueva' : 'Tu camiseta'); }
}
let wasClean = false, fill = [];
const story = $('#story'), pick = $('#stains');
function labels() {
  [...story.children].forEach((b, i) => { b.setAttribute('aria-pressed', i === step); });
  $('#now').textContent = t(STORY[step][1]); rub.classList.toggle('off', step === 3);
}
const settle = () => { const s = step; for (let i = 0; i < [1, 80, 55, 105][s] && step === s; i++) advance(.04); draw(); };
const jump = i => { enter(i); if (reduce) settle(); };
paint(() => {
  pick.innerHTML = STAINS.map(([n, c, d], i) => `<button data-i="${i}" aria-pressed="${i === kind}" style="--c:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${t(n)}</button>`).join('');
  story.innerHTML = STORY.map(([n], i) => `<button data-i="${i}"><b>${i + 1}</b><span>${t(n)}</span><i></i></button>`).join('');
  fill = [...story.querySelectorAll('i')]; $('#tip').textContent = t(STAINS[kind][3]); $('#shirtT').textContent = t(wasClean ? 'Como nueva' : 'Tu camiseta'); labels();
});
pick.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; kind = +b.dataset.i; makeSprites(); [...pick.children].forEach((x, i) => x.setAttribute('aria-pressed', i === kind)); $('#tip').textContent = t(STAINS[kind][3]); jump(0); });
story.addEventListener('click', e => { const b = e.target.closest('button'); b && jump(+b.dataset.i); });
// frotar con mouse o dedo; en celular el desplazamiento vertical sigue funcionando
const at = e => { const r = cv.getBoundingClientRect(); hand = { x: e.clientX - r.left, y: e.clientY - r.top }; rub.classList.add('used'); };
if (!reduce) { cv.addEventListener('pointermove', e => (e.pointerType === 'mouse' || e.buttons) && at(e)); cv.addEventListener('pointerdown', at); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) cv.addEventListener(n, () => { hand = null; }); }
function resize() {
  const w = scene.clientWidth, h = scene.clientHeight; if (w === W && h === H) return;
  W = w; H = h; small = W < 620; const d = Math.min(small ? 1.5 : 1, devicePixelRatio || 1);
  cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  const c = weave(Math.min(2, devicePixelRatio || 1)); base.width = c.width; base.height = c.height; base.getContext('2d').drawImage(c, 0, 0);
  spill.width = Math.ceil(W / 3); spill.height = Math.ceil(H / 3); s2.setTransform(spill.width / W, 0, 0, spill.height / H, 0, 0); makeSprites(); jump(step); draw();
}
let live = false, last = 0;
const frame = now => { if (!live || document.hidden) { live = false; return; } const dt = Math.min(.12, (now - last) / 1000 || 0); last = now; pace += (dt - pace) * .1; advance(dt); draw(); requestAnimationFrame(frame); };
let seen = false;
const start = () => { if (seen && !live && !reduce && !document.hidden) { live = true; last = performance.now(); requestAnimationFrame(frame); } };
stain(); resize(); new ResizeObserver(resize).observe(scene);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) start(); else live = false; }).observe(scene);
document.addEventListener('visibilitychange', start);
}
