# Luvo — sitio web

Lavandería autónoma, coworking y lockers en Chapinero, Bogotá.
Node.js + Express + JavaScript vanilla (sin frameworks ni build).

## Trabajar en local

```bash
npm install
npm run dev
```

Abre http://localhost:3000. Con `npm run dev` el servidor se reinicia al guardar `server.js`; los cambios en `public/` se ven al recargar.

## Estructura

- `public/` — la página: `index.html`, `styles.css`, `app.js`, `img/`
- `server.js` — servidor Express; `POST /api/lista-espera` guarda en `data/lista-espera.json` (no se sube a git)
- `.github/workflows/pages.yml` — cada push a `main` publica `public/` en GitHub Pages

> En GitHub Pages solo corre la parte estática: el formulario de lista de espera muestra un aviso en lugar de guardar.

## Concepto de diseño

La página es un ciclo de lavado: Remojo → Lavado → Enjuague → Centrifugado → Secado → Listo.
Paleta: turquesa `#019DA4`, carbón `#4D4B4C`, crema `#F7F1EA`, luz cálida `#F3C98C`. Tipografía: Nunito + Nunito Sans.
