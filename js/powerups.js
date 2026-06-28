// 道具：3 种（护盾/减速/穿透）
const Powerups = {
    GRID: 20,

    // 类型：图标、效果持续时间（ms）、颜色
    TYPES: {
        shield: { duration: 12000, color: '#60a5fa', icon: '🛡' },
        slow:   { duration: 8000,  color: '#a78bfa', icon: '🐢' },
        ghost:  { duration: 8000,  color: '#34d399', icon: '👻' },
    },

    // 吃 1 个普通食物后有 12% 概率刷道具
    SPAWN_CHANCE: 0.12,

    maybeSpawn(occupied) {
        if (Math.random() > this.SPAWN_CHANCE) return null;
        const types = Object.keys(this.TYPES);
        const type = types[Math.floor(Math.random() * types.length)];
        let x, y, ok;
        do {
            x = Math.floor(Math.random() * this.GRID);
            y = Math.floor(Math.random() * this.GRID);
            ok = !occupied.some(s => s.x === x && s.y === y)
              && !Obstacles.isBlocked(x, y);
        } while (!ok);
        return { x, y, type, spawnTime: Date.now() };
    },

    draw(ctx, p) {
        const C = Snake.CELL;
        const t = this.TYPES[p.type];
        const px = p.x * C + C / 2;
        const py = p.y * C + C / 2;

        // 半透明背景圆
        ctx.fillStyle = t.color + '33';
        ctx.beginPath();
        ctx.arc(px, py, C / 2 - 1, 0, Math.PI * 2);
        ctx.fill();

        // 图标
        ctx.font = `${C - 6}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(t.icon, px, py + 1);
    },

    drawEffectsHUD(ctx, effects) {
        // 在 HUD 区域外侧显示激活的道具
        const active = [];
        if (effects.shield > 0) active.push({ type: 'shield', remaining: effects.shield });
        if (effects.slow > 0) active.push({ type: 'slow', remaining: effects.slow });
        if (effects.ghost > 0) active.push({ type: 'ghost', remaining: effects.ghost });
        if (!active.length) return;

        ctx.font = '14px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        let x = 8;
        const y = 8;
        for (const e of active) {
            const t = this.TYPES[e.type];
            const sec = Math.ceil(e.remaining / 1000);
            ctx.fillStyle = t.color;
            ctx.fillText(`${t.icon}${sec}s`, x, y);
            x += 50;
        }
    },
};