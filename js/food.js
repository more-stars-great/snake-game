// 食物：生成 + 渲染
const Food = {
    GRID: 20,           // 网格大小（由 Game 注入）

    spawn(occupied) {
        let x, y, ok;
        do {
            x = Math.floor(Math.random() * this.GRID);
            y = Math.floor(Math.random() * this.GRID);
            ok = !occupied.some(s => s.x === x && s.y === y);
        } while (!ok);
        return { x, y };
    },

    draw(ctx, food) {
        const C = Snake.CELL;
        const fx = food.x * C + C / 2;
        const fy = food.y * C + C / 2;
        const grad = ctx.createRadialGradient(fx, fy, 2, fx, fy, C / 2);
        grad.addColorStop(0, '#fb7185');
        grad.addColorStop(1, '#be123c');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fx, fy, C / 2 - 2, 0, Math.PI * 2);
        ctx.fill();
    },
};