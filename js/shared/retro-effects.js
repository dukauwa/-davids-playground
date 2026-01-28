/* ============================================
   DAVID'S PLAYGROUND — Shared Retro Effects
   ============================================ */

const RetroFX = {
  /* Screen shake: call with the Three.js camera */
  shake(camera, intensity = 0.3, duration = 0.3) {
    const orig = { x: camera.position.x, y: camera.position.y };
    const tl = gsap.timeline();
    const steps = Math.floor(duration / 0.03);
    for (let i = 0; i < steps; i++) {
      const power = intensity * (1 - i / steps);
      tl.to(camera.position, {
        x: orig.x + (Math.random() - 0.5) * power,
        y: orig.y + (Math.random() - 0.5) * power,
        duration: 0.03,
        ease: 'none'
      });
    }
    tl.to(camera.position, { x: orig.x, y: orig.y, duration: 0.05 });
    return tl;
  },

  /* Particle burst at a 3D position — returns array of meshes to add to scene */
  particleBurst(position, {
    count = 12,
    color = 0xff2d7b,
    speed = 4,
    size = 0.08,
    gravity = -9,
    lifetime = 0.8
  } = {}) {
    const particles = [];
    const geo = new THREE.BoxGeometry(size, size, size);
    const mat = new THREE.MeshBasicMaterial({ color });

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(position);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * speed,
        Math.random() * speed * 0.8 + speed * 0.3,
        (Math.random() - 0.5) * speed
      );
      mesh.userData.vel = vel;
      mesh.userData.life = lifetime;
      mesh.userData.maxLife = lifetime;
      particles.push(mesh);
    }
    return particles;
  },

  /* Update particles each frame (call in animation loop), returns dead ones */
  updateParticles(particles, dt) {
    const dead = [];
    for (const p of particles) {
      p.userData.life -= dt;
      if (p.userData.life <= 0) {
        dead.push(p);
        continue;
      }
      p.userData.vel.y += -9 * dt;
      p.position.add(p.userData.vel.clone().multiplyScalar(dt));
      p.rotation.x += dt * 5;
      p.rotation.z += dt * 3;
      const alpha = p.userData.life / p.userData.maxLife;
      p.material.opacity = alpha;
      p.material.transparent = true;
      p.scale.setScalar(alpha);
    }
    return dead;
  },

  /* Flash the screen white briefly */
  screenFlash(duration = 0.15) {
    let flash = document.getElementById('retro-flash');
    if (!flash) {
      flash = document.createElement('div');
      flash.id = 'retro-flash';
      flash.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9998;background:white;opacity:0;';
      document.body.appendChild(flash);
    }
    gsap.fromTo(flash, { opacity: 0.6 }, { opacity: 0, duration, ease: 'power2.out' });
  },

  /* Floating score text (DOM) */
  floatingText(text, x, y, { color = '#ffe600', size = 16, duration = 0.8 } = {}) {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `
      position:fixed;left:${x}px;top:${y}px;
      font-family:'Press Start 2P',monospace;font-size:${size}px;
      color:${color};pointer-events:none;z-index:9000;
      text-shadow:0 0 6px ${color};
    `;
    document.body.appendChild(el);
    gsap.to(el, { y: -50, opacity: 0, duration, ease: 'power2.out', onComplete: () => el.remove() });
  },

  /* CRT vignette + curvature via CSS (add to any page) */
  addCRT() {
    if (!document.querySelector('.crt-overlay')) {
      const overlay = document.createElement('div');
      overlay.className = 'crt-overlay';
      document.body.appendChild(overlay);
    }
  }
};

// Auto-add CRT on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => RetroFX.addCRT());
} else {
  RetroFX.addCRT();
}
