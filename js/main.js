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
        void scoreEl.offsetWidth; // 强制重排
        scoreEl.classList.add('bump');
        if (score > best) {
            best = score;
            bestEl.textContent = best;
            Storage.setBest(best);
        }
    }

    function showOverlay(title, msg, btnText, showSettings = false) {
        overlayTitle.textContent = title;
        overlayMsg.textContent = msg;
        startBtn.textContent = btnText;
        overlaySettings.classList.toggle('hidden', !showSettings);
        overlay.classList.remove('hidden');
    }

    function hideOverlay() {
        overlay.classList.add('hidden');
    }

    function handleShake() {
        stage.classList.remove('shake');
        void stage.offsetWidth;
        stage.classList.add('shake');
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
        // 重渲染 canvas
        Game._render && Game._render();
    }

    // 初始化
    Themes.set(settings.theme);
    Audio.setEnabled(settings.sound);

    Game.init(canvas, { onShake: handleShake });
    Game.reset();
    Game._startAnimationLoop(); // 启动动画循环让粒子/主题切换可见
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
    });

    startBtn.addEventListener('click', startGame);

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

    // 初始提示
    showOverlay('准备好了吗？', '使用方向键或 WASD 控制蛇移动', '开始游戏', true);
})();