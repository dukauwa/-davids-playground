/* ============================================
   WHAT YOU FORGOT TODAY
   B&W Classic Mac aesthetic — 1-bit dither style
   Type your memories. See how little you retained.
   ============================================ */

(function () {
  const app = document.getElementById('app');
  let memories = [];

  // ---- Phase 1: Memory Input ----
  function showInput() {
    app.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;min-height:100vh;background:#fff;padding:24px;">
        <div style="max-width:500px;width:100%;font-family:'Press Start 2P',monospace;">

          <h1 style="font-size:16px;color:#000;margin-bottom:12px;text-align:center;" id="game-title">
            What You Forgot Today
          </h1>
          <p style="font-size:8px;color:#808080;margin-bottom:24px;text-align:center;line-height:1.6;" id="game-subtitle">
            Think about today. Write down everything you remember.
          </p>

          <div style="margin-bottom:12px;">
            <input id="memory-input" type="text"
              placeholder="I woke up, had coffee..."
              autofocus
              style="width:100%;padding:10px 12px;border:2px solid #000;background:#fff;font-family:'Space Mono',monospace;font-size:13px;outline:none;color:#000;">
          </div>
          <div style="font-size:7px;color:#808080;margin-bottom:20px;font-family:'Press Start 2P',monospace;">
            Press Enter after each memory.
          </div>

          <div id="memory-list" style="margin-bottom:20px;"></div>

          <div id="counter" style="font-size:8px;color:#808080;margin-bottom:20px;text-align:center;font-family:'Press Start 2P',monospace;">
            <span id="count">0</span> memories so far
          </div>

          <div style="text-align:center;">
            <button id="done-btn" style="
              padding:10px 24px;
              border:2px solid #000;
              background:#fff;
              color:#000;
              font-family:'Press Start 2P',monospace;
              font-size:8px;
              box-shadow:2px 2px 0 #000;
              opacity:0.3;
              pointer-events:none;
            ">I'm done — show me</button>
          </div>
        </div>
      </div>
    `;

    const input = document.getElementById('memory-input');
    const list = document.getElementById('memory-list');
    const countEl = document.getElementById('count');
    const doneBtn = document.getElementById('done-btn');

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && input.value.trim()) {
        const text = input.value.trim();
        memories.push(text);
        input.value = '';
        countEl.textContent = memories.length;

        const item = document.createElement('div');
        item.style.cssText = 'padding:8px 12px;background:#fff;border:2px solid #000;margin-bottom:4px;font-size:12px;font-family:"Space Mono",monospace;opacity:0;transform:translateY(8px);color:#000;';
        item.textContent = text;
        list.appendChild(item);
        gsap.to(item, { opacity: 1, y: 0, duration: 0.3 });

        if (memories.length >= 3) {
          doneBtn.style.opacity = '1';
          doneBtn.style.pointerEvents = 'auto';
        }
      }
    });

    doneBtn.addEventListener('mouseenter', () => {
      if (doneBtn.style.opacity === '1') {
        doneBtn.style.background = '#000';
        doneBtn.style.color = '#fff';
      }
    });
    doneBtn.addEventListener('mouseleave', () => {
      doneBtn.style.background = '#fff';
      doneBtn.style.color = '#000';
    });

    doneBtn.addEventListener('click', showReveal);

    gsap.from('#game-title', { opacity: 0, y: 20, duration: 0.6 });
    gsap.from('#game-subtitle', { opacity: 0, y: 15, duration: 0.5, delay: 0.1 });
  }

  // ---- Phase 2: The Reveal (2D B&W particle canvas — FULL SCREEN) ----
  function showReveal() {
    const memoryCount = memories.length;

    // Full-screen takeover
    document.body.style.overflow = 'hidden';
    app.innerHTML = `
      <canvas id="particle-canvas" style="position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:0;"></canvas>
      <div id="overlay" style="position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;">
        <div id="reveal-text" style="text-align:center;max-width:600px;padding:0 24px;"></div>
      </div>
    `;

    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const W = canvas.width;
    const H = canvas.height;

    // Memory particles — spread across center area
    const brightParticles = [];
    for (let i = 0; i < memoryCount; i++) {
      brightParticles.push({
        x: (Math.random() - 0.5) * 300 + W / 2,
        y: (Math.random() - 0.5) * 300 + H / 2,
        baseX: 0, baseY: 0,
        size: 8 + Math.random() * 6,
        angle: Math.random() * Math.PI * 2,
        speed: 0.005 + Math.random() * 0.005,
        orbitRadius: 5 + Math.random() * 15,
      });
    }
    brightParticles.forEach(p => { p.baseX = p.x; p.baseY = p.y; });

    // Forgotten particles — fill THE ENTIRE SCREEN
    const FORGOTTEN_COUNT = 40000;
    const dimParticles = new Float32Array(FORGOTTEN_COUNT * 2);
    for (let i = 0; i < FORGOTTEN_COUNT; i++) {
      // Spread across full viewport with some padding
      dimParticles[i * 2] = Math.random() * W;
      dimParticles[i * 2 + 1] = Math.random() * H;
    }

    let dimOpacity = 0;
    let scale = 1;
    let targetScale = 1;
    const revealText = document.getElementById('reveal-text');

    // Narrative sequence
    const sequence = [
      { delay: 0.5, text: `You remembered <strong>${memoryCount}</strong> things from today.`, dur: 2.5 },
      { delay: 3.5, text: 'But today, your brain processed approximately...', dur: 2 },
      { delay: 6, action: 'showForgotten', text: '', dur: 0 },
      { delay: 6.5, text: '<span style="font-size:28px;font-weight:800;font-family:\'Press Start 2P\',monospace;">~40,000</span><br><span style="font-size:10px;">thoughts</span>', dur: 2.5 },
      { delay: 9.5, text: '~20,000 blinks · ~23,000 breaths<br>hundreds of micro-decisions', dur: 2.5 },
      { delay: 12.5, action: 'pullBack', text: '', dur: 0 },
      { delay: 14, text: `Your ${memoryCount} memories are the big black dots.`, dur: 2.5 },
      { delay: 17, text: 'Everything else — every tiny speck filling your screen — you already forgot.', dur: 3.5 },
      { delay: 21, action: 'showStats', text: '', dur: 0 },
    ];

    sequence.forEach(s => {
      setTimeout(() => {
        if (s.text) {
          revealText.innerHTML = `<div style="font-size:10px;color:#000;line-height:2.2;opacity:0;font-family:'Press Start 2P',monospace;background:rgba(255,255,255,0.9);padding:20px 28px;border:2px solid #000;" id="seq-text">${s.text}</div>`;
          gsap.to('#seq-text', { opacity: 1, duration: 0.6 });
          if (s.dur > 0) {
            gsap.to('#seq-text', { opacity: 0, duration: 0.5, delay: s.dur });
          }
        }
        if (s.action === 'showForgotten') {
          // Fade in all 40,000 dots across the full screen
          gsap.to({ v: 0 }, {
            v: 1, duration: 3, ease: 'power2.inOut',
            onUpdate: function () { dimOpacity = this.targets()[0].v; }
          });
        }
        if (s.action === 'pullBack') {
          // Zoom out to show scale — memory dots shrink relative to the sea of forgotten
          targetScale = 0.4;
        }
        if (s.action === 'showStats') {
          showFinalStats(memoryCount);
        }
      }, s.delay * 1000);
    });

    // Animation loop
    let time = 0;
    function animate() {
      requestAnimationFrame(animate);
      time += 0.01;

      const cw = canvas.width;
      const ch = canvas.height;

      // Smooth scale
      scale += (targetScale - scale) * 0.015;

      // White background
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      ctx.scale(scale, scale);
      ctx.translate(-cw / 2, -ch / 2);

      // Draw forgotten particles — tiny 1px dots across full screen
      if (dimOpacity > 0) {
        const alpha = Math.min(1, dimOpacity);
        ctx.fillStyle = `rgba(0, 0, 0, ${alpha * 0.5})`;
        for (let i = 0; i < FORGOTTEN_COUNT; i++) {
          ctx.fillRect(dimParticles[i * 2], dimParticles[i * 2 + 1], 1, 1);
        }
      }

      // Draw memory particles — big bold black circles
      ctx.fillStyle = '#000';
      brightParticles.forEach(p => {
        p.angle += p.speed;
        const px = p.baseX + Math.cos(p.angle) * p.orbitRadius;
        const py = p.baseY + Math.sin(p.angle) * p.orbitRadius;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    }
    animate();
  }

  // ---- Phase 3: Final Stats (FULL SCREEN overlay) ----
  function showFinalStats(memoryCount) {
    const pct = ((memoryCount / 40000) * 100).toFixed(4);

    const overlay = document.getElementById('overlay');
    overlay.style.pointerEvents = 'auto';
    overlay.innerHTML = `
      <div style="text-align:center;max-width:520px;width:90%;padding:32px;font-family:'Press Start 2P',monospace;background:#fff;border:2px solid #000;box-shadow:4px 4px 0 #000;">

        <div style="font-size:8px;color:#808080;margin-bottom:16px;">You remembered</div>
        <div style="font-size:40px;font-weight:800;color:#000;">${memoryCount}</div>
        <div style="font-size:7px;color:#808080;margin-top:10px;">out of approximately 40,000+ experiences</div>
        <div style="font-size:24px;font-weight:800;color:#000;margin-top:24px;">${pct}%</div>

        <div style="font-size:7px;color:#808080;margin-top:28px;line-height:2.2;font-style:italic;">
          Most of your life happens<br>without you noticing.
        </div>

        <div style="border:2px solid #000;padding:20px;margin-top:32px;text-align:left;">
          <div style="font-size:6px;color:#808080;margin-bottom:10px;">DAVID'S PLAYGROUND</div>
          <div style="font-size:8px;color:#000;line-height:1.8;">I remembered ${memoryCount} things out of 40,000.</div>
          <div style="font-size:7px;color:#808080;margin-top:6px;">That's ${pct}% of my day.</div>
        </div>

        <div style="margin-top:24px;">
          <button style="
            padding:10px 24px;
            border:2px solid #000;
            background:#fff;
            color:#000;
            font-family:'Press Start 2P',monospace;
            font-size:8px;
            box-shadow:2px 2px 0 #000;
          " id="retry-btn">Try Again</button>
        </div>
      </div>
    `;

    document.getElementById('retry-btn').addEventListener('click', () => {
      memories = [];
      document.body.style.overflow = '';
      showInput();
    });
    document.getElementById('retry-btn').addEventListener('mouseenter', function () {
      this.style.background = '#000';
      this.style.color = '#fff';
    });
    document.getElementById('retry-btn').addEventListener('mouseleave', function () {
      this.style.background = '#fff';
      this.style.color = '#000';
    });

    gsap.from(overlay.children[0], { opacity: 0, scale: 0.95, duration: 0.5 });
    gsap.from(overlay.children[0].children, { opacity: 0, y: 12, duration: 0.4, stagger: 0.08, delay: 0.2 });
  }

  showInput();
})();
