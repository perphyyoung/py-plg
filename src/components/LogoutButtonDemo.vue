<script setup lang="ts">
import { ref } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import { STATIC_MOUSE_POINT, lgMotionEnabled } from "../composables/use-lg-motion";

defineProps<{
  isDark: boolean;
}>();

const stageRef = ref<HTMLElement>();
const feedback = ref("");

function handleLogout(): void {
  feedback.value = "已点击退出登录按钮";
  void window.api.log("info", "[ui] 点击退出登录按钮");
}
</script>

<template>
  <section data-part="demo" aria-labelledby="logout-button-title">
    <header data-part="header">
      <h2 id="logout-button-title" data-part="title">按钮</h2>
      <p data-part="desc">点击后给出操作反馈，展示悬停与按压状态。</p>
    </header>
    <div ref="stageRef" data-part="stage">
      <LiquidGlass
        :displacement-scale="64"
        :blur-amount="0.1"
        :saturation="130"
        :aberration-intensity="2"
        :elasticity="lgMotionEnabled ? 0.35 : 0"
        :corner-radius="100"
        :over-light="!isDark"
        :mouse-container="lgMotionEnabled ? stageRef : undefined"
        :global-mouse-pos="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mouse-offset="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mode="GlassMode.standard"
        padding="8px 16px"
        :style="{ position: 'absolute', top: '50%', left: '50%' }"
        :on-click="lgMotionEnabled ? handleLogout : undefined"
      >
        <button type="button" data-part="logout-button" @click.stop="handleLogout">
          <span>退出登录</span>
          <svg data-part="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
        </button>
      </LiquidGlass>
    </div>
    <div data-part="feedback-slot" role="status" aria-live="polite">
      <LiquidGlass
        v-if="feedback"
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
        <span data-part="feedback">{{ feedback }}</span>
      </LiquidGlass>
    </div>
  </section>
</template>

<style scoped>
[data-part="demo"] {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

[data-part="header"] {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

[data-part="title"] {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

[data-part="desc"] {
  margin: 0;
  font-size: 0.875rem;
  color: var(--color-text-secondary);
}

[data-part="stage"] {
  position: relative;
  min-height: 360px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  overflow: hidden;
  background: var(--stage-button-bg);
}

[data-part="logout-button"] {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0;
  border: none;
  background: transparent;
  color: #ffffff;
  font-family: var(--font-sans);
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
  cursor: pointer;
}

/* 扩大命中区到整块玻璃 */
[data-part="logout-button"]::before {
  content: "";
  position: absolute;
  inset: -8px -16px;
  border-radius: 999px;
}

[data-part="logout-button"]:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 4px;
  border-radius: 8px;
}

[data-part="icon"] {
  width: 20px;
  height: 20px;
}

[data-part="feedback-slot"] {
  position: relative;
  height: 32px;
}

[data-part="feedback"] {
  display: block;
  color: var(--color-text-primary);
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.5;
  text-shadow: var(--glass-text-shadow);
}
</style>
