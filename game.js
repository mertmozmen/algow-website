/* ========================================
   ALGOW — Flappy Star Mini Game
   ======================================== */

function initFlappyStar() {
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const scoreDisplay = document.getElementById('game-score');
    const startScreen = document.getElementById('game-start-screen');
    const overScreen = document.getElementById('game-over-screen');
    const finalScore = document.getElementById('final-score');
    const retryBtn = document.getElementById('btn-retry');

    // Canvas size
    const W = 480;
    const H = 640;
    canvas.width = W;
    canvas.height = H;

    // Game state
    let gameState = 'waiting'; // waiting, playing, over
    let score = 0;
    let frameCount = 0;
    let animationId = null;

    // Star (bird)
    const star = {
        x: W * 0.25,
        y: H / 2,
        vy: 0,
        size: 22,
        rotation: 0,
        trail: [],
    };

    // Pipes
    let pipes = [];
    const pipeWidth = 60;
    const pipeGap = 160;
    const pipeSpeed = 2.5;
    let pipeTimer = 0;
    const pipeInterval = 100;

    // Background stars
    const bgStars = [];
    for (let i = 0; i < 50; i++) {
        bgStars.push({
            x: Math.random() * W,
            y: Math.random() * H,
            size: Math.random() * 2 + 0.5,
            speed: Math.random() * 0.5 + 0.2,
            opacity: Math.random() * 0.5 + 0.3,
        });
    }

    // Physics
    const gravity = 0.35;
    const jumpForce = -7;
    const maxFallSpeed = 10;

    // Draw the 4-pointed star shape
    function drawStar(x, y, size, rotation, glowing) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        // Glow
        if (glowing) {
            ctx.shadowColor = '#ffe600';
            ctx.shadowBlur = 20;
        }

        // Create star path
        ctx.beginPath();
        const r = size;
        const cp = size * 0.1;

        ctx.moveTo(0, -r);
        ctx.bezierCurveTo(cp, -cp, cp, -cp, r, 0);
        ctx.bezierCurveTo(cp, cp, cp, cp, 0, r);
        ctx.bezierCurveTo(-cp, cp, -cp, cp, -r, 0);
        ctx.bezierCurveTo(-cp, -cp, -cp, -cp, 0, -r);
        ctx.closePath();

        // Gradient fill
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        grad.addColorStop(0, '#fff44f');
        grad.addColorStop(0.5, '#ffe600');
        grad.addColorStop(1, '#d4a017');
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.restore();
    }

    // Draw pipe
    function drawPipe(pipe) {
        const gradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + pipeWidth, 0);
        gradient.addColorStop(0, '#1a1a35');
        gradient.addColorStop(0.5, '#252550');
        gradient.addColorStop(1, '#1a1a35');

        // Top pipe
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(pipe.x, 0, pipeWidth, pipe.topH, [0, 0, 12, 12]);
        ctx.fill();

        // Top pipe border (neon)
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(pipe.x, 0, pipeWidth, pipe.topH, [0, 0, 12, 12]);
        ctx.stroke();

        // Top pipe cap
        ctx.fillStyle = '#7c3aed';
        ctx.shadowColor = '#7c3aed';
        ctx.shadowBlur = 10;
        ctx.fillRect(pipe.x - 4, pipe.topH - 6, pipeWidth + 8, 6);
        ctx.shadowBlur = 0;

        // Bottom pipe
        const bottomY = pipe.topH + pipeGap;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(pipe.x, bottomY, pipeWidth, H - bottomY, [12, 12, 0, 0]);
        ctx.fill();

        ctx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(pipe.x, bottomY, pipeWidth, H - bottomY, [12, 12, 0, 0]);
        ctx.stroke();

        // Bottom pipe cap
        ctx.fillStyle = '#00d4ff';
        ctx.shadowColor = '#00d4ff';
        ctx.shadowBlur = 10;
        ctx.fillRect(pipe.x - 4, bottomY, pipeWidth + 8, 6);
        ctx.shadowBlur = 0;
    }

    // Draw background
    function drawBackground() {
        // Dark gradient background
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, '#050510');
        bgGrad.addColorStop(0.5, '#0a0a1a');
        bgGrad.addColorStop(1, '#0f0f23');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Stars
        bgStars.forEach((s) => {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${s.opacity})`;
            ctx.fill();

            // Move stars
            if (gameState === 'playing') {
                s.x -= s.speed;
                if (s.x < 0) {
                    s.x = W;
                    s.y = Math.random() * H;
                }
            }
        });

        // Ground line
        ctx.strokeStyle = 'rgba(255, 230, 0, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, H - 2);
        ctx.lineTo(W, H - 2);
        ctx.stroke();
    }

    // Draw trail
    function drawTrail() {
        star.trail.forEach((t, i) => {
            const alpha = (i / star.trail.length) * 0.3;
            const size = (i / star.trail.length) * star.size * 0.6;
            ctx.beginPath();
            ctx.arc(t.x, t.y, size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 230, 0, ${alpha})`;
            ctx.fill();
        });
    }

    // Check collision
    function checkCollision() {
        const s = star;
        const hitboxSize = s.size * 0.7;

        // Ceiling and floor
        if (s.y - hitboxSize < 0 || s.y + hitboxSize > H) {
            return true;
        }

        // Pipes
        for (const pipe of pipes) {
            const inXRange = s.x + hitboxSize > pipe.x && s.x - hitboxSize < pipe.x + pipeWidth;
            if (inXRange) {
                if (s.y - hitboxSize < pipe.topH || s.y + hitboxSize > pipe.topH + pipeGap) {
                    return true;
                }
            }
        }

        return false;
    }

    // Jump
    function jump() {
        if (gameState === 'waiting') {
            gameState = 'playing';
            startScreen.style.display = 'none';
            scoreDisplay.style.display = 'block';
            star.vy = jumpForce;
        } else if (gameState === 'playing') {
            star.vy = jumpForce;
        }
    }

    // Game over
    function gameOver() {
        gameState = 'over';
        scoreDisplay.style.display = 'none';
        finalScore.textContent = score;
        overScreen.style.display = 'block';
    }

    // Reset game
    function resetGame() {
        star.y = H / 2;
        star.vy = 0;
        star.rotation = 0;
        star.trail = [];
        pipes = [];
        pipeTimer = 0;
        score = 0;
        frameCount = 0;
        scoreDisplay.textContent = '0';
        gameState = 'waiting';
        overScreen.style.display = 'none';
        startScreen.style.display = 'block';
        scoreDisplay.style.display = 'none';
    }

    // Main game loop
    function gameLoop() {
        frameCount++;

        drawBackground();

        if (gameState === 'playing') {
            // Physics
            star.vy += gravity;
            star.vy = Math.min(star.vy, maxFallSpeed);
            star.y += star.vy;

            // Rotation based on velocity
            star.rotation += 0.03;

            // Trail
            star.trail.push({ x: star.x, y: star.y });
            if (star.trail.length > 12) star.trail.shift();

            // Pipes
            pipeTimer++;
            if (pipeTimer >= pipeInterval) {
                pipeTimer = 0;
                const minTop = 80;
                const maxTop = H - pipeGap - 80;
                const topH = Math.random() * (maxTop - minTop) + minTop;
                pipes.push({ x: W, topH, scored: false });
            }

            pipes.forEach((pipe) => {
                pipe.x -= pipeSpeed;

                // Score
                if (!pipe.scored && pipe.x + pipeWidth < star.x) {
                    pipe.scored = true;
                    score++;
                    scoreDisplay.textContent = score;
                }
            });

            // Remove off-screen pipes
            pipes = pipes.filter((p) => p.x + pipeWidth > -10);

            // Collision
            if (checkCollision()) {
                gameOver();
            }
        } else if (gameState === 'waiting') {
            // Idle floating animation
            star.y = H / 2 + Math.sin(frameCount * 0.04) * 20;
            star.rotation = Math.sin(frameCount * 0.02) * 0.2;
        }

        // Draw pipes
        pipes.forEach(drawPipe);

        // Draw trail
        drawTrail();

        // Draw star
        drawStar(star.x, star.y, star.size, star.rotation, true);

        animationId = requestAnimationFrame(gameLoop);
    }

    // Event listeners
    canvas.addEventListener('click', jump);
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        jump();
    });

    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && document.getElementById('game-overlay').style.display !== 'none') {
            e.preventDefault();
            jump();
        }
    });

    retryBtn.addEventListener('click', resetGame);

    // Start the game loop
    if (animationId) cancelAnimationFrame(animationId);
    resetGame();
    gameLoop();
}
