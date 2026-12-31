# AGENTS.md

[跨项目通用规则.md](../pbp/跨项目通用规则.md)，通读并理解后，输出：“已通读并理解了跨项目通用规则，后续严格遵守。”

## 项目规则

- 当前项目的框架为 electron，跨项目通用规则中的 tauri/rust 部分可忽略
- 组件展示 MVP 依赖 `@wxperia/liquid-glass-vue`（写死版本），示例统一用 `standard` 模式；`shader` 模式的 worker 路径不兼容 `file://`，启用前先看 `经验与教训.md`
- 组件库产物里的 Tailwind 类名通过 `src/style.css` 的 `@source` 扫描，改动依赖版本后确认工具类仍生成

## 技术栈

Electron 45 · electron-vite 6 · Vue 3 + TypeScript 6 · Tailwind CSS 4 · Vitest · Playwright · oxlint · oxfmt · ESLint

## 命令

| 命令 | 用途 |
| --- | --- |
| `pnpm dev` | 开发模式启动，数据写 `plg-data/` |
| `pnpm test` | Vitest 单元测试，只跑 `src/**/*.test.ts` |
| `pnpm e2e` | 先 build 再跑 Playwright e2e |
| `pnpm check` | 质量门（format → lint → type-check → test → build） |
| `pnpm fix` | 格式化 + lint 自动修复 |
| `pnpm build` | 构建三端产物到 `out/` |
| `pnpm release` | 打 Windows NSIS 安装包到 `release/` |

- `pnpm check` 顺序：`format → lint:oxlint → lint:eslint → type-check → test → build`；第一步 `format` 会直接重排文件。
- e2e 不在 `check` 内，交付前单独跑 `pnpm e2e`。
- 清空 `node_modules` 后必须执行 `pnpm exec install-electron`：Electron 45 不再通过 postinstall 下载二进制；国内需带 `ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/`。
- `release` 用 `cross-env` 内置 npmmirror 镜像，不依赖系统环境变量；不要自动执行 `pnpm release`。
- 新增源码目录或配置文件时，同步更新 `format` / `lint:oxlint` / `tsconfig.json` 的覆盖范围。

## 数据

- dev：`plg-data/`（项目根）
- release：`userData`，即 `%APPDATA%\plg\`
- e2e：`E2E=1` + `PLG_DATA_DIR` 指定的临时目录；主进程在 ready 前 `app.setPath("userData", ...)`
- dev / e2e 的 Chromium 数据（localStorage 等）也落在应用数据目录：dev 判定看 `ELECTRON_RENDERER_URL`（electron-vite 注入），不能用 `app.isPackaged`
- SQLite 数据库：`plg.db` 落在上述应用数据目录（dev `plg-data/plg.db`、e2e `PLG_DATA_DIR/plg.db`、release `%APPDATA%\plg\plg.db`）；主进程用内置 `node:sqlite`，渲染进程经 `window.api.store` IPC 访问，不直接 import `node:` 模块

## 日志

- 落盘位置：dev 与 e2e 写项目根 `plg.log`；release 写 `userData/plg.log`
- 级别：dev 与 release 为 `info`；e2e 为 `debug`；console 非 e2e 只留 `warn`，e2e 静音
- 主进程用 `electron/logger.ts` 导出的 `log`，行首带固定前缀（`[start]` / `[quit]` / `[db]` / `[ipc 通道名]` / `[preload]` / `[renderer gone]`）
- 渲染进程用 `window.api.log(level, message)`，经 IPC `log:renderer` 落盘，前缀 `[renderer]`
- 禁止静默 `catch`：捕获后至少写一条日志
- 清空日志用 `Clear-Content plg.log`，不要删除文件（主进程还持有句柄）

## e2e 约定

- 用例一律 `import { test, expect } from "./fixtures"`：实例按 spec 文件复用，换文件时自动关旧实例并删数据目录
- 启动耗时不计入用例 timeout（slot fixture 自带 15s 预算）
- 需要「关闭再打开」时用 `slot.relaunch()`，不要自己 launch；重启后通过 `slot.page` 取新页面
- 数据建在 `slot.base` 下，随实例销毁自动清理
- 启动必须用 `args: ["."]`；传 `out/main/main.js` 会让 `app.getAppPath()` 指向 `out/main`，preload 路径拼错导致白屏
- 改了 `src/` 或 `electron/` 后一律用 `pnpm e2e`（内含 build），不要直接 `playwright test`
- 定位器一律语义化，名称用 `exact: true`；状态断言用属性（`aria-pressed` / `checked`），不用文案互斥
- 超时：单条用例上限 10s，断言与其他显式等待默认 5s；显式 `timeout` 与默认相同就不写
- 运行 e2e 完整读取输出，不截断不过滤；非必要只跑相关文件：`pnpm e2e <文件>`
- 用例覆盖范围变化后，同步更新 `e2e/e2e-readme.md`
- 临时调试、截图与布局/样式核对优先用 `playwright-cli`（CDP 连接已启动的 Electron），不要把临时 spec 留在 `e2e/` 或提交：给 Electron 加 `--remote-debugging-port=9222` 启动（带 `E2E=1` 与 `PLG_DATA_DIR`；`E2E=1` 同时使 Liquid Glass 动画默认关闭，已保存偏好除外），`playwright-cli attach --cdp=http://127.0.0.1:9222`，再按需 `click`（支持语义定位器）、`snapshot`、`eval`、`screenshot --filename=tmp/xxx.png`；截图放 `tmp/`，用完关闭对应 Electron 进程
- `e2e/*.spec.ts` 只保留需要长期回归、断言行为与锁定状态的用例；一次性排查/截图不要新增临时 e2e 文件，确需临时 spec 时用完即删不提交

## 文档分工

- `AGENTS.md`：项目约束、命令、数据、日志、e2e 约定
- `design.md`：界面与交互规则（继承 `../pbp/design.md`）
- `日志使用说明.md`：日志位置、级别、打点与排查入口
- `e2e/e2e-readme.md`：各 e2e 文件覆盖范围与约定
- `scripts/scripts-readme.md`：`scripts/` 下脚本用途与运行方式
- `README.md`：功能简介与上手
- 新增脚本同步 `scripts/scripts-readme.md`；新增 / 修改 e2e 同步 `e2e/e2e-readme.md`

## 代码质量

- 格式化只由 oxfmt 负责，ESLint 不启用风格规则，避免互抢
- oxlint 负责 TS/JS 规则（`--deny-warnings`）；ESLint 只覆盖 `src/**/*.{vue,html}`：Vue 模板规则 + Tailwind 类名校验（`eslint-plugin-better-tailwindcss`，`--max-warnings=0`）
- Tailwind 校验的 `entryPoint` 指 `src/style.css`；新增样式入口需同步
- renderer 不能 import 任何带 `node:` 的模块；纯函数放 `src/lib/`，主进程与渲染进程共用
