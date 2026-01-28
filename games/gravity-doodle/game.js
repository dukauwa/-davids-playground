/* ============================================
   GRAVITY DOODLE
   Draw ribbons that orbit a tiny planet
   ============================================ */

(function () {
  // ---- Setup ----
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x05050a);
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 12);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0x303050, 0.8));
  const pointLight = new THREE.PointLight(0xb026ff, 1.2, 30);
  pointLight.position.set(0, 0, 0);
  scene.add(pointLight);

  // ---- Planet ----
  const planetGeo = new THREE.IcosahedronGeometry(0.6, 1);
  const planetMat = new THREE.MeshPhongMaterial({
    color: 0x8800cc,
    emissive: 0x440066,
    shininess: 80
  });
  const planet = new THREE.Mesh(planetGeo, planetMat);
  scene.add(planet);

  // Glow ring
  const glowGeo = new THREE.RingGeometry(0.7, 1.0, 32);
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xb026ff, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  scene.add(glow);

  // ---- Color Palette ----
  const colors = [
    new THREE.Color(0xff2d7b),
    new THREE.Color(0x00f0ff),
    new THREE.Color(0x39ff14),
    new THREE.Color(0xffe600),
    new THREE.Color(0xb026ff),
    new THREE.Color(0xff6b2b),
  ];
  let colorIndex = 0;

  // ---- Ribbons (orbiting tubes) ----
  const ribbons = []; // { mesh, points[], velocities[] }
  const GRAVITY_STRENGTH = 3.0;
  const MAX_RIBBONS = 30;

  // ---- Drawing State ----
  let isDrawing = false;
  let currentPoints = [];
  let currentLine = null;
  const drawPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  function screenToWorld(e) {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const target = new THREE.Vector3();
    raycaster.ray.intersectPlane(drawPlane, target);
    return target;
  }

  // ---- Pointer Events ----
  renderer.domElement.addEventListener('pointerdown', (e) => {
    // Check if clicking planet
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(planet);
    if (hits.length > 0) {
      pulseGravity();
      return;
    }

    isDrawing = true;
    currentPoints = [];
    const pt = screenToWorld(e);
    if (pt) currentPoints.push(pt);

    // Create live preview line
    const geo = new THREE.BufferGeometry();
    const mat = new THREE.LineBasicMaterial({ color: colors[colorIndex % colors.length], linewidth: 2 });
    currentLine = new THREE.Line(geo, mat);
    scene.add(currentLine);
  });

  renderer.domElement.addEventListener('pointermove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (!isDrawing) return;
    const pt = screenToWorld(e);
    if (!pt) return;

    // Min distance between points
    if (currentPoints.length > 0 && pt.distanceTo(currentPoints[currentPoints.length - 1]) < 0.15) return;
    currentPoints.push(pt);

    // Update preview line
    if (currentLine && currentPoints.length >= 2) {
      const geo = new THREE.BufferGeometry().setFromPoints(currentPoints);
      currentLine.geometry.dispose();
      currentLine.geometry = geo;
    }
  });

  renderer.domElement.addEventListener('pointerup', () => {
    if (!isDrawing) return;
    isDrawing = false;

    // Remove preview line
    if (currentLine) {
      scene.remove(currentLine);
      currentLine.geometry.dispose();
      currentLine = null;
    }

    if (currentPoints.length < 3) return;

    // Create ribbon tube
    createRibbon(currentPoints);
    colorIndex++;
  });

  function createRibbon(points) {
    if (ribbons.length >= MAX_RIBBONS) {
      const old = ribbons.shift();
      scene.remove(old.mesh);
      old.mesh.geometry.dispose();
    }

    const color = colors[colorIndex % colors.length];
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, points.length * 3, 0.06, 6, false);
    const mat = new THREE.MeshPhongMaterial({
      color,
      emissive: color.clone().multiplyScalar(0.3),
      transparent: true,
      opacity: 0.85,
      shininess: 100
    });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    // Each control point gets a velocity for orbiting
    const velocities = points.map(p => {
      const toCenter = new THREE.Vector3().sub(p).normalize();
      const tangent = new THREE.Vector3(-toCenter.y, toCenter.x, toCenter.z * 0.2).normalize().multiplyScalar(1.5 + Math.random());
      return tangent;
    });

    const ribbon = { mesh, points: points.map(p => p.clone()), velocities, color, age: 0 };
    ribbons.push(ribbon);

    // Entrance animation
    gsap.from(mesh.scale, { x: 0, y: 0, z: 0, duration: 0.4, ease: 'back.out(2)' });
  }

  // ---- Gravity Pulse ----
  function pulseGravity() {
    RetroFX.screenFlash(0.1);
    RetroFX.shake(camera, 0.15, 0.3);

    // Expand glow ring
    gsap.to(glow.scale, { x: 8, y: 8, z: 8, duration: 0.6, ease: 'power4.out' });
    gsap.to(glow.material, { opacity: 0.4, duration: 0.15, yoyo: true, repeat: 1 });
    gsap.to(glow.scale, { x: 1, y: 1, z: 1, duration: 1, delay: 0.3, ease: 'power2.in' });

    // Fling ribbons outward
    ribbons.forEach(r => {
      r.velocities.forEach(v => {
        v.multiplyScalar(-2);
      });
    });

    // Pulse planet
    gsap.to(planet.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' });
  }

  // ---- UI ----
  const ui = document.getElementById('game-ui');
  ui.innerHTML = `
    <div style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);font-family:var(--pixel-font);font-size:8px;color:var(--text-dim);text-align:center;pointer-events:auto;">
      DRAW TO CREATE ORBITING RIBBONS &nbsp;·&nbsp; CLICK THE PLANET TO PULSE
    </div>
    <button id="clear-btn" style="position:absolute;bottom:20px;right:20px;pointer-events:auto;" class="back-btn">CLEAR</button>
  `;
  document.getElementById('clear-btn').addEventListener('click', () => {
    ribbons.forEach(r => { scene.remove(r.mesh); r.mesh.geometry.dispose(); });
    ribbons.length = 0;
  });

  // ---- Resize ----
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  // ---- Animation Loop ----
  let lastTime = performance.now();
  function animate() {
    requestAnimationFrame(animate);
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // Rotate planet gently
    planet.rotation.y += dt * 0.3;
    glow.rotation.z += dt * 0.1;

    // Update ribbons with gravity
    ribbons.forEach(r => {
      r.age += dt;
      let moved = false;
      for (let i = 0; i < r.points.length; i++) {
        const p = r.points[i];
        const v = r.velocities[i];

        // Gravity toward center
        const toCenter = new THREE.Vector3(0, 0, 0).sub(p);
        const dist = toCenter.length();
        if (dist > 0.8) {
          const force = toCenter.normalize().multiplyScalar(GRAVITY_STRENGTH / (dist * dist + 0.5));
          v.add(force.multiplyScalar(dt));
        } else {
          // Repel if too close
          const repel = p.clone().normalize().multiplyScalar(0.5 * dt);
          v.add(repel);
        }

        // Damping
        v.multiplyScalar(0.999);
        p.add(v.clone().multiplyScalar(dt));
        moved = true;
      }

      // Rebuild tube geometry
      if (moved && r.points.length >= 2) {
        const curve = new THREE.CatmullRomCurve3(r.points);
        const newGeo = new THREE.TubeGeometry(curve, r.points.length * 3, 0.06, 6, false);
        r.mesh.geometry.dispose();
        r.mesh.geometry = newGeo;
      }

      // Fade old ribbons
      if (r.age > 20) {
        r.mesh.material.opacity = Math.max(0, 0.85 - (r.age - 20) * 0.05);
      }
    });

    // Remove dead ribbons
    for (let i = ribbons.length - 1; i >= 0; i--) {
      if (ribbons[i].mesh.material.opacity <= 0) {
        scene.remove(ribbons[i].mesh);
        ribbons[i].mesh.geometry.dispose();
        ribbons.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  }
  animate();
})();
