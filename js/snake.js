// 蛇：数据结构 + 渲染
const Snake = {
    CELL: 20,           // 每格像素（由 Game 注入）

    create() {
        return [
            { x: 8, y: 10 },
            { x: 7, y: 10 },
            { x: 6, y: 10 },
        ];
    },

    draw(ctx, snake, dir) {
        const C = this.CELL;
        snake.forEach((seg, i) => {
            const x = seg.x * C;
            const y = seg.y * C;
            const isHead = i === 0;
            ctx.fillStyle = isHead ? '#4ade80' : '#22c55e';
            if (!isHead) {
                ctx.globalAlpha = 1 - (i / snake.length) * 0.5;
            }
            roundRect(ctx, x + 1, y + 1, C - 2, C - 2, 4);
            ctx.fill();
            ctx.globalAlpha = 1;

            if (isHead) {
                ctx.fillStyle = '#0f0f1a';
                const ex = dir.x !== 0 ? dir.x * 4 : 0;
                const ey = dir.y !== 0 ? dir.y * 4 : 0;
                ctx.beginPath();
                ctx.arc(x + 7 + ex, y + 7 + ey, 1.8, 0, Math.PI * 2);
                ctx.arc(x + 13 + ex, y + 7 + ey, 1.8, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    },
};

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}