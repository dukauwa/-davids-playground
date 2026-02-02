/* ============================================
   DAVID'S PLAYGROUND
   Terminal Boot → ASCII Art → Classic Mac OS Desktop
   B&W Dither Theme + GSAP animations
   ============================================ */

(function () {
  'use strict';

  // State flags
  let bootSkipped = false;
  let desktopInitialized = false;
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  if (isTouchDevice) document.body.classList.add('touch-device');

  // Pre-create AudioContext on first user interaction so startup chime works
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

  const ASCII_ART = [
    '██████╗  ██████╗ ',
    '██╔══██╗ ██╔══██╗',
    '██║  ██║ ██████╔╝',
    '██║  ██║ ██╔═══╝ ',
    // ... (lines 11-197 omitted for brevity in prompt match, but I need to match exact context)
    // Wait, I can't put the vars inside 'const ASCII_ART'. 
    // I will split this into chunks.

    // CHUNK 1: Add flags at top
    // CHUNK 2: Update startASCIIFormation
    // CHUNK 3: Update skip
    // CHUNK 4: Update initDesktop

    // Let's use multi_replace for this.

    '██████╔╝ ██║     ',
    '╚═════╝  ╚═╝     ',
  ];

  const SSH_LINES = [
    { text: '$ ssh david@playground.dev', color: 'white', delay: 0, typed: true },
    { text: '', delay: 0.3 },
    { text: 'Connecting to playground.dev (192.168.1.337)...', color: 'dim', delay: 0.5 },
    { text: 'Connection established.', color: 'dim', delay: 0.3 },
    { text: '', delay: 0.1 },
    { text: '╔══════════════════════════════════════════════╗', delay: 0.05 },
    { text: '║                                              ║', delay: 0.03 },
    { text: '║   DAVID\'S PLAYGROUND ENTERTAINMENT SYSTEM    ║', color: 'cyan', delay: 0.03 },
    { text: '║                                              ║', delay: 0.03 },
    { text: '║   v2.0  |  "Every pixel is a person"         ║', color: 'yellow', delay: 0.03 },
    { text: '║                                              ║', delay: 0.03 },
    { text: '╚══════════════════════════════════════════════╝', delay: 0.05 },
    { text: '', delay: 0.15 },
    { text: 'Last login: Today from your imagination', color: 'dim', delay: 0.2 },
    { text: '', delay: 0.1 },
    { text: '[SYS] Loading game modules...', color: 'orange', delay: 0.3 },
    { text: '  ├── what-you-forgot      [OK]', delay: 0.12 },
    { text: '  ├── one-pixel-per-person  [OK]', delay: 0.12 },
    { text: '  ├── about-david           [OK]', delay: 0.12 },
    { text: '  └── classified            [LOCKED]', color: 'yellow', delay: 0.12 },
    { text: '', delay: 0.15 },
    { text: '[SYS] All systems operational.', color: 'cyan', delay: 0.25 },
    { text: '[SYS] Booting Finder...', color: 'orange', delay: 0.3 },
    { text: '', delay: 0.2 },
    { text: 'Welcome to David\'s Playground.', color: 'white', delay: 0.4 },
  ];

  const PROJECTS = {
    'what-you-forgot': { name: 'What You Forgot', url: 'games/what-you-forgot/index.html' },
    'one-pixel': { name: 'One Pixel', url: 'games/one-pixel/index.html' },
    'cost-of-living': { name: 'Cost of Living', url: 'games/cost-of-living/index.html' },
    'chess': { name: 'Chess', url: 'games/chess/index.html', viewerWidth: '360px', viewerHeight: '420px' },
    'minesweeper': { name: 'Minesweeper', url: 'games/minesweeper/index.html', viewerWidth: '260px', viewerHeight: '340px' },
    'solitaire': { name: 'Solitaire', url: 'games/solitaire/index.html' },
    'icon-maker': { name: '3D Icon Maker', url: 'https://base-lift-46646302.figma.site', newTab: true },
    'book-umbrella': { name: 'My Book', url: 'https://drive.google.com/file/d/1njtSyCovGBrPpZlYHectJ0Yi6eGlYP1T/view', newTab: true },
    'genie-studio': { name: 'Genie Studio', url: 'https://geniestudio.app', newTab: true },
    'about': { name: 'About David', url: null },
    'classified': { name: 'Classified', url: null, locked: true },
  };

  // Map icon data-project to window IDs
  const ICON_WINDOW_MAP = {
    'about': 'win-about',
    'terminal': 'win-terminal',
    'monitor': 'win-monitor',

    'notepad': 'win-notepad',
    'music': 'win-music',
    'photos': 'win-photos',
    'trash': 'win-trash',
    'paint': 'win-paint',
    'chess': 'win-chess',
    'minesweeper': 'win-minesweeper',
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
  // CUSTOM CURSOR
  // ══════════════════════════════════════════════

  function initCursor() {
    if (isTouchDevice) return; // No cursor on touch devices
    // Generate pixel-art cursors on canvas, apply as native CSS cursors (no ghosts)
    const arrowData = [
      // Classic Mac arrow cursor (12x18 grid, 2x scale = 24x36)
      // 0=transparent, 1=black, 2=white
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [1, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0],
      [1, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0],
      [1, 2, 2, 2, 2, 1, 0, 0, 0, 0, 0, 0],
      [1, 2, 2, 2, 2, 2, 1, 0, 0, 0, 0, 0],
      [1, 2, 2, 2, 2, 2, 2, 1, 0, 0, 0, 0],
      [1, 2, 2, 2, 2, 2, 2, 2, 1, 0, 0, 0],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 0],
      [1, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 0],
      [1, 2, 2, 1, 2, 2, 1, 0, 0, 0, 0, 0],
      [1, 2, 1, 0, 1, 2, 2, 1, 0, 0, 0, 0],
      [1, 1, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0],
    ];
    const handData = [
      // Classic Mac pointing hand (14x20 grid)
      [0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 1, 2, 2, 1, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 1, 2, 2, 1, 2, 1, 0, 0, 0, 0],
      [0, 1, 1, 0, 1, 2, 2, 1, 2, 1, 1, 0, 0, 0],
      [1, 2, 2, 1, 1, 2, 2, 1, 2, 1, 2, 1, 0, 0],
      [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 0],
      [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 0],
      [0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0, 0],
      [0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 1, 0, 0, 0],
      [0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 1, 0, 0, 0],
      [0, 0, 0, 1, 2, 2, 2, 2, 2, 1, 0, 0, 0, 0],
      [0, 0, 0, 0, 1, 2, 2, 2, 2, 1, 0, 0, 0, 0],
      [0, 0, 0, 0, 1, 2, 2, 2, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0],
    ];

    function renderCursor(data, scale) {
      const h = data.length, w = data[0].length;
      const c = document.createElement('canvas');
      c.width = w * scale; c.height = h * scale;
      const ctx = c.getContext('2d');
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const v = data[y][x];
          if (v === 0) continue;
          ctx.fillStyle = v === 1 ? '#000' : '#fff';
          ctx.fillRect(x * scale, y * scale, scale, scale);
        }
      }
      return c.toDataURL();
    }

    const scale = 2;
    const arrowUrl = renderCursor(arrowData, scale);
    const handUrl = renderCursor(handData, scale);

    // Apply native arrow cursor globally
    const style = document.createElement('style');
    style.textContent = `
      * { cursor: url('${arrowUrl}') 0 0, auto !important; }
      a, button, [onclick], .desktop-icon, .menu-item, .menu-dd-item, .mac-close-box, .mac-btn, .paint-tool, .music-btn, .photo-thumb, .paint-color-btn, .mac-resize-handle {
        cursor: url('${handUrl}') 10 0, pointer !important;
      }
    `;
    document.head.appendChild(style);

    // Remove the old cursor div if present
    const oldCursor = document.getElementById('cursor-retro');
    if (oldCursor) oldCursor.remove();

    // Idle timer on mousemove
    let lastIdleReset = 0;
    document.addEventListener('mousemove', () => {
      const now = Date.now();
      if (now - lastIdleReset > 1000) {
        resetIdleTimer();
        lastIdleReset = now;
      }
    });
  }


  // ══════════════════════════════════════════════
  // SSH BOOT SEQUENCE
  // ══════════════════════════════════════════════

  function startSSHBoot() {
    const content = document.getElementById('ssh-content');
    const cursor = document.getElementById('ssh-cursor');
    let totalDelay = 0.3;

    // Start hacker typing sounds
    startTypingSounds();

    SSH_LINES.forEach((line) => {
      totalDelay += line.delay;
      gsap.delayedCall(totalDelay, () => {
        const lineEl = document.createElement('div');
        if (line.color && line.color !== 'green') lineEl.className = `line-${line.color}`;
        if (line.typed) { typeTextEl(lineEl, line.text, 35); }
        else { lineEl.textContent = line.text; gsap.from(lineEl, { opacity: 0, x: -3, duration: 0.12 }); }
        content.appendChild(lineEl);
        content.appendChild(cursor);
        content.scrollTop = content.scrollHeight;
      });
    });

    gsap.delayedCall(totalDelay + 1, () => startASCIIFormation(content));

    // Hidden skip (The '\' key)
    function skip(e) {
      if (e.key === '\\') {
        e.preventDefault();
        // Stop all GSAP animations
        gsap.globalTimeline.clear();
        gsap.killTweensOf('*');
        skipToDesktop();
        document.removeEventListener('keydown', skip);
      }
    }
    document.addEventListener('keydown', skip);
  }

  function typeTextEl(el, text, speed) {
    let i = 0;
    const interval = setInterval(() => {
      el.textContent = text.substring(0, i + 1);
      i++;
      if (i >= text.length) clearInterval(interval);
    }, speed);
  }


  // ══════════════════════════════════════════════
  // ASCII ART FORMATION
  // ══════════════════════════════════════════════

  function startASCIIFormation(sshContent) {
    stopTypingSounds();
    if (bootSkipped) return;
    const sshScreen = document.getElementById('ssh-screen');
    const stage = document.getElementById('ascii-stage');
    const allText = sshContent.textContent || '';
    const chars = allText.split('').filter(c => c.trim().length > 0);
    const artChars = [];
    const charW = 8.4, charH = 14;
    const artW = ASCII_ART[0].length * charW;
    const artH = ASCII_ART.length * charH;
    const offsetX = (window.innerWidth - artW) / 2;
    const offsetY = (window.innerHeight - artH) / 2;

    ASCII_ART.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] !== ' ') artChars.push({ char: row[c], x: offsetX + c * charW, y: offsetY + r * charH });
      }
    });
    while (chars.length < artChars.length) chars.push('█');

    const tl = gsap.timeline();
    tl.to(sshScreen, { opacity: 0, duration: 0.2 })
      .call(() => {
        sshScreen.style.display = 'none';
        stage.style.display = 'flex';
        gsap.set(stage, { opacity: 1 });

        const spans = [];
        for (let i = 0; i < artChars.length; i++) {
          const span = document.createElement('span');
          span.className = 'ascii-char';
          span.textContent = chars[i % chars.length];
          span.style.left = (Math.random() * window.innerWidth) + 'px';
          span.style.top = (Math.random() * window.innerHeight) + 'px';
          span.style.opacity = '0';
          stage.appendChild(span);
          spans.push(span);
        }

        playSwoosh();
        spans.forEach((span, i) => {
          const target = artChars[i];
          gsap.to(span, { opacity: 1, duration: 0.2, delay: i * 0.003 });
          gsap.delayedCall(0.3 + i * 0.003, () => { span.textContent = target.char; });
          gsap.to(span, { left: target.x + 'px', top: target.y + 'px', duration: 0.8, delay: 0.1 + i * 0.003, ease: 'back.out(1.2)' });
        });

        gsap.delayedCall(1.5, () => {
          // B&W glow effect REMOVED per user request
          // gsap.to('.ascii-char', { textShadow: '0 0 8px #000, 0 0 16px rgba(0,0,0,0.5)', duration: 0.3, stagger: 0.002 });

          gsap.delayedCall(0.8, () => {
            playStartupChime();
            spans.forEach((span) => {
              gsap.to(span, { x: (Math.random() - 0.5) * window.innerWidth * 1.5, y: (Math.random() - 0.5) * window.innerHeight * 1.5, opacity: 0, rotation: Math.random() * 720 - 360, scale: 0, duration: 0.6, ease: 'power3.in' });
            });
            gsap.delayedCall(0.4, () => {
              const flash = document.createElement('div');
              flash.style.cssText = 'position:fixed;inset:0;background:#000;z-index:99999;pointer-events:none;';
              document.body.appendChild(flash);
              gsap.fromTo(flash, { opacity: 0.8 }, { opacity: 0, duration: 0.4, onComplete: () => flash.remove() });
              stage.style.display = 'none';
              revealDesktop();
            });
          });
        });
      });
  }

  function skipToDesktop() {
    stopTypingSounds();
    document.getElementById('ssh-screen').style.display = 'none';
    document.getElementById('ascii-stage').style.display = 'none';
    playStartupChime();
    revealDesktop();
  }


  // ══════════════════════════════════════════════
  // DESKTOP REVEAL
  // ══════════════════════════════════════════════

  function playStartupChime() {
    try {
      const ctx = getAudioCtx();
      const notes = [
        { freq: 523.25, start: 0, dur: 0.4 },    // C5
        { freq: 659.25, start: 0.08, dur: 0.35 }, // E5
        { freq: 783.99, start: 0.16, dur: 0.5 },  // G5
        { freq: 1046.5, start: 0.24, dur: 0.8 },  // C6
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

  // Soft terminal tick sounds during boot
  let _typingSoundInterval = null;
  let _audioUnlocked = false;
  function startTypingSounds() {
    try {
      const ctx = getAudioCtx();
      // Try to resume on any interaction during boot
      function unlockAndStart() {
        ctx.resume().then(() => { _audioUnlocked = true; });
      }
      document.addEventListener('click', unlockAndStart, { once: true });
      document.addEventListener('keydown', unlockAndStart, { once: true });
      document.addEventListener('touchstart', unlockAndStart, { once: true });
      // Also try immediately in case already unlocked
      ctx.resume().then(() => { _audioUnlocked = true; });

      _typingSoundInterval = setInterval(() => {
        if (!_audioUnlocked || ctx.state === 'suspended') return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.value = 800 + Math.random() * 400;
        gain.gain.setValueAtTime(0.015, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.025);
      }, 60 + Math.random() * 40);
    } catch (e) { /* audio not available */ }
  }

  function playSwoosh() {
    try {
      const ctx = getAudioCtx();
      if (ctx.state === 'suspended') return;
      // Low frequency sweep upward
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(80, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.6);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 1.0);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.15);
      gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.5);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.0);
      // Add a breathy noise layer
      const noise = ctx.createBufferSource();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1);
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(200, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.6);
      filter.Q.value = 1;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0, ctx.currentTime);
      nGain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.1);
      nGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start();
      noise.stop(ctx.currentTime + 1.0);
    } catch (e) { /* audio not available */ }
  }

  function stopTypingSounds() {
    if (_typingSoundInterval) { clearInterval(_typingSoundInterval); _typingSoundInterval = null; }
  }

  function revealDesktop() {
    const tl = gsap.timeline();
    tl.to('#desktop', { opacity: 1, duration: 0.5 })
      .from('#menubar', { y: -24, opacity: 0, duration: 0.3, ease: 'back.out(1.5)' }, '-=0.3')
      .from('.desktop-icon', { x: 60, opacity: 0, duration: 0.4, stagger: { each: 0.04, from: 'start' }, ease: 'back.out(1.5)' }, '-=0.2')
      .call(initDesktop);
  }


  // ══════════════════════════════════════════════
  // DESKTOP INIT
  // ══════════════════════════════════════════════

  function initDesktop() {
    if (desktopInitialized) return;
    desktopInitialized = true;

    startClock();
    initMatrixRain();
    initNoiseGrain();
    initAboutWindow();
    initMonitorPanel();
    initTerminal();
    initDesktopIcons();
    initProjectViewer();

    initMenuBar();
    initWindowManagement();
    initMusicPlayer();
    initPhotosGrid();
    initPaintApp();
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
      const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      el.textContent = `${day} ${time}`;
    }
    tick();
    setInterval(tick, 10000);
  }


  // ══════════════════════════════════════════════
  // ABOUT WINDOW
  // ══════════════════════════════════════════════

  function initAboutWindow() {
    const el = document.getElementById('about-ascii');
    if (!el) return;
    el.textContent = ASCII_ART.join('\n');
  }


  // ══════════════════════════════════════════════
  // SYSTEM MONITOR
  // ══════════════════════════════════════════════

  function initMonitorPanel() {
    const metrics = [
      { id: 'cpu', target: 70 + Math.random() * 25 },
      { id: 'mem', target: 50 + Math.random() * 30 },
      { id: 'net', target: 20 + Math.random() * 40 },
      { id: 'dsk', target: 40 + Math.random() * 35 },
    ];

    // Store for later activation
    window._monitorMetrics = metrics;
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
  // DESKTOP ICONS
  // ══════════════════════════════════════════════

  function initDesktopIcons() {
    let selectedIcon = null;
    let lastClickTime = 0;
    let lastClickTarget = null;

    document.querySelectorAll('.desktop-icon').forEach(icon => {
      const projectId = icon.dataset.project;

      icon.addEventListener('click', (e) => {
        // Select
        if (selectedIcon) selectedIcon.classList.remove('selected');
        icon.classList.add('selected');
        selectedIcon = icon;

        if (isTouchDevice) {
          // Single tap opens on mobile
          handleIconDoubleClick(projectId, icon);
        } else {
          // Double-click detection on desktop
          const now = Date.now();
          if (lastClickTarget === icon && now - lastClickTime < 400) {
            handleIconDoubleClick(projectId, icon);
          }
          lastClickTime = now;
          lastClickTarget = icon;
        }
      });
    });

    // Click desktop to deselect
    document.getElementById('desktop').addEventListener('click', (e) => {
      if (!e.target.closest('.desktop-icon') && !e.target.closest('.mac-window') && !e.target.closest('#menubar') && !e.target.closest('.menu-dropdown')) {
        if (selectedIcon) { selectedIcon.classList.remove('selected'); selectedIcon = null; }
      }
    });

    // Initialize dragging
    initIconDragging();

    // Trash Easter Egg
    const trash = document.getElementById('trash-icon');
    if (trash) {
      function trashEasterEgg() {
        gsap.to(trash, { scale: 1.4, duration: 0.1, yoyo: true, repeat: 3, ease: 'elastic.out(1, 0.3)' });
        gsap.to(trash, { rotation: 10, duration: 0.05, yoyo: true, repeat: 5, ease: 'none' });
      }
      trash.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        trashEasterEgg();

        // Spawn flies
        for (let i = 0; i < 5; i++) {
          const fly = document.createElement('div');
          fly.textContent = '.';
          fly.style.position = 'absolute';
          fly.style.color = '#000';
          fly.style.fontSize = '12px';
          fly.style.fontWeight = 'bold';
          fly.style.left = (trash.offsetLeft + 20) + 'px';
          fly.style.top = (trash.offsetTop + 10) + 'px';
          fly.style.pointerEvents = 'none';
          document.getElementById('desktop').appendChild(fly);

          gsap.to(fly, {
            x: (Math.random() - 0.5) * 100,
            y: -Math.random() * 80,
            opacity: 0,
            duration: 1 + Math.random(),
            ease: 'power1.out',
            onComplete: () => fly.remove()
          });
        }
      });

      // Double-tap for mobile
      let lastTrashTap = 0;
      trash.addEventListener('touchend', (e) => {
        const now = Date.now();
        if (now - lastTrashTap < 400) { trashEasterEgg(); }
        lastTrashTap = now;
      });
    }

    // Initialize Context Menu
    initContextMenu();
  }

  // Global Trash Storage
  const TRASHED_ITEMS = [];

  function updateTrashWindow() {
    const trashWin = document.getElementById('win-trash');
    const content = trashWin.querySelector('.trash-content');
    if (!content) return;

    content.innerHTML = '';

    if (TRASHED_ITEMS.length === 0) {
      const emptyMsg = document.createElement('div');
      emptyMsg.className = 'trash-empty';
      emptyMsg.textContent = 'Trash is empty';
      content.appendChild(emptyMsg);
    } else {
      // Grid style for trash content
      content.style.display = 'flex';
      content.style.flexWrap = 'wrap';
      content.style.gap = '8px';
      content.style.alignContent = 'flex-start';
      content.style.padding = '8px';

      TRASHED_ITEMS.forEach((item, index) => {
        // Clone the icon for the trash window view
        const file = document.createElement('div');
        file.className = 'desktop-icon'; // Reuse style
        file.style.position = 'relative'; // In flow
        file.style.left = 'auto';
        file.style.top = 'auto';

        // Icon visual
        const img = document.createElement('div');
        img.className = 'icon-img';
        img.innerHTML = item.querySelector('.icon-img').innerHTML;

        // Label
        const label = document.createElement('span');
        label.className = 'icon-label';
        label.textContent = item.querySelector('.icon-label').textContent;

        file.appendChild(img);
        file.appendChild(label);

        // Recover action (double-click or double-tap)
        file.addEventListener('dblclick', () => { restoreFromTrash(index); });
        let lastFileTap = 0;
        file.addEventListener('touchend', () => {
          const now = Date.now();
          if (now - lastFileTap < 400) { restoreFromTrash(index); }
          lastFileTap = now;
        });

        // Context menu for restore (right click)
        file.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          e.stopPropagation();
          restoreFromTrash(index);
        });

        content.appendChild(file);
      });
    }
  }

  function restoreFromTrash(index) {
    const item = TRASHED_ITEMS[index];
    TRASHED_ITEMS.splice(index, 1);

    // Animate back? or just appear
    item.style.display = 'flex';
    gsap.to(item, { opacity: 1, scale: 1, rotation: 0, duration: 0.3, clearProps: 'transform' });

    updateTrashWindow();

    // Visual feedback
    showNotification('Item put back');
  }

  function initContextMenu() {
    const ctxMenu = document.getElementById('context-menu');
    const ctxTrash = document.getElementById('ctx-trash');
    const trashIcon = document.getElementById('trash-icon');
    let targetIcon = null;

    if (!ctxMenu) return;

    // Listen for touch-based context menu target setting
    ctxMenu.addEventListener('set-target', (e) => {
      targetIcon = e.detail.icon;
      ctxTrash.classList.remove('disabled');
    });

    document.addEventListener('contextmenu', (e) => {
      e.preventDefault();

      const icon = e.target.closest('.desktop-icon');

      // If clicking Trash or non-icons, show default or simple menu?
      if (icon) {
        const pid = icon.dataset.project;
        if (pid === 'trash') {
          // Right clicked trash - open it?
          const trashWin = document.getElementById('win-trash');
          if (trashWin) bringWindowToFront(trashWin);
          ctxMenu.classList.remove('open');
          return;
        }

        targetIcon = icon;
        ctxTrash.classList.remove('disabled');

        // Show menu
        ctxMenu.style.left = e.clientX + 'px';
        ctxMenu.style.top = e.clientY + 'px';
        ctxMenu.classList.add('open');
      } else {
        // Desktop right click
        ctxMenu.classList.remove('open');
        targetIcon = null;
      }
    });

    // Close on click elsewhere (with delay to prevent immediate close on touch)
    let ctxMenuOpenTime = 0;
    const origAddOpen = ctxMenu.classList.add.bind(ctxMenu.classList);
    new MutationObserver(() => {
      if (ctxMenu.classList.contains('open')) ctxMenuOpenTime = Date.now();
    }).observe(ctxMenu, { attributes: true, attributeFilter: ['class'] });

    document.addEventListener('click', (e) => {
      if (Date.now() - ctxMenuOpenTime < 300) return; // prevent immediate close on touch
      if (!ctxMenu.contains(e.target)) {
        ctxMenu.classList.remove('open');
      }
    });

    // Handle "Move to Trash"
    if (ctxTrash) {
      ctxTrash.addEventListener('click', () => {
        if (!targetIcon || !trashIcon) return;

        ctxMenu.classList.remove('open');
        const icon = targetIcon;
        targetIcon = null; // Clear ref

        // Animate to trash
        const rect = icon.getBoundingClientRect();
        const trashRect = trashIcon.getBoundingClientRect();

        // Calculate center-to-center delta
        const dx = (trashRect.left + trashRect.width / 2) - (rect.left + rect.width / 2);
        const dy = (trashRect.top + trashRect.height / 2) - (rect.top + rect.height / 2);

        gsap.to(icon, {
          x: dx,
          y: dy,
          scale: 0.1,
          opacity: 0,
          rotation: 720,
          duration: 0.6,
          ease: 'power3.in',
          onComplete: () => {
            icon.style.display = 'none';

            // Add to trash list
            TRASHED_ITEMS.push(icon);
            updateTrashWindow();

            // Trash gulp animation
            gsap.to(trashIcon, { scale: 1.2, duration: 0.1, yoyo: true, repeat: 1 });
          }
        });
      });
    }
  }

  function initIconDragging() {
    let draggedIcon = null;
    let startX = 0, startY = 0;
    let offsetX = 0, offsetY = 0;
    let isDragging = false;
    const DRAG_THRESHOLD = 5;

    document.querySelectorAll('.desktop-icon').forEach(icon => {
      icon.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        if (e.button !== 0) return;
        draggedIcon = icon;
        startX = e.clientX;
        startY = e.clientY;
        isDragging = false;
        const rect = icon.getBoundingClientRect();
        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;
      });

      // Touch: drag + long-press context menu
      let longPressTimer = null;
      icon.addEventListener('touchstart', (e) => {
        const touch = e.touches[0];
        draggedIcon = icon;
        startX = touch.clientX;
        startY = touch.clientY;
        isDragging = false;
        const rect = icon.getBoundingClientRect();
        offsetX = touch.clientX - rect.left;
        offsetY = touch.clientY - rect.top;

        // Long press for context menu
        longPressTimer = setTimeout(() => {
          if (!isDragging) {
            const ctxMenu = document.getElementById('context-menu');
            if (ctxMenu && icon.dataset.project !== 'trash') {
              ctxMenu.style.left = touch.clientX + 'px';
              ctxMenu.style.top = touch.clientY + 'px';
              ctxMenu.classList.add('open');
              // Set the closure targetIcon via a custom event
              ctxMenu.dispatchEvent(new CustomEvent('set-target', { detail: { icon } }));
            }
            draggedIcon = null;
          }
        }, 600);
      }, { passive: true });

      icon.addEventListener('touchmove', () => {
        if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
      }, { passive: true });

      icon.addEventListener('touchend', () => {
        if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; }
      });
    });

    document.addEventListener('mousemove', (e) => {
      if (!draggedIcon) return;

      if (!isDragging) {
        // Check threshold
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        if (dx > DRAG_THRESHOLD || dy > DRAG_THRESHOLD) {
          isDragging = true;

          // Reparent to desktop so it escapes overflow containers
          const rect = draggedIcon.getBoundingClientRect();
          const desktop = document.getElementById('desktop');
          if (draggedIcon.parentElement !== desktop) {
            desktop.appendChild(draggedIcon);
          }
          draggedIcon.style.left = rect.left + 'px';
          draggedIcon.style.top = rect.top + 'px';
          draggedIcon.style.position = 'absolute';
          draggedIcon.style.margin = '0';
          draggedIcon.style.zIndex = 200;
        }
      }

      if (isDragging) {
        const x = e.clientX - offsetX;
        const y = e.clientY - offsetY;
        draggedIcon.style.left = x + 'px';
        draggedIcon.style.top = y + 'px';
      }
    });

    document.addEventListener('mouseup', () => {
      if (draggedIcon) {
        draggedIcon.style.zIndex = '';
        draggedIcon = null;
        isDragging = false;
      }
    });

    // Touch: drag move + end
    document.addEventListener('touchmove', (e) => {
      if (!draggedIcon) return;
      const touch = e.touches[0];
      if (!isDragging) {
        const dx = Math.abs(touch.clientX - startX);
        const dy = Math.abs(touch.clientY - startY);
        if (dx > DRAG_THRESHOLD || dy > DRAG_THRESHOLD) {
          isDragging = true;
          const rect = draggedIcon.getBoundingClientRect();
          // Reparent to desktop so it escapes overflow containers
          const desktop = document.getElementById('desktop');
          if (draggedIcon.parentElement !== desktop) {
            desktop.appendChild(draggedIcon);
          }
          draggedIcon.style.left = rect.left + 'px';
          draggedIcon.style.top = rect.top + 'px';
          draggedIcon.style.position = 'absolute';
          draggedIcon.style.margin = '0';
          draggedIcon.style.zIndex = 200;
        }
      }
      if (isDragging) {
        e.preventDefault();
        draggedIcon.style.left = (touch.clientX - offsetX) + 'px';
        draggedIcon.style.top = (touch.clientY - offsetY) + 'px';
      }
    }, { passive: false });

    document.addEventListener('touchend', () => {
      if (draggedIcon) {
        draggedIcon.style.zIndex = '';
        draggedIcon = null;
        isDragging = false;
      }
    });
  }

  function handleIconDoubleClick(projectId, icon) {
    const project = PROJECTS[projectId];

    // Check if it maps to a window
    const winId = ICON_WINDOW_MAP[projectId];
    if (winId) {
      const win = document.getElementById(winId);
      if (win) {
        bringWindowToFront(win);
        // Start monitor animations when first opened
        if (winId === 'win-monitor') startMonitorAnimations();
        return;
      }
    }

    // Check if it's a game project
    if (project) {
      if (project.locked) {
        gsap.to(icon, { x: 3, duration: 0.04, repeat: 5, yoyo: true, ease: 'none', onComplete: () => gsap.set(icon, { x: 0 }) });
        showNotification('Access Denied — Classified');
        return;
      }
      gsap.to(icon, { scale: 0.9, duration: 0.1, yoyo: true, repeat: 1 });
      if (project.url) {
        if (project.newTab) {
          window.open(project.url, '_blank');
        } else {
          openProjectViewer(project.name, project.url, project.viewerWidth, project.viewerHeight);
        }
      }
      return;
    }

    // Empty folders
    if (projectId === 'game-4' || projectId === 'game-5') {
      gsap.to(icon, { x: 3, duration: 0.04, repeat: 3, yoyo: true, ease: 'none', onComplete: () => gsap.set(icon, { x: 0 }) });
      showNotification('Coming soon...');
    }
  }


  // ══════════════════════════════════════════════
  // WINDOW MANAGEMENT (drag, z-order, close)
  // ══════════════════════════════════════════════

  let topZ = 200;

  function initWindowManagement() {
    document.querySelectorAll('.mac-window').forEach(win => {
      // Click/tap to bring to front
      win.addEventListener('mousedown', () => bringWindowToFront(win));
      win.addEventListener('touchstart', () => bringWindowToFront(win), { passive: true });

      // Close box
      const closeBox = win.querySelector('.mac-close-box');
      if (closeBox) {
        closeBox.addEventListener('click', (e) => {
          e.stopPropagation();
          gsap.to(win, {
            scale: 0.9, opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: () => {
              win.style.display = 'none';
              gsap.set(win, { scale: 1, opacity: 1 });
            }
          });
        });
      }

      // Drag via titlebar
      const titlebar = win.querySelector('[data-draggable]');
      if (titlebar) {
        let isDragging = false;
        let startX, startY, origLeft, origTop;

        titlebar.addEventListener('mousedown', (e) => {
          if (e.target.closest('.mac-close-box')) return;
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
        });

        document.addEventListener('mouseup', () => { isDragging = false; });

        // Touch: titlebar drag
        titlebar.addEventListener('touchstart', (e) => {
          if (e.target.closest('.mac-close-box')) return;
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
    if (win.style.display === 'none') {
      win.style.display = 'flex';
      gsap.from(win, { scale: 0.9, opacity: 0, duration: 0.2, ease: 'back.out(1.5)' });
    }
    topZ++;
    win.style.zIndex = topZ;
    document.querySelectorAll('.mac-window').forEach(w => w.classList.toggle('inactive', w !== win));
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
        if (openMenu === dropdown) {
          closeAllMenus();
          return;
        }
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
        bringWindowToFront(document.getElementById('win-about'));
        break;
      case 'open-whatyouforgot':
        openProjectViewer('What You Forgot', 'games/what-you-forgot/index.html');
        break;
      case 'open-onepixel':
        openProjectViewer('One Pixel', 'games/one-pixel/index.html');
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
      case 'crt-toggle':
        document.body.classList.toggle('crt-enabled');
        break;
      case 'matrix-boost': {
        const mc = window._matrixCanvas;
        if (mc) { gsap.to(mc, { opacity: 0.4, duration: 0.5 }); setTimeout(() => gsap.to(mc, { opacity: 0.06, duration: 1 }), 5000); }
        break;
      }
      case 'restart':
        gsap.to('#desktop', {
          opacity: 0, duration: 0.5, onComplete: () => {
            location.reload();
          }
        });
        break;
      case 'show-help':
        showNotification('Double-click folders to open projects. Use the Terminal for commands.');
        break;
      case 'terminal-help':
        bringWindowToFront(document.getElementById('win-terminal'));
        const output = document.getElementById('terminal-output');
        if (output) appendOutput(output, 'Commands: help, projects, open <name>, about, clear, sudo, party, bomb, matrix');
        break;
    }
  }


  // ══════════════════════════════════════════════
  // PROJECT VIEWER (iframe overlay)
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

    // Listen for back-button messages from iframes
    window.addEventListener('message', (e) => {
      if (e.data === 'close-viewer') closeProjectViewer();
    });
  }

  function openProjectViewer(title, url, width, height) {
    const viewer = document.getElementById('project-viewer');
    const titleEl = document.getElementById('viewer-title');
    const iframe = document.getElementById('viewer-iframe');
    const overlay = viewer.querySelector('.mac-window-overlay');

    overlay.style.width = width || '90vw';
    overlay.style.height = height || '85vh';

    titleEl.textContent = title;
    iframe.src = url;
    viewer.classList.remove('hidden');
    gsap.from('.mac-window-overlay', { scale: 0.85, opacity: 0, duration: 0.3, ease: 'back.out(1.5)' });
  }

  function closeProjectViewer() {
    const viewer = document.getElementById('project-viewer');
    const iframe = document.getElementById('viewer-iframe');
    gsap.to('.mac-window-overlay', {
      scale: 0.85, opacity: 0, duration: 0.2, ease: 'power2.in',
      onComplete: () => {
        viewer.classList.add('hidden');
        iframe.src = '';
        gsap.set('.mac-window-overlay', { scale: 1, opacity: 1 });
      }
    });
  }


  // ══════════════════════════════════════════════
  // COMMAND TERMINAL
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

    const panel = input.closest('.mac-window');
    if (panel) {
      panel.querySelector('.mac-body').addEventListener('click', () => input.focus());
    }
    appendOutput(output, 'Type "help" for available commands.');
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
    appendOutput(output, '> ' + cmd, 'term-cmd');

    switch (cmd) {
      case 'help':
        appendOutput(output, 'Commands: help, projects, open <name>, about, clear, sudo, party, bomb, matrix');
        break;
      case 'projects':
        Object.entries(PROJECTS).forEach(([id, p]) => {
          appendOutput(output, `  ${p.name} — ${p.locked ? '[LOCKED]' : '[ACTIVE]'}`);
        });
        break;
      case 'about':
        bringWindowToFront(document.getElementById('win-about'));
        appendOutput(output, 'Opening About window...');
        break;
      case 'clear':
        output.innerHTML = '';
        break;
      case 'sudo': case 'sudo su': case 'sudo rm -rf /': {
        appendOutput(output, 'ACCESS DENIED', 'term-error');
        const redFlash = document.createElement('div');
        redFlash.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:99998;pointer-events:none;';
        document.body.appendChild(redFlash);
        gsap.to(redFlash, { opacity: 0, duration: 1, onComplete: () => redFlash.remove() });
        break;
      }
      case 'party':
        activatePartyMode();
        appendOutput(output, 'PARTY MODE ACTIVATED');
        break;
      case 'bomb':
        windowBomb();
        appendOutput(output, 'WINDOW BOMB DEPLOYED');
        break;
      case 'matrix': {
        const mc = window._matrixCanvas;
        if (mc) { gsap.to(mc, { opacity: 0.4, duration: 0.5 }); setTimeout(() => gsap.to(mc, { opacity: 0.06, duration: 1 }), 5000); }
        appendOutput(output, 'Matrix rain intensified...');
        break;
      }
      default:
        if (cmd.startsWith('open ')) {
          const name = cmd.slice(5).trim();
          const match = Object.entries(PROJECTS).find(([id, p]) => id === name || p.name.toLowerCase() === name);
          if (match) {
            const [id, project] = match;
            if (project.locked) { appendOutput(output, 'ACCESS DENIED — CLASSIFIED', 'term-error'); }
            else if (project.url) { appendOutput(output, `Opening ${project.name}...`); openProjectViewer(project.name, project.url, project.viewerWidth, project.viewerHeight); }
            else if (id === 'about') { bringWindowToFront(document.getElementById('win-about')); appendOutput(output, 'Opening About window...'); }
          } else { appendOutput(output, `Unknown project: ${name}`, 'term-error'); }
        } else {
          appendOutput(output, `command not found: ${cmd}`, 'term-error');
        }
        break;
    }
  }


  // ══════════════════════════════════════════════
  // MUSIC PLAYER (fake, no actual audio)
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
      display.textContent = isPlaying ? '♪♫ Now Playing ♫♪' : '♪ Ready';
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
      playBtn.textContent = isPlaying ? '║║' : '▶';
      if (isPlaying) {
        if (!audio.src || audio.src === '') loadTrack();
        audio.play().catch(() => { display.textContent = '♪ Click again'; });
        display.textContent = '♪♫ Now Playing ♫♪';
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
  // PHOTOS GRID (dithered placeholder art)
  // ══════════════════════════════════════════════

  function initPhotosGrid() {
    const grid = document.getElementById('photos-grid');
    if (!grid) return;

    const photoDesigns = [
      // Mountain landscape
      '<svg viewBox="0 0 64 64" fill="none"><rect width="64" height="64" fill="white"/><polygon points="0,64 20,20 40,64" fill="black"/><polygon points="30,64 45,30 64,64" fill="black" opacity="0.5"/><circle cx="50" cy="12" r="6" fill="black"/></svg>',
      // Smiley
      '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="28" fill="white" stroke="black" stroke-width="3"/><rect x="20" y="24" width="6" height="6" fill="black"/><rect x="38" y="24" width="6" height="6" fill="black"/><path d="M20 42 Q32 52 44 42" stroke="black" stroke-width="3" fill="none"/></svg>',
      // House
      '<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="32" width="32" height="28" fill="white" stroke="black" stroke-width="2"/><polygon points="8,34 32,10 56,34" fill="white" stroke="black" stroke-width="2"/><rect x="26" y="42" width="12" height="18" fill="black"/><rect x="20" y="36" width="8" height="8" fill="white" stroke="black" stroke-width="2"/></svg>',
      // Star
      '<svg viewBox="0 0 64 64" fill="none"><polygon points="32,4 40,24 62,24 44,38 50,58 32,46 14,58 20,38 2,24 24,24" fill="black"/></svg>',
      // Cat
      '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="36" r="20" fill="white" stroke="black" stroke-width="2"/><polygon points="16,20 12,4 24,16" fill="white" stroke="black" stroke-width="2"/><polygon points="48,20 52,4 40,16" fill="white" stroke="black" stroke-width="2"/><rect x="24" y="32" width="4" height="4" fill="black"/><rect x="36" y="32" width="4" height="4" fill="black"/><circle cx="32" cy="40" r="2" fill="black"/><line x1="12" y1="36" x2="22" y2="34" stroke="black" stroke-width="1"/><line x1="12" y1="40" x2="22" y2="38" stroke="black" stroke-width="1"/><line x1="52" y1="36" x2="42" y2="34" stroke="black" stroke-width="1"/><line x1="52" y1="40" x2="42" y2="38" stroke="black" stroke-width="1"/></svg>',
      // Pixel art DP logo
      '<svg viewBox="0 0 64 64" fill="none"><rect width="64" height="64" fill="white"/><rect x="8" y="8" width="4" height="48" fill="black"/><rect x="12" y="8" width="16" height="4" fill="black"/><rect x="28" y="8" width="4" height="24" fill="black"/><rect x="12" y="28" width="16" height="4" fill="black"/><rect x="36" y="8" width="4" height="48" fill="black"/><rect x="40" y="8" width="16" height="4" fill="black"/><rect x="56" y="8" width="4" height="24" fill="black"/><rect x="40" y="28" width="16" height="4" fill="black"/></svg>',
    ];

    photoDesigns.forEach((svg, i) => {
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

    // Fill white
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

    // Tool buttons
    document.querySelectorAll('.paint-tool[data-tool]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.paint-tool[data-tool]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tool = btn.dataset.tool;
      });
    });

    // Size buttons
    document.querySelectorAll('.paint-tool[data-size]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.paint-size').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        lineWidth = parseInt(btn.dataset.size);
      });
    });

    // Color swap
    const fgBtn = document.getElementById('paint-fg');
    const bgBtn = document.getElementById('paint-bg');
    if (fgBtn) fgBtn.addEventListener('click', () => {
      [fgColor, bgColor] = [bgColor, fgColor];
      fgBtn.style.background = fgColor;
      bgBtn.style.background = bgColor;
    });

    // Clear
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

    // Flood fill
    function floodFill(sx, sy, fillColor) {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const w = canvas.width;
      const idx = (Math.floor(sy) * w + Math.floor(sx)) * 4;
      const targetR = data[idx], targetG = data[idx + 1], targetB = data[idx + 2];

      // Parse fill color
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
        if (visited.size > 200000) break; // safety limit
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

    // Mouse events
    canvas.addEventListener('mousedown', handleDrawStart);
    canvas.addEventListener('mousemove', handleDrawMove);
    canvas.addEventListener('mouseup', handleDrawEnd);
    canvas.addEventListener('mouseleave', handleDrawEnd);

    // Touch events
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); handleDrawStart(e); }, { passive: false });
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); handleDrawMove(e); }, { passive: false });
    canvas.addEventListener('touchend', handleDrawEnd);
  }


  // ══════════════════════════════════════════════
  // MATRIX RAIN (B&W version)
  // ══════════════════════════════════════════════

  function initMatrixRain() {
    const canvas = document.getElementById('matrix-rain');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    resize();
    window.addEventListener('resize', resize);

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*+=<>{}[]|~';
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops = Array.from({ length: columns }, () => Math.random() * canvas.height / fontSize);

    function draw() {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#000000';
      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        ctx.globalAlpha = Math.random() * 0.3 + 0.05;
        ctx.fillText(char, i * fontSize, drops[i] * fontSize);
        ctx.globalAlpha = 1;
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i] += 0.5;
      }
      requestAnimationFrame(draw);
    }
    draw();
    window._matrixCanvas = canvas;
  }


  // ══════════════════════════════════════════════
  // NOISE GRAIN
  // ══════════════════════════════════════════════

  function initNoiseGrain() {
    const canvas = document.getElementById('noise-grain');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function resize() { canvas.width = Math.floor(window.innerWidth / 3); canvas.height = Math.floor(window.innerHeight / 3); }
    resize();
    window.addEventListener('resize', resize);

    function drawNoise() {
      const imageData = ctx.createImageData(canvas.width, canvas.height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        // B&W dither: pure black or white pixels
        const v = Math.random() > 0.5 ? 255 : 0;
        data[i] = v; data[i + 1] = v; data[i + 2] = v; data[i + 3] = 255;
      }
      ctx.putImageData(imageData, 0, 0);
    }
    let frameCount = 0;
    gsap.ticker.add(() => { frameCount++; if (frameCount % 6 === 0) drawNoise(); });
    drawNoise();
  }


  // ══════════════════════════════════════════════
  // NOTIFICATION
  // ══════════════════════════════════════════════

  function showNotification(text) {
    const notif = document.createElement('div');
    notif.className = 'mac-notification';
    notif.textContent = text;
    document.body.appendChild(notif);
    gsap.from(notif, { opacity: 0, y: 10, duration: 0.3 });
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
      if (e.keyCode === konami[konamiIdx]) { konamiIdx++; if (konamiIdx === konami.length) { konamiIdx = 0; activatePartyMode(); } } else { konamiIdx = 0; }
    });

    // Clock 3x click — glitch
    let clockClicks = 0, clockTimer;
    const clockEl = document.getElementById('menubar-clock');
    if (clockEl) {
      clockEl.style.cursor = 'default';
      clockEl.addEventListener('click', () => {
        clockClicks++;
        clearTimeout(clockTimer);
        clockTimer = setTimeout(() => { clockClicks = 0; }, 1000);
        if (clockClicks >= 3) {
          clockClicks = 0;
          const origText = clockEl.textContent;
          let count = 0;
          const gi = setInterval(() => {
            clockEl.textContent = `${Math.floor(Math.random() * 12 + 1)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`;
            count++;
            if (count > 15) { clearInterval(gi); clockEl.textContent = origText; }
          }, 80);
        }
      });
    }

    // Apple menu long press
    let brandTimer;
    const brandEl = document.querySelector('.menu-apple');
    if (brandEl) {
      brandEl.addEventListener('mousedown', () => {
        brandTimer = setTimeout(() => {
          const flash = document.createElement('div');
          flash.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:99998;pointer-events:none;display:flex;align-items:center;justify-content:center;';
          flash.innerHTML = '<div style="font-family:Press Start 2P,monospace;font-size:20px;color:white;">SYSTEM OVERRIDE</div>';
          document.body.appendChild(flash);
          gsap.to(flash, { opacity: 0, duration: 2, delay: 0.8, onComplete: () => flash.remove() });
        }, 2000);
      });
      brandEl.addEventListener('mouseup', () => clearTimeout(brandTimer));
      brandEl.addEventListener('mouseleave', () => clearTimeout(brandTimer));
      brandEl.addEventListener('touchstart', () => {
        brandTimer = setTimeout(() => {
          const flash = document.createElement('div');
          flash.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.8);z-index:99998;pointer-events:none;display:flex;align-items:center;justify-content:center;';
          flash.innerHTML = '<div style="font-family:Press Start 2P,monospace;font-size:20px;color:white;">SYSTEM OVERRIDE</div>';
          document.body.appendChild(flash);
          gsap.to(flash, { opacity: 0, duration: 2, delay: 0.8, onComplete: () => flash.remove() });
        }, 2000);
      }, { passive: true });
      brandEl.addEventListener('touchend', () => clearTimeout(brandTimer));
    }
  }

  function activatePartyMode() {
    // B&W party: invert everything rapidly
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;z-index:99998;pointer-events:none;';
    document.body.appendChild(flash);

    let i = 0;
    const interval = setInterval(() => {
      flash.style.background = i % 2 === 0 ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.8)';
      document.body.style.filter = i % 2 === 0 ? 'invert(1)' : 'none';
      i++;
      if (i > 10) {
        clearInterval(interval);
        flash.remove();
        document.body.style.filter = 'none';
      }
    }, 100);

    document.querySelectorAll('.mac-window').forEach((win, idx) => {
      if (win.style.display !== 'none') {
        gsap.to(win, { rotation: (Math.random() - 0.5) * 8, duration: 0.2, delay: idx * 0.05, yoyo: true, repeat: 3, onComplete: () => gsap.set(win, { rotation: 0 }) });
      }
    });
  }


  // ══════════════════════════════════════════════
  // WINDOW BOMB — flood the desktop with windows
  // ══════════════════════════════════════════════

  function windowBomb() {
    const messages = [
      'Error: Too many windows',
      'Warning: Memory full',
      'Alert: System overload',
      'Notice: Chaos detected',
      'Error: Fun overflow',
      'Warning: Desktop full',
      'Notice: Please stop',
      'Error: Window limit exceeded',
      'Alert: This is fine.',
      'Warning: Stack overflow',
      'Error: Out of pixels',
      'Notice: What have you done',
      'Alert: No more room',
      'Error: Uh oh',
      'Warning: Too much fun',
    ];
    const desktop = document.getElementById('desktop');
    if (!desktop) return;

    let count = 0;
    const maxWindows = 30;
    const interval = setInterval(() => {
      if (count >= maxWindows) { clearInterval(interval); return; }

      const w = 200 + Math.random() * 180;
      const h = 60 + Math.random() * 80;
      const x = Math.random() * (window.innerWidth - w);
      const y = 24 + Math.random() * (window.innerHeight - h - 24);
      const msg = messages[count % messages.length];

      const win = document.createElement('div');
      win.className = 'mac-window bomb-window';
      win.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;z-index:${300 + count};`;
      win.innerHTML = `
        <div class="mac-titlebar">
          <div class="mac-close-box"></div>
          <div class="mac-title-text">${msg.split(':')[0]}</div>
        </div>
        <div class="mac-body" style="padding:12px;text-align:center;">
          <div style="font-family:var(--font-chicago);font-size:8px;margin-bottom:8px;">${msg}</div>
          <button class="mac-btn bomb-ok" style="font-size:7px;padding:3px 14px;">OK</button>
        </div>
      `;
      desktop.appendChild(win);

      // Animate in
      gsap.from(win, {
        scale: 0.3, opacity: 0, rotation: (Math.random() - 0.5) * 20,
        duration: 0.25, ease: 'back.out(1.7)'
      });

      // Close on OK or close box
      win.querySelector('.bomb-ok').addEventListener('click', () => {
        gsap.to(win, { scale: 0, opacity: 0, duration: 0.15, onComplete: () => win.remove() });
      });
      win.querySelector('.mac-close-box').addEventListener('click', () => {
        gsap.to(win, { scale: 0, opacity: 0, duration: 0.15, onComplete: () => win.remove() });
      });

      count++;
    }, 80);
  }


  // ══════════════════════════════════════════════
  // SCREENSAVER — Pixel Cats walking across screen
  // ══════════════════════════════════════════════

  let idleTimer;

  function initIdleScreensaver() {
    resetIdleTimer();
    document.addEventListener('keydown', wakeFromScreensaver);
    document.addEventListener('click', wakeFromScreensaver);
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
    ss.style.display = 'block';
    gsap.to(ss, { opacity: 1, duration: 1 });

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Cat sayings
    const catSayings = ['meow~', 'purr...', 'mrrp!', 'nyaa~', ':3', 'zzz...', '*stretch*', '*blink*', 'prrt!'];

    // Create cats
    const cats = [];
    for (let i = 0; i < 8; i++) {
      cats.push({
        x: Math.random() * canvas.width,
        y: 100 + Math.random() * (canvas.height - 200),
        dir: Math.random() > 0.5 ? 1 : -1,
        speed: 0.5 + Math.random() * 1.5,
        size: 20 + Math.random() * 20,
        frame: 0,
        frameTimer: 0,
        tailPhase: Math.random() * Math.PI * 2,
        saying: null,
        sayTimer: 0,
      });
    }

    // Yarn balls
    const yarns = [];
    for (let i = 0; i < 5; i++) {
      yarns.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        size: 8 + Math.random() * 8,
      });
    }

    // Fish
    const fish = [];
    for (let i = 0; i < 4; i++) {
      fish.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: 0.3 + Math.random(),
        dir: Math.random() > 0.5 ? 1 : -1,
        size: 10 + Math.random() * 8,
        wobble: Math.random() * Math.PI * 2,
      });
    }

    function drawCat(x, y, size, dir, frame, tailPhase) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dir, 1);
      const s = size / 24;

      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;

      // Body
      ctx.beginPath();
      ctx.ellipse(0, 0, 12 * s, 8 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.beginPath();
      ctx.arc(14 * s, -4 * s, 7 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ears
      ctx.beginPath();
      ctx.moveTo(10 * s, -10 * s);
      ctx.lineTo(12 * s, -16 * s);
      ctx.lineTo(15 * s, -10 * s);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(15 * s, -10 * s);
      ctx.lineTo(18 * s, -16 * s);
      ctx.lineTo(20 * s, -10 * s);
      ctx.fill();
      ctx.stroke();

      // Eyes
      ctx.fillStyle = '#000';
      ctx.fillRect(12 * s, -6 * s, 2 * s, 2 * s);
      ctx.fillRect(17 * s, -6 * s, 2 * s, 2 * s);

      // Nose
      ctx.fillRect(15 * s, -3 * s, 1.5 * s, 1.5 * s);

      // Whiskers
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(14 * s, -2 * s); ctx.lineTo(6 * s, -4 * s);
      ctx.moveTo(14 * s, -1 * s); ctx.lineTo(6 * s, 0);
      ctx.moveTo(18 * s, -2 * s); ctx.lineTo(26 * s, -4 * s);
      ctx.moveTo(18 * s, -1 * s); ctx.lineTo(26 * s, 0);
      ctx.stroke();

      // Legs (walking animation)
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      const legOffset = Math.sin(frame * 0.3) * 3 * s;
      // Front legs
      ctx.beginPath(); ctx.moveTo(8 * s, 6 * s); ctx.lineTo(8 * s + legOffset, 14 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10 * s, 6 * s); ctx.lineTo(10 * s - legOffset, 14 * s); ctx.stroke();
      // Back legs
      ctx.beginPath(); ctx.moveTo(-6 * s, 6 * s); ctx.lineTo(-6 * s - legOffset, 14 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4 * s, 6 * s); ctx.lineTo(-4 * s + legOffset, 14 * s); ctx.stroke();

      // Tail
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12 * s, -2 * s);
      const ty = Math.sin(tailPhase) * 6 * s;
      ctx.quadraticCurveTo(-18 * s, -8 * s + ty, -20 * s, -12 * s + ty);
      ctx.stroke();

      ctx.restore();
    }

    function drawYarn(x, y, size) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.stroke();
      // Inner spiral
      ctx.beginPath();
      ctx.arc(x, y, size * 0.5, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - size * 0.2, y, size * 0.25, 0, Math.PI);
      ctx.stroke();
    }

    function drawFish(x, y, size, dir) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(dir, 1);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      // Body
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tail
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      ctx.lineTo(-size * 1.6, -size * 0.6);
      ctx.lineTo(-size * 1.6, size * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Eye
      ctx.fillStyle = '#000';
      ctx.fillRect(size * 0.4, -size * 0.15, 2, 2);
      ctx.restore();
    }

    let animId;
    let frameTick = 0;
    function animate() {
      if (ss.style.display === 'none') return;
      frameTick++;

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw "screensaver" text
      ctx.fillStyle = '#fff';
      ctx.font = '10px "Press Start 2P", monospace';
      ctx.globalAlpha = 0.15;
      ctx.fillText('~ cat nap mode ~', canvas.width / 2 - 90, 30);
      ctx.globalAlpha = 1;

      // Yarn
      yarns.forEach(y => {
        y.x += y.vx;
        y.y += y.vy;
        if (y.x < 0 || y.x > canvas.width) y.vx *= -1;
        if (y.y < 0 || y.y > canvas.height) y.vy *= -1;
        drawYarn(y.x, y.y, y.size);
      });

      // Fish
      fish.forEach(f => {
        f.x += f.speed * f.dir;
        f.wobble += 0.05;
        f.y += Math.sin(f.wobble) * 0.5;
        if (f.x > canvas.width + 30) { f.x = -30; f.y = Math.random() * canvas.height; }
        if (f.x < -30) { f.x = canvas.width + 30; f.y = Math.random() * canvas.height; }
        drawFish(f.x, f.y, f.size, f.dir);
      });

      // Cats
      cats.forEach(c => {
        c.x += c.speed * c.dir;
        c.frame++;
        c.tailPhase += 0.08;

        // Random saying
        if (Math.random() < 0.002 && !c.saying) {
          c.saying = catSayings[Math.floor(Math.random() * catSayings.length)];
          c.sayTimer = 120;
        }
        if (c.sayTimer > 0) {
          c.sayTimer--;
          if (c.sayTimer <= 0) c.saying = null;
        }

        // Wrap around
        if (c.x > canvas.width + 60) { c.x = -60; c.y = 100 + Math.random() * (canvas.height - 200); }
        if (c.x < -60) { c.x = canvas.width + 60; c.y = 100 + Math.random() * (canvas.height - 200); }

        drawCat(c.x, c.y, c.size, c.dir, c.frame, c.tailPhase);

        // Draw saying
        if (c.saying) {
          ctx.fillStyle = '#fff';
          ctx.font = '8px "Press Start 2P", monospace';
          ctx.globalAlpha = Math.min(1, c.sayTimer / 20);
          ctx.fillText(c.saying, c.x - 20, c.y - c.size - 10);
          ctx.globalAlpha = 1;
        }
      });

      // Paw prints (subtle)
      if (frameTick % 30 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        const px = Math.random() * canvas.width;
        const py = Math.random() * canvas.height;
        // Main pad
        ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
        // Toes
        ctx.beginPath(); ctx.arc(px - 4, py - 5, 2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px, py - 6, 2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + 4, py - 5, 2, 0, Math.PI * 2); ctx.fill();
      }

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

  initCursor();

  // Prevent pinch-to-zoom on touch devices
  if (isTouchDevice) {
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('gesturechange', (e) => e.preventDefault());
    document.addEventListener('touchmove', (e) => {
      if (e.touches.length > 1) e.preventDefault();
    }, { passive: false });
  }

  // Wait for spacebar (or tap on mobile) to unlock audio and start boot
  const startScreen = document.getElementById('start-screen');
  if (startScreen) {
    if (isTouchDevice) {
      const txt = startScreen.querySelector('.start-text');
      if (txt) txt.textContent = 'TAP TO ENTER';
    }
    function beginBoot(e) {
      if (e.type === 'keydown' && e.code !== 'Space') return;
      if (e.cancelable) e.preventDefault();
      // Create and resume AudioContext synchronously within user gesture
      if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      _audioCtx.resume().then(() => { _audioUnlocked = true; });
      _audioUnlocked = true;
      startScreen.style.display = 'none';
      document.removeEventListener('keydown', beginBoot);
      startScreen.removeEventListener('click', beginBoot);
      startScreen.removeEventListener('touchend', beginBoot);
      startSSHBoot();
    }
    document.addEventListener('keydown', beginBoot);
    startScreen.addEventListener('click', beginBoot);
    startScreen.addEventListener('touchend', beginBoot);
  } else {
    startSSHBoot();
  }

})();
