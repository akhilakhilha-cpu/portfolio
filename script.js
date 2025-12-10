// 3D background using Three.js
let scene, camera, renderer;
let stars = [];

function init3D() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;

    scene = new THREE.Scene();
    const width = window.innerWidth;
    const height = window.innerHeight;

    camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.z = 40;

    renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
    });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(width, height);

    // Soft blue/purple fog for depth
    scene.fog = new THREE.FogExp2(0x020617, 0.035);

    // Create a subtle glowing sphere in the middle
    const sphereGeometry = new THREE.SphereGeometry(6, 48, 48);
    const sphereMaterial = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0f172a,
        emissiveIntensity: 0.65,
        metalness: 0.1,
        roughness: 0.25,
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    scene.add(sphere);

    // Lights
    const ambientLight = new THREE.AmbientLight(0x93c5fd, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xa855f7, 1.4, 120);
    pointLight.position.set(15, 20, 10);
    scene.add(pointLight);

    // Star field
    const starGeometry = new THREE.SphereGeometry(0.18, 8, 8);
    const starMaterial = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    for (let i = 0; i < 180; i++) {
        const star = new THREE.Mesh(starGeometry, starMaterial);
        const [x, y, z] = [
            THREE.MathUtils.randFloatSpread(80),
            THREE.MathUtils.randFloatSpread(80),
            THREE.MathUtils.randFloatSpread(80),
        ];
        star.position.set(x, y, z);
        scene.add(star);
        stars.push(star);
    }

    // Mouse parallax
    let mouseX = 0,
        mouseY = 0;
    document.addEventListener("pointermove", (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    function animate() {
        requestAnimationFrame(animate);

        // Rotate sphere & stars slowly
        sphere.rotation.y += 0.003;

        stars.forEach((star) => {
            star.position.z += 0.05;
            if (star.position.z > 40) {
                star.position.z = -40;
            }
        });

        // Parallax camera movement
        camera.position.x += (mouseX * 5 - camera.position.x) * 0.04;
        camera.position.y += (mouseY * 3 - camera.position.y) * 0.04;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }

    animate();

    window.addEventListener("resize", () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    });
}

// IntersectionObserver for fade-in sections
function initScrollAnimations() {
    const sections = document.querySelectorAll(".fade-in");
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("in-view");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15 }
    );

    sections.forEach((section) => observer.observe(section));
}

// Smooth scrolling is handled by CSS (scroll-behavior: smooth) on modern browsers,
// but we'll ensure it for older ones.
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach((link) => {
        link.addEventListener("click", (e) => {
            const targetId = link.getAttribute("href").substring(1);
            const target = document.getElementById(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });
}

window.addEventListener("DOMContentLoaded", () => {
    initScrollAnimations();
    initSmoothScroll();
    if (window.THREE) {
        init3D();
    } else {
        console.warn("Three.js failed to load; 3D background disabled.");
    }
});
