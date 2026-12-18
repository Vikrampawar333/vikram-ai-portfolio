/* ============================================================
   HERO3D.JS — Three.js animated particle network background
   Particle sphere + connecting lines + wireframe icosahedron
   + floating shapes + mouse parallax. Works on every page.
   ============================================================ */

(function initHero3D() {
  const canvas = document.getElementById("bg3d");
  if (!canvas || typeof THREE === "undefined") return;

  const density = parseInt(canvas.dataset.density || "120", 10);

  /* ----- Renderer / Scene / Camera ----- */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 6;

  const group = new THREE.Group();
  group.position.x = window.innerWidth > 900 ? 1.85 : 0;
  scene.add(group);

  const isLightTheme = () => document.documentElement.getAttribute("data-theme") === "light";

  /* ----- Particle sphere ----- */
  const count = density;
  const positions = new Float32Array(count * 3);
  const radius = 2.9;

  for (let i = 0; i < count; i++) {
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * Math.PI * 2;
    const r = radius * (0.78 + Math.random() * 0.22);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x00e5ff,
    size: 0.05,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  /* ----- Connecting lines between nearby particles ----- */
  const linePositions = [];
  const threshold = 1.15;

  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const dx = positions[i * 3] - positions[j * 3];
      const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
      const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
      if (dx * dx + dy * dy + dz * dz < threshold * threshold) {
        linePositions.push(
          positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
          positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
        );
      }
    }
  }

  const lGeo = new THREE.BufferGeometry();
  lGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
  const lMat = new THREE.LineBasicMaterial({
    color: 0x7c3aed,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(lGeo, lMat);
  group.add(lines);

  /* ----- Sleek neural core + orbital rings ----- */
  const icoMat = new THREE.MeshBasicMaterial({
    color: 0x7c3aed,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), icoMat);
  group.add(ico);

  const icoInnerMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
  });
  const icoInner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0), icoInnerMat);
  group.add(icoInner);

  const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
  const ringMat2 = new THREE.MeshBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.22, side: THREE.DoubleSide });
  const ring1 = new THREE.Mesh(new THREE.RingGeometry(2.15, 2.18, 80), ringMat1);
  ring1.rotation.x = Math.PI / 2.6;
  ring1.rotation.y = 0.4;
  group.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.RingGeometry(2.5, 2.53, 80), ringMat2);
  ring2.rotation.x = -Math.PI / 3;
  ring2.rotation.y = -0.5;
  group.add(ring2);

  function syncThemeColors() {
    const light = isLightTheme();
    pMat.color.setHex(light ? 0x1b5e3f : 0x00e5ff);
    pMat.opacity = light ? 0.7 : 0.85;
    lMat.color.setHex(light ? 0x277952 : 0x7c3aed);
    lMat.opacity = light ? 0.14 : 0.16;
    icoMat.color.setHex(light ? 0x1b5e3f : 0x7c3aed);
    icoMat.opacity = light ? 0.14 : 0.22;
    icoInnerMat.color.setHex(light ? 0xd99b26 : 0x00e5ff);
    icoInnerMat.opacity = light ? 0.25 : 0.3;
    ringMat1.color.setHex(light ? 0x1b5e3f : 0x00e5ff);
    ringMat1.opacity = light ? 0.24 : 0.28;
    ringMat2.color.setHex(light ? 0xd99b26 : 0x7c3aed);
    ringMat2.opacity = light ? 0.24 : 0.22;
  }
  syncThemeColors();

  const observer = new MutationObserver(syncThemeColors);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  /* ----- Mouse parallax ----- */
  let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;

  window.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* ----- Animate ----- */
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    targetX += (mouseX - targetX) * 0.04;
    targetY += (mouseY - targetY) * 0.04;

    group.rotation.y = t * 0.08 + targetX * 0.35;
    group.rotation.x = targetY * 0.2;

    particles.rotation.y = t * 0.05;
    lines.rotation.y = t * 0.05;

    ico.rotation.x = t * 0.12;
    ico.rotation.y = -t * 0.08;
    icoInner.rotation.x = -t * 0.16;
    icoInner.rotation.y = t * 0.12;

    ring1.rotation.z = t * 0.18;
    ring2.rotation.z = -t * 0.14;

    renderer.render(scene, camera);
  }
  animate();

  /* ----- Resize ----- */
  window.addEventListener("resize", () => {
    group.position.x = window.innerWidth > 900 ? 1.85 : 0;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
