<script setup lang="ts">
/**
 * Liquid Glass 提示气泡：替代原生 title 的悬停/聚焦提示。
 * 通过 Teleport 渲染到 body 并 fixed 定位在宿主元素下方，避免被面板的 overflow: hidden 裁剪。
 */
import { ref, watch } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import { STATIC_MOUSE_POINT, lgMotionEnabled } from "../composables/use-lg-motion";

const props = withDefaults(
  defineProps<{
    label: string;
    isDark: boolean;
    /** 为 true 时不显示提示（如宿主文本未被截断） */
    disabled?: boolean;
    zIndex?: number;
  }>(),
  {
    disabled: false,
    zIndex: 1001,
  },
);

/** LiquidGlass 用 translate(-50%,-50%) 居中在定位点，所以把定位点下移到气泡中心（半高 12px） */
const TOOLTIP_HALF_HEIGHT = 12;
const GAP = 6;

const host = ref<HTMLElement | null>(null);
const visible = ref(false);
const anchor = ref<{ x: number; y: number } | null>(null);

function show() {
  if (props.disabled) return;
  const el = host.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  anchor.value = {
    x: rect.left + rect.width / 2,
    y: rect.bottom + GAP + TOOLTIP_HALF_HEIGHT,
  };
  visible.value = true;
}

function hide() {
  visible.value = false;
}

// 显示期间条件变为不可用（如文本由截断恢复完整）时立即收起
watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) hide();
  },
);
</script>

<template>
  <span
    ref="host"
    data-part="tooltip-host"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
  >
    <slot />
  </span>
  <Teleport to="body">
    <div v-if="visible && anchor" data-part="tooltip-anchor">
      <LiquidGlass
        :displacement-scale="28"
        :blur-amount="0.06"
        :saturation="140"
        :aberration-intensity="2"
        :elasticity="lgMotionEnabled ? 0.05 : 0"
        :corner-radius="999"
        :over-light="!isDark"
        :global-mouse-pos="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mouse-offset="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mode="GlassMode.standard"
        padding="4px 10px"
        :style="{
          position: 'fixed',
          left: `${anchor.x}px`,
          top: `${anchor.y}px`,
          zIndex: props.zIndex,
        }"
      >
        <span data-part="tooltip" role="tooltip">{{ label }}</span>
      </LiquidGlass>
    </div>
  </Teleport>
</template>

<style scoped>
[data-part="tooltip-host"] {
  display: inline-flex;
}

/* 提示气泡只做展示：不接收指针事件，避免遮住并拦截下方控件的点击 */
[data-part="tooltip-anchor"] {
  pointer-events: none;
}

/* LiquidGlass 没有底色，补上与面板一致的玻璃底色、描边与小阴影 */
[data-part="tooltip-anchor"] :deep(.glass) {
  background-color: var(--sidebar-glass-bg);
  border: 1px solid var(--sidebar-glass-border);
  box-shadow: var(--sidebar-glass-shadow) !important;
}

[data-part="tooltip"] {
  display: block;
  color: var(--color-text-primary);
  font: 600 0.75rem/1 var(--font-sans);
  white-space: nowrap;
  text-shadow: var(--glass-text-shadow);
}
</style>
