// Three.js Initialization
let scene, camera, renderer, particles;

function initThreeJS() {
    // 1. Scene
    scene = new THREE.Scene();

    // 2. Camera
    const fov = 45;
    const aspect = window.innerWidth / window.innerHeight;
    const near = 0.1;
    const far = 1000;
    camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
    camera.position.z = 50;

    // 3. Renderer (connecting to HTML Canvas)
    const canvas = document.getElementById("background-canvas");
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas, 
        alpha: true // Allows the CSS background to show through
    });
    renderer.setSize(window.innerWidth, window.innerHeight);

    // 4. Create Particles
    createParticles();

    // 5. Animation Loop
    animate();
}

function createParticles() {
    // Geometry
    const geometry = new THREE.BufferGeometry();
    const amount = 1000; // Number of stars/particles
    const positions = new Float32Array(amount * 3);

    for (let i = 0; i < amount * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 200;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Material
    const material = new THREE.PointsMaterial({
        size: 0.5,
        color: 0xffffff,
        transparent: true,
        opacity: 0.8
    });

    // Add particles to scene
    particles = new THREE.Points(geometry, material);
    scene.add(particles);
}

function animate() {
    requestAnimationFrame(animate);
    
    // Slowly rotate the stars
    particles.rotation.y += 0.0005;
    particles.rotation.x += 0.0002;

    renderer.render(scene, camera);
}

// Handle Window Resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start the application
window.addEventListener('DOMContentLoaded', () => {
    initThreeJS();
});