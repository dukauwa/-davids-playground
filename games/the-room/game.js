/* ============================================
   THE ROOM YOU'RE IN
   Trace everyday objects back to their global origins
   ============================================ */

(function () {
  const app = document.getElementById('app');

  // Object database: each object has materials, origins, distances
  const rooms = {
    bedroom: {
      label: 'Bedroom',
      objects: [
        {
          name: 'Your Phone',
          icon: '📱',
          journey: [
            { step: 'Lithium', where: 'Salar de Atacama, Chile', lat: -23.5, lng: -68.2, detail: 'Lithium brine pumped from salt flats for your battery' },
            { step: 'Cobalt', where: 'Katanga, DR Congo', lat: -10.7, lng: 25.9, detail: 'Often mined by hand in artisanal mines' },
            { step: 'Rare Earth Metals', where: 'Baotou, China', lat: 40.6, lng: 109.8, detail: 'Neodymium for vibration motor, yttrium for screen colors' },
            { step: 'Glass', where: 'Corning, New York, USA', lat: 42.1, lng: -77.1, detail: 'Gorilla Glass manufactured in specialized furnaces' },
            { step: 'Assembly', where: 'Shenzhen, China', lat: 22.5, lng: 114.1, detail: 'Assembled by hand from 1,000+ individual components' },
          ],
          totalMiles: 31000,
          countries: 5,
        },
        {
          name: 'Your T-Shirt',
          icon: '👕',
          journey: [
            { step: 'Cotton', where: 'Gujarat, India', lat: 22.3, lng: 71.8, detail: 'Cotton harvested from fields, often by hand' },
            { step: 'Spinning', where: 'Tamil Nadu, India', lat: 11.1, lng: 78.7, detail: 'Raw cotton spun into yarn in textile mills' },
            { step: 'Dyeing', where: 'Dhaka, Bangladesh', lat: 23.8, lng: 90.4, detail: 'Fabric dyed using 2,700 liters of water per shirt' },
            { step: 'Cutting & Sewing', where: 'Ho Chi Minh City, Vietnam', lat: 10.8, lng: 106.7, detail: 'Cut from patterns and sewn by garment workers' },
            { step: 'Shipped', where: 'Port of Los Angeles, USA', lat: 33.7, lng: -118.3, detail: '30 days on a container ship across the Pacific' },
          ],
          totalMiles: 12000,
          countries: 4,
        },
        {
          name: 'Your Mattress',
          icon: '🛏️',
          journey: [
            { step: 'Steel Springs', where: 'Pohang, South Korea', lat: 36.0, lng: 129.4, detail: 'Steel coils from one of the world\'s largest steel mills' },
            { step: 'Memory Foam', where: 'Houston, Texas, USA', lat: 29.8, lng: -95.4, detail: 'Petroleum-based polyurethane foam, originally invented by NASA' },
            { step: 'Cotton Cover', where: 'Lubbock, Texas, USA', lat: 33.6, lng: -101.8, detail: 'Cotton from the largest cotton-producing region in the US' },
            { step: 'Assembly', where: 'Georgia, USA', lat: 33.2, lng: -83.4, detail: 'Layered and compressed into a box' },
          ],
          totalMiles: 8500,
          countries: 2,
        },
        {
          name: 'Your Lamp',
          icon: '💡',
          journey: [
            { step: 'Copper Wiring', where: 'Escondida Mine, Chile', lat: -24.3, lng: -69.1, detail: 'The world\'s largest copper mine, producing 1M tons/year' },
            { step: 'LED Chips', where: 'Tokushima, Japan', lat: 34.1, lng: 134.6, detail: 'Blue LED invented here — won the 2014 Nobel Prize' },
            { step: 'Plastic Housing', where: 'Ningbo, China', lat: 29.9, lng: 121.5, detail: 'Injection-molded from petroleum-based polymers' },
            { step: 'Assembly', where: 'Guangzhou, China', lat: 23.1, lng: 113.3, detail: 'Final assembly and quality testing' },
          ],
          totalMiles: 19000,
          countries: 3,
        },
        {
          name: 'Your Pillow',
          icon: '🛌',
          journey: [
            { step: 'Polyester Fill', where: 'Zhejiang, China', lat: 29.1, lng: 120.1, detail: 'Made from recycled PET plastic bottles' },
            { step: 'Cotton Casing', where: 'Xinjiang, China', lat: 41.7, lng: 86.2, detail: 'World\'s largest cotton-producing region' },
            { step: 'Sewn', where: 'Jiangsu, China', lat: 32.1, lng: 118.8, detail: 'Cut, filled, and sealed by factory workers' },
          ],
          totalMiles: 7200,
          countries: 1,
        },
      ]
    },
    kitchen: {
      label: 'Kitchen',
      objects: [
        {
          name: 'Your Coffee',
          icon: '☕',
          journey: [
            { step: 'Coffee Beans', where: 'Huila, Colombia', lat: 2.5, lng: -75.8, detail: 'Arabica beans hand-picked at 1,500m altitude' },
            { step: 'Processed', where: 'Bogotá, Colombia', lat: 4.7, lng: -74.1, detail: 'Washed, dried, and sorted by grade' },
            { step: 'Roasted', where: 'Brooklyn, New York, USA', lat: 40.7, lng: -73.9, detail: 'Small-batch roasted at 200°C for 12 minutes' },
          ],
          totalMiles: 5600,
          countries: 2,
        },
        {
          name: 'Your Fridge',
          icon: '🧊',
          journey: [
            { step: 'Compressor', where: 'Qingdao, China', lat: 36.1, lng: 120.4, detail: 'Hermetic compressor, the heart of refrigeration' },
            { step: 'Steel Shell', where: 'Gwangyang, South Korea', lat: 34.9, lng: 127.7, detail: 'Cold-rolled steel sheet from integrated steel works' },
            { step: 'Refrigerant Gas', where: 'Changshu, China', lat: 31.6, lng: 120.7, detail: 'R-600a isobutane, replacing ozone-depleting CFCs' },
            { step: 'Assembly', where: 'Monterrey, Mexico', lat: 25.7, lng: -100.3, detail: 'Final assembly for North American market' },
          ],
          totalMiles: 15000,
          countries: 3,
        },
        {
          name: 'Your Banana',
          icon: '🍌',
          journey: [
            { step: 'Grown', where: 'Puerto Barrios, Guatemala', lat: 15.7, lng: -88.6, detail: 'Cavendish banana from a plantation, picked green' },
            { step: 'Shipped', where: 'Gulf of Mexico', lat: 25.0, lng: -90.0, detail: 'Refrigerated ship keeps them at exactly 13.3°C' },
            { step: 'Ripened', where: 'Distribution Center, USA', lat: 34.0, lng: -84.5, detail: 'Ripened with ethylene gas in a sealed room' },
          ],
          totalMiles: 2100,
          countries: 2,
        },
        {
          name: 'Your Microwave',
          icon: '📡',
          journey: [
            { step: 'Magnetron', where: 'Foshan, China', lat: 23.0, lng: 113.1, detail: 'The vacuum tube that generates microwaves — invented by accident in 1945' },
            { step: 'Turntable Motor', where: 'Dongguan, China', lat: 23.0, lng: 113.7, detail: 'Small synchronous motor made of copper and magnets' },
            { step: 'Control Board', where: 'Shenzhen, China', lat: 22.5, lng: 114.1, detail: 'PCB with microcontroller and membrane switch' },
          ],
          totalMiles: 8000,
          countries: 1,
        },
        {
          name: 'Your Olive Oil',
          icon: '🫒',
          journey: [
            { step: 'Harvested', where: 'Jaén, Spain', lat: 37.8, lng: -3.8, detail: 'World capital of olive oil — 50M olive trees in this province alone' },
            { step: 'Cold Pressed', where: 'Córdoba, Spain', lat: 37.9, lng: -4.8, detail: 'First cold press within 24 hours of harvest' },
            { step: 'Bottled & Shipped', where: 'Valencia, Spain', lat: 39.5, lng: -0.4, detail: 'Glass bottles shipped by container across the Atlantic' },
          ],
          totalMiles: 4500,
          countries: 1,
        },
      ]
    },
    office: {
      label: 'Office',
      objects: [
        {
          name: 'Your Laptop',
          icon: '💻',
          journey: [
            { step: 'Processor', where: 'Hillsboro, Oregon, USA', lat: 45.5, lng: -122.9, detail: 'Designed here, fabricated on silicon wafers 300mm wide' },
            { step: 'Chip Fabrication', where: 'Hsinchu, Taiwan', lat: 24.8, lng: 120.9, detail: 'TSMC fab producing chips at 3nm — the most complex objects humans make' },
            { step: 'Display Panel', where: 'Paju, South Korea', lat: 37.8, lng: 126.8, detail: 'OLED panels manufactured in a vacuum' },
            { step: 'Battery Cells', where: 'Suwon, South Korea', lat: 37.3, lng: 127.0, detail: 'Lithium polymer cells stacked in precise layers' },
            { step: 'Assembly', where: 'Shanghai, China', lat: 31.2, lng: 121.5, detail: '400+ screws, 100+ components, assembled in hours' },
          ],
          totalMiles: 28000,
          countries: 4,
        },
        {
          name: 'Your Pen',
          icon: '🖊️',
          journey: [
            { step: 'Tungsten Carbide Ball', where: 'Ganzhou, China', lat: 25.8, lng: 114.9, detail: 'A 1mm ball made to 0.1 micron precision' },
            { step: 'Ink', where: 'Tokyo, Japan', lat: 35.7, lng: 139.7, detail: 'Oil-based ink with dye from petroleum distillation' },
            { step: 'Plastic Barrel', where: 'Clichy, France', lat: 48.9, lng: 2.3, detail: 'Injection-molded polystyrene' },
          ],
          totalMiles: 11000,
          countries: 3,
        },
        {
          name: 'Your Desk Chair',
          icon: '🪑',
          journey: [
            { step: 'Steel Frame', where: 'Tangshan, China', lat: 39.6, lng: 118.2, detail: 'Structural steel tube bent and welded' },
            { step: 'Mesh Fabric', where: 'Foshan, China', lat: 23.0, lng: 113.1, detail: 'Elastic polyester mesh stretched over frame' },
            { step: 'Gas Lift Cylinder', where: 'Ningbo, China', lat: 29.9, lng: 121.5, detail: 'Nitrogen gas cylinder rated for 100,000 actuations' },
            { step: 'Foam Cushion', where: 'Guangzhou, China', lat: 23.1, lng: 113.3, detail: 'High-density polyurethane foam molded to shape' },
          ],
          totalMiles: 7500,
          countries: 1,
        },
        {
          name: 'Your Monitor',
          icon: '🖥️',
          journey: [
            { step: 'LCD Panel', where: 'Sakai, Japan', lat: 34.6, lng: 135.5, detail: 'Liquid crystal display — each pixel has 3 sub-pixels' },
            { step: 'LED Backlight', where: 'Shenzhen, China', lat: 22.5, lng: 114.1, detail: 'Edge-lit LED strips provide uniform brightness' },
            { step: 'Aluminum Stand', where: 'Dongguan, China', lat: 23.0, lng: 113.7, detail: 'Die-cast aluminum polished to mirror finish' },
          ],
          totalMiles: 9000,
          countries: 2,
        },
        {
          name: 'A Sheet of Paper',
          icon: '📄',
          journey: [
            { step: 'Wood Pulp', where: 'British Columbia, Canada', lat: 53.7, lng: -127.6, detail: 'Softwood trees turned to pulp with chemicals and heat' },
            { step: 'Bleaching', where: 'Crofton, BC, Canada', lat: 48.9, lng: -123.6, detail: 'Chlorine-free bleaching to achieve whiteness' },
            { step: 'Paper Mill', where: 'International Falls, Minnesota', lat: 48.6, lng: -93.4, detail: 'Pulp pressed, dried, and rolled at 60 km/h' },
          ],
          totalMiles: 2500,
          countries: 2,
        },
      ]
    }
  };

  let selectedRoom = null;
  let exploredObjects = [];

  // ---- Phase 1: Room Selection ----
  function showRoomSelect() {
    app.innerHTML = `
      <div class="game-page">
        <div class="game-container" style="max-width:500px;">
          <h1 class="game-title">The Room You're In</h1>
          <p class="game-subtitle">Everything around you came from somewhere. Pick a room.</p>
          <div id="room-options"></div>
        </div>
      </div>
    `;

    const container = document.getElementById('room-options');
    Object.entries(rooms).forEach(([key, room]) => {
      const btn = document.createElement('button');
      btn.className = 'select-option';
      btn.style.textAlign = 'center';
      btn.style.fontSize = '16px';
      btn.textContent = room.label;
      btn.addEventListener('click', () => {
        selectedRoom = key;
        showRoom();
      });
      container.appendChild(btn);
    });

    gsap.from('.game-title', { opacity: 0, y: 20, duration: 0.6 });
    gsap.from('.game-subtitle', { opacity: 0, y: 15, duration: 0.5, delay: 0.1 });
    gsap.from('.select-option', { opacity: 0, y: 10, duration: 0.4, stagger: 0.08, delay: 0.25 });
  }

  // ---- Phase 2: Object List ----
  function showRoom() {
    const room = rooms[selectedRoom];
    exploredObjects = [];

    app.innerHTML = `
      <div class="game-page">
        <div class="game-container" style="max-width:600px;">
          <h1 class="game-title">${room.label}</h1>
          <p class="game-subtitle">Tap an object to trace its journey to you.</p>
          <div id="object-grid" style="display:grid;grid-template-columns:repeat(auto-fill, minmax(140px, 1fr));gap:12px;margin-bottom:32px;"></div>
          <div id="journey-panel"></div>
          <div id="summary-btn-area" style="text-align:center;margin-top:24px;"></div>
        </div>
      </div>
    `;

    const grid = document.getElementById('object-grid');
    room.objects.forEach((obj, i) => {
      const card = document.createElement('button');
      card.className = 'select-option';
      card.id = `obj-${i}`;
      card.style.textAlign = 'center';
      card.style.padding = '20px 12px';
      card.innerHTML = `<div style="font-size:32px;margin-bottom:6px;">${obj.icon}</div><div style="font-size:13px;font-weight:600;">${obj.name}</div>`;
      card.addEventListener('click', () => showJourney(i));
      grid.appendChild(card);
    });

    gsap.from('.game-title', { opacity: 0, y: 20, duration: 0.5 });
    gsap.from('#object-grid .select-option', { opacity: 0, scale: 0.9, duration: 0.4, stagger: 0.06, delay: 0.2 });
  }

  // ---- Phase 3: Journey View ----
  function showJourney(objIndex) {
    const room = rooms[selectedRoom];
    const obj = room.objects[objIndex];

    if (!exploredObjects.includes(objIndex)) exploredObjects.push(objIndex);

    // Highlight selected
    document.querySelectorAll('#object-grid .select-option').forEach((el, i) => {
      el.classList.toggle('selected', i === objIndex);
    });

    const panel = document.getElementById('journey-panel');
    panel.innerHTML = `
      <div style="border:1px solid var(--border);border-radius:12px;padding:28px;background:var(--bg-white);margin-top:8px;">
        <div style="font-size:20px;font-weight:700;margin-bottom:4px;">${obj.icon} ${obj.name}</div>
        <div style="font-size:13px;color:var(--text-dim);margin-bottom:24px;">${obj.totalMiles.toLocaleString()} miles · ${obj.countries} ${obj.countries === 1 ? 'country' : 'countries'}</div>
        <div id="steps"></div>
      </div>
    `;

    const steps = document.getElementById('steps');
    obj.journey.forEach((j, i) => {
      const step = document.createElement('div');
      step.style.cssText = 'display:flex;gap:16px;margin-bottom:20px;opacity:0;transform:translateX(-10px);';
      step.innerHTML = `
        <div style="flex-shrink:0;width:28px;height:28px;border-radius:50%;background:var(--text);color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;">${i + 1}</div>
        <div>
          <div style="font-size:14px;font-weight:600;">${j.step}</div>
          <div style="font-size:13px;color:var(--accent);margin-top:2px;">${j.where}</div>
          <div style="font-size:13px;color:var(--text-dim);margin-top:4px;line-height:1.5;">${j.detail}</div>
        </div>
      `;
      steps.appendChild(step);
    });

    gsap.to('#steps > div', { opacity: 1, x: 0, duration: 0.4, stagger: 0.12, delay: 0.1 });

    // Show summary button after exploring 3+ objects
    if (exploredObjects.length >= 3) {
      const btnArea = document.getElementById('summary-btn-area');
      if (!btnArea.querySelector('button')) {
        btnArea.innerHTML = `<button class="btn btn-primary" id="summary-btn">See the full picture</button>`;
        gsap.from('#summary-btn', { opacity: 0, y: 10, duration: 0.5 });
        document.getElementById('summary-btn').addEventListener('click', showGlobe);
      }
    }
  }

  // ---- Phase 4: Globe Summary ----
  function showGlobe() {
    const room = rooms[selectedRoom];
    const allCountries = new Set();
    let totalMiles = 0;
    room.objects.forEach(obj => {
      totalMiles += obj.totalMiles;
      obj.journey.forEach(j => {
        const country = j.where.split(', ').pop();
        allCountries.add(country);
      });
    });

    app.innerHTML = `
      <canvas id="globe-canvas" style="position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;"></canvas>
      <div style="position:relative;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;padding:24px;">
        <div style="text-align:center;max-width:500px;">
          <div style="font-size:14px;color:var(--text-secondary);margin-bottom:12px;">Your ${room.label.toLowerCase()} contains materials from</div>
          <div style="font-size:64px;font-weight:800;letter-spacing:-3px;">${allCountries.size} countries</div>
          <div style="font-size:18px;color:var(--text-secondary);margin-top:8px;">
            ${totalMiles.toLocaleString()} miles traveled
          </div>
          <div style="font-size:14px;color:var(--text-dim);margin-top:24px;line-height:1.7;max-width:400px;margin-left:auto;margin-right:auto;">
            Every object in your room is a small miracle of global coordination —
            raw materials from mines, farms, and forests, shipped across oceans,
            assembled by thousands of hands, just to end up next to you.
          </div>

          <div style="background:var(--text);color:#fff;border-radius:12px;padding:32px;margin-top:40px;text-align:center;">
            <div style="font-size:13px;opacity:0.6;margin-bottom:12px;">DAVID'S PLAYGROUND</div>
            <div style="font-size:15px;font-weight:600;">My ${room.label.toLowerCase()} contains materials from ${allCountries.size} countries.</div>
            <div style="font-size:13px;opacity:0.5;margin-top:6px;">Combined distance: ${totalMiles.toLocaleString()} miles</div>
          </div>

          <div style="margin-top:24px;">
            <button class="btn btn-secondary" onclick="location.reload()">Try Another Room</button>
          </div>
        </div>
      </div>
    `;

    // Three.js Globe
    const canvas = document.getElementById('globe-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 4);

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const dLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dLight.position.set(5, 3, 5);
    scene.add(dLight);

    // Wireframe globe
    const globeGeo = new THREE.SphereGeometry(1.2, 32, 32);
    const globeMat = new THREE.MeshBasicMaterial({ color: 0xe8e8e8, wireframe: true, transparent: true, opacity: 0.3 });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    scene.add(globe);

    // Solid inner sphere
    const innerGeo = new THREE.SphereGeometry(1.18, 32, 32);
    const innerMat = new THREE.MeshPhongMaterial({ color: 0xfafafa, transparent: true, opacity: 0.9 });
    scene.add(new THREE.Mesh(innerGeo, innerMat));

    // Plot journey points as dots on globe
    const dotGeo = new THREE.SphereGeometry(0.025, 8, 8);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x4a6cf7 });
    const yourDotMat = new THREE.MeshBasicMaterial({ color: 0xe74c3c });

    room.objects.forEach(obj => {
      obj.journey.forEach(j => {
        const pos = latLngToVec3(j.lat, j.lng, 1.22);
        const dot = new THREE.Mesh(dotGeo, dotMat);
        dot.position.copy(pos);
        scene.add(dot);
      });
    });

    // "You" dot (approximate US center)
    const youDot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), yourDotMat);
    youDot.position.copy(latLngToVec3(38, -97, 1.22));
    scene.add(youDot);

    // Lines from origins to you
    const youPos = latLngToVec3(38, -97, 1.22);
    room.objects.forEach(obj => {
      obj.journey.forEach(j => {
        const from = latLngToVec3(j.lat, j.lng, 1.22);
        const mid = from.clone().add(youPos).multiplyScalar(0.5).normalize().multiplyScalar(1.6);
        const curve = new THREE.QuadraticBezierCurve3(from, mid, youPos);
        const pts = curve.getPoints(30);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const lineMat = new THREE.LineBasicMaterial({ color: 0x4a6cf7, transparent: true, opacity: 0.2 });
        scene.add(new THREE.Line(lineGeo, lineMat));
      });
    });

    window.addEventListener('resize', () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    });

    let time = 0;
    function animate() {
      requestAnimationFrame(animate);
      time += 0.003;
      globe.rotation.y = time;
      scene.children.forEach(c => {
        if (c !== globe && c.type === 'Mesh' && c.geometry.type === 'SphereGeometry' && c.geometry.parameters.radius < 0.04) {
          c.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.003);
        }
      });
      // Rotate lines too
      scene.children.forEach(c => {
        if (c.type === 'Line') {
          c.rotation.y = time;
        }
      });
      // Inner sphere
      scene.children.forEach(c => {
        if (c.type === 'Mesh' && c.geometry.type === 'SphereGeometry' && c.geometry.parameters.radius > 1) {
          c.rotation.y = time;
        }
      });
      renderer.render(scene, camera);
    }
    animate();

    gsap.from('div[style*="z-index:10"] > div > *', { opacity: 0, y: 20, duration: 0.6, stagger: 0.1, delay: 0.3 });
  }

  function latLngToVec3(lat, lng, radius) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
  }

  showRoomSelect();
})();
