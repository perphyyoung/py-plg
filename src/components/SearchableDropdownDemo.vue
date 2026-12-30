<script setup lang="ts">
import { computed, ref } from "vue";
import SearchableDropdown from "./SearchableDropdown.vue";

const OPTIONS = [
  "Apple 苹果",
  "Banana 香蕉",
  "Cherry 樱桃",
  "Grape 葡萄",
  "Vue 3",
  "TypeScript",
  "Liquid Glass",
  "常用图标 Common Icons",
  "可搜索下拉框",
];

const selected = ref("");

const searchPlaceholder = computed(() => `在 ${OPTIONS.length} 个选项中筛选`);
</script>

<template>
  <section data-part="demo" aria-labelledby="searchable-dropdown-title">
    <header data-part="header">
      <h2 id="searchable-dropdown-title" data-part="title">下拉框</h2>
      <p data-part="desc">
        可搜索下拉框（Searchable dropdown）：展开后可按关键字筛选选项，并可一键清除当前筛选。
      </p>
    </header>
    <div data-part="stage">
      <div data-part="control">
        <SearchableDropdown
          v-model="selected"
          :options="OPTIONS"
          placeholder="请选择"
          :search-placeholder="searchPlaceholder"
          empty-text="没有匹配的选项"
        />
      </div>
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
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 360px;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  overflow: hidden;
  background: var(--stage-dropdown-bg);
}

[data-part="control"] {
  width: 240px;
}
</style>
