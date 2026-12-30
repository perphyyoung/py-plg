<script setup lang="ts">
/**
 * 全局 Toast 宿主：底部居中的 Liquid Glass 胶囊，显示 use-toast 的当前提示。
 * 容器保持 role="status" + aria-live="polite" 常驻 DOM，提示不接收指针事件、不阻塞操作。
 */
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import { toastState } from "../composables/use-toast";

defineProps<{
  isDark: boolean;
}>();
</script>

<template>
  <Teleport to="body">
    <div data-part="toast-host" role="status" aria-live="polite" aria-atomic="true">
      <Transition name="toast">
        <div v-if="toastState.message" key="toast" data-part="toast-anchor">
          <LiquidGlass
            :displacement-scale="24"
            :blur-amount="0.06"
            :saturation="140"
            :aberration-intensity="2"
            :elasticity="0.05"
            :corner-radius="999"
            :over-light="!isDark"
            :mode="GlassMode.standard"
            :style="{ position: 'absolute', top: '50%', left: '50%' }"
            padding="6px 14px"
          >
            <span data-part="toast-text">{{ toastState.message }}</span>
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

[data-part="toast-host"] :deep(.glass) {
  background-color: var(--sidebar-glass-bg);
  border: 1px solid var(--sidebar-glass-border);
  box-shadow: var(--sidebar-glass-shadow) !important;
}

/* 锚点铺满宿主：入场/离场期间与结束后都是同一尺寸的定位基准，避免 Glass 的 50% 定位发生切换 */
[data-part="toast-anchor"] {
  position: absolute;
  inset: 0;
}

[data-part="toast-text"] {
  display: block;
  max-width: 60vw;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--color-text-primary);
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
