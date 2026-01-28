/* ============================================
   EVERY DOLLAR YOU'VE EVER EARNED
   Watch your lifetime earnings stack up, then drain away
   ============================================ */

(function () {
  const app = document.getElementById('app');

  // Spending breakdowns (US averages, approximate % of lifetime earnings)
  const categories = [
    { name: 'Housing',        pct: 0.33, color: '#e74c3c', icon: '🏠' },
    { name: 'Taxes',          pct: 0.25, color: '#8e44ad', icon: '🏛️' },
    { name: 'Transportation', pct: 0.10, color: '#3498db', icon: '🚗' },
    { name: 'Food',           pct: 0.10, color: '#e67e22', icon: '🍔' },
    { name: 'Insurance & Healthcare', pct: 0.08, color: '#1abc9c', icon: '💊' },
    { name: 'Entertainment & Misc',   pct: 0.06, color: '#f39c12', icon: '🎮' },
    { name: 'Clothing',       pct: 0.03, color: '#9b59b6', icon: '👕' },
    { name: 'Education',      pct: 0.02, color: '#2ecc71', icon: '📚' },
  ];
  // Sum = 0.97, leaving ~3% as "what's left"

  let lifetimeEarnings = 0;
  let age = 30;
  let income = 50000;

  // ---- Phase 1: Input ----
  function showInput() {
    app.innerHTML = `
      <div class="game-page">
        <div class="game-container" style="max-width:500px;">
          <h1 class="game-title">Every Dollar You've Ever Earned</h1>
          <p class="game-subtitle">Let's find out where it all went.</p>

          <div style="margin-bottom: 24px;">
            <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px;">How old are you?</label>
            <input class="input" type="number" id="age-input" value="30" min="18" max="80" style="max-width:120px;">
          </div>

          <div style="margin-bottom: 32px;">
            <label style="font-size:14px;font-weight:600;display:block;margin-bottom:8px;">Rough average yearly income?</label>
            <div style="display:flex;flex-wrap:wrap;gap:8px;" id="income-options"></div>
          </div>

          <button class="btn btn-primary" id="go-btn" style="width:100%;">Show Me</button>
        </div>
      </div>
    `;

    const incomes = [25000, 40000, 55000, 75000, 100000, 150000];
    const container = document.getElementById('income-options');
    incomes.forEach((val, i) => {
      const btn = document.createElement('button');
      btn.className = 'select-option';
      btn.style.width = 'auto';
      btn.style.display = 'inline-block';
      btn.style.padding = '10px 16px';
      btn.textContent = '$' + val.toLocaleString();
      btn.addEventListener('click', () => {
        container.querySelectorAll('.select-option').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        income = val;
      });
      if (i === 2) btn.classList.add('selected'); // default 55k
      container.appendChild(btn);
    });
    income = 55000;

    document.getElementById('go-btn').addEventListener('click', () => {
      age = parseInt(document.getElementById('age-input').value) || 30;
      const workingYears = Math.max(1, age - 18);
      lifetimeEarnings = workingYears * income;
      showCounting();
    });

    // Entrance
    gsap.from('.game-title', { opacity: 0, y: 20, duration: 0.6 });
    gsap.from('.game-subtitle', { opacity: 0, y: 15, duration: 0.5, delay: 0.1 });
  }

  // ---- Phase 2: Counting Up (3D bill wall) ----
  function showCounting() {
    app.innerHTML = `
      <canvas id="bill-canvas" style="position:fixed;top:0;left:0;width:100%;height:100%;"></canvas>
      <div id="overlay" style="position:fixed;top:0;left:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:10;pointer-events:none;">
        <div id="count-label" style="font-size:14px;color:var(--text-secondary);margin-bottom:8px;">You have earned approximately</div>
        <div id="count-num" style="font-size:56px;font-weight:800;letter-spacing:-2px;color:var(--text);">$0</div>
        <div id="count-sub" style="font-size:13px;color:var(--text-dim);margin-top:8px;opacity:0;">over ${Math.max(1, age - 18)} years of work</div>
        <button class="btn btn-primary" id="where-btn" style="margin-top:32px;opacity:0;pointer-events:auto;">Where did it go?</button>
      </div>
    `;

    // Three.js bill wall
    const canvas = document.getElementById('bill-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0xfafafa);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 500);
    camera.position.set(0, 0, 30);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
    dirLight.position.set(5, 10, 10);
    scene.add(dirLight);

    // Instanced bills
    const billGeo = new THREE.PlaneGeometry(0.45, 0.2);
    const billMat = new THREE.MeshPhongMaterial({ color: 0x5a9a5a, side: THREE.DoubleSide });
    const totalBills = Math.min(Math.floor(lifetimeEarnings / 1000), 3000); // 1 bill = $1000
    const instancedMesh = new THREE.InstancedMesh(billGeo, billMat, totalBills);
    scene.add(instancedMesh);

    const dummy = new THREE.Object3D();
    const cols = Math.ceil(Math.sqrt(totalBills * 0.6));
    const spacing = 0.5;

    // Position all bills
    for (let i = 0; i < totalBills; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      dummy.position.set(
        (col - cols / 2) * spacing,
        (row - totalBills / cols / 2) * spacing * 0.25,
        (Math.random() - 0.5) * 0.3
      );
      dummy.rotation.set(
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.05
      );
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(i, dummy.matrix);
    }
    instancedMesh.instanceMatrix.needsUpdate = true;

    // Animate bills appearing
    let billsShown = 0;
    const billsPerFrame = Math.max(1, Math.floor(totalBills / 120));

    // Count-up animation
    const countNum = document.getElementById('count-num');
    const countObj = { val: 0 };
    gsap.to(countObj, {
      val: lifetimeEarnings,
      duration: 3,
      ease: 'power2.out',
      onUpdate: () => {
        countNum.textContent = '$' + Math.floor(countObj.val).toLocaleString();
      },
      onComplete: () => {
        gsap.to('#count-sub', { opacity: 1, y: 0, duration: 0.5 });
        gsap.to('#where-btn', { opacity: 1, y: 0, duration: 0.5, delay: 0.3 });
      }
    });

    document.getElementById('where-btn').addEventListener('click', () => {
      renderer.dispose();
      showBreakdown();
    });

    window.addEventListener('resize', () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    });

    function animate() {
      requestAnimationFrame(animate);

      // Reveal bills gradually
      if (billsShown < totalBills) {
        const end = Math.min(billsShown + billsPerFrame, totalBills);
        for (let i = billsShown; i < end; i++) {
          const col = i % cols;
          const row = Math.floor(i / cols);
          dummy.position.set(
            (col - cols / 2) * spacing,
            (row - totalBills / cols / 2) * spacing * 0.25,
            (Math.random() - 0.5) * 0.3
          );
          dummy.rotation.set(
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.05
          );
          dummy.scale.setScalar(1);
          dummy.updateMatrix();
          instancedMesh.setMatrixAt(i, dummy.matrix);
        }
        billsShown = end;
        instancedMesh.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }
    animate();
  }

  // ---- Phase 3: Breakdown ----
  function showBreakdown() {
    let html = `
      <div class="game-page" style="padding-bottom:80px;">
        <div class="game-container" style="max-width:600px;">
          <div style="text-align:center;margin-bottom:48px;margin-top:80px;">
            <div style="font-size:14px;color:var(--text-secondary);">You earned</div>
            <div style="font-size:44px;font-weight:800;letter-spacing:-2px;">$${lifetimeEarnings.toLocaleString()}</div>
            <div style="font-size:14px;color:var(--text-dim);margin-top:4px;">Here's where it went.</div>
          </div>

          <div id="categories">
    `;

    categories.forEach((cat, i) => {
      const amount = Math.floor(lifetimeEarnings * cat.pct);
      html += `
        <div class="cat-row" data-index="${i}" style="display:flex;align-items:center;gap:16px;padding:20px 0;border-bottom:1px solid var(--border);opacity:0;transform:translateY(15px);">
          <div style="font-size:28px;">${cat.icon}</div>
          <div style="flex:1;">
            <div style="font-size:15px;font-weight:600;">${cat.name}</div>
            <div style="font-size:13px;color:var(--text-dim);">${(cat.pct * 100).toFixed(0)}% of earnings</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:18px;font-weight:700;color:${cat.color};">-$${amount.toLocaleString()}</div>
          </div>
        </div>
      `;
    });

    const leftover = lifetimeEarnings - categories.reduce((sum, c) => sum + Math.floor(lifetimeEarnings * c.pct), 0);

    html += `
          </div>

          <div id="remaining" style="text-align:center;padding:48px 0;opacity:0;">
            <div style="font-size:14px;color:var(--text-secondary);margin-bottom:8px;">What's left</div>
            <div style="font-size:52px;font-weight:800;letter-spacing:-2px;color:var(--accent);">$${leftover.toLocaleString()}</div>
            <div style="font-size:13px;color:var(--text-dim);margin-top:8px;">
              That's ${((leftover / lifetimeEarnings) * 100).toFixed(1)}% of everything you earned.
            </div>
          </div>

          <div id="share-section" style="opacity:0;">
            <div style="background:var(--text);color:#fff;border-radius:12px;padding:40px;text-align:center;">
              <div style="font-size:13px;opacity:0.6;margin-bottom:16px;">DAVID'S PLAYGROUND</div>
              <div style="font-size:16px;font-weight:600;margin-bottom:8px;">I've earned $${lifetimeEarnings.toLocaleString()} in my life.</div>
              <div style="font-size:40px;font-weight:800;margin:16px 0;letter-spacing:-2px;">$${leftover.toLocaleString()} left.</div>
              <div style="font-size:13px;opacity:0.5;">That's ${((leftover / lifetimeEarnings) * 100).toFixed(1)}% of my lifetime work.</div>
            </div>
            <div style="text-align:center;margin-top:24px;">
              <button class="btn btn-secondary" onclick="location.reload()">Start Over</button>
            </div>
          </div>
        </div>
      </div>
    `;

    app.innerHTML = html;

    // Stagger category reveals
    gsap.to('.cat-row', {
      opacity: 1,
      y: 0,
      duration: 0.5,
      stagger: 0.15,
      delay: 0.3,
      ease: 'power2.out',
      onComplete: () => {
        gsap.to('#remaining', { opacity: 1, duration: 0.8, delay: 0.3 });
        gsap.to('#share-section', { opacity: 1, duration: 0.8, delay: 0.8 });
      }
    });
  }

  showInput();
})();
