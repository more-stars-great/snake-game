// 入口：DOM 绑定 + 把各模块串起来
(function () {
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('score');
    const bestEl = document.getElementById('best');
    const overlay = document.getElementById('overlay');
    const overlayTitle = document.getElementById('overlayTitle');
    const overlayMsg = document.getElementById('overlayMsg');
    const startBtn = document.getElementById('startBtn');
    const overlaySettings = document.getElementById('overlaySettings');
    const mapBtns = document.querySelectorAll('.map-btn');
    const noWallsBtn = document.getElementById('noWallsBtn');
    const themeBtns = document.querySelectorAll('.theme-btn');
    const soundBtn = document.getElementById('soundBtn');
    const bgmBtn = document.getElementById('bgmBtn');
    const statsBtn = document.getElementById('statsBtn');
    const defaultPanel = document.getElementById('defaultPanel');
    const statsPanel = document.getElementById('statsPanel');
    const statsContent = document.getElementById('statsContent');
    const backBtn = document.getElementById('backBtn');
    const toast = document.getElementById('toast');
    const stage = document.querySelector('.stage');

    let best = Storage.getBest();
    bestEl.textContent = best;

    const settings = {
        map: 'empty',
        noWalls: false,
        theme: 'dark',
        sound: true,
        bgm: false,
    };

    function updateScore(score) {
        scoreEl.textContent = score;
        scoreEl.classList.remove('bump');
        void scoreEl.offsetWidth;
        scoreEl.classList.add('bump');
        if (score > best) {
            best = score;
            bestEl.textContent = best;
            Storage.setBest(best);
        }
    }

    function showOverlay(title, msg, btnText, showSettings = false) {
        showDefaultPanel();
        overlayTitle.textContent = title;
        overlayMsg.textContent = msg;
        startBtn.textContent = btnText;
        overlaySettings.classList.toggle('hidden', !showSettings);
        overlay.classList.remove('hidden');
    }

    function hideOverlay() {
        overlay.classList.add('hidden');
    }

    function showDefaultPanel() {
        defaultPanel.classList.remove('hidden');
        statsPanel.classList.add('hidden');
    }

    function showStatsPanel() {
        defaultPanel.classList.add('hidden');
        statsPanel.classList.remove('hidden');
        renderStats();
    }

    function renderStats() {
        const stats = Storage.getStats();
        const ach = Achievements.progress();
        const avg = stats.gamesPlayed > 0 ? Math.round(stats.totalScore / stats.gamesPlayed) : 0;
        const historyHtml = stats.history.length === 0
            ? '<li class="empty">暂无记录</li>'
            : stats.history.map((h, i) => {
                const d = new Date(h.date);
                const dateStr = `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
                return `<li><span class="rank">#${i + 1}</span> ${h.score} 分 · 长度 ${h.length} · 食物 ${h.foodEaten} <span class="date">${dateStr}</span></li>`;
            }).join('');

        const achHtml = Achievements.DEFS.map(d => {
            const ok = Achievements.isUnlocked(d.id);
            return `<li class="${ok ? 'unlocked' : 'locked'}">${ok ? '✅' : '🔒'} <span class="ach-icon">${d.icon}</span> ${d.name} <span class="ach-desc">${d.desc}</span></li>`;
        }).join('');

        statsContent.innerHTML = `
            <div class="stat-row"><span>游戏场次</span><strong>${stats.gamesPlayed}</strong></div>
            <div class="stat-row"><span>最高分</span><strong>${best}</strong></div>
            <div class="stat-row"><span>平均分</span><strong>${avg}</strong></div>
            <div class="stat-row"><span>总吃食物</span><strong>${stats.totalFood}</strong></div>
            <div class="stat-row"><span>成就进度</span><strong>${ach.done} / ${ach.total}</strong></div>
            <h3>最近 10 局</h3>
            <ul class="history">${historyHtml}</ul>
            <h3>成就</h3>
            <ul class="achievements">${achHtml}</ul>
        `;
    }

    function showToast(def) {
        toast.innerHTML = `<span class="toast-icon">${def.icon}</span><span class="toast-text">成就解锁：${def.name}</span>`;
        toast.classList.remove('hidden', 'toast-out');
        toast.classList.add('toast-in');
        setTimeout(() => {
            toast.classList.remove('toast-in');
            toast.classList.add('toast-out');
            setTimeout(() => toast.classList.add('hidden'), 300);
        }, 2500);
    }

    function handleShake() {
        stage.classList.remove('shake');
        void stage.offsetWidth;
        stage.classList.add('shake');
    }

    function handleAchievement(def) {
        showToast(def);
    }

    function handleGameOver(score, reason) {
        const reasonText = reason ? `（${reason}）` : '';
        showOverlay('游戏结束', `最终得分：${score} ${reasonText}`, '再来一局', true);
    }

    function startGame() {
        Game.setMap(settings.map);
        Game.setNoWalls(settings.noWalls);
        hideOverlay();
        Audio.setEnabled(settings.sound);
        if (settings.bgm) Audio.startBGM(); else Audio.stopBGM();
        Game.start(ctx, updateScore, handleGameOver);
    }

    function handlePause() {
        const paused = Game.togglePause();
        if (paused) {
            showOverlay('已暂停', '按 Space 继续', '继续', false);
            Audio.stopBGM();
        } else {
            hideOverlay();
            if (settings.bgm) Audio.startBGM();
        }
    }

    function applyTheme(name) {
        settings.theme = name;
        Themes.set(name);
        themeBtns.forEach(b => b.classList.toggle('active', b.dataset.theme === name));
        Game._render && Game._render();
    }

    // 初始化
    Themes.set(settings.theme);
    Audio.setEnabled(settings.sound);
    Achievements.init();

    Game.init(canvas, {
        onShake: handleShake,
        onAchievement: handleAchievement,
    });
    Game.reset();
    Game._startAnimationLoop();
    Game._render();

    Input.bind({
        onPause: handlePause,
        onDirection: (nd) => {
            const s = Game.state;
            if (!s.alive && overlay.classList.contains('hidden')) {
                startGame();
                Game.tryChangeDir(nd);
                return;
            }
            Game.tryChangeDir(nd);
        },
        touchTarget: canvas,
    });

    startBtn.addEventListener('click', startGame);
    statsBtn.addEventListener('click', showStatsPanel);
    backBtn.addEventListener('click', () => {
        showDefaultPanel();
        // 重置为开始界面
        overlayTitle.textContent = '准备好了吗？';
        overlayMsg.textContent = '使用方向键或 WASD 控制蛇移动';
        startBtn.textContent = '开始游戏';
        overlaySettings.classList.remove('hidden');
    });

    mapBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            settings.map = btn.dataset.map;
            mapBtns.forEach(b => b.classList.toggle('active', b === btn));
            Game.setMap(settings.map);
            if (Game.state) {
                Game.reset();
                Game._render();
            }
        });
    });

    noWallsBtn.addEventListener('click', () => {
        settings.noWalls = !settings.noWalls;
        noWallsBtn.textContent = settings.noWalls ? '开' : '关';
        noWallsBtn.classList.toggle('active', settings.noWalls);
        Game.setNoWalls(settings.noWalls);
    });

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
    });

    soundBtn.addEventListener('click', () => {
        settings.sound = !settings.sound;
        soundBtn.textContent = settings.sound ? '开' : '关';
        soundBtn.classList.toggle('active', settings.sound);
        Audio.setEnabled(settings.sound);
    });

    bgmBtn.addEventListener('click', () => {
        settings.bgm = !settings.bgm;
        bgmBtn.textContent = settings.bgm ? '开' : '关';
        bgmBtn.classList.toggle('active', settings.bgm);
        if (settings.bgm && Game.state && Game.state.alive && !Game.state.paused) {
            Audio.startBGM();
        } else {
            Audio.stopBGM();
        }
    });

    showOverlay('准备好了吗？', '使用方向键或 WASD 控制蛇移动', '开始游戏', true);
})();