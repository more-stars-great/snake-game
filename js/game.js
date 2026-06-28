// 游戏：状态机（重置/移动/暂停/结束）
const Game = {
    GRID: 20,
    TICK_MS: 110,

    state: null,   // { snake, dir, nextDir, food, score, alive, paused, timer }

    init(canvas) {
        Snake.CELL = canvas.width / this.GRID;
        Food.GRID = this.GRID;
        this.state = {
            snake: Snake.create(),
            dir: { x: 1, y: 0 },
            nextDir: { x: 1, y: 0 },
            food: null,
            score: 0,
            alive: true,
            paused: false,
            timer: null,
        };
    },

    reset() {
        const s = this.state;
        s.snake = Snake.create();
        s.dir = { x: 1, y: 0 };
        s.nextDir = { x: 1, y: 0 };
        s.food = Food.spawn(s.snake);
        s.score = 0;
        s.alive = true;
        s.paused = false;
        if (s.timer) { clearInterval(s.timer); s.timer = null; }
    },

    start(ctx, onScoreChange, onGameOver) {
        this.reset();
        this._render(ctx);
        this.state.timer = setInterval(() => this._tick(ctx, onScoreChange, onGameOver), this.TICK_MS);
    },

    togglePause() {
        const s = this.state;
        if (!s.alive) return false;
        s.paused = !s.paused;
        return s.paused;
    },

    tryChangeDir(nd) {
        const s = this.state;
        // 不能 180 度反向
        if (nd.x === -s.dir.x && nd.y === -s.dir.y) return;
        s.nextDir = nd;
    },

    _tick(ctx, onScoreChange, onGameOver) {
        const s = this.state;
        if (!s.alive || s.paused) return;
        s.dir = s.nextDir;
        const head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };

        // 撞墙
        if (head.x < 0 || head.x >= this.GRID || head.y < 0 || head.y >= this.GRID) {
            return this._gameOver(onGameOver);
        }
        // 撞自己
        if (s.snake.some(seg => seg.x === head.x && seg.y === head.y)) {
            return this._gameOver(onGameOver);
        }

        s.snake.unshift(head);

        if (head.x === s.food.x && head.y === s.food.y) {
            s.score += 10;
            s.food = Food.spawn(s.snake);
            onScoreChange && onScoreChange(s.score);
        } else {
            s.snake.pop();
        }

        this._render(ctx);
    },

    _render(ctx) {
        const s = this.state;
        // 背景
        ctx.fillStyle = '#0f0f1a';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // 网格
        const C = Snake.CELL;
        ctx.strokeStyle = '#1a1a2a';
        ctx.lineWidth = 1;
        for (let i = 1; i < this.GRID; i++) {
            ctx.beginPath();
            ctx.moveTo(i * C, 0);
            ctx.lineTo(i * C, ctx.canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * C);
            ctx.lineTo(ctx.canvas.width, i * C);
            ctx.stroke();
        }

        Food.draw(ctx, s.food);
        Snake.draw(ctx, s.snake, s.dir);
    },

    _gameOver(onGameOver) {
        const s = this.state;
        s.alive = false;
        if (s.timer) { clearInterval(s.timer); s.timer = null; }
        onGameOver && onGameOver(s.score);
    },
};