/* ============================================
   ONE PIXEL PER PERSON
   B&W Classic Mac aesthetic — 1-bit dither style
   Scroll from 1 person to 8 billion
   ============================================ */

(function () {
  const app = document.getElementById('app');

  const scales = [
    { count: 1, label: 'This is you.', sub: 'One person. One pixel.', dotSize: 10, areaFraction: 0.01 },
    { count: 5, label: 'Your family.', sub: 'The people who know you best.', dotSize: 8, areaFraction: 0.02 },
    { count: 30, label: 'Your school class.', sub: 'Some you remember. Some you don\'t.', dotSize: 6, areaFraction: 0.04 },
    { count: 150, label: 'Dunbar\'s number.', sub: 'The most relationships your brain can maintain.', dotSize: 5, areaFraction: 0.08 },
    { count: 500, label: 'Your school.', sub: 'You walked past most of them without noticing.', dotSize: 4, areaFraction: 0.12 },
    { count: 5000, label: 'A small town.', sub: 'Everyone here could fit in a stadium.', dotSize: 3, areaFraction: 0.18 },
    { count: 50000, label: 'A baseball stadium.', sub: 'This many people watched the last World Series game.', dotSize: 2, areaFraction: 0.28 },
    { count: 500000, label: 'A large city.', sub: 'Like Edinburgh or Kansas City.', dotSize: 2, areaFraction: 0.40 },
    { count: 8000000, label: 'New York City.', sub: 'Every taxi driver, every subway rider.', dotSize: 1, areaFraction: 0.55 },
    { count: 83000000, label: 'Germany.', sub: 'An entire nation.', dotSize: 1, areaFraction: 0.70 },
    { count: 333000000, label: 'The United States.', sub: '333 million lives, each as vivid as yours.', dotSize: 1, areaFraction: 0.82 },
    { count: 1400000000, label: 'India.', sub: 'The most populated country on Earth.', dotSize: 1, areaFraction: 0.92 },
    { count: 8100000000, label: 'Everyone alive right now.', sub: '8.1 billion people. Every single one a pixel.', dotSize: 1, areaFraction: 1.0 },
  ];

  let currentStep = 0;

  function show() {
    document.body.style.background = '#fff';
    document.body.style.overflow = 'hidden';

    app.innerHTML = `
      <canvas id="pixel-display" style="position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:0;"></canvas>
      <div id="info-panel" style="position:fixed;bottom:0;left:0;width:100%;z-index:10;padding:24px;text-align:center;pointer-events:none;">
        <div style="display:inline-block;background:#fff;border:2px solid #000;box-shadow:2px 2px 0 #000;padding:16px 28px;pointer-events:auto;max-width:520px;">
          <div id="label" style="font-size:12px;font-weight:800;color:#000;margin-bottom:6px;font-family:'Press Start 2P',monospace;"></div>
          <div id="sub" style="font-size:9px;color:#808080;margin-bottom:8px;font-family:'Space Mono',monospace;line-height:1.6;"></div>
          <div id="count-display" style="font-size:8px;color:#808080;font-family:'Press Start 2P',monospace;margin-bottom:14px;"></div>
          <button id="next-btn" style="
            padding:8px 20px;
            border:2px solid #000;
            background:#fff;
            color:#000;
            font-family:'Press Start 2P',monospace;
            font-size:8px;
            box-shadow:2px 2px 0 #000;
          ">Next</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('pixel-display');
    const ctx = canvas.getContext('2d');

    function sizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    sizeCanvas();
    window.addEventListener('resize', () => {
      sizeCanvas();
      renderStep(currentStep, canvas, ctx);
    });

    const nextBtn = document.getElementById('next-btn');
    nextBtn.addEventListener('click', () => {
      if (currentStep < scales.length - 1) {
        currentStep++;
        renderStep(currentStep, canvas, ctx);
      } else {
        showFinal();
      }
    });
    nextBtn.addEventListener('mouseenter', function () {
      this.style.background = '#000';
      this.style.color = '#fff';
    });
    nextBtn.addEventListener('mouseleave', function () {
      this.style.background = '#fff';
      this.style.color = '#000';
    });

    renderStep(0, canvas, ctx);
  }

  function renderStep(step, canvas, ctx) {
    const s = scales[step];
    const w = canvas.width;
    const h = canvas.height;

    // White background
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);

    // Calculate the area to fill based on areaFraction
    // Dots expand from center as a circle/rectangle that grows
    const totalArea = w * h;
    const targetArea = totalArea * s.areaFraction;

    // Calculate how many dots we can actually show
    const dotSize = s.dotSize;
    const dotsPerRow = Math.floor(w / dotSize);
    const dotsPerCol = Math.floor(h / dotSize);
    const maxDots = dotsPerRow * dotsPerCol;
    const dotsToShow = Math.min(s.count, Math.floor(targetArea / (dotSize * dotSize)));
    const actualDots = Math.min(dotsToShow, maxDots);

    // For the first pixel, draw it centered and big
    if (step === 0) {
      ctx.fillStyle = '#000';
      const cx = w / 2;
      const cy = h / 2 - 40;
      ctx.fillRect(cx - 5, cy - 5, 10, 10);
    } else {
      // Draw dots filling from center outward
      // Calculate bounding rect that contains our dots
      const dotsNeeded = actualDots;
      const aspect = w / h;
      // Compute grid dimensions for the cluster
      let clusterCols = Math.ceil(Math.sqrt(dotsNeeded * aspect));
      let clusterRows = Math.ceil(dotsNeeded / clusterCols);
      if (clusterCols > dotsPerRow) clusterCols = dotsPerRow;
      if (clusterRows > dotsPerCol) clusterRows = dotsPerCol;

      const clusterW = clusterCols * dotSize;
      const clusterH = clusterRows * dotSize;
      const offsetX = Math.floor((w - clusterW) / 2);
      const offsetY = Math.floor((h - clusterH) / 2);

      // OPTIMIZATION: If too many dots, don't draw individually
      if (dotsNeeded > 10000 && dotSize === 1) {
        // Draw solid block for all full rows
        const fullRows = clusterRows - 1;
        if (fullRows > 0) {
          ctx.fillStyle = '#000';
          ctx.fillRect(offsetX, offsetY, clusterW, fullRows * dotSize);
        }
        // Draw last partial row
        const remaining = dotsNeeded - (fullRows * clusterCols);
        if (remaining > 0) {
          ctx.fillRect(offsetX, offsetY + fullRows * dotSize, remaining * dotSize, dotSize);
        }
      } else {
        // Standard Loop (for smaller counts or styled dots)
        let drawn = 0;
        ctx.fillStyle = '#000';
        for (let row = 0; row < clusterRows && drawn < dotsNeeded; row++) {
          for (let col = 0; col < clusterCols && drawn < dotsNeeded; col++) {
            const x = offsetX + col * dotSize;
            const y = offsetY + row * dotSize;

            // First pixel is slightly different (you)
            if (drawn === 0 && step > 0) {
              // Draw "you" pixel with a tiny border
              ctx.fillStyle = '#000';
              ctx.fillRect(x, y, dotSize, dotSize);
              ctx.fillStyle = '#000';
            } else {
              // Slight dither variation for visual interest
              if (dotSize > 1) {
                ctx.fillRect(x, y, dotSize - 0.5, dotSize - 0.5);
              } else {
                ctx.fillRect(x, y, 1, 1);
              }
            }
            drawn++;
          }
        }
      }

      // Draw a subtle border around the cluster area (except when filling full screen)
      if (s.areaFraction < 0.95) {
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(offsetX - 4, offsetY - 4, clusterW + 8, clusterH + 8);
        ctx.setLineDash([]);
      }
    }

    // Update labels
    const label = document.getElementById('label');
    const sub = document.getElementById('sub');
    const countDisplay = document.getElementById('count-display');
    const nextBtn = document.getElementById('next-btn');

    if (label) {
      label.textContent = s.label;
      sub.textContent = s.sub;

      const screenDots = dotsPerRow * dotsPerCol;
      if (s.count > screenDots) {
        countDisplay.textContent = `${s.count.toLocaleString()} people (showing ${actualDots.toLocaleString()})`;
      } else {
        countDisplay.textContent = `${s.count.toLocaleString()} ${s.count === 1 ? 'person' : 'people'}`;
      }

      nextBtn.textContent = step < scales.length - 1 ? 'Next' : 'The final thought';

      gsap.from('#label', { opacity: 0, y: 8, duration: 0.4 });
      gsap.from('#sub', { opacity: 0, duration: 0.3, delay: 0.08 });
      gsap.from('#count-display', { opacity: 0, duration: 0.3, delay: 0.15 });
    }
  }

  function showFinal() {
    const screenPixels = window.innerWidth * window.innerHeight;
    const screensNeeded = Math.ceil(8100000000 / screenPixels);

    document.body.style.overflow = 'auto';

    app.innerHTML = `
      <div style="background:#fff;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;">
        <div style="text-align:center;max-width:520px;font-family:'Press Start 2P',monospace;">

          <div style="font-size:8px;color:#808080;margin-bottom:16px;">Your screen has approximately</div>
          <div style="font-size:32px;font-weight:800;color:#000;">${screenPixels.toLocaleString()}</div>
          <div style="font-size:8px;color:#808080;margin-top:4px;">pixels</div>

          <div style="font-size:8px;color:#808080;margin-top:28px;margin-bottom:12px;">To show one pixel for every person alive, you would need</div>
          <div style="font-size:48px;font-weight:800;color:#000;">${screensNeeded.toLocaleString()}</div>
          <div style="font-size:8px;color:#808080;margin-top:4px;">screens</div>

          <div style="font-size:8px;color:#808080;margin-top:36px;line-height:2.4;font-family:'Space Mono',monospace;font-style:italic;">
            Every one of those pixels woke up this morning.<br>
            Every one has a name, a face, a life as complex as yours.<br>
            And you are one of them.
          </div>

          <div style="width:10px;height:10px;background:#000;margin:28px auto;"></div>
          <div style="font-size:8px;color:#000;">This is still you.</div>

          <div style="border:2px solid #000;padding:20px;margin-top:32px;text-align:left;">
            <div style="font-size:6px;color:#808080;margin-bottom:8px;">DAVID'S PLAYGROUND</div>
            <div style="font-size:8px;color:#000;line-height:1.8;">My screen has ${screenPixels.toLocaleString()} pixels.</div>
            <div style="font-size:7px;color:#808080;margin-top:4px;">Humanity needs ${screensNeeded.toLocaleString()} screens.</div>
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
            " id="retry-btn">Start Over</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('retry-btn').addEventListener('click', () => {
      currentStep = 0;
      document.body.style.overflow = 'hidden';
      show();
    });
    document.getElementById('retry-btn').addEventListener('mouseenter', function () {
      this.style.background = '#000';
      this.style.color = '#fff';
    });
    document.getElementById('retry-btn').addEventListener('mouseleave', function () {
      this.style.background = '#fff';
      this.style.color = '#000';
    });

    gsap.from('div[style*="max-width"] > *', { opacity: 0, y: 12, duration: 0.5, stagger: 0.08 });
  }

  show();
})();
