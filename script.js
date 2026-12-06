// =========================================================
// ExamPro - Three.js 3D animated background
// Floating glowing geometric objects with blue + purple lights.
// Lightweight: throttled rendering, damped motion, respects
// device pixel ratio and pause when the tab is hidden.
// =========================================================

const root = document.documentElement;

// 1. Build the Three.js scene
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x07071a, 0.035);

// 2. Camera
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 0, 10);

// 3. Renderer (keeps the body's deep-purple tint behind the objects)
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById("bg").appendChild(renderer.domElement);

// 4. Blue + purple lighting
scene.add(new THREE.AmbientLight(0x22243a, 1.1));

const blueLight = new THREE.PointLight(0x3b82f6, 35, 45);
blueLight.position.set(-6, 3, 4);
scene.add(blueLight);

const purpleLight = new THREE.PointLight(0x8b5cf6, 35, 45);
purpleLight.position.set(6, -4, 4);
scene.add(purpleLight);

// 5. Create the floating glowing objects
//    Each shape has a soft solid core plus a glowing wireframe outline.
const objects = [];
const shapes = [
  { geo: new THREE.TorusKnotGeometry(1.15, 0.32, 110, 14), color: 0x4f7cff, pos: [-3.6, 0.7, -1] },
  { geo: new THREE.IcosahedronGeometry(1.45, 0),     color: 0x8b5cf6, pos: [3.8, 0.9, -2] },
  { geo: new THREE.OctahedronGeometry(1.3, 0),       color: 0x6d5df6, pos: [1.3, -2.3, -3] },
];

shapes.forEach((s) => {
  const group = new THREE.Group();

  // soft translucent core
  const coreMat = new THREE.MeshStandardMaterial({
    color: s.color,
    emissive: s.color,
    emissiveIntensity: 0.3,
    roughness: 0.25,
    metalness: 0.15,
    transparent: true,
    opacity: 0.85,
  });
  const core = new THREE.Mesh(s.geo, coreMat);

  // glowing wireframe outline
  const wireMat = new THREE.MeshBasicMaterial({
    color: s.color,
    wireframe: true,
    transparent: true,
    opacity: 0.55,
  });
  const wire = new THREE.Mesh(s.geo, wireMat);
  wire.scale.setScalar(1.015);

  group.add(core, wire);
  group.position.set(...s.pos);
  scene.add(group);

  // per-object motion data (stored to vary the float)
  group.userData = {
    rotX: (Math.random() - 0.5) * 0.004,
    rotY: (Math.random() - 0.5) * 0.005,
    floatAmp: 0.3 + Math.random() * 0.25,
    floatFreq: 0.6 + Math.random() * 0.4,
    phase: Math.random() * Math.PI * 2,
    basePos: s.pos.slice(),
  };
  objects.push(group);
});

// A few extra small sparks for depth
const sparks = [];
for (let i = 0; i < 34; i++) {
  const spark = new THREE.Mesh(
    new THREE.TetrahedronGeometry(0.14),
    new THREE.MeshBasicMaterial({
      color: Math.random() > 0.5 ? 0x3b82f6 : 0x8b5cf6,
      transparent: true,
      opacity: 0.7,
    })
  );
  const r = 6 + Math.random() * 5;
  const theta = Math.random() * Math.PI * 2;
  spark.position.set(
    Math.cos(theta) * r,
    (Math.random() - 0.5) * 9,
    -3 - Math.random() * 5
  );
  scene.add(spark);
  sparks.push({
    mesh: spark,
    rot: (Math.random() - 0.5) * 0.02,
    spin: 0.2 + Math.random() * 0.3,
    baseY: spark.position.y,
    phase: Math.random() * Math.PI * 2,
  });
}

// 6. Gentle mouse parallax
const mouse = { x: 0, y: 0 };
window.addEventListener("mousemove", (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
});

// 7. Animation loop (throttled to ~60fps, pauses off-screen)
let lastRender = 0;
const FRAME = 1000 / 60;
const clock = new THREE.Clock();
let hidden = false;

document.addEventListener("visibilitychange", () => {
  hidden = document.hidden;
  if (!hidden) lastRender = 0;
});

function animate(now = 0) {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();

  // smooth camera float + subtle mouse parallax
  camera.position.x += (mouse.x * 1.6 - camera.position.x) * 0.04;
  camera.position.y += (-mouse.y * 1.6 - camera.position.y) * 0.04;
  camera.lookAt(0, 0, 0);

  // orbit the two coloured lights slowly
  blueLight.position.x = Math.sin(t * 0.35) * 6;
  blueLight.position.y = Math.cos(t * 0.28) * 3;
  purpleLight.position.x = Math.cos(t * 0.3) * 6;
  purpleLight.position.y = Math.sin(t * 0.33) * -3.5;

  // rotate + float each object
  objects.forEach((o) => {
    const d = o.userData;
    o.rotation.x += d.rotX;
    o.rotation.y += d.rotY;
    o.position.y = d.basePos[1] +
      Math.sin(t * d.floatFreq + d.phase) * d.floatAmp;
  });

  // rotate + bob the small sparks
  sparks.forEach((s) => {
    s.mesh.rotation.y += s.rot;
    s.mesh.rotation.x += s.rot * 0.6;
    s.mesh.position.y = s.baseY + Math.sin(t * s.spin + s.phase) * 0.6;
  });

  // Throttle so the loop never runs faster than the display can show
  if (now - lastRender < FRAME) return;
  lastRender = now;
  renderer.render(scene, camera);
}
animate();

// 8. Responsive resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
