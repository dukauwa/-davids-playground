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

  // Design projects from commissioner.design
  const DESIGN_PROJECTS = {
    'grain': {
      name: 'Grain',
      icon: '🌾',
      color: '#59BFCE',
      tags: ['Design Strategy', 'UX Design', 'Visual Design', 'Motion Design'],
      description: 'Led design strategy and crafted end-to-end UX for Grain, focusing on creating meaningful product experiences through visual and motion design.',
      category: 'design'
    },
    'cpk': {
      name: 'California Pizza Kitchen',
      icon: '🍕',
      color: '#e85d04',
      tags: ['UX Design', 'Visual Design'],
      description: 'Redesigned the digital experience for California Pizza Kitchen, delivering intuitive UX flows and polished visual design.',
      category: 'design'
    },
    'saloncentric': {
      name: 'SalonCentric',
      icon: '💇',
      color: '#d63384',
      tags: ['UX Design', 'User Research', 'Visual Design', 'Motion Design'],
      description: 'Conducted user research and designed comprehensive UX for SalonCentric, enhancing the B2B beauty supply experience.',
      category: 'design'
    },
  };

  const GAME_PROJECTS = {
    'what-you-forgot': { name: 'What You Forgot', url: 'games/what-you-forgot/index.html', icon: '🧠', color: '#667eea', category: 'game' },
    'one-pixel': { name: 'One Pixel', url: 'games/one-pixel/index.html', icon: '🎨', color: '#f472b6', category: 'game' },
    'cost-of-living': { name: 'Cost of Living', url: 'games/cost-of-living/index.html', icon: '📊', color: '#34d399', category: 'game' },
    'chess': { name: 'Chess', url: 'games/chess/index.html', viewerWidth: '360px', viewerHeight: '420px', icon: '♟️', color: '#1e1e1e', category: 'game' },
    'minesweeper': { name: 'Minesweeper', url: 'games/minesweeper/index.html', viewerWidth: '260px', viewerHeight: '340px', icon: '💣', color: '#6b7280', category: 'game' },
    'solitaire': { name: 'Solitaire', url: 'games/solitaire/index.html', icon: '🃏', color: '#059669', category: 'game' },
    'beat-breaker': { name: 'Beat Breaker', url: 'games/beat-breaker/index.html', icon: '🎵', color: '#e11d48', category: 'game' },
    'gravity-doodle': { name: 'Gravity Doodle', url: 'games/gravity-doodle/index.html', icon: '🌀', color: '#7c3aed', category: 'game' },
    'how-loud': { name: 'How Loud', url: 'games/how-loud/index.html', icon: '🔊', color: '#f59e0b', category: 'game' },
    'pixel-fossil': { name: 'Pixel Fossil', url: 'games/pixel-fossil/index.html', icon: '🦴', color: '#92400e', category: 'game' },
    'the-room': { name: 'The Room', url: 'games/the-room/index.html', icon: '🚪', color: '#374151', category: 'game' },
    'voxel-splat': { name: 'Voxel Splat', url: 'games/voxel-splat/index.html', icon: '🧊', color: '#0ea5e9', category: 'game' },
    'warp-mall': { name: 'Warp Mall', url: 'games/warp-mall/index.html', icon: '🛍️', color: '#c026d3', category: 'game' },
    'every-dollar': { name: 'Every Dollar', url: 'games/every-dollar/index.html', icon: '💵', color: '#16a34a', category: 'game' },
  };

  const LINK_PROJECTS = {
    'icon-maker': { name: '3D Icon Maker', url: 'https://base-lift-46646302.figma.site', newTab: true, icon: '🎲', color: '#6366f1', category: 'link' },
    'book-umbrella': { name: 'My Book', url: 'https://drive.google.com/file/d/1njtSyCovGBrPpZlYHectJ0Yi6eGlYP1T/view', newTab: true, icon: '📖', color: '#b45309', category: 'link' },
    'genie-studio': { name: 'Genie Studio', url: 'https://geniestudio.app', newTab: true, icon: '🧞', color: '#7c3aed', category: 'link' },
    'classified': { name: 'Classified', url: null, locked: true, icon: '🔒', color: '#374151', category: 'link' },
  };

  // Combine all projects for legacy compatibility
  const PROJECTS = { ...DESIGN_PROJECTS, ...GAME_PROJECTS, ...LINK_PROJECTS };

  // Map dock items to window IDs
  const DOCK_WINDOW_MAP = {
    'finder': 'win-finder',
    'about': 'win-about',
    'terminal': 'win-terminal',
    'notepad': 'win-notepad',
    'music': 'win-music',
    'photos': 'win-photos',
    'trash': 'win-trash',
    'mail': 'win-mail',
    'paint': 'win-paint',
    'monitor': 'win-monitor',
  };

  const MUSIC_TRACKS = [
    { name: 'Jazz Cafe Vibes', artist: 'Mixkit', url: 'https://assets.mixkit.co/music/528/528.mp3' },
    { name: 'Romantic Jazz', artist: 'Mixkit', url: 'https://assets.mixkit.co/music/752/752.mp3' },
    { name: 'Upbeat Jazz', artist: 'Mixkit', url: 'https://assets.mixkit.co/music/644/644.mp3' },
    { name: 'Beautiful Dream', artist: 'Mixkit', url: 'https://assets.mixkit.co/music/493/493.mp3' },
    { name: 'Kater St. Rag', artist: 'Bennie Moten (1920s)', url: 'https://archive.org/download/Free_20s_Jazz_Collection/Bennie_Moten_Kater_St._Rag.mp3' },
    { name: 'Panama Jazz', artist: 'Archive (1920s)', url: 'https://archive.org/download/Free_20s_Jazz_Collection/panama.mp3' },
  ];

  // Photography series from commissioner.design
  const PHOTO_SERIES = [
    {
      name: 'Lost in the Aisles',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      description: 'Explores solitude amidst everyday bustle. Captures a girl lost in her own world while shopping.',
      icon: '🛒'
    },
    {
      name: 'Royal Wharf Park',
      gradient: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
      description: 'Green spaces and urban landscapes along the Thames.',
      icon: '🌳'
    },
    {
      name: 'St Michael & St Gudula',
      gradient: 'linear-gradient(135deg, #4a1942 0%, #c850c0 100%)',
      description: 'Awe-inspiring architecture and spiritual ambiance of a grand cathedral.',
      icon: '⛪'
    },
    {
      name: 'Tarkwa Bay',
      gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
      description: 'Sun, sand, and the serene beauty of Lagos coastal life.',
      icon: '🏖️'
    },
    {
      name: 'While the World Was Burning',
      gradient: 'linear-gradient(135deg, #f12711 0%, #f5af19 100%)',
      description: 'A visual meditation on turmoil and resilience.',
      icon: '🔥'
    },
    {
      name: 'Peace',
      gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
      description: 'Calm and rejuvenating essence of nature. A peaceful escape from the everyday hustle.',
      icon: '🕊️'
    },
  ];

  // Art gradients for music tracks
  const MUSIC_ARTS = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
  ];


  // ══════════════════════════════════════════════
  // BOOT SEQUENCE
  // ══════════════════════════════════════════════

  function startBoot() {
    const bootScreen = document.getElementById('boot-screen');
    const progressBar = document.getElementById('boot-progress-bar');
    if (!bootScreen || !progressBar) { revealDesktop(); return; }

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
    initPhotosApp();
    initPaintApp();
    initFinderWindow();
    initProjectViewer();
    initMailApp();
    initLaunchpad();
    initNotes();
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

    items.forEach(item => {
      item.addEventListener('click', () => {
        const appId = item.dataset.app;

        // Special: Launchpad opens overlay
        if (appId === 'launchpad') {
          toggleLaunchpad();
          return;
        }

        const winId = DOCK_WINDOW_MAP[appId];
        if (winId) {
          const win = document.getElementById(winId);
          if (win) {
            bringWindowToFront(win);
            item.classList.add('bouncing');
            setTimeout(() => item.classList.remove('bouncing'), 700);
            item.classList.add('active');
            if (winId === 'win-monitor') startMonitorAnimations();
          }
        }
      });
    });

    // Magnification on mousemove (desktop only)
    if (!isTouchDevice) {
      dock.addEventListener('mousemove', (e) => {
        items.forEach(item => {
          if (item.classList.contains('dock-separator')) return;
          const itemRect = item.getBoundingClientRect();
          const itemCenterX = itemRect.left + itemRect.width / 2;
          const distance = Math.abs(e.clientX - itemCenterX);
          const maxDist = 120;

          if (distance < maxDist) {
            const ratio = 1 - (distance / maxDist);
            const scale = 1 + 0.5 * Math.pow(ratio, 2);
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
      win.addEventListener('mousedown', () => bringWindowToFront(win));
      win.addEventListener('touchstart', () => bringWindowToFront(win), { passive: true });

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
              win.style.left = win.dataset.origLeft;
              win.style.top = win.dataset.origTop;
              win.style.width = win.dataset.origWidth;
              win.style.height = win.dataset.origHeight;
              win.dataset.maximized = 'false';
            } else {
              win.dataset.origLeft = win.style.left;
              win.dataset.origTop = win.style.top;
              win.dataset.origWidth = win.style.width;
              win.dataset.origHeight = win.style.height;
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
          if (win.dataset.maximized === 'true') win.dataset.maximized = 'false';
        });

        document.addEventListener('mouseup', () => { isDragging = false; });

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
        showNotification('Click dock icons to open apps. Use the Terminal for commands. Click "Apps" for Launchpad.');
        break;
      case 'terminal-help':
        bringWindowToFront(document.getElementById('win-terminal'));
        const output = document.getElementById('terminal-output');
        if (output) appendOutput(output, 'Commands: help, projects, open <name>, about, clear, sudo, party, bomb');
        break;
    }
  }


  // ══════════════════════════════════════════════
  // FINDER / PROJECTS WINDOW (with sidebar)
  // ══════════════════════════════════════════════

  let currentFinderFilter = 'all';

  function initFinderWindow() {
    const sidebar = document.getElementById('finder-sidebar');
    const container = document.getElementById('finder-content');
    if (!sidebar || !container) return;

    // Build sidebar
    sidebar.innerHTML = `
      <div class="finder-sidebar-title">Favorites</div>
      <div class="finder-sidebar-item active" data-filter="all">
        <span class="finder-sidebar-icon">📁</span> All Projects
      </div>
      <div class="finder-sidebar-item" data-filter="design">
        <span class="finder-sidebar-icon">🎨</span> Design Work
      </div>
      <div class="finder-sidebar-item" data-filter="game">
        <span class="finder-sidebar-icon">🎮</span> Games
      </div>
      <div class="finder-sidebar-item" data-filter="link">
        <span class="finder-sidebar-icon">🔗</span> Links
      </div>
      <div class="finder-sidebar-title" style="margin-top:12px;">Tags</div>
      <div class="finder-sidebar-item" data-filter="tag-design">
        <span class="finder-sidebar-tag" style="background:#007aff;"></span> Design
      </div>
      <div class="finder-sidebar-item" data-filter="tag-film">
        <span class="finder-sidebar-tag" style="background:#ff3b30;"></span> Film
      </div>
      <div class="finder-sidebar-item" data-filter="tag-code">
        <span class="finder-sidebar-tag" style="background:#34c759;"></span> Code
      </div>
    `;

    // Sidebar click handlers
    sidebar.querySelectorAll('.finder-sidebar-item').forEach(item => {
      item.addEventListener('click', () => {
        sidebar.querySelectorAll('.finder-sidebar-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        currentFinderFilter = item.dataset.filter;
        renderFinderContent();
      });
    });

    renderFinderContent();
  }

  function renderFinderContent() {
    const container = document.getElementById('finder-content');
    if (!container) return;
    container.innerHTML = '';

    let projectsToShow = [];

    if (currentFinderFilter === 'all') {
      projectsToShow = [
        ...Object.entries(DESIGN_PROJECTS).map(([id, p]) => ({ id, ...p })),
        ...Object.entries(GAME_PROJECTS).map(([id, p]) => ({ id, ...p })),
        ...Object.entries(LINK_PROJECTS).map(([id, p]) => ({ id, ...p })),
      ];
    } else if (currentFinderFilter === 'design') {
      projectsToShow = Object.entries(DESIGN_PROJECTS).map(([id, p]) => ({ id, ...p }));
    } else if (currentFinderFilter === 'game') {
      projectsToShow = Object.entries(GAME_PROJECTS).map(([id, p]) => ({ id, ...p }));
    } else if (currentFinderFilter === 'link') {
      projectsToShow = Object.entries(LINK_PROJECTS).map(([id, p]) => ({ id, ...p }));
    } else if (currentFinderFilter === 'tag-design') {
      projectsToShow = Object.entries(DESIGN_PROJECTS).map(([id, p]) => ({ id, ...p }));
    } else if (currentFinderFilter === 'tag-film') {
      // Show photography-related projects
      projectsToShow = Object.entries(DESIGN_PROJECTS).map(([id, p]) => ({ id, ...p }));
    } else if (currentFinderFilter === 'tag-code') {
      projectsToShow = Object.entries(GAME_PROJECTS).map(([id, p]) => ({ id, ...p }));
    }

    // Group by category
    const designItems = projectsToShow.filter(p => p.category === 'design');
    const gameItems = projectsToShow.filter(p => p.category === 'game');
    const linkItems = projectsToShow.filter(p => p.category === 'link');

    if (designItems.length > 0) {
      container.appendChild(createFinderSection('Design Projects', designItems));
    }
    if (gameItems.length > 0) {
      container.appendChild(createFinderSection('Games & Experiments', gameItems));
    }
    if (linkItems.length > 0) {
      container.appendChild(createFinderSection('Tools & Links', linkItems));
    }
  }

  function createFinderSection(title, items) {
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

      let tagsHTML = '';
      if (item.tags && item.tags.length > 0) {
        tagsHTML = `<div class="finder-item-tags">${item.tags.slice(0, 2).map(t => `<span class="finder-item-tag">${t}</span>`).join('')}</div>`;
      }

      el.innerHTML = `
        <div class="finder-item-icon" style="background:${item.color || '#6b7280'}">${item.icon || '📁'}</div>
        <div class="finder-item-label">${item.name}</div>
        ${tagsHTML}
      `;

      el.addEventListener('click', () => {
        document.querySelectorAll('.finder-item').forEach(i => i.classList.remove('selected'));
        el.classList.add('selected');
      });

      el.addEventListener('dblclick', () => handleProjectOpen(item));

      if (isTouchDevice) {
        el.addEventListener('click', () => handleProjectOpen(item));
      }

      grid.appendChild(el);
    });

    section.appendChild(grid);
    return section;
  }

  function handleProjectOpen(project) {
    if (project.locked) {
      showNotification('Access Denied — Classified');
      return;
    }

    // Design projects open a detail modal
    if (project.category === 'design') {
      openProjectDetail(project);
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

  function openProjectDetail(project) {
    const viewer = document.getElementById('project-viewer');
    const titleEl = document.getElementById('viewer-title');
    const body = document.getElementById('viewer-body');
    const chrome = viewer.querySelector('.viewer-chrome');

    chrome.style.width = '500px';
    chrome.style.height = 'auto';

    titleEl.textContent = project.name;

    // Replace iframe with detail content
    body.innerHTML = `
      <div class="project-detail">
        <div class="project-detail-icon" style="background:${project.color || '#6b7280'}">${project.icon}</div>
        <div class="project-detail-name">${project.name}</div>
        <div class="project-detail-tags">
          ${(project.tags || []).map(t => `<span class="project-detail-tag">${t}</span>`).join('')}
        </div>
        <div class="project-detail-desc">${project.description || ''}</div>
      </div>
    `;

    viewer.classList.remove('hidden');
    gsap.from('.viewer-chrome', { scale: 0.9, opacity: 0, duration: 0.3, ease: 'power2.out' });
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
    const body = document.getElementById('viewer-body');
    const chrome = viewer.querySelector('.viewer-chrome');

    chrome.style.width = width || '90vw';
    chrome.style.height = height || '85vh';

    titleEl.textContent = title;

    // Restore iframe if needed
    body.innerHTML = '<iframe id="viewer-iframe" src="" frameborder="0"></iframe>';
    const iframe = document.getElementById('viewer-iframe');
    iframe.src = url;

    viewer.classList.remove('hidden');
    gsap.from('.viewer-chrome', { scale: 0.9, opacity: 0, duration: 0.3, ease: 'power2.out' });
  }
  window.openProjectViewer = openProjectViewer;

  function closeProjectViewer() {
    const viewer = document.getElementById('project-viewer');
    gsap.to('.viewer-chrome', {
      scale: 0.9, opacity: 0, duration: 0.2, ease: 'power2.in',
      onComplete: () => {
        viewer.classList.add('hidden');
        const body = document.getElementById('viewer-body');
        body.innerHTML = '<iframe id="viewer-iframe" src="" frameborder="0"></iframe>';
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
        appendOutput(output, 'Commands: help, projects, open <name>, about, mail, photos, music, clear, sudo, party, bomb');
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
      case 'mail':
        bringWindowToFront(document.getElementById('win-mail'));
        appendOutput(output, 'Opening Mail...');
        break;
      case 'photos':
        bringWindowToFront(document.getElementById('win-photos'));
        appendOutput(output, 'Opening Photos...');
        break;
      case 'music':
        bringWindowToFront(document.getElementById('win-music'));
        appendOutput(output, 'Opening Music...');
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
            } else if (project.category === 'design') {
              appendOutput(output, `Opening ${project.name}...`);
              openProjectDetail(project);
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
  // MUSIC PLAYER (Apple Music Style)
  // ══════════════════════════════════════════════

  function initMusicPlayer() {
    let trackIdx = 0;
    let isPlaying = false;
    let audio = new Audio();
    let progressRAF = null;

    const trackName = document.getElementById('music-track-name');
    const artistEl = document.getElementById('music-artist');
    const barFill = document.getElementById('music-bar-fill');
    const playBtn = document.getElementById('music-play');
    const prevBtn = document.getElementById('music-prev');
    const nextBtn = document.getElementById('music-next');
    const artEl = document.getElementById('music-art');
    const timeCurrent = document.getElementById('music-time-current');
    const timeTotal = document.getElementById('music-time-total');
    const volumeSlider = document.getElementById('music-volume');
    const tracklist = document.getElementById('music-tracklist');
    if (!trackName || !playBtn) return;

    audio.crossOrigin = 'anonymous';
    audio.volume = 0.5;

    // Build tracklist
    if (tracklist) {
      MUSIC_TRACKS.forEach((track, idx) => {
        const item = document.createElement('div');
        item.className = 'music-tracklist-item' + (idx === 0 ? ' active' : '');
        item.innerHTML = `<span class="track-num">${idx + 1}</span> ${track.name}`;
        item.addEventListener('click', () => {
          trackIdx = idx;
          barFill.style.width = '0%';
          loadTrack();
          if (!isPlaying) {
            isPlaying = true;
            playBtn.textContent = '⏸';
          }
          audio.play().catch(() => {});
          updateProgress();
        });
        tracklist.appendChild(item);
      });
    }

    function formatTime(s) {
      if (!isFinite(s)) return '0:00';
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60);
      return `${m}:${sec < 10 ? '0' : ''}${sec}`;
    }

    function loadTrack() {
      const track = MUSIC_TRACKS[trackIdx];
      trackName.textContent = track.name;
      artistEl.textContent = track.artist || 'Unknown';
      artEl.style.background = MUSIC_ARTS[trackIdx % MUSIC_ARTS.length];
      audio.src = track.url;
      audio.load();

      // Update tracklist active state
      if (tracklist) {
        tracklist.querySelectorAll('.music-tracklist-item').forEach((item, idx) => {
          item.classList.toggle('active', idx === trackIdx);
        });
      }
    }

    function updateProgress() {
      if (audio.duration && isFinite(audio.duration)) {
        const pct = (audio.currentTime / audio.duration) * 100;
        barFill.style.width = pct + '%';
        if (timeCurrent) timeCurrent.textContent = formatTime(audio.currentTime);
        if (timeTotal) timeTotal.textContent = formatTime(audio.duration);
      }
      if (isPlaying) progressRAF = requestAnimationFrame(updateProgress);
    }

    audio.addEventListener('canplay', () => {
      if (timeTotal) timeTotal.textContent = formatTime(audio.duration);
      if (isPlaying) audio.play().catch(() => {});
    });

    audio.addEventListener('ended', () => {
      trackIdx = (trackIdx + 1) % MUSIC_TRACKS.length;
      loadTrack();
    });

    audio.addEventListener('error', () => {
      trackName.textContent = 'Could not load track';
    });

    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playBtn.textContent = isPlaying ? '⏸' : '▶';
      if (isPlaying) {
        if (!audio.src || audio.src === '') loadTrack();
        audio.play().catch(() => {});
        updateProgress();
      } else {
        audio.pause();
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

    if (volumeSlider) {
      volumeSlider.addEventListener('input', () => {
        audio.volume = volumeSlider.value / 100;
      });
    }

    loadTrack();
  }


  // ══════════════════════════════════════════════
  // PHOTOS APP (with sidebar + series)
  // ══════════════════════════════════════════════

  let currentPhotoFilter = 'all';

  function initPhotosApp() {
    const sidebar = document.getElementById('photos-sidebar');
    const grid = document.getElementById('photos-grid');
    if (!sidebar || !grid) return;

    // Build sidebar
    sidebar.innerHTML = `
      <div class="photos-sidebar-title">Library</div>
      <div class="photos-sidebar-item active" data-photo-filter="all">
        <span class="sidebar-icon">🖼️</span> All Photos
      </div>
      <div class="photos-sidebar-title" style="margin-top:12px;">Collections</div>
    `;

    PHOTO_SERIES.forEach((series, idx) => {
      const item = document.createElement('div');
      item.className = 'photos-sidebar-item';
      item.dataset.photoFilter = 'series-' + idx;
      item.innerHTML = `<span class="sidebar-icon">${series.icon}</span> ${series.name}`;
      sidebar.appendChild(item);
    });

    // Sidebar click handlers
    sidebar.querySelectorAll('.photos-sidebar-item').forEach(item => {
      item.addEventListener('click', () => {
        sidebar.querySelectorAll('.photos-sidebar-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        currentPhotoFilter = item.dataset.photoFilter;
        renderPhotosGrid();
      });
    });

    renderPhotosGrid();
  }

  function renderPhotosGrid() {
    const grid = document.getElementById('photos-grid');
    const status = document.getElementById('photos-status');
    if (!grid) return;
    grid.innerHTML = '';

    let seriesToShow;

    if (currentPhotoFilter === 'all') {
      seriesToShow = PHOTO_SERIES;
    } else {
      const idx = parseInt(currentPhotoFilter.split('-')[1]);
      seriesToShow = [PHOTO_SERIES[idx]];
    }

    seriesToShow.forEach(series => {
      // Create 2-3 cards per series when showing all, 4-6 when showing individual
      const count = currentPhotoFilter === 'all' ? 1 : 4;
      for (let i = 0; i < count; i++) {
        const card = document.createElement('div');
        card.className = 'photo-card';
        card.style.background = series.gradient;

        card.innerHTML = `
          <div class="photo-card-label">
            ${series.name}${count > 1 ? ` (${i + 1})` : ''}
            <div class="photo-card-desc">${series.description}</div>
          </div>
        `;

        card.addEventListener('click', () => {
          gsap.to(card, { scale: 0.96, duration: 0.1, yoyo: true, repeat: 1 });
        });

        grid.appendChild(card);
      }
    });

    if (status) {
      status.textContent = `${seriesToShow.length} collection${seriesToShow.length !== 1 ? 's' : ''} — Photography by David Ukauwa`;
    }
  }


  // ══════════════════════════════════════════════
  // MAIL APP
  // ══════════════════════════════════════════════

  function initMailApp() {
    const sidebar = document.querySelector('.mail-sidebar');
    const main = document.getElementById('mail-main');
    if (!sidebar || !main) return;

    let currentMailbox = 'inbox';

    // Welcome email
    const welcomeEmail = {
      from: 'David Ukauwa',
      email: 'dukauwa.du@gmail.com',
      date: 'Today',
      subject: 'Welcome to my Playground!',
      body: `Hey there! 👋\n\nThanks for stopping by my corner of the internet. This is my personal playground — a macOS-inspired space where I showcase my work, share my photography, and have a bit of fun.\n\nI'm a Product Designer, Filmmaker, and Photographer. I love helping nice people build great products.\n\nFeel free to explore:\n• Finder — Check out my design projects and games\n• Photos — Browse my photography series\n• Music — Chill with some jazz while you browse\n• Terminal — Try typing some commands\n\nIf you'd like to work together, click "New Message" in the sidebar to send me a note!\n\nCheers,\nDavid\n\n"Believe in your flyness... conquer your shyness" ~YE`
    };

    function renderMailbox(mailbox) {
      currentMailbox = mailbox;
      sidebar.querySelectorAll('.mail-sidebar-item').forEach(item => {
        item.classList.toggle('active', item.dataset.mailbox === mailbox);
      });

      if (mailbox === 'inbox') {
        renderInbox();
      } else if (mailbox === 'compose') {
        renderCompose();
      } else if (mailbox === 'sent') {
        main.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:center;height:100%;color:var(--text-tertiary);font-size:13px;">
            No sent messages
          </div>
        `;
      }
    }

    function renderInbox() {
      main.innerHTML = `
        <div class="mail-message-preview unread" id="mail-welcome">
          <span class="mail-message-date">${welcomeEmail.date}</span>
          <div class="mail-message-from">${welcomeEmail.from}</div>
          <div class="mail-message-subject">${welcomeEmail.subject}</div>
          <div class="mail-message-snippet">Hey there! Thanks for stopping by my corner of the internet...</div>
        </div>
      `;

      document.getElementById('mail-welcome').addEventListener('click', () => {
        renderFullMessage(welcomeEmail);
      });
    }

    function renderFullMessage(email) {
      main.innerHTML = `
        <div class="mail-full-message">
          <div class="mail-back-btn" id="mail-back">← Back to Inbox</div>
          <div class="mail-full-header">
            <div class="mail-full-from">${email.from} &lt;${email.email}&gt;</div>
            <div class="mail-full-date">${email.date}</div>
            <div class="mail-full-subject">${email.subject}</div>
          </div>
          <div class="mail-full-body">${email.body.replace(/\n/g, '<br>')}</div>
        </div>
      `;

      document.getElementById('mail-back').addEventListener('click', () => renderMailbox('inbox'));
    }

    function renderCompose() {
      main.innerHTML = `
        <div class="mail-compose">
          <div class="mail-compose-field">
            <span class="mail-compose-label">To:</span>
            <input class="mail-compose-input" type="email" value="dukauwa.du@gmail.com" id="mail-to">
          </div>
          <div class="mail-compose-field">
            <span class="mail-compose-label">Subject:</span>
            <input class="mail-compose-input" type="text" placeholder="Let's work together" id="mail-subject">
          </div>
          <textarea class="mail-compose-body" placeholder="Write your message here..." id="mail-body"></textarea>
          <div class="mail-compose-actions">
            <button class="mail-send-btn" id="mail-send">Send</button>
          </div>
        </div>
      `;

      document.getElementById('mail-send').addEventListener('click', () => {
        const to = document.getElementById('mail-to').value;
        const subject = document.getElementById('mail-subject').value || "Let's work together";
        const body = document.getElementById('mail-body').value;
        const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.open(mailto);
        showNotification('Opening your email client...');
      });
    }

    // Sidebar clicks
    sidebar.querySelectorAll('.mail-sidebar-item').forEach(item => {
      item.addEventListener('click', () => {
        renderMailbox(item.dataset.mailbox);
      });
    });

    // Initial render
    renderMailbox('inbox');
  }


  // ══════════════════════════════════════════════
  // LAUNCHPAD
  // ══════════════════════════════════════════════

  let launchpadOpen = false;

  function initLaunchpad() {
    const overlay = document.getElementById('launchpad');
    const grid = document.getElementById('launchpad-grid');
    if (!overlay || !grid) return;

    const apps = [
      { name: 'Finder', icon: '📁', color: '#2196f3', app: 'finder' },
      { name: 'Mail', icon: '✉️', color: '#007aff', app: 'mail' },
      { name: 'Notes', icon: '📝', color: '#f59e0b', app: 'notepad' },
      { name: 'Photos', icon: '🖼️', color: '#a855f7', app: 'photos' },
      { name: 'Music', icon: '🎵', color: '#e11d48', app: 'music' },
      { name: 'Terminal', icon: '⬛', color: '#1e1e1e', app: 'terminal' },
      { name: 'About', icon: '👤', color: '#7c3aed', app: 'about' },
      { name: 'Paint', icon: '🎨', color: '#60a5fa', app: 'paint' },
      { name: 'Activity', icon: '📊', color: '#059669', app: 'monitor' },
      { name: 'Trash', icon: '🗑️', color: '#8e8e93', app: 'trash' },
      // Game shortcuts
      { name: 'Chess', icon: '♟️', color: '#1e1e1e', game: 'chess' },
      { name: 'Minesweeper', icon: '💣', color: '#6b7280', game: 'minesweeper' },
      { name: 'Solitaire', icon: '🃏', color: '#059669', game: 'solitaire' },
      { name: 'What You Forgot', icon: '🧠', color: '#667eea', game: 'what-you-forgot' },
      { name: 'One Pixel', icon: '🎨', color: '#f472b6', game: 'one-pixel' },
    ];

    apps.forEach(app => {
      const item = document.createElement('div');
      item.className = 'launchpad-item';
      item.innerHTML = `
        <div class="launchpad-item-icon" style="background:${app.color}">${app.icon}</div>
        <div class="launchpad-item-label">${app.name}</div>
      `;

      item.addEventListener('click', (e) => {
        e.stopPropagation();
        closeLaunchpad();

        if (app.app) {
          const winId = DOCK_WINDOW_MAP[app.app];
          if (winId) {
            const win = document.getElementById(winId);
            if (win) {
              bringWindowToFront(win);
              if (app.app === 'monitor') startMonitorAnimations();
            }
          }
        } else if (app.game) {
          const project = GAME_PROJECTS[app.game];
          if (project) {
            openProjectViewer(project.name, project.url, project.viewerWidth, project.viewerHeight);
          }
        }
      });

      grid.appendChild(item);
    });

    // Click overlay background to close
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeLaunchpad();
    });

    // Escape key to close
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && launchpadOpen) closeLaunchpad();
    });
  }

  function toggleLaunchpad() {
    if (launchpadOpen) {
      closeLaunchpad();
    } else {
      openLaunchpad();
    }
  }

  function openLaunchpad() {
    const overlay = document.getElementById('launchpad');
    if (!overlay) return;
    overlay.classList.add('visible');
    gsap.to(overlay, { opacity: 1, duration: 0.3, ease: 'power2.out' });
    gsap.from('.launchpad-item', {
      scale: 0.5, opacity: 0, duration: 0.3, stagger: 0.02, ease: 'back.out(1.2)'
    });
    launchpadOpen = true;
  }

  function closeLaunchpad() {
    const overlay = document.getElementById('launchpad');
    if (!overlay) return;
    gsap.to(overlay, {
      opacity: 0, duration: 0.2, ease: 'power2.in',
      onComplete: () => overlay.classList.remove('visible')
    });
    launchpadOpen = false;
  }


  // ══════════════════════════════════════════════
  // NOTES (Pre-fill)
  // ══════════════════════════════════════════════

  function initNotes() {
    const textarea = document.getElementById('notepad-text');
    if (!textarea) return;

    textarea.value = `Design Philosophy
─────────────────────────────────
Design is life. I'm driven by a passion for creating
meaningful experiences that solve real-world problems.

My work is guided by empathy, creativity, and
functionality. Great design comes from understanding
people's needs and pushing the boundaries of
what's possible.

The 3 C's
──────────
Cars. Cats. Cinematography.

"Believe in your flyness...
 conquer your shyness" ~YE

─────────────────────────────────
Beyond being a seasoned product designer, I am
also deeply passionate about photography and
filmmaking. Capturing moments and crafting visual
stories allows me to explore and express creativity
in unique ways.`;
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

      clockX += vx;
      clockY += vy;
      if (clockX < 100 || clockX > canvas.width - 100) vx *= -1;
      if (clockY < 40 || clockY > canvas.height - 40) vy *= -1;

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.font = '48px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(timeStr, clockX, clockY);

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

  if (isTouchDevice) {
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('gesturechange', (e) => e.preventDefault());
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });
  }

  startBoot();

})();
