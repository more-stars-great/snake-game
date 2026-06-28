// 食物：多种类型 + 限时（颜色取自 Themes）
const Food = {
    GRID: 20,

    TYPES: {
        normal: { score: 10, lifetime: Infinity },
        golden: { score: 30, lifetime: 10000 },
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
        const t = Themes.get();
        const base = food.type === 'golden' ? t.foodGolden : t.foodNormal;
        const fx = food.x * C + C / 2;
        const fy = food.y * C + C / 2;

        let colors = base;
        let radius = C / 2 - 2;

        if (food.type === 'golden') {
            const elapsed = Date.now() - food.spawnTime;
            const pulse = Math.sin(elapsed / 200) * 0.15 + 0.85;
            radius *= pulse;
            // 临近过期变红
            if (elapsed > this.TYPES.golden.lifetime - 3000) {
                colors = t.foodExpired;
            }
        }

        const grad = ctx.createRadialGradient(fx, fy, 2, fx, fy, C / 2);
        grad.addColorStop(0, colors[0]);
        grad.addColorStop(1, colors[1]);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fx, fy, radius, 0, Math.PI * 2);
        ctx.fill();
    },
};