const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 90;
const BALL_SIZE = 14;

let playerY = (HEIGHT - PADDLE_HEIGHT) / 2;
let aiY = (HEIGHT - PADDLE_HEIGHT) / 2;
let ballX = WIDTH / 2 - BALL_SIZE / 2;
let ballY = HEIGHT / 2 - BALL_SIZE / 2;
let ballVX = Math.random() > 0.5 ? 5 : -5;
let ballVY = (Math.random() * 4) - 2;

let playerScore = 0;
let aiScore = 0;

const playerScoreSpan = document.getElementById('playerScore');
const aiScoreSpan = document.getElementById('aiScore');

function resetBall(direction = 1) {
    ballX = WIDTH / 2 - BALL_SIZE / 2;
    ballY = HEIGHT / 2 - BALL_SIZE / 2;
    ballVX = 5 * direction;
    ballVY = (Math.random() * 4) - 2;
}

// Player paddle follows mouse Y
canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    playerY = mouseY - PADDLE_HEIGHT / 2;

    // Keep paddle inside bounds
    if (playerY < 0) playerY = 0;
    if (playerY > HEIGHT - PADDLE_HEIGHT) playerY = HEIGHT - PADDLE_HEIGHT;
});

function drawRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function drawBall() {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(ballX + BALL_SIZE / 2, ballY + BALL_SIZE / 2, BALL_SIZE / 2, 0, 2 * Math.PI);
    ctx.fill();
}

function drawNet() {
    ctx.strokeStyle = "#555";
    ctx.setLineDash([8, 12]);
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2, 0);
    ctx.lineTo(WIDTH / 2, HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);
}

function updateBall() {
    ballX += ballVX;
    ballY += ballVY;

    // Collide with top/bottom walls
    if (ballY < 0) {
        ballY = 0;
        ballVY *= -1;
    }
    if (ballY + BALL_SIZE > HEIGHT) {
        ballY = HEIGHT - BALL_SIZE;
        ballVY *= -1;
    }

    // Collide with player paddle
    if (
        ballX <= PADDLE_WIDTH &&
        ballY + BALL_SIZE > playerY &&
        ballY < playerY + PADDLE_HEIGHT
    ) {
        ballX = PADDLE_WIDTH;
        ballVX *= -1;

        // Add some "spin" depending on where the ball hit the paddle
        let hitPos = (ballY + BALL_SIZE / 2) - (playerY + PADDLE_HEIGHT / 2);
        ballVY += hitPos * 0.15;
    }

    // Collide with AI paddle
    if (
        ballX + BALL_SIZE >= WIDTH - PADDLE_WIDTH &&
        ballY + BALL_SIZE > aiY &&
        ballY < aiY + PADDLE_HEIGHT
    ) {
        ballX = WIDTH - PADDLE_WIDTH - BALL_SIZE;
        ballVX *= -1;

        // Add some "spin"
        let hitPos = (ballY + BALL_SIZE / 2) - (aiY + PADDLE_HEIGHT / 2);
        ballVY += hitPos * 0.15;
    }

    // Score for AI
    if (ballX + BALL_SIZE < 0) {
        aiScore++;
        aiScoreSpan.textContent = aiScore;
        resetBall(-1);
    }
    // Score for player
    if (ballX > WIDTH) {
        playerScore++;
        playerScoreSpan.textContent = playerScore;
        resetBall(1);
    }
}

function updateAI() {
    // Simple AI: move paddle toward ball Y with some "slowness"
    let targetY = ballY + BALL_SIZE / 2 - PADDLE_HEIGHT / 2;
    let dy = targetY - aiY;
    aiY += Math.sign(dy) * Math.min(4, Math.abs(dy)); // capped speed

    // Keep paddle inside bounds
    if (aiY < 0) aiY = 0;
    if (aiY > HEIGHT - PADDLE_HEIGHT) aiY = HEIGHT - PADDLE_HEIGHT;
}

function gameLoop() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawNet();
    drawRect(0, playerY, PADDLE_WIDTH, PADDLE_HEIGHT, "#0ff");
    drawRect(WIDTH - PADDLE_WIDTH, aiY, PADDLE_WIDTH, PADDLE_HEIGHT, "#f33");
    drawBall();

    updateBall();
    updateAI();

    requestAnimationFrame(gameLoop);
}

gameLoop();