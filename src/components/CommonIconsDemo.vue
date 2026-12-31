<script setup lang="ts">
import { ref } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import { STATIC_MOUSE_POINT, lgMotionEnabled } from "../composables/use-lg-motion";
import { showToast } from "../composables/use-toast";
import { SYMBOL_ICONS } from "../lib/icons";

defineProps<{
  isDark: boolean;
}>();

const stageRef = ref<HTMLElement>();

function handleIconClick(icon: {
  name: string;
  codePoint: string;
  tone?: "success" | "warning" | "error";
}): void {
  showToast(`已点击：${icon.name}（${icon.codePoint}）`, icon.tone ?? "info");
}
</script>

<template>
  <section data-part="demo" aria-labelledby="common-icons-title">
    <header data-part="header">
      <h2 id="common-icons-title" data-part="title">常用图标</h2>
      <p data-part="desc">展示常用 SF Symbols 图标。</p>
    </header>
    <div ref="stageRef" data-part="stage">
      <ul data-part="icon-list">
        <li v-for="icon in SYMBOL_ICONS" :key="icon.codePoint" data-part="icon-item">
          <div data-part="icon-tile">
            <LiquidGlass
              :displacement-scale="40"
              :blur-amount="0.08"
              :saturation="140"
              :aberration-intensity="2"
              :elasticity="lgMotionEnabled ? 0.1 : 0"
              :corner-radius="24"
              :over-light="!isDark"
              :mouse-container="lgMotionEnabled ? stageRef : undefined"
              :global-mouse-pos="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
              :mouse-offset="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
              :mode="GlassMode.standard"
              :style="{ position: 'absolute', top: '50%', left: '50%' }"
              padding="var(--icon-tile-padding)"
              :on-click="lgMotionEnabled ? () => handleIconClick(icon) : undefined"
            >
              <button
                type="button"
                data-part="icon-button"
                :data-tone="icon.tone"
                :aria-label="`${icon.name} ${icon.codePoint}`"
                @click.stop="handleIconClick(icon)"
              >
                <span data-part="glyph" role="img" :aria-label="icon.name">{{ icon.glyph }}</span>
              </button>
            </LiquidGlass>
          </div>
          <span data-part="code">{{ icon.codePoint }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
[data-part="demo"] {
  --icon-size: 3rem;
  --icon-tile-padding: 20px;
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
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  overflow: hidden;
  background: var(--stage-icons-bg);
}

[data-part="icon-list"] {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20px;
}

[data-part="icon-item"] {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

[data-part="icon-tile"] {
  position: relative;
  width: calc(var(--icon-size) + var(--icon-tile-padding) * 2);
  height: calc(var(--icon-size) + var(--icon-tile-padding) * 2);
}

[data-part="icon-button"] {
  position: relative;
  width: var(--icon-size);
  height: var(--icon-size);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 12px;
  background: transparent;
  cursor: pointer;
}

/* 扩大命中区到整块玻璃，不改变字形固定盒尺寸 */
[data-part="icon-button"]::before {
  content: "";
  position: absolute;
  inset: calc(var(--icon-tile-padding) * -1);
  border-radius: 24px;
}

[data-part="icon-button"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 4px;
}

[data-part="glyph"] {
  width: var(--icon-size);
  height: var(--icon-size);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: "SF Symbols 4", var(--font-sans);
  font-size: var(--icon-size);
  line-height: 1;
  color: #ffffff;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.35);
}

/* 状态图标按 HIG 语义色绘制（浅/深主题由 style.css 的 token 自动切换） */
[data-part="icon-button"][data-tone="success"] [data-part="glyph"] {
  color: var(--color-toast-success);
}

[data-part="icon-button"][data-tone="warning"] [data-part="glyph"] {
  color: var(--color-toast-warning);
}

[data-part="icon-button"][data-tone="error"] [data-part="glyph"] {
  color: var(--color-toast-error);
}

[data-part="code"] {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
}
</style>
