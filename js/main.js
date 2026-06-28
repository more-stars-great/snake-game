// 入口：DOM 绑定 + 把各模块串起来 + i18n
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
    const langBtns = document.querySelectorAll('.lang-btn');
    const statsBtn = document.getElementById('statsBtn');
    const continueBtn = document.getElementById('continueBtn');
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

    function showDefaultPanel() {
        defaultPanel.classList.remove('hidden');
        statsPanel.classList.add('hidden');
    }

    function showStatsPanel() {
        defaultPanel.classList.add('hidden');
        statsPanel.classList.remove('hidden');
        renderStats();
    }

    function refreshStartOverlay() {
        overlayTitle.textContent = I18n.t('ready');
        overlayMsg.textContent = I18n.t('readyMsg');
        startBtn.textContent = I18n.t('start');
        statsBtn.textContent = I18n.t('stats');
        continueBtn.textContent = I18n.t('resumeLastGame');
        continueBtn.classList.toggle('hidden', !Game.hasSave());
        overlaySettings.classList.remove('hidden');
    }

    function showOverlay() {
        refreshStartOverlay();
        overlay.classList.remove('hidden');
    }

    function hideOverlay() {
        overlay.classList.add('hidden');
    }

    function renderStats() {
        const stats = Storage.getStats();
        const ach = Achievements.progress();
        const avg = stats.gamesPlayed > 0 ? Math.round(stats.totalScore / stats.gamesPlayed) : 0;
        const historyHtml = stats.history.length === 0
            ? `<li class="empty">${I18n.t('noRecords')}</li>`
            : stats.history.map((h, i) => {
                const d = new Date(h.date);
                const dateStr = `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
                return `<li><span class="rank">#${i + 1}</span> ${h.score} · ${h.length} · ${h.foodEaten} <span class="date">${dateStr}</span></li>`;
            }).join('');

        const achHtml = Achievements.DEFS.map(d => {
            const ok = Achievements.isUnlocked(d.id);
            return `<li class="${ok ? 'unlocked' : 'locked'}">${ok ? '✅' : '🔒'} <span class="ach-icon">${d.icon}</span> ${d.name} <span class="ach-desc">${d.desc}</span></li>`;
        }).join('');

        statsContent.innerHTML = `
            <div class="stat-row"><span>${I18n.t('gamesPlayed')}</span><strong>${stats.gamesPlayed}</strong></div>
            <div class="stat-row"><span>${I18n.t('highestScore')}</span><strong>${best}</strong></div>
            <div class="stat-row"><span>${I18n.t('averageScore')}</span><strong>${avg}</strong></div>
            <div class="stat-row"><span>${I18n.t('totalFood')}</span><strong>${stats.totalFood}</strong></div>
            <div class="stat-row"><span>${I18n.t('progress')}</span><strong>${ach.done} / ${ach.total}</strong></div>
            <h3>${I18n.t('recentGames')}</h3>
            <ul class="history">${historyHtml}</ul>
            <h3>${I18n.t('achievements')}</h3>
            <ul class="achievements">${achHtml}</ul>
        `;
    }

    function showToast(def) {
        toast.innerHTML = `<span class="toast-icon">${def.icon}</span><span class="toast-text">${I18n.t('achievementUnlocked')}：${def.name}</span>`;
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
        overlayTitle.textContent = I18n.t('gameOver');
        overlayMsg.textContent = `${I18n.t('finalScore')}：${score}`;
        startBtn.textContent = I18n.t('retry');
        continueBtn.classList.add('hidden');
        overlaySettings.classList.remove('hidden');
        overlay.classList.remove('hidden');
    }

    function startNewGame() {
        Game.setMap(settings.map);
        Game.setNoWalls(settings.noWalls);
        hideOverlay();
        Audio.setEnabled(settings.sound);
        if (settings.bgm) Audio.startBGM(); else Audio.stopBGM();
        Game.start(ctx, updateScore, handleGameOver);
    }

    function resumeGame() {
        if (!Game.resume()) return;
        hideOverlay();
        Audio.setEnabled(settings.sound);
        if (settings.bgm) Audio.startBGM(); else Audio.stopBGM();
    }

    function handlePause() {
        const s = Game.state;
        // 如果想用"暂停并保存"功能，需要在 pause 时保存
        // 但 Space 是快速暂停/继续，所以默认用 togglePause（不保存）
        const paused = Game.togglePause();
        if (paused) {
            overlayTitle.textContent = I18n.t('pause');
            overlayMsg.textContent = I18n.t('pauseMsg');
            startBtn.textContent = I18n.t('continue');
            continueBtn.classList.add('hidden');
            overlaySettings.classList.add('hidden');
            overlay.classList.remove('hidden');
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

    function applyLanguage(lang) {
        I18n.set(lang);
        langBtns.forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
        I18n.applyAll();
        refreshStartOverlay();
        refreshDynamicText();
    }

    function refreshDynamicText() {
        // 上下文相关的文本（按钮根据状态变化）
        continueBtn.textContent = I18n.t('resumeLastGame');
        noWallsBtn.textContent = I18n.t(settings.noWalls ? 'on' : 'off');
        soundBtn.textContent = I18n.t(settings.sound ? 'on' : 'off');
        bgmBtn.textContent = settings.bgm ? I18n.t('on') : 'BGM';
    }

    // 初始化
    I18n.init();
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

    refreshDynamicText();

    Input.bind({
        onPause: handlePause,
        onDirection: (nd) => {
            const s = Game.state;
            if (!s.alive && overlay.classList.contains('hidden')) {
                startNewGame();
                Game.tryChangeDir(nd);
                return;
            }
            Game.tryChangeDir(nd);
        },
        touchTarget: canvas,
    });

    startBtn.addEventListener('click', startNewGame);
    continueBtn.addEventListener('click', resumeGame);
    statsBtn.addEventListener('click', showStatsPanel);
    backBtn.addEventListener('click', () => {
        showDefaultPanel();
        refreshStartOverlay();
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
        noWallsBtn.textContent = I18n.t(settings.noWalls ? 'on' : 'off');
        noWallsBtn.classList.toggle('active', settings.noWalls);
        Game.setNoWalls(settings.noWalls);
    });

    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
    });

    soundBtn.addEventListener('click', () => {
        settings.sound = !settings.sound;
        soundBtn.textContent = I18n.t(settings.sound ? 'on' : 'off');
        soundBtn.classList.toggle('active', settings.sound);
        Audio.setEnabled(settings.sound);
    });

    bgmBtn.addEventListener('click', () => {
        settings.bgm = !settings.bgm;
        bgmBtn.textContent = settings.bgm ? I18n.t('on') : 'BGM';
        bgmBtn.classList.toggle('active', settings.bgm);
        if (settings.bgm && Game.state && Game.state.alive && !Game.state.paused) {
            Audio.startBGM();
        } else {
            Audio.stopBGM();
        }
    });

    langBtns.forEach(btn => {
        btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });

    // 初始语言高亮
    langBtns.forEach(b => b.classList.toggle('active', b.dataset.lang === I18n.current));

    // 进入页面时自动存档（如果用户在游戏中关闭）
    window.addEventListener('beforeunload', () => {
        const s = Game.state;
        if (s && s.alive && !s.paused) {
            Storage.save(s);
        }
    });

    showOverlay();
})();