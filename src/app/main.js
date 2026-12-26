import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Flower } from '../lib/index.js';
import { createRenderer, frame } from './scene.js';
import { plants } from './plants.js';
import { profile } from './page.js';

const $ = (id) => document.getElementById(id);
const lang = document.documentElement.lang;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = matchMedia('(max-width: 900px)');
const fromHash = () => plants.find((p) => p.id === location.hash.slice(1));

function describe(p) {
  document.documentElement.style.setProperty('--field', p.field);
  document.documentElement.style.setProperty('--ink', p.ink);
  $('name').textContent = p[lang].name;
  $('latin').textContent = p.latin;
  $('text').textContent = p[lang].text;
  $('profile').innerHTML = profile(p, lang);
  $('lang').hash = p.id;
  document.querySelector('meta[name=theme-color]').content = p.field;
  $('view').setAttribute('aria-label', `${p[lang].name}, 3D`);
  for (const a of $('picker').children) {
    const on = a.dataset.id === p.id;
    if (on) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
    if (on) $('picker').scrollTo({ left: a.offsetLeft - parseFloat(getComputedStyle($('picker')).paddingLeft), behavior: calm ? 'auto' : 'smooth' });
  }
}

function setRange(input, value, label) {
  input.value = value;
  input.style.setProperty('--fill', `${((value - input.min) / (input.max - input.min)) * 100}%`);
  input.setAttribute('aria-valuetext', label);
  $(`${input.id}-out`).textContent = label;
}
const showBloom = (v) => setRange($('bloom'), Math.round(v * 100), `${Math.round(v * 100)}%`);
const showWind = (v) => setRange($('wind'), v, Number(v).toFixed(1));

function start() {
  const canvas = $('view');
  const stage = createRenderer(canvas);
  const { renderer, scene, sun, floor } = stage;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = 1.75;
  controls.autoRotate = !calm;
  controls.autoRotateSpeed = 0.55;
  // Sideways drags turn the flower; vertical ones still scroll the page.
  canvas.style.touchAction = 'pan-y';
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  let flower;
  let plant;
  let box;
  let wind = calm ? 0 : 1;

  function fit() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.clearViewOffset();
    if (narrow.matches) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      controls.target.copy(frame(camera, box, plant.view, 1.06));
    } else {
      // Fit into the free area right of the text, between header and picker.
      const left = w * 0.4;
      const top = 70;
      const bottom = 90;
      const free = h - top - bottom;
      camera.aspect = (w - left) / free;
      camera.updateProjectionMatrix();
      controls.target.copy(frame(camera, box, plant.view, 1.04 * (h / free)));
      camera.aspect = w / h;
      camera.setViewOffset(w, h, -left / 2, (bottom - top) / 2, w, h);
    }
    controls.update();
  }

  function show(p, seed = 7) {
    plant = p;
    if (flower) {
      scene.remove(flower);
      flower.dispose();
    }
    flower = new Flower({ species: p.id, seed, wind });
    flower.sun.copy(sun.position);
    box = flower.geometry.boundingBox.clone();
    floor.visible = p.id !== 'jade';
    scene.add(flower);
    if (!calm) flower.grow(3.4);
    describe(p);
    fit();
  }

  if (import.meta.env.DEV) window.debug = { get flower() { return flower; }, renderer, scene, camera, controls };
  show(fromHash() ?? plants[0]);
  showWind(wind);
  showBloom(flower.bloom);

  addEventListener('hashchange', () => {
    const p = fromHash();
    if (!p) return;
    if (p !== plant) {
      controls.autoRotate = !calm;
      show(p);
    }
    scrollTo({ top: 0 });
  });
  new ResizeObserver(fit).observe(canvas);

  $('panel').addEventListener('submit', (e) => e.preventDefault());
  $('bloom').addEventListener('input', (e) => { flower.bloom = e.target.value / 100; showBloom(flower.bloom); });
  $('wind').addEventListener('input', (e) => { wind = Number(e.target.value); flower.wind = wind; showWind(wind); });
  $('again').addEventListener('click', () => flower.grow(3.4));
  $('another').addEventListener('click', () => {
    const bloom = flower.bloom;
    flower.seed = 1 + Math.floor(Math.random() * 99999);
    flower.bloom = bloom;
  });
  $('save').addEventListener('click', async (e) => {
    const button = e.currentTarget;
    button.disabled = true;
    try {
      const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
      const geometry = flower.geometry.clone();
      geometry.deleteAttribute('part');
      const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: flower.material.roughness }));
      mesh.name = plant.latin;
      const data = await new GLTFExporter().parseAsync(mesh, { binary: true });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([data], { type: 'model/gltf-binary' }));
      link.download = `${plant.id}-${flower.seed}.glb`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      geometry.dispose();
      mesh.material.dispose();
    } finally {
      button.disabled = false;
    }
  });

  renderer.shadowMap.autoUpdate = false;
  let drawn = {};
  let count = 0;
  let last = performance.now();
  const loop = () => {
    const now = performance.now();
    const delta = Math.min(0.5, (now - last) / 1000);
    last = now;
    flower.update(delta);
    // Shadows cost as much as the picture itself: redraw them when the plant
    // changes shape, and only every third frame for the slow sway.
    const changed = flower.bloom !== drawn.bloom || flower.seed !== drawn.seed || flower !== drawn.flower;
    if (flower.bloom !== drawn.bloom) showBloom(flower.bloom);
    if (changed || (flower.wind > 0 && count++ % 3 === 0)) renderer.shadowMap.needsUpdate = true;
    drawn = { flower, bloom: flower.bloom, seed: flower.seed };
    controls.update(delta);
    renderer.render(scene, camera);
  };
  // No drawing while the stage is scrolled away.
  new IntersectionObserver(([entry]) => {
    last = performance.now();
    renderer.setAnimationLoop(entry.isIntersecting ? loop : null);
  }).observe(canvas);
}

/** Draws the gallery pictures one by one, when the visitor gets near them. */
function drawCards() {
  const size = 640;
  const { renderer, scene, sun, floor } = createRenderer(document.createElement('canvas'), 1024);
  renderer.setSize(size, size, false);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
  const targets = document.querySelectorAll('.card canvas');
  let i = 0;
  const next = () => {
    if (i === plants.length) {
      renderer.dispose();
      renderer.forceContextLoss();
      return;
    }
    const p = plants[i];
    const flower = new Flower({ species: p.id, wind: 0 });
    flower.sun.copy(sun.position);
    floor.visible = p.id !== 'jade';
    scene.add(flower);
    frame(camera, flower.geometry.boundingBox, p.view, 1.04);
    renderer.render(scene, camera);
    targets[i].getContext('2d').drawImage(renderer.domElement, 0, 0);
    scene.remove(flower);
    flower.dispose();
    i++;
    setTimeout(next, 30);
  };
  next();
}

try {
  start();
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    drawCards();
  }, { rootMargin: '600px' });
  near.observe($('cards'));
} catch (error) {
  console.error(error);
  describe(fromHash() ?? plants[0]);
  $('fail').hidden = false;
  $('panel').hidden = true;
}
