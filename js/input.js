// 输入：键盘控制
const Input = {
    DIRS: {
        ArrowUp:    { x: 0, y: -1 }, w: { x: 0, y: -1 },
        ArrowDown:  { x: 0, y: 1 },  s: { x: 0, y: 1 },
        ArrowLeft:  { x: -1, y: 0 }, a: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },  d: { x: 1, y: 0 },
    },

    /**
     * 绑定键盘事件
     * @param {object} cb - { onDirection(dir), onPause(), onAny() }
     */
    bind(cb) {
        document.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.code === 'Space') {
                e.preventDefault();
                cb.onPause && cb.onPause();
                return;
            }
            const nd = this.DIRS[e.key] || this.DIRS[e.key.toLowerCase()];
            if (!nd) return;
            e.preventDefault();
            cb.onAny && cb.onAny();
            cb.onDirection && cb.onDirection(nd);
        });
    },
};