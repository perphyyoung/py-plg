<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import { STATIC_MOUSE_POINT, lgMotionEnabled, toggleLgMotion } from "../composables/use-lg-motion";

defineProps<{
  isDark: boolean;
}>();

const emit = defineEmits<{ close: [] }>();

const closeButton = ref<HTMLButtonElement | null>(null);

function onKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") emit("close");
}

onMounted(() => {
  window.addEventListener("keydown", onKeydown);
  closeButton.value?.focus();
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <Teleport to="body">
    <div data-part="settings-overlay" @click.self="emit('close')">
      <LiquidGlass
        :displacement-scale="32"
        :blur-amount="0.08"
        :saturation="140"
        :aberration-intensity="2"
        :elasticity="lgMotionEnabled ? 0.08 : 0"
        :corner-radius="20"
        :over-light="!isDark"
        :global-mouse-pos="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mouse-offset="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mode="GlassMode.standard"
        padding="0"
        :style="{ position: 'fixed', top: '50%', left: '50%', zIndex: 2100 }"
      >
        <div
          data-part="settings-content"
          role="dialog"
          aria-modal="true"
          aria-labelledby="settings-title"
        >
          <header data-part="settings-header">
            <h2 id="settings-title" data-part="settings-title">设置</h2>
            <button
              ref="closeButton"
              type="button"
              data-part="settings-close"
              aria-label="关闭设置"
              @click="emit('close')"
            >
              ✕
            </button>
          </header>
          <button
            type="button"
            role="switch"
            :aria-checked="lgMotionEnabled ? 'true' : 'false'"
            data-part="motion-switch"
            @click="toggleLgMotion"
          >
            <span data-part="switch-track" aria-hidden="true">
              <span data-part="switch-thumb"></span>
            </span>
            <span data-part="motion-switch-label">启用 Liquid Glass 动画</span>
          </button>
          <p data-part="settings-hint">
            关闭后保留 Liquid Glass 样式，仅禁用弹性、按压与过渡动画。
          </p>
        </div>
      </LiquidGlass>
    </div>
  </Teleport>
</template>

<style scoped>
[data-part="settings-overlay"] {
  position: fixed;
  inset: 0;
  z-index: 2099;
  background: rgba(0, 0, 0, 0.35);
}

/* 隐藏 LiquidGlass 内置高光层，用统一 token 玻璃底色/描边/阴影 */
[data-part="settings-overlay"] :deep(span:not([data-part]):not(.glass__warp)) {
  display: none;
}

[data-part="settings-overlay"] :deep(.glass) {
  background-color: var(--sidebar-glass-bg);
  border: 1px solid var(--sidebar-glass-border);
  box-shadow: var(--sidebar-glass-shadow) !important;
  transition: none !important;
}

[data-part="settings-content"] {
  width: min(340px, calc(100vw - 48px));
  padding: 20px 22px;
  color: var(--color-text-primary);
  font-family: var(--font-sans);
}

[data-part="settings-header"] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

[data-part="settings-title"] {
  margin: 0;
  font-size: 1.0625rem;
  font-weight: 700;
  line-height: 1.3;
}

[data-part="settings-close"] {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--color-text-secondary);
  font: 600 0.875rem/1 var(--font-sans);
  cursor: pointer;
}

[data-part="settings-close"]:hover {
  background: var(--color-hover-bg);
  color: var(--color-text-primary);
}

[data-part="settings-close"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

[data-part="motion-switch"] {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  margin-top: 12px;
  padding: 0;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--color-text-primary);
  font: 500 0.875rem/1.4 var(--font-sans);
  text-align: left;
  cursor: pointer;
}

[data-part="motion-switch"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

[data-part="switch-track"] {
  position: relative;
  flex: none;
  width: 40px;
  height: 24px;
  border-radius: 999px;
  background: var(--color-border);
  transition: background-color 150ms ease;
}

[data-part="motion-switch"][aria-checked="true"] [data-part="switch-track"] {
  background: var(--color-accent);
}

[data-part="switch-thumb"] {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  transition: transform 150ms ease;
}

[data-part="motion-switch"][aria-checked="true"] [data-part="switch-thumb"] {
  transform: translateX(16px);
}

[data-part="settings-hint"] {
  margin: 8px 0 0;
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--color-text-secondary);
}
</style>
