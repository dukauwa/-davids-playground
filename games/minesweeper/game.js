// Logic
const gridEl = document.getElementById('grid');
const faceBtn = document.getElementById('face-btn');
const mineCounter = document.getElementById('mine-counter');
const timerEl = document.getElementById('timer');

// Config
const ROWS = 9;
const COLS = 9;
const MINES = 10;

let grid = []; // { isMine, isRevealed, isFlagged, neighborCount }
let isGameOver = false;
let time = 0;
let timerInterval;
let flagsUsed = 0;

function initGame() {
    isGameOver = false;
    time = 0;
    flagsUsed = 0;
    grid = [];
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        time++;
        timerEl.textContent = time.toString().padStart(3, '0');
    }, 1000);
    timerEl.textContent = '000';
    mineCounter.textContent = MINES.toString().padStart(3, '0');
    faceBtn.textContent = '🙂';

    // Create Grid
    gridEl.style.gridTemplateColumns = `repeat(${COLS}, 24px)`;
    gridEl.innerHTML = '';

    for (let r = 0; r < ROWS; r++) {
        const row = [];
        for (let c = 0; c < COLS; c++) {
            const cellData = {
                r, c,
                isMine: false,
                isRevealed: false,
                isFlagged: false,
                neighborCount: 0
            };
            row.push(cellData);

            const cellEl = document.createElement('div');
            cellEl.className = 'cell covered';
            cellEl.dataset.r = r;
            cellEl.dataset.c = c;

            // Events
            cellEl.addEventListener('click', () => handleLeftClick(cellData));
            cellEl.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                handleRightClick(cellData);
            });

            // Mouse down for face animation
            cellEl.addEventListener('mousedown', () => {
                if (!isGameOver) faceBtn.textContent = '😮';
            });
            document.body.addEventListener('mouseup', () => {
                if (!isGameOver) faceBtn.textContent = '🙂';
            });

            gridEl.appendChild(cellEl);
            cellData.el = cellEl;
        }
        grid.push(row);
    }

    // Place Mines
    let minesPlaced = 0;
    while (minesPlaced < MINES) {
        const r = Math.floor(Math.random() * ROWS);
        const c = Math.floor(Math.random() * COLS);
        if (!grid[r][c].isMine) {
            grid[r][c].isMine = true;
            minesPlaced++;
        }
    }

    // Calculate Neighbors
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (!grid[r][c].isMine) {
                grid[r][c].neighborCount = countMines(r, c);
            }
        }
    }
}

function countMines(r, c) {
    let count = 0;
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                if (grid[nr][nc].isMine) count++;
            }
        }
    }
    return count;
}

function handleLeftClick(cell) {
    if (isGameOver || cell.isRevealed || cell.isFlagged) return;

    if (cell.isMine) {
        gameOver(false);
        revealAllMines();
    } else {
        revealCell(cell);
        checkWin();
    }
}

function handleRightClick(cell) {
    if (isGameOver || cell.isRevealed) return;

    cell.isFlagged = !cell.isFlagged;
    cell.el.classList.toggle('flagged', cell.isFlagged);
    cell.el.textContent = cell.isFlagged ? '🚩' : '';

    flagsUsed += cell.isFlagged ? 1 : -1;
    mineCounter.textContent = (MINES - flagsUsed).toString().padStart(3, '0');
}

function revealCell(cell) {
    if (cell.isRevealed || cell.isFlagged) return;

    cell.isRevealed = true;
    cell.el.classList.remove('covered');
    cell.el.classList.add('revealed');

    if (cell.neighborCount > 0) {
        cell.el.textContent = cell.neighborCount;
        cell.el.classList.add(`num-${cell.neighborCount}`);
    } else {
        // Flood fill
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const nr = cell.r + dr;
                const nc = cell.c + dc;
                if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                    revealCell(grid[nr][nc]);
                }
            }
        }
    }
}

function revealAllMines() {
    grid.forEach(row => row.forEach(cell => {
        if (cell.isMine) {
            cell.el.classList.remove('covered');
            cell.el.classList.add('mine');
            cell.el.textContent = '💣';
        }
    }));
}

function checkWin() {
    let revealedCount = 0;
    grid.forEach(row => row.forEach(cell => {
        if (cell.isRevealed) revealedCount++;
    }));

    if (revealedCount === (ROWS * COLS) - MINES) {
        gameOver(true);
    }
}

function gameOver(win) {
    isGameOver = true;
    clearInterval(timerInterval);
    faceBtn.textContent = win ? '😎' : '😵';

    // Show modal
    document.getElementById('result-text').textContent = win ? 'YOU WIN!' : 'GAME OVER';
    document.getElementById('time-text').textContent = `Time: ${time}s`;
    document.getElementById('game-over-modal').classList.remove('hidden');
}

faceBtn.addEventListener('click', initGame);

document.getElementById('play-again-btn').addEventListener('click', () => {
    document.getElementById('game-over-modal').classList.add('hidden');
    initGame();
});

initGame();
