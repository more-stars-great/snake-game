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

    let best = Storage.getBest();
    bestEl.textContent = best;

    function updateScore(score) {
        scoreEl.textContent = score;
        if (score > best) {
            best = score;
            bestEl.textContent = best;
            Storage.setBest(best);
        }
    }

    function showOverlay(title, msg, btnText) {
        overlayTitle.textContent = title;
        overlayMsg.textContent = msg;
        startBtn.textContent = btnText;
        overlay.classList.remove('hidden');
    }

    function hideOverlay() {
        overlay.classList.add('hidden');
    }

    function handleGameOver(score) {
        showOverlay('游戏结束', `最终得分：${score}`, '再来一局');
    }

    function startGame() {
        hideOverlay();
        Game.start(ctx, updateScore, handleGameOver);
    }

    function handlePause() {
        const paused = Game.togglePause();
        if (paused) {
            showOverlay('已暂停', '按 Space 继续', '继续');
        } else {
            hideOverlay();
        }
    }

    // 初始化游戏
    Game.init(canvas);
    Game.reset();
    Game._render(ctx);

    // 输入绑定
    Input.bind({
        onPause: handlePause,
        onDirection: (nd) => {
            if (!Game.state.alive && overlay.classList.contains('hidden')) {
                startGame();
                Game.tryChangeDir(nd);
                return;
            }
            Game.tryChangeDir(nd);
        },
    });

    // 开始按钮
    startBtn.addEventListener('click', startGame);

    // 初始提示
    showOverlay('准备好了吗？', '使用方向键或 WASD 控制蛇移动', '开始游戏');
})();