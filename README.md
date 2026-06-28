# 贪吃蛇 Snake Game

零依赖、纯静态的网页版贪吃蛇游戏，单文件 HTML（多 JS/CSS 模块）。

## 玩法

- 方向键 `↑ ↓ ← →` 或 `W A S D` 控制蛇移动
- `Space` 暂停 / 继续
- 撞墙或撞到自己即结束

## 关卡

- **空地**：经典玩法
- **十字**：中央十字障碍
- **蜂窝**：五处环状障碍

## 模式

- **无墙模式**：开启后蛇从一边出、从另一边进（无撞墙死亡）

## 食物

- 🔴 普通食物 +10 分
- 🟡 金色食物 +30 分（10 秒后消失，吃 3 个普通后才出现）

## 道具

- 🛡 **护盾**：12 秒，可吸收一次撞击（撞墙/障碍/自身）
- 🐢 **减速**：8 秒，速度再降 60%
- 👻 **穿透**：8 秒，可以穿过自己不死

## 难度

每吃 5 个食物速度 +5%，最快 50%。

## 运行

直接双击 `index.html` 在浏览器中打开即可，无需依赖或构建。

> 如果用 VS Code，推荐装 `Live Server` 插件获得热刷新体验。

也可以起本地服务器（用于手机访问等场景）：

```bash
python -m http.server 8000
# 访问 http://localhost:8000
```

## 文件结构

```
├── index.html              # 入口
├── css/main.css            # 样式
└── js/
    ├── storage.js          # localStorage
    ├── obstacles.js        # 障碍/关卡
    ├── snake.js            # 蛇逻辑 + 渲染
    ├── food.js             # 食物逻辑 + 渲染
    ├── powerups.js         # 道具系统
    ├── input.js            # 输入处理
    ├── game.js             # 游戏状态机
    └── main.js             # 入口绑定
```

## 部署

GitHub Pages、Cloudflare Pages、Vercel、Netlify 等任意静态托管即可。