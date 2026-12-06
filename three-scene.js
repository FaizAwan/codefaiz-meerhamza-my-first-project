/* FitSphere — 3D fitness accent (Three.js)
   Renders a simple human-shaped figure (built from basic geometry) on
   <canvas id="fitness-canvas">. It sits inside the hero and only
   slowly rotates — no interaction, so it never fights with the UI.
*/
(function initThreeScene() {
  const canvas = document.getElementById("fitness-canvas");
  if (!canvas || !window.THREE) return;

  // --- renderer ---------------------------------------------------------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);

  // --- scene & dark background -----------------------------------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070b16);          // dark navy
  scene.fog = new THREE.Fog(0x070b16, 14, 40);

  // --- camera ------------------------------------------------------------
  const camera = new THREE.PerspectiveCamera(
    45,
    canvas.clientWidth / canvas.clientHeight,
    0.1,
    100
  );
  camera.position.set(0, 1.2, 5.2);
 camera.lookAt(0, 0.4, 0);

  // --- blue lighting -----------------------------------------------------
  const ambient = new THREE.AmbientLight(0x2040aa, 0.55);   // cool ambient
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0x3a7bff, 1.6); // blue key
  keyLight.position.set(2.5, 3.5, 2.5);
  keyLight.castShadow = false;
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x00e5ff, 1.4, 30); // cyan rim
  rimLight.position.set(-3, 1.5, -2);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x7a5cff, 0.6, 20);
  fillLight.position.set(0, -2, 3);
  scene.add(fillLight);

  // --- materials ---------------------------------------------------------
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x9fc1ff,
    metalness: 0.4,
    roughness: 0.35
  });
  const jointMat = new THREE.MeshStandardMaterial({
    color: 0x00d4ff,
    metalness: 0.2,
    roughness: 0.5,
    emissive: 0x0a2740
  });
  const headMat = new THREE.MeshStandardMaterial({
    color: 0xe0ecff,
    metalness: 0.15,
    roughness: 0.6
  });

  // --- simple human-shaped model (group) --------------------------------
  const figure = new THREE.Group();

  // head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), headMat);
  head.position.set(0, 1.55, 0);
  figure.add(head);

  // neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.15, 12), jointMat);
  neck.position.set(0, 1.28, 0);
  figure.add(neck);

  // torso (tapered cylinder — shoulders wider than waist)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.85, 20), bodyMat);
  torso.position.set(0, 0.75, 0);
  figure.add(torso);

  // hips
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.22, 20), jointMat);
  hips.position.set(0, 0.22, 0);
  figure.add(hips);

  // shoulder joints
  const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), jointMat);
  shoulderL.position.set(0.42, 1.08, 0);
  figure.add(shoulderL);
  const shoulderR = shoulderL.clone();
  shoulderR.position.x = -0.42;
  figure.add(shoulderR);

  // upper arms
  const upperArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.45, 12), bodyMat);
  upperArmL.position.set(0.5, 0.85, 0);
  figure.add(upperArmL);
  const upperArmR = upperArmL.clone();
  upperArmR.position.x = -0.5;
  figure.add(upperArmR);

  // elbow joints
  const elbowL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 12), jointMat);
  elbowL.position.set(0.55, 0.62, 0);
  figure.add(elbowL);
  const elbowR = elbowL.clone();
  elbowR.position.x = -0.55;
  figure.add(elbowR);

  // forearms
  const forearmL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.4, 12), bodyMat);
  forearmL.position.set(0.6, 0.4, 0);
  figure.add(forearmL);
  const forearmR = forearmL.clone();
  forearmR.position.x = -0.6;
  figure.add(forearmR);

  // hands
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), headMat);
  handL.position.set(0.62, 0.18, 0);
  figure.add(handL);
  const handR = handL.clone();
  handR.position.x = -0.62;
  figure.add(handR);

  // hip joints
  const hipL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), jointMat);
  hipL.position.set(0.18, 0.1, 0);
  figure.add(hipL);
  const hipR = hipL.clone();
  hipR.position.x = -0.18;
  figure.add(hipR);

  // thighs
  const thighL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.5, 14), bodyMat);
  thighL.position.set(0.18, -0.15, 0);
  figure.add(thighL);
  const thighR = thighL.clone();
  thighR.position.x = -0.18;
  figure.add(thighR);

  // knee joints
  const kneeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), jointMat);
  kneeL.position.set(0.18, -0.4, 0);
  figure.add(kneeL);
  const kneeR = kneeL.clone();
  kneeR.position.x = -0.18;
  figure.add(kneeR);

  // shins
  const shinL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.45, 14), bodyMat);
  shinL.position.set(0.18, -0.63, 0);
  figure.add(shinL);
  const shinR = shinL.clone();
  shinR.position.x = -0.18;
  figure.add(shinR);

  // feet
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.22), headMat);
  footL.position.set(0.18, -0.87, 0.04);
  figure.add(footL);
  const footR = footL.clone();
  footR.position.x = -0.18;
  figure.add(footR);

  figure.position.y = 0.35;
  figure.scale.setScalar(0.95);
  scene.add(figure);

  // --- a faint ground shadow disc ---------------------------------------
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(2, 48),
    new THREE.MeshBasicMaterial({ color: 0x0a1230, transparent: true, opacity: 0.6 })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = -0.6;
  scene.add(disc);

  // --- animation loop (slow rotation) -----------------------------------
  let t = 0;
  function animate () {
    t += 0.006;                       // slow rotational speed
    figure.rotation.y = t;
    // gentle bob so it feels alive
    figure.position.y = 0.35 + Math.sin(t * 1.6) * 0.04;
    // subtle rim light pulse
    rimLight.intensity = 1.2 + Math.sin(t * 2) * 0.35;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();

  // --- resize handling ----------------------------------------------------
  function fit () {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", fit);
  fit();
})();