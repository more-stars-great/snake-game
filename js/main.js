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

    let best = Storage.getBest();
    bestEl.textContent = best;

    // 当前设置
    const settings = {
        map: 'empty',
        noWalls: false,
    };

    function updateScore(score) {
        scoreEl.textContent = score;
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

    function handleGameOver(score, reason) {
        const reasonText = reason ? `（${reason}）` : '';
        showOverlay('游戏结束', `最终得分：${score} ${reasonText}`, '再来一局', true);
    }

    function startGame() {
        Game.setMap(settings.map);
        Game.setNoWalls(settings.noWalls);
        hideOverlay();
        Game.start(ctx, updateScore, handleGameOver);
    }

    function handlePause() {
        const paused = Game.togglePause();
        if (paused) {
            showOverlay('已暂停', '按 Space 继续', '继续', false);
        } else {
            hideOverlay();
        }
    }

    // 初始化游戏
    Game.init(canvas);
    Game.setCanvas(canvas);
    Game.reset();
    Game._render();

    // 输入绑定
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

    // 开始按钮
    startBtn.addEventListener('click', startGame);

    // 地图选择
    mapBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            settings.map = btn.dataset.map;
            mapBtns.forEach(b => b.classList.toggle('active', b === btn));
            Game.setMap(settings.map);
            Game.reset();
            Game._render();
        });
    });

    // 无墙模式切换
    noWallsBtn.addEventListener('click', () => {
        settings.noWalls = !settings.noWalls;
        noWallsBtn.textContent = settings.noWalls ? '开' : '关';
        noWallsBtn.classList.toggle('active', settings.noWalls);
        Game.setNoWalls(settings.noWalls);
        Game.reset();
        Game._render();
    });

    // 初始提示
    showOverlay('准备好了吗？', '使用方向键或 WASD 控制蛇移动', '开始游戏', true);
})();