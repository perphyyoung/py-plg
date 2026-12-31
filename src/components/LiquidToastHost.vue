<script setup lang="ts">
/**
 * 全局 Toast 宿主：底部居中的 Liquid Glass 胶囊，按级别取 HIG 语义色并配状态图标。
 * 容器保持 role="status" + aria-live="polite" 常驻 DOM，提示不接收指针事件、不阻塞操作。
 */
import { computed } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import { STATIC_MOUSE_POINT, lgMotionEnabled } from "../composables/use-lg-motion";
import { dismissToast, toastState, type ToastLevel } from "../composables/use-toast";
import { SYMBOL_ICONS } from "../lib/icons";

defineProps<{
  isDark: boolean;
}>();

/** 级别 → 图标码点（图标见 icons.ts；info 不配图标，靠蓝色+文案传达） */
const LEVEL_ICON_CODE_POINT: Partial<Record<ToastLevel, string>> = {
  success: "EBCE",
  warning: "EC10",
  error: "EC07",
};

const levelGlyph = computed(() => {
  const codePoint = LEVEL_ICON_CODE_POINT[toastState.level];
  if (!codePoint) return "";
  return SYMBOL_ICONS.find((icon) => icon.codePoint === codePoint)?.glyph ?? "";
});
</script>

<template>
  <Teleport to="body">
    <div data-part="toast-host" role="status" aria-live="polite" aria-atomic="true">
      <Transition name="toast">
        <div
          v-if="toastState.message"
          key="toast"
          data-part="toast-anchor"
          role="button"
          tabindex="0"
          aria-label="关闭提示"
          :data-level="toastState.level"
          @click="dismissToast()"
          @keydown.enter.prevent="dismissToast()"
          @keydown.space.prevent="dismissToast()"
        >
          <LiquidGlass
            :displacement-scale="24"
            :blur-amount="0.06"
            :saturation="140"
            :aberration-intensity="2"
            :elasticity="lgMotionEnabled ? 0.05 : 0"
            :corner-radius="999"
            :over-light="!isDark"
            :global-mouse-pos="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
            :mouse-offset="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
            :mode="GlassMode.standard"
            :style="{ position: 'absolute', top: '50%', left: '50%' }"
            padding="6px 14px"
          >
            <span data-part="toast-content">
              <span
                v-if="levelGlyph"
                data-part="toast-icon"
                aria-hidden="true"
                :data-glyph="levelGlyph"
              ></span>
              <span data-part="toast-text">{{ toastState.message }}</span>
            </span>
          </LiquidGlass>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
[data-part="toast-host"] {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 32px;
  height: 64px;
  z-index: 2000;
  pointer-events: none;
}

/* LiquidGlass 内置高光层尺寸停在默认 270×69 不随内容更新，会在 toast 外圈多描一层边框 */
[data-part="toast-anchor"] :deep(span:not([data-part]):not(.glass__warp)) {
  display: none;
}

[data-part="toast-host"] :deep(.glass) {
  background-color: var(--sidebar-glass-bg);
  border: 1px solid color-mix(in srgb, var(--toast-accent) 55%, var(--sidebar-glass-border));
  box-shadow:
    var(--sidebar-glass-shadow),
    0 0 18px color-mix(in srgb, var(--toast-accent) 30%, transparent) !important;
  /* 仅可见胶囊本体接收点击；宿主与锚点保持不拦截，空白区域点击穿透 */
  pointer-events: auto;
  cursor: pointer;
}

/* 淡出期间不再拦截点击，避免正在消失的胶囊挡住下方元素 */
.toast-leave-active :deep(.glass) {
  pointer-events: none !important;
}

[data-part="toast-anchor"]:focus-visible {
  outline: none;
}

[data-part="toast-anchor"]:focus-visible :deep(.glass) {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

/* 锚点铺满宿主：入场/离场期间与结束后都是同一尺寸的定位基准，避免 Glass 的 50% 定位发生切换 */
[data-part="toast-anchor"] {
  position: absolute;
  inset: 0;
  --toast-accent: var(--color-toast-info);
}

[data-part="toast-anchor"][data-level="success"] {
  --toast-accent: var(--color-toast-success);
}

[data-part="toast-anchor"][data-level="warning"] {
  --toast-accent: var(--color-toast-warning);
}

[data-part="toast-anchor"][data-level="error"] {
  --toast-accent: var(--color-toast-error);
}

[data-part="toast-content"] {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

/* 图标用伪元素绘制：不进入 DOM 文本，role="status" 的文案断言保持纯文案 */
[data-part="toast-icon"]::before {
  content: attr(data-glyph);
  font-family: "SF Symbols 4", var(--font-sans);
  font-size: 0.875rem;
  line-height: 1;
  color: var(--toast-accent);
}

[data-part="toast-text"] {
  display: block;
  max-width: 60vw;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--toast-accent);
  font: 500 0.8125rem/1.4 var(--font-sans);
  text-shadow: var(--glass-text-shadow);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 150ms ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
}
</style>
