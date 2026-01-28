const boardEl = document.getElementById('board');
const turnEl = document.getElementById('current-turn');
const winnerModal = document.getElementById('winner-modal');
const winnerText = document.getElementById('winner-text');

// State
let board = [];
let turn = 'white'; // 'white' | 'black'
let selectedSquare = null; // {r, c}
let possibleMoves = []; // [{r, c}, ...]

const PIECES = {
    p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚', // Black
    P: '♙', R: '♖', N: '♘', B: '♗', Q: '♕', K: '♔'  // White
};

// Initial Setup (Standard Chess)
// Lowercase = Black, Uppercase = White
const INITIAL_BOARD = [
    ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
    ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
    ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
];

function initGame() {
    // Deep copy
    board = JSON.parse(JSON.stringify(INITIAL_BOARD));
    turn = 'white';
    selectedSquare = null;
    possibleMoves = [];
    renderBoard();
    updateUI();
    winnerModal.classList.add('hidden');
}

function renderBoard() {
    boardEl.innerHTML = '';
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const square = document.createElement('div');
            square.className = `square ${(r + c) % 2 === 0 ? 'white' : 'black'}`;
            square.dataset.r = r;
            square.dataset.c = c;

            // Highlight selected
            if (selectedSquare && selectedSquare.r === r && selectedSquare.c === c) {
                square.classList.add('selected');
            }

            // Highlight valid move
            if (possibleMoves.some(m => m.r === r && m.c === c)) {
                square.classList.add('valid-move');
            }

            // Render Piece
            const piece = board[r][c];
            if (piece) {
                const pDiv = document.createElement('div');
                pDiv.className = `piece ${isWhite(piece) ? 'white-piece' : 'black-piece'}`;
                pDiv.textContent = PIECES[piece];
                square.appendChild(pDiv);
            }

            square.addEventListener('click', () => handleSquareClick(r, c));
            boardEl.appendChild(square);
        }
    }
}

function handleSquareClick(r, c) {
    // If clicking a valid move for selected piece
    const move = possibleMoves.find(m => m.r === r && m.c === c);
    if (move) {
        executeMove(move);
        return;
    }

    // Else, selecting a piece
    const piece = board[r][c];
    if (piece && isPieceTurn(piece)) {
        selectedSquare = { r, c };
        possibleMoves = getValidMoves(r, c, piece);
        renderBoard();
    } else {
        // Deselect
        selectedSquare = null;
        possibleMoves = [];
        renderBoard();
    }
}

function executeMove(move) {
    const { r, c } = move;
    const fromR = selectedSquare.r;
    const fromC = selectedSquare.c;
    const piece = board[fromR][fromC];

    // Capture?
    if (board[r][c]) {
        // Logic for captured pieces UI (TODO)
    }

    // Move
    board[r][c] = piece;
    board[fromR][fromC] = null;

    // Check Game Over (King Capture - simplified chess)
    // Real chess checks checkmate, but for this mini-game, capturing King is win
    // Or actually, let's just do standard check logic later. 
    // For now: "King Capture" = Win

    // Switch Turn
    turn = turn === 'white' ? 'black' : 'white';

    selectedSquare = null;
    possibleMoves = [];

    renderBoard();
    updateUI();

    // Check win condition (if King missing)
    checkWin();
}

function checkWin() {
    let whiteKing = false;
    let blackKing = false;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c] === 'K') whiteKing = true;
            if (board[r][c] === 'k') blackKing = true;
        }
    }

    if (!whiteKing) gameOver('BLACK');
    if (!blackKing) gameOver('WHITE');
}

function gameOver(winner) {
    winnerText.textContent = `${winner} WINS!`;
    winnerModal.classList.remove('hidden');
}

function isWhite(piece) {
    return piece === piece.toUpperCase();
}

function isPieceTurn(piece) {
    return (turn === 'white' && isWhite(piece)) || (turn === 'black' && !isWhite(piece));
}

function updateUI() {
    turnEl.textContent = turn.toUpperCase();
}

// --- Move Logic (Simplified) ---
function getValidMoves(r, c, piece) {
    const moves = [];
    const type = piece.toLowerCase();
    const isWhitePiece = isWhite(piece);

    // Directions helper
    const tryMove = (dr, dc, single = false) => {
        let nr = r + dr;
        let nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const target = board[nr][nc];
            if (target === null) {
                moves.push({ r: nr, c: nc });
            } else {
                if (isWhite(target) !== isWhitePiece) moves.push({ r: nr, c: nc }); // Capture
                break; // Blocked
            }
            if (single) break;
            nr += dr;
            nc += dc;
        }
    };

    if (type === 'p') {
        // Pawn
        const dir = isWhitePiece ? -1 : 1;
        const startRow = isWhitePiece ? 6 : 1;

        // Move forward 1
        if (board[r + dir] && board[r + dir][c] === null) {
            moves.push({ r: r + dir, c: c });
            // Move forward 2
            if (r === startRow && board[r + dir * 2] && board[r + dir * 2][c] === null) {
                moves.push({ r: r + dir * 2, c: c });
            }
        }
        // Capture
        [[dir, -1], [dir, 1]].forEach(([dr, dc]) => {
            const tr = r + dr, tc = c + dc;
            if (tr >= 0 && tr < 8 && tc >= 0 && tc < 8) {
                const target = board[tr][tc];
                if (target && isWhite(target) !== isWhitePiece) {
                    moves.push({ r: tr, c: tc });
                }
            }
        });
    }
    else if (type === 'r') {
        // Rook
        [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(([dr, dc]) => tryMove(dr, dc));
    }
    else if (type === 'b') {
        // Bishop
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dr, dc]) => tryMove(dr, dc));
    }
    else if (type === 'q') {
        // Queen
        [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dr, dc]) => tryMove(dr, dc));
    }
    else if (type === 'k') {
        // King
        [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dr, dc]) => tryMove(dr, dc, true));
    }
    else if (type === 'n') {
        // Knight
        [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]].forEach(([dr, dc]) => {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
                const target = board[nr][nc];
                if (target === null || isWhite(target) !== isWhitePiece) {
                    moves.push({ r: nr, c: nc });
                }
            }
        });
    }

    return moves;
}

document.getElementById('reset-btn').addEventListener('click', initGame);
document.getElementById('play-again-btn').addEventListener('click', initGame);

initGame();
