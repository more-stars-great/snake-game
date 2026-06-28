# 贪吃蛇 Snake Game

一个零依赖、单文件的网页版贪吃蛇游戏，用纯 HTML + CSS + Canvas 实现。

## 玩法

- 使用方向键 `↑ ↓ ← →` 或 `W A S D` 控制蛇移动
- `Space` 暂停 / 继续
- 撞墙或撞到自己即结束

## 运行

直接双击 `index.html` 在浏览器中打开即可，无需任何依赖或构建步骤。

也可以用本地静态服务器（可选）：

```bash
# Python 3
python -m http.server 8000

# Node.js (需要 npx)
npx serve .
```

然后访问 <http://localhost:8000>。

## 文件

- `index.html` — 游戏全部代码（HTML + CSS + JS 全部内嵌）

## 本地存储

最高分通过 `localStorage` 保存，关闭浏览器后仍会保留。