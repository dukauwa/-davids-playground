/* ============================================
   DAVID'S PLAYGROUND — ARCADE CABINET
   Full GSAP-powered arcade experience
   ============================================ */

(function () {
  'use strict';

  /* ---------- GAME DATA ---------- */
  const GAMES = [
    {
      id: 'what-you-forgot',
      emoji: '🧠',
      title: 'WHAT YOU\nFORGOT',
      desc: 'How many things did you forget today? A meditation on memory.',
      tags: ['INTERACTIVE', 'THOUGHT'],
      color: '#ff2d75',
      url: '../../games/what-you-forgot/index.html'
    },
    {
      id: 'one-pixel',
      emoji: '🔴',
      title: 'ONE PIXEL\nPER PERSON',
      desc: 'Scroll from 1 person to 8 billion. Each pixel is a life.',
      tags: ['VISUAL', 'SCALE'],
      color: '#00f0ff',
      url: '../../games/one-pixel/index.html'
    },
    {
      id: 'about',
      emoji: '👾',
      title: 'ABOUT\nDAVID',
      desc: 'Who made this? Press start to find out.',
      tags: ['INFO', 'BIO'],
      color: '#ffe44d',
      url: null
    },
    {
      id: 'coming-soon-1',
      emoji: '🔮',
      title: 'COMING\nSOON',
      desc: 'Something new is being built. Stay tuned.',
      tags: ['SOON'],
      color: '#6c2bd9',
      url: null
    },
    {
      id: 'coming-soon-2',
      emoji: '🎮',
      title: 'COMING\nSOON',
      desc: 'Another adventure awaits.',
      tags: ['SOON'],
      color: '#39ff14',
      url: null
    }
  ];

  let currentIndex = 0;
  let inputReady = false;

  /* ---------- COIN INSERT SEQUENCE ---------- */
  function initCoinScreen() {
    const tl = gsap.timeline();

    // Title glitches in character by character
    const titleEl = document.getElementById('coin-title');
    const subEl = document.getElementById('coin-sub');
    const slotEl = document.getElementById('coin-slot');
    const promptEl = document.getElementById('coin-prompt');

    // Initial state
    gsap.set([titleEl, subEl, slotEl, promptEl], { opacity: 0 });

    tl.to(titleEl, {
      opacity: 1,
      duration: 0.1,
      delay: 0.5
    })
    .fromTo(titleEl, {
      textShadow: '0 0 0px transparent',
      scale: 0.95
    }, {
      textShadow: '0 0 20px #6c2bd9, 0 0 40px #6c2bd9, 0 0 80px rgba(108,43,217,0.3)',
      scale: 1,
      duration: 0.8,
      ease: 'elastic.out(1.2, 0.5)'
    })
    // Flicker the title
    .to(titleEl, { opacity: 0.3, duration: 0.05 })
    .to(titleEl, { opacity: 1, duration: 0.05 })
    .to(titleEl, { opacity: 0.6, duration: 0.03 })
    .to(titleEl, { opacity: 1, duration: 0.05 })
    // Subtitle types in
    .to(subEl, {
      opacity: 1,
      duration: 0.6,
      ease: 'steps(8)'
    })
    // Coin slot appears
    .to(slotEl, {
      opacity: 1,
      duration: 0.3,
      y: 0
    }, '-=0.2')
    // Prompt blinks in
    .to(promptEl, {
      opacity: 1,
      duration: 0.1
    }, '+=0.3');

    // Wait for input
    function onInput() {
      if (inputReady) return;
      inputReady = true;
      document.removeEventListener('keydown', onInput);
      document.removeEventListener('click', onInput);
      playCoinDrop();
    }

    document.addEventListener('keydown', onInput);
    document.addEventListener('click', onInput);
  }

  function playCoinDrop() {
    const coin = document.getElementById('coin');
    const coinScreen = document.getElementById('coin-screen');
    const creditsEl = coinScreen.querySelector('.coin-credits');
    const slotEl = document.getElementById('coin-slot');

    // Get slot position
    const slotRect = slotEl.querySelector('.coin-slot-opening').getBoundingClientRect();
    const targetY = slotRect.top + slotRect.height / 2;

    const tl = gsap.timeline({
      onComplete: () => startBootSequence()
    });

    // Show coin at top
    tl.set(coin, {
      opacity: 1,
      top: -60,
      left: '50%',
      xPercent: -50
    })
    // Coin drops down with gravity
    .to(coin, {
      top: targetY - 20,
      duration: 0.5,
      ease: 'bounce.out'
    })
    // Coin shrinks into slot
    .to(coin, {
      scale: 0.2,
      opacity: 0,
      top: targetY,
      duration: 0.15,
      ease: 'power2.in'
    })
    // Screen flash on insert
    .call(() => {
      const flash = document.createElement('div');
      flash.className = 'screen-flash';
      document.body.appendChild(flash);
      gsap.fromTo(flash, { opacity: 0.8 }, {
        opacity: 0,
        duration: 0.3,
        onComplete: () => flash.remove()
      });
    })
    // Update credits
    .call(() => {
      creditsEl.textContent = 'CREDITS: 1';
      creditsEl.style.color = '#ffe44d';
    })
    // Coin slot glows
    .to(slotEl, {
      filter: 'brightness(2)',
      duration: 0.1
    })
    .to(slotEl, {
      filter: 'brightness(1)',
      duration: 0.3
    })
    // Fade out coin screen
    .to(coinScreen, {
      opacity: 0,
      duration: 0.5,
      delay: 0.5
    })
    .set(coinScreen, { display: 'none' });
  }

  /* ---------- BOOT SEQUENCE ---------- */
  function startBootSequence() {
    const bootScreen = document.getElementById('boot-screen');
    const bootLines = document.getElementById('boot-lines');
    const scanline = bootScreen.querySelector('.boot-scanline');

    const lines = [
      'DAVID ENTERTAINMENT SYSTEM v2.0',
      'Copyright (C) 2025 David\'s Playground Corp.',
      '',
      'Initializing display driver... OK',
      'Loading game cartridges... 5 found',
      'Checking memory... 8192KB OK',
      'Sound chip... YAMAHA YM2612 OK',
      'Controller... KEYBOARD DETECTED',
      '',
      'All systems nominal.',
      '',
      '> LOADING GAME SELECT...'
    ];

    const tl = gsap.timeline({
      onComplete: () => showGameSelect()
    });

    // Show boot screen
    tl.to(bootScreen, {
      opacity: 1,
      duration: 0.05
    })
    // Scan line sweeps down
    .fromTo(scanline, { top: -4 }, {
      top: '100%',
      duration: 1,
      ease: 'none'
    });

    // Type each line with stagger
    let delay = 1.2;
    lines.forEach((line, i) => {
      tl.call(() => {
        const lineEl = document.createElement('div');
        lineEl.textContent = line;
        if (line.startsWith('>')) {
          lineEl.style.color = '#00f0ff';
        }
        if (i === 0) {
          lineEl.style.color = '#ffe44d';
          lineEl.style.fontFamily = 'var(--font-pixel)';
          lineEl.style.fontSize = '11px';
          lineEl.style.marginBottom = '8px';
        }
        bootLines.appendChild(lineEl);

        // Animate the line in
        gsap.from(lineEl, {
          opacity: 0,
          x: -5,
          duration: 0.2
        });
      }, null, delay);
      delay += (line === '' ? 0.1 : 0.12 + Math.random() * 0.08);
    });

    // Flash and transition
    tl.call(() => {
      const flash = document.createElement('div');
      flash.className = 'screen-flash';
      document.body.appendChild(flash);
      gsap.fromTo(flash, { opacity: 0.6 }, {
        opacity: 0,
        duration: 0.25,
        onComplete: () => flash.remove()
      });
    }, null, delay + 0.5)
    .to(bootScreen, {
      opacity: 0,
      duration: 0.3,
      delay: 0.3
    })
    .set(bootScreen, { display: 'none' });
  }

  /* ---------- GAME SELECT ---------- */
  function showGameSelect() {
    const selectScreen = document.getElementById('game-select');
    const carousel = document.getElementById('carousel');

    // Build game cards
    GAMES.forEach((game, i) => {
      const card = document.createElement('div');
      card.className = 'game-card' + (i === 0 ? ' active' : '');
      card.dataset.index = i;
      card.innerHTML = `
        <div class="card-glow"></div>
        <div class="card-number">${String(i + 1).padStart(2, '0')}</div>
        <div class="card-emoji">${game.emoji}</div>
        <div class="card-title">${game.title}</div>
      `;
      carousel.appendChild(card);
    });

    const tl = gsap.timeline();

    // Reveal select screen
    tl.to(selectScreen, {
      opacity: 1,
      duration: 0.3
    })
    // HUD elements stagger in
    .from('.select-hud > *', {
      opacity: 0,
      y: -20,
      duration: 0.4,
      stagger: 0.1,
      ease: 'back.out(2)'
    })
    // Cards fly in from right with stagger
    .from('.game-card', {
      opacity: 0,
      x: 200,
      rotateY: 45,
      scale: 0.7,
      duration: 0.6,
      stagger: 0.1,
      ease: 'back.out(1.5)'
    }, '-=0.2')
    // Info panel
    .from('.game-info', {
      opacity: 0,
      y: 20,
      duration: 0.3
    })
    // Controls hint
    .from('.controls-hint', {
      opacity: 0,
      duration: 0.3
    });

    // Update info for first game
    updateGameInfo(0);
    centerCarousel(0, false);

    // Init interactions
    initParticleBg();
    initKeyboardNav();
    initCardClicks();
    initCardHovers();
  }

  function updateGameInfo(index) {
    const game = GAMES[index];
    const titleEl = document.getElementById('info-title');
    const descEl = document.getElementById('info-desc');
    const metaEl = document.getElementById('info-meta');

    // Animate out then in
    gsap.to('.game-info > *', {
      opacity: 0,
      y: -5,
      duration: 0.15,
      stagger: 0.03,
      onComplete: () => {
        titleEl.textContent = game.title.replace('\n', ' ');
        titleEl.style.color = game.color;
        descEl.textContent = game.desc;
        metaEl.innerHTML = game.tags.map(t => `<span class="meta-tag">${t}</span>`).join('');

        gsap.fromTo('.game-info > *', {
          opacity: 0,
          y: 10
        }, {
          opacity: 1,
          y: 0,
          duration: 0.25,
          stagger: 0.05,
          ease: 'back.out(2)'
        });
      }
    });
  }

  function centerCarousel(index, animate = true) {
    const cards = document.querySelectorAll('.game-card');
    const wrapper = document.querySelector('.carousel-wrapper');
    const wrapperWidth = wrapper.clientWidth;
    const cardWidth = 180;
    const gap = 24;

    // Calculate offset to center the active card
    const offset = (wrapperWidth / 2) - (cardWidth / 2) - index * (cardWidth + gap);

    if (animate) {
      gsap.to('#carousel', {
        x: offset,
        duration: 0.5,
        ease: 'power2.out'
      });
    } else {
      gsap.set('#carousel', { x: offset });
    }

    // Update active states
    cards.forEach((card, i) => {
      card.classList.toggle('active', i === index);

      // Scale non-active cards down slightly
      gsap.to(card, {
        scale: i === index ? 1 : 0.85,
        opacity: i === index ? 1 : 0.5,
        duration: animate ? 0.4 : 0,
        ease: 'back.out(1.5)'
      });
    });

    // Bounce the active card
    if (animate) {
      gsap.fromTo(cards[index], {
        y: 0
      }, {
        y: -8,
        duration: 0.2,
        yoyo: true,
        repeat: 1,
        ease: 'power2.out'
      });
    }
  }

  function selectGame(index) {
    const game = GAMES[index];
    if (!game.url) {
      // Shake the card to indicate not available
      gsap.to(`.game-card[data-index="${index}"]`, {
        x: '+=10',
        duration: 0.05,
        repeat: 5,
        yoyo: true,
        ease: 'none',
        onComplete: () => {
          gsap.set(`.game-card[data-index="${index}"]`, { x: 0 });
        }
      });
      return;
    }

    const card = document.querySelector(`.game-card[data-index="${index}"]`);
    const gameWindow = document.getElementById('game-window');
    const iframe = document.getElementById('gw-iframe');
    const gwTitle = document.getElementById('gw-title');

    // Flash effect
    const flash = document.createElement('div');
    flash.className = 'screen-flash';
    document.body.appendChild(flash);

    const tl = gsap.timeline();

    // Card zooms into screen
    tl.to(card, {
      scale: 3,
      opacity: 0,
      duration: 0.4,
      ease: 'power2.in'
    })
    .fromTo(flash, { opacity: 1 }, {
      opacity: 0,
      duration: 0.3,
      onComplete: () => flash.remove()
    })
    .call(() => {
      gwTitle.textContent = game.title.replace('\n', ' ');
      iframe.src = game.url;
      gameWindow.style.display = 'flex';
      document.getElementById('game-select').style.opacity = '0';
    })
    .fromTo(gameWindow, {
      opacity: 0,
      scale: 1.05
    }, {
      opacity: 1,
      scale: 1,
      duration: 0.3,
      ease: 'power2.out'
    });
  }

  function closeGame() {
    const gameWindow = document.getElementById('game-window');
    const iframe = document.getElementById('gw-iframe');
    const selectScreen = document.getElementById('game-select');

    const tl = gsap.timeline();

    tl.to(gameWindow, {
      opacity: 0,
      scale: 0.95,
      duration: 0.3,
      ease: 'power2.in'
    })
    .call(() => {
      gameWindow.style.display = 'none';
      iframe.src = 'about:blank';
    })
    .to(selectScreen, {
      opacity: 1,
      duration: 0.3
    })
    // Reset card scales
    .call(() => {
      const cards = document.querySelectorAll('.game-card');
      cards.forEach((card, i) => {
        gsap.set(card, { scale: i === currentIndex ? 1 : 0.85, opacity: i === currentIndex ? 1 : 0.5 });
      });
    });
  }

  /* ---------- INTERACTIONS ---------- */

  function initKeyboardNav() {
    document.addEventListener('keydown', (e) => {
      if (document.getElementById('game-window').style.display === 'flex') {
        if (e.key === 'Escape') {
          closeGame();
        }
        return;
      }

      if (document.getElementById('game-select').style.opacity === '0') return;

      switch (e.key) {
        case 'ArrowRight':
          if (currentIndex < GAMES.length - 1) {
            currentIndex++;
            centerCarousel(currentIndex);
            updateGameInfo(currentIndex);
          }
          break;
        case 'ArrowLeft':
          if (currentIndex > 0) {
            currentIndex--;
            centerCarousel(currentIndex);
            updateGameInfo(currentIndex);
          }
          break;
        case 'Enter':
          selectGame(currentIndex);
          break;
      }
    });
  }

  function initCardClicks() {
    document.querySelectorAll('.game-card').forEach((card) => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.dataset.index);
        if (idx === currentIndex) {
          selectGame(idx);
        } else {
          currentIndex = idx;
          centerCarousel(currentIndex);
          updateGameInfo(currentIndex);
        }
      });
    });

    document.getElementById('gw-back').addEventListener('click', closeGame);
  }

  function initCardHovers() {
    document.querySelectorAll('.game-card').forEach((card) => {
      card.addEventListener('mouseenter', () => {
        if (parseInt(card.dataset.index) !== currentIndex) {
          gsap.to(card, {
            scale: 0.92,
            opacity: 0.7,
            duration: 0.2,
            ease: 'power2.out'
          });
        } else {
          // Subtle glow pulse on active hover
          gsap.to(card, {
            boxShadow: '0 0 40px rgba(0, 240, 255, 0.5), 0 0 80px rgba(0, 240, 255, 0.2)',
            duration: 0.3
          });
        }
      });

      card.addEventListener('mouseleave', () => {
        const idx = parseInt(card.dataset.index);
        gsap.to(card, {
          scale: idx === currentIndex ? 1 : 0.85,
          opacity: idx === currentIndex ? 1 : 0.5,
          boxShadow: idx === currentIndex ? '0 0 30px rgba(0, 240, 255, 0.3), 0 0 60px rgba(0, 240, 255, 0.1)' : 'none',
          duration: 0.3,
          ease: 'power2.out'
        });
      });
    });
  }

  /* ---------- PARTICLE BACKGROUND ---------- */
  function initParticleBg() {
    const canvas = document.getElementById('particle-bg');
    const ctx = canvas.getContext('2d');
    const parent = canvas.parentElement;

    function resize() {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const COUNT = 60;
    const colors = ['#6c2bd9', '#00f0ff', '#ff2d75', '#ffe44d', '#39ff14'];

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.5 + 0.1
      });
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
      }

      // Draw connections
      ctx.globalAlpha = 0.05;
      ctx.strokeStyle = '#6c2bd9';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- SCORE COUNTER EFFECT ---------- */
  function animateScore() {
    const scoreEl = document.getElementById('hud-score');
    let val = 0;
    gsap.to({ val: 0 }, {
      val: 42069,
      duration: 2,
      ease: 'power1.out',
      delay: 1,
      onUpdate: function () {
        val = Math.round(this.targets()[0].val);
        scoreEl.textContent = String(val).padStart(6, '0');
      }
    });
  }

  /* ---------- INIT ---------- */
  initCoinScreen();

  // Override startBootSequence to also trigger score counter
  const origShowGameSelect = showGameSelect;
  // Score animation starts with game select

  // Monkey-patch to add score animation
  const _origShow = showGameSelect;
  // Actually let's just trigger it at the right time via the timeline
  // We already call showGameSelect from boot. Let's add score counter there.

  // Simple approach: observe game-select opacity
  const observer = new MutationObserver(() => {
    const gs = document.getElementById('game-select');
    if (gs && gs.style.opacity === '1') {
      animateScore();
      observer.disconnect();
    }
  });
  observer.observe(document.getElementById('game-select'), { attributes: true, attributeFilter: ['style'] });

})();
