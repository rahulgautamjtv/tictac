
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const gameMode = document.getElementById("gameMode");

const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");
const scoreDraw = document.getElementById("scoreDraw");
const playerOTitle = document.getElementById("playerOTitle");

const restartBtn = document.getElementById("restartBtn");
const newGameBtn = document.getElementById("newGameBtn");

let board = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;

let scores = {
    X: 0,
    O: 0,
    draw: 0
};

const winPatterns = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// CHECK WINNER
function checkWinner() {
    for (const pattern of winPatterns) {
        const [a, b, c] = pattern;

        if (
            board[a] &&
            board[a] === board[b] &&
            board[a] === board[c]
        ) {
            return pattern;
        }
    }

    return null;
}

// UPDATE SCORE
function updateScore() {
    scoreX.textContent = scores.X;
    scoreO.textContent = scores.O;
    scoreDraw.textContent = scores.draw;
}

// CHECK GAME RESULT
function checkGameResult() {
    const winningPattern = checkWinner();

    if (winningPattern) {
        gameActive = false;

        const winner = currentPlayer;

        statusText.textContent =
            winner === "X" ? "🎉 Player X Wins!" :
            gameMode.value === "ai" ? "🤖 Computer Wins!" :
            "🎉 Player O Wins!";

        scores[winner]++;

        winningPattern.forEach(index => {
            cells[index].classList.add("winner");
        });

        updateScore();
        disableBoard();
        return true;
    }

    if (board.every(cell => cell !== "")) {
        gameActive = false;
        statusText.textContent = "🤝 Match Draw!";
        scores.draw++;
        updateScore();
        return true;
    }

    return false;
}

// DISABLE BOARD
function disableBoard() {
    cells.forEach(cell => {
        cell.disabled = true;
    });
}

// ENABLE BOARD
function enableBoard() {
    cells.forEach(cell => {
        cell.disabled = false;
        cell.classList.remove("winner", "x", "o");
        cell.textContent = "";
    });
}

// MAKE MOVE
function makeMove(index) {
    if (!gameActive || board[index] !== "") return;

    board[index] = currentPlayer;

    cells[index].textContent = currentPlayer;
    cells[index].classList.add(currentPlayer.toLowerCase());
    cells[index].disabled = true;

    if (checkGameResult()) return;

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    statusText.textContent = `Player ${currentPlayer}'s Turn`;

    if (gameMode.value === "ai" && currentPlayer === "O") {
        disableBoard();

        setTimeout(() => {
            computerMove();
        }, 450);
    }
}

// COMPUTER AI
function computerMove() {
    if (!gameActive) return;

    let bestMove = findBestMove("O");

    if (bestMove === -1) {
        bestMove = findBestMove("X");
    }

    if (bestMove === -1) {
        if (board[4] === "") {
            bestMove = 4;
        } else {
            const available = board
                .map((value, index) => value === "" ? index : -1)
                .filter(index => index !== -1);

            bestMove = available[
                Math.floor(Math.random() * available.length)
            ];
        }
    }

    board[bestMove] = "O";

    cells[bestMove].textContent = "O";
    cells[bestMove].classList.add("o");
    cells[bestMove].disabled = true;

    if (checkGameResult()) return;

    currentPlayer = "X";
    statusText.textContent = "Your Turn (X)";

    cells.forEach((cell, index) => {
        cell.disabled = board[index] !== "";
    });
}

// FIND WINNING OR BLOCKING MOVE
function findBestMove(player) {
    for (const pattern of winPatterns) {
        const empty = pattern.filter(index => board[index] === "");
        const marked = pattern.filter(index => board[index] === player);

        if (empty.length === 1 && marked.length === 2) {
            return empty[0];
        }
    }

    return -1;
}

// CELL EVENTS
cells.forEach((cell, index) => {
    cell.addEventListener("click", () => {
        if (gameMode.value === "ai" && currentPlayer === "O") return;
        makeMove(index);
    });
});

// RESTART ROUND
function restartGame() {
    board = Array(9).fill("");
    currentPlayer = "X";
    gameActive = true;

    enableBoard();
    statusText.textContent = "Player X's Turn";
}

restartBtn.addEventListener("click", restartGame);

// NEW GAME
newGameBtn.addEventListener("click", () => {
    scores = { X: 0, O: 0, draw: 0 };
    updateScore();
    restartGame();
});

// CHANGE MODE
gameMode.addEventListener("change", () => {
    playerOTitle.textContent =
        gameMode.value === "ai" ? "COMPUTER" : "PLAYER O";

    scores = { X: 0, O: 0, draw: 0 };
    updateScore();
    restartGame();
});

updateScore();
restartGame();
