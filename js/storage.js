// 本地存储：最高分
const Storage = {
    getBest() {
        return parseInt(localStorage.getItem('snake-best') || '0', 10);
    },
    setBest(score) {
        localStorage.setItem('snake-best', String(score));
    },
};