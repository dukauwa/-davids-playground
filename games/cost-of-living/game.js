const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// --- Game Constants & State ---
const GRAVITY = 0.5;
const JUMP_FORCE_BASE = -11; // Floatier, higher jump
const SPEED_BASE = 5;
let groundY = 0; // Dynamic based on height

let frame = 0;
let isPlaying = false;
let score = 0; // Frames survived
let year = 1980;
let wage = 7.00;
let inflation = 1.0;
let highScore = localStorage.getItem('david-col-highscore') || 1980;

// Entities
let player = {
    x: 50,
    y: 0,
    w: 24,
    h: 40,
    dy: 0,
    jumpPower: JUMP_FORCE_BASE,
    grounded: true,
    ducking: false
};

let obstacles = []; // {x, y, w, h, type, speedMod}
let clouds = [];
let bgBuildings = [];

// DOM Elements
const hudYear = document.getElementById('year-display');
const hudInflation = document.getElementById('inflation-display');
const hudWage = document.getElementById('wage-display');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalYearSpan = document.getElementById('final-year');
const restartBtn = document.getElementById('restart-btn');

// --- Resize handling ---
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    groundY = canvas.height - 40;

    if (!isPlaying) {
        player.y = groundY - player.h;
        draw(); // Redraw static state
    }
}
window.addEventListener('resize', resize);
resize(); // Initial call

// --- Input ---
function handleJump() {
    if (!isPlaying) {
        if (!startScreen.classList.contains('hidden')) {
            startGame();
        } else if (!gameOverScreen.classList.contains('hidden')) {
            // Ignore clicks on game over except button
        }
        return;
    }
    if (player.grounded) {
        player.dy = player.jumpPower;
        player.grounded = false;
    }
}

// Ducking? Maybe just arrow down for fast fall
function handleDuck(isDown) {
    if (!isPlaying) return;
    if (isDown) {
        player.h = 24; // Shrink
        player.y += 16; // Visual adjust
        player.ducking = true;
        if (!player.grounded) player.dy += 2; // Fast fall
    } else {
        player.h = 40; // Grow back
        player.y -= 16;
        player.ducking = false;
    }
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.key === ' ' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleJump();
    }
    if (e.code === 'ArrowDown') {
        e.preventDefault();
        handleDuck(true);
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown') handleDuck(false);
});

// Ensure focus
window.addEventListener('click', () => window.focus());
canvas.addEventListener('mousedown', (e) => { e.preventDefault(); handleJump(); });
startScreen.addEventListener('click', handleJump);

restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resetGame();
    startGame();
    window.focus();
});

// --- Game Loop ---
function startGame() {
    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    isPlaying = true;
    window.focus();
    gameLoop();
}

function resetGame() {
    frame = 0;
    year = 1980;
    wage = 7.00;
    inflation = 1.0;

    player.y = groundY - player.h;
    player.dy = 0;
    player.grounded = true;
    player.ducking = false;
    player.h = 40;

    obstacles = [];
    updateHUD();
}

function gameLoop() {
    if (!isPlaying) return;

    update();
    draw();
    frame++;
    requestAnimationFrame(gameLoop);
}

// --- Logic ---
function update() {
    // 1. Difficulty Scaling
    if (frame % 300 === 0) {
        year++;
        inflation += 0.05 + (Math.random() * 0.04);
        wage += 0.15;

        // Jump power barely keeps up
        player.jumpPower = JUMP_FORCE_BASE - (wage * 0.02);

        if (year > highScore) {
            highScore = year;
            localStorage.setItem('david-col-highscore', highScore);
        }
    }

    updateHUD();

    // 2. Physics
    player.dy += GRAVITY;
    player.y += player.dy;

    if (player.y > groundY - player.h) {
        player.y = groundY - player.h;
        player.dy = 0;
        player.grounded = true;
        if (player.ducking) {
            // adjust Y if grounded while ducking handled by generic collide logic usually, 
            // but here simple platformer physics:
            // Already set Y above
        }
    }

    // 3. Obstacles
    // Spawn rate increases with year
    const spawnRate = Math.max(50, 140 - (year - 1980) * 2);
    if (frame % spawnRate === 0) {
        spawnObstacle();
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
        let obs = obstacles[i];
        // Dynamic speed based on inflation
        let tickSpeed = (SPEED_BASE + (inflation * 0.8)) * (obs.speedMod || 1);

        obs.x -= tickSpeed;

        // Custom hitboxes based on type
        let pRect = { x: player.x, y: player.y, w: player.w, h: player.h };

        // Collision
        if (rectIntersect(pRect.x, pRect.y, pRect.w, pRect.h, obs.x, obs.y, obs.w, obs.h)) {
            gameOver();
        }

        // Cleanup
        if (obs.x + obs.w < 0) {
            obstacles.splice(i, 1);
        }
    }

    // 4. Background (Parallax)
    updateBackground();
}

function spawnObstacle() {
    const types = ['RENT', 'FOOD'];
    if (year > 1995) types.push('MEDICAL');
    if (year > 2000) types.push('TAX');

    const type = types[Math.floor(Math.random() * types.length)];

    if (type === 'TAX') {
        // Flying enemy
        obstacles.push({
            x: canvas.width,
            y: groundY - 60 - (Math.random() * 40), // In the air
            w: 30,
            h: 20,
            type: 'TAX',
            speedMod: 1.2 // Faster
        });
    } else if (type === 'MEDICAL') {
        // Tall block
        const h = 80 * inflation;
        obstacles.push({
            x: canvas.width,
            y: groundY - h,
            w: 40,
            h: h,
            type: 'MEDICAL'
        });
    } else {
        // Standard
        const baseH = type === 'RENT' ? 40 : 30;
        const h = baseH * inflation;
        obstacles.push({
            x: canvas.width,
            y: groundY - h,
            w: 30,
            h: h,
            type: type
        });
    }
}

function updateBackground() {
    // Clouds
    if (frame % 200 === 0) {
        clouds.push({
            x: canvas.width,
            y: Math.random() * (canvas.height / 2),
            w: 60 + Math.random() * 60,
            h: 20
        });
    }
    clouds.forEach(c => c.x -= 0.5);
    clouds = clouds.filter(c => c.x + c.w > -100);

    // Cityscape (Buildings)
    if (bgBuildings.length === 0 || bgBuildings[bgBuildings.length - 1].x < canvas.width - 50) {
        let h = 50 + Math.random() * 150;
        let w = 40 + Math.random() * 60;
        bgBuildings.push({
            x: canvas.width,
            y: groundY - h, // Visual only, drawn behind
            w: w,
            h: h
        });
    }
    bgBuildings.forEach(b => b.x -= 1); // Slow scrolling
    bgBuildings = bgBuildings.filter(b => b.x + b.w > -100);
}

function rectIntersect(x1, y1, w1, h1, x2, y2, w2, h2) {
    // Simple shrinking for visual forgiveness
    const pad = 4;
    return x2 + pad < x1 + w1 - pad && x2 + w2 - pad > x1 + pad && y2 + pad < y1 + h1 - pad && y2 + h2 - pad > y1 + pad;
}

function gameOver() {
    isPlaying = false;
    gameOverScreen.classList.remove('hidden');
    finalYearSpan.textContent = year;
}

function updateHUD() {
    hudYear.textContent = year;
    hudInflation.textContent = Math.round((inflation - 1) * 100) + '%';
    hudWage.textContent = wage.toFixed(2);

    // Add highscore to HUD if not present
    let hsEl = document.getElementById('hs-display');
    if (!hsEl) {
        const d = document.createElement('div');
        d.id = 'hs-display';
        d.style.marginTop = '4px';
        d.style.color = '#555';
        document.querySelector('.stats').appendChild(d);
        hsEl = d;
    }
    hsEl.textContent = `Best: ${highScore}`;
}

// --- Rendering ---
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Background City
    ctx.fillStyle = '#eee'; // Light gray
    bgBuildings.forEach(b => {
        ctx.fillRect(b.x, b.y, b.w, b.h);
        // Windows
        ctx.fillStyle = '#fff';
        for (let i = 0; i < b.h / 20; i++) {
            for (let j = 0; j < b.w / 15; j++) {
                if (Math.random() > 0.8) ctx.fillRect(b.x + 4 + j * 12, b.y + 10 + i * 16, 4, 6);
            }
        }
        ctx.fillStyle = '#eee'; // Reset for next rect
    });

    // Clouds
    ctx.fillStyle = '#e0e0e0';
    clouds.forEach(c => ctx.fillRect(c.x, c.y, c.w, c.h));

    // Ground
    ctx.fillStyle = '#000';
    ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

    // Player
    ctx.fillStyle = '#000';
    ctx.fillRect(player.x, player.y, player.w, player.h);
    if (player.ducking) {
        // Crawling shape
    } else {
        // Briefcase
        ctx.fillRect(player.x + player.w, player.y + 20, 6, 8);
    }

    // Obstacles
    obstacles.forEach(obs => {
        ctx.fillStyle = '#000';

        if (obs.type === 'TAX') {
            // Drone/Bird shape
            ctx.beginPath();
            ctx.moveTo(obs.x, obs.y + 5);
            ctx.lineTo(obs.x + 10, obs.y);
            ctx.lineTo(obs.x + 20, obs.y + 5);
            ctx.lineTo(obs.x + 10, obs.y + 10);
            ctx.fill();
            // Wings
            ctx.fillRect(obs.x - 5, obs.y - 5, 40, 4);
        } else {
            ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

            // Labels
            ctx.fillStyle = '#fff';
            ctx.font = '9px monospace';
            let label = obs.type;
            if (obs.type === 'MEDICAL') label = 'BILL';
            ctx.fillText(label, obs.x + 2, obs.y + 12);
        }
    });
}

// Init
resize();
resetGame();
