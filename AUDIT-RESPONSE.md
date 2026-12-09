# AUDIT RESPONSE — Interactive Museum v2

审计对象：`museum-v2.zip`（Curium Interactive Museum）  
日期：2026-12-06  
基线：附件 `AUDIT-round1.md`。本文件按其问题编号逐条回应，并逐件列出本轮路由/响应检查结论。

## 一、Round 1 问题逐条回应

| 项目 | 处理结论 | 文件及验证证据 |
|---|---|---|
| 1. 40 件展品几乎全靠滑杆，缺少直接操作 | **已修复。** Dijkstra 可点击/拖拽添加障碍，清障按钮清空；细胞自动机点击格子播种/擦除；抛体拖拽改变角度及速度；订单簿点击两侧加挂单并有快捷买/卖按钮；波干涉拖动改变源距；中心极限定理按钮逐组抽样累积。新增地图着色和浮力也可直接操作。 | 交互事件位于 `src/app.js` 的 `detail()`，计算绘制在 `src/engine.js`。Playwright 对审计指定 6 件各执行鼠标/按钮操作，逐一比较操作前后 `canvas.toDataURL()`，六件均变化。截图：`screenshots/v2-interaction-{dijkstra-path,cellular-automaton,projectile,order-book,wave-interference,central-limit}.png`。 |
| 2. 订单簿是正弦合成静态深度 | **已升级。** renderer 以随时间演进的伪随机事件生成限价单到达、撤单和成交；到达率与价差可调，深度柱及指标随播放改变，指针/按钮可挂买卖单。 | `src/engine.js` 的 `order-book`、`src/data/catalog.json` 与 `src/exhibits/finance/order-book.js`；`src/app.js` 将其纳入可播放展品。它仍为教学用合成订单簿，不是实时行情或校准的真实撮合器；简化边界如实披露于下文。 |
| 3. 独立模块名实不符；生成脚本会覆盖 | **采取审计建议二选一的文档方案，而非重拆 40 个 renderer。** 明确说明旧模块是数据模块，行为集中在共享 `src/engine.js`；生成器遇到已有模块会输出 `Keeping existing module` 并跳过，不再静默覆盖。 | `README.md`、`plan.md` 已修正架构描述；`scripts/generate-modules.mjs` 在写入前 `access()` 检查路径。 |
| 4. 控件栏留白、卡片文字随机截断 | **已修复。** 控件栏高度自适应；画布区域尺寸明确；首页卡片文字完整显示，不再随机省略。 | `src/styles.css`：`.controls-panel{min-height:0;align-self:start}`；卡片描述不再 line-clamp。见 `screenshots/v2-bubble-sort-desktop.png`、`screenshots/v2-dijkstra-path-desktop.png`。 |
| 5. 375px 首页密度高、状态徽标挤边 | **已修复。** 760px 以下馆藏卡片改单列；窄屏字号及徽标布局调整；首页总量和筛选计数更新至 46。 | `src/styles.css` 的移动断点，`index.html` 的状态计数；本轮 375px 浏览器逐页访问 46 路由，所有页面 `scrollWidth == innerWidth`。见 `screenshots/v2-home-mobile.png`。 |
| 6. 路由文件只有模式而非展品列表 | **已补全。** 同时保留路由模式并列出全部 46 个展品具体路径。 | `public/manus-routes.json` 的 `patterns`、`exhibits` 字段；测试检查 46 路由及 `/exhibit/:id`。 |
| 7. Black–Scholes 的 Γ 零值表达脆弱 | **已修复。** Γ 为零时明确输出 `0.0000`。 | `src/engine.js` `black-scholes` renderer：`g[1]===0?'0.0000':(g[1]/12).toFixed(4)`。 |

## 二、本轮验证记录

- `npm test` 通过：46 个唯一 ID；数学 12、物理 12、金融 11、概率与日常 11；对应数据模块、renderer 注册、中文说明长度、参数范围和具体路由有效。
- `node --check src/engine.js`、`src/app.js`、`scripts/generate-modules.mjs` 通过。
- Playwright/Chromium 逐一打开 **46/46** 详情路由；每页 Canvas、指标节点和标题存在，1440px 桌面与 375px 移动端均无横向溢出，未捕获页面异常 0。
- 全部 46 件逐一将首个滑杆移到最大值，Canvas 像素或指标 46/46 改变；未捕获异常 0。
- 六件审计指定直接操作展品实测 Canvas 操作前后像素内容变化；交互图形不是静态图片。
- `LICENSE` 仍为 MIT；无新增运行时依赖或远程资源。

## 三、每件展品逐件自查结论

以下每项均在本轮实际打开其详情路由。浏览器检查 Canvas 与计算指标存在；桌面、手机视口无横向溢出；页面异常为零。展品绘制由各自 renderer 实时计算完成，而非静态图片。Dijkstra、细胞自动机、抛体、订单簿、波干涉、中心极限定理另完成直接操作前后差异验证（见上节截图）。

| # | 展馆 | 展品 | 本轮自查结论 |
|---:|---|---|---|
| 01 | 数学与算法馆 | 冒泡排序 (`bubble-sort`) | renderer `bubble-sort` 已执行并绘制 Canvas；参数：元素数量、交换节奏。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 02 | 数学与算法馆 | 二分搜索 (`binary-search`) | renderer `binary-search` 已执行并绘制 Canvas；参数：目标位置、列表规模。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 03 | 数学与算法馆 | 蒙特卡洛 π (`monte-carlo-pi`) | renderer `monte-carlo-pi` 已执行并绘制 Canvas；参数：样本数量、采样速率。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 04 | 数学与算法馆 | 贝叶斯更新 (`bayes-update`) | renderer `bayes-update` 已执行并绘制 Canvas；参数：先验概率、检测灵敏度、检测特异度。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 05 | 数学与算法馆 | 曼德博集合 (`mandelbrot`) | renderer `mandelbrot` 已执行并绘制 Canvas；参数：放大倍数、迭代上限。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 06 | 数学与算法馆 | 傅里叶合成 (`fourier-series`) | renderer `fourier-series` 已执行并绘制 Canvas；参数：谐波数量、运动频率。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 07 | 数学与算法馆 | 细胞自动机 (`cellular-automaton`) | renderer `cellular-automaton` 已执行并绘制 Canvas；参数：规则编号、初始密度。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 08 | 数学与算法馆 | Dijkstra 最短路 (`dijkstra-path`) | renderer `dijkstra-path` 已执行并绘制 Canvas；参数：路网密度、网络编号。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 09 | 数学与算法馆 | 逻辑斯蒂映射 (`logistic-map`) | renderer `logistic-map` 已执行并绘制 Canvas；参数：增长率 r、初始值 x₀。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 10 | 数学与算法馆 | 斐波那契螺线 (`fibonacci-spiral`) | renderer `fibonacci-spiral` 已执行并绘制 Canvas；参数：螺旋层数。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 11 | 物理与工程馆 | 单摆 (`pendulum`) | renderer `pendulum` 已执行并绘制 Canvas；参数：摆长、重力加速度。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 12 | 物理与工程馆 | 波的干涉 (`wave-interference`) | renderer `wave-interference` 已执行并绘制 Canvas；参数：波源间距、频率。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 13 | 物理与工程馆 | 共振 (`resonance`) | renderer `resonance` 已执行并绘制 Canvas；参数：驱动频率、阻尼。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 14 | 物理与工程馆 | 齿轮传动 (`gear-train`) | renderer `gear-train` 已执行并绘制 Canvas；参数：主动轮齿数、输入转速。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 15 | 物理与工程馆 | 布朗运动 (`brownian-motion`) | renderer `brownian-motion` 已执行并绘制 Canvas；参数：温度、粒子数量。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 16 | 物理与工程馆 | 电荷与电场 (`electric-field`) | renderer `electric-field` 已执行并绘制 Canvas；参数：电荷量、电荷间距。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 17 | 物理与工程馆 | 抛体运动 (`projectile`) | renderer `projectile` 已执行并绘制 Canvas；参数：发射角度、初速度。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 18 | 物理与工程馆 | 弹簧振子 (`spring-mass`) | renderer `spring-mass` 已执行并绘制 Canvas；参数：质量、弹簧刚度。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 19 | 物理与工程馆 | 双摆 (`double-pendulum`) | renderer `double-pendulum` 已执行并绘制 Canvas；参数：初始角度差、重力加速度。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 20 | 物理与工程馆 | 热扩散 (`heat-diffusion`) | renderer `heat-diffusion` 已执行并绘制 Canvas；参数：扩散率、热源位置。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 21 | 金融与市场馆 | 复利 (`compound-interest`) | renderer `compound-interest` 已执行并绘制 Canvas；参数：年收益率、投资年限、每月追加。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 22 | 金融与市场馆 | 凯利公式 (`kelly-criterion`) | renderer `kelly-criterion` 已执行并绘制 Canvas；参数：胜率、赔率。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 23 | 金融与市场馆 | 期权收益 (`option-payoff`) | renderer `option-payoff` 已执行并绘制 Canvas；参数：行权价、权利金。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 24 | 金融与市场馆 | 期权希腊字母 (`black-scholes`) | renderer `black-scholes` 已执行并绘制 Canvas；参数：年化波动率、到期时间。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 25 | 金融与市场馆 | 波动率路径 (`volatility-paths`) | renderer `volatility-paths` 已执行并绘制 Canvas；参数：年化波动率、模拟路径。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 26 | 金融与市场馆 | 最大回撤 (`drawdown`) | renderer `drawdown` 已执行并绘制 Canvas；参数：每日波动、平均日收益。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 27 | 金融与市场馆 | 订单簿 (`order-book`) | renderer `order-book` 已执行并绘制 Canvas；参数：订单到达率、买卖价差。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 28 | 金融与市场馆 | 组合相关性 (`portfolio-correlation`) | renderer `portfolio-correlation` 已执行并绘制 Canvas；参数：资产相关性、资产 A 权重。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 29 | 金融与市场馆 | 定期定额 (`dollar-cost-average`) | renderer `dollar-cost-average` 已执行并绘制 Canvas；参数：价格波动、每期投入。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 30 | 金融与市场馆 | 债券久期 (`bond-duration`) | renderer `bond-duration` 已执行并绘制 Canvas；参数：修正久期、利率变化。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 31 | 概率与日常馆 | 生日悖论 (`birthday-paradox`) | renderer `birthday-paradox` 已执行并绘制 Canvas；参数：房间人数。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 32 | 概率与日常馆 | 排队论 (`queueing-theory`) | renderer `queueing-theory` 已执行并绘制 Canvas；参数：到达率 λ、服务率 μ。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 33 | 概率与日常馆 | 流行病传播 (`epidemic-sir`) | renderer `epidemic-sir` 已执行并绘制 Canvas；参数：传播率 β、防护比例。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 34 | 概率与日常馆 | 交通流 (`traffic-flow`) | renderer `traffic-flow` 已执行并绘制 Canvas；参数：道路密度、驾驶反应。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 35 | 概率与日常馆 | 蒙提霍尔问题 (`monty-hall`) | renderer `monty-hall` 已执行并绘制 Canvas；参数：模拟轮数、换门倾向。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 36 | 概率与日常馆 | 随机游走 (`random-walk`) | renderer `random-walk` 已执行并绘制 Canvas；参数：行走步数、向右偏向。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 37 | 概率与日常馆 | 中心极限定理 (`central-limit`) | renderer `central-limit` 已执行并绘制 Canvas；参数：每组样本数、重复组数。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 38 | 概率与日常馆 | 赌徒破产 (`gamblers-ruin`) | renderer `gamblers-ruin` 已执行并绘制 Canvas；参数：单局胜率、目标资金。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 39 | 概率与日常馆 | 辛普森悖论 (`simpsons-paradox`) | renderer `simpsons-paradox` 已执行并绘制 Canvas；参数：高风险组占比。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 40 | 概率与日常馆 | 帕累托分布 (`pareto-distribution`) | renderer `pareto-distribution` 已执行并绘制 Canvas；参数：幂律指数 α、样本规模。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 41 | 数学与算法馆 | 埃拉托斯特尼筛 (`prime-sieve`) | renderer `prime-sieve` 已执行并绘制 Canvas；参数：筛选上限。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 42 | 数学与算法馆 | 地图四色问题 (`graph-coloring`) | renderer `graph-coloring` 已执行并绘制 Canvas；参数：可用颜色。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 43 | 物理与工程馆 | 多普勒效应 (`doppler-effect`) | renderer `doppler-effect` 已执行并绘制 Canvas；参数：声源速度、发射频率。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 44 | 物理与工程馆 | 浮力与排水 (`buoyancy`) | renderer `buoyancy` 已执行并绘制 Canvas；参数：液体密度、物块质量。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 45 | 金融与市场馆 | 连续双向拍卖 (`auction`) | renderer `auction` 已执行并绘制 Canvas；参数：买方人数、卖方人数。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |
| 46 | 概率与日常馆 | 捕食者与猎物 (`predator-prey`) | renderer `predator-prey` 已执行并绘制 Canvas；参数：捕食率、猎物增长率。首个滑杆移至最大值后 Canvas 或指标发生变化；页面异常 0，1440px/375px 无横向溢出。 |

## 四、新增的 6 件展品

1. **埃拉托斯特尼筛**（数学）：按倍数筛除合数，逐步得到素数；
2. **地图四色问题**（数学）：点击区域换色，呈现地图邻接约束；
3. **多普勒效应**（物理）：由声源速度计算观察到的频率；
4. **浮力与排水**（物理）：拖动物块改变浸没比例，实时计算浮力；
5. **连续双向拍卖**（金融）：买卖报价匹配并推算成交价；
6. **捕食者与猎物**（概率与日常）：Lotka–Volterra 模型积分并绘双种群曲线。

它们分别有独立数据模块、对应 renderer、页面路由、控件和中文说明；主题与旧藏不同。

## 五、截图索引

- 桌面首页：`screenshots/v2-home-desktop.png`
- 375px 移动首页：`screenshots/v2-home-mobile.png`
- 桌面冒泡排序、Dijkstra：`screenshots/v2-bubble-sort-desktop.png`、`screenshots/v2-dijkstra-path-desktop.png`
- 六件直接操作展品：`screenshots/v2-interaction-dijkstra-path.png`、`screenshots/v2-interaction-cellular-automaton.png`、`screenshots/v2-interaction-projectile.png`、`screenshots/v2-interaction-order-book.png`、`screenshots/v2-interaction-wave-interference.png`、`screenshots/v2-interaction-central-limit.png`

## 六、模型限制

订单簿是可复现的教学用随机事件模型，简化了真实撮合优先级、交易者策略、延迟、隐藏流动性和部分成交，不提供实时市场数据。新增双向拍卖以合成报价演示撮合；捕食者—猎物使用经典 Lotka–Volterra 确定性模型。第一版既有模型的伪随机、PDE/物理及金融教学简化仍适用，详见各展品说明和 `BUILD-REPORT.md`。

## 七、许可证

MIT 许可证保持不变，见 `LICENSE`。
