// 蛇：数据结构 + 渲染（颜色取自 Themes）
const Snake = {
    CELL: 20,

    create() {
        return [
            { x: 8, y: 10 },
            { x: 7, y: 10 },
            { x: 6, y: 10 },
        ];
    },

    draw(ctx, snake, dir, effects = {}) {
        const C = this.CELL;
        const t = Themes.get();
        const shielded = effects.shield > 0;
        const ghost = effects.ghost > 0;

        // 整体外发光（护盾时）
        if (shielded) {
            ctx.save();
            ctx.shadowColor = '#60a5fa';
            ctx.shadowBlur = 12;
            ctx.fillStyle = '#60a5fa';
            ctx.globalAlpha = 0.4;
            snake.forEach(seg => {
                roundRect(ctx, seg.x * C + 1, seg.y * C + 1, C - 2, C - 2, 4);
                ctx.fill();
            });
            ctx.restore();
        }

        snake.forEach((seg, i) => {
            const x = seg.x * C;
            const y = seg.y * C;
            const isHead = i === 0;
            ctx.fillStyle = isHead ? t.snakeHead : t.snakeBody;
            if (!isHead) {
                ctx.globalAlpha = 1 - (i / snake.length) * 0.5;
            }
            if (ghost) ctx.globalAlpha *= 0.5;
            roundRect(ctx, x + 1, y + 1, C - 2, C - 2, 4);
            ctx.fill();
            ctx.globalAlpha = 1;

            if (isHead) {
                ctx.fillStyle = t.bgCanvas;
                const ex = dir.x !== 0 ? dir.x * 4 : 0;
                const ey = dir.y !== 0 ? dir.y * 4 : 0;
                ctx.beginPath();
                ctx.arc(x + 7 + ex, y + 7 + ey, 1.8, 0, Math.PI * 2);
                ctx.arc(x + 13 + ex, y + 7 + ey, 1.8, 0, Math.PI * 2);
                ctx.fill();
            }
        });

        // 减速时蛇身边缘紫光
        if (effects.slow > 0) {
            ctx.save();
            ctx.shadowColor = '#a78bfa';
            ctx.shadowBlur = 8;
            ctx.strokeStyle = '#a78bfa';
            ctx.lineWidth = 1.5;
            ctx.globalAlpha = 0.6;
            snake.forEach(seg => {
                roundRect(ctx, seg.x * C + 1, seg.y * C + 1, C - 2, C - 2, 4);
                ctx.stroke();
            });
            ctx.restore();
        }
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