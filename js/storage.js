// 本地存储：最高分 / 成就 / 统计 / 存档 / 语言
const Storage = {
    KEYS: {
        best: 'snake-best',
        achievements: 'snake-achievements',
        stats: 'snake-stats',
        save: 'snake-save',
    },

    getBest() {
        return parseInt(localStorage.getItem(this.KEYS.best) || '0', 10);
    },
    setBest(score) {
        localStorage.setItem(this.KEYS.best, String(score));
    },

    getAchievements() {
        try { return JSON.parse(localStorage.getItem(this.KEYS.achievements) || '{}'); }
        catch { return {}; }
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

    /**
     * 保存当前游戏状态（暂停时调用）
     */
    save(state) {
        try {
            const data = {
                snake: state.snake,
                dir: state.dir,
                nextDir: state.nextDir,
                food: state.food,
                powerup: state.powerup,
                effects: state.effects,
                foodEaten: state.foodEaten,
                goldenEaten: state.goldenEaten,
                shieldUsed: state.shieldUsed,
                ghostUsed: state.ghostUsed,
                score: state.score,
                noWalls: state.noWalls,
                map: Obstacles.current,
                timestamp: Date.now(),
            };
            localStorage.setItem(this.KEYS.save, JSON.stringify(data));
            return true;
        } catch (e) {
            return false;
        }
    },

    load() {
        try {
            const raw = localStorage.getItem(this.KEYS.save);
            if (!raw) return null;
            const data = JSON.parse(raw);
            // 7 天以上的存档视为过期
            if (Date.now() - data.timestamp > 7 * 24 * 3600 * 1000) {
                this.clearSave();
                return null;
            }
            return data;
        } catch {
            return null;
        }
    },

    clearSave() {
        localStorage.removeItem(this.KEYS.save);
    },
};