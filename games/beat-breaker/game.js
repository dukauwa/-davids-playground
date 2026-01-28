/* ============================================
   BEAT BREAKER
   3D step sequencer — place blocks to make music
   ============================================ */

(function () {
  const GRID_W = 8; // columns (time steps)
  const GRID_D = 4; // rows (instruments)
  const CELL = 0.6;
  const GAP = 0.08;
  const STEP = CELL + GAP;

  // ---- Audio Context (Web Audio API) ----
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  }

  // Synth sounds per instrument row
  const instruments = [
    { name: 'KICK', color: 0xff2d7b, play: () => playDrum(60, 0.15, 'sine') },
    { name: 'SNARE', color: 0x00f0ff, play: () => playNoise(0.1) },
    { name: 'SYNTH', color: 0x39ff14, play: (pitch) => playTone(200 + pitch * 80, 0.2, 'square') },
    { name: 'BASS', color: 0xffe600, play: (pitch) => playTone(80 + pitch * 30, 0.25, 'sawtooth') },
  ];

  function playDrum(freq, dur, type) {
    ensureAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(20, audioCtx.currentTime + dur);
    gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  }

  function playNoise(dur) {
    ensureAudio();
    const bufferSize = audioCtx.sampleRate * dur;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 3000;
    source.connect(filter).connect(gain).connect(audioCtx.destination);
    source.start(); source.stop(audioCtx.currentTime + dur);
  }

  function playTone(freq, dur, type) {
    ensureAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  }

  // ---- Three.js Setup ----
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x08080e);
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(3, 5, 7);
  camera.lookAt(GRID_W * STEP / 2 - STEP / 2, 0, GRID_D * STEP / 2 - STEP / 2);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(GRID_W * STEP / 2 - STEP / 2, 0, GRID_D * STEP / 2 - STEP / 2);

  scene.add(new THREE.AmbientLight(0x303050, 0.6));
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.7);
  dirLight.position.set(5, 8, 5);
  scene.add(dirLight);

  // ---- Grid Floor ----
  const gridGroup = new THREE.Group();
  scene.add(gridGroup);
  const floorGeo = new THREE.BoxGeometry(CELL, 0.05, CELL);
  const floorMat = new THREE.MeshPhongMaterial({ color: 0x1a1a2e, transparent: true, opacity: 0.6 });
  const gridCells = []; // [col][row] = floorMesh
  for (let x = 0; x < GRID_W; x++) {
    gridCells[x] = [];
    for (let z = 0; z < GRID_D; z++) {
      const cell = new THREE.Mesh(floorGeo, floorMat.clone());
      cell.position.set(x * STEP, -0.025, z * STEP);
      cell.userData = { col: x, row: z, type: 'floor' };
      gridGroup.add(cell);
      gridCells[x][z] = cell;
    }
  }

  // Row labels
  instruments.forEach((inst, z) => {
    // Small colored indicator
    const ind = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.15, 0.15),
      new THREE.MeshBasicMaterial({ color: inst.color })
    );
    ind.position.set(-0.6, 0.08, z * STEP);
    gridGroup.add(ind);
  });

  // ---- Blocks Grid State ----
  const blocks = []; // [col][row] = mesh | null
  for (let x = 0; x < GRID_W; x++) {
    blocks[x] = [];
    for (let z = 0; z < GRID_D; z++) blocks[x][z] = null;
  }

  const blockGeo = new THREE.BoxGeometry(CELL * 0.85, CELL * 0.85, CELL * 0.85);

  function addBlock(col, row) {
    if (blocks[col][row]) {
      // Remove existing
      const old = blocks[col][row];
      gsap.to(old.scale, { x: 0, y: 0, z: 0, duration: 0.2, ease: 'back.in(2)', onComplete: () => { scene.remove(old); } });
      blocks[col][row] = null;
      return;
    }

    const inst = instruments[row];
    const mat = new THREE.MeshPhongMaterial({ color: inst.color, emissive: new THREE.Color(inst.color).multiplyScalar(0.2) });
    const mesh = new THREE.Mesh(blockGeo, mat);
    mesh.position.set(col * STEP, CELL / 2, row * STEP);
    mesh.userData = { col, row };
    scene.add(mesh);
    blocks[col][row] = mesh;

    // Drop animation
    mesh.position.y = 3;
    mesh.scale.setScalar(0);
    gsap.to(mesh.position, { y: CELL / 2, duration: 0.4, ease: 'bounce.out' });
    gsap.to(mesh.scale, { x: 1, y: 1, z: 1, duration: 0.3, ease: 'back.out(2)' });
  }

  // ---- Playhead ----
  const playheadGeo = new THREE.BoxGeometry(0.08, 2, GRID_D * STEP + 0.2);
  const playheadMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 });
  const playhead = new THREE.Mesh(playheadGeo, playheadMat);
  playhead.position.set(0, 1, (GRID_D - 1) * STEP / 2);
  scene.add(playhead);

  // ---- Sequencer State ----
  let bpm = 140;
  let playing = true;
  let beatTime = 0;
  let currentCol = 0;

  // ---- Raycasting ----
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  renderer.domElement.addEventListener('pointerdown', (e) => {
    ensureAudio();
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);

    // Check floor cells
    const allFloors = [];
    gridCells.forEach(col => col.forEach(c => allFloors.push(c)));
    const hits = raycaster.intersectObjects(allFloors);
    if (hits.length > 0) {
      const { col, row } = hits[0].object.userData;
      addBlock(col, row);
    }
  });

  // ---- UI ----
  const ui = document.getElementById('game-ui');
  ui.innerHTML = `
    <div style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);display:flex;gap:16px;align-items:center;pointer-events:auto;">
      <button id="play-pause" class="back-btn" style="position:static;color:var(--neon-green);border-color:var(--neon-green);">⏸ PAUSE</button>
      <button id="clear-all" class="back-btn" style="position:static;">CLEAR</button>
      <div style="font-family:var(--pixel-font);font-size:8px;color:var(--text-dim);">
        BPM: <input id="bpm-slider" type="range" min="60" max="200" value="140" style="vertical-align:middle;width:80px;">
        <span id="bpm-val">140</span>
      </div>
    </div>
    <div style="position:absolute;top:70px;left:50%;transform:translateX(-50%);font-family:var(--pixel-font);font-size:9px;color:var(--text-dim);text-align:center;pointer-events:none;">
      CLICK GRID TO PLACE / REMOVE BLOCKS &nbsp;·&nbsp; DRAG TO ORBIT
    </div>
  `;

  document.getElementById('play-pause').addEventListener('click', () => {
    playing = !playing;
    document.getElementById('play-pause').textContent = playing ? '⏸ PAUSE' : '▶ PLAY';
  });
  document.getElementById('clear-all').addEventListener('click', () => {
    for (let x = 0; x < GRID_W; x++)
      for (let z = 0; z < GRID_D; z++)
        if (blocks[x][z]) { scene.remove(blocks[x][z]); blocks[x][z] = null; }
  });
  document.getElementById('bpm-slider').addEventListener('input', (e) => {
    bpm = parseInt(e.target.value);
    document.getElementById('bpm-val').textContent = bpm;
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

    controls.update();

    if (playing) {
      beatTime += dt;
      const beatInterval = 60 / bpm / 2; // 8th notes
      if (beatTime >= beatInterval) {
        beatTime -= beatInterval;
        currentCol = (currentCol + 1) % GRID_W;

        // Trigger sounds for this column
        for (let z = 0; z < GRID_D; z++) {
          const block = blocks[currentCol][z];
          if (block) {
            instruments[z].play(0);
            // Bounce animation
            gsap.to(block.position, { y: CELL / 2 + 0.5, duration: 0.1, ease: 'power2.out', yoyo: true, repeat: 1 });
            gsap.to(block.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 0.08, yoyo: true, repeat: 1 });
            // Flash emissive
            const origEmissive = block.material.emissive.clone();
            block.material.emissive.set(0xffffff);
            gsap.to(block.material.emissive, { r: origEmissive.r, g: origEmissive.g, b: origEmissive.b, duration: 0.3 });
          }
        }

        // Flash floor column
        gridCells[currentCol].forEach(cell => {
          cell.material.emissive = new THREE.Color(0x222244);
          gsap.to(cell.material.emissive, { r: 0, g: 0, b: 0, duration: 0.3 });
        });
      }

      // Move playhead
      playhead.position.x = currentCol * STEP;
    }

    renderer.render(scene, camera);
  }
  animate();
})();
