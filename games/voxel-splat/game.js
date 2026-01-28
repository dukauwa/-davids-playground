/* ============================================
   VOXEL SPLAT
   Smash procedural voxel sculptures against the clock
   ============================================ */

(function () {
  // ---- Setup ----
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x0a0a0f);
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 2, 8);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0x404060, 0.6));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
  dirLight.position.set(5, 8, 5);
  scene.add(dirLight);
  const pointLight = new THREE.PointLight(0xff2d7b, 0.5, 20);
  pointLight.position.set(-3, 3, 3);
  scene.add(pointLight);

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  // ---- State ----
  let voxels = [];
  let particles = [];
  let score = 0;
  let combo = 0;
  let comboTimer = 0;
  let round = 1;
  let timeLeft = 15;
  let gameState = 'menu'; // menu | playing | roundEnd | gameOver
  let totalVoxels = 0;

  // ---- Voxel Colors per Round ----
  const palettes = [
    [0xff2d7b, 0xff5599, 0xff88bb, 0xcc2266],
    [0x00f0ff, 0x00bbcc, 0x0088aa, 0x33ffff],
    [0x39ff14, 0x66ff44, 0x22cc00, 0x88ff66],
    [0xffe600, 0xffcc00, 0xff9900, 0xffff66],
    [0xb026ff, 0xcc55ff, 0x8800cc, 0xdd88ff],
  ];

  // ---- UI ----
  const ui = document.getElementById('game-ui');

  function buildUI() {
    ui.innerHTML = `
      <div class="hud-score" id="score">SCORE: 0</div>
      <div class="hud-timer" id="timer-area">
        <div id="timer-text">15.0</div>
        <div class="hud-timer-bar"><div class="hud-timer-bar-fill" id="timer-bar"></div></div>
      </div>
      <div id="round-text" style="position:absolute;top:60px;left:50%;transform:translateX(-50%);font-family:var(--pixel-font);font-size:10px;color:var(--neon-cyan);opacity:0;">ROUND ${round}</div>
      <div class="combo-text" id="combo-text"></div>
      <div id="voxel-count" style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);font-family:var(--pixel-font);font-size:9px;color:var(--text-dim);"></div>
    `;
  }

  function showMenu() {
    gameState = 'menu';
    ui.innerHTML = `
      <div class="game-modal" id="menu">
        <h1 style="color:var(--neon-pink)">VOXEL SPLAT</h1>
        <p>SMASH THE VOXEL SCULPTURES<br>BEFORE TIME RUNS OUT!<br><br>CLICK VOXELS TO DESTROY THEM.<br>CHAIN HITS FOR COMBO BONUS.</p>
        <button class="play-btn" id="start-btn">START SMASHING</button>
      </div>
    `;
    document.getElementById('start-btn').addEventListener('click', startGame);
  }

  function showRoundEnd() {
    gameState = 'roundEnd';
    ui.innerHTML = `
      <div class="game-modal" id="round-end">
        <h1 style="color:var(--neon-green)">ROUND ${round} CLEARED!</h1>
        <p>SCORE: ${score}</p>
        <button class="play-btn" id="next-btn">NEXT ROUND</button>
      </div>
    `;
    gsap.from('#round-end h1', { scale: 0, duration: 0.5, ease: 'back.out(2)' });
    document.getElementById('next-btn').addEventListener('click', () => {
      round++;
      startRound();
    });
  }

  function showGameOver() {
    gameState = 'gameOver';
    ui.innerHTML = `
      <div class="game-modal" id="game-over">
        <h1 style="color:var(--neon-pink)">TIME'S UP!</h1>
        <p>ROUND: ${round}<br>FINAL SCORE: ${score}</p>
        <button class="play-btn" id="retry-btn">TRY AGAIN</button>
      </div>
    `;
    gsap.from('#game-over h1', { scale: 0, rotation: 10, duration: 0.6, ease: 'back.out(2)' });
    document.getElementById('retry-btn').addEventListener('click', () => {
      round = 1;
      score = 0;
      startGame();
    });
  }

  // ---- Sculpture Generation ----
  function generateSculpture() {
    // Clear old
    voxels.forEach(v => scene.remove(v));
    voxels = [];

    const palette = palettes[(round - 1) % palettes.length];
    const size = Math.min(2 + round, 5); // grid radius grows
    const voxelSize = 0.45;
    const geo = new THREE.BoxGeometry(voxelSize * 0.92, voxelSize * 0.92, voxelSize * 0.92);

    // Generate shape using noise-like pattern
    const shape = round % 3; // 0=sphere, 1=pyramid, 2=cross
    for (let x = -size; x <= size; x++) {
      for (let y = -size; y <= size; y++) {
        for (let z = -size; z <= size; z++) {
          let include = false;
          const dist = Math.sqrt(x * x + y * y + z * z);

          if (shape === 0) {
            include = dist <= size * 0.8 && Math.random() > 0.15;
          } else if (shape === 1) {
            include = Math.abs(x) + Math.abs(z) <= size - y && y >= -size * 0.5 && y <= size && Math.random() > 0.1;
          } else {
            include = (Math.abs(x) <= 1 || Math.abs(y) <= 1 || Math.abs(z) <= 1) && dist <= size && Math.random() > 0.1;
          }

          if (include) {
            const mat = new THREE.MeshPhongMaterial({
              color: palette[Math.floor(Math.random() * palette.length)],
              shininess: 60
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(x * voxelSize, y * voxelSize, z * voxelSize);
            scene.add(mesh);
            voxels.push(mesh);
          }
        }
      }
    }

    totalVoxels = voxels.length;

    // Entrance animation
    voxels.forEach((v, i) => {
      const target = v.position.clone();
      v.position.set(
        target.x + (Math.random() - 0.5) * 10,
        target.y + Math.random() * 8 + 5,
        target.z + (Math.random() - 0.5) * 10
      );
      v.scale.setScalar(0);
      gsap.to(v.position, { x: target.x, y: target.y, z: target.z, duration: 0.8, delay: i * 0.003, ease: 'back.out(1.2)' });
      gsap.to(v.scale, { x: 1, y: 1, z: 1, duration: 0.5, delay: i * 0.003, ease: 'back.out(2)' });
    });
  }

  // ---- Game Flow ----
  function startGame() {
    score = 0;
    combo = 0;
    round = 1;
    startRound();
  }

  function startRound() {
    gameState = 'playing';
    timeLeft = Math.max(10, 16 - round * 0.5); // gets harder
    combo = 0;
    buildUI();
    generateSculpture();

    gsap.from('#round-text', { opacity: 0, y: -20, duration: 0.4 });
    gsap.to('#round-text', { opacity: 1, duration: 0.4 });
    gsap.to('#round-text', { opacity: 0, delay: 1.5, duration: 0.4 });
  }

  // ---- Click / Smash ----
  function onPointerDown(e) {
    if (gameState !== 'playing') return;

    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(voxels);
    if (hits.length === 0) {
      combo = 0;
      return;
    }

    const hit = hits[0];
    const voxel = hit.object;
    const pos = voxel.position.clone();
    const color = voxel.material.color.getHex();

    // Remove voxel
    scene.remove(voxel);
    voxels.splice(voxels.indexOf(voxel), 1);

    // Combo
    combo++;
    comboTimer = 0.8;
    const multiplier = Math.min(combo, 10);
    const points = 10 * multiplier;
    score += points;

    // Update UI
    const scoreEl = document.getElementById('score');
    if (scoreEl) scoreEl.textContent = `SCORE: ${score}`;
    const countEl = document.getElementById('voxel-count');
    if (countEl) countEl.textContent = `${voxels.length} / ${totalVoxels} REMAINING`;

    // Effects
    RetroFX.shake(camera, 0.08 + combo * 0.02, 0.15);
    RetroFX.floatingText(`+${points}`, e.clientX, e.clientY, { color: '#ffe600', size: 12 + combo });

    if (combo >= 3) {
      const comboEl = document.getElementById('combo-text');
      if (comboEl) {
        comboEl.textContent = `${combo}x COMBO!`;
        gsap.fromTo(comboEl, { opacity: 1, scale: 1.5 }, { opacity: 0, scale: 0.8, duration: 0.6, ease: 'power2.out' });
      }
    }

    if (combo % 5 === 0 && combo > 0) RetroFX.screenFlash(0.1);

    // Particles
    const burst = RetroFX.particleBurst(pos, { count: 8 + combo * 2, color, speed: 3 + combo * 0.3, size: 0.06 });
    burst.forEach(p => { scene.add(p); particles.push(p); });

    // Smash neighbors slightly
    voxels.forEach(v => {
      const dist = v.position.distanceTo(pos);
      if (dist < 1.2) {
        const dir = v.position.clone().sub(pos).normalize().multiplyScalar(0.05);
        gsap.to(v.position, { x: v.position.x + dir.x, y: v.position.y + dir.y, z: v.position.z + dir.z, duration: 0.15, ease: 'power2.out' });
      }
    });

    // Win check
    if (voxels.length === 0) {
      score += Math.floor(timeLeft * 50); // time bonus
      showRoundEnd();
    }
  }

  renderer.domElement.addEventListener('pointerdown', onPointerDown);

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

    // Timer
    if (gameState === 'playing') {
      timeLeft -= dt;
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 0;

      const timerText = document.getElementById('timer-text');
      const timerBar = document.getElementById('timer-bar');
      if (timerText) timerText.textContent = Math.max(0, timeLeft).toFixed(1);
      if (timerBar) timerBar.style.transform = `scaleX(${Math.max(0, timeLeft / 15)})`;

      if (timeLeft <= 0) showGameOver();

      // Gentle auto-rotate sculpture
      voxels.forEach(v => {
        v.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.002);
      });
    }

    // Particles
    const dead = RetroFX.updateParticles(particles, dt);
    dead.forEach(p => {
      scene.remove(p);
      particles.splice(particles.indexOf(p), 1);
    });

    renderer.render(scene, camera);
  }

  showMenu();
  animate();
})();
