<script setup lang="ts">
/**
 * TagChip - Liquid Glass 风格标签胶囊（适配浅/深主题）。
 * - variant: checked 半透明玻璃紫（默认）/ solid 实心强调紫（选中态，加粗）
 * - size: md 使用 LiquidGlass 胶囊；sm 使用 token 化 CSS 玻璃壳，避免密集小标签堆叠实例
 * - count: 前置实心计数徽章
 * - removable: 右上角玻璃圆按钮 ✕，hover/focus-within 显示，点击派发 remove
 * - dimOnHover: hover/focus 时名称淡出，配合父级操作按钮
 * - interactive: true 时内部标签为原生 button（可点击/可聚焦）；否则为 span
 * 默认插槽传标签名；attrs 中 class/style 留在根容器，点击/aria 等透传到内部按钮。
 */
import { computed, useAttrs } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    variant?: "solid" | "checked";
    size?: "sm" | "md";
    count?: number | null;
    removable?: boolean;
    dimOnHover?: boolean;
    interactive?: boolean;
    isDark: boolean;
    mouseContainer?: HTMLElement;
  }>(),
  {
    variant: "checked",
    size: "md",
    count: null,
    removable: false,
    dimOnHover: false,
    interactive: false,
    mouseContainer: undefined,
  },
);

const emit = defineEmits<{ (e: "remove"): void }>();

const attrs = useAttrs();
const useLiquidGlass = computed(() => props.size !== "sm");

function omitClassStyle(source: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(source)) {
    if (key !== "class" && key !== "style") result[key] = value;
  }
  return result;
}

const rootAttrs = computed(() => {
  if (!props.interactive) return attrs;
  return {
    class: attrs.class,
    style: attrs.style,
  };
});

const labelAttrs = computed(() => (props.interactive ? omitClassStyle(attrs) : {}));
</script>

<template>
  <span
    data-part="tag-chip"
    :data-variant="variant"
    :data-size="size"
    :data-interactive="interactive ? 'true' : 'false'"
    v-bind="rootAttrs"
  >
    <span v-if="useLiquidGlass" data-part="tag-glass-wrap">
      <LiquidGlass
        :displacement-scale="32"
        :blur-amount="0.08"
        :saturation="140"
        :aberration-intensity="2"
        :elasticity="0.12"
        :corner-radius="999"
        :over-light="!isDark"
        :mouse-container="mouseContainer"
        :mode="GlassMode.standard"
        padding="0"
      >
        <component
          :is="interactive ? 'button' : 'span'"
          data-part="tag-label"
          :type="interactive ? 'button' : undefined"
          v-bind="labelAttrs"
        >
          <span v-if="count !== null && count !== undefined" data-part="tag-count">
            {{ count }}
          </span>
          <span data-part="tag-text" :data-dim="dimOnHover ? 'true' : 'false'">
            <slot />
          </span>
        </component>
      </LiquidGlass>
    </span>
    <span v-else data-part="tag-shell">
      <component
        :is="interactive ? 'button' : 'span'"
        data-part="tag-label"
        :type="interactive ? 'button' : undefined"
        v-bind="labelAttrs"
      >
        <span v-if="count !== null && count !== undefined" data-part="tag-count">
          {{ count }}
        </span>
        <span data-part="tag-text" :data-dim="dimOnHover ? 'true' : 'false'">
          <slot />
        </span>
      </component>
    </span>
    <button
      v-if="removable"
      type="button"
      data-part="tag-remove"
      title="删除标签"
      aria-label="删除标签"
      @click.stop="emit('remove')"
    >
      ✕
    </button>
  </span>
</template>

<style scoped>
[data-part="tag-chip"] {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: none;
  max-width: 100%;
  vertical-align: middle;
  color: var(--tag-text);
  font-family: var(--font-sans);
}

[data-part="tag-glass-wrap"],
[data-part="tag-shell"] {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  border-radius: 999px;
}

/* 隐藏 LiquidGlass 内置高光层：内容/计数变化后其尺寸不重测，会留下错位边框 */
[data-part="tag-glass-wrap"] :deep(span:not([data-part]):not(.glass__warp)) {
  display: none;
}

/* LiquidGlass 根节点默认用 translate(-50%,-50%) 居中在定位点；标签需按正常文档流排列，抵消该位移 */
[data-part="tag-glass-wrap"] :deep(div.relative) {
  transform: none !important;
}

[data-part="tag-glass-wrap"] :deep(.glass) {
  background-color: var(--tag-glass-bg);
  border: 1px solid var(--tag-glass-border);
  box-shadow:
    var(--tag-glass-shadow),
    inset 0 1px 0 var(--tag-sheen) !important;
}

[data-part="tag-chip"][data-variant="checked"] [data-part="tag-glass-wrap"] :deep(.glass):hover {
  background-color: var(--tag-glass-hover-bg);
  border-color: var(--tag-glass-hover-border);
}

[data-part="tag-chip"][data-variant="solid"] {
  color: var(--tag-solid-text);
}

[data-part="tag-chip"][data-variant="solid"] [data-part="tag-glass-wrap"] :deep(.glass) {
  background-color: var(--tag-solid-bg);
  border-color: var(--tag-solid-border);
}

[data-part="tag-chip"][data-variant="solid"] [data-part="tag-glass-wrap"] :deep(.glass):hover {
  background-color: var(--tag-solid-hover);
}

[data-part="tag-shell"] {
  background: var(--tag-glass-bg);
  border: 1px solid var(--tag-glass-border);
  box-shadow:
    var(--tag-glass-shadow),
    inset 0 1px 0 var(--tag-sheen);
  backdrop-filter: blur(12px) saturate(150%);
}

[data-part="tag-chip"][data-variant="checked"] [data-part="tag-shell"]:hover {
  background: var(--tag-glass-hover-bg);
  border-color: var(--tag-glass-hover-border);
}

[data-part="tag-chip"][data-variant="solid"] [data-part="tag-shell"] {
  background: var(--tag-solid-bg);
  border-color: var(--tag-solid-border);
}

[data-part="tag-chip"][data-variant="solid"] [data-part="tag-shell"]:hover {
  background: var(--tag-solid-hover);
}

[data-part="tag-label"] {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  height: 28px;
  padding: 0 10px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--tag-text);
  font: 600 0.8125rem/1.2 var(--font-sans);
  text-shadow: var(--glass-text-shadow);
  white-space: nowrap;
}

[data-part="tag-chip"][data-variant="solid"] [data-part="tag-label"] {
  color: var(--tag-solid-text);
  font-weight: 700;
}

[data-part="tag-chip"][data-size="sm"] [data-part="tag-label"] {
  height: 24px;
  padding: 0 8px;
  font-size: 0.75rem;
  font-weight: 500;
}

button[data-part="tag-label"] {
  cursor: pointer;
}

[data-part="tag-chip"]:has([data-part="tag-label"]:focus-visible) {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
  border-radius: 999px;
}

[data-part="tag-text"] {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

[data-part="tag-text"][data-dim="true"] {
  transition: opacity 150ms ease;
}

[data-part="tag-chip"]:hover [data-part="tag-text"][data-dim="true"],
[data-part="tag-chip"]:focus-within [data-part="tag-text"][data-dim="true"] {
  opacity: 0.3;
}

[data-part="tag-count"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  min-width: 16px;
  height: 16px;
  margin-right: 6px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--tag-count-bg);
  color: var(--tag-count-text);
  font: 700 0.75rem/1 var(--font-sans);
  font-variant-numeric: tabular-nums;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
}

[data-part="tag-remove"] {
  position: absolute;
  top: -8px;
  right: -8px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid var(--tag-action-border);
  background: var(--tag-action-bg);
  color: var(--tag-action-text);
  box-shadow: var(--tag-action-shadow);
  backdrop-filter: blur(12px) saturate(150%);
  font: 600 0.75rem/1 var(--font-sans);
  cursor: pointer;
  opacity: 0;
  transform: scale(0.9);
  transition:
    opacity 150ms ease,
    transform 150ms ease,
    color 150ms ease;
}

[data-part="tag-chip"]:hover [data-part="tag-remove"],
[data-part="tag-chip"]:focus-within [data-part="tag-remove"] {
  opacity: 1;
  transform: scale(1);
}

[data-part="tag-remove"]:hover,
[data-part="tag-remove"]:focus-visible {
  color: var(--tag-action-danger);
}

[data-part="tag-remove"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}
</style>
