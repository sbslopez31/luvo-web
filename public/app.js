// Luvo: el video de portada se cierra dentro de la O del logo y de ahí sale el resto de la página
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const step = (a, b, v) => clamp((v - a) / (b - a));
const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = () => innerWidth <= 860;
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; };
const progress = s => { const r = s.getBoundingClientRect(), run = r.height - innerHeight; return run > 0 ? clamp(-r.top / run) : 0; };
const visible = s => { const r = s.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const pesos = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');

/* ---------- Portada ---------- */
const hero = $('#inicio'), stage = $('#stage'), vid = $('#vid'), film = $('#film'), ringO = $('#o'), dot = $('#dot');
const front = $('#front'), after = $('#after'), shade = $('#shade'), topBar = $('#top');
let userPaused = reduce;
const play = () => { if (!userPaused) film.play().catch(() => {}); };
const setPaused = p => { userPaused = p; p ? film.pause() : play(); dot.classList.toggle('off', p); dot.setAttribute('aria-label', p ? 'Reproducir el video' : 'Pausar el video'); };
if (reduce) film.removeAttribute('autoplay');
setPaused(reduce);
dot.addEventListener('click', () => setPaused(!userPaused));
addEventListener('pointerdown', () => film.paused && play(), { once: true });

let panelH = 0;
const fitPanel = () => { panelH = after.offsetHeight; };
fitPanel(); addEventListener('resize', fitPanel); document.fonts?.ready.then(fitPanel);
const INNER = 107 / 173; // proporción del símbolo: radio interior / exterior
function drawHero() {
  const W = stage.clientWidth, H = reduce ? innerHeight : stage.clientHeight, m = narrow();
  const p = reduce ? 0 : progress(hero), e = ease(step(.06, .7, p));
  // dónde queda la O al final
  const out = m ? clamp((H - 176 - panelH) / 2, 70, W * .4) : Math.min(W * .215, H * .39);
  const fx = m ? W / 2 : W * .05 + out + W * .02, fy = m ? 72 + out : H * .5 + 20;
  const Ri = out * INNER;
  const sEnd = Math.max(Ri / (H * .31), 2.06 * Ri / W);
  // de la pantalla completa al ojo de buey
  const s = lerp(1, sEnd, e), cx = lerp(W / 2, fx, e), cy = lerp(H / 2, fy, e), fc = lerp(.5, .6, e);
  const R0 = Math.hypot(W, H) / 2 + 4, R = R0 * (Ri / R0) ** e;
  if (e > 0) {
    vid.style.transform = `translate(${cx - s * W / 2}px,${cy - s * fc * H}px) scale(${s})`;
    vid.style.clipPath = `circle(${R / s}px at 50% ${fc * 100}%)`;
    const k = R / INNER / 173;
    ringO.style.visibility = 'visible';
    ringO.style.width = ringO.style.height = '346px';
    ringO.style.transform = `translate(${cx - 173 * k}px,${cy - 173 * k}px) scale(${k})`;
  } else { vid.style.transform = vid.style.clipPath = ''; ringO.style.visibility = 'hidden'; }
  // el punto turquesa del logo es el botón de pausa
  const b = step(.35, .7, p), px = W - (m ? 48 : Math.max(W * .05, 48) + 12), py = m ? 104 : H - 90;
  const dk = lerp(m ? .8 : 1, clamp(out * .43 / 60, .7, 1.3), b);
  dot.style.transform = `translate(${lerp(px, cx, ease(b)) - 30}px,${lerp(py, cy, ease(b)) - 30}px) scale(${dk})`;
  if (!reduce) {
    const f = 1 - step(.04, .24, p), a = step(.62, .8, p);
    front.style.opacity = f; front.style.visibility = f ? 'visible' : 'hidden'; front.style.transform = `translateY(${(1 - f) * -40}px)`;
    shade.style.opacity = 1 - step(.1, .45, p);
    after.style.opacity = a; after.style.visibility = a ? 'visible' : 'hidden';
    after.style.transform = m ? `translateY(${(1 - a) * 30}px)` : `translate(${(1 - a) * 50}px,-50%)`;
  }
  // dentro de la O solo se ve la ropa girando
  if (p > .4 && film.readyState > 1 && !film.seeking && (film.currentTime < 8.9 || film.currentTime > 13.4)) film.currentTime = 9;
}

/* ---------- ¿A qué vienes hoy? ---------- */
const MODES = {
  lavar: ['Tu semana de ropa en un solo ciclo de 15 kg.', 'Cuatro torres con lavadora abajo y secadora arriba. Pagas en el kiosco y te avisamos cuando termina.', '#maquinas', 'Conocer las máquinas'],
  trabajar: ['Tu ropa gira y tú avanzas.', 'Puestos con enchufe, Wi-Fi y café a unos pasos de tu torre.', '#espacio', 'Recorrer el espacio'],
  viaje: ['Suelta la maleta y sal a caminar.', '¿Llegaste antes del check-in? Guárdala en un locker y ábrelo con un código.', '#lockers', 'Probar un locker']
};
const tabs = $$('.seg button'), modo = $('#modo');
const pick = b => {
  tabs.forEach(x => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
  modo.setAttribute('aria-labelledby', b.id); modo.style.opacity = 0;
  setTimeout(() => { const [t, d, h, l] = MODES[b.dataset.mode]; $('#modoT').textContent = t; $('#modoP').textContent = d; const a = $('#modoA'); a.href = h; a.textContent = l; modo.style.opacity = 1; }, 170);
  const r = b.getBoundingClientRect(); for (let k = 0; k < 8; k++) spawn(r.left + Math.random() * r.width, r.top, 4 + Math.random() * 10);
};
tabs.forEach(b => b.addEventListener('click', () => pick(b)));
$('.seg').addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
  const b = tabs[(tabs.indexOf(document.activeElement) + d + tabs.length) % tabs.length]; b.focus(); pick(b);
});

/* ---------- Máquina: puntos interactivos ---------- */
const PARTS = [
  ['Secadora', 69, 22, 'Va arriba y funciona a gas. Tambor de 70 cm de diámetro para que la ropa caiga suelta.'],
  ['Panel de control', 68, 43, 'Seis programas de lavado, del caliente al delicado, y tres temperaturas de secado.'],
  ['Jabón y suavizante', 59.5, 50, 'Dos dosificadores por torre. No tienes que cargar botellas.'],
  ['Lavadora', 69, 69, 'Hasta 15 kg por ciclo. Centrifuga a 750 rpm para que la ropa pase más seca a la secadora.']
];
const pins = $('#pins'), partsEl = $('#parts');
pins.innerHTML = PARTS.map(([n, x, y], i) => `<button class="pin" data-i="${i}" style="left:${x}%;top:${y}%" aria-label="${n}"></button>`).join('');
partsEl.innerHTML = PARTS.map(([n, , , d], i) => `<button data-i="${i}"><b>${n}</b><span><i>${d}</i></span></button>`).join('');
const part = i => $$('button', pins).concat($$('button', partsEl)).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
[pins, partsEl].forEach(c => c.addEventListener('click', e => { const b = e.target.closest('button'); b && part(+b.dataset.i); }));
part(3);

/* ---------- Calculadora de kilos ---------- */
const ITEMS = [['camisetas', 'Camisetas', .2, 12, 40], ['jeans', 'Jeans', .7, 3, 15], ['toallas', 'Toallas', .6, 3, 15], ['sabanas', 'Juegos de sábanas', 1.3, 1, 6], ['edredon', 'Edredones', 3, 0, 4]];
const sliders = $('#sliders'), kgEl = $('#kg'), res = $('#res'), w1 = $('#w1'), w2 = $('#w2');
sliders.innerHTML = ITEMS.map(([id, n, , v, max]) => `<label for="q-${id}">${n}<output id="v-${id}">${v}</output><input type="range" id="q-${id}" min="0" max="${max}" value="${v}"></label>`).join('');
let kilos = 0, level = 0;
const calc = () => {
  kilos = 0;
  for (const [id, , w, , max] of ITEMS) { const i = $('#q-' + id), n = +i.value; kilos += n * w; $('#v-' + id).textContent = n; i.style.setProperty('--v', n / max * 100 + '%'); }
  kgEl.textContent = kilos.toFixed(1).replace('.', ',').replace(',0', '');
  const c = Math.ceil(kilos / 15 - 1e-9), chico = Math.ceil(kilos / 8 - 1e-9);
  res.textContent = !c ? 'Agrega algo de ropa para empezar.'
    : `Te alcanza con ${c} ${c > 1 ? 'ciclos' : 'ciclo'}: ${pesos(c * 40000)} con lavado y secado.` + (chico > c ? ` En una lavadora de 8 kg serían ${chico}.` : '');
};
sliders.addEventListener('input', calc); calc();
const wave = (y, a, ph) => { let d = `M50 300V${y}`; for (let x = 50; x <= 300; x += 10) d += `L${x} ${(y + Math.sin(x / 34 + ph) * a).toFixed(1)}`; return d + 'V300Z'; };
function drawGauge(t) {
  level = reduce ? clamp(kilos / 15) : lerp(level, clamp(kilos / 15), .07);
  const y = 290 - level * 232;
  w1.setAttribute('d', wave(y, 6, t * 2)); w2.setAttribute('d', wave(y - 7, 8, -t * 1.5 + 2));
}
if (reduce) sliders.addEventListener('input', () => drawGauge(0));

/* ---------- Moléculas de jabón ---------- */
const mol = $('#mol'), fabric = el('g', {}, mol);
for (let k = 0; k < 4; k++) { let p = `M-10 ${410 + k * 17}`; for (let x = -10; x <= 810; x += 40) p += ` Q${x + 20} ${410 + k * 17 + (k % 2 ? 8 : -8)} ${x + 40} ${410 + k * 17}`; el('path', { class: 'fiber' + (k % 2 ? ' b' : ''), d: p }, fabric); }
const wline = el('path', { class: 'waterline' }, mol), stain = el('path', { class: 'stain', d: 'M-44 0c0-24 18-40 42-40s46 14 46 38-20 40-46 40-42-14-42-38z' }, mol);
const mols = [...Array(16)].map((_, i) => {
  const g = el('g', {}, mol); el('path', { class: 'tail', d: 'M0 0q6-5 12 0t12 0 12 0' }, g); el('circle', { class: 'head', r: 10 }, g);
  return { g, th: i / 16 * Math.PI * 2, x: 40 + Math.random() * 720, y: 60 + Math.random() * 220, r: Math.random() * 360, w: Math.random() * 6 };
});
const caps = $$('#caps li');
const fitMol = () => mol.setAttribute('viewBox', narrow() ? '150 20 500 460' : '0 0 800 520');
fitMol(); addEventListener('resize', fitMol);
function drawMol(p, t) {
  const a = ease(step(0, .35, p)), b = ease(step(.35, .6, p)), c = ease(step(.62, 1, p));
  const cx = 400 + Math.sin(c * 3) * 40, cy = lerp(lerp(372, 300, b), 150, c), sc = lerp(1, .82, b), d = 44 * sc + 28 - b * 6;
  stain.setAttribute('transform', `translate(${cx} ${cy}) scale(${sc})`);
  for (const m of mols) {
    const x = lerp(m.x + Math.sin(t + m.w) * 10, cx + Math.cos(m.th) * d, a), y = lerp(m.y + Math.cos(t * .8 + m.w) * 8, cy + Math.sin(m.th) * d, a);
    m.g.setAttribute('transform', `translate(${x} ${y}) rotate(${lerp(m.r + t * 12 * (1 - a), m.th * 57.3 + 180, a)})`);
  }
  wline.setAttribute('d', `M0 40Q200 ${20 + Math.sin(t) * 10} 400 40T800 40`);
  const i = p < .25 ? 0 : p < .5 ? 1 : p < .72 ? 2 : 3;
  caps.forEach((li, k) => li.classList.toggle('on', reduce || k === i));
}

/* ---------- Hojas ---------- */
const GREEN = ['#3f8f5b', '#5bab72', '#2e6f49', '#7fc08f'];
$$('.plant').forEach(svg => {
  svg.setAttribute('viewBox', '0 0 260 260');
  const n = +svg.dataset.plant;
  [[250, 60, 1], [165, 165, 1.050], [50, 240, .95]].forEach(([ex, ey, k], v) => {
    const g = el('g', {}, svg), qx = v === 1 ? 110 : ex * .55, qy = v === 1 ? 60 : ey * .5 + (v ? 10 : -20);
    el('path', { d: `M0 0Q${qx} ${qy} ${ex} ${ey}`, fill: 'none', stroke: '#2e6f49', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t, x = 2 * u * t * qx + t * t * ex, y = 2 * u * t * qy + t * t * ey;
      const a = Math.atan2(2 * u * qy + 2 * t * (ey - qy), 2 * u * qx + 2 * t * (ex - qx)) * 57.3 + (i === n ? 0 : i % 2 ? 48 : -48), z = k * (1.250 - t * .55);
      const l = el('g', { transform: `translate(${x} ${y}) rotate(${a}) scale(${z})` }, g);
      el('path', { d: 'M0 0C8-20 34-24 58 0C34 20 10 18 0 0Z', fill: GREEN[(i + v) % 4] }, l);
      el('path', { d: 'M2 0H48', stroke: '#ffffff66', 'stroke-width': 1.500 }, l);
    }
  });
});

/* ---------- Recorrido por el local ---------- */
const STOPS = [
  ['Todo el local', 50, 50, 1, 'Un solo espacio, abierto y a la vista: lavas, pagas, guardas y trabajas sin cambiar de piso.'],
  ['La sala', 8, 72, 1.9, 'Un sofá, plantas y luz natural para sentarte con el computador o sin hacer nada.'],
  ['Las torres', 46, 52, 1.9, 'Cuatro torres de 15 kg, cada una con lavadora y secadora.'],
  ['El kiosco', 82, 50, 2.3, 'Pagas aquí con tarjeta, QR o efectivo, y eliges tu torre.'],
  ['Los lockers', 100, 58, 2.1, 'Para la ropa lista o la maleta. Se abren con un código.']
];
const stops = $('#stops'), tour = $('#tourImg'), tcap = $('#tourCap');
stops.innerHTML = STOPS.map(([n], i) => `<button data-i="${i}">${n}</button>`).join('');
const go = i => {
  const [, x, y, z, c] = STOPS[i], q = narrow();
  tour.style.objectPosition = q ? `${x}% 50%` : ''; tour.style.transformOrigin = `${q ? 50 : x}% ${y}%`; tour.style.transform = `scale(${q && z > 1 ? 1.25 : z})`;
  tcap.textContent = c; $$('button', stops).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
};
stops.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { go(+b.dataset.i); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } });
go(0);

/* ---------- Lockers (demo) ---------- */
const bank = $('#bank'), ticket = $('#ticket'), busy = new Set([2, 5, 9, 13]);
let num = 1;
bank.innerHTML = [0, 1, 2, 3, 4].map(c => c === 2 ? '<div class="col panel"><span class="screen"><img src="img/logo-palabra.png" alt=""></span></div>'
  : '<div class="col">' + [0, 1, 2, 3].map(() => { const n = num++, b = busy.has(n); return `<button class="door ${b ? 'busy' : ''}" data-n="${n}" aria-label="Locker ${n}, ${b ? 'ocupado' : 'libre'}" ${b ? 'aria-disabled="true"' : ''}><b>${n}</b></button>`; }).join('') + '</div>').join('');
bank.addEventListener('click', e => {
  const d = e.target.closest('.door'); if (!d) return;
  if (d.classList.contains('busy')) { ticket.textContent = `El locker ${d.dataset.n} está ocupado. Prueba uno turquesa.`; return; }
  $$('.open', bank).forEach(x => x !== d && x.classList.remove('open'));
  ticket.textContent = d.classList.toggle('open') ? `Locker ${d.dataset.n}, ${d.dataset.n % 4 ? 'para ropa' : 'para maleta'}. Código de prueba: ${1000 + Math.floor(Math.random() * 9000)}` : 'Cerrado. Puedes probar otro.';
});

/* ---------- Avisos y lista de espera ---------- */
const pile = $('#pile');
const pileIO = new IntersectionObserver(([en]) => { if (en.isIntersecting) { pile.classList.add('show'); pileIO.disconnect(); } }, { threshold: .3 });
pileIO.observe(pile);
const form = $('#wait'), msg = $('#msg');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const nombre = $('#nombre').value.trim(), correo = $('#correo').value.trim();
  if (!nombre) { msg.textContent = 'Escribe tu nombre para saludarte.'; $('#nombre').focus(); return; }
  if (!/^\S+@\S+\.\S+$/.test(correo)) { msg.textContent = 'Revisa el correo: debe verse como nombre@correo.com.'; $('#correo').focus(); return; }
  msg.textContent = 'Enviando…';
  try {
    const r = await fetch('/api/lista-espera', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nombre, correo, interes: $$('input[name=interes]:checked').map(i => i.value) }) });
    if (!r.ok) throw new Error(r.status);
    form.reset(); msg.textContent = `Listo, ${nombre}. Te avisaremos cuando abramos.`;
    for (let k = 0; k < 24; k++) spawn(Math.random() * innerWidth, innerHeight * .7 + Math.random() * 100, 5 + Math.random() * 20);
  } catch { msg.textContent = 'En esta vista previa el formulario aún no guarda datos.'; }
});

/* ---------- Burbujas ---------- */
const cv = $('#foam'), c2 = cv.getContext('2d');
let W = 0, H = 0, bubbles = [], pops = [], foam = 0;
const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; c2.setTransform(d, 0, 0, d, 0, 0); };
size(); addEventListener('resize', size);
function spawn(x, y, r) { if (!reduce && bubbles.length < (narrow() ? 4 : 14)) bubbles.push({ x, y, r, v: .5 + Math.random() * 1.1, ph: Math.random() * 6, a: 1 }); }
function drawFoam() {
  c2.clearRect(0, 0, W, H);
  if (Math.random() < foam) spawn(Math.random() * W, H + 30, narrow() ? 4 + Math.random() * 9 : 6 + Math.random() * 20);
  bubbles = bubbles.filter(b => {
    if (!foam) b.a -= .03; b.y -= b.v; b.x += Math.sin(b.y / 40 + b.ph) * .5;
    if (b.a <= 0 || b.y < -40) return false;
    c2.globalAlpha = b.a;
    c2.beginPath(); c2.arc(b.x, b.y, b.r, 0, 7); c2.fillStyle = 'rgba(255,255,255,.18)'; c2.fill();
    c2.lineWidth = Math.max(1.2, b.r * .08); c2.strokeStyle = 'rgba(5,165,170,.55)'; c2.stroke();
    c2.beginPath(); c2.arc(b.x, b.y, b.r * .72, 3.5, 4.5); c2.strokeStyle = 'rgba(255,255,255,.95)'; c2.stroke();
    c2.globalAlpha = 1; return true;
  });
  pops = pops.filter(p => { p.l -= .06; c2.fillStyle = `rgba(5,165,170,${Math.max(0, p.l)})`; for (let k = 0; k < 8; k++) { const a = k * .785, q = p.r * (1.4 - p.l * .6); c2.beginPath(); c2.arc(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q, 1.8, 0, 7); c2.fill(); } return p.l > 0; });
}
addEventListener('pointerdown', e => { const i = bubbles.findIndex(b => Math.hypot(b.x - e.clientX, b.y - e.clientY) < b.r + 6); if (i > -1) pops.push({ ...bubbles.splice(i, 1)[0], l: 1 }); });

/* ---------- Navegación y bucle ---------- */
const sections = $$('main section'), links = $$('.top nav a, .tabs a'), prog = $('#prog');
let current = null;
function nav() {
  const max = document.documentElement.scrollHeight - innerHeight;
  prog.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;
  topBar.classList.toggle('over', scrollY < (reduce ? innerHeight - 120 : (hero.offsetHeight - innerHeight) * .3));
  let cur = sections[0];
  for (const s of sections) if (s.getBoundingClientRect().top <= innerHeight * .4) cur = s;
  if (cur === current) return;
  current = cur; foam = +cur.dataset.foam;
  // en celular solo hay cinco pestañas: se marca la última que ya pasaste
  for (const box of ['.top nav', '.tabs']) {
    const ls = $$(box + ' a'), seen = ls.filter(a => sections.indexOf($(a.getAttribute('href'))) <= sections.indexOf(cur)).pop();
    ls.forEach(a => { a.classList.toggle('on', a === seen); a === seen ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  }
}
const steps = $('#como'), rail = $('#rail'), sbar = $('#stepsBar'), quince = $('#quince'), kin = $('#kin'), espuma = $('#espuma');
rail.addEventListener('scroll', () => { sbar.style.transform = `scaleX(${clamp((rail.scrollLeft + rail.clientWidth) / rail.scrollWidth)})`; }, { passive: true });
let t = 0, last = 0, heroOn = true;
function loop(now) {
  if (document.hidden) return;
  t += Math.min(.05, (now - last) / 1000 || 0); last = now;
  nav();
  const on = visible(hero);
  if (on) drawHero();
  if (on !== heroOn) { heroOn = on; on ? play() : film.pause(); }
  if (visible(steps)) {
    if (narrow()) { rail.style.transform = ''; if (!rail.scrollLeft) sbar.style.transform = `scaleX(${rail.clientWidth / rail.scrollWidth})`; }
    else { const p = progress(steps); rail.style.transform = `translateX(${-p * Math.max(0, rail.scrollWidth - innerWidth)}px)`; sbar.style.transform = `scaleX(${p})`; }
  }
  if (visible(quince)) { drawGauge(t); kin.style.transform = `translateX(${(quince.getBoundingClientRect().top / innerHeight - 1) * 14}%)`; }
  if (visible(espuma)) drawMol(progress(espuma), t);
  drawFoam();
  requestAnimationFrame(loop);
}
if (reduce) {
  drawHero(); drawGauge(0); drawMol(.5, 0); pile.classList.add('show'); nav();
  addEventListener('scroll', nav, { passive: true });
  addEventListener('resize', drawHero);
} else {
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); if (heroOn) play(); requestAnimationFrame(loop); } });
  requestAnimationFrame(loop);
}
}
