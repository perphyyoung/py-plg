# plg 开发计划

plg = py-playground，Vue 3 自定义组件的开发与用法展示应用。
工程基线统一参照 [electron项目起步指南.md](../pbp/electron项目起步指南.md)（下称「起步指南」），跨项目规范见 [跨项目通用规则.md](../pbp/跨项目通用规则.md)，界面规则见 [design.md](../pbp/design.md) 与 apple-hig 技能。

## 1. 定位与 MVP 范围

- 定位：Vue 3 自定义组件的「开发 + 用法展示」桌面应用；左侧组件名称列表，右侧组件展示区。
- MVP 纳入 [liquid-glass-vue](https://github.com/wxperia/liquid-glass-vue) 的两个示例本体：
  1. 用户信息卡片（User Info Card）
  2. 退出登录按钮（Logout Button）
- 不纳入 MVP：上游 demo 的参数调参面板（效果类型、折射模式、位移/模糊/饱和度/色散/弹性/圆角等控件）、主题手动切换按钮、GitHub 外链入口。

## 2. 已确认的关键决策

| 项 | 决策 |
| --- | --- |
| 项目形态 | Electron 桌面应用，用 `pbp/templates/electron` 模板起步，走完整质量门与 e2e |
| 组件来源 | 直接依赖 npm 包 `@wxperia/liquid-glass-vue`，plg 只写展示层；需要改效果时再评估收源码 |
| 示例范围 | 仅两个示例本体（含 hover / click 交互），不做参数调参面板 |
| 设计准则 | macOS 风格（侧边栏 + 内容区），浅/深色跟随系统自动切换 |
| 版本策略 | 依赖 `--save-exact` 写死，`pnpm-lock.yaml` 入库（起步指南第 1 节、方案 E） |

## 3. 工程基线（plg 取值）

| 项 | 取值 |
| --- | --- |
| 包名 / 显示名 | `plg` / `plg`（窗口标题与页面标题） |
| 脚手架参数 | `--name plg --title "plg" --app-id com.plg.perphyyoung` |
| dev 数据目录 | `plg-data/`（gitignore） |
| 日志文件 | `plg.log`（dev/e2e 写项目根，release 写 userData） |
| e2e 环境变量 | `E2E=1` + `PLG_DATA_DIR` |
| 技术栈 | Electron 45 · electron-vite 6 · Vue 3 · TypeScript 6 · Tailwind CSS 4 · Vitest · Playwright · oxlint / oxfmt / ESLint |
| 运行时依赖 | `vue` + `@wxperia/liquid-glass-vue`（写死版本），不引路由 / Pinia / 组件库 |
| 质量门 | `pnpm check`（format → lint → type-check → test → build）；e2e 单独 `pnpm e2e` |

**脚手架落地注意**：模板脚手架要求目标目录为空，而本目录已有本计划文档。落地时按 [templates/README.md](../pbp/templates/README.md) 用法二「手工复制模板 + 全局替换占位符」，或先把本文件移出、脚手架生成后再移回。复制后按模板说明替换 `resources/icon.png`（512×512 RGBA）、补 `description` / `author`，并删除模板自带的 `app:ping` / `example` 示例代码及其测试。

## 4. 界面结构与交互（遵循 apple-hig）

参考 apple-hig 分册：结构见 `components.md` 的侧边栏 / 列表，视觉见 `foundations-visual.md`，无障碍见 `foundations-experience.md`。

### 4.1 布局

- 单窗口两栏：左侧固定宽度侧边栏（约 240px，最小 200 / 最大 280），右侧 `flex-1` 可滚动展示区。
- 左侧为组件名称列表（`<nav aria-label="组件列表">`），MVP 两项：用户信息卡片、退出登录按钮；每项主文字为示例名，副文字为所属组件 `Liquid Glass`。
- 右侧展示区一次只展示一个示例：示例标题 + 一行用法说明 + 效果演示块。
- 窗口默认 1200×800，最小 900×600；启动即最大化不做（可不同项，按需再定）；不设应用菜单。

### 4.2 主题与系统色

- 浅/深色跟随系统：用 `prefers-color-scheme` + CSS 变量定义语义色（窗口背景、侧边栏背景、正文/次要文字、分隔线、强调色），`:root` 同时声明 `color-scheme: light dark`。
- 颜色优先系统语义色（等效 macOS 系统色）：正文对比度 ≥ 4.5:1，控件边界对背景 ≥ 3:1；深浅两套都要达标。
- 选中态不只靠颜色：侧边栏选中项用强调色底 + 白字 + 加粗（并带 `aria-current="true"`），未选中为透明底 + 次要文字色。
- 字体栈中文优先（与 `../pbp/design.md` 一致），不引入 Web 字体；字号用 rem，正文 0.875rem（14px），下限 0.75rem（12px）。
- 可点击目标（列表项、按钮）可点区域 ≥ 44×44px；列表项高度 ≥ 44px。

### 4.3 展示区背景与玻璃效果

- 玻璃折射需要可穿透的彩色/纹理背景：每个示例块自带本地背景（CSS 渐变或本地图案），浅/深色各一套；**不使用外链图片**（如上游的 picsum），保证离线可用并满足 CSP。
- `LiquidGlass` 的 `overLight` 按当前主题与示例背景明暗传值，浅色主题下为 `true`。
- 示例只做展示与基础交互：
  - 用户信息卡片：卡片内容照上游示例（头像占位、姓名/职位、邮箱/地点/加入时间）。
  - 退出登录按钮：按钮含「退出」文案与图标，`@click` 触发反馈。
- 操作反馈用轻量方式：点击退出登录按钮后在按钮下方显示 `aria-live="polite"` 的状态文字（如「已点击退出登录按钮」），不用 Modal / Alert。
- 左侧选中项用 `localStorage` 记住，重启后恢复上次选择（数据落在应用 userData，dev 在 `plg-data/`）；无记录时默认第一项。

## 5. 分层与职责

按起步指南第 15.13 条，只写分层原则，不列逐文件清单：

- `src/lib/`：纯逻辑与数据——示例注册表（id、名称、所属组件、说明、对应展示组件的映射）、选中项解析/默认值、localStorage 读写封装；全部可 Vitest 在 node 环境单测。
- `src/components/`：展示层组件——左侧组件列表、右侧展示容器、两个示例组件（封装 `LiquidGlass` 用法）；样式内聚在各自 SFC 的 scoped style，只有全局语义色变量与工具类放全局样式。
- `src/App.vue`：两栏骨架与选中状态编排；不引路由，状态用 `ref` / `computed`。
- `electron/`：只保留模板主进程骨架（窗口、数据目录、日志、IPC），MVP 不新增业务 IPC 与数据库。
- `src/types/api.d.ts`：仅 `log:renderer`（沿用模板）。

## 6. 数据与日志

- 数据目录：dev 为 `plg-data/`；release 为 `userData`；e2e 为 `E2E=1` + `PLG_DATA_DIR`（主进程 ready 前 `app.setPath("userData", ...)`）；dev 也把 `userData` 指向 `plg-data/`（起步指南第 5 节建议）。
- 无 SQLite、无业务数据表；唯一持久化是 localStorage 里的选中项 id，读取时校验 id 是否在注册表内，非法值回退第一项。
- 日志沿用模板：`plg.log`，主进程前缀 `[start]` / `[quit]` / `[ipc 通道]` / `[preload]` / `[renderer gone]`；渲染进程只经 `window.api.log` 记录；清空用 `Clear-Content plg.log`。

## 7. CSP 与兼容注意

- 保留模板严格 CSP（`script-src 'self'`，禁 `unsafe-eval`）；`style-src 'unsafe-inline'` 为组件内联样式所需。
- `@wxperia/liquid-glass-vue` 的 `shader` 模式若需要额外资源（如 blob / worker / wasm），只按最小原则补对应指令并注释原因，不得放开 `unsafe-eval`、不得屏蔽 Electron 安全警告。
- 运行环境是 Electron 自带 Chromium，上游对 Safari/Firefox 的部分支持限制不适用；`shader` 模式若在打包后不稳定，退回 `standard` / `prominent` 模式并在决策记录里写明。

## 8. 测试与验收

- Vitest（`src/**/*.test.ts`）：示例注册表数据合法性（id 唯一、必需字段齐全）、默认选中与非法 id 回退、localStorage 读写封装（注入假存储）。
- Playwright e2e（`e2e/`，语义化定位 + `exact: true`，状态断言用 `aria-current` / `aria-live` 文本）：
  - `01-app-shell.spec.ts`：窗口启动、左侧列表恰有两项、默认展示用户信息卡片。
  - `02-showcase-switch.spec.ts`：点击「退出登录按钮」后右侧切换且选中态变化；点击退出按钮出现反馈文字；`emulateMedia({ colorScheme: "dark" })` 后界面主题切换；重启后（`slot.relaunch()`）恢复上次选中项。
- 验收标准：
  - `pnpm check` 全绿，`pnpm e2e` 通过，`pnpm dev` 可启动且数据写 `plg-data/`。
  - 左侧两项可切换，右侧两个示例的玻璃效果在浅/深色下都可见、文字对比度达标、点击有反馈。
  - 无外链资源请求，无控制台 CSP 报错。
  - 同步更新 `e2e/e2e-readme.md` 的覆盖范围。

## 9. 文档分工

- `AGENTS.md`：沿用模板生成内容（命令、数据、日志、e2e 约定），补 plg 的依赖与组件来源说明。
- `design.md`：记录第 4 节的 macOS 风格布局、主题、选中态、反馈规则（继承 `../pbp/design.md`）。
- `日志使用说明.md`：沿用模板生成内容。
- `README.md`：定位、MVP 示例清单、上手命令。
- `e2e/e2e-readme.md`：各 spec 覆盖范围。
- 经验与教训记入项目内 `经验与教训.md`（起步时建空文件，按需追加）。

## 10. 实现阶段

1. **脚手架**：按第 3 节落地模板，替换图标与元信息，删除示例代码，`pnpm install && pnpm exec install-electron`，`pnpm check` 跑通。
2. **注册表与骨架**：实现 `src/lib/` 注册表与选择逻辑 + 单测；搭两栏布局、侧边栏列表、展示容器与浅/深色语义色变量。
3. **两个示例**：接入 `@wxperia/liquid-glass-vue`，实现用户信息卡片与退出登录按钮展示块、本地背景、点击反馈、`overLight` 适配。
4. **测试与文档**：补齐两个 e2e spec、同步 `e2e-readme.md`、`design.md`、`README.md`；收尾跑 `pnpm check` 与 `pnpm e2e`。
5. **打包（手动）**：`pnpm release` 由用户手动执行并本机安装验证；不纳入 MVP 验收。

## 11. 后续演进（非 MVP，仅记录）

- 左侧列表按组件分组、搜索过滤（参考 apple-hig 的搜索与侧边栏模式）。
- 为示例增加参数调参面板（效果类型、折射模式、数值滑块），复用上游 demo 的控制项设计。
- 把更多自研 Vue 3 组件纳入展示；组件源码放 plg 内时，注册表改为按组件自动登记。
- 主题手动切换（浅色 / 深色 / 跟随系统）。

## 12. 实现状态与决策记录

- MVP 已实现：脚手架落地（pnpm 依赖写死、lock 入库）、注册表与选中项持久化（Vitest）、两栏 macOS 风格布局（浅/深跟随系统）、两个示例、e2e 覆盖与文档。
- 决策：两个示例使用上游 demo 的默认 `standard` 折射模式，不启用 `shader`——组件产物里 shader worker 路径写死为 `/assets/...`，`file://` 下不可用；后续若需要再评估本地打包 worker 或换加载方式。
- 决策：组件库产物没有独立 CSS，通过 `src/style.css` 的 `@source` 扫描其 `dist/index.js` 生成所需 Tailwind 工具类（见 `经验与教训.md`）。
- 决策：Liquid Glass 是全组件统一材质，不在列表项、标题上方或描述中重复出现，只在左上「Vue 3 组件展示」下一行说明一次；界面按 design-taste-frontend 收紧为单行列表项、平实文案、左右边缘对齐与克制的悬停/按压动效。
- 决策：左下角放深浅模式切换按钮；主题采用二态切换 + 记住选择（首次跟随系统，手动切换后写入 `plg:theme` 不再随系统变化），主题由 `html[data-theme]` 驱动。
