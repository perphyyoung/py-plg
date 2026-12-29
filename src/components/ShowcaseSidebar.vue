<script setup lang="ts">
import { ref } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import type { ShowcaseId, ShowcaseItem } from "../lib/showcase";

defineProps<{
  items: readonly ShowcaseItem[];
  selectedId: ShowcaseId;
  isDark: boolean;
}>();

const emit = defineEmits<{
  select: [id: ShowcaseId];
  toggleTheme: [];
}>();

const listRef = ref<HTMLElement>();
</script>

<template>
  <aside>
    <div data-part="header">
      <p data-part="app-name">plg</p>
      <p data-part="app-subtitle">Vue 3 组件展示</p>
      <p data-part="material-note">所有组件统一采用 Liquid Glass 材质</p>
    </div>
    <nav ref="listRef" aria-label="组件列表">
      <ul data-part="list">
        <li v-for="item in items" :key="item.id" data-part="item-slot">
          <LiquidGlass
            :displacement-scale="item.id === selectedId ? 48 : 40"
            :blur-amount="item.id === selectedId ? 0.1 : 0.08"
            :saturation="item.id === selectedId ? 150 : 140"
            :aberration-intensity="2"
            :elasticity="item.id === selectedId ? 0.15 : 0.1"
            :corner-radius="999"
            :over-light="!isDark"
            :mouse-container="listRef"
            :mode="GlassMode.standard"
            :style="{ position: 'absolute', top: '50%', left: '50%' }"
            padding="0"
            @click="emit('select', item.id)"
          >
            <button
              type="button"
              data-part="item"
              :data-selected="item.id === selectedId"
              :aria-current="item.id === selectedId ? 'true' : 'false'"
              :aria-label="item.title"
            >
              {{ item.title }}
            </button>
          </LiquidGlass>
        </li>
      </ul>
    </nav>
    <div data-part="theme-slot">
      <LiquidGlass
        :displacement-scale="32"
        :blur-amount="0.08"
        :saturation="140"
        :aberration-intensity="2"
        :elasticity="0.1"
        :corner-radius="999"
        :over-light="!isDark"
        :mode="GlassMode.standard"
        :style="{ position: 'absolute', top: '50%', left: '50%' }"
        padding="var(--theme-toggle-padding)"
        @click="emit('toggleTheme')"
      >
        <button
          type="button"
          data-part="theme-toggle"
          aria-label="深色模式"
          :aria-pressed="isDark ? 'true' : 'false'"
        >
          <svg
            v-if="isDark"
            data-part="theme-icon"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
            />
          </svg>
          <svg v-else data-part="theme-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2" />
            <path
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"
            />
          </svg>
        </button>
      </LiquidGlass>
    </div>
  </aside>
</template>

<style scoped>
aside {
  --sidebar-width: 240px;
  --sidebar-gutter: 12px;
  --theme-toggle-padding: 12px;
  --theme-icon-size: 20px;
  width: var(--sidebar-width);
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 12px;
  padding: 20px var(--sidebar-gutter);
  border-radius: 20px;
  border: 1px solid var(--sidebar-glass-border);
  background: var(--sidebar-glass-bg);
  backdrop-filter: blur(24px) saturate(160%);
  box-shadow: var(--sidebar-glass-shadow);
  overflow-y: auto;
}

[data-part="header"] {
  padding: 0 8px;
}

[data-part="app-name"] {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

[data-part="app-subtitle"] {
  margin: 2px 0 0;
  font-size: 0.75rem;
  color: var(--color-text-secondary);
}

[data-part="material-note"] {
  margin: 4px 0 0;
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--color-text-secondary);
}

[data-part="list"] {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

[data-part="item-slot"] {
  position: relative;
  height: 44px;
}

[data-part="item"] {
  width: calc(var(--sidebar-width) - var(--sidebar-gutter) * 2);
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--color-text-primary);
  font-family: var(--font-sans);
  font-size: 0.875rem;
  font-weight: 500;
  text-align: center;
  text-shadow: var(--glass-text-shadow);
  cursor: pointer;
}

[data-part="item"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: -2px;
}

[data-part="item"][data-selected="true"] {
  background: color-mix(in srgb, var(--color-accent) 86%, transparent);
  color: var(--color-accent-text);
  font-weight: 700;
}

[data-part="theme-slot"] {
  position: relative;
  margin-top: auto;
  align-self: center;
  width: 44px;
  height: 44px;
}

[data-part="theme-toggle"] {
  width: var(--theme-icon-size);
  height: var(--theme-icon-size);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--color-text-primary);
  cursor: pointer;
}

[data-part="theme-toggle"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 8px;
}

[data-part="theme-icon"] {
  width: var(--theme-icon-size);
  height: var(--theme-icon-size);
}
</style>
