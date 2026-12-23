import { SCENE } from './scene-config.js';

const viewer = document.querySelector('#swift-viewer');
// Mantener resolución nativa al mover la cámara: evita el suavizado del escalado dinámico.
viewer.addEventListener('render-scale', ({ detail }) => {
  viewer.dataset.renderedDpr = String(detail.renderedDpr);
  viewer.dataset.reportedDpr = String(detail.reportedDpr);
  viewer.dataset.renderResolution = `${detail.pixelWidth}x${detail.pixelHeight}`;
});
customElements.whenDefined('model-viewer').then(() => {
  customElements.get('model-viewer').minimumRenderScale = 1;
});
const progress = document.querySelector('#load-progress');
const loadPanel = document.querySelector('#load-panel');
const errorPanel = document.querySelector('#viewer-error');
const status = document.querySelector('#view-status');
const rotateButton = document.querySelector('#rotate-button');
const fullButton = document.querySelector('#fullscreen-button');
const scene = document.querySelector('#experience');
const finishesToggle = document.querySelector('#finishes-toggle');
const finishPanel = document.querySelector('#finish-panel');
const viewButtons = [...document.querySelectorAll('button[data-view]')];
const controls = [...viewButtons, rotateButton, fullButton, finishesToggle, document.querySelector('#reset-button')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobileScreen = matchMedia('(max-width: 700px)');
let ready = false;
let selectedView = 'hero';

viewer.exposure = SCENE.exposure;
viewer.fieldOfView = SCENE.fieldOfView;
viewer.src = SCENE.model;

function announce(text) { status.textContent = text; }
function rotation(on) {
  viewer.autoRotate = on;
  rotateButton.setAttribute('aria-pressed', String(on));
  rotateButton.setAttribute('aria-label', on ? 'Detener giro automático' : 'Activar giro automático');
  rotateButton.title = on ? 'Detener giro automático' : 'Activar giro automático';
}
async function chooseView(name, speak = true) {
  const view = SCENE.views[name];
  if (!ready || !view) return;
  rotation(false);
  selectedView = name;
  scene.dataset.view = name;
  viewer.cameraOrbit = mobileScreen.matches ? view.mobileOrbit : view.orbit;
  viewer.fieldOfView = view.fieldOfView || SCENE.fieldOfView;
  // Las vistas generales orbitan el centro de la caja del modelo, calculado por el visor.
  // Solo los acercamientos de acabados definen un punto de detalle específico.
  viewer.cameraTarget = view.target || 'auto auto auto';
  viewer.resetTurntableRotation();
  await viewer.updateComplete;
  // Aplica el encuadre completo, incluido el zoom, sin arrastrar inercia de la vista anterior.
  if (!speak || reducedMotion.matches) viewer.jumpCameraToGoal();
  viewButtons.forEach(button => {
    const active = button.dataset.view === name;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  if (speak) {
    announce(`Vista: ${view.label}. Arrastrá el auto para explorar.`);
  }
}

viewer.addEventListener('progress', ({ detail }) => {
  progress.value = detail.totalProgress;
  document.querySelector('#load-copy').textContent = detail.totalProgress < .95
    ? `Preparando tu Swift… ${Math.round(detail.totalProgress * 100)}%`
    : 'Ajustando los últimos detalles…';
});
viewer.addEventListener('load', () => {
  ready = true;
  loadPanel.hidden = true;
  errorPanel.hidden = true;
  controls.forEach(button => { button.disabled = false; });
  if (!document.fullscreenEnabled) fullButton.hidden = true;
  // API de materiales pública de model-viewer; no altera los archivos originales.
  for (const [name, override] of Object.entries(SCENE.materialOverrides)) {
    const material = viewer.model.materials.find(item => item.name === name);
    if (!material) continue;
    if (override.baseColor) material.pbrMetallicRoughness.setBaseColorFactor(override.baseColor);
    if (override.metalness !== undefined) material.pbrMetallicRoughness.setMetallicFactor(override.metalness);
    if (override.roughness !== undefined) material.pbrMetallicRoughness.setRoughnessFactor(override.roughness);
  }
  chooseView('hero', false);
  announce('Tu Swift está listo. Arrastrá para girarlo o elegí una vista.');
});
viewer.addEventListener('error', () => {
  ready = false;
  controls.forEach(button => { button.disabled = true; });
  loadPanel.hidden = true;
  errorPanel.hidden = false;
  announce('No se pudo cargar el modelo 3D.');
});
function beginManualView() {
  if (!ready) return;
  rotation(false);
  selectedView = null;
  viewButtons.forEach(button => {
    button.classList.remove('is-active');
    button.setAttribute('aria-pressed', 'false');
  });
}
viewer.addEventListener('pointerdown', beginManualView);
viewer.addEventListener('wheel', beginManualView, { passive: true });
viewer.addEventListener('keydown', event => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(event.key)) beginManualView();
});
function setFinishes(open) {
  finishPanel.hidden = !open;
  finishesToggle.setAttribute('aria-expanded', String(open));
}
viewButtons.forEach(button => button.addEventListener('click', () => {
  if (!button.classList.contains('finish-option')) setFinishes(false);
  chooseView(button.dataset.view);
}));
finishesToggle.addEventListener('click', () => {
  const open = finishPanel.hidden;
  setFinishes(open);
  if (open) chooseView('paint');
});
document.querySelector('#finish-close').addEventListener('click', () => {
  setFinishes(false);
  finishesToggle.focus();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    if (!finishPanel.hidden) { setFinishes(false); finishesToggle.focus(); }
    document.querySelector('.model-info').open = false;
  }
});
document.querySelector('#reset-button').addEventListener('click', () => { setFinishes(false); chooseView('hero'); });
rotateButton.addEventListener('click', () => {
  const on = rotateButton.getAttribute('aria-pressed') !== 'true';
  rotation(on);
  viewer.autoRotateDelay = 0;
  viewer.rotationPerSecond = '12deg';
  announce(on ? 'Giro automático activado.' : 'Giro automático pausado.');
});
reducedMotion.addEventListener('change', event => { if (event.matches) rotation(false); });
mobileScreen.addEventListener('change', () => { if (selectedView) chooseView(selectedView, false); });
fullButton.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await scene.requestFullscreen();
  } catch { announce('No se pudo abrir la pantalla completa. Podés seguir usando el visor.'); }
});
document.addEventListener('fullscreenchange', () => {
  const label = document.fullscreenElement ? 'Salir de pantalla completa' : 'Abrir modelo en pantalla completa';
  fullButton.setAttribute('aria-label', label);
  fullButton.title = label;
});
document.querySelector('#retry-button').addEventListener('click', () => location.reload());
if (location.protocol === 'file:') {
  loadPanel.hidden = true;
  errorPanel.hidden = false;
  document.querySelector('#error-message').textContent = 'Abrí “Abrir landing.cmd” en la carpeta del proyecto para iniciar el visor local.';
}
