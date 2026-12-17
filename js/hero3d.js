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
  scene.add(group);

  /* ----- Particle sphere ----- */
  const count = density;
  const positions = new Float32Array(count * 3);
  const radius = 3.2;

  for (let i = 0; i < count; i++) {
    // Random point on/in a sphere
    const phi = Math.acos(2 * Math.random() - 1);
    const theta = Math.random() * Math.PI * 2;
    const r = radius * (0.75 + Math.random() * 0.25);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: 0x00e5ff,
    size: 0.045,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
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
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(lGeo, lMat);
  group.add(lines);

  /* ----- Wireframe icosahedron core ----- */
  const ico = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.5, 1),
    new THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    })
  );
  group.add(ico);

  const icoInner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.9, 0),
    new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    })
  );
  group.add(icoInner);

  /* ----- Small floating shapes ----- */
  const floaters = [];
  const shapes = [
    new THREE.TorusGeometry(0.3, 0.09, 12, 28),
    new THREE.OctahedronGeometry(0.28),
    new THREE.TetrahedronGeometry(0.3),
    new THREE.BoxGeometry(0.32, 0.32, 0.32),
  ];
  const shapeColors = [0x00e5ff, 0x7c3aed, 0xff3bd4, 0x00e5ff];

  shapes.forEach((geo, i) => {
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: shapeColors[i],
        wireframe: true,
        transparent: true,
        opacity: 0.5,
      })
    );
    mesh.position.set(
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 6,
      (Math.random() - 0.5) * 4 - 1
    );
    mesh.userData.speed = 0.2 + Math.random() * 0.4;
    mesh.userData.offset = Math.random() * Math.PI * 2;
    floaters.push(mesh);
    group.add(mesh);
  });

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

    ico.rotation.x = t * 0.15;
    ico.rotation.y = -t * 0.1;
    icoInner.rotation.x = -t * 0.2;
    icoInner.rotation.y = t * 0.14;

    floaters.forEach((m) => {
      m.rotation.x = t * m.userData.speed;
      m.rotation.y = t * m.userData.speed * 1.3;
      m.position.y += Math.sin(t + m.userData.offset) * 0.0018;
    });

    renderer.render(scene, camera);
  }
  animate();

  /* ----- Resize ----- */
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
