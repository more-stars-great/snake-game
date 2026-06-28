// 游戏：状态机（重置/移动/暂停/结束 + 难度/道具/无墙 + 特效/音效 + 成就追踪）
const Game = {
    GRID: 20,
    BASE_TICK_MS: 110,
    MIN_TICK_FACTOR: 0.5,
    SPEEDUP_PER_FOODS: 5,
    FOOD_EATEN_BEFORE_GOLDEN: 3,
    GOLDEN_CHANCE: 0.12,

    state: null,
    callbacks: null,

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
            goldenEaten: 0,
            shieldUsed: 0,
            ghostUsed: 0,
            noWalls: false,
            score: 0,
            alive: true,
            paused: false,
            timer: null,
            tickMs: this.BASE_TICK_MS,
            lastFrameTime: 0,
        };
        this.callbacks = callbacks;
        this._canvas = canvas;
        this._animationLoop = null;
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
        if (this.state.effects.slow > 0) ms *= 1.6;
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
        s.goldenEaten = 0;
        s.shieldUsed = 0;
        s.ghostUsed = 0;
        s.score = 0;
        s.alive = true;
        s.paused = false;
        if (s.timer) { clearInterval(s.timer); s.timer = null; }
        Effects.clear();
    },

    start(ctx, onScoreChange, onGameOver) {
        this.callbacks = {
            onScore: onScoreChange,
            onGameOver,
            onEffectChange: this.callbacks && this.callbacks.onEffectChange,
            onAchievement: this.callbacks && this.callbacks.onAchievement,
            onShake: this.callbacks && this.callbacks.onShake,
        };
        this.reset();
        this._render();
        this.restartTimer();
        this._startAnimationLoop();
    },

    hasSave() {
        return Storage.load() !== null;
    },

    /**
     * 从存档恢复（继续上次游戏）
     */
    resume() {
        const saved = Storage.load();
        if (!saved) return false;
        const s = this.state;
        Obstacles.set(saved.map || 'empty');
        s.snake = saved.snake;
        s.dir = saved.dir;
        s.nextDir = saved.nextDir;
        s.food = saved.food;
        s.powerup = saved.powerup;
        s.effects = saved.effects || { shield: 0, slow: 0, ghost: 0 };
        s.foodEaten = saved.foodEaten || 0;
        s.goldenEaten = saved.goldenEaten || 0;
        s.shieldUsed = saved.shieldUsed || 0;
        s.ghostUsed = saved.ghostUsed || 0;
        s.score = saved.score || 0;
        s.noWalls = !!saved.noWalls;
        s.alive = true;
        s.paused = false;
        Storage.clearSave();
        this._render();
        this.restartTimer();
        return true;
    },

    /**
     * 暂停并保存（下次可恢复）
     */
    pauseAndSave() {
        const s = this.state;
        if (!s.alive) return false;
        Storage.save(s);
        s.paused = true;
        s.alive = false;
        if (s.timer) { clearInterval(s.timer); s.timer = null; }
        return true;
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
        const canGolden = s.foodEaten >= this.FOOD_EATEN_BEFORE_GOLDEN;
        const type = (canGolden && Math.random() < this.GOLDEN_CHANCE) ? 'golden' : 'normal';
        return Food.spawn(occupied, type);
    },

    _checkAchievements() {
        const s = this.state;
        if (!this.callbacks.onAchievement) return;
        Achievements.check({
            score: s.score,
            foodEaten: s.foodEaten,
            goldenEaten: s.goldenEaten,
            shieldUsed: s.shieldUsed,
            ghostUsed: s.ghostUsed,
            length: s.snake.length,
        }, this.callbacks.onAchievement);
    },

    _tick() {
        const s = this.state;
        if (!s.alive || s.paused) return;

        const now = Date.now();
        const lastUpdate = s._lastEffectUpdate || now;
        const dt = now - lastUpdate;
        s._lastEffectUpdate = now;
        for (const k of ['shield', 'slow', 'ghost']) {
            if (s.effects[k] > 0) {
                s.effects[k] = Math.max(0, s.effects[k] - dt);
            }
        }

        if (s.food && Food.isExpired(s.food)) {
            s.food = this._spawnFood();
        }

        s.dir = s.nextDir;
        let head = { x: s.snake[0].x + s.dir.x, y: s.snake[0].y + s.dir.y };

        if (s.noWalls) {
            head.x = (head.x + this.GRID) % this.GRID;
            head.y = (head.y + this.GRID) % this.GRID;
        } else {
            if (head.x < 0 || head.x >= this.GRID || head.y < 0 || head.y >= this.GRID) {
                return this._handleDeath('撞墙');
            }
        }

        if (Obstacles.isBlocked(head.x, head.y)) {
            if (s.effects.shield > 0) {
                s.effects.shield = 0;
                s.shieldUsed++;
                this._emitEffects();
                this._emitShieldParticles();
                s.dir = { x: -s.dir.x, y: -s.dir.y };
                s.nextDir = s.dir;
                this._checkAchievements();
                return;
            }
            return this._handleDeath('撞到障碍');
        }

        const hitSelf = s.snake.some(seg => seg.x === head.x && seg.y === head.y);
        if (hitSelf && s.effects.ghost <= 0) {
            if (s.effects.shield > 0) {
                s.effects.shield = 0;
                s.shieldUsed++;
                this._emitEffects();
                this._emitShieldParticles();
                s.dir = { x: -s.dir.x, y: -s.dir.y };
                s.nextDir = s.dir;
                this._checkAchievements();
                return;
            }
            return this._handleDeath('撞到自己');
        }

        if (hitSelf && s.effects.ghost > 0) {
            s.ghostUsed++;
            this._checkAchievements();
        }

        s.snake.unshift(head);

        if (head.x === s.food.x && head.y === s.food.y) {
            s.score += Food.scoreFor(s.food);
            s.foodEaten++;
            if (s.food.type === 'golden') s.goldenEaten++;
            this._emitFoodParticles(s.food);
            this._playEatSound(s.food);
            this.callbacks.onScore && this.callbacks.onScore(s.score);
            s.food = this._spawnFood();
            if (!s.powerup) {
                s.powerup = Powerups.maybeSpawn([...s.snake, s.food, ...Obstacles.cells]);
            }
            this.restartTimer();
            this._checkAchievements();
        } else {
            s.snake.pop();
        }

        if (s.powerup && head.x === s.powerup.x && head.y === s.powerup.y) {
            const t = s.powerup.type;
            s.effects[t] = Powerups.TYPES[t].duration;
            this._emitPowerupParticles(s.powerup);
            Audio.playPowerup();
            s.powerup = null;
            this._emitEffects();
            this.restartTimer();
        }
    },

    _emitFoodParticles(food) {
        const C = Snake.CELL;
        const x = food.x * C + C / 2;
        const y = food.y * C + C / 2;
        const t = Themes.get();
        const colors = food.type === 'golden' ? t.foodGolden : t.foodNormal;
        Effects.emit(x, y, food.type === 'golden' ? 18 : 10, colors, 110);
    },

    _emitPowerupParticles(p) {
        const C = Snake.CELL;
        const x = p.x * C + C / 2;
        const y = p.y * C + C / 2;
        const colors = {
            shield: ['#60a5fa', '#93c5fd', '#dbeafe'],
            slow: ['#a78bfa', '#c4b5fd', '#ede9fe'],
            ghost: ['#34d399', '#6ee7b7', '#d1fae5'],
        };
        Effects.emit(x, y, 14, colors[p.type] || '#fff', 100);
    },

    _emitShieldParticles() {
        const C = Snake.CELL;
        const head = this.state.snake[0];
        Effects.emit(head.x * C + C / 2, head.y * C + C / 2, 16, '#60a5fa', 130);
    },

    _emitDeathParticles() {
        const C = Snake.CELL;
        const t = Themes.get();
        for (const seg of this.state.snake) {
            Effects.emit(seg.x * C + C / 2, seg.y * C + C / 2, 4, t.snakeBody, 80);
        }
    },

    _playEatSound(food) {
        if (food.type === 'golden') Audio.playGoldenEat();
        else Audio.playEat();
    },

    _emitEffects() {
        this.callbacks.onEffectChange && this.callbacks.onEffectChange(this.state.effects);
    },

    _handleDeath(reason) {
        const s = this.state;
        s.alive = false;
        if (s.timer) { clearInterval(s.timer); s.timer = null; }
        this._emitDeathParticles();
        Audio.playDie();
        if (this.callbacks.onShake) this.callbacks.onShake();
        // 记录统计
        Storage.recordGame({
            score: s.score,
            length: s.snake.length,
            foodEaten: s.foodEaten,
        });
        this.callbacks.onGameOver && this.callbacks.onGameOver(s.score, reason);
    },

    _startAnimationLoop() {
        if (this._animationLoop) cancelAnimationFrame(this._animationLoop);
        const loop = (t) => {
            this._animationLoop = requestAnimationFrame(loop);
            const s = this.state;
            if (!s) return;
            const lastT = s.lastFrameTime || t;
            const dt = Math.min(0.1, (t - lastT) / 1000);
            s.lastFrameTime = t;
            Effects.update(dt);
            this._render();
        };
        this._animationLoop = requestAnimationFrame(loop);
    },

    _render() {
        const s = this.state;
        if (!s || !this._canvas) return;
        const ctx = this._canvas.getContext('2d');
        const t = Themes.get();

        ctx.fillStyle = t.bgCanvas;
        ctx.fillRect(0, 0, this._canvas.width, this._canvas.height);

        const C = Snake.CELL;
        ctx.strokeStyle = t.grid;
        ctx.lineWidth = 1;
        for (let i = 1; i < this.GRID; i++) {
            ctx.beginPath();
            ctx.moveTo(i * C, 0);
            ctx.lineTo(i * C, this._canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * C);
            ctx.lineTo(this._canvas.width, i * C);
            ctx.stroke();
        }

        Obstacles.draw(ctx);

        if (s.food) Food.draw(ctx, s.food);
        if (s.powerup) Powerups.draw(ctx, s.powerup);
        Snake.draw(ctx, s.snake, s.dir, s.effects);

        Powerups.drawEffectsHUD(ctx, s.effects);

        Effects.draw(ctx);
    },
};