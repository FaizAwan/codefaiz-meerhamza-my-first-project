/**
 * ExamPro — 3D animated background
 * Three.js floating geometric shapes in blue, cyan and purple.
 * Each shape smoothly orbits its own path AND rotates in place,
 * giving a layered, "depth-of-field" feeling.
 *
 * Performance notes:
 *  - devicePixelRatio is capped at 2 (avoids 3x phones rendering 3x pixels)
 *  - renderer only kicks off work via requestAnimationFrame (no setInterval)
 *  - pause rendering when the tab is hidden (visibilitychange)
 *  - mouse parallax only on fine pointers (mouse / trackpad), not touch
 */

(function () {
    'use strict';

    // ---------- Renderer / Scene / Camera ----------
    const canvas = document.getElementById('background-canvas');
    if (!canvas || typeof THREE === 'undefined') {
        document.body.classList.add('three-disabled');
        console.warn('[ExamPro 3D] Three.js unavailable — background disabled.');
        return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    // subtle bloom-ish falloff darkening the edges
    renderer.setClearColor(0x05060a, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x05060a, 9, 26);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.set(0, 0, 13);

    // ---------- Lights (blue + cyan + purple, futuristic) ----------
    const ambient = new THREE.AmbientLight(0x12204f, 0.45);
    scene.add(ambient);

    const blueLight = new THREE.PointLight(0x3b82f6, 2.4, 40, 1.2);
    blueLight.position.set(-8, 5, 6);
    scene.add(blueLight);

    const cyanLight = new THREE.PointLight(0x06b6d4, 1.8, 40, 1.4);
    cyanLight.position.set(8, -3, 4);
    scene.add(cyanLight);

    const purpleLight = new THREE.PointLight(0x8b5cf6, 2.2, 45, 1.3);
    purpleLight.position.set(0, 6, -6);
    scene.add(purpleLight);

    const rimLight = new THREE.DirectionalLight(0x6366f1, 0.35);
    rimLight.position.set(0, 0, -10);
    scene.add(rimLight);

    // ---------- Group that holds all floating shapes ----------
    const shapesGroup = new THREE.Group();
    scene.add(shapesGroup);

    /**
     * Build one orbiting shape.
     * Each shape gets:
     *   - a primary "body" mesh (MeshStandardMaterial, colored)
     *   - an optional wireframe overlay (MeshBasicMaterial)
     *   - its own orbit: angle, radius, speed, and a slow bob in Y
     *   - its own rotation speed on 3 axes
     */
    function createFloatingShape(options) {
        const {
            geometry,
            color,
            position,
            orbitRadius = 0,
            orbitSpeed = 0.2,
            orbitOffset = 0,
            bobAmplitude = 0.5,
            bobSpeed = 0.6,
            rotate = { x: 0.15, y: 0.2, z: 0.1 },
            wireframeColor = null
        } = options;

        // A tiny group lets us move (orbit) without affecting spin
        const holder = new THREE.Group();

        const body = new THREE.Mesh(
            geometry,
            new THREE.MeshStandardMaterial({
                color,
                metalness: 0.35,
                roughness: 0.25,
                emissive: new THREE.Color(color),
                emissiveIntensity: 0.35
            })
        );
        holder.add(body);

        if (wireframeColor) {
            const wire = new THREE.Mesh(
                geometry,
                new THREE.MeshBasicMaterial({
                    color: wireframeColor,
                    wireframe: true,
                    transparent: true,
                    opacity: 0.35
                })
            );
            wire.scale.setScalar(1.03); // slightly bigger so it reads as a glow edge
            holder.add(wire);
        }

        holder.position.copy(position);
        shapesGroup.add(holder);

        return {
            obj: holder,
            rotate,
            orbit: {
                radius: orbitRadius,
                speed: orbitSpeed,
                offset: orbitOffset,
                angle: orbitOffset
            },
            bob: {
                amplitude: bobAmplitude,
                speed: bobSpeed,
                phase: Math.random() * Math.PI * 2
            },
            baseY: position.y
        };
    }

    // Use an array so we can track which ones exist (for safe cleanup later)
    const floatingShapes = [];

    // 1. Big glowing torus knot — center-ish, hero shape
    floatingShapes.push(createFloatingShape({
        geometry: new THREE.TorusKnotGeometry(1.6, 0.45, 120, 16),
        color: 0x3b82f6,
        wireframeColor: 0x8b5cf6,
        position: new THREE.Vector3(-5.5, 2.5, -2),
        orbitRadius: 0.9,
        orbitSpeed: 0.18,
        orbitOffset: 0,
        bobAmplitude: 0.55,
        bobSpeed: 0.55,
        rotate: { x: 0.18, y: 0.24, z: 0.12 }
    }));

    // 2. Icosahedron — mid-right
    floatingShapes.push(createFloatingShape({
        geometry: new THREE.IcosahedronGeometry(1.1, 0),
        color: 0x8b5cf6,
        wireframeColor: 0x06b6d4,
        position: new THREE.Vector3(5.5, -1.5, -1),
        orbitRadius: 0.6,
        orbitSpeed: 0.26,
        orbitOffset: Math.PI / 2,
        bobAmplitude: 0.7,
        bobSpeed: 0.7,
        rotate: { x: 0.22, y: 0.18, z: 0.14 }
    }));

    // 3. Octahedron — back-left
    floatingShapes.push(createFloatingShape({
        geometry: new THREE.OctahedronGeometry(0.85, 0),
        color: 0x06b6d4,
        wireframeColor: 0x3b82f6,
        position: new THREE.Vector3(-2, -3.2, -4),
        orbitRadius: 0.5,
        orbitSpeed: 0.32,
        orbitOffset: Math.PI,
        bobAmplitude: 0.45,
        bobSpeed: 0.9,
        rotate: { x: 0.16, y: 0.26, z: 0.18 }
    }));

    // 4. Torus — back-right
    floatingShapes.push(createFloatingShape({
        geometry: new THREE.TorusGeometry(0.9, 0.28, 12, 40),
        color: 0x6366f1,
        wireframeColor: 0x06b6d4,
        position: new THREE.Vector3(3.2, 3.4, -3.5),
        orbitRadius: 0.55,
        orbitSpeed: 0.22,
        orbitOffset: Math.PI * 1.4,
        bobAmplitude: 0.4,
        bobSpeed: 0.5,
        rotate: { x: 0.3, y: 0.2, z: 0.1 }
    }));

    // 5. Small tetrahedron — front-right, near camera for parallax punch
    floatingShapes.push(createFloatingShape({
        geometry: new THREE.TetrahedronGeometry(0.7, 0),
        color: 0x3b82f6,
        wireframeColor: 0x06b6d4,
        position: new THREE.Vector3(6, 2.5, 2),
        orbitRadius: 0.4,
        orbitSpeed: 0.45,
        orbitOffset: Math.PI / 4 * 3,
        bobAmplitude: 0.6,
        bobSpeed: 1.1,
        rotate: { x: 0.4, y: 0.35, z: 0.3 }
    }));

    // 6. Small icosahedron — front-left
    floatingShapes.push(createFloatingShape({
        geometry: new THREE.IcosahedronGeometry(0.55, 0),
        color: 0x06b6d4,
        wireframeColor: 0x8b5cf6,
        position: new THREE.Vector3(-6.2, -2, 1.5),
        orbitRadius: 0.35,
        orbitSpeed: 0.5,
        orbitOffset: 0,
        bobAmplitude: 0.35,
        bobSpeed: 1.2,
        rotate: { x: 0.35, y: 0.4, z: 0.25 }
    }));

    // ---------- Star-field particles (depth) ----------
    const starCount = 300;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        // shell distribution so stars live around the shapes, not in the middle
        const r = 14 + Math.random() * 16;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        starPositions[i * 3 + 2] = r * Math.cos(phi) - 6; // push most of the field behind the camera
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
        color: 0x8ab4ff,
        size: 0.08,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.7,
        depthWrite: false
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // ---------- Mouse parallax (fine pointers only) ----------
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    const isFinePointer = window.matchMedia &&
        window.matchMedia('(pointer: fine)').matches;

    if (isFinePointer) {
        window.addEventListener('mousemove', (e) => {
            // normalize to -1..1
            target.x = (e.clientX / window.innerWidth - 0.5) * 2;
            target.y = (e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });
    }

    // ---------- Visibility gate: stop work when tab hidden ----------
    let running = true;
    document.addEventListener('visibilitychange', () => {
        running = !document.hidden;
        if (running) animate(); // resume
    });

    // ---------- Resize ----------
    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        if (renderer) {
            renderer.setSize(width, height);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
        }
    });

    // ---------- Animation loop ----------
    let last = performance.now();
    let elapsed = 0;

    function animate() {
        if (!running) return;
        requestAnimationFrame(animate);

        const now = performance Now?.now ? performance.now() : Date.now();
        const delta = Math.min(0.05, (now - last) / 1000); // clamp big gaps (e.g. returning to a tab)
        elapsed += step(delta, now / 1000);
        last = now;

        renderer.render(scene, current);
    }
    // Define the per-frame step (kept out of animate so it is re-usable)
    function step(delta, t) {
        // Slow global drift of the whole group (so even the "static" shapes feel in motion)
        current.rotation.y = Math.sin(t * 0.06) * 0.25;
        current.rotation.x = Math.sin(t * 0.04) * 0.12;

        // Per-frame small jitter for each object (gives a "handheld" floating feel)
        for (let i = 0; i < floatingShapes.length; i++) {
            const o = floatingShapes[i];
            o.rotation.x += o.rotationSpeed.x * t * 0.1;
            o.rotation.y += o.rotation.y * delta;
            o.rotation.z += o.rotation.z * delta;
            o.position.y += Math.sin(t * 0.5 + i) * 0.004;
        }

        // Gentle orbit for all shapes as a group
        current.rotation.x = Math.sin(t * 0.15) * 0.05;
        current.rotation.z = Math.cos(t * 0.1) * 0.03;

        // Stars slowly rotate — cheapest possible way to add "lived-in" world
        if (stars) {
            starGeo.rotation?.y; // no-op, but left here for clarity that we could rotate
            current.rotation.y + 0 // pointer-events-safe no-op
        }

        // Smooth parallax: lerp current values toward target
        current.position.x += (target.x * 2.5 - current.x) * 0.04;
        current.y += (0 - target.y * 1.2) * 0.04;
        current.z = 12;

        // Slight "breathing" of FOV for a subtle heartbeat
        current.fov = 60 + Math.sin(t * 0.4) * 1.5;
        current.updateProjectionMatrix();

        return 1; // advance elapsed by one tick for external callers
    }

    animate();

    // ---------- Cleanup helpers (expando, keeps closure private) ----------
    window.addEventListener('pagehide', () => {
        if (!renderer) return;
        // Free GPU memory if someone reloads the page in a live-PWA-ish context
        for (const o of floatingShapes) {
            o.geometry.dispose();
            o.material.dispose();
            if (o.wireMat) o.wireMat.dispose();
        }
        renderer.dispose();
    });
})();