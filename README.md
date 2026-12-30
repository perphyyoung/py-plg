# plg

Vue 3 自定义组件的开发与用法展示桌面应用（py-playground）。

## 组件

已接入 Liquid Glass（`@wxperia/liquid-glass-vue`，`standard` 模式）的组件：

| 组件 | 说明 | 位置 |
| --- | --- | --- |
| 卡片 | 玻璃容器，内部展示头像、姓名、职位与联系信息 | 右侧「卡片」示例 |
| 按钮 | 玻璃胶囊按钮，带悬停、按压与点击反馈 | 右侧「按钮」示例 |
| 图标 | 44×44 圆形玻璃图标按钮（太阳 / 月亮） | 侧边栏底部深浅切换 |
| 列表项 | 216×44 玻璃胶囊列表项，选中态强调色铺满 | 侧边栏组件列表 |
| 状态胶囊 | 小号玻璃提示，配合 `role="status"` 播报 | 按钮示例的点击反馈 |
| 图标展示卡 | 玻璃小卡片承载 SF Symbols 字形与码点 | 右侧「常用图标」示例 |

## 功能

- 左侧组件名称列表，右侧组件展示区，选中项重启后恢复
- 展示项：常用图标、卡片、按钮
- 常用图标使用本地字体 `src/assets/fonts/SF-SYMBOLS4.TTF`（来源 `public/SF-SYMBOLS4.TTF`），码点表见 `src/lib/icons.ts`
- 界面按 macOS 风格设计，浅色 / 深色默认跟随系统，可手动切换并记住选择

## 数据

数据保存在本机：`%APPDATA%\plg\`。卸载应用不会删除数据。

开发模式数据写在项目根 `plg-data/`。

## 使用

从 `release/plg Setup x.y.z.exe` 安装后直接运行，无需额外配置。

## 开发

```bash
pnpm install
pnpm exec install-electron   # 仅当 node_modules/electron/dist 不存在
pnpm dev
```

打包安装程序：

```bash
pnpm release
```

工程约定、命令清单、日志与 e2e 说明见 [AGENTS.md](./AGENTS.md)。

## License

GPL-3.0
