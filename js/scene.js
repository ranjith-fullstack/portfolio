/* ==========================================================================
   RANJITH.SYS — 3D "GATE" scene (Three.js)
   Wireframe icosahedron gate · mana particles · orbit rings · mouse parallax
   Falls back to the CSS portal glow if WebGL / CDN is unavailable.
   ========================================================================== */

const canvas = document.getElementById("gateCanvas");
const hero = document.getElementById("home");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

async function initGate() {
  if (!canvas || !hero) return;

  const THREE = await import("three");

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  // opaque clear colour identical to the page background — avoids alpha-compositing
  // artifacts on GPU-accelerated captures while looking exactly the same
  renderer.setClearColor(0x04070f, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04070f, 0.045);

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 140);
  camera.position.set(0, 0.4, 9.4);

  /* ---- gate group ---- */
  const gate = new THREE.Group();

  // outer wireframe shell
  const shellGeo = new THREE.IcosahedronGeometry(2.5, 1);
  const shell = new THREE.LineSegments(
    new THREE.WireframeGeometry(shellGeo),
    new THREE.LineBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: 0.5 })
  );
  gate.add(shell);

  // dark inner solid + violet edges
  const innerGeo = new THREE.IcosahedronGeometry(1.55, 0);
  const inner = new THREE.Mesh(
    innerGeo,
    new THREE.MeshBasicMaterial({ color: 0x0a1730, transparent: true, opacity: 0.78 })
  );
  gate.add(inner);

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(innerGeo),
    new THREE.LineBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.95 })
  );
  gate.add(edges);

  // glowing core
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.52, 0),
    new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.95 })
  );
  gate.add(core);

  // orbit rings
  const ringMatA = new THREE.MeshBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: 0.75 });
  const ringMatB = new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.7 });
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.015, 6, 180), ringMatA);
  ringA.rotation.x = Math.PI / 2.15;
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(3.95, 0.012, 6, 180), ringMatB);
  ringB.rotation.x = Math.PI / 2.6;
  ringB.rotation.y = 0.7;
  gate.add(ringA, ringB);

  // small satellite shards
  const shardMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.85 });
  const shards = [];
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.14, 0), shardMat);
    const angle = (i / 5) * Math.PI * 2;
    s.userData = { angle, radius: 3.6 + (i % 2) * 0.5, speed: 0.25 + i * 0.04, y: (i % 3) * 0.6 - 0.6 };
    shards.push(s);
    gate.add(s);
  }

  scene.add(gate);

  /* ---- mana particle field ---- */
  const COUNT = 1300;
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const cCyan = new THREE.Color(0x35e0ff);
  const cViolet = new THREE.Color(0x8b5cf6);
  const cWhite = new THREE.Color(0xe9f7ff);

  for (let i = 0; i < COUNT; i++) {
    const r = 5.5 + Math.random() * 8;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.62;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 2;

    const pick = Math.random();
    const c = pick > 0.82 ? cWhite : pick > 0.55 ? cViolet : cCyan;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.075,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(particles);

  /* ---- system grid floor ---- */
  const grid = new THREE.GridHelper(70, 70, 0x1e6fa8, 0x0e2740);
  grid.position.y = -5.4;
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  scene.add(grid);

  /* ---- layout / resize ---- */
  function resize() {
    const rect = hero.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    // keep the gate on the right on desktop, centred behind text on mobile
    gate.position.x = w > 1024 ? 2.6 : 0;
    gate.position.y = w > 1024 ? 0 : 0.4;
    particles.position.x = gate.position.x * 0.5;
    grid.position.x = gate.position.x * 0.6;
  }
  resize();
  window.addEventListener("resize", resize);

  /* ---- pointer parallax ---- */
  let targetX = 0, targetY = 0, curX = 0, curY = 0;
  window.addEventListener(
    "pointermove",
    (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  /* ---- animation loop ---- */
  const clock = new THREE.Clock();
  let visible = true;

  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    if (visible) clock.getDelta();
  });

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;

    const t = clock.getElapsedTime();

    if (!reduced) {
      gate.rotation.y = t * 0.22;
      shell.rotation.x = t * 0.12;
      inner.rotation.y = -t * 0.35;
      edges.rotation.y = -t * 0.35;
      ringA.rotation.z = t * 0.5;
      ringB.rotation.z = -t * 0.36;

      const pulse = 1 + Math.sin(t * 2.4) * 0.12;
      core.scale.setScalar(pulse);
      core.material.opacity = 0.75 + Math.sin(t * 2.4) * 0.2;

      shards.forEach((s) => {
        const d = s.userData;
        const a = d.angle + t * d.speed;
        s.position.set(Math.cos(a) * d.radius, d.y + Math.sin(t + d.angle) * 0.3, Math.sin(a) * d.radius);
        s.rotation.x = t * 1.4;
        s.rotation.y = t * 1.1;
      });

      particles.rotation.y = t * 0.03;
      grid.position.z = ((t * 0.6) % 2) - 1;
    }

    curX += (targetX - curX) * 0.05;
    curY += (targetY - curY) * 0.05;
    camera.position.x = curX * 0.9;
    camera.position.y = 0.4 - curY * 0.6;
    camera.lookAt(gate.position.x * 0.35, 0, 0);

    renderer.render(scene, camera);
  }

  document.body.classList.add("has-3d");
  frame();
}

initGate().catch((err) => {
  // CDN / WebGL unavailable → CSS portal glow stays visible
  console.warn("[scene] 3D gate disabled:", err);
});
