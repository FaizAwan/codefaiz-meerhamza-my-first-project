// fitness-tracker3d.js
// Keeps the existing 3D scene and swaps the default shape for a simple
// anatomical human built from spheres and cylinders.

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

function initThreeScene() {
  const canvas = document.getElementById('fitness-canvas');
  const fallback = document.getElementById('fitness-fallback');

  if (!canvas || typeof THREE === 'undefined') {
    if (fallback) fallback.style.display = 'block';
    return;
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1524);

  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 1.6, 4);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

  // Smooth blue material used for all parts of the anatomical body.
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x2a6bff,
    roughness: 0.35,
    metalness: 0.15,
    flatShading: false
  });

  // Ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({ color: 0x142238, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;
  scene.add(ground);

  // Grid for a sporty look
  const grid = new THREE.GridHelper(8, 16, 0x26456b, 0x1a2c46);
  grid.position.y = 0.001;
  scene.add(grid);

  // ---------- ANATOMICAL HUMAN (spheres + cylinders) ----------
  const human = new THREE.Group();

  // Local helper to push a sphere part
  function addSphere(x, y, z, radius) {
    const geo = new THREE.SphereGeometry(radius, 32, 24);
    const mesh = new THREE.Mesh(geo, bodyMat);
    mesh.position.set(x, y, z);
    human.add(mesh);
    return mesh;
  }

  // Local helper to push a cylinder part
  function addCylinder(x, y, z, x2, y2, z2, radiusTop, radiusBottom, segments = 32) {
    const start = new THREE.Vector3(x, y, z);
    const end = new THREE.Vector3(x2, y2, z2);
    const direction = end.clone().sub(start);
    const distance = direction.length();
    direction.normalize();

    const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, distance, segments);
    const mesh = new THREE.Mesh(geo, bodyMat);

    // Position at midpoint of start/end
    mesh.position.copy(start).add(end).multiplyScalar(0.5);

    // Align cylinder's Y axis to the direction vector
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
    mesh.quaternion.copy(q);

    human.add(mesh);
    return mesh;
  }

  // ---- HEAD (sphere) ----
  addSphere(0, 1.95, 0, 0.22);

  // ---- NECK (cylinder, short) ----
  addCylinder(0, 1.8, 0, 0, 1.7, 0, 0.08, 0.09);

  // ---- CHEST (slightly flatter sphere) ----
  addSphere(0, 1.55, 0, 0.32);

  // ---- ABDOMEN (sphere, slightly smaller) ----
  addSphere(0, 1.3, 0, 0.28);

  // ---- UPPER ARMS (left & right) ----
  // Shoulders start at top of chest, pointing down and slightly outward.
  addCylinder(0.3, 1.65, 0, 0.45, 1.35, 0.05, 0.08, 0.07); // left
  addCylinder(-0.3, 1.65, 0, -0.45, 1.35, 0.05, 0.08, 0.07); // right

  // ---- LOWER ARMS (from elbow to wrist) ----
  addCylinder(0.45, 1.35, 0.05, 0.55, 1.05, 0.15, 0.07, 0.055); // left
  addCylinder(-0.45, 1.35, 0.05, -0.55, 1.05, 0.15, 0.07, 0.055); // right

  // ---- THIGHS (upper legs) ----
  addCylinder(0.12, 1.12, 0, 0.15, 0.55, 0, 0.12, 0.1); // left
  addCylinder(-0.12, 1.12, 0, -0.15, 0.55, 0, 0.12, 0.1); // right

  // ---- CALVES (lower legs) ----
  addCylinder(0.15, 0.55, 0, 0.15, 0.05, 0, 0.09, 0.07); // left
  addCylinder(-0.15, 0.55, 0, -0.15, 0.05, 0, 0.09, 0.07); // right

  scene.add(human);

  // Lights
  const dir = new THREE.DirectionalLight(0xffffff, 1);
  dir.position.set(3, 5, 4);
  scene.add(dir);
  scene.add(new THREE.AmbientLight(0x88aacc, 0.6));

  // Fit renderer to the canvas
  function fit() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', fit);
  fit();

  // Gentle idle animation: slight rotation and breathing.
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    human.rotation.y = Math.sin(t * 0.4) * 0.15;
    human.position.y = Math.sin(t * 1.6) * 0.02;
    renderer.render(scene, camera);
  }
  animate();
}

initThreeScene();