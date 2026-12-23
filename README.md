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

- `public/`: la página. `index.html`, `styles.css`, `img/` y `media/`
- `public/app.js`: interacción general (portada, panel de la máquina, calculadora, recorrido, lockers, horario, idioma)
- `public/soap.js`: animación de la mancha, el jabón y el agua
- `public/en.js`: textos en inglés. La clave es el texto exacto en español
- `server.js`: servidor Express para trabajar en local
- `.github/workflows/pages.yml`: cada push a `main` actualiza GitHub Pages con `public/`

## Cambios frecuentes

- **WhatsApp:** en `public/app.js`, escribe el número en `WHATSAPP` con indicativo y sin espacios, por ejemplo `573001234567`. Mientras esté vacío, los botones muestran un aviso.
- **Horario:** cambia `HORARIO` en `public/app.js` y los textos de la hora en `public/index.html` y `public/en.js`.
- **Textos:** si cambias una frase en español, cambia también su clave en `public/en.js`. Para abrir directo en inglés, agrega `?lang=en` a la dirección.

## Concepto de diseño

El video del local llena la portada y, al bajar, se cierra dentro de la "O" del logo como la puerta de una lavadora. El punto turquesa es el botón de pausa. De ahí sale el resto de la página.

- Colores del logo: turquesa `#05A5AA`, gris oscuro `#383633`, blanco. Verde de hojas `#3F8F5B` como acento natural. El amarillo del render es solo la luz del local, no un color de marca.
- Tipografía: Figtree.
- Video: `media/luvo.mp4` (escritorio) y `media/luvo-movil.mp4` (720p más liviano, hasta 860 px de ancho).

La página enseña a lavar y secar sin ayuda. No tiene reservas ni pagos: todo pasa en el local.
