import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createRenderer(canvas, shadowSize = 2048) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();

  const sun = new THREE.DirectionalLight('#fff2dc', 3.1);
  sun.position.set(-2.6, 4.2, 2.8);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(shadowSize);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -1.5, right: 1.5, top: 1.9, bottom: -1.5, near: 0.5, far: 12 });
  const rim = new THREE.DirectionalLight('#dbeaff', 1.3);
  rim.position.set(3, 2.5, -3.5);
  scene.add(sun, rim, new THREE.HemisphereLight('#ffffff', '#8a7a6a', 0.7));

  const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.ShadowMaterial({ opacity: 0.24 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  return { renderer, scene, sun, floor };
}

/** Puts the camera where the whole plant fits. `view` is [turn, tilt] in radians. */
export function frame(camera, box, [turn, tilt], margin = 1.12) {
  const size = box.getSize(new THREE.Vector3());
  const target = box.getCenter(new THREE.Vector3());
  const tall = size.y * Math.cos(tilt) + Math.max(size.x, size.z) * Math.sin(tilt);
  const wide = Math.max(size.x, size.z);
  const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const distance = Math.max(tall / 2 / half, wide / 2 / half / camera.aspect) * margin + size.z * 0.25;
  camera.position.set(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)).multiplyScalar(distance).add(target);
  camera.lookAt(target);
  return target;
}
