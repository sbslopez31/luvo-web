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
const pesos = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, lang === 'en' ? ',' : '.');

/* ---------- Ajustes de Luvo ---------- */
const WHATSAPP = ''; // número con indicativo y sin espacios, por ejemplo 573001234567
const HORARIO = [6, 21]; // horario tentativo, en horas

/* ---------- Español / inglés ---------- */
const askedEn = /[?&]lang=en\b/.test(location.search);
let lang = 'es';
try { lang = localStorage.getItem('luvo-idioma') === 'en' ? 'en' : 'es'; } catch {}
if (askedEn) lang = 'en';
const t = s => lang === 'en' ? EN[s] ?? s : s;
const redraw = []; // funciones que vuelven a pintar lo que escribe el script
const texts = [], attrs = [];
{
  const w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT, n => n.parentElement.closest('script,style,[data-dyn],.lang') ? NodeFilter.FILTER_REJECT : /[^\s\d]/.test(n.data) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP);
  while (w.nextNode()) { const n = w.currentNode, es = n.data.trim(); texts.push([n, es, n.data]); }
  $$('[aria-label],[alt]').forEach(e => { if (e.closest('.lang')) return; for (const a of ['aria-label', 'alt']) if (e.getAttribute(a)) attrs.push([e, a, e.getAttribute(a)]); });
}
function setLang(l, save) {
  lang = l; document.documentElement.lang = l;
  texts.forEach(([n, es, raw]) => { n.data = raw.replace(es, () => t(es)); });
  attrs.forEach(([e, a, es]) => e.setAttribute(a, t(es)));
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.lang === l));
  if (save) try { localStorage.setItem('luvo-idioma', l); } catch {}
  redraw.forEach(f => f());
}
$$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.lang, true)));
const paint = f => { redraw.push(f); };
window.Luvo = { t, reduce, paint: f => { paint(f); f(); } };

/* ---------- WhatsApp ---------- */
const ASK = {
  duda: ['Hola Luvo, tengo una pregunta.', 'Hi Luvo, I have a question.'],
  programa: ['Hola Luvo, no sé qué programa usar para mi ropa.', 'Hi Luvo, I am not sure which program to use for my clothes.'],
  maquina: ['Hola Luvo, estoy en el local y necesito ayuda con la máquina.', 'Hi Luvo, I am at the shop and need help with the machine.'],
  precio: ['Hola Luvo, quiero saber de precios y lockers.', 'Hi Luvo, I would like to know about prices and lockers.']
};
const toast = $('#toast'); let toastT;
paint(() => { if (WHATSAPP) $$('[data-wa]').forEach(a => { a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(ASK[a.dataset.wa][lang === 'en' ? 1 : 0])}`; a.target = '_blank'; a.rel = 'noopener'; }); });
if (!WHATSAPP) $$('[data-wa]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); toast.textContent = lang === 'en' ? 'Our WhatsApp is coming soon. You will be able to message us from here.' : 'Muy pronto activamos el WhatsApp de Luvo. Podrás escribirnos desde aquí.';
  toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('on'), 4500);
}));

/* ---------- Portada ---------- */
const hero = $('#inicio'), stage = $('#stage'), vid = $('#vid'), film = $('#film'), ringO = $('#o'), dot = $('#dot');
const front = $('#front'), after = $('#after'), shade = $('#shade'), topBar = $('#top');
let userPaused = reduce;
const play = () => { if (!userPaused) film.play().catch(() => {}); };
const setPaused = p => { userPaused = p; p ? film.pause() : play(); dot.classList.toggle('off', p); dot.setAttribute('aria-label', t(p ? 'Reproducir el video' : 'Pausar el video')); };
if (reduce) film.removeAttribute('autoplay');
setPaused(reduce);
dot.addEventListener('click', () => setPaused(!userPaused));
paint(() => setPaused(userPaused));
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
  lavar: ['Tu semana de ropa en un solo ciclo de 15 kg.', 'Cuatro torres con lavadora abajo y secadora arriba. Pagas en el kiosco, oprimes Start y listo.', '#como', 'Aprender a lavar'],
  trabajar: ['Tu ropa gira y tú avanzas.', 'Puestos con enchufe, Wi-Fi y café a unos pasos de tu torre.', '#espacio', 'Recorrer el espacio'],
  viaje: ['Suelta la maleta y sal a caminar.', '¿Llegaste antes del check-in? Guárdala en un locker y ábrelo con un código.', '#lockers', 'Probar un locker']
};
const tabs = $$('.seg button'), modo = $('#modo');
const showMode = () => { const [a, d, h, l] = MODES[tabs.find(b => b.getAttribute('aria-selected') === 'true').dataset.mode]; $('#modoT').textContent = t(a); $('#modoP').textContent = t(d); const k = $('#modoA'); k.href = h; k.textContent = t(l); };
paint(showMode); paint(() => fitPanel());
const pick = b => {
  tabs.forEach(x => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
  modo.setAttribute('aria-labelledby', b.id); modo.style.opacity = 0;
  setTimeout(() => { showMode(); modo.style.opacity = 1; }, 170);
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
let partI = 3;
const part = i => { partI = i; $$('button', pins).concat($$('button', partsEl)).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i)); };
[pins, partsEl].forEach(c => c.addEventListener('click', e => { const b = e.target.closest('button'); b && part(+b.dataset.i); }));
paint(() => {
  pins.innerHTML = PARTS.map(([n, x, y], i) => `<button class="pin" data-i="${i}" style="left:${x}%;top:${y}%" aria-label="${t(n)}"></button>`).join('');
  partsEl.innerHTML = PARTS.map(([n, , , d], i) => `<button data-i="${i}"><b>${t(n)}</b><span><i>${t(d)}</i></span></button>`).join('');
  part(partI);
});

/* ---------- Panel: qué botón oprimir ---------- */
const PROG = [['P1', 'Hot', 'Agua caliente'], ['P2', 'Warm', 'Agua tibia'], ['P3', 'Cold', 'Agua fría'], ['P4', 'Delicate', 'Suave'], ['P5', 'Heavy', 'Mucha suciedad'], ['P6', 'Quick', 'Rápido, poca suciedad']];
const DRY = [['High', 'Calor alto'], ['Mid', 'Calor medio'], ['Low', 'Calor bajo']];
const ROPA = [
  ['Ropa de diario', 1, 1, 'El agua tibia limpia bien el uso normal y cuida las telas. Seca en medio.', 'M8 4L3 7.500l2 4 2-1V20h10v-9.500l2 1 2-4L16 4c-1.500 2.500-6.500 2.500-8 0z'],
  ['Toallas y blancos', 0, 0, 'El agua caliente ayuda con grasa, sudor y olores en telas resistentes. Seca en alto.', 'M4 5h16M6 5v14h12V5M6 15h12M10 5v0'],
  ['Colores y jeans', 2, 2, 'El agua fría ayuda a que los colores no destiñan. Seca en bajo para que no encojan.', 'M7 3h10l1.500 18h-5L12 10l-1.500 11h-5zM7 6.500h10'],
  ['Ropa delicada', 3, 2, 'Movimiento suave para telas finas. Seca en bajo o cuélgalas en casa.', 'M20 4C10 4 5 9 5 19c10 0 15-5 15-15zM5 19c2-5 5-8 9-10'],
  ['Muy sucia', 4, 0, 'Para barro, ropa de trabajo o deporte. Seca en alto si la etiqueta lo permite.', 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM10 15.500h0M14 13h0M12.500 17.500h0'],
  ['Poca y con afán', 5, 1, 'Para refrescar poca ropa que no está sucia. Seca en medio.', 'M13 2L5 13.500h6L10 22l8-11.500h-6z']
];
let ropa = 0, pw = 1, pd = 1, washing = 0;
const picks = $('#picks'), keysW = $('#keysW'), keysD = $('#keysD'), run = $('#run');
function drawPanel() {
  picks.innerHTML = ROPA.map(([n, , , , d], i) => `<button data-i="${i}" aria-pressed="${i === ropa}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${t(n)}</button>`).join('');
  keysW.innerHTML = PROG.map(([a, b, c], i) => `<button data-i="${i}" aria-pressed="${i === pw}" aria-label="${a} ${b}, ${t(c)}"><b>${a}</b>${b}</button>`).join('');
  keysD.innerHTML = DRY.map(([a, b], i) => `<button data-i="${i}" aria-pressed="${i === pd}" aria-label="${a}, ${t(b)}"><b>${a}</b></button>`).join('');
  $('#lcdW').textContent = washing ? t('Lavando') : PROG[pw][0] + ' ' + PROG[pw][1]; $('#lcdWt').textContent = t(PROG[pw][2]);
  $('#lcdD').textContent = DRY[pd][0]; $('#lcdDt').textContent = t(DRY[pd][1]);
  $('#why').textContent = t(ROPA[ropa >= 0 ? ropa : ROPA.findIndex(r => r[1] === pw)][3]);
  run.classList.toggle('on', !!washing);
}
paint(drawPanel);
const stopWash = () => { clearTimeout(washing); washing = 0; };
// al volver a pintar los botones se conserva el foco del teclado
const press = (box, f) => box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; stopWash(); f(+b.dataset.i); drawPanel(); box.children[b.dataset.i].focus({ preventScroll: true }); });
press(picks, i => { ropa = i; [, pw, pd] = ROPA[i]; });
press(keysW, i => { pw = i; ropa = ROPA.findIndex(r => r[1] === pw && r[2] === pd); });
press(keysD, i => { pd = i; ropa = ROPA.findIndex(r => r[1] === pw && r[2] === pd); });
$('#startW').addEventListener('click', () => { stopWash(); washing = setTimeout(() => { washing = 0; drawPanel(); }, 5000); drawPanel(); });

/* ---------- Calculadora de kilos ---------- */
const ITEMS = [['camisetas', 'Camisetas', .2, 12, 40], ['jeans', 'Jeans', .7, 3, 15], ['toallas', 'Toallas', .6, 3, 15], ['sabanas', 'Juegos de sábanas', 1.3, 1, 6], ['edredon', 'Edredones', 3, 0, 4]];
const sliders = $('#sliders'), kgEl = $('#kg'), res = $('#res'), w1 = $('#w1'), w2 = $('#w2');
sliders.innerHTML = ITEMS.map(([id, n, , v, max]) => `<label for="q-${id}"><span data-n="${n}">${n}</span><output id="v-${id}">${v}</output><input type="range" id="q-${id}" min="0" max="${max}" value="${v}"></label>`).join('');
let kilos = 0, level = 0;
const calc = () => {
  kilos = 0;
  for (const [id, , w, , max] of ITEMS) { const i = $('#q-' + id), n = +i.value; kilos += n * w; $('#v-' + id).textContent = n; i.style.setProperty('--v', n / max * 100 + '%'); }
  kgEl.textContent = kilos.toFixed(1).replace('.0', '').replace('.', lang === 'en' ? '.' : ',');
  const c = Math.ceil(kilos / 15 - 1e-9), chico = Math.ceil(kilos / 8 - 1e-9);
  const en = lang === 'en', plata = pesos(c * 40000);
  const uso = kilos < 4 ? ['Es poca ropa: puedes juntarla con otra carga.', 'That is a small load: you could combine it with another one.']
    : kilos <= 12 ? ['Buena carga: la ropa tiene espacio para moverse.', 'Good load: clothes have room to move.']
    : kilos <= 15 ? ['Va llena, pero cabe. No la aprietes.', 'It is full, but it fits. Do not pack it down.']
    : [`Es mucho para una torre: repártela en ${c}.`, `Too much for one tower: split it into ${c}.`];
  res.textContent = !c ? (en ? 'Add some clothes to start.' : 'Agrega algo de ropa para empezar.')
    : uso[en ? 1 : 0] + (en ? ` ${c} ${c > 1 ? 'loads' : 'load'}, ${plata} with wash and dry.` : ` ${c} ${c > 1 ? 'ciclos' : 'ciclo'}, ${plata} con lavado y secado.`)
      + (chico > c ? (en ? ` In an 8 kg washer it would take ${chico}.` : ` En una lavadora de 8 kg serían ${chico}.`) : '');
};
sliders.addEventListener('input', calc);
paint(() => { $$('span', sliders).forEach(e => { e.textContent = t(e.dataset.n); }); calc(); });
const wave = (y, a, ph) => { let d = `M50 300V${y}`; for (let x = 50; x <= 300; x += 10) d += `L${x} ${(y + Math.sin(x / 34 + ph) * a).toFixed(1)}`; return d + 'V300Z'; };
function drawGauge(t) {
  level = reduce ? clamp(kilos / 15) : lerp(level, clamp(kilos / 15), .07);
  const y = 290 - level * 232;
  w1.setAttribute('d', wave(y, 6, t * 2)); w2.setAttribute('d', wave(y - 7, 8, -t * 1.5 + 2));
}
if (reduce) sliders.addEventListener('input', () => drawGauge(0));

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
let stop = 0;
const go = i => {
  stop = i;
  const [, x, y, z, c] = STOPS[i], q = narrow();
  tour.style.objectPosition = q ? `${x}% 50%` : ''; tour.style.transformOrigin = `${q ? 50 : x}% ${y}%`; tour.style.transform = `scale(${q && z > 1 ? 1.25 : z})`;
  tcap.textContent = t(c); $$('button', stops).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
};
stops.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { go(+b.dataset.i); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } });
paint(() => { stops.innerHTML = STOPS.map(([n], i) => `<button data-i="${i}">${t(n)}</button>`).join(''); go(stop); });

/* ---------- Lockers (demo) ---------- */
const bank = $('#bank'), ticket = $('#ticket'), busy = new Set([2, 5, 9, 13]);
paint(() => {
  let num = 1; const en = lang === 'en';
  bank.innerHTML = [0, 1, 2, 3, 4].map(c => c === 2 ? '<div class="col panel"><span class="screen"><img src="img/logo-palabra.png" alt=""></span></div>'
    : '<div class="col">' + [0, 1, 2, 3].map(() => { const n = num++, b = busy.has(n); return `<button class="door ${b ? 'busy' : ''}" data-n="${n}" aria-label="Locker ${n}, ${b ? (en ? 'taken' : 'ocupado') : (en ? 'free' : 'libre')}" ${b ? 'aria-disabled="true"' : ''}><b>${n}</b></button>`; }).join('') + '</div>').join('');
  ticket.textContent = t('Pruébalo: toca un locker turquesa.');
});
bank.addEventListener('click', e => {
  const d = e.target.closest('.door'), en = lang === 'en'; if (!d) return;
  const n = d.dataset.n, big = n % 4 === 0;
  if (d.classList.contains('busy')) { ticket.textContent = en ? `Locker ${n} is taken. Try a turquoise one.` : `El locker ${n} está ocupado. Prueba uno turquesa.`; return; }
  $$('.open', bank).forEach(x => x !== d && x.classList.remove('open'));
  const code = 1000 + Math.floor(Math.random() * 9000);
  ticket.textContent = !d.classList.toggle('open') ? t('Cerrado. Puedes probar otro.')
    : en ? `Locker ${n}, for ${big ? 'luggage' : 'clothes'}. Sample code: ${code}` : `Locker ${n}, para ${big ? 'maleta' : 'ropa'}. Código de prueba: ${code}`;
});

/* ---------- Horario ---------- */
const openNow = $('#openNow'), nowDot = $('#nowDot');
$('.day').style.setProperty('--a', HORARIO[0] / 24 * 100 + '%'); $('.day').style.setProperty('--b', (HORARIO[1] - HORARIO[0]) / 24 * 100 + '%');
const clock = () => {
  const [h, m] = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Bogota' }).format(new Date()).split(':').map(Number);
  const on = h >= HORARIO[0] && h < HORARIO[1], en = lang === 'en', hora = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${en ? (h < 12 ? 'a.m.' : 'p.m.') : (h < 12 ? 'a. m.' : 'p. m.')}`;
  nowDot.style.left = (h + m / 60) / 24 * 100 + '%';
  openNow.textContent = en ? `It is ${hora} in Bogotá. Once we open, we would be ${on ? 'open' : 'closed'} now.` : `En Bogotá son las ${hora}. Cuando abramos, a esta hora estaría ${on ? 'abierto' : 'cerrado'}.`;
};
paint(clock); setInterval(clock, 30000);

/* ---------- Burbujas: elementos livianos que solo se desplazan ---------- */
const foamBox = $('#foam');
let bubbles = [], foam = 0;
function spawn(x, y, r) {
  if (reduce || bubbles.length >= (narrow() ? 4 : 12)) return;
  const e = document.createElement('i'); e.style.width = e.style.height = r * 2 + 'px'; foamBox.append(e);
  bubbles.push({ e, x, y, r, v: .5 + Math.random() * 1.1, ph: Math.random() * 6, a: 1 });
}
function drawFoam() {
  if (Math.random() < foam) spawn(Math.random() * innerWidth, innerHeight + 30, narrow() ? 4 + Math.random() * 9 : 6 + Math.random() * 20);
  bubbles = bubbles.filter(b => {
    if (!foam) b.a -= .03; b.y -= b.v; b.x += Math.sin(b.y / 40 + b.ph) * .5;
    if (b.a <= 0 || b.y < -40) { b.e.remove(); return false; }
    b.e.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px)`; if (b.a < 1) b.e.style.opacity = b.a;
    return true;
  });
}
addEventListener('pointerdown', e => { const i = bubbles.findIndex(b => Math.hypot(b.x - e.clientX, b.y - e.clientY) < b.r + 6); if (i > -1) { const { e: d } = bubbles.splice(i, 1)[0]; d.classList.add('pop'); setTimeout(() => d.remove(), 400); } });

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
const steps = $('#como'), rail = $('#rail'), sbar = $('#stepsBar'), quince = $('#quince'), kin = $('#kin');
rail.addEventListener('scroll', () => { sbar.style.transform = `scaleX(${clamp((rail.scrollLeft + rail.clientWidth) / rail.scrollWidth)})`; }, { passive: true });
let time = 0, last = 0, heroOn = true;
function loop(now) {
  if (document.hidden) return;
  time += Math.min(.05, (now - last) / 1000 || 0); last = now;
  nav();
  const on = visible(hero);
  if (on) drawHero();
  if (on !== heroOn) { heroOn = on; on ? play() : film.pause(); }
  if (visible(steps)) {
    if (narrow()) { rail.style.transform = ''; if (!rail.scrollLeft) sbar.style.transform = `scaleX(${rail.clientWidth / rail.scrollWidth})`; }
    else { const p = progress(steps); rail.style.transform = `translateX(${-p * Math.max(0, rail.scrollWidth - innerWidth)}px)`; sbar.style.transform = `scaleX(${p})`; }
  }
  if (visible(quince)) { drawGauge(time); kin.style.transform = `translateX(${(quince.getBoundingClientRect().top / innerHeight - 1) * 14}%)`; }
  drawFoam();
  requestAnimationFrame(loop);
}
setLang(lang);
if (reduce) {
  drawHero(); drawGauge(0); nav();
  addEventListener('scroll', nav, { passive: true });
  addEventListener('resize', drawHero);
} else {
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); if (heroOn) play(); requestAnimationFrame(loop); } });
  requestAnimationFrame(loop);
}
}
