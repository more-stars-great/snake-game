// 障碍物：3 张内置地图
const Obstacles = {
    GRID: 20,

    maps: {
        // 空地
        empty: [],

        // 十字：水平 + 垂直中心线（留出角）
        cross: (() => {
            const cells = [];
            for (let i = 2; i <= 17; i++) cells.push({ x: i, y: 10 });
            for (let i = 2; i <= 17; i++) cells.push({ x: 10, y: i });
            // 中心留空（避免直接挡死出生点）
            cells.splice(cells.findIndex(c => c.x === 10 && c.y === 10), 1);
            return cells;
        })(),

        // 蜂窝：6 边形点阵
        honeycomb: (() => {
            const cells = [];
            const ring = (cx, cy) => {
                for (let dx = -1; dx <= 1; dx++) {
                    for (let dy = -1; dy <= 1; dy++) {
                        if (Math.abs(dx) + Math.abs(dy) === 1) {
                            cells.push({ x: cx + dx, y: cy + dy });
                        }
                    }
                }
            };
            ring(6, 6);
            ring(13, 6);
            ring(10, 10);
            ring(6, 13);
            ring(13, 13);
            return cells;
        })(),
    },

    current: 'empty',
    cells: [],

    set(name) {
        this.current = name;
        this.cells = this.maps[name] || [];
    },

    isBlocked(x, y) {
        return this.cells.some(c => c.x === x && c.y === y);
    },

    draw(ctx) {
        const C = Snake.CELL;
        ctx.fillStyle = '#3d3d55';
        ctx.strokeStyle = '#5d5d75';
        ctx.lineWidth = 1;
        for (const c of this.cells) {
            const px = c.x * C;
            const py = c.y * C;
            ctx.beginPath();
            ctx.arc(px + C / 2, py + C / 2, C / 2 - 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
    },
};