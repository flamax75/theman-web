# THEMAN — Centro de Terapias

Versión 2 de una web estática de presentación, orientada a móvil. No usa
backend, compilación, librerías externas, cookies de análisis ni formularios.

## Abrir en tu ordenador (Linux)

1. Descomprime el ZIP en el Escritorio. Obtendrás la carpeta `theman-web`.
2. Abre esa carpeta en Visual Studio Code:

   ```bash
   cd ~/Escritorio/theman-web
   code .
   ```

3. Prueba la web con un servidor local:

   ```bash
   python3 -m http.server 8000
   ```

   Abre http://localhost:8000. Pulsa Ctrl+C en la terminal para pararlo.

## Archivos

- `index.html`: todo el contenido y secciones.
- `styles.css`: diseño, colores y tamaños de pantalla.
- `script.js`: menú móvil, animaciones, vídeo inicial, aviso de instalación y registro PWA.
- `assets/logo.png`: logotipo completo proporcionado.
- `assets/emblema.png`: símbolo extraído del logotipo.
- `manifest.webmanifest`, `service-worker.js`: instalación PWA y caché versionada sin vídeos MP4.
- `assets/icon-192.png`, `assets/icon-512.png`, `assets/icon-maskable-512.png`: iconos PWA derivados del emblema oficial.
- `assets/apple-touch-icon.png`, `assets/favicon-32.png`: iconos para Apple y navegador.
- `assets/intro-mobile.mp4`: introducción vertical 9:16, adaptada del vídeo entregado.
- `assets/intro-desktop.mp4`: introducción horizontal 16:9, adaptada del vídeo entregado.
- `assets/intro-poster-mobile.jpg`, `assets/intro-poster-desktop.jpg`: fotogramas de espera.
- `robots.txt`, `.nojekyll`: preparación para GitHub Pages.

## Cambiar el vídeo

Sustituye los MP4 por los vídeos definitivos, conservando los mismos nombres.
Recomendación: H.264, sin audio, MP4 con faststart; vertical 9:16 para móvil y
horizontal 16:9 para ordenador. Los vídeos de esta versión duran 3 segundos;
conservan la animación original con márgenes negros y sin audio. JavaScript
reduce ligeramente su velocidad, mantiene brevemente el último fotograma y
funde la introducción hacia la web para completar una secuencia de unos 5
segundos. Si se sustituyen por otros vídeos, revisa `INTRO_VIDEO_MS` y el timeout
de reproducción en `script.js`. También actualiza los pósteres.
El vídeo aparece en cada carga completa de la página, incluso si la URL incluye
una sección, pero no vuelve a ejecutarse al navegar entre secciones sin recargar.
Se puede saltar o volver a reproducir desde el pie. Se omite cuando el usuario
prefiere reducir el movimiento. La reproducción espera a que el archivo esté
preparado y, si la carga o el inicio fallan, se cierra automáticamente para no
bloquear el acceso a la página.

El aviso de instalación aparece después de la introducción en dispositivos compatibles, se adapta a Android e iOS, recuerda si se ha cerrado y no se muestra en modo `standalone`.

## Publicación de prueba en GitHub Pages

Crea en GitHub un repositorio nuevo y vacío, llamado `theman-web`, sin README ni
licencia generados automáticamente. Si la cuenta es flamax75:

```bash
git init -b main
git add .
git commit -m "Primera versión de THEMAN"
git remote add origin https://github.com/flamax75/theman-web.git
git push -u origin main
```

En GitHub: Settings → Pages → Build and deployment → Deploy from a branch →
main → / (root) → Save. La URL prevista será
https://flamax75.github.io/theman-web/ (no existe hasta que el repositorio y Pages
se configuren). También puedes usar el panel de control de código fuente de VS Code.

La página lleva meta robots noindex,nofollow para la fase de revisión; **esto
no es una contraseña ni impide que alguien abra el enlace público**.

## Antes de publicación definitiva

- Revisar con Theo textos, terapias ofrecidas, dirección, teléfonos, correo y
  experiencia. Los datos se han tomado de la web pública vigente; no se han
  añadido promesas de curación ni testimonios.
- El horario no se ha fijado porque los horarios encontrados son discrepantes.
- Añadir fotografías reales autorizadas si se desean; no se han inventado
  retratos ni instalaciones. La introducción procede del vídeo de animación de logotipo proporcionado por el usuario.
- Comprobar qué información legal, privacidad y avisos debe incluir el titular.
- Cambiar `noindex,nofollow` por `index,follow` después de aprobar publicación.
- Mantener la web antigua sin cambios hasta aprobar esta versión.
- Con el dominio definitivo, preparar canonical, sitemap y redirecciones de
  las páginas antiguas, para no perder sus accesos ni posicionamiento.

Fuentes de datos: https://www.centroterapiastheman.com/ y
https://www.centroterapiastheman.com/contacto/.
