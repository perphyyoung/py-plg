# design.md

界面与交互规范继承 [../pbp/design.md](../pbp/design.md)（弹窗选型、字体与字号、深色界面）。本项目特有的界面规则写在这里；新增交互决策先改本文件。

## 界面结构

- 单窗口两栏：左侧侧边栏（240px，组件名称列表），右侧可滚动展示区（一次只展示一个示例）。
- 窗口背景用柔和的浅/深色环境渐变（`--color-window-bg`）；侧边栏是浮在窗口背景上的整块玻璃面板（圆角 20px、`backdrop-filter` 模糊 + 增饱和、半透明底、高光描边与阴影，tokens 为 `--sidebar-glass-*`），四周留 12px 外边距。
- 侧边栏列表项与深浅切换按钮都用 `LiquidGlass`（`standard` 模式、`cornerRadius=999`、`overLight=!isDark`）：列表项玻璃整体 216×44（`padding=0`，文字内边距 12px 放在内部按钮上），选中底色铺满整个玻璃胶囊；切换按钮图标 20px + 内边距 12px，玻璃整体 44×44。
- 列表项共享列表容器作为 `mouseContainer`，玻璃控件折射侧边栏玻璃层下的环境背景。
- 列表项只写组件名，单行、文字左右居中、可点区域高度 ≥ 44px；选中项 `aria-current="true"`，内容层用强调色半透明底 + 白字 + 加粗，未选中为透明底 + 正文色，不只靠颜色区分。
- 「所有组件统一采用 Liquid Glass 材质」只出现在左上「Vue 3 组件展示」下一行，不在列表项、标题上方或描述里重复。
- 侧边栏底部居中的深浅模式切换按钮：只显示居中图标，固定 `aria-label="深色模式"` + `aria-pressed` 表示当前是否为深色，图标随状态切换太阳/月亮。

## 主题与系统色

- 主题由 `document.documentElement` 的 `data-theme="light|dark"` 驱动，语义色与展示块背景统一用 `src/style.css` 的 CSS 变量，不在组件内写死颜色或写媒体查询。
- 首次启动跟随系统；点击切换按钮后记住选择（`localStorage` 键 `plg:theme`），不再随系统变化，重启恢复。
- 正文对比度 ≥ 4.5:1，控件边界对背景 ≥ 3:1；强调色上的文字保持白色并满足对比度。
- 字号一律 rem：正文 0.875rem，下限 0.75rem；字体栈中文优先。

## 展示区

- 每个示例展示块自带本地渐变背景（浅 / 深各一套，固定高度 360px，不用紫色系），不使用外链图片；Vditor 页因编辑器高度需要，stage 例外改为 `min-height: 440px`。
- 常用图标页：stage 使用 `--stage-icons-bg`，居中网格排列；每个图标是一块 Liquid Glass 方形卡片（`cornerRadius=24`，仅承载 48×48 固定盒的 SF Symbols 字形，白色 + 轻微阴影，`role="img"` + `aria-label`），码点等非图标信息放在玻璃卡片外侧下方（0.75rem）；字形固定盒尺寸避免字体加载前后测量漂移；图标多时网格换行，玻璃实例过多时改用普通容器；图标卡片可点击（内部原生按钮 `aria-label` 为「名称 码点」），点击弹出对应级别 toast「已点击：名称（码点）」（普通图标为 info，状态图标按各自级别）；常用图标含成功（`EBCE`）、错误（`EC07`）、警告（`EC10`）三个状态图标，按 HIG 语义色绘制（token `--color-toast-*`，浅/深主题自动切换）。
- 下拉框页：侧边栏列表项名为「下拉框」，页面分两个带编号的分节：「1. 可搜索下拉框（Searchable dropdown）」与「2. 字体家族选择下拉框（Font family select dropdown）」，stage 均使用 `--stage-dropdown-bg`。分节 1 是 Liquid Glass 风格的可搜索下拉框：触发器是 `LiquidGlass` 胶囊（`cornerRadius=999`、`padding=0`，内部原生按钮 `min-height: 44px`），面板是 Teleport 到 body 的 fixed `LiquidGlass` 卡片（`cornerRadius=20`，底色与描边复用 `--sidebar-glass-*`），触发器与列表项满足 44px 命中区，清除搜索词/清除筛选按钮按桌面端 HIG 控制尺寸取 32×32 且右对齐居中在 40px 搜索框内，选中态用 ✓ + 加粗 + 强调色（不只靠颜色），颜色全部走主题变量；按钮提示统一用小号 Liquid Glass 胶囊气泡（`LiquidGlassTooltip`，悬停/聚焦显示，触发器仅在文本被截断（`scrollWidth > clientWidth`）时悬停文本才显示完整选项文本，不用原生 `title`）；点击「清除筛选」只清空已选值、不关闭面板并把焦点移回搜索框。分节 2 复用同一个下拉框并引入 paim 的字体家族选择逻辑：stage 左右两个子面板（`role="group"` 名称为「全部字体家族」「等宽字体」），面板内用中英文混合、含数字与代码片段的文字铺满并支持面板内滚动查看完整内容，各自下拉框悬浮在文字上方并控制本面板文字的 `font-family`；首次展开才枚举本机字体（模块级单例，两个子面板共享）并并行判定等宽性（等宽判定移植自 chat-manager：名称关键词命中 → `document.fonts.load` + canvas 采样），无法读取时回退常用字体并在面板上方固定提示；中文名映射模板构建期内嵌（解析规则与 cdown `font_map.rs` 一致）、按中英文同时搜索；等宽面板只列等宽字体，默认栈分别为系统字体栈与等宽字体栈；两个字体下拉框顶部按「最近使用」（最多 5 项、最近在前）与「其他字体」（排除最近使用）分组展示，最近使用列表同样持久化（键 `plg:font-all-recent` / `plg:font-mono-recent`），打开下拉时若当前选中不是最近使用第一项则调整为该项；最近使用中的选项可右键（或选项聚焦后按 ContextMenu / Shift+F10）打开 Liquid Glass 右键菜单：第一项固定为「复制名称」（所有字体可用，把选项显示文本经 `window.api.copyText` IPC 写入系统剪贴板），第二项「从最近使用移除」仅最近使用项可用，移除后该项回落「其他字体」、面板保持打开；下拉框页三个下拉框的选择（可搜索下拉框、全部字体、等宽字体）均持久化到 `localStorage`（键 `plg:dropdown-selected` / `plg:font-all-selected` / `plg:font-mono-selected`），选择即保存、重启恢复，失效的已选项在读取时回退为空（字体家族经清洗后再使用）。
- Vditor 页：侧边栏列表项名为「Vditor」，stage 使用 `--stage-vditor-bg`（`min-height: 440px`），居中放置圆角卡片包裹的 Vditor 编辑器（`height=360`、`mode=ir`、工具栏固定、关闭缓存）；编辑器主题跟随深浅模式（classic/dark、light/dark 内容主题、github/github-dark 代码主题）。Vditor 核心脚本与按需资源全部本地化（构建期拷贝最小子集到 `out/renderer/vditor/dist`，不请求外网以符合 CSP）；关闭内置图片预览与数学解析，代码块复制按钮经 `preview.hljs.renderMenu` 改绑事件监听（内联事件会被 `script-src 'self'` 拦截）。编辑内容经 300ms 防抖、失焦与卸载立即刷新写入应用 SQLite（`vditor/demo`），重新进入或重启恢复；无记录时回退示例 Markdown，清空后的空内容原样保留。
- 标签页：侧边栏列表项名为「标签」，stage 使用 `--stage-tags-bg`，不再使用深色底板；标签颜色全部走 `--tag-*` 语义 token（浅/深主题各自保证文字对比度 ≥4.5:1、控件边界 ≥3:1）。`TagChip` 所有尺寸统一使用 token 化 CSS 玻璃壳（`backdrop-filter` + 半透明底 + 描边 + inset 高光 + 阴影），不再实例化 LiquidGlass，避免密集标签大量 SVG 滤镜/backdrop 混合层与共享 mousemove 引发滚动卡顿；checked/solid 变体、计数徽章、可移除/悬停操作 24px 玻璃圆按钮（hover 与 focus-within 显示、键盘可聚焦、焦点环 `--color-focus-ring`）、`aria-pressed`、≥0.75rem 字号与 28px 交互高度保持不变；卡片小标签、`+4` 溢出徽章与快捷标签同样使用 token 化 CSS 玻璃壳。页面分组不变：选中态、尺寸、计数徽章、可移除、悬停淡出与操作、可交互、筛选标签组、卡片小标签、快捷标签（已拥有项半透明截断）；示例交互仅本地状态、不持久化。
- 展示区头部只保留组件名与一句用途说明，不加材质标签或 eyebrow；描述只写组件做什么，不重复材质。
- `LiquidGlass` 的 `overLight` 按当前主题取值：浅色主题为 `true`，深色主题为 `false`。
- 交互反馈用小号 Liquid Glass 胶囊（`padding="6px 14px"`、`cornerRadius=999`、`role="status"` + `aria-live="polite"`），反馈槽固定高度 32px 避免布局跳动，不用 Modal / Alert。
- 可点击的玻璃按钮内部使用原生 `<button>`，保证键盘与旁白可用。

## 本项目约定

- 组件样式内聚在各自 SFC 的 scoped style；`src/style.css` 只放全局语义色变量与基础样式。
- 组件库产物中的 Tailwind 类名通过 `@source` 纳入扫描，不手写重复样式。
- 本地存储统一经 `src/lib/storage.ts`（读取校验回退 + 异常上报 + `plg:` 前缀），功能模块只声明 key、label 与校验函数，不再各自 `try/catch` 或直接访问 `window.localStorage`。
- 内容类数据经 SQLite 持久化：主进程用内置 `node:sqlite` 打开应用数据目录的 `plg.db`（`kv_store` 按 namespace/key 存文本），渲染进程只通过 `window.api.store` IPC 读写（`src/lib/sqliteStore.ts` 封装解析回退与错误上报）；主题、展示项、下拉框选择等启动时同步读取的小型 UI 偏好继续留在 `localStorage`。
- 侧边栏底部「设置」按钮（深色模式按钮左侧）打开 Liquid Glass 设置弹窗（`role="dialog"`、Esc 或点外部关闭、打开时聚焦关闭按钮）；「启用 Liquid Glass 动画」为 `role="switch"`，偏好持久化到 `localStorage`（键 `plg:lg-motion`，值 `on` / `off`，已保存偏好始终优先；未设置时 `E2E=1` 启动显式默认关闭，其余跟随系统 `prefers-reduced-motion`）。关闭时应用根节点 `data-lg-motion="off"`：各 LiquidGlass 组件传 `elasticity=0`、去掉 `mouseContainer` 并传固定鼠标坐标以跳过 mousemove 与弹性/按压缩放，全局关闭过渡，保留静态玻璃样式；标签页为纯 CSS 玻璃壳，关闭时只禁用其过渡与微位移。
- 全局提示（toast）统一经 `src/composables/use-toast.ts` + `src/components/LiquidToastHost.vue`：画面正中叠放的 Liquid Glass 胶囊（`cornerRadius=999`、`padding="12px 20px"`、`0.875rem` 字号、旧到新向下叠放且整组居中，保留 paim 的居中/叠放/宽松间距观感；底色复用 `--sidebar-glass-*`，z-index 高于下拉面板与右键菜单）；多条提示可共存、按条各自计时与关闭（`showToast(message, level, duration?)` 返回 id，`dismissToast(id)` 清除对应一条，不传 id 清空全部）；`role="status"` + `aria-live="polite"`、宿主与锚点不拦截指针事件（仅可见胶囊本体可点击，点击某条只关闭该条并取消其计时，淡出期间不再拦截点击，锚点提供 `role="button"` + `aria-label="关闭提示"` 与 Enter/Space 键盘关闭），入场/离场仅淡入淡出不做位移动画（每条 toast 占同高槽位，避免定位基准切换导致跳变）；支持 `info` / `success` / `warning` / `error` 分级，颜色取 HIG 系统色语义（浅色用增强对比度、深色用默认值，token `--color-toast-*` 定义在 `src/style.css`），文字/图标/描边/辉光同步换色，并用状态图标（成功 `EBCE`、警告 `EC10`、错误 `EC07`，info 无图标）辅助区分不只靠颜色；info/success 约 2.5 秒自动消失、warning/error 约 4 秒；字体右键「复制名称」成功提示 `success`「已复制：<显示文本>」、失败提示 `error`「复制失败」，图标点击提示 `info`「已点击：…」。

（若新项目与 `pbp` 不在同一父目录，同步修改本文件与 `AGENTS.md` 中的 `../pbp/...` 引用路径。）
