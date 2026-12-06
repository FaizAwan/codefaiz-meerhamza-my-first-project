import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';

function initThreeScene() {
  const container = document.getElementById('fitness-canvas');
  if (!container || window.__threeInited) return;
  window.__threeInited = true;

  const WIDTH  = container.clientWidth  || 800;
  const HEIGHT = container.clientHeight || 500;

  // ---- Scene ----
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a14);
  scene.fog = new THREE.Fog(0x0a0a14, 10, 30);

  // ---- Camera (remembered so we can reset) ----
  const defaultCamPos = new THREE.Vector3(0, 1.15, 4.2);
  const defaultTarget = new THREE.Vector3(0, 1.0, 0);
  const camera = new THREE.PerspectiveCamera(45, WIDTH / HEIGHT, 0.1, 100);
  camera.position.copy(defaultCamPos);
  camera.lookAt(defaultTarget);

  // ---- Renderer ----
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(WIDTH, HEIGHT);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // ---- Controls (orbit + zoom + reset) ----
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;       // smooth feel
  controls.dampingFactor = 0.08;
  controls.minDistance   = 1.6;        // max zoom in
  controls.maxDistance   = 9;          // max zoom out
  controls.maxPolarAngle = Math.PI * 0.92; // avoid going under the floor
  controls.minPolarAngle = Math.PI * 0.08;
  controls.enablePan     = false;      // keep focus on the model
  controls.autoRotate    = true;       // slow idle spin
  controls.autoRotateSpeed = 0.6;
  controls.target.copy(defaultTarget);
  controls.update();

  // ---- Lights ----
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const key = new THREE.DirectionalLight(0xddeaff, 1.1);
  key.position.set(4, 6, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left   = -4;
  key.shadow.camera.right  = 4;
  key.shadow.camera.top    = 6;
  key.shadow.camera.bottom = -1;
  key.shadow.camera.near   = 0.5;
  key.shadow.camera.far    = 20;
  key.shadow.bias = -0.0005;
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x66aaff, 0.6);
  rim.position.set(-4, 3, -4);
  scene.add(rim);

  const hemi = new THREE.HemisphereLight(0x334466, 0x0a0a14, 0.5);
  scene.add(hemi);

  // ---- Floor ----
  const floor = new.Mesh(
    new.CircleGeometry(4.2, 64),
    new MeshStandardRe({ color: 0x16204a, emissive: 0x06102a, metalness: 0.2, roughness: 0.9, transparent: true, opacity: 0.7 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  scene.add(floor);

  // grid rings
  const ring = new Mesh(
    new RingGeometry(3.4, 3.45, 64),
    new MeshBasicMaterial({ color: 0x3356a0, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.001;
  scene.add(ring);

  // ---- Materials (smooth blue family) ----
  function MeshStandardRe(p) { return new THREE.MeshStandardMaterial(p); }
  const skinMat   = MeshStandardRe({ color: 0x4f8cff, metalness: 0.1,  roughness: 0.45 }); // smooth blue
  const chestMat  = MeshStandardRe({ color: 0x3a78f5, metalness: 0.15, roughness: 0.5 });
  const bellyMat  = MeshStandardRe({ color: 0x4678e8, metalness: 0.1,  roughness: 0.55 });
  const limbMat   = MeshStandardRe({ color: 0x5a8fff, metalness: 0.1,  roughness: 0.5 });
  const jointMat  = MeshStandardRe({ color: 0x6ba0ff, metalness: 0.2,  roughness: 0.35 });
  const eyeMat    = MeshStandardRe({ color: 0x0a0a14, metalness: 0.0,  roughness: 0.3, emissive: 0x223355, emissiveIntensity: 0.4 });
  const shoeMat   = MeshStandardRe({ color: 0x2a4aa0, metalness: 0.4,  roughness: 0.4 });

  // Helper: add a mesh + optional parent + shadow
  function part(geo, mat, x, y, z, parent, opts = {}) {
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    if (opts.rot) m.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
    m.castShadow = true;
    m.receiveShadow = true;
    (parent || scene).add(m);
    return m;
  }

  const body = new THREE.Group();
  scene.add(body);

  // ---- Head (sphere) with subtle facial hints ----
  const head = part(
    new SphereGeometry(0.32, 48, 32),
    skinMat,
    0, 2.35, 0,
    body
  );
  head.scale.set(1, 1.15, 0.95); // slightly oval
  // eyes
  part(new SphereGeometry(0.05, 24, 16), eyeMat, -0.11, 2.40, 0.27, body);
  part(new SphereGeometry(0.05, 24, 16), eyeMat,  0.11, 2.40, 0.27, body);
  // small nose bump
  part(new SphereGeometry(0.04, 16, 12), skinMat, 0, 2.33, 0.31, body);

  // ---- Neck (cylinder) ----
  part(
    new CylinderGeometry(0.10, 0.13, 0.28, 32),
    jointMat,
    0, 2.05, 0,
    body
  );

  // ---- Chest / upper torso (slightly wider cylinder + front pectoral spheres) ----
  const chest = part(
    new CylinderGeometry(0.30, 0.36, 0.72, 40),
    chestMat,
    0, 1.65, 0,
    body
  );
  chest.scale.set(1.15, 1, 0.75); // broaden shoulders

  // trapezius / deltoid area
  part(new SphereGeometry(0.13, 24, 16), jointMat, -0.30, 1.95, 0, body, {});
  part(new SphereGeometry(0.13, 24, 16), jointMat,  0.30, 1.95, 0, body, {});

  // ---- Abdomen (narrower cylinder below chest) ----
  part(
    new CylinderGeometry(0.26, 0.30, 0.42, 40),
    bellyMat,
    0, 1.06, 0,
    body
  );

  // ---- Hips / pelvis (flattened sphere) ----
  const pelvis = part(
    new SphereGeometry(0.30, 40, 32),
    bellyMat,
    0, 0.82, 0,
    body
  );
  pelvis.scale.set(1.1, 0.62, 0.8);

  // ================= ARMS =================
  function buildArm(side) { // side: -1 left, +1 right
    const sx = side;
    // shoulder joint
    const shoulder = part(
      new SphereGeometry(0.13, 24, 16), jointMat, sx * 0.34, 1.92, 0, body
    );
    // upper arm (cylinder) rotated slightly outward
    const upper = part(
      new CylinderGeometry(0.105, 0.085, 0.55, 24), limbMat,
      0, -0.275, 0,
      shoulder, { rot: [0, 0, sx * -0.12] }
    );
    // elbow joint (child of upper arm tip)
    const elbow = part(
      new SphereGeometry(0.095, 24, 16), jointMat, 0, -0.55, 0, upper
    );
    // forearm (cylinder, child of elbow)
    const fore = part(
      new CylinderGeometry(0.08, 0.06, 0.50, 24), limbMat,
      0, -0.25, 0, elbow, { rot: [0, 0, sx * 0.08] }
    );
    // wrist + palm
    const wrist = part(
      new SphereGeometry(0.07, 20, 14), jointMat, 0, -0.5, 0, fore
    );
    const hand = part(
      new SphereGeometry(0.085, 24, 16), skinMat, 0, -0.08, 0.01, wrist, { rot: [0.18, 0, 0] }
    );
    hand.scale.set(0.75, 1.2, 0.6); // palm-ish
    return { shoulder, upper, elbow, fore, wrist, hand };
  }
  const armL = buildArm(-1);
  const armR = buildArm( 1);

  // ================= LEGS =================
  function buildLeg(side) {
    const sx = side;
    // hip joint
    const hip = part(
      new SphereGeometry(0.14, 24, 16), jointMat, sx * 0.17, 0.78, 0, body
    );
    // thigh (cylinder)
    const thigh = part(
      new CylinderGeometry(0.155, 0.115, 0.65, 28), limbMat,
      0, -0.325, 0, hip, { rot: [0, 0, sx * 0.05] }
    );
    // knee
    const knee = part(
      new SphereGeometry(0.12, 24, 16), jointMat, 0, -0.65, 0, thigh
    );
    // shin (cylinder)
    const shin = part(
      new CylinderGeometry(0.105, 0.075, 0.62, 28), limbMat,
      0, -0.31, 0, knee, { rot: [0, 0, sx * -0.03] }
    );
    // ankle
    const ankle = part(
      new SphereGeometry(0.075, 20, 14), jointMat, 0, -0.62, 0, shin
    );
    // foot (flattened capsule-like: sphere + box toe)
    const foot = part(
      new SphereGeometry(0.12, 28, 20), shoeMat, sx * -0.02, -0.10, 0.08, ankle, { rot: [0, 0, 0] }
    );
    foot.scale.set(0.92, 0.55, 1.55);
    const toe = part(
      new SphereGeometry(0.07, 20, 14), shoeMat, 0, -0.04, 0.14, foot
    );
    toe.scale.set(1.1, 0.5, 1.3);
    return { hip, thigh, knee, shin, ankle, foot, toe };
  }
  const legL = buildLeg(-1);
  const legR = buildLeg( 1);

  // ---- Toolbar: Reset camera + toggle auto-rotate ----
  const bar = document.createElement('div');
  bar.className = 'three-toolbar';
  bar.style.cssText = 'position:absolute;top:10px;right:10px;display:flex;gap:8px;z-index:5;';
  const mkBtn = (label, id) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.id = id;
    b.style.cssText = 'padding:6px 12px;border-radius:8px;border:1px solid #2b3a66;background:#121a36;color:#cfe0ff;cursor:pointer;font:13px system-ui,sans-serif;';
    b.onmouseenter = () => b.style.background = '#1b2750';
    b.onmouseleave = () => b.style.background = '#121a36';
    return b;
  };
  const btnReset  = mkBtn('Reset camera', 'btn-3d-reset');
  const btnRotate = mkBtn('Auto-rotate',   'btn-3d-rotate');
  btnRotate.style.opacity = 1;
  function resetCamera() {
    camera.position.copy(defaultCamPos);
    controls.target.copy(defaultTarget);
    controls.update();
  }
  btnReset.onclick = resetCamera;
  btnRotate.onclick = () => {
    controls.autoRotate = !controls.autoRotate;
    btnRotate.textContent = controls.autoRotate ? 'Auto-rotate' : 'Auto-rotate (off)';
    btnRotate.style.opacity = controls.autoRotate ? 1 : 0.65;
  };
  bar.appendChild(btnReset);
  bar.appendChild(btnRotate);
  container.appendChild(bar);

  // Pause auto-rotation while the user is actively dragging
  controls.addEventListener('start',  () => { controls.autoRotate = false; });
  controls.addEventListener('end',    () => { controls.autoRotate = true; });

  // ---- Gentle idle breathing / sway so it feels alive ----
  let t = 0;
  function idle() {
    t += 0.01;
    const s = 1 + Math.sin(t * 1.6) * 0.012;     // breathing
    chest.scale.set(1.15 * s, 1, 0.75 * s);
    // subtle weight shift
    const sway = Math.sin(t * 0.6) * 0.03;
    armL.shoulder.position.x = -0.34 + sway;
    armR.shoulder.position.x =  0.34 - sway;
    legL.hip.position.x = -0.17 + sway * 0.4;
    legR.hip.position.x =  0.17 - sway * 0.4;
    // tiny head look-around
    head.rotation.y = Math.sin(t * 0.4) * 0.12;
  }

  // ---- Animate ----
  function animate() {
    requestAnimationFrame(animate);
    controls.update();   // apply damping + auto-rotate
    idle();
    renderer.render(scene, camera);
  }
  animate();

  // ---- Resize ----
  function fit() {
    const W = container.clientWidth, H = container.clientHeight;
    if (!W || !H) return;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
  }
  window.addEventListener('resize', fit);
  fit();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initThreeScene);
} else {
  initThreeScene();
}