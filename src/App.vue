<script setup lang="ts">
import { onMounted, ref, watchEffect } from "vue";
import CommonIconsDemo from "./components/CommonIconsDemo.vue";
import LiquidToastHost from "./components/LiquidToastHost.vue";
import LogoutButtonDemo from "./components/LogoutButtonDemo.vue";
import SearchableDropdownDemo from "./components/SearchableDropdownDemo.vue";
import SettingsDialog from "./components/SettingsDialog.vue";
import ShowcaseSidebar from "./components/ShowcaseSidebar.vue";
import TagDemo from "./components/TagDemo.vue";
import UserInfoCardDemo from "./components/UserInfoCardDemo.vue";
import VditorDemo from "./components/VditorDemo.vue";
import { initLgMotion, lgMotionEnabled } from "./composables/use-lg-motion";
import { useTheme } from "./composables/use-theme";
import {
  SHOWCASE_ITEMS,
  loadSelectedShowcase,
  saveSelectedShowcase,
  type ShowcaseId,
} from "./lib/showcase";

initLgMotion();
const { isDark, mode, toggle: toggleTheme } = useTheme();
const selectedId = ref<ShowcaseId>(loadSelectedShowcase());
const settingsOpen = ref(false);

watchEffect(() => {
  document.documentElement.dataset.theme = mode.value;
  document.documentElement.dataset.lgMotion = lgMotionEnabled.value ? "on" : "off";
});

function handleSelect(id: ShowcaseId): void {
  selectedId.value = id;
  saveSelectedShowcase(id);
}

onMounted(() => {
  void window.api.log("info", "[ui] 应用已启动");
});
</script>

<template>
  <div
    data-part="shell"
    data-testid="app-shell"
    :data-theme="mode"
    :data-lg-motion="lgMotionEnabled ? 'on' : 'off'"
  >
    <ShowcaseSidebar
      :items="SHOWCASE_ITEMS"
      :selected-id="selectedId"
      :is-dark="isDark"
      @select="handleSelect"
      @toggle-theme="toggleTheme"
      @open-settings="settingsOpen = true"
    />
    <main data-part="showcase" aria-label="组件展示">
      <CommonIconsDemo v-if="selectedId === 'common-icons'" :is-dark="isDark" />
      <UserInfoCardDemo v-else-if="selectedId === 'user-info-card'" :is-dark="isDark" />
      <LogoutButtonDemo v-else-if="selectedId === 'logout-button'" :is-dark="isDark" />
      <SearchableDropdownDemo v-else-if="selectedId === 'searchable-dropdown'" :is-dark="isDark" />
      <VditorDemo v-else-if="selectedId === 'vditor'" :is-dark="isDark" />
      <TagDemo v-else />
    </main>
    <LiquidToastHost :is-dark="isDark" />
    <SettingsDialog v-if="settingsOpen" :is-dark="isDark" @close="settingsOpen = false" />
  </div>
</template>

<style scoped>
[data-part="shell"] {
  display: flex;
  height: 100%;
  background: var(--color-window-bg);
  color: var(--color-text-primary);
}

[data-part="showcase"] {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  padding: 32px;
}
</style>
