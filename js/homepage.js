/* ============================================
   DAVID'S PLAYGROUND
   Modern macOS Desktop Theme
   Boot → Desktop with Dock, Windows, Apps
   ============================================ */

(function () {
  'use strict';

  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (isTouchDevice) document.body.classList.add('touch-device');

  // Audio context
  let _audioCtx = null;
  function getAudioCtx() {
    if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (_audioCtx.state === 'suspended') _audioCtx.resume();
    return _audioCtx;
  }
  function _unlockAudio() { getAudioCtx(); }
  document.addEventListener('click', _unlockAudio, { once: true });
  document.addEventListener('keydown', _unlockAudio, { once: true });
  document.addEventListener('touchstart', _unlockAudio, { once: true });

  // ══════════════════════════════════════════════
  // DATA
  // ══════════════════════════════════════════════

  const PROJECTS = {
    'what-you-forgot': { name: 'What You Forgot', url: 'games/what-you-forgot/index.html', icon: '🧠', color: '#667eea' },
    'one-pixel': { name: 'One Pixel', url: 'games/one-pixel/index.html', icon: '🎨', color: '#f472b6' },
    'cost-of-living': { name: 'Cost of Living', url: 'games/cost-of-living/index.html', icon: '📊', color: '#34d399' },
    'chess': { name: 'Chess', url: 'games/chess/index.html', viewerWidth: '360px', viewerHeight: '420px', icon: '♟️', color: '#1e1e1e' },
    'minesweeper': { name: 'Minesweeper', url: 'games/minesweeper/index.html', viewerWidth: '260px', viewerHeight: '340px', icon: '💣', color: '#6b7280' },
    'solitaire': { name: 'Solitaire', url: 'games/solitaire/index.html', icon: '🃏', color: '#059669' },
    'beat-breaker': { name: 'Beat Breaker', url: 'games/beat-breaker/index.html', icon: '🎵', color: '#e11d48' },
    'gravity-doodle': { name: 'Gravity Doodle', url: 'games/gravity-doodle/index.html', icon: '🌀', color: '#7c3aed' },
    'how-loud': { name: 'How Loud', url: 'games/how-loud/index.html', icon: '🔊', color: '#f59e0b' },
    'pixel-fossil': { name: 'Pixel Fossil', url: 'games/pixel-fossil/index.html', icon: '🦴', color: '#92400e' },
    'the-room': { name: 'The Room', url: 'games/the-room/index.html', icon: '🚪', color: '#374151' },
    'voxel-splat': { name: 'Voxel Splat', url: 'games/voxel-splat/index.html', icon: '🧊', color: '#0ea5e9' },
    'warp-mall': { name: 'Warp Mall', url: 'games/warp-mall/index.html', icon: '🛍️', color: '#c026d3' },
    'every-dollar': { name: 'Every Dollar', url: 'games/every-dollar/index.html', icon: '💵', color: '#16a34a' },
    'icon-maker': { name: '3D Icon Maker', url: 'https://base-lift-46646302.figma.site', newTab: true, icon: '🎲', color: '#6366f1' },
    'book-umbrella': { name: 'My Book', url: 'https://drive.google.com/file/d/1njtSyCovGBrPpZlYHectJ0Yi6eGlYP1T/view', newTab: true, icon: '📖', color: '#b45309' },
    'genie-studio': { name: 'Genie Studio', url: 'https://geniestudio.app', newTab: true, icon: '🧞', color: '#7c3aed' },
    'classified': { name: 'Classified', url: null, locked: true, icon: '🔒', color: '#374151' },
  };

  // Map dock items to window IDs
  const DOCK_WINDOW_MAP = {
    'finder': 'win-finder',
    'about': 'win-about',
    'terminal': 'win-terminal',
    'monitor': 'win-monitor',
    'notepad': 'win-notepad',
    'music': 'win-music',
    'photos': 'win-photos',
    'trash': 'win-trash',
    'paint': 'win-paint',
  };

  const MUSIC_TRACKS = [
    { name: 'Jazz Cafe Vibes', url: 'https://assets.mixkit.co/music/528/528.mp3' },
    { name: 'Romantic Jazz', url: 'https://assets.mixkit.co/music/752/752.mp3' },
    { name: 'Upbeat Jazz', url: 'https://assets.mixkit.co/music/644/644.mp3' },
    { name: 'Beautiful Dream', url: 'https://assets.mixkit.co/music/493/493.mp3' },
    { name: 'Kater St. Rag (1920s)', url: 'https://archive.org/download/Free_20s_Jazz_Collection/Bennie_Moten_Kater_St._Rag.mp3' },
    { name: 'Panama Jazz (1920s)', url: 'https://archive.org/download/Free_20s_Jazz_Collection/panama.mp3' },
  ];


  // ══════════════════════════════════════════════
  // BOOT SEQUENCE
  // ══════════════════════════════════════════════

  function startBoot() {
    const bootScreen = document.getElementById('boot-screen');
    const progressBar = document.getElementById('boot-progress-bar');
    if (!bootScreen || !progressBar) { revealDesktop(); return; }

    // Animate progress bar
    gsap.to(progressBar, {
      width: '100%',
      duration: 2.5,
      ease: 'power2.inOut',
      onComplete: () => {
        playStartupChime();
        gsap.to(bootScreen, {
          opacity: 0,
          duration: 0.5,
          delay: 0.3,
          onComplete: () => {
            bootScreen.style.display = 'none';
            revealDesktop();
          }
        });
      }
    });
  }

  function playStartupChime() {
    try {
      const ctx = getAudioCtx();
      const notes = [
        { freq: 523.25, start: 0, dur: 0.4 },
        { freq: 659.25, start: 0.08, dur: 0.35 },
        { freq: 783.99, start: 0.16, dur: 0.5 },
        { freq: 1046.5, start: 0.24, dur: 0.8 },
      ];
      notes.forEach(n => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = n.freq;
        gain.gain.setValueAtTime(0, ctx.currentTime + n.start);
        gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + n.start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + n.start + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + n.start);
        osc.stop(ctx.currentTime + n.start + n.dur);
      });
    } catch (e) { /* audio not available */ }
  }


  // ══════════════════════════════════════════════
  // DESKTOP REVEAL
  // ══════════════════════════════════════════════

  function revealDesktop() {
    const tl = gsap.timeline();
    tl.to('#desktop', { opacity: 1, duration: 0.6 })
      .from('#menubar', { y: -28, opacity: 0, duration: 0.4, ease: 'power2.out' }, '-=0.3')
      .from('#dock-container', { y: 80, opacity: 0, duration: 0.5, ease: 'back.out(1.4)' }, '-=0.2')
      .call(initDesktop);
  }


  // ══════════════════════════════════════════════
  // DESKTOP INIT
  // ══════════════════════════════════════════════

  let desktopInitialized = false;

  function initDesktop() {
    if (desktopInitialized) return;
    desktopInitialized = true;

    startClock();
    initDock();
    initWindowManagement();
    initMenuBar();
    initTerminal();
    initMonitorPanel();
    initMusicPlayer();
    initPhotosGrid();
    initPaintApp();
    initFinderWindow();
    initProjectViewer();
    initEasterEggs();
    initIdleScreensaver();
  }


  // ══════════════════════════════════════════════
  // CLOCK
  // ══════════════════════════════════════════════

  function startClock() {
    const el = document.getElementById('menubar-clock');
    if (!el) return;
    function tick() {
      const d = new Date();
      const day = d.toLocaleDateString('en-US', { weekday: 'short' });
      const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      el.textContent = `${day} ${date} ${time}`;
    }
    tick();
    setInterval(tick, 10000);
  }


  // ══════════════════════════════════════════════
  // DOCK
  // ══════════════════════════════════════════════

  function initDock() {
    const dock = document.getElementById('dock');
    if (!dock) return;

    const items = dock.querySelectorAll('.dock-item');

    // Click handler
    items.forEach(item => {
      item.addEventListener('click', () => {
        const appId = item.dataset.app;
        const winId = DOCK_WINDOW_MAP[appId];
        if (winId) {
          const win = document.getElementById(winId);
          if (win) {
            bringWindowToFront(win);
            // Bounce animation
            item.classList.add('bouncing');
            setTimeout(() => item.classList.remove('bouncing'), 700);
            // Mark active
            item.classList.add('active');
            // Start monitor if needed
            if (winId === 'win-monitor') startMonitorAnimations();
          }
        }
      });
    });

    // Magnification on mousemove (desktop only)
    if (!isTouchDevice) {
      dock.addEventListener('mousemove', (e) => {
        const dockRect = dock.getBoundingClientRect();
        items.forEach(item => {
          if (item.classList.contains('dock-separator')) return;
          const itemRect = item.getBoundingClientRect();
          const itemCenterX = itemRect.left + itemRect.width / 2;
          const distance = Math.abs(e.clientX - itemCenterX);
          const maxDist = 120;
          const minScale = 1;
          const maxScale = 1.5;

          if (distance < maxDist) {
            const ratio = 1 - (distance / maxDist);
            const scale = minScale + (maxScale - minScale) * Math.pow(ratio, 2);
            item.style.transform = `scale(${scale})`;
          } else {
            item.style.transform = 'scale(1)';
          }
        });
      });

      dock.addEventListener('mouseleave', () => {
        items.forEach(item => {
          item.style.transform = 'scale(1)';
        });
      });
    }
  }

  // Update dock indicators based on open windows
  function updateDockIndicators() {
    document.querySelectorAll('.dock-item').forEach(item => {
      const appId = item.dataset.app;
      const winId = DOCK_WINDOW_MAP[appId];
      if (winId) {
        const win = document.getElementById(winId);
        if (win && win.classList.contains('visible')) {
          item.classList.add('active');
        } else {
          item.classList.remove('active');
        }
      }
    });
  }


  // ══════════════════════════════════════════════
  // WINDOW MANAGEMENT
  // ══════════════════════════════════════════════

  let topZ = 200;

  function initWindowManagement() {
    document.querySelectorAll('.window').forEach(win => {
      // Click to bring to front
      win.addEventListener('mousedown', () => bringWindowToFront(win));
      win.addEventListener('touchstart', () => bringWindowToFront(win), { passive: true });

      // Traffic light buttons
      win.querySelectorAll('.window-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const action = btn.dataset.action;

          if (action === 'close') {
            gsap.to(win, {
              scale: 0.95, opacity: 0, duration: 0.2, ease: 'power2.in',
              onComplete: () => {
                win.classList.remove('visible');
                gsap.set(win, { scale: 1, opacity: 1 });
                updateDockIndicators();
              }
            });
          } else if (action === 'minimize') {
            gsap.to(win, {
              scale: 0.5, opacity: 0, y: window.innerHeight, duration: 0.35, ease: 'power3.in',
              onComplete: () => {
                win.classList.remove('visible');
                gsap.set(win, { scale: 1, opacity: 1, y: 0 });
                updateDockIndicators();
              }
            });
          } else if (action === 'maximize') {
            const menuH = document.getElementById('menubar').offsetHeight;
            const dockH = 80;
            if (win.dataset.maximized === 'true') {
              // Restore
              win.style.left = win.dataset.origLeft;
              win.style.top = win.dataset.origTop;
              win.style.width = win.dataset.origWidth;
              win.style.height = win.dataset.origHeight;
              win.dataset.maximized = 'false';
            } else {
              // Save original
              win.dataset.origLeft = win.style.left;
              win.dataset.origTop = win.style.top;
              win.dataset.origWidth = win.style.width;
              win.dataset.origHeight = win.style.height;
              // Maximize
              win.style.left = '0px';
              win.style.top = menuH + 'px';
              win.style.width = '100vw';
              win.style.height = `calc(100vh - ${menuH + dockH}px)`;
              win.dataset.maximized = 'true';
            }
          }
        });
      });

      // Drag via titlebar
      const titlebar = win.querySelector('[data-draggable]');
      if (titlebar) {
        let isDragging = false;
        let startX, startY, origLeft, origTop;

        titlebar.addEventListener('mousedown', (e) => {
          if (e.target.closest('.window-btn') || e.target.closest('.window-controls')) return;
          isDragging = true;
          startX = e.clientX;
          startY = e.clientY;
          origLeft = win.offsetLeft;
          origTop = win.offsetTop;
          bringWindowToFront(win);
          e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
          if (!isDragging) return;
          win.style.left = (origLeft + e.clientX - startX) + 'px';
          win.style.top = (origTop + e.clientY - startY) + 'px';
          // Un-maximize on drag
          if (win.dataset.maximized === 'true') {
            win.dataset.maximized = 'false';
          }
        });

        document.addEventListener('mouseup', () => { isDragging = false; });

        // Touch drag
        titlebar.addEventListener('touchstart', (e) => {
          if (e.target.closest('.window-btn') || e.target.closest('.window-controls')) return;
          isDragging = true;
          const touch = e.touches[0];
          startX = touch.clientX;
          startY = touch.clientY;
          origLeft = win.offsetLeft;
          origTop = win.offsetTop;
          bringWindowToFront(win);
        }, { passive: true });

        document.addEventListener('touchmove', (e) => {
          if (!isDragging) return;
          e.preventDefault();
          const touch = e.touches[0];
          win.style.left = (origLeft + touch.clientX - startX) + 'px';
          win.style.top = (origTop + touch.clientY - startY) + 'px';
        }, { passive: false });

        document.addEventListener('touchend', () => { isDragging = false; });
      }
    });
  }

  function bringWindowToFront(win) {
    if (!win) return;
    if (!win.classList.contains('visible')) {
      win.classList.add('visible');
      gsap.from(win, { scale: 0.92, opacity: 0, duration: 0.25, ease: 'power2.out' });
    }
    topZ++;
    win.style.zIndex = topZ;
    document.querySelectorAll('.window').forEach(w => w.classList.toggle('inactive', w !== win));
    updateDockIndicators();
  }
  window.bringWindowToFront = bringWindowToFront;


  // ══════════════════════════════════════════════
  // MENU BAR
  // ══════════════════════════════════════════════

  function initMenuBar() {
    let openMenu = null;

    document.querySelectorAll('.menu-item[data-menu]').forEach(item => {
      const menuId = item.dataset.menu;
      const dropdown = document.getElementById('menu-' + menuId);
      if (!dropdown) return;

      item.addEventListener('click', (e) => {
        e.stopPropagation();
        if (openMenu === dropdown) { closeAllMenus(); return; }
        closeAllMenus();
        const rect = item.getBoundingClientRect();
        dropdown.style.left = rect.left + 'px';
        dropdown.classList.add('open');
        item.classList.add('active');
        openMenu = dropdown;
      });

      item.addEventListener('mouseenter', () => {
        if (openMenu && openMenu !== dropdown) {
          closeAllMenus();
          const rect = item.getBoundingClientRect();
          dropdown.style.left = rect.left + 'px';
          dropdown.classList.add('open');
          item.classList.add('active');
          openMenu = dropdown;
        }
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.menu-item') && !e.target.closest('.menu-dropdown')) {
        closeAllMenus();
      }
    });

    document.querySelectorAll('.menu-dd-item[data-action]').forEach(item => {
      item.addEventListener('click', () => {
        const action = item.dataset.action;
        closeAllMenus();
        handleMenuAction(action);
      });
    });

    function closeAllMenus() {
      document.querySelectorAll('.menu-dropdown').forEach(d => d.classList.remove('open'));
      document.querySelectorAll('.menu-item').forEach(i => i.classList.remove('active'));
      openMenu = null;
    }
  }

  function handleMenuAction(action) {
    switch (action) {
      case 'about':
      case 'about-system':
        bringWindowToFront(document.getElementById('win-about'));
        break;
      case 'toggle-terminal':
        bringWindowToFront(document.getElementById('win-terminal'));
        break;
      case 'toggle-monitor':
        bringWindowToFront(document.getElementById('win-monitor'));
        startMonitorAnimations();
        break;
      case 'party':
        activatePartyMode();
        break;
      case 'window-bomb':
        windowBomb();
        break;
      case 'restart':
        gsap.to('#desktop', { opacity: 0, duration: 0.5, onComplete: () => location.reload() });
        break;
      case 'show-help':
        showNotification('Click dock icons to open apps. Use the Terminal for commands.');
        break;
      case 'terminal-help':
        bringWindowToFront(document.getElementById('win-terminal'));
        const output = document.getElementById('terminal-output');
        if (output) appendOutput(output, 'Commands: help, projects, open <name>, about, clear, sudo, party, bomb');
        break;
    }
  }


  // ══════════════════════════════════════════════
  // FINDER / PROJECTS WINDOW
  // ══════════════════════════════════════════════

  function initFinderWindow() {
    const container = document.getElementById('finder-content');
    if (!container) return;

    // Group projects
    const games = [];
    const tools = [];

    Object.entries(PROJECTS).forEach(([id, p]) => {
      if (p.newTab) {
        tools.push({ id, ...p });
      } else {
        games.push({ id, ...p });
      }
    });

    function createGrid(items, title) {
      const section = document.createElement('div');
      const heading = document.createElement('div');
      heading.className = 'finder-section-title';
      heading.textContent = title;
      section.appendChild(heading);

      const grid = document.createElement('div');
      grid.className = 'finder-grid';

      items.forEach(item => {
        const el = document.createElement('div');
        el.className = 'finder-item' + (item.locked ? ' locked' : '');
        el.innerHTML = `
          <div class="finder-item-icon" style="background:${item.color || '#6b7280'}">${item.icon || '📁'}</div>
          <div class="finder-item-label">${item.name}</div>
        `;
        el.addEventListener('click', () => {
          // Select
          container.querySelectorAll('.finder-item').forEach(i => i.classList.remove('selected'));
          el.classList.add('selected');
        });

        el.addEventListener('dblclick', () => handleProjectOpen(item));

        // Touch: single tap opens on mobile
        if (isTouchDevice) {
          el.addEventListener('click', () => handleProjectOpen(item));
        }

        grid.appendChild(el);
      });

      section.appendChild(grid);
      return section;
    }

    container.appendChild(createGrid(games, 'Games & Projects'));
    container.appendChild(createGrid(tools, 'Tools & Links'));
  }

  function handleProjectOpen(project) {
    if (project.locked) {
      showNotification('Access Denied — Classified');
      return;
    }
    if (project.url) {
      if (project.newTab) {
        window.open(project.url, '_blank');
      } else {
        openProjectViewer(project.name, project.url, project.viewerWidth, project.viewerHeight);
      }
    }
  }


  // ══════════════════════════════════════════════
  // PROJECT VIEWER
  // ══════════════════════════════════════════════

  function initProjectViewer() {
    const closeBtn = document.getElementById('viewer-close');
    if (closeBtn) closeBtn.addEventListener('click', closeProjectViewer);

    document.addEventListener('keydown', (e) => {
      const viewer = document.getElementById('project-viewer');
      if (e.key === 'Escape' && viewer && !viewer.classList.contains('hidden')) {
        closeProjectViewer();
      }
    });

    window.addEventListener('message', (e) => {
      if (e.data === 'close-viewer') closeProjectViewer();
    });
  }

  function openProjectViewer(title, url, width, height) {
    const viewer = document.getElementById('project-viewer');
    const titleEl = document.getElementById('viewer-title');
    const iframe = document.getElementById('viewer-iframe');
    const chrome = viewer.querySelector('.viewer-chrome');

    chrome.style.width = width || '90vw';
    chrome.style.height = height || '85vh';

    titleEl.textContent = title;
    iframe.src = url;
    viewer.classList.remove('hidden');
    gsap.from('.viewer-chrome', { scale: 0.9, opacity: 0, duration: 0.3, ease: 'power2.out' });
  }
  window.openProjectViewer = openProjectViewer;

  function closeProjectViewer() {
    const viewer = document.getElementById('project-viewer');
    const iframe = document.getElementById('viewer-iframe');
    gsap.to('.viewer-chrome', {
      scale: 0.9, opacity: 0, duration: 0.2, ease: 'power2.in',
      onComplete: () => {
        viewer.classList.add('hidden');
        iframe.src = '';
        gsap.set('.viewer-chrome', { scale: 1, opacity: 1 });
      }
    });
  }


  // ══════════════════════════════════════════════
  // TERMINAL
  // ══════════════════════════════════════════════

  function initTerminal() {
    const input = document.getElementById('prompt-input');
    const output = document.getElementById('terminal-output');
    if (!input || !output) return;

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const cmd = input.value.trim().toLowerCase();
        input.value = '';
        if (cmd) processCommand(cmd, output);
      }
    });

    const panel = input.closest('.window');
    if (panel) {
      panel.querySelector('.window-body').addEventListener('click', () => input.focus());
    }
    appendOutput(output, 'Welcome to David\'s Playground. Type "help" for commands.');
  }

  function appendOutput(container, text, className) {
    const line = document.createElement('div');
    line.className = 'term-line' + (className ? ' ' + className : '');
    line.textContent = text;
    container.appendChild(line);
    container.scrollTop = container.scrollHeight;
    gsap.from(line, { opacity: 0, x: -4, duration: 0.15 });
  }

  function processCommand(cmd, output) {
    appendOutput(output, '~ % ' + cmd, 'term-cmd');

    switch (cmd) {
      case 'help':
        appendOutput(output, 'Commands: help, projects, open <name>, about, clear, sudo, party, bomb');
        break;
      case 'projects':
        Object.entries(PROJECTS).forEach(([id, p]) => {
          appendOutput(output, `  ${p.icon || '📁'} ${p.name} — ${p.locked ? '[LOCKED]' : '[ACTIVE]'}`);
        });
        break;
      case 'about':
        bringWindowToFront(document.getElementById('win-about'));
        appendOutput(output, 'Opening About...');
        break;
      case 'clear':
        output.innerHTML = '';
        break;
      case 'sudo': case 'sudo su': case 'sudo rm -rf /': {
        appendOutput(output, 'Permission denied', 'term-error');
        break;
      }
      case 'party':
        activatePartyMode();
        appendOutput(output, 'Party mode activated!');
        break;
      case 'bomb':
        windowBomb();
        appendOutput(output, 'Window bomb deployed!');
        break;
      default:
        if (cmd.startsWith('open ')) {
          const name = cmd.slice(5).trim();
          const match = Object.entries(PROJECTS).find(([id, p]) => id === name || p.name.toLowerCase() === name);
          if (match) {
            const [id, project] = match;
            if (project.locked) { appendOutput(output, 'Access denied — classified', 'term-error'); }
            else if (project.url) {
              appendOutput(output, `Opening ${project.name}...`);
              if (project.newTab) window.open(project.url, '_blank');
              else openProjectViewer(project.name, project.url, project.viewerWidth, project.viewerHeight);
            }
          } else { appendOutput(output, `Unknown project: ${name}`, 'term-error'); }
        } else {
          appendOutput(output, `command not found: ${cmd}`, 'term-error');
        }
        break;
    }
  }


  // ══════════════════════════════════════════════
  // SYSTEM MONITOR
  // ══════════════════════════════════════════════

  function initMonitorPanel() {
    window._monitorMetrics = [
      { id: 'cpu', target: 70 + Math.random() * 25 },
      { id: 'mem', target: 50 + Math.random() * 30 },
      { id: 'net', target: 20 + Math.random() * 40 },
      { id: 'dsk', target: 40 + Math.random() * 35 },
    ];
    window._monitorStarted = false;
  }

  function startMonitorAnimations() {
    if (window._monitorStarted) return;
    window._monitorStarted = true;
    const metrics = window._monitorMetrics;
    if (!metrics) return;

    metrics.forEach((m, i) => {
      const bar = document.getElementById(`mon-${m.id}`);
      const val = document.getElementById(`mon-${m.id}-val`);
      if (!bar || !val) return;
      gsap.to({ v: 0 }, {
        v: m.target, duration: 1.5, delay: 0.2 + i * 0.15, ease: 'power2.out',
        onUpdate: function () {
          const v = this.targets()[0].v;
          bar.style.width = v + '%';
          val.textContent = Math.round(v) + '%';
        }
      });
    });

    gsap.delayedCall(2.5, () => {
      metrics.forEach(m => {
        const bar = document.getElementById(`mon-${m.id}`);
        const val = document.getElementById(`mon-${m.id}-val`);
        if (!bar || !val) return;
        gsap.to({ v: m.target }, {
          v: m.target + (Math.random() - 0.5) * 10, duration: 3 + Math.random() * 2, repeat: -1, yoyo: true, ease: 'sine.inOut',
          onUpdate: function () {
            const v = this.targets()[0].v;
            bar.style.width = Math.max(0, Math.min(100, v)) + '%';
            val.textContent = Math.round(v) + '%';
          }
        });
      });
    });
  }


  // ══════════════════════════════════════════════
  // MUSIC PLAYER
  // ══════════════════════════════════════════════

  function initMusicPlayer() {
    let trackIdx = 0;
    let isPlaying = false;
    let audio = new Audio();
    let progressRAF = null;

    const display = document.getElementById('music-display');
    const trackName = document.getElementById('music-track-name');
    const barFill = document.getElementById('music-bar-fill');
    const playBtn = document.getElementById('music-play');
    const prevBtn = document.getElementById('music-prev');
    const nextBtn = document.getElementById('music-next');
    if (!display || !playBtn) return;

    audio.crossOrigin = 'anonymous';
    audio.volume = 0.5;

    function loadTrack() {
      const track = MUSIC_TRACKS[trackIdx];
      trackName.textContent = track.name;
      display.textContent = '♪ Loading...';
      audio.src = track.url;
      audio.load();
    }

    function updateProgress() {
      if (audio.duration && isFinite(audio.duration)) {
        const pct = (audio.currentTime / audio.duration) * 100;
        barFill.style.width = pct + '%';
      }
      if (isPlaying) progressRAF = requestAnimationFrame(updateProgress);
    }

    audio.addEventListener('canplay', () => {
      display.textContent = isPlaying ? '♪ Now Playing' : '♪ Ready';
      if (isPlaying) audio.play().catch(() => { });
    });

    audio.addEventListener('ended', () => {
      trackIdx = (trackIdx + 1) % MUSIC_TRACKS.length;
      loadTrack();
    });

    audio.addEventListener('error', () => {
      display.textContent = '✕ Could not load';
    });

    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playBtn.textContent = isPlaying ? '⏸' : '▶';
      if (isPlaying) {
        if (!audio.src || audio.src === '') loadTrack();
        audio.play().catch(() => { display.textContent = '♪ Click again'; });
        display.textContent = '♪ Now Playing';
        updateProgress();
      } else {
        audio.pause();
        display.textContent = '♪ Paused';
        if (progressRAF) cancelAnimationFrame(progressRAF);
      }
    });

    prevBtn.addEventListener('click', () => {
      trackIdx = (trackIdx - 1 + MUSIC_TRACKS.length) % MUSIC_TRACKS.length;
      barFill.style.width = '0%';
      loadTrack();
    });

    nextBtn.addEventListener('click', () => {
      trackIdx = (trackIdx + 1) % MUSIC_TRACKS.length;
      barFill.style.width = '0%';
      loadTrack();
    });

    loadTrack();
  }


  // ══════════════════════════════════════════════
  // PHOTOS GRID
  // ══════════════════════════════════════════════

  function initPhotosGrid() {
    const grid = document.getElementById('photos-grid');
    if (!grid) return;

    const photoDesigns = [
      '<svg viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="4" fill="#e8f4fd"/><polygon points="0,64 20,20 40,64" fill="#4a90d9" opacity="0.8"/><polygon points="30,64 45,30 64,64" fill="#2d6cb4" opacity="0.6"/><circle cx="50" cy="12" r="6" fill="#fbbf24"/></svg>',
      '<svg viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="4" fill="#fef3c7"/><circle cx="32" cy="32" r="24" fill="#f59e0b" opacity="0.3"/><circle cx="24" cy="26" r="3" fill="#92400e"/><circle cx="40" cy="26" r="3" fill="#92400e"/><path d="M22 40 Q32 48 42 40" stroke="#92400e" stroke-width="2.5" fill="none"/></svg>',
      '<svg viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="4" fill="#ecfdf5"/><rect x="16" y="32" width="32" height="24" rx="2" fill="#6ee7b7"/><polygon points="8,34 32,12 56,34" fill="#34d399"/><rect x="26" y="42" width="12" height="14" fill="#065f46"/></svg>',
      '<svg viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="4" fill="#fdf4ff"/><polygon points="32,6 38,22 56,22 42,34 47,52 32,42 17,52 22,34 8,22 26,22" fill="#c084fc"/></svg>',
      '<svg viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="4" fill="#fef2f2"/><circle cx="32" cy="34" r="18" fill="#fca5a5"/><polygon points="18,20 14,6 26,18" fill="#fca5a5"/><polygon points="46,20 50,6 38,18" fill="#fca5a5"/><rect x="26" y="30" width="3" height="3" rx="1" fill="#1f2937"/><rect x="35" y="30" width="3" height="3" rx="1" fill="#1f2937"/><circle cx="32" cy="38" r="2" fill="#f87171"/></svg>',
      '<svg viewBox="0 0 64 64" fill="none"><rect width="64" height="64" rx="4" fill="#eef2ff"/><rect x="10" y="10" width="20" height="44" rx="2" fill="#818cf8"/><rect x="34" y="10" width="20" height="20" rx="2" fill="#a78bfa"/><rect x="34" y="34" width="20" height="20" rx="2" fill="#6366f1"/></svg>',
    ];

    photoDesigns.forEach((svg) => {
      const thumb = document.createElement('div');
      thumb.className = 'photo-thumb';
      thumb.innerHTML = svg;
      thumb.addEventListener('click', () => {
        gsap.to(thumb, { scale: 0.95, duration: 0.1, yoyo: true, repeat: 1 });
      });
      grid.appendChild(thumb);
    });
  }


  // ══════════════════════════════════════════════
  // PAINT APP
  // ══════════════════════════════════════════════

  function initPaintApp() {
    const canvas = document.getElementById('paint-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let tool = 'pencil';
    let lineWidth = 2;
    let fgColor = '#000';
    let bgColor = '#fff';
    let drawing = false;
    let lastX = 0, lastY = 0;
    let startX = 0, startY = 0;
    let snapshot = null;

    document.querySelectorAll('.paint-tool[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.paint-tool[data-tool]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tool = btn.dataset.tool;
      });
    });

    document.querySelectorAll('.paint-tool[data-size]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.paint-size').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        lineWidth = parseInt(btn.dataset.size);
      });
    });

    const fgBtn = document.getElementById('paint-fg');
    const bgBtn = document.getElementById('paint-bg');
    if (fgBtn) fgBtn.addEventListener('click', () => {
      [fgColor, bgColor] = [bgColor, fgColor];
      fgBtn.style.background = fgColor;
      bgBtn.style.background = bgColor;
    });

    document.querySelectorAll('.paint-tool[data-action="clear"]').forEach(btn => {
      btn.addEventListener('click', () => {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      });
    });

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height)
      };
    }

    function floodFill(sx, sy, fillColor) {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const w = canvas.width;
      const idx = (Math.floor(sy) * w + Math.floor(sx)) * 4;
      const targetR = data[idx], targetG = data[idx + 1], targetB = data[idx + 2];
      const tc = document.createElement('canvas').getContext('2d');
      tc.fillStyle = fillColor;
      tc.fillRect(0, 0, 1, 1);
      const fc = tc.getImageData(0, 0, 1, 1).data;
      if (targetR === fc[0] && targetG === fc[1] && targetB === fc[2]) return;
      const stack = [[Math.floor(sx), Math.floor(sy)]];
      const visited = new Set();
      while (stack.length > 0) {
        const [x, y] = stack.pop();
        const i = (y * w + x) * 4;
        if (x < 0 || x >= w || y < 0 || y >= canvas.height) continue;
        const key = y * w + x;
        if (visited.has(key)) continue;
        if (Math.abs(data[i] - targetR) > 10 || Math.abs(data[i + 1] - targetG) > 10 || Math.abs(data[i + 2] - targetB) > 10) continue;
        visited.add(key);
        data[i] = fc[0]; data[i + 1] = fc[1]; data[i + 2] = fc[2]; data[i + 3] = 255;
        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
        if (visited.size > 200000) break;
      }
      ctx.putImageData(imageData, 0, 0);
    }

    function handleDrawStart(e) {
      const pos = getPos(e);
      drawing = true;
      lastX = pos.x; lastY = pos.y;
      startX = pos.x; startY = pos.y;
      if (tool === 'fill') { floodFill(pos.x, pos.y, fgColor); drawing = false; return; }
      if (tool === 'line' || tool === 'rect' || tool === 'circle') {
        snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      }
      if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
        ctx.beginPath(); ctx.moveTo(pos.x, pos.y);
      }
    }

    function handleDrawMove(e) {
      if (!drawing) return;
      const pos = getPos(e);
      if (tool === 'pencil' || tool === 'brush') {
        ctx.strokeStyle = fgColor;
        ctx.lineWidth = tool === 'brush' ? lineWidth * 2 : lineWidth;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.lineTo(pos.x, pos.y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pos.x, pos.y);
      } else if (tool === 'eraser') {
        ctx.strokeStyle = bgColor; ctx.lineWidth = lineWidth * 3; ctx.lineCap = 'round';
        ctx.lineTo(pos.x, pos.y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(pos.x, pos.y);
      } else if (tool === 'line' || tool === 'rect' || tool === 'circle') {
        ctx.putImageData(snapshot, 0, 0);
        ctx.strokeStyle = fgColor; ctx.lineWidth = lineWidth; ctx.lineCap = 'round';
        if (tool === 'line') {
          ctx.beginPath(); ctx.moveTo(startX, startY); ctx.lineTo(pos.x, pos.y); ctx.stroke();
        } else if (tool === 'rect') {
          ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
        } else if (tool === 'circle') {
          const rx = Math.abs(pos.x - startX) / 2;
          const ry = Math.abs(pos.y - startY) / 2;
          const cx = startX + (pos.x - startX) / 2;
          const cy = startY + (pos.y - startY) / 2;
          ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      lastX = pos.x; lastY = pos.y;
    }

    function handleDrawEnd() { drawing = false; snapshot = null; }

    canvas.addEventListener('mousedown', handleDrawStart);
    canvas.addEventListener('mousemove', handleDrawMove);
    canvas.addEventListener('mouseup', handleDrawEnd);
    canvas.addEventListener('mouseleave', handleDrawEnd);
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); handleDrawStart(e); }, { passive: false });
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); handleDrawMove(e); }, { passive: false });
    canvas.addEventListener('touchend', handleDrawEnd);
  }


  // ══════════════════════════════════════════════
  // NOTIFICATION
  // ══════════════════════════════════════════════

  function showNotification(text) {
    const notif = document.createElement('div');
    notif.className = 'notification';
    notif.textContent = text;
    document.body.appendChild(notif);
    gsap.from(notif, { opacity: 0, y: -10, x: 20, duration: 0.3 });
    gsap.to(notif, { opacity: 0, y: -10, duration: 0.3, delay: 3, onComplete: () => notif.remove() });
  }


  // ══════════════════════════════════════════════
  // EASTER EGGS
  // ══════════════════════════════════════════════

  function initEasterEggs() {
    // Konami code
    const konami = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65];
    let konamiIdx = 0;
    document.addEventListener('keydown', (e) => {
      if (document.getElementById('prompt-input') === document.activeElement) return;
      if (e.keyCode === konami[konamiIdx]) {
        konamiIdx++;
        if (konamiIdx === konami.length) { konamiIdx = 0; activatePartyMode(); }
      } else { konamiIdx = 0; }
    });
  }

  function activatePartyMode() {
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;z-index:99998;pointer-events:none;border-radius:0;';
    document.body.appendChild(flash);

    let i = 0;
    const colors = ['#ff5f57', '#febc2e', '#28c840', '#007aff', '#af52de', '#ff2d55'];
    const interval = setInterval(() => {
      flash.style.background = colors[i % colors.length] + '40';
      i++;
      if (i > 12) {
        clearInterval(interval);
        flash.remove();
      }
    }, 100);

    document.querySelectorAll('.window.visible').forEach((win, idx) => {
      gsap.to(win, {
        rotation: (Math.random() - 0.5) * 6, duration: 0.2, delay: idx * 0.05,
        yoyo: true, repeat: 3, onComplete: () => gsap.set(win, { rotation: 0 })
      });
    });
  }


  // ══════════════════════════════════════════════
  // WINDOW BOMB
  // ══════════════════════════════════════════════

  function windowBomb() {
    const messages = [
      'Error: Too many windows', 'Warning: Memory full', 'Alert: System overload',
      'Notice: Chaos detected', 'Error: Fun overflow', 'Warning: Desktop full',
      'Notice: Please stop', 'Error: Window limit exceeded', 'Alert: This is fine.',
      'Warning: Stack overflow', 'Error: Out of pixels',
    ];
    const desktop = document.getElementById('desktop');
    if (!desktop) return;

    let count = 0;
    const maxWindows = 20;
    const interval = setInterval(() => {
      if (count >= maxWindows) { clearInterval(interval); return; }

      const w = 220 + Math.random() * 160;
      const x = Math.random() * (window.innerWidth - w);
      const y = 30 + Math.random() * (window.innerHeight - 140);
      const msg = messages[count % messages.length];

      const win = document.createElement('div');
      win.className = 'window visible';
      win.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;z-index:${300 + count};border-radius:var(--radius-window);`;
      win.innerHTML = `
        <div class="window-titlebar">
          <div class="window-controls">
            <button class="window-btn close"></button>
            <button class="window-btn minimize"></button>
            <button class="window-btn maximize"></button>
          </div>
          <span class="window-title">${msg.split(':')[0]}</span>
        </div>
        <div class="window-body" style="padding:16px;text-align:center;">
          <div style="font-size:13px;margin-bottom:10px;">${msg}</div>
          <button class="btn btn-primary bomb-ok" style="font-size:12px;padding:6px 20px;">OK</button>
        </div>
      `;
      desktop.appendChild(win);

      gsap.from(win, { scale: 0.4, opacity: 0, rotation: (Math.random() - 0.5) * 15, duration: 0.25, ease: 'back.out(1.5)' });

      win.querySelector('.bomb-ok').addEventListener('click', () => {
        gsap.to(win, { scale: 0, opacity: 0, duration: 0.15, onComplete: () => win.remove() });
      });
      win.querySelector('.window-btn.close').addEventListener('click', () => {
        gsap.to(win, { scale: 0, opacity: 0, duration: 0.15, onComplete: () => win.remove() });
      });

      count++;
    }, 100);
  }


  // ══════════════════════════════════════════════
  // SCREENSAVER — Floating clock
  // ══════════════════════════════════════════════

  let idleTimer;

  function initIdleScreensaver() {
    resetIdleTimer();
    document.addEventListener('keydown', wakeFromScreensaver);
    document.addEventListener('click', wakeFromScreensaver);
    document.addEventListener('mousemove', () => resetIdleTimer());
    document.addEventListener('touchstart', wakeFromScreensaver, { passive: true });
    document.addEventListener('touchstart', () => resetIdleTimer(), { passive: true });
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(activateScreensaver, 120000);
  }

  function activateScreensaver() {
    const ss = document.getElementById('screensaver');
    const canvas = document.getElementById('screensaver-canvas');
    if (!ss || !canvas) return;
    ss.style.display = 'flex';
    gsap.to(ss, { opacity: 1, duration: 1 });

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let clockX = canvas.width / 2;
    let clockY = canvas.height / 2;
    let vx = 0.5;
    let vy = 0.3;

    let animId;
    function animate() {
      if (ss.style.display === 'none') return;

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Move clock
      clockX += vx;
      clockY += vy;
      if (clockX < 100 || clockX > canvas.width - 100) vx *= -1;
      if (clockY < 40 || clockY > canvas.height - 40) vy *= -1;

      // Draw time
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = '48px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(timeStr, clockX, clockY);

      // Date below
      const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      ctx.font = '16px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fillText(dateStr, clockX, clockY + 36);

      animId = requestAnimationFrame(animate);
    }
    animate();
    window._ssAnimId = animId;
  }

  function wakeFromScreensaver() {
    const ss = document.getElementById('screensaver');
    if (ss && ss.style.display !== 'none' && ss.style.display !== '') {
      ss.style.display = 'none';
      gsap.set(ss, { opacity: 0 });
      if (window._ssAnimId) cancelAnimationFrame(window._ssAnimId);
    }
    resetIdleTimer();
  }


  // ══════════════════════════════════════════════
  // INIT
  // ══════════════════════════════════════════════

  // Prevent pinch-to-zoom on touch devices
  if (isTouchDevice) {
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('gesturechange', (e) => e.preventDefault());
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });
  }

  // Start boot sequence
  startBoot();

})();
