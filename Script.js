// ============================================
// TIC-TAC-TOE GAME ENGINE — FULLY REPAIRED
// ============================================

const state = {
    board: Array(9).fill(''),
    currentPlayer: 'X',
    gameActive: true,
    gameMode: '2P',
    aiDifficulty: 'medium',
    scores: { X: 0, O: 0, draw: 0 }
};

const WINNING_COMBINATIONS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const cells = document.querySelectorAll('.cell');
const restartBtn = document.getElementById('restartBtn');
const modeBtn = document.getElementById('modeBtn');
const aiControls = document.getElementById('aiControls');
const difficultySelect = document.getElementById('difficulty');

// ============================================
// CORE GAME LOGIC
// ============================================

function checkWinner() {
    for (const combo of WINNING_COMBINATIONS) {
        const [a, b, c] = combo;
        if (state.board[a] && 
            state.board[a] === state.board[b] && 
            state.board[a] === state.board[c]) {
            return { winner: state.board[a], combination: combo };
        }
    }
    return { winner: null, combination: null };
}

function isBoardFull() {
    return state.board.every(cell => cell !== '');
}

function handleCellClick(e) {
    const index = Number(e.target.dataset.index);

    if (!state.gameActive) return;
    if (state.board[index] !== '') return;
    if (state.gameMode === 'AI' && state.currentPlayer === 'O') return;

    makeMove(index, state.currentPlayer);

    if (checkGameEnd()) return;

    switchPlayer();

    if (state.gameMode === 'AI' && state.currentPlayer === 'O') {
        setTimeout(makeAIMove, 500);
    }
}

function makeMove(index, player) {
    state.board[index] = player;
    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add('taken', player.toLowerCase());
}

function checkGameEnd() {
    const { winner, combination } = checkWinner();

    if (winner) {
        endGame(winner, combination);
        return true;
    }

    if (isBoardFull()) {
        endGame('draw');
        return true;
    }

    return false;
}

function endGame(result, winningCombo = null) {
    state.gameActive = false;

    if (result === 'draw') {
        statusEl.textContent = "It's a Draw! 🤝";
        statusEl.className = 'status draw';
        state.scores.draw++;
        document.getElementById('scoreDraw').textContent = state.scores.draw;
    } else {
        statusEl.textContent = `Player ${result} Wins! 🎉`;
        statusEl.className = 'status';
        statusEl.classList.add(`winner-${result.toLowerCase()}`);
        state.scores[result]++;
        document.getElementById(`score${result}`).textContent = state.scores[result];

        if (winningCombo) {
            winningCombo.forEach(i => cells[i].classList.add('win'));
        }
    }
}

function switchPlayer() {
    state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
    statusEl.textContent = `Player ${state.currentPlayer}'s turn`;
}

// ============================================
// AI LOGIC
// ============================================

function makeAIMove() {
    if (!state.gameActive) return;

    let move;

    switch (state.aiDifficulty) {
        case 'easy':
            move = getRandomMove();
            break;
        case 'medium':
            move = getSmartMove();
            break;
        case 'unbeatable':
            move = getBestMove();
            break;
        default:
            move = getRandomMove();
    }

    makeMove(move, 'O');

    if (checkGameEnd()) return;
    switchPlayer();
}

function getRandomMove() {
    const available = state.board
        .map((cell, index) => cell === '' ? index : null)
        .filter(val => val !== null);

    return available[Math.floor(Math.random() * available.length)];
}

function getSmartMove() {
    const winMove = findWinningMove('O');
    if (winMove !== null) return winMove;

    const blockMove = findWinningMove('X');
    if (blockMove !== null) return blockMove;

    if (state.board[4] === '') return 4;

    return getRandomMove();
}

function findWinningMove(player) {
    for (const combo of WINNING_COMBINATIONS) {
        const [a, b, c] = combo;
        const cellsInCombo = [state.board[a], state.board[b], state.board[c]];

        const playerCount = cellsInCombo.filter(c => c === player).length;
        const emptyCount = cellsInCombo.filter(c => c === '').length;

        if (playerCount === 2 && emptyCount === 1) {
            if (state.board[a] === '') return a;
            if (state.board[b] === '') return b;
            if (state.board[c] === '') return c;
        }
    }
    return null;
}

// ============================================
// MINIMAX ALGORITHM
// ============================================

function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = null;

    for (let i = 0; i < 9; i++) {
        if (state.board[i] === '') {
            state.board[i] = 'O';
            const score = minimax(state.board, 0, false);
            state.board[i] = '';

            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }

    return bestMove;
}

function minimax(board, depth, isMaximizing) {
    const result = checkWinnerForMinimax(board);
    if (result === 'O') return 10 - depth;
    if (result === 'X') return depth - 10;
    if (isBoardFullForMinimax(board)) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                const score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                const score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

function checkWinnerForMinimax(board) {
    for (const combo of WINNING_COMBINATIONS) {
        const [a, b, c] = combo;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a];
        }
    }
    return null;
}

function isBoardFullForMinimax(board) {
    return board.every(cell => cell !== '');
}

// ============================================
// GAME CONTROLS
// ============================================

function restartGame() {
    state.board.fill('');
    state.currentPlayer = 'X';
    state.gameActive = true;

    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
    });

    statusEl.textContent = "Player X's turn";
    statusEl.className = 'status';
}

function toggleMode() {
    if (state.gameMode === '2P') {
        state.gameMode = 'AI';
        modeBtn.textContent = 'Mode: vs AI';
        aiControls.classList.remove('hidden');
    } else {
        state.gameMode = '2P';
        modeBtn.textContent = 'Mode: 2 Players';
        aiControls.classList.add('hidden');
    }
    restartGame();
}

// ============================================
// EVENT LISTENERS
// ============================================

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', restartGame);
modeBtn.addEventListener('click', toggleMode);
difficultySelect.addEventListener('change', (e) => {
    state.aiDifficulty = e.target.value;
    restartGame();
});