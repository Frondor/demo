# Frondor / demo

Colección de landings estáticas con Astro. La primera es **ZULY**, conservando el diseño, los materiales, la cámara centrada y el modelo aprobados.

- Índice: https://frondor.github.io/demo/
- ZULY: https://frondor.github.io/demo/zuly/

## Desarrollo

Node 24 LTS (o Node >=22.23.4) y npm. `.nvmrc` fija la rama 24.

```sh
nvm install 24
nvm use 24
npm ci
npm run dev
```

Abrir la URL que muestra Astro, con el prefijo `/demo/`. `npm run build` genera HTML estático en `dist/`; `npm run preview` sirve ese resultado localmente. No hay backend ni secretos de despliegue en el cliente.

## Estructura

- `src/pages/index.astro`: índice de landings.
- `src/pages/zuly.astro`: página ZULY.
- `src/layouts/BaseLayout.astro`: documento HTML compartido.
- `src/styles/zuly.css`: diseño aprobado, h1 estático Unbounded.
- `src/scripts/zuly/`: controles y configuración de cámara.
- `public/zuly/`: únicamente recursos publicados del visor, fuentes y licencias.
- `.github/workflows/deploy.yml`: build y despliegue en GitHub Pages.

Para agregar otra landing, crear `src/pages/<nombre>.astro` y ubicar sus recursos en `public/<nombre>/`. Usar `import.meta.env.BASE_URL` para enlaces y recursos de la página; el prefijo `/demo` se configura una sola vez en `astro.config.mjs`.

## GitHub Pages

El workflow publica cada push a **master** y también permite ejecución manual. Build con Node 24 y lockfile npm; deploy mediante el entorno `github-pages`. En Settings → Pages debe estar seleccionada la fuente **GitHub Actions**. Los cambios en otras ramas no se publican. El repositorio es público y GitHub Pages está configurado con fuente GitHub Actions y HTTPS.

## Modelo y licencias

`public/zuly/assets/model/swift.glb` y el HDR son copias exactas de la versión aprobada. Los originales, fotos de referencia, herramientas de modelado y versiones anteriores permanecen en el proyecto local de modelado; no forman parte de la publicación. Editar el GLB publicado o reemplazarlo por una nueva exportación aprobada.

El modelo de Ddiaz Design es una adaptación bajo **CC BY-NC-SA 4.0**. La procedencia y los cambios están documentados en `public/zuly/ATTRIBUTION.md`, servido junto a la landing sin agregar créditos visibles al diseño. Model-viewer conserva Apache-2.0; las fuentes conservan OFL. La geometría fuente es del GLX 2022; 2024 es el año de presentación solicitado.

## Auxiliares locales

`DEMO_BUILD_DIR`, `DEMO_CACHE_DIR` y `DEMO_VITE_CACHE_DIR` permiten enviar builds de verificación y cachés a una tarea administrada de AgentWork. En GitHub Actions no se necesitan: se usa `dist/` en el runner efímero.

Para QA local en otra unidad, copiar el código y los recursos a una tarea administrada, instalar sus dependencias desde el lockfile y compilar allí. Astro genera `.astro/` respecto de su raíz de proyecto; redirigir solamente `cacheDir` no cubre todos los intermedios. No trasladar dependencias existentes.
