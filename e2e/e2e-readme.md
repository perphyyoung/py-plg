# e2e 测试范围

每个文件对应一类场景。两位数字前缀只表示阅读顺序，与执行顺序无关——Playwright 并行跑。

| 文件                             | 覆盖范围                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------ |
| `01-app-shell.spec.ts`           | 窗口骨架、左侧组件列表与默认选中项                                                         |
| `02-showcase-switch.spec.ts`     | 左侧列表切换、按钮点击反馈、主题跟随系统、重启恢复选中项                                   |
| `03-theme-toggle.spec.ts`        | 手动深浅切换、不再跟随系统、重启记住选择                                                   |
| `04-common-icons.spec.ts`        | 常用图标页标题、图标与码点展示                                                             |
| `05-searchable-dropdown.spec.ts` | 下拉框页可搜索下拉框：展开、搜索过滤、清除搜索词、清除当前筛选                             |
| `06-font-family-select.spec.ts`  | 字体家族下拉框：全部字体与等宽字体两个子面板、中文名搜索、应用到示例文字、清除回默认字体栈 |

## 01-app-shell.spec.ts

- 左侧「组件列表」导航可见且恰有四项
- 默认选中「常用图标」并展示对应标题

## 02-showcase-switch.spec.ts

- 依次点击「卡片」「按钮」切换右侧展示与 `aria-current` 选中态
- 点击退出登录按钮后 `role="status"` 出现「已点击退出登录按钮」
- `emulateMedia({ colorScheme })` 切换系统深浅色后，「深色模式」按钮的 `aria-pressed` 跟随变化
- 切换后 `slot.relaunch()` 重启仍恢复上次选中项

## 03-theme-toggle.spec.ts

- 无手动选择时跟随系统深浅色（「深色模式」按钮 `aria-pressed` 反映当前模式）
- 点击「深色模式」按钮后 `aria-pressed` 变为 `true`
- 手动选择后系统改回浅色仍保持 `aria-pressed="true"`
- `slot.relaunch()` 重启后仍保持 `aria-pressed="true"`

## 04-common-icons.spec.ts

- 「常用图标」页标题可见
- 截图图标（`role="img"`，名称「展开」）与码点 `EB46` 可见

## 05-searchable-dropdown.spec.ts

- 触发器文本完整显示时悬停不弹提示；选项文本被截断时悬停触发器显示 Liquid Glass 完整文本提示
- 展开下拉框后 `aria-expanded` 切换、搜索框聚焦，输入关键字过滤候选，悬停清除按钮显示提示气泡，清除搜索词恢复全量
- `aria-expanded` 随展开/关闭切换；无匹配时显示「没有匹配的选项」，Esc 关闭面板
- 选中选项后顶部显示「当前筛选」，点击「清除筛选」清空选择且面板保持展开、焦点回搜索框
- 搜索词与当前筛选同时存在时，两个清除按钮各自生效、互不干扰

## 06-font-family-select.spec.ts

- 字体家族分节拆成「全部字体家族」与「等宽字体」两个子面板，各自有独立下拉框且文字受其控制；面板内示例文字可滚动查看完整内容
- 全部字体面板默认显示「默认（系统字体栈）」，示例文字未应用具体字体；展开后输入中文名「雅黑」过滤出「微软雅黑 (Microsoft YaHei)」，选中后应用到示例文字 `font-family`
- 顶部「当前筛选」显示中文名，点击「清除筛选」清空选择、示例文字恢复默认字体栈
- 等宽字体面板默认显示「默认（等宽字体栈）」，搜索「雅黑」无结果；搜索并选中「Consolas」只应用到等宽面板、不影响全部字体面板，清除后恢复等宽默认栈
- 三个下拉框（可搜索下拉框、全部字体、等宽字体）各自选中后 `slot.relaunch()` 重启仍恢复触发器文案与示例文字字体

## 约定

- 用例一律 `import { test, expect } from "./fixtures"`：实例按 spec 文件复用，换文件时自动关旧实例并删数据目录
- 启动耗时不计入用例 timeout（slot fixture 自带 15s 预算）
- 需要「关闭再打开」时用 `slot.relaunch()`，不要自己 launch；重启后通过 `slot.page` 取新页面
- 数据建在 `slot.base` 下，随实例销毁自动清理，用例结束不需要手动 rm
- 用例标题与结果由 fixtures 自动写入 `plg.log`（`▶` / `✓ 通过` / `✗`）
- 共用函数在 `e2e-helper.ts`（`e2eEnv` / `makeWorkdir` / `launchApp`），日志在 `e2e-logger.ts`
- 定位器一律语义化，名称用 `exact: true`；动态文案用锚定正则
- 用例覆盖范围变化后，同步更新本文件对应章节
