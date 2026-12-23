const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const gameOverEl = document.getElementById('gameOver');
const startScreenEl = document.getElementById('startScreen');
const finalScoreEl = document.getElementById('finalScore');

// Game state
let score = 0;
let lives = 3;
let gameActive = false;
let animationId;

// Paddle
const paddleWidth = 120;
const paddleHeight = 20;
const paddleSpeed = 8;
let paddleX = (canvas.width - paddleWidth) / 2;
let rightPressed = false;
let leftPressed = false;

// Balls
const balls = [];
const ballRadius = 12;
const baseBallSpeed = 4;
let spawnTimer = 0;
let spawnInterval = 90; // frames between spawns (~1.5s at 60fps)

// ---------- Input ----------
document.addEventListener('keydown', (e) => {
    if (e.key === 'Right' || e.key === 'ArrowRight') rightPressed = true;
    if (e.key === 'Left' || e.key === 'ArrowLeft') leftPressed = true;
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'Right' || e.key === 'ArrowRight') rightPressed = false;
    if (e.key === 'Left' || e.key === 'ArrowLeft') leftPressed = false;
});

canvas.addEventListener('mousemove', (e) => {
    if (!gameActive) return;
    const rect = canvas.getBoundingClientRect();
    let mouseX = e.clientX - rect.left;
    paddleX = mouseX - paddleWidth / 2;
    if (paddleX < 0) paddleX = 0;
    if (paddleX + paddleWidth > canvas.width) paddleX = canvas.width - paddleWidth;
});

// ---------- Game logic ----------
function spawnBall() {
    const isBomb = Math.random() < 0.25; // 25% chance a bomb drops
    const x = Math.random() * (canvas.width - ballRadius * 2) + ballRadius;
    const speed = baseBallSpeed + Math.random() * 2 + score * 0.02; // speeds up over time
    balls.push({
        x,
        y: -ballRadius,
        radius: ballRadius,
        speed,
        isBomb,
        color: isBomb ? '#e94560' : '#4ecca3'
    });
}

function update() {
    if (!gameActive) return;

    // Move paddle via keyboard
    if (rightPressed && paddleX + paddleWidth < canvas.width) {
        paddleX += paddleSpeed;
    }
    if (leftPressed && paddleX > 0) {
        paddleX -= paddleSpeed;
    }

    // Spawn new balls/bombs
    spawnTimer++;
    if (spawnTimer >= spawnInterval) {
        spawnBall();
        spawnTimer = 0;
        spawnInterval = Math.max(40, 90 - Math.floor(score / 50) * 10);
    }

    // Update balls
    for (let i = balls.length - 1; i >= 0; i--) {
        const ball = balls[i];
        ball.y += ball.speed;

        // Collision with paddle
        const hitPaddle =
            ball.y + ball.radius > canvas.height - paddleHeight &&
            ball.x > paddleX &&
            ball.x < paddleX + paddleWidth;

        if (hitPaddle) {
            if (ball.isBomb) {
                lives--;
                livesEl.textContent = lives;
                if (lives <= 0) {
                    gameOver();
                }
            } else {
                score += 10;
                scoreEl.textContent = score;
            }
            balls.splice(i, 1);
            continue;
        }

        // Ball fell off the bottom (missed) — remove it, no penalty
        if (ball.y - ball.radius > canvas.height) {
            balls.splice(i, 1);
        }
    }

    draw();
    animationId = requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw paddle
    ctx.fillStyle = '#4ecca3';
    ctx.shadowColor = 'rgba(78, 204, 163, 0.6)';
    ctx.shadowBlur = 15;
    ctx.fillRect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.shadowBlur = 0;

    // Draw balls / bombs
    balls.forEach((ball) => {
        ctx.beginPath();
        ctx.fillStyle = ball.color;
        ctx.shadowColor = ball.color;
        ctx.shadowBlur = 15;
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    });
}

function gameOver() {
    gameActive = false;
    cancelAnimationFrame(animationId);
    finalScoreEl.textContent = `Final Score: ${score}`;
    gameOverEl.classList.remove('hidden');
}

function resetGame() {
    score = 0;
    lives = 3;
    scoreEl.textContent = score;
    livesEl.textContent = lives;
    balls.length = 0;
    spawnTimer = 0;
    spawnInterval = 90;
    paddleX = (canvas.width - paddleWidth) / 2;
    gameOverEl.classList.add('hidden');
    startGame();
}

function startGame() {
    startScreenEl.classList.add('hidden');
    gameActive = true;
    update();
}

// Initial draw before game starts
draw();
