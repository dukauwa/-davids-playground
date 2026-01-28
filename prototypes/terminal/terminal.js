/* ============================================
   DAVID'S PLAYGROUND — TERMINAL HACKER
   Full GSAP-powered terminal experience
   ============================================ */

(function () {
  'use strict';

  /* ---------- APP DATA ---------- */
  const APPS = [
    {
      id: 'what-you-forgot',
      icon: '🧠',
      name: 'what-you-forgot',
      displayName: 'What You Forgot',
      desc: 'How many things slipped through the cracks today? A meditation on the fragility of memory.',
      pid: 1337,
      color: '#ff2d75',
      status: 'ready',
      cmd: './run what-you-forgot',
      url: '../../games/what-you-forgot/index.html'
    },
    {
      id: 'one-pixel',
      icon: '🔴',
      name: 'one-pixel-per-person',
      displayName: 'One Pixel Per Person',
      desc: 'Scroll from 1 person to 8 billion. Every pixel is a human life as vivid as yours.',
      pid: 2049,
      color: '#00f0ff',
      status: 'ready',
      cmd: './run one-pixel',
      url: '../../games/one-pixel/index.html'
    },
    {
      id: 'about',
      icon: '👾',
      name: 'about-david',
      displayName: 'About David',
      desc: 'Who built this terminal? Execute to find out. No sudo required.',
      pid: 42,
      color: '#ffe44d',
      status: 'ready',
      cmd: './run about',
      url: null
    },
    {
      id: 'coming-soon',
      icon: '🔮',
      name: 'classified',
      displayName: '???',
      desc: 'Process locked. Requires higher clearance level. Check back later.',
      pid: 9999,
      color: '#b388ff',
      status: 'soon',
      cmd: 'access denied',
      url: null
    }
  ];

  /* ---------- CUSTOM CURSOR ---------- */
  function initCursor() {
    const dot = document.getElementById('cursor-dot');
    const trail = document.getElementById('cursor-trail');

    // Use quickTo for buttery smooth cursor
    const xDot = gsap.quickTo(dot, 'left', { duration: 0.05, ease: 'power2.out' });
    const yDot = gsap.quickTo(dot, 'top', { duration: 0.05, ease: 'power2.out' });
    const xTrail = gsap.quickTo(trail, 'left', { duration: 0.3, ease: 'power2.out' });
    const yTrail = gsap.quickTo(trail, 'top', { duration: 0.3, ease: 'power2.out' });

    document.addEventListener('mousemove', (e) => {
      xDot(e.clientX);
      yDot(e.clientY);
      xTrail(e.clientX);
      yTrail(e.clientY);

      // Update spotlight position
      document.getElementById('spotlight').style.setProperty('--mx', e.clientX + 'px');
      document.getElementById('spotlight').style.setProperty('--my', e.clientY + 'px');
    });

    // Cursor reacts to clickable elements
    document.addEventListener('mouseover', (e) => {
      const tile = e.target.closest('.app-tile');
      const btn = e.target.closest('.aw-btn');
      if (tile || btn) {
        gsap.to(dot, { scale: 2, background: '#00f0ff', duration: 0.2 });
        gsap.to(trail, { scale: 1.5, borderColor: 'rgba(0,240,255,0.4)', duration: 0.2 });
      }
    });

    document.addEventListener('mouseout', (e) => {
      const tile = e.target.closest('.app-tile');
      const btn = e.target.closest('.aw-btn');
      if (tile || btn) {
        gsap.to(dot, { scale: 1, background: '#39ff14', duration: 0.2 });
        gsap.to(trail, { scale: 1, borderColor: 'rgba(57,255,20,0.3)', duration: 0.2 });
      }
    });

    // Click burst
    document.addEventListener('click', (e) => {
      gsap.fromTo(trail, {
        scale: 1,
        borderColor: 'rgba(57,255,20,0.8)',
        borderWidth: '2px'
      }, {
        scale: 3,
        borderColor: 'rgba(57,255,20,0)',
        borderWidth: '1px',
        duration: 0.4,
        ease: 'power2.out'
      });
    });
  }

  /* ---------- SSH BOOT SEQUENCE ---------- */
  function initSSH() {
    const content = document.getElementById('ssh-content');
    const cursor = document.getElementById('ssh-cursor');

    const lines = [
      { text: '$ ssh david@playground.dev', color: 'white', delay: 0 },
      { text: '', delay: 0.3 },
      { text: 'Connecting to playground.dev (192.168.1.337)...', color: 'dim', delay: 0.5 },
      { text: 'Connection established.', color: 'dim', delay: 0.3 },
      { text: '', delay: 0.1 },
      { text: '╔══════════════════════════════════════════════╗', color: 'green', delay: 0.1 },
      { text: '║                                              ║', color: 'green', delay: 0.05 },
      { text: '║    DAVID\'S PLAYGROUND ENTERTAINMENT SYSTEM   ║', color: 'cyan', delay: 0.05 },
      { text: '║                                              ║', color: 'green', delay: 0.05 },
      { text: '║    v2.0.0  |  "Every pixel is a person"      ║', color: 'yellow', delay: 0.05 },
      { text: '║                                              ║', color: 'green', delay: 0.05 },
      { text: '╚══════════════════════════════════════════════╝', color: 'green', delay: 0.1 },
      { text: '', delay: 0.2 },
      { text: 'Last login: Today from your imagination', color: 'dim', delay: 0.2 },
      { text: '', delay: 0.1 },
      { text: '[SYS] Loading game modules...', color: 'orange', delay: 0.3 },
      { text: '  ├── what-you-forgot     [OK]', color: 'green', delay: 0.15 },
      { text: '  ├── one-pixel-per-person [OK]', color: 'green', delay: 0.15 },
      { text: '  ├── about-david          [OK]', color: 'green', delay: 0.15 },
      { text: '  └── classified           [LOCKED]', color: 'yellow', delay: 0.15 },
      { text: '', delay: 0.2 },
      { text: '[SYS] All systems operational. 4 processes ready.', color: 'cyan', delay: 0.3 },
      { text: '[SYS] Initializing desktop environment...', color: 'orange', delay: 0.4 },
      { text: '', delay: 0.3 },
      { text: 'Welcome back, David.', color: 'white', delay: 0.5 },
    ];

    let totalDelay = 0.5;

    lines.forEach((line, i) => {
      totalDelay += line.delay;

      gsap.delayedCall(totalDelay, () => {
        const lineEl = document.createElement('div');
        if (line.color && line.color !== 'green') {
          lineEl.className = `line-${line.color}`;
        }

        if (line.text.startsWith('$ ')) {
          // Type effect for command lines
          typeText(lineEl, line.text, 40);
        } else {
          lineEl.textContent = line.text;
          gsap.from(lineEl, { opacity: 0, x: -3, duration: 0.15 });
        }

        content.appendChild(lineEl);
        // Keep cursor at end
        content.appendChild(cursor);
        // Auto-scroll
        content.scrollTop = content.scrollHeight;
      });
    });

    // After all lines, transition to desktop
    gsap.delayedCall(totalDelay + 1.2, () => {
      transitionToDesktop();
    });
  }

  function typeText(el, text, speed) {
    let i = 0;
    const interval = setInterval(() => {
      el.textContent = text.substring(0, i + 1);
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);
  }

  function transitionToDesktop() {
    const sshScreen = document.getElementById('ssh-screen');
    const desktop = document.getElementById('desktop');
    const topBar = document.getElementById('top-bar');
    const prompt = document.getElementById('terminal-prompt');
    const spotlight = document.getElementById('spotlight');

    const tl = gsap.timeline();

    // SSH screen glitches out
    tl.to(sshScreen, {
      opacity: 0,
      filter: 'brightness(3)',
      duration: 0.15
    })
    .set(sshScreen, { display: 'none' })

    // Desktop fades in
    .to(desktop, {
      opacity: 1,
      duration: 0.5
    })

    // Top bar slides down
    .to(topBar, {
      opacity: 1,
      y: 0,
      duration: 0.3,
      ease: 'power2.out'
    })

    // App tiles stagger in
    .from('.app-tile', {
      opacity: 0,
      y: 30,
      scale: 0.9,
      duration: 0.5,
      stagger: 0.12,
      ease: 'back.out(1.5)'
    })

    // Progress bars fill
    .call(() => {
      document.querySelectorAll('.tile-bar-fill').forEach((bar) => {
        const target = bar.dataset.fill;
        gsap.to(bar, {
          width: target + '%',
          duration: 0.8,
          ease: 'power2.out',
          delay: Math.random() * 0.3
        });
      });
    })

    // Terminal prompt slides up
    .to(prompt, {
      opacity: 1,
      duration: 0.3
    })

    // Enable spotlight
    .to(spotlight, {
      opacity: 1,
      duration: 1
    })

    // Type a welcome message in the prompt
    .call(() => {
      typePromptText('Welcome. Select a process to execute.');
    });

    // Start clock
    startClock();
    // Start matrix rain
    initMatrixRain();
    // Init tile interactions
    initTileInteractions();
  }

  /* ---------- BUILD APP GRID ---------- */
  function buildAppGrid() {
    const grid = document.getElementById('app-grid');

    APPS.forEach((app) => {
      const tile = document.createElement('div');
      tile.className = 'app-tile';
      tile.dataset.id = app.id;

      const fillPercent = app.status === 'ready' ? 65 + Math.random() * 35 : 15;

      tile.innerHTML = `
        <div class="tile-header">
          <div class="tile-icon" style="color:${app.color}">${app.icon}</div>
          <div>
            <div class="tile-name">${app.displayName}</div>
            <div class="tile-pid">PID ${app.pid}</div>
          </div>
        </div>
        <div class="tile-desc">${app.desc}</div>
        <div class="tile-bar">
          <div class="tile-bar-fill" data-fill="${Math.round(fillPercent)}" style="background:${app.color}"></div>
        </div>
        <div class="tile-run">
          <span class="tile-cmd">${app.cmd}</span>
          <span class="tile-status ${app.status}">${app.status === 'ready' ? 'READY' : 'LOCKED'}</span>
        </div>
      `;

      grid.appendChild(tile);
    });
  }

  /* ---------- TILE INTERACTIONS ---------- */
  function initTileInteractions() {
    document.querySelectorAll('.app-tile').forEach((tile) => {
      const appId = tile.dataset.id;
      const app = APPS.find(a => a.id === appId);

      // Hover: scan line effect + glow
      tile.addEventListener('mouseenter', () => {
        gsap.to(tile, {
          borderColor: app.color,
          boxShadow: `0 0 20px ${app.color}33, inset 0 0 20px ${app.color}11`,
          duration: 0.3
        });
        // Glitch the icon
        const icon = tile.querySelector('.tile-icon');
        gsap.to(icon, {
          textShadow: `0 0 20px ${app.color}, 2px 0 ${app.color}, -2px 0 #00f0ff`,
          duration: 0.2
        });
      });

      tile.addEventListener('mouseleave', () => {
        gsap.to(tile, {
          borderColor: '#3a4a3a',
          boxShadow: 'none',
          duration: 0.3
        });
        const icon = tile.querySelector('.tile-icon');
        gsap.to(icon, {
          textShadow: `0 0 8px currentColor`,
          duration: 0.3
        });
      });

      // Click: open app
      tile.addEventListener('click', () => {
        if (!app.url) {
          // Denied animation
          gsap.to(tile, {
            x: '+=8',
            duration: 0.04,
            repeat: 7,
            yoyo: true,
            ease: 'none',
            onComplete: () => gsap.set(tile, { x: 0 })
          });
          typePromptText(`access denied: ${app.name} requires elevated privileges`);
          return;
        }

        openApp(app, tile);
      });
    });
  }

  function openApp(app, tileEl) {
    const appWindow = document.getElementById('app-window');
    const iframe = document.getElementById('aw-iframe');
    const tabTitle = document.getElementById('aw-tab-title');
    const statusText = document.getElementById('aw-status');

    typePromptText(`executing ${app.cmd}...`);

    const tl = gsap.timeline();

    // Tile pulses and "uploads"
    tl.to(tileEl, {
      scale: 1.05,
      borderColor: app.color,
      boxShadow: `0 0 40px ${app.color}66`,
      duration: 0.2
    })
    .to(tileEl, {
      scale: 0.95,
      opacity: 0.5,
      duration: 0.15
    })
    // Screen flash
    .call(() => {
      gsap.fromTo(document.getElementById('desktop'), {
        filter: 'brightness(2)'
      }, {
        filter: 'brightness(1)',
        duration: 0.2
      });
    })
    // Show window
    .call(() => {
      tabTitle.textContent = app.name;
      statusText.textContent = `PID ${app.pid} | MEM ${Math.floor(Math.random() * 80 + 20)}MB | CPU ${Math.floor(Math.random() * 15 + 1)}%`;
      iframe.src = app.url;
      appWindow.style.display = 'flex';
    })
    .fromTo(appWindow, {
      opacity: 0,
      clipPath: 'inset(50% 50% 50% 50%)'
    }, {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.4,
      ease: 'power2.out'
    })
    // Scanline sweep on the window
    .call(() => {
      const sweep = document.createElement('div');
      sweep.style.cssText = `
        position: absolute; left: 0; right: 0; top: 0; height: 4px; z-index: 10;
        background: rgba(57,255,20,0.3);
        box-shadow: 0 0 20px rgba(57,255,20,0.2);
        pointer-events: none;
      `;
      appWindow.appendChild(sweep);
      gsap.to(sweep, {
        top: '100%',
        duration: 0.6,
        ease: 'none',
        onComplete: () => sweep.remove()
      });
    });
  }

  function closeApp() {
    const appWindow = document.getElementById('app-window');
    const iframe = document.getElementById('aw-iframe');

    gsap.to(appWindow, {
      opacity: 0,
      clipPath: 'inset(50% 50% 50% 50%)',
      duration: 0.3,
      ease: 'power2.in',
      onComplete: () => {
        appWindow.style.display = 'none';
        iframe.src = 'about:blank';

        // Reset tiles
        document.querySelectorAll('.app-tile').forEach(t => {
          gsap.to(t, { scale: 1, opacity: 1, duration: 0.3 });
        });
      }
    });

    typePromptText('process terminated. awaiting input.');
  }

  /* ---------- TERMINAL PROMPT ---------- */
  function typePromptText(text) {
    const input = document.getElementById('prompt-input');
    input.textContent = '';
    let i = 0;
    const interval = setInterval(() => {
      input.textContent = text.substring(0, i + 1);
      i++;
      if (i >= text.length) clearInterval(interval);
    }, 25);
  }

  /* ---------- MATRIX RAIN ---------- */
  function initMatrixRain() {
    const canvas = document.getElementById('matrix-rain');
    const ctx = canvas.getContext('2d');

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*+=<>{}[]|~';
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = Array.from({ length: columns }, () => Math.random() * canvas.height / fontSize);

    function draw() {
      ctx.fillStyle = 'rgba(10, 14, 20, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#39ff14';
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        ctx.globalAlpha = Math.random() * 0.5 + 0.1;
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
        ctx.globalAlpha = 1;

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 0.5;
      }

      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- CLOCK ---------- */
  function startClock() {
    const clockEl = document.getElementById('tb-clock');
    function update() {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString('en-GB');
    }
    update();
    setInterval(update, 1000);
  }

  /* ---------- INIT ---------- */
  buildAppGrid();
  initCursor();
  initSSH();

  // Window close/minimize buttons
  document.getElementById('aw-close').addEventListener('click', closeApp);
  document.getElementById('aw-min').addEventListener('click', closeApp);

})();
