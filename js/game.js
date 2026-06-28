// 游戏：状态机（重置/移动/暂停/结束 + 难度/道具/无墙）
const Game = {
    GRID: 20,
    BASE_TICK_MS: 110,
    MIN_TICK_FACTOR: 0.5,      // 最快加速到 50%
    SPEEDUP_PER_FOODS: 5,      // 每吃 5 个食物加速 5%
    FOOD_EATEN_BEFORE_GOLDEN: 3, // 至少吃 N 个普通才出金色
    GOLDEN_CHANCE: 0.12,        // 普通食物被金色替代的概率

    state: null,
    callbacks: null,            // { onScore, onGameOver, onEffectChange }

    init(canvas, callbacks = {}) {
        Snake.CELL = canvas.width / this.GRID;
        Food.GRID = this.GRID;
        Obstacles.GRID = this.GRID;
        Powerups.GRID = this.GRID;
        Obstacles.set('empty');
        this.state = {
            snake: Snake.create(),
            dir: { x: 1, y: 0 },
            nextDir: { x: 1, y: 0 },
            food: null,
            powerup: null,
            effects: { shield: 0, slow: 0, ghost: 0 },
            foodEaten: 0,
            noWalls: false,
            score: 0,
            alive: true,
            paused: false,
            timer: null,
            tickMs: this.BASE_TICK_MS,
        };
        this.callbacks = callbacks;
    },

    setMap(name) {
        Obstacles.set(name);
    },

    setNoWalls(enabled) {
        this.state.noWalls = !!enabled;
    },

    computeTickMs() {
        const speedups = Math.floor(this.state.foodEaten / this.SPEEDUP_PER_FOODS);
        const factor = Math.max(this.MIN_TICK_FACTOR, 1 - speedups * 0.05);
        let ms = this.BASE_TICK_MS * factor;
        if (this.state.effects.slow > 0) ms *= 1.6; // 减速期间再慢 60%
        return ms;
    },

    restartTimer() {
        const s = this.state;
        if (s.timer) clearInterval(s.timer);
        s.tickMs = this.computeTickMs();
        s.timer = setInterval(() => this._tick(), s.tickMs);
    },

    reset() {
        const s = this.state;
        s.snake = Snake.create();
        s.dir = { x: 1, y: 0 };
        s.nextDir = { x: 1, y: 0 };
        s.food = this._spawnFood();
        s.powerup = null;
        s.effects = { shield: 0, slow: 0, ghost: 0 };
        s.foodEaten = 0;
        s.score = 0;
        s.alive = true;
        s.paused = false;
        if (s.timer) { clearInterval(s.timer); s.timer = null; }
    },

    start(ctx, onScoreChange, onGameOver) {
        // 兼容旧 API：把回调注册到 internal callbacks
        this.callbacks = {
            onScore: onScoreChange,
            onGameOver,
            onEffectChange: this.callbacks && this.callbacks.onEffectChange,
        };
        this.reset();
        this._render(ctx);
        this.restartTimer();
    },

    togglePause() {
        const s = this.state;
        if (!s.alive) return false;
        s.paused = !s.paused;
        return s.paused;
    },

    tryChangeDir(nd) {
        const s = this.state;
        if (nd.x === -s.dir.x && nd.y === -s.dir.y) return;
        s.nextDir = nd;
    },

    _spawnFood() {
        const s = this.state;
        const occupied = [...s.snake, ...Obstacles.cells];
        // 至少吃 N 个后才出金色
        const canGolden = s.foodEaten >= this.FOOD_EATEN_BEFORE_GOLDEN;
        const type = (canGolden && Math.random() < this.GOLDEN_CHANCE) ? 'golden' : 'normal';
        return Food.spawn(occupied, type);
    },

    _tick() {
        const s = this.state;
        if (!s.alive || s.paused) return;

        // 效果计时
        const now = Date.now();
        const lastUpdate = s._lastEffectUpdate || now;
        const dt = now - lastUpdate;
        s._lastEffectUpdate = now;
        for (const k of ['shield', 'slow', 'ghost']) {
            if (s.effects[k] > 0) {
                s.effects[k] = Math.max(0, s.effects[k] - dt);
            }
        }

        // 食物过期处理
        if (s.food && Food.isExpired(s.food)) {
            s.food = this._spawnFood();
        }

        s.dir = s.nextDir;
        let head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };

        // 无墙模式：穿屏
        if (s.noWalls) {
            head.x = (head.x + this.GRID) % this.GRID;
            head.y = (head.y + this.GRID) % this.GRID;
        } else {
            if (head.x < 0 || head.x >= this.GRID || head.y < 0 || head.y >= this.GRID) {
                return this._handleDeath('撞墙');
            }
        }

        // 障碍物
        if (Obstacles.isBlocked(head.x, head.y)) {
            if (s.effects.shield > 0) {
                s.effects.shield = 0;
                this._emitEffects();
                // 反弹：方向反转
                s.dir = { x: -s.dir.x, y: -s.dir.y };
                s.nextDir = s.dir;
                return this._renderAll();
            }
            return this._handleDeath('撞到障碍');
        }

        // 撞自己
        if (s.snake.some(seg => seg.x === head.x && seg.y === head.y)) {
            if (s.effects.ghost > 0) {
                // 穿透：保留头，继续
            } else if (s.effects.shield > 0) {
                s.effects.shield = 0;
                this._emitEffects();
                s.dir = { x: -s.dir.x, y: -s.dir.y };
                s.nextDir = s.dir;
                return this._renderAll();
            } else {
                return this._handleDeath('撞到自己');
            }
        }

        s.snake.unshift(head);

        // 吃食物
        if (head.x === s.food.x && head.y === s.food.y) {
            s.score += Food.scoreFor(s.food);
            s.foodEaten++;
            this.callbacks.onScore && this.callbacks.onScore(s.score);
            s.food = this._spawnFood();
            // 尝试刷道具
            if (!s.powerup) {
                s.powerup = Powerups.maybeSpawn([...s.snake, s.food, ...Obstacles.cells]);
            }
            // 重启计时器（速度变了）
            this.restartTimer();
        } else {
            s.snake.pop();
        }

        // 吃道具
        if (s.powerup && head.x === s.powerup.x && head.y === s.powerup.y) {
            const t = s.powerup.type;
            s.effects[t] = Powerups.TYPES[t].duration;
            s.powerup = null;
            this._emitEffects();
            this.restartTimer(); // slow 会改变间隔
        }

        this._renderAll();
    },

    _emitEffects() {
        this.callbacks.onEffectChange && this.callbacks.onEffectChange(this.state.effects);
    },

    _handleDeath(reason) {
        const s = this.state;
        s.alive = false;
        if (s.timer) { clearInterval(s.timer); s.timer = null; }
        // 死亡原因通过 gameOver 回调传出：扩展回调参数
        this.callbacks.onGameOver && this.callbacks.onGameOver(s.score, reason);
    },

    _renderAll() {
        // 调度到下一个帧（如果当前 tick 来自 setInterval 之外）
        if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(() => this._render());
        } else {
            this._render();
        }
    },

    _render() {
        const s = this.state;
        if (!s) return;
        const canvas = this._canvas;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        // 背景
        ctx.fillStyle = '#0f0f1a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 网格
        const C = Snake.CELL;
        ctx.strokeStyle = '#1a1a2a';
        ctx.lineWidth = 1;
        for (let i = 1; i < this.GRID; i++) {
            ctx.beginPath();
            ctx.moveTo(i * C, 0);
            ctx.lineTo(i * C, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * C);
            ctx.lineTo(canvas.width, i * C);
            ctx.stroke();
        }

        Obstacles.draw(ctx);

        if (s.food) Food.draw(ctx, s.food);
        if (s.powerup) Powerups.draw(ctx, s.powerup);
        Snake.draw(ctx, s.snake, s.dir, s.effects);

        // HUD 上的道具效果
        Powerups.drawEffectsHUD(ctx, s.effects);
    },

    setCanvas(canvas) {
        this._canvas = canvas;
    },
};