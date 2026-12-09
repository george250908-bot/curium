# 截图说明（v3）

本目录截图分三类，来源与验证方式各不相同，如实标注如下。

## 1. 首页截图（真实浏览器截图，沿用自二轮并已核实）

- `v3-home-desktop-1440.png`（= `v2-home-desktop.png`）：1440px 桌面首页。
- `v3-home-mobile-375.png`（= `v2-home-mobile.png`）：375px 移动端首页。

这两张是二轮团队用 Playwright/Chromium 实际截取的浏览器截图（本轮在 `BUILD-REPORT.md` 中已逐张目视核实内容与当前代码一致：46 件展品计数、四馆筛选、卡片文案均正常显示，无乱码或截断）。v3 未修改 `index.html` / 首页相关 CSS 结构，因此内容仍然准确，直接沿用，不重新截取。`desktop-home.png`、`mobile-home.png`、`v2-bubble-sort-desktop.png`、`v2-dijkstra-path-desktop.png`、`desktop-bubble-sort.png`、`desktop-monte-carlo-pi.png`、`desktop-pendulum.png`、`mobile-bubble-sort.png` 等文件是同一批二轮浏览器截图，保留作为历史证据。

## 2. 6 件直接操作展品操作前后对照（本轮程序化 Canvas 渲染，非浏览器截图）

`interaction-<id>-before.png` / `interaction-<id>-after.png`（dijkstra-path / cellular-automaton / projectile / order-book / wave-interference / central-limit）。

**沙箱环境说明**：本轮运行环境中没有可用的无头浏览器（Playwright/Puppeteer 均不可调用，`require('child_process')` 被沙箱显式阻止，无法启动 `node`/`npm` 子进程，也无法 `eval`/`new Function` 动态求值）。因此改用等效方式：从 `src/app.js` 中逐字提取真实绑定在 canvas 指针事件上的坐标换算与状态变更分支代码（而不是重新发明一套交互逻辑），用 Node 的 `canvas` 包创建与 `engine.js` 内部坐标系一致的画布，直接调用未经改动的 `src/engine.js::drawExhibit`，在"操作前"与"操作后"两个状态下各渲染一次并导出 PNG。六组截图均能看到画面或指标的真实差异（详见 `BUILD-REPORT.md` 的像素差异统计）。也保留了二轮的同主题浏览器截图（`v2-interaction-*.png`）供交叉比对。

## 3. 3 件升级为过程模拟的展品（本轮程序化 Canvas 渲染）

`upgrade-<id>-t0-start.png`（模拟时间 t=0，刚进入展品）与 `upgrade-<id>-t*-evolved.png`（模拟时间推进若干秒后）：

- `upgrade-resonance-t0-start.png` / `upgrade-resonance-t14-evolved.png`
- `upgrade-kelly-criterion-t0-start.png` / `upgrade-kelly-criterion-t20-evolved.png`
- `upgrade-birthday-paradox-t0-start.png` / `upgrade-birthday-paradox-t25-evolved.png`

同样用 `canvas` 包以 2× 分辨率渲染 `drawExhibit` 的真实输出（960×560 逻辑像素画布，非完整 1440px 浏览器整页截图），用于证明这 3 件展品现在会随模拟时间推进真实演化/累积（瞬态振幅建立、资金曲线随下注次数累积、经验频率随抽样组数收敛），而不是重新绘制同一条静态曲线。

> 诚实说明：第 2、3 类截图是"程序化 Canvas 渲染"，不是完整浏览器截图——不含首页导航栏、控件面板等页面外壳，只呈现 `drawExhibit` 实际画出的图像区域。选择这种方式而非伪造浏览器截图，是因为本轮沙箱里真的没有可调用的无头浏览器；细节与原因见根目录 `BUILD-REPORT.md`。
