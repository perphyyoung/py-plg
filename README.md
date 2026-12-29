# plg

Vue 3 自定义组件的开发与用法展示桌面应用（py-playground）。

## 功能

- 左侧组件名称列表，右侧组件展示区，选中项重启后恢复
- MVP 纳入 `@wxperia/liquid-glass-vue` 的两个示例：用户信息卡片、退出登录按钮
- 界面按 macOS 风格设计，浅色 / 深色跟随系统自动切换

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
