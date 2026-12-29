<script setup lang="ts">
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
</script>

<template>
  <aside>
    <div data-part="header">
      <p data-part="app-name">plg</p>
      <p data-part="app-subtitle">Vue 3 组件展示</p>
      <p data-part="material-note">所有组件统一采用 Liquid Glass 材质</p>
    </div>
    <nav aria-label="组件列表">
      <ul data-part="list">
        <li v-for="item in items" :key="item.id">
          <button
            type="button"
            data-part="item"
            :data-selected="item.id === selectedId"
            :aria-current="item.id === selectedId ? 'true' : 'false'"
            :aria-label="item.title"
            @click="emit('select', item.id)"
          >
            {{ item.title }}
          </button>
        </li>
      </ul>
    </nav>
    <button
      type="button"
      data-part="theme-toggle"
      aria-label="深色模式"
      :aria-pressed="isDark ? 'true' : 'false'"
      @click="emit('toggleTheme')"
    >
      <svg v-if="isDark" data-part="theme-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
  </aside>
</template>

<style scoped>
aside {
  width: 240px;
  flex: none;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 12px;
  background: var(--color-sidebar-bg);
  border-right: 1px solid var(--color-border);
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
  gap: 4px;
}

[data-part="item"] {
  width: 100%;
  min-height: 44px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--color-text-primary);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition:
    background-color 150ms ease,
    color 150ms ease,
    transform 150ms ease;
}

[data-part="item"]:hover {
  background: var(--color-hover-bg);
  transform: translateY(-1px);
}

[data-part="item"]:active {
  transform: translateY(0);
}

[data-part="item"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

[data-part="item"][data-selected="true"],
[data-part="item"][data-selected="true"]:hover {
  background: var(--color-accent);
  color: var(--color-accent-text);
  font-weight: 700;
}

[data-part="theme-toggle"] {
  margin-top: auto;
  align-self: center;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: transparent;
  color: var(--color-text-primary);
  cursor: pointer;
  transition:
    background-color 150ms ease,
    transform 150ms ease;
}

[data-part="theme-toggle"]:hover {
  background: var(--color-hover-bg);
  transform: translateY(-1px);
}

[data-part="theme-toggle"]:active {
  transform: translateY(0);
}

[data-part="theme-toggle"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

[data-part="theme-icon"] {
  width: 18px;
  height: 18px;
  flex: none;
}

@media (prefers-reduced-motion: reduce) {
  [data-part="item"],
  [data-part="theme-toggle"] {
    transition: none;
  }

  [data-part="item"]:hover,
  [data-part="item"]:active,
  [data-part="theme-toggle"]:hover,
  [data-part="theme-toggle"]:active {
    transform: none;
  }
}
</style>
