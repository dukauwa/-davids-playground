/* ============================================
   PIXEL FOSSIL
   Excavate rock to discover hidden pixel creatures
   ============================================ */

(function () {
  // ---- Creature Templates (pixel art as 2D arrays) ----
  // 1 = body, 2 = eye, 3 = accent, 0 = empty
  const creatureTemplates = [
    { name: 'SNAPPY', pixels: [
      [0,0,1,0,0,0,1,0,0],
      [0,1,2,1,1,1,2,1,0],
      [0,1,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1,1],
      [0,1,3,1,1,1,3,1,0],
      [0,0,1,0,0,0,1,0,0],
      [0,0,1,0,0,0,1,0,0],
    ]},
    { name: 'FLAPPER', pixels: [
      [0,0,0,1,1,1,0,0,0],
      [0,0,1,2,1,2,1,0,0],
      [0,1,1,1,1,1,1,1,0],
      [1,3,1,1,1,1,1,3,1],
      [1,3,1,1,1,1,1,3,1],
      [0,0,0,1,0,1,0,0,0],
    ]},
    { name: 'BLOBBO', pixels: [
      [0,0,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,0],
      [1,1,2,1,1,2,1,1],
      [1,1,1,1,1,1,1,1],
      [1,1,3,3,3,3,1,1],
      [0,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,0,0],
    ]},
    { name: 'SPIKEZ', pixels: [
      [1,0,0,1,0,0,1],
      [0,1,0,1,0,1,0],
      [0,1,1,1,1,1,0],
      [1,1,2,1,2,1,1],
      [1,1,1,3,1,1,1],
      [0,1,1,1,1,1,0],
      [0,0,1,0,1,0,0],
    ]},
    { name: 'SQUISH', pixels: [
      [0,1,1,1,1,1,0],
      [1,1,2,1,2,1,1],
      [1,1,1,1,1,1,1],
      [1,3,1,1,1,3,1],
      [0,1,1,1,1,1,0],
    ]},
  ];

  const creatureColors = [
    { body: 0xff2d7b, eye: 0xffffff, accent: 0xffcc00 },
    { body: 0x00f0ff, eye: 0xff2d7b, accent: 0x39ff14 },
    { body: 0x39ff14, eye: 0xffffff, accent: 0xff6b2b },
    { body: 0xffe600, eye: 0x0a0a0f, accent: 0xb026ff },
    { body: 0xb026ff, eye: 0x00f0ff, accent: 0xff2d7b },
  ];

  // ---- Setup ----
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x0a0a0f);
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 12);

  scene.add(new THREE.AmbientLight(0x505060, 0.7));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(3, 5, 8);
  scene.add(dirLight);

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  // ---- State ----
  let rockVoxels = [];   // meshes for rock layer
  let fossilVoxels = [];  // meshes for fossil pixels
  let tool = 'chisel';    // chisel | brush | dynamite
  let damage = 0;
  let maxDamage = 0;
  let revealed = 0;
  let totalFossil = 0;
  let gameState = 'menu'; // menu | digging | reveal | collection
  let collection = [];
  let currentCreature = null;

  const VOXEL_SIZE = 0.42;
  const voxelGeo = new THREE.BoxGeometry(VOXEL_SIZE * 0.95, VOXEL_SIZE * 0.95, VOXEL_SIZE * 0.95);

  // ---- Generate Level ----
  function generateLevel() {
    // Clear
    rockVoxels.forEach(v => scene.remove(v));
    fossilVoxels.forEach(v => scene.remove(v));
    rockVoxels = [];
    fossilVoxels = [];
    damage = 0;
    revealed = 0;

    // Pick random creature and color
    const tmpl = creatureTemplates[Math.floor(Math.random() * creatureTemplates.length)];
    const colorSet = creatureColors[Math.floor(Math.random() * creatureColors.length)];
    currentCreature = tmpl.name;

    const rows = tmpl.pixels.length;
    const cols = tmpl.pixels[0].length;
    const gridW = cols + 4; // extra rock around fossil
    const gridH = rows + 4;
    const offsetX = -(gridW * VOXEL_SIZE) / 2;
    const offsetY = -(gridH * VOXEL_SIZE) / 2;
    totalFossil = 0;

    // Build fossil layer (behind rock)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const val = tmpl.pixels[r][c];
        if (val === 0) continue;
        totalFossil++;
        const color = val === 1 ? colorSet.body : val === 2 ? colorSet.eye : colorSet.accent;
        const mat = new THREE.MeshPhongMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.15) });
        const mesh = new THREE.Mesh(voxelGeo, mat);
        mesh.position.set(
          offsetX + (c + 2) * VOXEL_SIZE,
          offsetY + (gridH - r - 3) * VOXEL_SIZE,
          -VOXEL_SIZE * 0.5
        );
        mesh.userData = { type: 'fossil', revealed: false };
        mesh.visible = false; // hidden under rock
        scene.add(mesh);
        fossilVoxels.push(mesh);
      }
    }

    maxDamage = Math.floor(totalFossil * 0.2);

    // Build rock layer (on top)
    const rockColors = [0x555555, 0x4a4a4a, 0x606060, 0x3d3d3d];
    for (let r = 0; r < gridH; r++) {
      for (let c = 0; c < gridW; c++) {
        const mat = new THREE.MeshPhongMaterial({ color: rockColors[Math.floor(Math.random() * rockColors.length)] });
        const mesh = new THREE.Mesh(voxelGeo, mat);
        mesh.position.set(
          offsetX + c * VOXEL_SIZE,
          offsetY + (gridH - r - 1) * VOXEL_SIZE,
          0
        );
        mesh.userData = { type: 'rock', gridR: r, gridC: c };
        scene.add(mesh);
        rockVoxels.push(mesh);
      }
    }

    updateHUD();
  }

  // ---- Tools ----
  function chiselHit(hitMesh) {
    removeRock(hitMesh);
  }

  function brushHit(hitMesh) {
    // Reveals without removing — makes fossil glow through
    const pos = hitMesh.position;
    fossilVoxels.forEach(fv => {
      if (!fv.userData.revealed && fv.position.distanceTo(pos) < VOXEL_SIZE * 2) {
        fv.material.emissive.multiplyScalar(2);
      }
    });
    // Also removes rock
    removeRock(hitMesh);
  }

  function dynamiteHit(hitMesh) {
    RetroFX.shake(camera, 0.3, 0.4);
    RetroFX.screenFlash(0.15);

    const center = hitMesh.position.clone();
    const radius = VOXEL_SIZE * 3;

    // Blast all rock in radius
    const toRemove = rockVoxels.filter(v => v.position.distanceTo(center) < radius);
    toRemove.forEach(v => removeRock(v, true));
  }

  function removeRock(mesh, isBlast = false) {
    const idx = rockVoxels.indexOf(mesh);
    if (idx === -1) return;
    rockVoxels.splice(idx, 1);

    // Check if a fossil is behind this position
    const pos = mesh.position;
    fossilVoxels.forEach(fv => {
      if (!fv.userData.revealed &&
          Math.abs(fv.position.x - pos.x) < VOXEL_SIZE * 0.6 &&
          Math.abs(fv.position.y - pos.y) < VOXEL_SIZE * 0.6) {
        if (isBlast && Math.random() > 0.5) {
          // Dynamite can damage fossil!
          damageFossil(fv);
        } else {
          fv.visible = true;
          fv.userData.revealed = true;
          revealed++;
          gsap.from(fv.scale, { x: 0, y: 0, z: 0, duration: 0.3, ease: 'back.out(2)' });
        }
      }
    });

    // Fragment effect
    const burst = RetroFX.particleBurst(pos, { count: 4, color: 0x555555, speed: 2, size: 0.04, lifetime: 0.4 });
    burst.forEach(p => scene.add(p));
    particles.push(...burst);

    scene.remove(mesh);
    updateHUD();

    // Check win
    if (revealed >= totalFossil) {
      setTimeout(() => revealCreature(), 500);
    }
  }

  function damageFossil(fv) {
    damage++;
    fv.material.color.set(0x333333);
    fv.material.emissive.set(0x110000);
    fv.visible = true;
    fv.userData.revealed = true;
    revealed++;
    RetroFX.floatingText('CRACK!', window.innerWidth / 2, window.innerHeight / 2, { color: '#ff2d7b', size: 14 });

    if (damage >= maxDamage) {
      gameState = 'menu';
      showResult(false);
    }
    updateHUD();
  }

  let particles = [];

  // ---- Reveal Animation ----
  function revealCreature() {
    gameState = 'reveal';
    const success = damage < maxDamage;
    if (success && !collection.includes(currentCreature)) {
      collection.push(currentCreature);
    }

    // Animate fossil voxels lifting off
    fossilVoxels.forEach((fv, i) => {
      gsap.to(fv.position, {
        z: 1.5,
        duration: 0.6,
        delay: i * 0.02,
        ease: 'back.out(1.5)'
      });
      gsap.to(fv.rotation, {
        z: (Math.random() - 0.5) * 0.2,
        duration: 0.5,
        delay: i * 0.02,
      });
    });

    setTimeout(() => showResult(success), 1200);
  }

  function showResult(success) {
    gameState = 'menu';
    const ui = document.getElementById('game-ui');
    ui.innerHTML = `
      <div class="game-modal">
        <h1 style="color:${success ? 'var(--neon-green)' : 'var(--neon-pink)'}">
          ${success ? `${currentCreature} DISCOVERED!` : 'FOSSIL DESTROYED!'}
        </h1>
        <p>${success ? `Added to collection! (${collection.length}/${creatureTemplates.length})` : 'Too much damage. Try again!'}</p>
        <button class="play-btn" id="next-btn">DIG AGAIN</button>
      </div>
    `;
    document.getElementById('next-btn').addEventListener('click', startDigging);
  }

  function showMenu() {
    gameState = 'menu';
    const ui = document.getElementById('game-ui');
    ui.innerHTML = `
      <div class="game-modal">
        <h1 style="color:var(--neon-yellow)">PIXEL FOSSIL</h1>
        <p>CHIP AWAY ROCK TO UNCOVER HIDDEN PIXEL CREATURES!<br><br>
        CHISEL: PRECISE REMOVAL<br>
        BRUSH: REVEALS NEARBY FOSSILS<br>
        DYNAMITE: BIG BLAST (RISKY!)<br><br>
        DON'T DAMAGE MORE THAN 20% OF THE FOSSIL!</p>
        <button class="play-btn" id="start-btn">START DIGGING</button>
      </div>
    `;
    document.getElementById('start-btn').addEventListener('click', startDigging);
  }

  function startDigging() {
    gameState = 'digging';
    tool = 'chisel';
    generateLevel();
    buildDigUI();
  }

  function buildDigUI() {
    const ui = document.getElementById('game-ui');
    ui.innerHTML = `
      <div id="hud-bar" style="position:absolute;top:70px;left:50%;transform:translateX(-50%);display:flex;gap:10px;pointer-events:auto;">
        <button class="back-btn tool-btn active" data-tool="chisel" style="position:static;color:var(--neon-cyan);border-color:var(--neon-cyan);">⛏ CHISEL</button>
        <button class="back-btn tool-btn" data-tool="brush" style="position:static;color:var(--neon-green);border-color:var(--neon-green);">🖌 BRUSH</button>
        <button class="back-btn tool-btn" data-tool="dynamite" style="position:static;color:var(--neon-orange);border-color:var(--neon-orange);">💥 TNT</button>
      </div>
      <div id="status" style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);font-family:var(--pixel-font);font-size:9px;color:var(--text-dim);text-align:center;"></div>
      <div id="damage-bar" style="position:absolute;top:110px;left:50%;transform:translateX(-50%);width:200px;">
        <div style="font-family:var(--pixel-font);font-size:7px;color:var(--neon-pink);margin-bottom:4px;">DAMAGE</div>
        <div style="width:100%;height:6px;background:rgba(255,45,123,0.15);border:1px solid var(--neon-pink);">
          <div id="dmg-fill" style="height:100%;background:var(--neon-pink);width:0%;transition:width 0.3s;"></div>
        </div>
      </div>
    `;

    document.querySelectorAll('.tool-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        tool = btn.dataset.tool;
        document.querySelectorAll('.tool-btn').forEach(b => b.style.background = 'transparent');
        btn.style.background = 'rgba(255,255,255,0.1)';
      });
    });
  }

  function updateHUD() {
    const status = document.getElementById('status');
    if (status) status.textContent = `REVEALED: ${revealed}/${totalFossil}  ·  COLLECTION: ${collection.length}/${creatureTemplates.length}`;
    const dmg = document.getElementById('dmg-fill');
    if (dmg) dmg.style.width = `${(damage / maxDamage) * 100}%`;
  }

  // ---- Click ----
  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (gameState !== 'digging') return;

    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    const hits = raycaster.intersectObjects(rockVoxels);
    if (hits.length === 0) return;

    if (tool === 'chisel') chiselHit(hits[0].object);
    else if (tool === 'brush') brushHit(hits[0].object);
    else if (tool === 'dynamite') dynamiteHit(hits[0].object);
  });

  // ---- Resize ----
  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  // ---- Animate ----
  let lastTime = performance.now();
  function animate() {
    requestAnimationFrame(animate);
    const now = performance.now();
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    // Particles
    const dead = RetroFX.updateParticles(particles, dt);
    dead.forEach(p => { scene.remove(p); particles.splice(particles.indexOf(p), 1); });

    renderer.render(scene, camera);
  }

  showMenu();
  animate();
})();
