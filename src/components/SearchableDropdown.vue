<script setup lang="ts">
/**
 * 可搜索单选下拉（Liquid Glass 风格，移植自 paim 的 SearchableSelect）。
 *
 * - 触发器是 Liquid Glass 胶囊 + 内部原生按钮（命中区 44px）；
 * - 面板 Teleport 到 body 的 fixed Liquid Glass 卡片，点外部关闭，列表内滚轮正常；
 * - 面板顶部搜索框自动聚焦，候选按 filterOptions 过滤；
 * - 打开时滚动到当前选中项；候选过多只渲染 maxVisible 项，并保证选中项在窗口内；
 * - 键盘 ↑/↓ 移动、Enter 选中、Esc 关闭；已选值可在顶部固定行一键清除（选中态不只靠颜色：✓ + 加粗）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import { STATIC_MOUSE_POINT, lgMotionEnabled } from "../composables/use-lg-motion";
import LiquidGlassTooltip from "./LiquidGlassTooltip.vue";
import { filterOptions } from "../lib/filterOptions";

/** 面板与遮罩的层级：需高于侧边栏等页面内容 */
const Z_INDEX = 1000;

/** 选项右键菜单动作（如「从最近使用移除」） */
interface OptionContextAction {
  label: string;
  /** 只在该选项满足条件时出现在菜单里；不传则所有选项可用 */
  available?: (option: string) => boolean;
  run: (option: string) => void;
}

const props = withDefaults(
  defineProps<{
    modelValue: string;
    options: string[];
    /** 分组选项（如「最近使用」「其他字体」）；传入时忽略 options，且每个分组分别过滤 */
    groups?: { label: string; options: string[] }[];
    /** 选项右键菜单动作；不传或当前选项无可用动作时不弹菜单 */
    contextActions?: OptionContextAction[];
    isDark: boolean;
    /** 玻璃折射参照容器（示例页 stage）；不传用触发器自身 */
    mouseContainer?: HTMLElement;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyText?: string;
    loading?: boolean;
    /** 固定提示条（如字体读取失败回退常用字体），不随列表滚动 */
    notice?: string;
    /** 自定义过滤（字体需要中英文同时匹配）；不传用 filterOptions */
    filter?: (options: string[], query: string) => string[];
    /** 选项显示文本（默认原值）；字体用它显示中文名 */
    display?: (value: string) => string;
    /** 面板宽度；不传则跟随触发器宽度 */
    panelWidth?: number;
    /** 面板对齐：left（默认）或 right */
    align?: "left" | "right";
    /** 候选超过该数量时只渲染前 N 项 */
    maxVisible?: number;
  }>(),
  {
    groups: undefined,
    contextActions: undefined,
    mouseContainer: undefined,
    placeholder: "",
    searchPlaceholder: "搜索…",
    emptyText: "没有匹配项",
    loading: false,
    notice: "",
    filter: undefined,
    display: undefined,
    panelWidth: undefined,
    align: "left",
    maxVisible: 200,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: string): void;
  (e: "open"): void;
}>();

const open = ref(false);
const keyword = ref("");
const activeIndex = ref(0);
const anchor = ref<{
  left: number;
  right: number;
  triggerTop: number;
  bottom: number;
  width: number;
  top: number;
} | null>(null);
const trigger = ref<HTMLElement | null>(null);
const labelEl = ref<HTMLElement | null>(null);
const panelEl = ref<HTMLElement | null>(null);
/** 触发器文本被省略号截断时为 true：此时才显示完整文本提示 */
const truncated = ref(false);
const searchInput = ref<HTMLInputElement | null>(null);
const listEl = ref<HTMLElement | null>(null);
const menuEl = ref<HTMLElement | null>(null);
const menu = ref<{ option: string; actions: OptionContextAction[] } | null>(null);
const menuPos = ref({ left: 0, top: 0 });

function resolveContextActions(option: string): OptionContextAction[] {
  return (props.contextActions ?? []).filter(
    (action) => !action.available || action.available(option),
  );
}

function closeMenu() {
  menu.value = null;
}

async function showContextMenu(
  option: string,
  actions: OptionContextAction[],
  x: number,
  y: number,
) {
  menu.value = { option, actions };
  menuPos.value = { left: x, top: y };
  await nextTick();
  const el = menuEl.value;
  if (!el) return;
  const margin = 8;
  const width = el.offsetWidth + 2;
  const height = el.offsetHeight + 2;
  menuPos.value = {
    left: Math.max(margin, Math.min(x, window.innerWidth - width - margin)),
    top: Math.max(margin, Math.min(y, window.innerHeight - height - margin)),
  };
  el.querySelector<HTMLButtonElement>('[data-part="context-menu-item"]')?.focus();
}

function handleOptionContextMenu(event: MouseEvent, option: string) {
  const actions = resolveContextActions(option);
  if (!actions.length) return;
  event.preventDefault();
  void showContextMenu(option, actions, event.clientX, event.clientY);
}

/// 键盘替代入口：ContextMenu 键或 Shift+F10 在选项旁打开同一菜单
function handleOptionKeydown(event: KeyboardEvent, option: string) {
  if (event.key !== "ContextMenu" && !(event.key === "F10" && event.shiftKey)) return;
  const actions = resolveContextActions(option);
  if (!actions.length) return;
  event.preventDefault();
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  void showContextMenu(option, actions, rect.left, rect.bottom + 4);
}

function runContextAction(action: OptionContextAction) {
  const option = menu.value?.option;
  closeMenu();
  if (option !== undefined) action.run(option);
}

function onMenuKeydown(event: KeyboardEvent) {
  if (event.key === "Escape" || event.key === "Tab") {
    event.preventDefault();
    closeMenu();
    return;
  }
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  const items = Array.from(
    menuEl.value?.querySelectorAll<HTMLButtonElement>('[data-part="context-menu-item"]') ?? [],
  );
  if (!items.length) return;
  const current = items.indexOf(document.activeElement as HTMLButtonElement);
  const next =
    event.key === "ArrowDown"
      ? (current + 1) % items.length
      : (current - 1 + items.length) % items.length;
  items[next]?.focus();
}

const matchedGroups = computed(() => {
  const groups = props.groups ?? [{ label: "", options: props.options }];
  const runFilter = props.filter ?? filterOptions;
  return groups
    .map((group) => ({ label: group.label, options: runFilter(group.options, keyword.value) }))
    .filter((group) => group.options.length > 0);
});

const matched = computed(() => matchedGroups.value.flatMap((group) => group.options));

/// 只渲染 maxVisible 项，但保证当前选中项在窗口内
const visibleRange = computed(() => {
  const list = matched.value;
  const n = list.length;
  if (n <= props.maxVisible) return { start: 0, count: n };
  const idx = list.indexOf(props.modelValue);
  if (idx < 0) return { start: 0, count: props.maxVisible };
  const start = Math.min(
    Math.max(0, idx - Math.floor(props.maxVisible / 2)),
    Math.max(0, n - props.maxVisible),
  );
  return { start, count: props.maxVisible };
});

const visible = computed(() =>
  matched.value.slice(
    visibleRange.value.start,
    visibleRange.value.start + visibleRange.value.count,
  ),
);

/// 按分组渲染窗口内的项，index 是摊平后的序号（键盘移动与高亮共用）
const visibleGroups = computed(() => {
  const { start, count } = visibleRange.value;
  if (count === 0) return [];
  const end = start + count;
  let cursor = 0;
  const result: { label: string; items: { opt: string; index: number }[] }[] = [];
  for (const group of matchedGroups.value) {
    const groupStart = cursor;
    const groupEnd = groupStart + group.options.length;
    cursor = groupEnd;
    const from = Math.max(start, groupStart);
    const to = Math.min(end, groupEnd);
    if (from >= to) continue;
    result.push({
      label: group.label,
      items: group.options
        .slice(from - groupStart, to - groupStart)
        .map((opt, i) => ({ opt, index: from + i })),
    });
  }
  return result;
});

const displayValue = computed(() => props.display ?? ((v: string) => v));
const displayText = computed(() =>
  props.modelValue ? displayValue.value(props.modelValue) : props.placeholder || "请选择",
);
const panelWidth = computed(() => props.panelWidth ?? anchor.value?.width ?? 240);
const panelLeft = computed(() => {
  const a = anchor.value;
  if (!a) return 0;
  if (props.align === "left") return a.left;
  return Math.max(8, window.innerWidth - a.right - panelWidth.value);
});

/// 清除搜索词：回到全量候选，焦点回输入框
function clearQuery() {
  keyword.value = "";
  searchInput.value?.focus();
}

watch(keyword, async () => {
  // 输入后第一个匹配高亮，并滚到列表顶部
  activeIndex.value = 0;
  await nextTick();
  if (listEl.value) listEl.value.scrollTop = 0;
});

// 面板展开后按实际高度调整位置：下方放不下且上方空间够时翻到触发器上方，避免超出视口
async function updatePlacement() {
  await nextTick();
  const a = anchor.value;
  if (!open.value || !a) return;
  const gap = 6;
  const margin = 8;
  const panelHeight = (panelEl.value?.offsetHeight ?? 0) + 2;
  let top = a.bottom + gap;
  if (panelHeight > 0 && top + panelHeight > window.innerHeight - margin) {
    const above = a.triggerTop - gap - panelHeight;
    if (above >= margin) top = above;
  }
  if (top !== a.top) anchor.value = { ...a, top };
}

// 展开时选项可能异步变化（含面板高度变化）：重新定位并滚动到选中项
watch(
  () => [props.options.length, props.loading, open.value] as const,
  async ([len, loading, isOpen]) => {
    if (!isOpen) return;
    await updatePlacement();
    if (loading || len === 0) return;
    scrollToSelected();
  },
);

function toggle() {
  if (open.value) close();
  else void openPanel();
}

async function openPanel() {
  const rect = trigger.value?.getBoundingClientRect();
  if (!rect) return;
  anchor.value = {
    left: rect.left,
    right: window.innerWidth - rect.right,
    triggerTop: rect.top,
    bottom: rect.bottom,
    width: rect.width,
    top: rect.bottom + 6,
  };
  open.value = true;
  keyword.value = "";
  activeIndex.value = 0;
  emit("open");
  await nextTick();
  await updatePlacement();
  searchInput.value?.focus();
  scrollToSelected();
}

function close() {
  closeMenu();
  open.value = false;
}

function scrollToSelected() {
  listEl.value
    ?.querySelector<HTMLElement>('[data-selected="true"]')
    ?.scrollIntoView({ block: "center", inline: "nearest" });
}

function pick(value: string) {
  emit("update:modelValue", value);
  close();
  trigger.value?.focus();
}

/// 清除已选筛选：只清值，不关闭面板，焦点回搜索框方便继续输入
function clearFilter() {
  emit("update:modelValue", "");
  activeIndex.value = 0;
  if (listEl.value) listEl.value.scrollTop = 0;
  searchInput.value?.focus();
}

function onKeydown(e: KeyboardEvent) {
  if (!open.value) return;
  if (e.key === "Escape") {
    e.preventDefault();
    close();
    return;
  }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const n = visible.value.length;
    if (n === 0) return;
    const step = e.key === "ArrowDown" ? 1 : -1;
    activeIndex.value = (activeIndex.value + step + n) % n;
    return;
  }
  if (e.key === "Enter") {
    e.preventDefault();
    pick(visible.value[activeIndex.value] ?? "");
  }
}

function updateTruncated() {
  const el = labelEl.value;
  truncated.value = !!el && el.scrollWidth > el.clientWidth + 1;
}

watch(displayText, async () => {
  await nextTick();
  updateTruncated();
});

onMounted(() => {
  updateTruncated();
  window.addEventListener("resize", updateTruncated);
});

onBeforeUnmount(() => {
  close();
  window.removeEventListener("resize", updateTruncated);
});
</script>

<template>
  <div data-part="dropdown">
    <div data-part="trigger-slot">
      <LiquidGlass
        :displacement-scale="44"
        :blur-amount="0.08"
        :saturation="140"
        :aberration-intensity="2"
        :elasticity="lgMotionEnabled ? 0.1 : 0"
        :corner-radius="999"
        :over-light="!isDark"
        :mouse-container="lgMotionEnabled ? mouseContainer : undefined"
        :global-mouse-pos="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mouse-offset="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mode="GlassMode.standard"
        :style="{ position: 'absolute', top: '50%', left: '50%' }"
        padding="0"
        :on-click="lgMotionEnabled ? toggle : undefined"
      >
        <button
          ref="trigger"
          type="button"
          data-part="trigger"
          aria-haspopup="listbox"
          :aria-expanded="open ? 'true' : 'false'"
          @click.stop="toggle"
        >
          <!-- 提示只绑定在文本上：悬停按钮空白/箭头区域不弹气泡 -->
          <LiquidGlassTooltip
            :label="displayText"
            :is-dark="isDark"
            :disabled="!truncated"
            :z-index="Z_INDEX + 1"
          >
            <span
              ref="labelEl"
              data-part="label"
              :data-placeholder="modelValue ? 'false' : 'true'"
              >{{ displayText }}</span
            >
          </LiquidGlassTooltip>
          <span data-part="chevron" aria-hidden="true">▾</span>
        </button>
      </LiquidGlass>
    </div>

    <Teleport to="body">
      <div v-if="open" class="fixed inset-0" :style="{ zIndex: Z_INDEX }" @click="close" />
      <div v-if="open && anchor" data-part="panel-anchor" :style="{ zIndex: Z_INDEX }">
        <LiquidGlass
          :displacement-scale="48"
          :blur-amount="0.1"
          :saturation="140"
          :aberration-intensity="2"
          :elasticity="lgMotionEnabled ? 0.05 : 0"
          :corner-radius="20"
          :over-light="!isDark"
          :global-mouse-pos="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
          :mouse-offset="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
          :mode="GlassMode.standard"
          padding="0"
          :style="{
            position: 'fixed',
            left: `${panelLeft}px`,
            top: `${anchor.top}px`,
            zIndex: Z_INDEX,
          }"
        >
          <div ref="panelEl" data-part="panel" :style="{ width: `${panelWidth}px` }">
            <div data-part="search">
              <div data-part="search-field">
                <input
                  ref="searchInput"
                  v-model="keyword"
                  type="text"
                  data-part="search-input"
                  aria-label="搜索选项"
                  :placeholder="searchPlaceholder"
                  @keydown="onKeydown"
                />
                <span v-if="keyword" data-part="search-clear-slot">
                  <LiquidGlassTooltip label="清除搜索词" :is-dark="isDark" :z-index="Z_INDEX + 1">
                    <button
                      type="button"
                      data-part="clear-query"
                      aria-label="清除搜索词"
                      @click="clearQuery"
                    >
                      ✕
                    </button>
                  </LiquidGlassTooltip>
                </span>
              </div>
            </div>
            <!-- 固定顶部：清除已选值（与清搜索词分开） -->
            <div v-if="modelValue" data-part="filter-row">
              <span data-part="filter-text">当前筛选：{{ displayValue(modelValue) }}</span>
              <LiquidGlassTooltip label="清除筛选" :is-dark="isDark" :z-index="Z_INDEX + 1">
                <button
                  type="button"
                  data-part="clear-filter"
                  aria-label="清除筛选"
                  @click="clearFilter"
                >
                  ✕
                </button>
              </LiquidGlassTooltip>
            </div>
            <p v-if="notice" data-part="notice">{{ notice }}</p>
            <ul ref="listEl" role="listbox" aria-label="选项" data-part="list" @scroll="closeMenu">
              <li v-if="loading" data-part="empty">加载中…</li>
              <template
                v-for="(group, groupIndex) in visibleGroups"
                :key="`${groupIndex}-${group.label}`"
              >
                <li v-if="group.label" data-part="group-label" role="presentation">
                  {{ group.label }}
                </li>
                <li v-for="item in group.items" :key="item.opt">
                  <button
                    type="button"
                    data-part="option"
                    :data-active="item.index === activeIndex"
                    :data-selected="item.opt === modelValue"
                    @mouseenter="activeIndex = item.index"
                    @click="pick(item.opt)"
                    @contextmenu="handleOptionContextMenu($event, item.opt)"
                    @keydown="handleOptionKeydown($event, item.opt)"
                  >
                    <span data-part="option-check" aria-hidden="true">{{
                      item.opt === modelValue ? "✓" : ""
                    }}</span>
                    <span data-part="option-label">{{ displayValue(item.opt) }}</span>
                  </button>
                </li>
              </template>
              <li v-if="!loading && matched.length === 0" data-part="empty">{{ emptyText }}</li>
            </ul>
          </div>
        </LiquidGlass>
      </div>
      <template v-if="menu">
        <div
          class="fixed inset-0"
          :style="{ zIndex: Z_INDEX + 1 }"
          @click="closeMenu"
          @contextmenu.prevent="closeMenu"
        />
        <div data-part="context-menu-anchor">
          <LiquidGlass
            :displacement-scale="28"
            :blur-amount="0.06"
            :saturation="140"
            :aberration-intensity="2"
            :elasticity="lgMotionEnabled ? 0.05 : 0"
            :corner-radius="14"
            :over-light="!isDark"
            :global-mouse-pos="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
            :mouse-offset="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
            :mode="GlassMode.standard"
            padding="0"
            :style="{
              position: 'fixed',
              left: `${menuPos.left}px`,
              top: `${menuPos.top}px`,
              zIndex: Z_INDEX + 2,
            }"
          >
            <div
              ref="menuEl"
              data-part="context-menu"
              role="menu"
              aria-label="选项操作"
              @keydown="onMenuKeydown"
            >
              <button
                v-for="action in menu.actions"
                :key="action.label"
                type="button"
                data-part="context-menu-item"
                role="menuitem"
                @click="runContextAction(action)"
              >
                {{ action.label }}
              </button>
            </div>
          </LiquidGlass>
        </div>
      </template>
    </Teleport>
  </div>
</template>

<style scoped>
[data-part="dropdown"] {
  --dropdown-width: 240px;
  width: var(--dropdown-width);
}

[data-part="trigger-slot"] {
  position: relative;
  height: 44px;
}

[data-part="trigger"] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  box-sizing: border-box;
  width: var(--dropdown-width);
  min-height: 44px;
  padding: 0 16px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--color-text-primary);
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
}

[data-part="trigger"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: -2px;
}

/* 触发器里的提示宿主撑满文本区，标签在宿主内截断 */
[data-part="trigger"] :deep([data-part="tooltip-host"]) {
  flex: 1;
  min-width: 0;
}

[data-part="label"] {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-shadow: var(--glass-text-shadow);
}

[data-part="label"][data-placeholder="true"] {
  color: var(--color-text-secondary);
}

[data-part="chevron"] {
  flex: none;
  font-size: 0.75rem;
  line-height: 1;
  color: var(--color-text-secondary);
  text-shadow: var(--glass-text-shadow);
}

/* LiquidGlass 的定位/高光层都用 translate(-50%,-50%) 居中在定位点；面板要左上角对齐锚点，
   把这些层统一抵消掉（按钮自身的位移不受影响） */
[data-part="panel-anchor"] :deep(div),
[data-part="panel-anchor"] :deep(span),
[data-part="context-menu-anchor"] :deep(div),
[data-part="context-menu-anchor"] :deep(span) {
  transform: none !important;
}

/* LiquidGlass 本身只有模糊没有底色、阴影也偏重，补上与侧边栏一致的玻璃底色、描边与阴影 */
[data-part="panel-anchor"] :deep(.glass),
[data-part="context-menu-anchor"] :deep(.glass) {
  background-color: var(--sidebar-glass-bg);
  border: 1px solid var(--sidebar-glass-border);
  box-shadow: var(--sidebar-glass-shadow) !important;
}

[data-part="panel"] {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 8px;
  color: var(--color-text-primary);
  font: 400 0.875rem/1.4 var(--font-sans);
  text-shadow: var(--glass-text-shadow);
}

[data-part="search"] {
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
}

/* 清除搜索词按钮以输入框自身为定位基准，避免依赖搜索区的 padding 数值 */
[data-part="search-field"] {
  position: relative;
  height: 40px;
}

[data-part="search-input"] {
  box-sizing: border-box;
  width: 100%;
  height: 40px;
  padding: 0 44px 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: transparent;
  color: var(--color-text-primary);
  font: inherit;
  outline: none;
}

[data-part="search-input"]::placeholder {
  color: var(--color-text-secondary);
}

[data-part="search-input"]:focus-visible {
  border-color: var(--color-focus-ring);
  box-shadow: 0 0 0 2px var(--color-focus-ring);
}

/* 桌面端按 HIG macOS 控制尺寸（默认 28x28），取 32x32，能完整落在 40px 输入框内 */
[data-part="clear-query"],
[data-part="clear-filter"] {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--color-text-secondary);
  font: inherit;
  font-size: 0.75rem;
  cursor: pointer;
}

/* 清除搜索词按钮靠 flex 居中在输入框内右侧，不用 transform，避免被面板抵消 LiquidGlass 的 :deep(div/span) 规则波及 */
[data-part="search-clear-slot"] {
  position: absolute;
  top: 0;
  right: 4px;
  height: 40px;
  display: flex;
  align-items: center;
}

[data-part="clear-query"]:hover,
[data-part="clear-filter"]:hover {
  background: var(--color-hover-bg);
  color: var(--color-text-primary);
}

[data-part="clear-query"]:focus-visible,
[data-part="clear-filter"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: -2px;
}

[data-part="filter-row"] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 44px;
  padding-left: 12px;
  border-bottom: 1px solid var(--color-border);
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

[data-part="filter-text"] {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

[data-part="list"] {
  margin: 0;
  padding: 4px 0;
  list-style: none;
  max-height: 264px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--color-border) transparent;
}

[data-part="list"]::-webkit-scrollbar {
  width: 8px;
}

[data-part="list"]::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: var(--color-border);
}

[data-part="list"]::-webkit-scrollbar-track {
  background: transparent;
}

[data-part="group-label"] {
  padding: 6px 12px 2px;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-shadow: var(--glass-text-shadow);
}

[data-part="option"] {
  display: flex;
  align-items: center;
  gap: 8px;
  box-sizing: border-box;
  width: 100%;
  min-height: 44px;
  padding: 0 12px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--color-text-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
}

[data-part="option"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: -2px;
}

[data-part="option"][data-selected="true"] {
  font-weight: 700;
}

[data-part="option"][data-active="true"] {
  background: var(--color-accent);
  color: var(--color-accent-text);
}

[data-part="option-check"] {
  flex: none;
  width: 1rem;
  font-size: 0.75rem;
  line-height: 1;
}

[data-part="option-label"] {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

[data-part="context-menu"] {
  display: flex;
  flex-direction: column;
  padding: 4px;
  color: var(--color-text-primary);
  font: 400 0.875rem/1.4 var(--font-sans);
  text-shadow: var(--glass-text-shadow);
}

[data-part="context-menu-item"] {
  display: flex;
  align-items: center;
  min-height: 36px;
  padding: 0 12px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}

[data-part="context-menu-item"]:hover,
[data-part="context-menu-item"]:focus-visible {
  background: var(--color-hover-bg);
}

[data-part="context-menu-item"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: -2px;
}

[data-part="notice"] {
  margin: 0;
  padding: 8px 12px;
  border-bottom: 1px solid var(--color-border);
  font-size: 0.75rem;
  line-height: 1.4;
  color: var(--color-text-secondary);
}

[data-part="empty"] {
  padding: 12px;
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}
</style>
