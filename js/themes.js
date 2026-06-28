// 主题：dark / light / neon
// JS 主题色供 Canvas 使用；CSS 变量在 themes.css 里定义并保持同步
const Themes = {
    current: 'dark',

    palettes: {
        dark: {
            bgPage: ['#1e1e2e', '#2a2a3e'],
            bgCanvas: '#0f0f1a',
            grid: '#1a1a2a',
            text: '#eaeaea',
            textMuted: '#a0a0b0',
            textDim: '#6b6b80',
            kbdBg: '#2d2d44',
            kbdBorder: '#3d3d55',
            snakeHead: '#4ade80',
            snakeBody: '#22c55e',
            foodNormal: ['#fb7185', '#be123c'],
            foodGolden: ['#fde047', '#ca8a04'],
            foodExpired: ['#fca5a5', '#dc2626'],
            obstacle: '#3d3d55',
            obstacleBorder: '#5d5d75',
            accent1: '#4ade80',
            accent2: '#22d3ee',
        },
        light: {
            bgPage: ['#f3f4f6', '#e5e7eb'],
            bgCanvas: '#ffffff',
            grid: '#e5e7eb',
            text: '#1f2937',
            textMuted: '#6b7280',
            textDim: '#9ca3af',
            kbdBg: '#f3f4f6',
            kbdBorder: '#d1d5db',
            snakeHead: '#16a34a',
            snakeBody: '#15803d',
            foodNormal: ['#f43f5e', '#be123c'],
            foodGolden: ['#eab308', '#a16207'],
            foodExpired: ['#ef4444', '#991b1b'],
            obstacle: '#94a3b8',
            obstacleBorder: '#64748b',
            accent1: '#16a34a',
            accent2: '#0891b2',
        },
        neon: {
            bgPage: ['#0a0014', '#1a0033'],
            bgCanvas: '#000000',
            grid: '#1a0033',
            text: '#ffffff',
            textMuted: '#ff00ff',
            textDim: '#00ffff',
            kbdBg: '#1a0033',
            kbdBorder: '#ff00ff',
            snakeHead: '#00ffff',
            snakeBody: '#ff00ff',
            foodNormal: ['#ff0066', '#990033'],
            foodGolden: ['#ffff00', '#ff9900'],
            foodExpired: ['#ff3300', '#990000'],
            obstacle: '#3300ff',
            obstacleBorder: '#6600ff',
            accent1: '#00ffff',
            accent2: '#ff00ff',
        },
    },

    names: {
        dark: '暗色',
        light: '亮色',
        neon: '霓虹',
    },

    get() {
        return this.palettes[this.current];
    },

    set(name) {
        if (!this.palettes[name]) return;
        this.current = name;
        // 同步 CSS 变量
        const root = document.documentElement;
        const p = this.get();
        root.style.setProperty('--bg-page', `linear-gradient(135deg, ${p.bgPage[0]} 0%, ${p.bgPage[1]} 100%)`);
        root.style.setProperty('--bg-canvas', p.bgCanvas);
        root.style.setProperty('--grid', p.grid);
        root.style.setProperty('--text', p.text);
        root.style.setProperty('--text-muted', p.textMuted);
        root.style.setProperty('--text-dim', p.textDim);
        root.style.setProperty('--kbd-bg', p.kbdBg);
        root.style.setProperty('--kbd-border', p.kbdBorder);
        root.style.setProperty('--accent-1', p.accent1);
        root.style.setProperty('--accent-2', p.accent2);
    },
};