// 本地存储：最高分 / 成就 / 统计
const Storage = {
    KEYS: {
        best: 'snake-best',
        achievements: 'snake-achievements',
        stats: 'snake-stats',
    },

    getBest() {
        return parseInt(localStorage.getItem(this.KEYS.best) || '0', 10);
    },

    setBest(score) {
        localStorage.setItem(this.KEYS.best, String(score));
    },

    getAchievements() {
        try {
            return JSON.parse(localStorage.getItem(this.KEYS.achievements) || '{}');
        } catch {
            return {};
        }
    },

    setAchievements(obj) {
        localStorage.setItem(this.KEYS.achievements, JSON.stringify(obj));
    },

    getStats() {
        try {
            const raw = JSON.parse(localStorage.getItem(this.KEYS.stats) || '{}');
            return {
                gamesPlayed: raw.gamesPlayed || 0,
                totalFood: raw.totalFood || 0,
                totalScore: raw.totalScore || 0,
                history: Array.isArray(raw.history) ? raw.history : [],
            };
        } catch {
            return { gamesPlayed: 0, totalFood: 0, totalScore: 0, history: [] };
        }
    },

    /**
     * 记录一局结束
     * @param {object} record - { score, length, foodEaten }
     */
    recordGame(record) {
        const stats = this.getStats();
        stats.gamesPlayed += 1;
        stats.totalScore += record.score || 0;
        stats.totalFood += record.foodEaten || 0;
        stats.history.unshift({
            score: record.score || 0,
            length: record.length || 0,
            foodEaten: record.foodEaten || 0,
            date: Date.now(),
        });
        stats.history = stats.history.slice(0, 10);
        localStorage.setItem(this.KEYS.stats, JSON.stringify(stats));
    },
};