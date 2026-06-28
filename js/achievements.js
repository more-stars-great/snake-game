// 成就系统
const Achievements = {
    DEFS: [
        { id: 'first_bite',   name: '初尝',     icon: '🍎', desc: '吃到第一个食物',     check: c => c.foodEaten >= 1 },
        { id: 'golden_taste', name: '黄金之味', icon: '🥇', desc: '吃到第一个金色食物', check: c => c.goldenEaten >= 1 },
        { id: 'score_50',     name: '小有所成', icon: '⭐', desc: '单局达到 50 分',    check: c => c.score >= 50 },
        { id: 'score_100',    name: '登堂入室', icon: '🌟', desc: '单局达到 100 分',   check: c => c.score >= 100 },
        { id: 'score_200',    name: '出神入化', icon: '💫', desc: '单局达到 200 分',   check: c => c.score >= 200 },
        { id: 'shielded',     name: '坚不可摧', icon: '🛡', desc: '用护盾挡下一次撞击', check: c => c.shieldUsed >= 1 },
        { id: 'ghosted',      name: '穿墙越壁', icon: '👻', desc: '用穿透穿过自己',     check: c => c.ghostUsed >= 1 },
        { id: 'long_snake',   name: '庞然大物', icon: '🐍', desc: '蛇身达到 20 节',     check: c => c.length >= 20 },
    ],

    unlocked: {},

    init() {
        this.unlocked = Storage.getAchievements();
    },

    /**
     * 检查并解锁成就
     * @param {object} counters - { score, foodEaten, goldenEaten, shieldUsed, ghostUsed, length }
     * @param {function} onUnlock - 成就解锁回调
     */
    check(counters, onUnlock) {
        for (const def of this.DEFS) {
            if (this.unlocked[def.id]) continue;
            if (def.check(counters)) {
                this.unlocked[def.id] = Date.now();
                Storage.setAchievements(this.unlocked);
                onUnlock && onUnlock(def);
            }
        }
    },

    isUnlocked(id) {
        return !!this.unlocked[id];
    },

    progress() {
        const total = this.DEFS.length;
        const done = Object.keys(this.unlocked).length;
        return { done, total };
    },
};