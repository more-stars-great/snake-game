// 输入：键盘 + 触摸滑动
const Input = {
    DIRS: {
        ArrowUp:    { x: 0, y: -1 }, w: { x: 0, y: -1 },
        ArrowDown:  { x: 0, y: 1 },  s: { x: 0, y: 1 },
        ArrowLeft:  { x: -1, y: 0 }, a: { x: -1, y: 0 },
        ArrowRight: { x: 1, y: 0 },  d: { x: 1, y: 0 },
    },

    SWIPE_THRESHOLD: 20,

    /**
     * 绑定键盘 + 触摸事件
     * @param {object} cb - { onDirection(dir), onPause(), onAny(), touchTarget? }
     */
    bind(cb) {
        // 键盘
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

        // 触摸
        const target = cb.touchTarget || document;
        let touchStart = null;

        target.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            touchStart = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
            };
        }, { passive: true });

        target.addEventListener('touchmove', (e) => {
            if (!touchStart || e.touches.length !== 1) return;
            const dx = e.touches[0].clientX - touchStart.x;
            const dy = e.touches[0].clientY - touchStart.y;
            if (Math.abs(dx) < this.SWIPE_THRESHOLD && Math.abs(dy) < this.SWIPE_THRESHOLD) return;
            e.preventDefault();
            let key;
            if (Math.abs(dx) > Math.abs(dy)) {
                key = dx > 0 ? 'ArrowRight' : 'ArrowLeft';
            } else {
                key = dy > 0 ? 'ArrowDown' : 'ArrowUp';
            }
            const nd = this.DIRS[key];
            if (nd) {
                cb.onAny && cb.onAny();
                cb.onDirection && cb.onDirection(nd);
            }
            touchStart = null; // 一次滑动只触发一次
        }, { passive: false });
    },
};