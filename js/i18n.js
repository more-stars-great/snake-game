// i18n：中英文
const I18n = {
    current: 'zh',

    dict: {
        zh: {
            title: '贪吃蛇',
            score: '得分',
            best: '最高分',
            ready: '准备好了吗？',
            readyMsg: '使用方向键、WASD 或移动端滑动控制蛇',
            start: '开始游戏',
            continue: '继续',
            pause: '已暂停',
            pauseMsg: '按 Space 继续',
            gameOver: '游戏结束',
            finalScore: '最终得分',
            retry: '再来一局',
            stats: '统计',
            back: '返回',
            map: '地图',
            walls: '无墙',
            theme: '主题',
            sound: '音效',
            bgm: 'BGM',
            language: '语言',
            on: '开',
            off: '关',
            dark: '暗', light: '亮', neon: '霓虹',
            empty: '空地', cross: '十字', honeycomb: '蜂窝',
            help: '↑↓←→ / WASD 控制 · 移动端滑动 · Space 暂停',
            achievementUnlocked: '成就解锁',
            gamesPlayed: '游戏场次',
            highestScore: '最高分',
            averageScore: '平均分',
            totalFood: '总吃食物',
            progress: '成就进度',
            achievements: '成就',
            recentGames: '最近 10 局',
            noRecords: '暂无记录',
            reasonWall: '撞墙', reasonObstacle: '撞到障碍', reasonSelf: '撞到自己',
            resumeLastGame: '继续上次',
            reason: '原因',
        },
        en: {
            title: 'Snake',
            score: 'Score',
            best: 'Best',
            ready: 'Ready?',
            readyMsg: 'Use arrow keys, WASD, or swipe to control',
            start: 'Start',
            continue: 'Continue',
            pause: 'Paused',
            pauseMsg: 'Press Space to continue',
            gameOver: 'Game Over',
            finalScore: 'Final Score',
            retry: 'Play Again',
            stats: 'Stats',
            back: 'Back',
            map: 'Map',
            walls: 'No Walls',
            theme: 'Theme',
            sound: 'Sound',
            bgm: 'BGM',
            language: 'Language',
            on: 'On',
            off: 'Off',
            dark: 'Dark', light: 'Light', neon: 'Neon',
            empty: 'Empty', cross: 'Cross', honeycomb: 'Honeycomb',
            help: '↑↓←→ / WASD · swipe · Space to pause',
            achievementUnlocked: 'Achievement Unlocked',
            gamesPlayed: 'Games Played',
            highestScore: 'Best',
            averageScore: 'Average',
            totalFood: 'Total Food',
            progress: 'Achievements',
            achievements: 'Achievements',
            recentGames: 'Recent 10 Games',
            noRecords: 'No records',
            reasonWall: 'wall', reasonObstacle: 'obstacle', reasonSelf: 'self',
            resumeLastGame: 'Resume Last',
            reason: 'Reason',
        },
    },

    init() {
        const saved = localStorage.getItem('snake-lang');
        if (saved && this.dict[saved]) {
            this.current = saved;
        } else {
            this.current = (navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en';
        }
    },

    set(lang) {
        if (!this.dict[lang]) return;
        this.current = lang;
        localStorage.setItem('snake-lang', lang);
    },

    t(key) {
        return (this.dict[this.current] && this.dict[this.current][key])
            || (this.dict.zh && this.dict.zh[key])
            || key;
    },

    applyAll() {
        // 给所有带 data-i18n 的元素更新文本
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.textContent = this.t(key);
        });
    },
};