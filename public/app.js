// Luvo — la página es un ciclo de lavado: Remojo → Lavado → Enjuague → Centrifugado → Secado → Listo
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = () => innerWidth <= 860;
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };

// progreso 0..1 de una sección fijada
const progress = sec => { const r = sec.getBoundingClientRect(); const run = r.height - innerHeight; return run > 0 ? clamp(-r.top / run) : (r.top < 0 ? 1 : 0); };

/* ---------- Tambor (SVG) ---------- */
const CLOTHES = [
  { d: 'M-22-18l10-8h24l10 8-8 10-6-4v30h-16v-30l-6 4z', c: '#019da4' }, // camiseta
  { d: 'M-6-20h12v22c0 6 8 8 8 14s-6 8-12 4l-10-8c-2-2-2-4-2-6z', c: '#f3c98c' }, // media
  { d: 'M-20-12h40v24h-40z', c: '#ecdfd1', rx: 4 }, // toalla
  { d: 'M-18-16h36l4 30h-18l-2-16-2 16h-18z', c: '#4d4b4c' }, // pantalón
  { d: 'M-22-18l10-8h24l10 8-8 10-6-4v30h-16v-30l-6 4z', c: '#f7f1ea' },
  { d: 'M-6-20h12v22c0 6 8 8 8 14s-6 8-12 4l-10-8c-2-2-2-4-2-6z', c: '#7fdde0' }
];
function makeDrum(svg, id) {
  const defs = el('defs', {}, svg);
  const cp = el('clipPath', { id: 'g' + id }, defs); el('circle', { cx: 200, cy: 200, r: 128 }, cp);
  el('circle', { class: 'body', cx: 200, cy: 200, r: 196 }, svg);
  el('circle', { class: 'bezel', cx: 200, cy: 200, r: 168 }, svg);
  el('circle', { class: 'chrome', cx: 200, cy: 200, r: 146 }, svg);
  el('rect', { class: 'handle', x: 352, y: 176, width: 18, height: 48, rx: 9 }, svg);
  const inner = el('g', { 'clip-path': `url(#g${id})` }, svg);
  el('circle', { class: 'glassbg', cx: 200, cy: 200, r: 130 }, inner);
  const holes = el('g', { class: 'holes' }, inner);
  for (let ring = 1; ring <= 5; ring++) for (let k = 0; k < ring * 7; k++) { const a = k / (ring * 7) * Math.PI * 2 + ring; el('circle', { cx: 200 + Math.cos(a) * ring * 24, cy: 200 + Math.sin(a) * ring * 24, r: 2.6 }, holes); }
  const lifters = el('g', {}, holes);
  for (let k = 0; k < 3; k++) { const a = k * 2.094; el('rect', { x: 196, y: 70, width: 8, height: 26, rx: 4, fill: '#2a5d62', transform: `rotate(${a * 57.3} 200 200)` }, lifters); }
  const water = el('path', { class: 'water' }, inner);
  const items = CLOTHES.map((c, i) => { const g = el('g', {}, inner); el('path', { d: c.d, fill: c.c, stroke: '#00000022', 'stroke-width': 1.5 }, g); return { g, i, ph: i * 1.7, r: 78 + (i % 3) * 14 }; });
  const drops = el('g', {}, inner);
  el('path', { class: 'shine', d: 'M110 140a110 110 0 0 1 120-62a120 120 0 0 0-112 74z' }, svg);
  return { svg, holes, water, items, drops, angle: 0, drops_: [] };
}
// spin: 0 = volteo suave (la ropa cae), 1 = centrifugado (la ropa se pega a la pared)
function drawDrum(d, t, speed, spin, level) {
  d.angle += speed;
  d.holes.setAttribute('transform', `rotate(${d.angle * 57.3} 200 200)`);
  const y = 200 + 128 - level * 150;
  const amp = 8 * (1 - spin) + 2, w = t * 3;
  let p = `M60 ${y}`;
  for (let x = 60; x <= 340; x += 20) p += ` L${x} ${y + Math.sin(x / 26 + w) * amp}`;
  d.water.setAttribute('d', p + ' L340 340 L60 340Z');
  d.water.style.opacity = .55 * (1 - spin * .8);
  for (const it of d.items) {
    // volteo: cada prenda sube con la pared y cae (oscila alrededor del fondo, ángulo π/2)
    const tumble = Math.PI / 2 + Math.sin(t * 1.6 + it.ph) * (0.9 + speed * 6) + Math.sin(t * .7 + it.i) * .3;
    const spinA = d.angle + it.i * (Math.PI * 2 / d.items.length);
    const a = lerp(tumble, spinA, spin);
    const r = lerp(it.r - Math.abs(Math.cos(t * 1.6 + it.ph)) * 18, 112, spin); // fuerza centrífuga ~ ω² empuja hacia la pared
    const x = 200 + Math.cos(a) * r, yy = 200 + Math.sin(a) * r;
    it.g.setAttribute('transform', `translate(${x} ${yy}) rotate(${(a * 57.3 + t * 40 * (1 - spin) + it.i * 50) % 360})`);
  }
  // gotas que salen disparadas en el centrifugado (tangente a la pared)
  if (spin > .45 && d.drops_.length < 40 && Math.random() < spin) {
    const a = Math.random() * Math.PI * 2;
    d.drops_.push({ e: el('circle', { class: 'drop', r: 2 + Math.random() * 2 }, d.drops), x: 200 + Math.cos(a) * 120, y: 200 + Math.sin(a) * 120, vx: -Math.sin(a) * 5 + Math.cos(a) * 2, vy: Math.cos(a) * 5 + Math.sin(a) * 2, l: 1 });
  }
  d.drops_ = d.drops_.filter(o => { o.x += o.vx; o.y += o.vy; o.l -= .04; o.e.setAttribute('cx', o.x); o.e.setAttribute('cy', o.y); o.e.setAttribute('opacity', o.l); if (o.l <= 0) { o.e.remove(); return false; } return true; });
}
const drum1 = makeDrum($('#drum1'), 1);
const drum2 = makeDrum($('#drum2'), 2);

/* ---------- Moléculas de jabón ---------- */
const mol = $('#mol');
const M = { cx: 400, cy: 372, R: 44 };
const fabric = el('g', {}, mol);
for (let k = 0; k < 4; k++) { let p = `M-10 ${410 + k * 16}`; for (let x = -10; x <= 810; x += 40) p += ` Q${x + 20} ${410 + k * 16 + (k % 2 ? 8 : -8)} ${x + 40} ${410 + k * 16}`; el('path', { class: 'fiber' + (k % 2 ? ' b' : ''), d: p }, fabric); }
const water1 = el('path', { class: 'waterline', d: 'M0 90 Q200 70 400 90 T800 90' }, mol);
const micelle = el('g', {}, mol);
const stain = el('path', { class: 'stain', d: 'M-44 0c0-24 18-40 42-40s46 14 46 38-20 40-46 40-42-14-42-38z' }, micelle);
const N = 16;
const mols = [...Array(N)].map((_, i) => {
  const g = el('g', {}, mol);
  el('path', { class: 'tail', d: 'M0 0 q6 -5 12 0 t12 0 t12 0' }, g);
  el('circle', { class: 'head', r: 8 }, g);
  const th = i / N * Math.PI * 2;
  return { g, th, sx: 40 + Math.random() * 720, sy: 40 + Math.random() * 220, sr: Math.random() * 360, wob: Math.random() * 6 };
});
const caps = $$('#caps li');
function drawMol(p, t) {
  const a = ease(clamp(p / .35)), b = ease(clamp((p - .35) / .25)), c = ease(clamp((p - .62) / .38));
  const cx = M.cx + Math.sin(c * 3) * 40 * c, cy = lerp(lerp(M.cy, 300, b), 140, c);
  const sc = lerp(1, .82, b);
  stain.setAttribute('transform', `translate(${cx} ${cy}) scale(${sc})`);
  micelle.setAttribute('opacity', 1 - c * .55);
  fabric.setAttribute('opacity', .75 + c * .25);
  for (const m of mols) {
    const dist = (M.R * sc) + 26 - b * 6;
    const tx = cx + Math.cos(m.th) * dist, ty = cy + Math.sin(m.th) * dist;
    const fx = m.sx + Math.sin(t + m.wob) * 10, fy = m.sy + Math.cos(t * .8 + m.wob) * 8;
    const x = lerp(fx, tx, a), y = lerp(fy, ty, a);
    const inward = Math.atan2(cy - ty, cx - tx) * 57.3;
    const rot = lerp(m.sr + t * 20, inward, a);
    m.g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot})`);
    m.g.setAttribute('opacity', 1 - c * .55);
  }
  water1.setAttribute('d', `M0 90 Q200 ${70 + Math.sin(t) * 8} 400 90 T800 90`);
  const idx = p < .25 ? 0 : p < .5 ? 1 : p < .72 ? 2 : 3;
  caps.forEach((li, i) => li.classList.toggle('on', i === idx));
}

/* ---------- Espuma: burbujas en canvas ---------- */
const cv = $('#foam'), cx2 = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, bubbles = [], pops = [], foamLevel = .3, mouse = null;
const size = () => { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; cx2.setTransform(DPR, 0, 0, DPR, 0, 0); };
size(); addEventListener('resize', size);
const MAX = () => narrow() ? 16 : 38;
const spawn = (x, y, r) => bubbles.length < MAX() && bubbles.push({ x, y, r, vy: -(.5 + Math.random() * 1.1), ph: Math.random() * 6, hue: Math.random() * 360, a: 1 });
function drawBubble(b) {
  const g = cx2.createRadialGradient(b.x - b.r * .3, b.y - b.r * .3, b.r * .1, b.x, b.y, b.r);
  g.addColorStop(0, 'rgba(255,255,255,0.02)'); g.addColorStop(.8, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(255,255,255,0.35)');
  cx2.globalAlpha = b.a;
  cx2.beginPath(); cx2.arc(b.x, b.y, b.r, 0, Math.PI * 2); cx2.fillStyle = g; cx2.fill();
  // película fina: borde iridiscente (interferencia de la luz en la pared de jabón)
  cx2.lineWidth = Math.max(1, b.r * .07);
  cx2.strokeStyle = `hsla(${(b.hue + b.y * .3) % 360},70%,65%,.55)`; cx2.stroke();
  cx2.beginPath(); cx2.arc(b.x, b.y, b.r * .98, Math.PI * .1, Math.PI * .6); cx2.strokeStyle = 'rgba(1,157,164,.55)'; cx2.stroke();
  cx2.beginPath(); cx2.arc(b.x - b.r * .35, b.y - b.r * .38, b.r * .16, 0, Math.PI * 2); cx2.fillStyle = 'rgba(255,255,255,.85)'; cx2.fill();
  cx2.globalAlpha = 1;
}
function foam() {
  cx2.clearRect(0, 0, W, H);
  if (Math.random() < foamLevel) spawn(Math.random() * W, H + 30, 6 + Math.random() * 22);
  bubbles = bubbles.filter(b => { if (foamLevel < .05) b.a -= .03; if (b.a <= 0) return false; b.y += b.vy; b.x += Math.sin(b.y / 40 + b.ph) * .5; drawBubble(b); return b.y > -40; });
  pops = pops.filter(p => { p.l -= .06; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, rr = p.r * (1.4 - p.l * .6); cx2.beginPath(); cx2.arc(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr, 1.6, 0, Math.PI * 2); cx2.fillStyle = `rgba(1,157,164,${p.l})`; cx2.fill(); } return p.l > 0; });
}
// estela de burbujas con el puntero y explotar burbujas con clic
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && Math.random() < .18) spawn(e.clientX + (Math.random() - .5) * 20, e.clientY + 10, 3 + Math.random() * 7); }, { passive: true });
addEventListener('pointerdown', e => {
  const hit = bubbles.findIndex(b => (b.x - e.clientX) ** 2 + (b.y - e.clientY) ** 2 < (b.r + 6) ** 2);
  if (hit > -1) { const b = bubbles.splice(hit, 1)[0]; pops.push({ x: b.x, y: b.y, r: b.r, l: 1 }); }
});

/* ---------- HUD: capítulos, fase del ciclo, reloj ---------- */
const hud = $('.hud'), ring = $('#ring'), phaseEl = $('#phase'), clock = $('#clock');
const sections = $$('main section');
const links = $$('.chapters a');
const tick = () => { try { clock.textContent = 'Chapinero · ' + new Intl.DateTimeFormat('es-CO', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Bogota' }).format(new Date()); } catch { clock.textContent = 'Chapinero'; } };
tick(); setInterval(tick, 20000);
function updateHud() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? clamp(scrollY / max) : 0;
  ring.style.strokeDashoffset = 94.25 * (1 - p);
  const mid = innerHeight * .4;
  let cur = sections[0];
  for (const s of sections) if (s.getBoundingClientRect().top <= mid) cur = s;
  if (phaseEl.textContent !== cur.dataset.phase) phaseEl.textContent = cur.dataset.phase;
  foamLevel = reduce ? 0 : +cur.dataset.foam;
  links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
  const top = sections.find(s => { const r = s.getBoundingClientRect(); return r.top <= 64 && r.bottom > 64; });
  hud.classList.toggle('on-dark', !!top && top.classList.contains('dark'));
}

/* ---------- Menú móvil ---------- */
const menu = $('#menu'), mbtn = $('#menuBtn');
const setMenu = open => { menu.hidden = !open; mbtn.setAttribute('aria-expanded', open); };
mbtn.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

/* ---------- Interruptor: ¿a qué vienes? ---------- */
const MODES = {
  lavar: 'Lavadoras de 15 kg con jabón y suavizante incluidos. Pagas en el kiosco y te avisamos cuando termina.',
  trabajar: 'Puestos con enchufe y Wi-Fi rápido. Mientras tu ropa gira, tú avanzas.',
  viaje: '¿Llegaste antes del check-in? Deja tu maleta en un locker y recórrete Chapinero.'
};
const sub = $('#heroSub'), tabs = $$('.seg button');
tabs.forEach(b => b.addEventListener('click', () => {
  tabs.forEach(x => x.setAttribute('aria-selected', x === b));
  sub.style.opacity = 0;
  setTimeout(() => { sub.textContent = MODES[b.dataset.mode]; sub.style.opacity = 1; }, 180);
  for (let k = 0; k < 10; k++) { const r = b.getBoundingClientRect(); spawn(r.left + Math.random() * r.width, r.top, 4 + Math.random() * 10); }
}));
$('.seg').addEventListener('keydown', e => {
  const i = tabs.findIndex(x => x.getAttribute('aria-selected') === 'true');
  const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
  if (n !== null) { const b = tabs[(n + tabs.length) % tabs.length]; b.focus(); b.click(); }
});

/* ---------- Lockers (demo) ---------- */
const bank = $('#bank'), ticket = $('#ticket');
const busy = new Set([2, 5, 9, 13]);
let num = 1, html = '';
for (let c = 0; c < 5; c++) {
  if (c === 2) { html += '<div class="col panel"><span class="screen">LUVO</span></div>'; continue; }
  html += '<div class="col">';
  for (let r = 0; r < 4; r++) { const n = num++, b = busy.has(n); html += `<button class="door ${b ? 'busy' : 'free'}" data-n="${n}" aria-label="Locker ${n}${b ? ', ocupado' : ', libre'}" ${b ? 'aria-disabled="true"' : ''}>${String(n).padStart(2, '0')}</button>`; }
  html += '</div>';
}
bank.innerHTML = html;
bank.addEventListener('click', e => {
  const d = e.target.closest('.door'); if (!d || d.classList.contains('busy')) return;
  $$('.door.open', bank).forEach(x => x !== d && x.classList.remove('open'));
  const open = d.classList.toggle('open');
  const big = (+d.dataset.n) % 4 === 0;
  ticket.textContent = open ? `Locker ${d.dataset.n} ${big ? '(maleta)' : '(ropa)'} · código ${1000 + Math.floor(Math.random() * 9000)} · demo` : '';
});

/* ---------- Avisos que se apilan ---------- */
const pile = $('#pile');
new IntersectionObserver(([en], ob) => { if (en.isIntersecting) { pile.classList.add('show'); ob.disconnect(); } }, { threshold: .35 }).observe(pile);

/* ---------- Lista de espera ---------- */
const form = $('#wait'), msg = $('#msg');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const nombre = $('#nombre').value.trim(), correo = $('#correo').value.trim();
  if (!nombre || !/^\S+@\S+\.\S+$/.test(correo)) { msg.textContent = 'Revisa tu nombre y tu correo.'; return; }
  const interes = $$('input[name=interes]:checked').map(i => i.value);
  msg.textContent = 'Enviando…';
  try {
    const r = await fetch('/api/lista-espera', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre, correo, interes }) });
    if (!r.ok) throw new Error(r.status);
    msg.textContent = `¡Listo, ${nombre}! Te avisaremos cuando abramos.`;
    form.reset();
    for (let k = 0; k < 24; k++) spawn(Math.random() * innerWidth, innerHeight * .7 + Math.random() * 100, 5 + Math.random() * 20);
  } catch {
    msg.textContent = 'En esta vista previa el formulario aún no guarda datos.';
  }
});

/* ---------- Bucle de animación ---------- */
const hero = $('#inicio'), steps = $('#como'), rail = $('#rail'), sbar = $('#stepsBar');
const espuma = $('#espuma'), quince = $('#quince'), kin = $('#kin'), rpm = $('#rpm'), img = $('#renderImg');
let lastY = scrollY, vel = 0, t = 0, running = true;
document.addEventListener('visibilitychange', () => { running = !document.hidden; running && requestAnimationFrame(loop); });
const visible = s => { const r = s.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
function loop() {
  if (!running) return;
  t += 1 / 60;
  vel = lerp(vel, Math.abs(scrollY - lastY), .1); lastY = scrollY;
  updateHud();
  if (visible(hero)) { const p = narrow() ? .5 : progress(hero); drawDrum(drum1, t, .012 + vel * .002, 0, .25 + p * .45); }
  if (visible(steps) && !narrow()) { const p = progress(steps); rail.style.transform = `translateX(${-p * Math.max(0, rail.scrollWidth - innerWidth + 40)}px)`; sbar.style.width = p * 100 + '%'; }
  if (visible(espuma)) drawMol(progress(espuma), t);
  if (visible(quince)) {
    const p = progress(quince), s = ease(clamp(p * 1.25));
    drawDrum(drum2, t, .02 + s * .5, s, .45 * (1 - s));
    kin.style.transform = `translateX(${-p * 60}%)`;
    rpm.textContent = Math.round(s * 750);
  }
  if (visible(img)) { const r = img.parentElement.getBoundingClientRect(); img.style.transform = `translateY(${(r.top / innerHeight - .5) * -60}px)`; }
  foam();
  requestAnimationFrame(loop);
}
if (reduce) {
  // versión estática: estados finales visibles, sin bucle
  drawDrum(drum1, 0, 0, 0, .5); drawDrum(drum2, 0, 0, 1, 0); drawMol(.5, 0);
  caps.forEach(li => li.classList.add('on')); rpm.textContent = '750'; pile.classList.add('show');
  addEventListener('scroll', updateHud, { passive: true }); updateHud();
} else requestAnimationFrame(loop);
}
