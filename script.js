// Tic-Tac-Toe Game Logic & Sound Effects

// Sound Synthesis via Web Audio API
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let soundEnabled = true;

function playSound(type) {
    if (!soundEnabled) return;
    
    // Ensure audio context is running (browsers block auto-play until user interaction)
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'x') {
        // High frequency chime sweep for X
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5
        gainNode.gain.setValueAtTime(0.15, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
    } else if (type === 'o') {
        // Warmer chime sweep for O
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(349.23, now); // F4
        osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.18); // C5
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
    } else if (type === 'win') {
        // Joyful arpeggio for victory
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            const noteOsc = audioCtx.createOscillator();
            const noteGain = audioCtx.createGain();
            noteOsc.connect(noteGain);
            noteGain.connect(audioCtx.destination);
            
            noteOsc.type = 'sine';
            noteOsc.frequency.setValueAtTime(freq, now + idx * 0.08);
            noteGain.gain.setValueAtTime(0.12, now + idx * 0.08);
            noteGain.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.08 + 0.25);
            
            noteOsc.start(now + idx * 0.08);
            noteOsc.stop(now + idx * 0.08 + 0.3);
        });
    } else if (type === 'tie') {
        // Low sci-fi sweep for ties
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now); // A3
        osc.frequency.linearRampToValueAtTime(110, now + 0.35); // A2
        gainNode.gain.setValueAtTime(0.08, now);
        gainNode.gain.exponentialRampToValueAtTime(0.005, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
    } else if (type === 'click') {
        // Soft UI tick
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1000, now);
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
    }
}

// Game State variables
let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X"; // User is X
let isGameActive = true;
let gameMode = "ai"; // 'ai' or 'pvp'
let difficulty = "hard"; // 'easy' or 'hard'

let scoreX = 0;
let scoreO = 0;
let scoreTies = 0;

// Win combinations
const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
];

// DOM Elements
const cells = document.querySelectorAll('.cell');
const turnDisplay = document.getElementById('turn-display');
const scoreXDisplay = document.getElementById('score-x');
const scoreODisplay = document.getElementById('score-o');
const scoreTiesDisplay = document.getElementById('score-ties');
const labelODisplay = document.getElementById('label-o');
const difficultyControl = document.getElementById('difficulty-control');

// Mode Buttons
const btnVsAI = document.getElementById('btn-vs-ai');
const btnVsPlayer = document.getElementById('btn-vs-player');
// Difficulty Buttons
const btnDiffEasy = document.getElementById('btn-diff-easy');
const btnDiffHard = document.getElementById('btn-diff-hard');
// Sound Button
const btnSound = document.getElementById('btn-sound');
// Action Buttons
const btnReset = document.getElementById('btn-reset');
const btnPlayAgain = document.getElementById('btn-play-again');
// Overlay Screen
const gameOverScreen = document.getElementById('game-over-screen');
const winnerAnnouncement = document.getElementById('winner-announcement');

// Load scores from localStorage if they exist
function loadScores() {
    const savedX = localStorage.getItem('ttt_scoreX');
    const savedO = localStorage.getItem('ttt_scoreO');
    const savedTies = localStorage.getItem('ttt_scoreTies');
    if (savedX !== null) scoreX = parseInt(savedX);
    if (savedO !== null) scoreO = parseInt(savedO);
    if (savedTies !== null) scoreTies = parseInt(savedTies);
    updateScoreboard();
}

function updateScoreboard() {
    scoreXDisplay.textContent = scoreX;
    scoreODisplay.textContent = scoreO;
    scoreTiesDisplay.textContent = scoreTies;
    localStorage.setItem('ttt_scoreX', scoreX);
    localStorage.setItem('ttt_scoreO', scoreO);
    localStorage.setItem('ttt_scoreTies', scoreTies);
}

// Reset entire scores
function resetScores() {
    scoreX = 0;
    scoreO = 0;
    scoreTies = 0;
    updateScoreboard();
}

// Check for winner
function checkWin(currentBoard, player) {
    return winConditions.some(condition => {
        return condition.every(index => currentBoard[index] === player);
    });
}

// Check for tie
function checkTie(currentBoard) {
    return currentBoard.every(cell => cell !== "");
}

// Cell click handler
function handleCellClick(e) {
    const clickedCell = e.target;
    const cellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (board[cellIndex] !== "" || !isGameActive) {
        return;
    }

    // Block player click if it is AI's turn in AI mode
    if (gameMode === "ai" && currentPlayer === "O") {
        return;
    }

    makeMove(cellIndex, currentPlayer);
}

// Make a game move
function makeMove(index, player) {
    board[index] = player;
    
    // UI Update
    const cell = document.getElementById(`cell-${index}`);
    cell.classList.add(player.toLowerCase());
    playSound(player.toLowerCase());

    if (checkWin(board, player)) {
        endGame(player);
        return;
    }

    if (checkTie(board)) {
        endGame("TIE");
        return;
    }

    // Switch turn
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateTurnDisplay();

    // Trigger AI move if enabled and it's O's turn
    if (gameMode === "ai" && currentPlayer === "O" && isGameActive) {
        // Simulate a slight visual delay for AI decision-making (makes it feel natural)
        setTimeout(makeAIMove, 450);
    }
}

// Turn display renderer
function updateTurnDisplay() {
    if (gameMode === "ai") {
        if (currentPlayer === "X") {
            turnDisplay.innerHTML = `YOUR TURN (<span class="player-x-text">X</span>)`;
        } else {
            turnDisplay.innerHTML = `AI IS THINKING... (<span class="player-o-text">O</span>)`;
        }
    } else {
        turnDisplay.innerHTML = `PLAYER ${currentPlayer}'S TURN (<span class="player-${currentPlayer.toLowerCase()}-text">${currentPlayer}</span>)`;
    }
}

// End Game handlers
function endGame(outcome) {
    isGameActive = false;
    
    // Clear styling on winning text
    winnerAnnouncement.className = '';

    if (outcome === "TIE") {
        winnerAnnouncement.textContent = "IT'S A DRAW!";
        winnerAnnouncement.classList.add('tie');
        scoreTies++;
        playSound('tie');
    } else {
        winnerAnnouncement.textContent = `${outcome} WINS!`;
        if (outcome === "X") {
            winnerAnnouncement.classList.add('winner-x');
            scoreX++;
        } else {
            winnerAnnouncement.classList.add('winner-o');
            scoreO++;
        }
        playSound('win');

        // Highlight winning cells on board
        const winningCombo = winConditions.find(condition => {
            return condition.every(index => board[index] === outcome);
        });

        if (winningCombo) {
            winningCombo.forEach(index => {
                document.getElementById(`cell-${index}`).classList.add('winner');
            });
        }
    }

    updateScoreboard();

    // Delayed display of Game Over overlay screen
    setTimeout(() => {
        gameOverScreen.setAttribute('aria-hidden', 'false');
        gameOverScreen.classList.add('show');
    }, 700);
}

// AI logic
function makeAIMove() {
    let moveIndex;

    if (difficulty === "easy") {
        // Random selection
        const emptyCells = [];
        board.forEach((cell, idx) => {
            if (cell === "") emptyCells.push(idx);
        });
        moveIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    } else {
        // Impossible - Minimax Algorithm
        moveIndex = getBestMove();
    }

    if (moveIndex !== undefined && moveIndex !== null) {
        makeMove(moveIndex, "O");
    }
}

// Minimax algorithm core
function getBestMove() {
    let bestScore = -Infinity;
    let move;

    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = "O"; // Try AI move
            let score = minimax(board, 0, false);
            board[i] = ""; // Undo move
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(tempBoard, depth, isMaximizing) {
    if (checkWin(tempBoard, "O")) return 10 - depth;
    if (checkWin(tempBoard, "X")) return depth - 10;
    if (checkTie(tempBoard)) return 0;

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (tempBoard[i] === "") {
                tempBoard[i] = "O";
                let score = minimax(tempBoard, depth + 1, false);
                tempBoard[i] = "";
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (tempBoard[i] === "") {
                tempBoard[i] = "X";
                let score = minimax(tempBoard, depth + 1, true);
                tempBoard[i] = "";
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// Clear board and play again
function playAgain() {
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    isGameActive = true;
    
    // Hide overlay
    gameOverScreen.classList.remove('show');
    gameOverScreen.setAttribute('aria-hidden', 'true');

    // Reset board DOM cells
    cells.forEach(cell => {
        cell.className = 'cell';
    });

    updateTurnDisplay();
    playSound('click');
}

// Reset Game match
function resetMatch() {
    playAgain();
    resetScores();
}

// Setup Event Listeners
function init() {
    // Cell Clicks
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });

    // Game Mode Toggles
    btnVsAI.addEventListener('click', () => {
        if (gameMode !== 'ai') {
            playSound('click');
            gameMode = 'ai';
            btnVsAI.classList.add('active');
            btnVsPlayer.classList.remove('active');
            difficultyControl.classList.remove('collapsed');
            labelODisplay.textContent = "AI (O)";
            resetMatch();
        }
    });

    btnVsPlayer.addEventListener('click', () => {
        if (gameMode !== 'pvp') {
            playSound('click');
            gameMode = 'pvp';
            btnVsPlayer.classList.add('active');
            btnVsAI.classList.remove('active');
            difficultyControl.classList.add('collapsed');
            labelODisplay.textContent = "PLAYER O";
            resetMatch();
        }
    });

    // Difficulty Toggles
    btnDiffEasy.addEventListener('click', () => {
        if (difficulty !== 'easy') {
            playSound('click');
            difficulty = 'easy';
            btnDiffEasy.classList.add('active');
            btnDiffHard.classList.remove('active');
            playAgain();
        }
    });

    btnDiffHard.addEventListener('click', () => {
        if (difficulty !== 'hard') {
            playSound('click');
            difficulty = 'hard';
            btnDiffHard.classList.add('active');
            btnDiffEasy.classList.remove('active');
            playAgain();
        }
    });

    // Audio Switcher
    btnSound.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        btnSound.classList.toggle('active');
        btnSound.querySelector('span').textContent = soundEnabled ? 'ON' : 'OFF';
        if (soundEnabled) {
            playSound('click');
        }
    });

    // Reset controls
    btnReset.addEventListener('click', resetMatch);
    btnPlayAgain.addEventListener('click', playAgain);

    // Click anywhere on overlay to close/play again
    gameOverScreen.addEventListener('click', (e) => {
        // If they click the background, trigger play again
        if (e.target === gameOverScreen) {
            playAgain();
        }
    });

    // Initial setups
    loadScores();
    updateTurnDisplay();
}

// Start application
window.addEventListener('DOMContentLoaded', init);
