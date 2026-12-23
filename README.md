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

- `public/` — la página: `index.html`, `styles.css`, `app.js`, `img/`, `media/`
- `server.js` — servidor Express; `POST /api/lista-espera` guarda en `data/lista-espera.json` (no se sube a git)
- `.github/workflows/pages.yml` — cada push a `main` publica `public/` en GitHub Pages

> En GitHub Pages solo corre la parte estática: el formulario de lista de espera muestra un aviso en lugar de guardar.

## Concepto de diseño

El video del local llena la portada y, al bajar, se cierra dentro de la "O" del logo como la puerta de una lavadora. El punto turquesa es el botón de pausa. De ahí sale el resto de la página.

- Colores del logo: turquesa `#05A5AA`, gris oscuro `#383633`, blanco. Verde de hojas `#3F8F5B` como acento natural. El amarillo del render es solo la luz del local, no un color de marca.
- Tipografía: Figtree.
- Video: `media/luvo.mp4` (escritorio) y `media/luvo-movil.mp4` (720p más liviano, hasta 860 px de ancho).
