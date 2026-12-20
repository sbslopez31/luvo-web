import express from 'express';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const app = express();
const PORT = process.env.PORT || 3000;
const DATA = new URL('./data/lista-espera.json', import.meta.url);

app.use(express.json({ limit: '10kb' }));
app.use(express.static('public'));

// Lista de espera: guarda en web/data/lista-espera.json (no se sube a git)
app.post('/api/lista-espera', async (req, res) => {
  const { nombre, correo, interes } = req.body ?? {};
  if (typeof nombre !== 'string' || !nombre.trim() || typeof correo !== 'string' || !/^\S+@\S+\.\S+$/.test(correo)) {
    return res.status(400).json({ error: 'Nombre y correo válidos son obligatorios' });
  }
  const permitidos = ['lavar', 'trabajar', 'lockers'];
  const registro = {
    nombre: nombre.trim().slice(0, 80),
    correo: correo.trim().toLowerCase().slice(0, 120),
    interes: Array.isArray(interes) ? interes.filter(i => permitidos.includes(i)) : [],
    fecha: new Date().toISOString()
  };
  await mkdir(new URL('./data/', import.meta.url), { recursive: true });
  let lista = [];
  try { lista = JSON.parse(await readFile(DATA, 'utf8')); } catch {}
  if (!lista.some(r => r.correo === registro.correo)) lista.push(registro);
  await writeFile(DATA, JSON.stringify(lista, null, 2));
  res.status(201).json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Luvo listo en http://localhost:${PORT}`);
});
