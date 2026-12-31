# todo

## 使用说明

- 本文件仅供临时性的进度追踪，其它文件不得引用
- todo 部分按照 [] 格式书写，并根据实现进度更新；背景等其他部分可以自由格式
- 新增时，在下方增加一个二级标题

## paim 重要组件清单（尚未在 plg 验证，2026-12-31 调查）

背景：计划在 paim 内部把组件尽量 LG 化（目标形态：无动画、仅深色模式）；plg 的定位是独立组件展示/验证项目，用来验证组件效果（例如 LG 风格、交互和无障碍），不是 paim 的迁移目标。以下列出 paim 中复用较多或交互较完整、但尚未在 plg 出现的组件，供判断哪些需要先在 plg 实现并验证效果。

已在 plg 有对应展示（无需重复登记）：`SearchableSelect`（plg `SearchableDropdown`）、`FontSelect`（plg `FontFamilySelect`）、`TagChip`（plg `TagChip`）、`ToastHost` + `useToast`（plg `LiquidToastHost` + `use-toast`）；`CloseButton` 的样式目前只由各弹窗内联实现，未作为独立示例。

### 建议优先在 plg 验证（通用交互组件）

- [ ] 搜索栏 `SearchBar`（paim `src/components/SearchBar.vue`，352 行，5 处引用）：整组搜索框（输入 + 清除 + 正则开关 + 最近搜索下拉 + 搜索说明入口，最近搜索持久化）；plg 目前只有下拉框内部搜索框，没有独立搜索栏
- [ ] 确认弹窗 `ConfirmDialog` + `useConfirm`（`ConfirmDialog.vue` 79 行、`useConfirm.ts`，11 处引用）：替代 `window.confirm`，支持标题、danger/warning 样式、异步确认回调、Esc/点遮罩取消；plg 尚无确认弹窗
- [ ] 内嵌对话框 `InlineDialog`（`InlineDialog.vue`，106 行，6 处引用）：弹窗内的二级对话框，`sm`/`lg` 两档宽度、底部固定取消/确定、聚焦恢复、Esc 只关本层；plg 设置弹窗为单层，缺少通用二级弹窗
- [ ] 悬浮面板外壳 `PanelShell`（`PanelShell.vue`，50 行，7 处引用）：全屏遮罩 + 居中 dialog + 右上关闭按钮的通用壳，内容走插槽；plg `SettingsDialog` 目前自带一套外层结构，可评估是否抽成通用面板壳
- [ ] 右键菜单容器 `ContextMenu`（`ContextMenu.vue`，32 行，6 处引用）：Teleport 全屏遮罩 + 固定定位菜单项插槽，点击遮罩/右键/Esc 关闭；plg 仅在 `SearchableDropdown` 内部实现了专用右键菜单，未抽出通用组件
- [ ] 帮助浮层 `HelpPopoverShell` + `SearchHelpPopover`（`HelpPopoverShell.vue` 121 行、`SearchHelpPopover.vue` 135 行）：`?` 触发按钮 + 定位浮层 + Esc/外部点击关闭，内容为搜索范围与正则语法表；外壳可复用，语法表内容属于 paim 业务
- [ ] 实体选择器 `EntityPickerModal`（`src/features/picker/EntityPickerModal.vue`，237 行）：弹窗 + 标签页 + 筛选栏（复用下拉框/排序组）+ 网格 + 多选底部操作，被图像选择与笔记引用两处复用；可在 plg 作为通用选择器示例验证
- [ ] 虚拟网格 `VirtualGrid` + 自定义滚动条 `CustomScrollBar`（`VirtualGrid.vue` 191 行、`CustomScrollBar.vue` 161 行，分别 9/6 处引用）：窗口化网格（列数/固定卡片尺寸两种模式）+ 索引模型滚动条（拖拽/轨道/翻页）；plg 目前都是普通滚动列表

### 次级评估（paim 高频视觉组件，偏媒体场景）

- [ ] 媒体卡片 `MediaCard`（`MediaCard.vue`，401 行，9 处引用）：方形卡片骨架，home/similar/trash 三种变体（顶行操作、相似度角标、遮罩、悬停原图预览）；配套 `CardHoverPreviewLayer`（68 行）、`CardTagRow`（76 行）、`ImagePreviewOverlay`（77 行）
- [ ] 批量操作栏 `BatchActionBar`（`BatchActionBar.vue`，433 行，5 处引用）：底部居中悬浮批量工具栏（全选/反选/加标签/收藏/删除/取消），内置标签补全输入与快捷标签
- [ ] 工具栏控件 `SortGroup`（`SortGroup.vue`，84 行，7 处引用）与 `CardSizeSlider`（`CardSizeSlider.vue`，39 行，2 处引用）：排序依据/逆序/随机按钮整组外框 + 卡片列数滑杆
- [ ] 通用关闭按钮 `CloseButton`（`CloseButton.vue`，46 行，14 处引用）：统一 ✕ 样式、`title`/`aria-label`/`disabled`、暴露 `focus()`；plg 当前由各弹窗自行实现关闭按钮
- [ ] 标签业务组件：`TagAutocompleteInput`（270 行）、`TagFilterPanel`（359 行）、`TagManagerModal`（1176 行）、`QuickTagChips`（47 行）；plg 标签页已以静态/本地交互覆盖 TagChip 变体与快捷标签样式，完整标签管理与自动补全尚未在 plg 展示
- [ ] 评分类小组件 `ScoreBadge`（16 行）、`ScoreStepper`（64 行）、`SimilarNotices`（25 行）：相似度角标、数值步进控件（吸附步长/范围）、结果提醒条
- [ ] 文本高亮 `HighlightText`（28 行）与 `SearchHighlightText`（15 行）：分段文本命中高亮（当前命中反色 / 搜索内联高亮），纯展示小组件
- [ ] 帮助页分组表格 `HelpGroupTable`（21 行）：分组标题 + 两列表格外壳，复用度低但结构清晰

### 暂不考虑在 plg 单独验证（强绑定 paim 业务数据/页面）

- `StatsModal`、`IntegrityCheckModal`、`MergePromptImagePreview`、`TrashOverlay`、`NestedDetailSlots`、`FullscreenWindow`/`ImageFullscreenViewer`、`NoteMarkdownView`/`NoteToc`/`NoteSearchPanel`/`NoteFormatToolbar`、`PromptDetailModal`/`ImageDetailModal`/`NewPromptModal`/`MergePromptsModal`、`BackupExportModal`/`BackupImportModal`、`SimilarSearchModal`/`SimilarityIndexPanel`/`SimilaritySettingsView` 等：依赖 paim 的 Tauri 命令、实体数据模型或整页视图，属于 paim 内部页面；若要 LG 化，直接改 paim 内部更合适，单独在 plg 验证价值低（其中通用基础件如外壳/控件已单列）
