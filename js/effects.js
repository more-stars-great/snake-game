// 特效：粒子系统
const Effects = {
    particles: [],

    /**
     * 发射粒子
     * @param {number} x - 中心 x（像素）
     * @param {number} y - 中心 y
     * @param {number} count - 粒子数
     * @param {string|string[]} colors - 颜色（数组则随机取）
     * @param {number} speed - 初始速度
     */
    emit(x, y, count = 10, colors = '#4ade80', speed = 100) {
        const palette = Array.isArray(colors) ? colors : [colors];
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
            const v = speed * (0.4 + Math.random() * 0.6);
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * v,
                vy: Math.sin(angle) * v,
                life: 1,
                decay: 0.015 + Math.random() * 0.02,
                size: 1.5 + Math.random() * 2,
                color: palette[Math.floor(Math.random() * palette.length)],
                gravity: 60,
            });
        }
    },

    update(dt) {
        // dt: 秒
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vx *= 0.92;
            p.vy *= 0.92;
            p.vy += p.gravity * dt;
            p.life -= p.decay;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
    },

    draw(ctx) {
        for (const p of this.particles) {
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    },

    clear() {
        this.particles.length = 0;
    },

    get active() {
        return this.particles.length > 0;
    },
};