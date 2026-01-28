/* ============================================
   WARP MALL
   Infinite procedural mall — gets weirder the deeper you go
   ============================================ */

(function () {
  // ---- Word Lists for Store Names ----
  const adjectives = ['Discount', 'Turbo', 'Haunted', 'Vintage', 'Tactical', 'Cosmic', 'Forbidden', 'Ultra', 'Suspicious', 'Legendary', 'Bootleg', 'Organic', 'Quantum', 'Invisible', 'Explosive'];
  const owners = ["Uncle Vlad's", "Grandma's", "Dr. Bones'", "Captain Sock's", "Professor Worm's", "Lord Fancy's", "Aunt Chaos'", "Mayor Beep's", "The Ghost's", "Wizard Dave's"];
  const nouns = ['Emotions', 'Cheese', 'Regrets', 'Eyebrows', 'Socks', 'Gravity', 'Vibes', 'Spoons', 'Pixels', 'Dreams', 'Mustaches', 'Air Guitars', 'Silence', 'Clouds', 'Opinions'];
  const suffixes = ['Warehouse', 'Emporium', 'Depot', 'Palace', 'Outlet', 'Dungeon', 'Supply Co.', 'Boutique', 'Express', 'Zone'];

  // Items you can collect
  const itemAdj = ['Haunted', 'Golden', 'Invisible', 'Vintage', 'Sentient', 'Cursed', 'Glowing', 'Tiny', 'Enormous', 'Suspicious'];
  const itemNouns = ['Flip-Flop', 'Spork', 'Air Guitar', 'Rubber Duck', 'Sock Puppet', 'Snow Globe', 'Kazoo', 'Fidget Cube', 'Lava Lamp', 'Pet Rock', 'Mood Ring', 'Bean Bag', 'Yo-Yo', 'Whistle', 'Bobblehead'];

  function randomFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function generateStoreName() {
    const pattern = Math.floor(Math.random() * 3);
    if (pattern === 0) return `${randomFrom(owners)} ${randomFrom(adjectives)} ${randomFrom(nouns)}`;
    if (pattern === 1) return `The ${randomFrom(adjectives)} ${randomFrom(nouns)} ${randomFrom(suffixes)}`;
    return `${randomFrom(owners)} ${randomFrom(nouns)} ${randomFrom(suffixes)}`;
  }
  function generateItem() { return `${randomFrom(itemAdj)} ${randomFrom(itemNouns)}`; }

  // ---- Three.js Setup ----
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x0a0a0f);
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0a0f, 10, 40);

  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 1.6, 0);

  scene.add(new THREE.AmbientLight(0x202030, 0.4));

  // ---- Movement ----
  const keys = {};
  const velocity = new THREE.Vector3();
  let yaw = 0;
  let pitch = 0;
  let locked = false;
  let depth = 0;
  let inventory = [];
  let gameState = 'menu';

  document.addEventListener('keydown', e => keys[e.code] = true);
  document.addEventListener('keyup', e => keys[e.code] = false);

  renderer.domElement.addEventListener('click', () => {
    if (gameState === 'walking') {
      renderer.domElement.requestPointerLock();
    }
  });

  document.addEventListener('pointerlockchange', () => {
    locked = !!document.pointerLockElement;
    document.getElementById('crosshair').style.display = locked ? 'block' : 'none';
  });

  document.addEventListener('mousemove', (e) => {
    if (!locked) return;
    yaw -= e.movementX * 0.002;
    pitch -= e.movementY * 0.002;
    pitch = Math.max(-1.2, Math.min(1.2, pitch));
  });

  // ---- Corridor Generation ----
  const SEGMENT_LEN = 8;
  const CORRIDOR_W = 5;
  const WALL_H = 3.5;
  const segments = [];
  const neonColors = [0xff2d7b, 0x00f0ff, 0x39ff14, 0xffe600, 0xb026ff, 0xff6b2b];

  function getWeirdness() { return Math.min(depth / 20, 1); } // 0 to 1

  function createSegment(index) {
    const group = new THREE.Group();
    const z = -index * SEGMENT_LEN;
    const w = getWeirdness();

    // Floor
    const floorGeo = new THREE.BoxGeometry(CORRIDOR_W, 0.1, SEGMENT_LEN);
    const tileColor = w > 0.5 ? new THREE.Color().setHSL(Math.random(), 0.5, 0.15) : new THREE.Color(0x1a1a2e);
    const floor = new THREE.Mesh(floorGeo, new THREE.MeshPhongMaterial({ color: tileColor }));
    floor.position.set(0, 0, z);
    group.add(floor);

    // Ceiling
    const ceil = new THREE.Mesh(floorGeo, new THREE.MeshPhongMaterial({ color: 0x111122 }));
    ceil.position.set(0, WALL_H, z);
    group.add(ceil);

    // Walls
    const wallGeo = new THREE.BoxGeometry(0.1, WALL_H, SEGMENT_LEN);
    const wallCol = 0x1a1a2e;
    const wallL = new THREE.Mesh(wallGeo, new THREE.MeshPhongMaterial({ color: wallCol }));
    wallL.position.set(-CORRIDOR_W / 2, WALL_H / 2, z);
    group.add(wallL);
    const wallR = new THREE.Mesh(wallGeo, new THREE.MeshPhongMaterial({ color: wallCol }));
    wallR.position.set(CORRIDOR_W / 2, WALL_H / 2, z);
    group.add(wallR);

    // Neon light strip
    const neonCol = neonColors[Math.floor(Math.random() * neonColors.length)];
    const neonLight = new THREE.PointLight(neonCol, 0.6 + w * 0.5, 8);
    neonLight.position.set(0, WALL_H - 0.3, z);
    group.add(neonLight);

    // Neon strip mesh
    const stripGeo = new THREE.BoxGeometry(0.8, 0.05, SEGMENT_LEN * 0.8);
    const stripMat = new THREE.MeshBasicMaterial({ color: neonCol });
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(0, WALL_H - 0.05, z);
    group.add(strip);

    // Store door (one per segment, alternating sides)
    const side = index % 2 === 0 ? -1 : 1;
    const storeName = generateStoreName();
    const doorGroup = createStoreDoor(side, z, neonCol, storeName, w);
    group.add(doorGroup);

    // Weirdness effects
    if (w > 0.3) {
      group.rotation.z = (Math.random() - 0.5) * w * 0.08;
    }

    scene.add(group);
    segments.push({ group, index, z, storeName, interacted: false, doorGroup });
  }

  function createStoreDoor(side, z, color, name, weirdness) {
    const doorGroup = new THREE.Group();
    const x = side * (CORRIDOR_W / 2 - 0.15);

    // Door frame
    const frameGeo = new THREE.BoxGeometry(0.1, 2.5, 1.8);
    const frameMat = new THREE.MeshPhongMaterial({ color });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    frame.position.set(x, 1.25, z + (Math.random() - 0.5) * 2);
    doorGroup.add(frame);

    // Sign (billboard plane)
    const signGeo = new THREE.PlaneGeometry(2, 0.4);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, 512, 64);
    ctx.font = 'bold 18px "Courier New"';
    ctx.fillStyle = '#' + color.toString(16).padStart(6, '0');
    ctx.textAlign = 'center';
    ctx.fillText(name.toUpperCase(), 256, 40);
    const texture = new THREE.CanvasTexture(canvas);
    const signMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(x + side * -0.2, 2.8, frame.position.z);
    sign.rotation.y = side * Math.PI / 2;
    doorGroup.add(sign);

    // Interaction trigger (invisible box)
    const triggerGeo = new THREE.BoxGeometry(2, 2.5, 2);
    const triggerMat = new THREE.MeshBasicMaterial({ visible: false });
    const trigger = new THREE.Mesh(triggerGeo, triggerMat);
    trigger.position.copy(frame.position);
    trigger.userData = { type: 'door', storeName: name };
    doorGroup.add(trigger);

    return doorGroup;
  }

  // Generate initial corridor
  function buildCorridor() {
    for (let i = 0; i < 10; i++) createSegment(i);
  }

  // ---- Store Interaction ----
  function showStoreInteraction(storeName) {
    gameState = 'shopping';
    document.exitPointerLock();

    const item = generateItem();
    const ui = document.getElementById('game-ui');
    ui.innerHTML = `
      <div class="game-modal" style="background:rgba(10,10,15,0.95);">
        <h1 style="color:var(--neon-orange);font-size:16px;">${storeName.toUpperCase()}</h1>
        <p>"Welcome! We have just the thing for you..."</p>
        <div style="font-family:var(--pixel-font);font-size:14px;color:var(--neon-yellow);margin:16px 0;text-shadow:0 0 10px var(--neon-yellow);">${item}</div>
        <button class="play-btn" id="take-btn" style="pointer-events:auto;">TAKE IT</button>
        <button class="play-btn" id="leave-btn" style="pointer-events:auto;color:var(--text-dim);border-color:var(--text-dim);margin-top:8px;">LEAVE</button>
      </div>
    `;

    document.getElementById('take-btn').addEventListener('click', () => {
      inventory.push(item);
      RetroFX.floatingText(`+ ${item}`, window.innerWidth / 2, window.innerHeight / 2 - 50, { color: '#ffe600', size: 12 });
      resumeWalking();
    });
    document.getElementById('leave-btn').addEventListener('click', resumeWalking);
  }

  function resumeWalking() {
    gameState = 'walking';
    buildWalkingUI();
    renderer.domElement.requestPointerLock();
  }

  // ---- UI ----
  function buildWalkingUI() {
    const ui = document.getElementById('game-ui');
    ui.innerHTML = `
      <div style="position:absolute;top:20px;right:20px;font-family:var(--pixel-font);font-size:10px;color:var(--neon-cyan);text-align:right;">
        <div>DEPTH: <span id="depth-val">0</span></div>
        <div style="color:var(--neon-yellow);margin-top:6px;">ITEMS: <span id="item-count">0</span></div>
      </div>
      <div id="interact-prompt" style="position:absolute;bottom:80px;left:50%;transform:translateX(-50%);font-family:var(--pixel-font);font-size:9px;color:var(--neon-green);display:none;pointer-events:none;">PRESS E TO ENTER STORE</div>
      <div style="position:absolute;bottom:20px;left:50%;transform:translateX(-50%);font-family:var(--pixel-font);font-size:7px;color:var(--text-dim);text-align:center;">
        CLICK TO LOOK · WASD TO MOVE · E TO INTERACT
      </div>
    `;
  }

  function showMenu() {
    gameState = 'menu';
    const ui = document.getElementById('game-ui');
    ui.innerHTML = `
      <div class="game-modal">
        <h1 style="color:var(--neon-orange)">WARP MALL</h1>
        <p>WALK THROUGH AN INFINITE MALL<br>THAT GETS WEIRDER THE DEEPER YOU GO.<br><br>VISIT STORES. COLLECT WEIRD ITEMS.<br>HOW DEEP CAN YOU GO?</p>
        <button class="play-btn" id="start-btn" style="pointer-events:auto;">ENTER THE MALL</button>
      </div>
    `;
    document.getElementById('start-btn').addEventListener('click', () => {
      gameState = 'walking';
      depth = 0;
      inventory = [];
      camera.position.set(0, 1.6, 0);
      yaw = Math.PI;
      pitch = 0;

      // Clear old segments
      segments.forEach(s => scene.remove(s.group));
      segments.length = 0;
      buildCorridor();
      buildWalkingUI();
      renderer.domElement.requestPointerLock();
    });
  }

  // ---- Raycaster for interactions ----
  const interactRay = new THREE.Raycaster();
  interactRay.far = 3;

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

    if (gameState === 'walking') {
      // Camera rotation
      const euler = new THREE.Euler(pitch, yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);

      // Movement
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      right.y = 0;
      right.normalize();

      const speed = 4;
      velocity.set(0, 0, 0);
      if (keys['KeyW'] || keys['ArrowUp']) velocity.add(forward);
      if (keys['KeyS'] || keys['ArrowDown']) velocity.sub(forward);
      if (keys['KeyA'] || keys['ArrowLeft']) velocity.sub(right);
      if (keys['KeyD'] || keys['ArrowRight']) velocity.add(right);
      if (velocity.length() > 0) velocity.normalize().multiplyScalar(speed * dt);

      camera.position.add(velocity);
      camera.position.y = 1.6; // lock height

      // Clamp to corridor
      camera.position.x = Math.max(-CORRIDOR_W / 2 + 0.5, Math.min(CORRIDOR_W / 2 - 0.5, camera.position.x));

      // Head bob
      if (velocity.length() > 0.001) {
        camera.position.y += Math.sin(now * 0.008) * 0.03;
      }

      // Depth tracking
      depth = Math.max(depth, Math.floor(-camera.position.z / SEGMENT_LEN));
      const depthEl = document.getElementById('depth-val');
      if (depthEl) depthEl.textContent = depth;
      const itemEl = document.getElementById('item-count');
      if (itemEl) itemEl.textContent = inventory.length;

      // Generate new segments ahead
      const farthestIndex = segments.length > 0 ? segments[segments.length - 1].index : 0;
      const camSegment = Math.floor(-camera.position.z / SEGMENT_LEN);
      while (farthestIndex < camSegment + 10) {
        createSegment(segments.length);
      }

      // Remove far-behind segments
      while (segments.length > 0 && segments[0].index < camSegment - 3) {
        scene.remove(segments[0].group);
        segments.shift();
      }

      // Interaction check
      const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      interactRay.set(camera.position, dir);
      const allTriggers = [];
      segments.forEach(s => {
        s.doorGroup.traverse(child => {
          if (child.userData.type === 'door') allTriggers.push(child);
        });
      });
      const hits = interactRay.intersectObjects(allTriggers);
      const prompt = document.getElementById('interact-prompt');
      if (hits.length > 0 && prompt) {
        prompt.style.display = 'block';
        if (keys['KeyE']) {
          keys['KeyE'] = false;
          const seg = segments.find(s => !s.interacted && s.storeName === hits[0].object.userData.storeName);
          if (seg) {
            seg.interacted = true;
            showStoreInteraction(seg.storeName);
          }
        }
      } else if (prompt) {
        prompt.style.display = 'none';
      }

      // Weirdness: FOV distortion, hue shift
      const w = getWeirdness();
      camera.fov = 70 + w * 15 + Math.sin(now * 0.001) * w * 5;
      camera.updateProjectionMatrix();
      scene.fog.far = 40 - w * 15;
    }

    renderer.render(scene, camera);
  }

  showMenu();
  animate();
})();
