// 食物：多种类型 + 限时
const Food = {
    GRID: 20,

    // 类型定义：颜色渐变、分数、存活时间（ms，Infinity = 永不过期）
    TYPES: {
        normal: { score: 10, lifetime: Infinity, c1: '#fb7185', c2: '#be123c' },
        golden: { score: 30, lifetime: 10000,   c1: '#fde047', c2: '#ca8a04' },
    },

    spawn(occupied, type = 'normal') {
        let x, y, ok;
        do {
            x = Math.floor(Math.random() * this.GRID);
            y = Math.floor(Math.random() * this.GRID);
            ok = !occupied.some(s => s.x === x && s.y === y)
              && !Obstacles.isBlocked(x, y);
        } while (!ok);
        return { x, y, type, spawnTime: Date.now() };
    },

    isExpired(food) {
        const lifetime = this.TYPES[food.type].lifetime;
        if (!isFinite(lifetime)) return false;
        return Date.now() - food.spawnTime > lifetime;
    },

    scoreFor(food) {
        return this.TYPES[food.type].score;
    },

    draw(ctx, food) {
        const C = Snake.CELL;
        const t = this.TYPES[food.type];
        const fx = food.x * C + C / 2;
        const fy = food.y * C + C / 2;

        // 金色食物带闪烁效果（基于时间）
        let radius = C / 2 - 2;
        let pulse = 0;
        if (food.type === 'golden') {
            const elapsed = Date.now() - food.spawnTime;
            pulse = Math.sin(elapsed / 200) * 0.15 + 0.85;
            radius *= pulse;
            // 临近过期变红
            if (elapsed > t.lifetime - 3000) {
                t.c1 = '#fca5a5';
                t.c2 = '#dc2626';
            }
        }

        const grad = ctx.createRadialGradient(fx, fy, 2, fx, fy, C / 2);
        grad.addColorStop(0, t.c1);
        grad.addColorStop(1, t.c2);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fx, fy, radius, 0, Math.PI * 2);
        ctx.fill();
    },
};