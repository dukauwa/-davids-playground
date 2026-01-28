/* ============================================
   HOW LOUD IS YOUR LIFE?
   Build your daily routine. See its noise. Hear the damage.
   ============================================ */

(function () {
  const app = document.getElementById('app');

  const activities = [
    {
      time: '7:00 AM', name: 'Wake Up',
      options: [
        { label: 'Phone alarm', db: 70 },
        { label: 'Gentle sunrise alarm', db: 40 },
        { label: 'Someone yelling your name', db: 80 },
        { label: 'No alarm — I just know', db: 10 },
      ]
    },
    {
      time: '7:30 AM', name: 'Morning Routine',
      options: [
        { label: 'Shower + music blasting', db: 78 },
        { label: 'Quiet shower', db: 55 },
        { label: 'Hair dryer', db: 85 },
        { label: 'Peaceful silence', db: 20 },
      ]
    },
    {
      time: '8:30 AM', name: 'Commute',
      options: [
        { label: 'Subway / train', db: 88 },
        { label: 'Car with radio on', db: 72 },
        { label: 'Walking with earbuds', db: 65 },
        { label: 'Bike ride', db: 50 },
        { label: 'Work from home', db: 25 },
      ]
    },
    {
      time: '9:00 AM', name: 'Work Environment',
      options: [
        { label: 'Open office / coworking', db: 65 },
        { label: 'Busy cafe', db: 72 },
        { label: 'Private office', db: 40 },
        { label: 'Construction / warehouse', db: 95 },
        { label: 'Home office (quiet)', db: 30 },
      ]
    },
    {
      time: '12:00 PM', name: 'Lunch',
      options: [
        { label: 'Crowded restaurant', db: 78 },
        { label: 'Fast food place', db: 75 },
        { label: 'Eating at desk', db: 40 },
        { label: 'Park bench outside', db: 50 },
      ]
    },
    {
      time: '5:30 PM', name: 'After Work',
      options: [
        { label: 'Gym with loud music', db: 90 },
        { label: 'Jog with headphones', db: 70 },
        { label: 'Walk in the park', db: 45 },
        { label: 'Grocery store', db: 60 },
      ]
    },
    {
      time: '7:00 PM', name: 'Evening',
      options: [
        { label: 'TV / streaming', db: 65 },
        { label: 'Video games with headset', db: 78 },
        { label: 'Cooking dinner', db: 55 },
        { label: 'Reading in silence', db: 20 },
        { label: 'Bar / restaurant with friends', db: 85 },
      ]
    },
    {
      time: '10:00 PM', name: 'Before Bed',
      options: [
        { label: 'Scrolling phone with earbuds', db: 55 },
        { label: 'White noise machine', db: 50 },
        { label: 'City traffic outside window', db: 60 },
        { label: 'Quiet suburb / countryside', db: 25 },
      ]
    },
  ];

  let selectedDb = [];
  let currentStep = 0;

  // ---- Phase 1: Activity Selection ----
  function showIntro() {
    app.innerHTML = `
      <div class="game-page">
        <div class="game-container" style="max-width:550px;">
          <h1 class="game-title">How Loud Is Your Life?</h1>
          <p class="game-subtitle">Build your typical day. We'll measure the noise.</p>
          <div style="text-align:center;">
            <button class="btn btn-primary" id="start-btn">Start My Day</button>
          </div>
        </div>
      </div>
    `;
    gsap.from('.game-title', { opacity: 0, y: 20, duration: 0.6 });
    gsap.from('.game-subtitle', { opacity: 0, y: 15, duration: 0.5, delay: 0.1 });
    gsap.from('#start-btn', { opacity: 0, y: 10, duration: 0.5, delay: 0.25 });
    document.getElementById('start-btn').addEventListener('click', () => showStep(0));
  }

  function showStep(idx) {
    currentStep = idx;
    const act = activities[idx];
    const progress = ((idx + 1) / activities.length * 100).toFixed(0);

    app.innerHTML = `
      <div class="game-page">
        <div class="game-container" style="max-width:550px;">
          <div style="margin-top:80px;margin-bottom:32px;">
            <div style="height:3px;background:var(--border);border-radius:2px;overflow:hidden;">
              <div id="prog-bar" style="height:100%;background:var(--text);width:0%;transition:width 0.4s;"></div>
            </div>
          </div>

          <div style="font-size:13px;color:var(--text-dim);margin-bottom:4px;">${act.time}</div>
          <h2 style="font-size:22px;font-weight:700;margin-bottom:24px;">${act.name}</h2>

          <div id="options"></div>
        </div>
      </div>
    `;

    setTimeout(() => {
      document.getElementById('prog-bar').style.width = progress + '%';
    }, 50);

    const container = document.getElementById('options');
    act.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'select-option';
      btn.innerHTML = `
        <span>${opt.label}</span>
        <span style="float:right;color:var(--text-dim);font-size:13px;">${opt.db} dB</span>
      `;
      btn.addEventListener('click', () => {
        selectedDb.push({ ...opt, time: act.time, activity: act.name });
        if (idx + 1 < activities.length) {
          showStep(idx + 1);
        } else {
          showResults();
        }
      });
      container.appendChild(btn);
    });

    gsap.from('#options .select-option', { opacity: 0, y: 10, duration: 0.3, stagger: 0.06 });
  }

  // ---- Phase 2: Results with 3D waveform ----
  function showResults() {
    const avgDb = selectedDb.reduce((s, d) => s + d.db, 0) / selectedDb.length;
    const maxDb = Math.max(...selectedDb.map(d => d.db));

    // Hearing loss estimate
    let hearingAge;
    if (avgDb < 50) hearingAge = 80;
    else if (avgDb < 60) hearingAge = 75;
    else if (avgDb < 70) hearingAge = 65;
    else if (avgDb < 80) hearingAge = 55;
    else hearingAge = 48;

    let noiseLabel;
    if (avgDb < 45) noiseLabel = 'Library Monk';
    else if (avgDb < 55) noiseLabel = 'Suburban Quiet';
    else if (avgDb < 65) noiseLabel = 'Average Urban';
    else if (avgDb < 75) noiseLabel = 'Noise Dweller';
    else if (avgDb < 85) noiseLabel = 'Sound Warrior';
    else noiseLabel = 'Hearing Hazard';

    app.innerHTML = `
      <canvas id="wave-canvas" style="position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;"></canvas>
      <div style="position:relative;z-index:10;">
        <div class="game-page" style="padding-bottom:80px;">
          <div class="game-container" style="max-width:600px;">
            <div style="text-align:center;margin-top:80px;margin-bottom:48px;">
              <div style="font-size:14px;color:var(--text-secondary);margin-bottom:8px;">Your daily noise level</div>
              <div style="font-size:64px;font-weight:800;letter-spacing:-3px;">${avgDb.toFixed(0)} dB</div>
              <div style="font-size:16px;color:var(--text-secondary);margin-top:4px;">${noiseLabel}</div>
            </div>

            <div style="margin-bottom:48px;">
              <div style="font-size:13px;font-weight:600;color:var(--text-dim);margin-bottom:16px;text-transform:uppercase;letter-spacing:1px;">Your Day</div>
              ${selectedDb.map(d => `
                <div style="display:flex;align-items:center;padding:12px 0;border-bottom:1px solid var(--border);">
                  <div style="width:70px;font-size:12px;color:var(--text-dim);">${d.time}</div>
                  <div style="flex:1;font-size:14px;">${d.label}</div>
                  <div style="font-size:14px;font-weight:600;color:${dbColor(d.db)};">${d.db} dB</div>
                </div>
              `).join('')}
            </div>

            <div style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:32px;text-align:center;margin-bottom:32px;">
              <div style="font-size:14px;color:var(--text-secondary);margin-bottom:8px;">At this noise level</div>
              <div style="font-size:13px;color:var(--text-dim);line-height:1.8;">
                Prolonged exposure above 70 dB damages hearing over time.<br>
                Above 85 dB, damage can occur within hours.
              </div>
              <div style="font-size:28px;font-weight:800;margin-top:20px;">
                Estimated noticeable hearing loss by age ${hearingAge}
              </div>
            </div>

            <div id="demo-section" style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:32px;text-align:center;margin-bottom:32px;">
              <div style="font-size:14px;font-weight:600;margin-bottom:16px;">Hear the difference</div>
              <p style="font-size:13px;color:var(--text-dim);margin-bottom:20px;">
                This simulates what music sounds like with high-frequency hearing loss.
              </p>
              <button class="btn btn-primary" id="play-normal" style="margin-right:8px;">Normal Hearing</button>
              <button class="btn btn-secondary" id="play-loss">With Hearing Loss</button>
            </div>

            <div style="background:var(--text);color:#fff;border-radius:12px;padding:40px;text-align:center;">
              <div style="font-size:13px;opacity:0.6;margin-bottom:16px;">DAVID'S PLAYGROUND</div>
              <div style="font-size:16px;font-weight:600;margin-bottom:4px;">My daily life averages ${avgDb.toFixed(0)} dB</div>
              <div style="font-size:13px;opacity:0.5;">Peak: ${maxDb} dB · Rating: ${noiseLabel}</div>
            </div>

            <div style="text-align:center;margin-top:24px;">
              <button class="btn btn-secondary" onclick="location.reload()">Try Again</button>
            </div>
          </div>
        </div>
      </div>
    `;

    // 3D waveform
    buildWaveform();

    // Audio demo
    setupAudioDemo();

    // Animate in
    gsap.from('.game-container > *', { opacity: 0, y: 20, duration: 0.5, stagger: 0.1 });
  }

  function dbColor(db) {
    if (db < 50) return '#2ecc71';
    if (db < 70) return '#f39c12';
    if (db < 85) return '#e67e22';
    return '#e74c3c';
  }

  // ---- 3D Waveform ----
  function buildWaveform() {
    const canvas = document.getElementById('wave-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 2, 10);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    // Build ribbon from selected activities
    const points = [];
    const totalWidth = 16;
    selectedDb.forEach((d, i) => {
      const x = (i / (selectedDb.length - 1)) * totalWidth - totalWidth / 2;
      const amplitude = (d.db / 100) * 3;
      const segments = 10;
      for (let s = 0; s < segments; s++) {
        const sx = x + (s / segments) * (totalWidth / selectedDb.length);
        const sy = Math.sin(s * 0.8 + i * 2) * amplitude * 0.3;
        points.push(new THREE.Vector3(sx, sy, 0));
      }
    });

    if (points.length >= 2) {
      const curve = new THREE.CatmullRomCurve3(points);
      const tubeGeo = new THREE.TubeGeometry(curve, 200, 0.15, 8, false);

      // Color based on decibels
      const colors = [];
      const posAttr = tubeGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const t = (x + totalWidth / 2) / totalWidth;
        const idx = Math.min(Math.floor(t * selectedDb.length), selectedDb.length - 1);
        const db = selectedDb[idx].db;
        const color = new THREE.Color(dbColor(db));
        colors.push(color.r, color.g, color.b);
      }
      tubeGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

      const tubeMat = new THREE.MeshPhongMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.25,
        shininess: 80,
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      scene.add(tube);
    }

    window.addEventListener('resize', () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    });

    let time = 0;
    function animate() {
      requestAnimationFrame(animate);
      time += 0.005;
      camera.position.y = 2 + Math.sin(time) * 0.3;
      renderer.render(scene, camera);
    }
    animate();
  }

  // ---- Audio Hearing Loss Demo ----
  function setupAudioDemo() {
    let audioCtx = null;
    let oscillator = null;

    function stopSound() {
      if (oscillator) { try { oscillator.stop(); } catch (e) {} oscillator = null; }
    }

    document.getElementById('play-normal').addEventListener('click', () => {
      stopSound();
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

      // Play a chord — normal
      playChord(audioCtx, false);
    });

    document.getElementById('play-loss').addEventListener('click', () => {
      stopSound();
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();

      // Play same chord — with high-freq loss
      playChord(audioCtx, true);
    });
  }

  function playChord(ctx, withLoss) {
    const now = ctx.currentTime;
    const dur = 2.5;
    const freqs = [261.6, 329.6, 392.0, 523.3]; // C major

    freqs.forEach(freq => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      if (withLoss) {
        // Simulate high-frequency hearing loss with a steep lowpass
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1200; // Cut everything above 1.2kHz
        filter.Q.value = 0.5;
        osc.connect(filter).connect(gain).connect(ctx.destination);
      } else {
        osc.connect(gain).connect(ctx.destination);
      }

      osc.start(now);
      osc.stop(now + dur);
    });

    // Add shimmer / harmonics that disappear with hearing loss
    const shimmer = ctx.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.value = 4000; // high-freq shimmer
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(withLoss ? 0.0 : 0.06, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    shimmer.connect(sGain).connect(ctx.destination);
    shimmer.start(now);
    shimmer.stop(now + dur);
  }

  showIntro();
})();
