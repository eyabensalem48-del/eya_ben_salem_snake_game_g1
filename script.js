
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const bestScoreElement = document.getElementById("bestScore");
const message = document.getElementById("message");

const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");
const difficulty = document.getElementById("difficulty");

const box = 20;

let snake = [];
let food = {};
let direction = "RIGHT";
let nextDirection = "RIGHT";
let score = 0;

let gameInterval = null;
let running = false;
let gameOver = false;

let bestScore = Number(localStorage.getItem("bestScore")) || 0;

bestScoreElement.textContent = bestScore;

// Initialisation du jeu
function initGame() {
    snake = [
        { x: 200, y: 200 },
        { x: 180, y: 200 },
        { x: 160, y: 200 }
    ];

    direction = "RIGHT";
    nextDirection = "RIGHT";

    score = 0;
    scoreElement.textContent = score;

    running = false;
    gameOver = false;

    createFood();
    drawGame();

    message.textContent = "Clique sur Start pour commencer !";
}

// Création de la nourriture
function createFood() {
    do {
        food = {
            x: Math.floor(Math.random() * 20) * box,
            y: Math.floor(Math.random() * 20) * box
        };
    } while (snake.some(part =>
        part.x === food.x && part.y === food.y
    ));
}

// Dessiner le jeu
function drawGame() {
    ctx.fillStyle = "#f7f4fa";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#7046a5" : "#a98bd0";

        ctx.fillRect(
            part.x,
            part.y,
            box - 2,
            box - 2
        );
    });

    ctx.fillStyle = "#e74c3c";
    ctx.fillRect(food.x, food.y, box - 2, box - 2);
}

// Déplacement du serpent
function moveSnake() {
    direction = nextDirection;

    let head = {
        x: snake[0].x,
        y: snake[0].y
    };

    if (direction === "RIGHT") head.x += box;
    if (direction === "LEFT") head.x -= box;
    if (direction === "UP") head.y -= box;
    if (direction === "DOWN") head.y += box;

    let ateFood = head.x === food.x && head.y === food.y;

    if (checkCollision(head, ateFood)) {
        endGame();
        return;
    }

    snake.unshift(head);

    if (ateFood) {
        score++;
        scoreElement.textContent = score;

        if (score > bestScore) {
            bestScore = score;
            bestScoreElement.textContent = bestScore;
            localStorage.setItem("bestScore", bestScore);
        }

        createFood();
    } else {
        snake.pop();
    }

    drawGame();
}

// Vérification des collisions
function checkCollision(head, ateFood) {

    if (
        head.x < 0 ||
        head.x >= canvas.width ||
        head.y < 0 ||
        head.y >= canvas.height
    ) {
        return true;
    }

    let body = ateFood ? snake : snake.slice(0, -1);

    return body.some(part =>
        part.x === head.x && part.y === head.y
    );
}

// Fin du jeu
function endGame() {
    clearInterval(gameInterval);
    gameInterval = null;

    running = false;
    gameOver = true;

    message.textContent = "Game Over ! Score : " + score;
}

// Démarrer
function startGame() {
    if (running || gameOver) return;

    running = true;
    message.textContent = "Le jeu est en cours...";

    gameInterval = setInterval(
        moveSnake,
        Number(difficulty.value)
    );
}

// Pause
function pauseGame() {
    if (!running) return;

    clearInterval(gameInterval);
    gameInterval = null;

    running = false;
    message.textContent = "Jeu en pause";
}

// Recommencer
function restartGame() {
    clearInterval(gameInterval);
    gameInterval = null;

    initGame();
}

// Contrôle du clavier
document.addEventListener("keydown", function(event) {

    if (event.key === "ArrowRight" && direction !== "LEFT") {
        nextDirection = "RIGHT";
    }

    else if (event.key === "ArrowLeft" && direction !== "RIGHT") {
        nextDirection = "LEFT";
    }

    else if (event.key === "ArrowUp" && direction !== "DOWN") {
        nextDirection = "UP";
    }

    else if (event.key === "ArrowDown" && direction !== "UP") {
        nextDirection = "DOWN";
    }
});

// Boutons
startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", pauseGame);
restartBtn.addEventListener("click", restartGame);

// Changer la difficulté
difficulty.addEventListener("change", function() {
    if (running) {
        clearInterval(gameInterval);

        gameInterval = setInterval(
            moveSnake,
            Number(difficulty.value)
        );
    }
});

// Lancer le jeu
initGame();
