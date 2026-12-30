<script setup lang="ts">
import { ref } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import { SYMBOL_ICONS } from "../lib/icons";

defineProps<{
  isDark: boolean;
}>();

const stageRef = ref<HTMLElement>();
</script>

<template>
  <section data-part="demo" aria-labelledby="common-icons-title">
    <header data-part="header">
      <h2 id="common-icons-title" data-part="title">常用图标</h2>
      <p data-part="desc">展示常用 SF Symbols 图标。</p>
    </header>
    <div ref="stageRef" data-part="stage">
      <LiquidGlass
        :displacement-scale="40"
        :blur-amount="0.08"
        :saturation="140"
        :aberration-intensity="2"
        :elasticity="0.1"
        :corner-radius="24"
        :over-light="!isDark"
        :mouse-container="stageRef"
        :mode="GlassMode.standard"
        :style="{ position: 'absolute', top: '50%', left: '50%' }"
        padding="20px 28px"
      >
        <ul data-part="icon-list">
          <li v-for="icon in SYMBOL_ICONS" :key="icon.codePoint" data-part="icon-item">
            <span data-part="glyph" role="img" :aria-label="icon.name">{{ icon.glyph }}</span>
            <span data-part="code">{{ icon.codePoint }}</span>
          </li>
        </ul>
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
  gap: 8px;
}

[data-part="glyph"] {
  font-family: "SF Symbols 4", var(--font-sans);
  font-size: 3rem;
  line-height: 1;
  color: #ffffff;
  text-shadow: 0 1px 6px rgba(0, 0, 0, 0.35);
}

[data-part="code"] {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
}
</style>
