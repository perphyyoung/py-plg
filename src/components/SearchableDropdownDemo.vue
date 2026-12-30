<script setup lang="ts">
import { computed, ref } from "vue";
import FontFamilySelect from "./FontFamilySelect.vue";
import SearchableDropdown from "./SearchableDropdown.vue";
import { buildFontFamilyValue } from "../lib/font";

defineProps<{
  isDark: boolean;
}>();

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
  "Advanced Configuration and Power Interface 高级配置与电源接口",
  "International Business Machines Corporation 国际商业机器公司",
];

const stageRef = ref<HTMLElement>();
const fontStageRef = ref<HTMLElement>();
const selected = ref("");
const selectedFont = ref("");

const searchPlaceholder = computed(() => `在 ${OPTIONS.length} 个选项中筛选`);
const sampleFontFamily = computed(() => buildFontFamilyValue(selectedFont.value));
</script>

<template>
  <div data-part="page">
    <section data-part="demo" aria-labelledby="searchable-dropdown-title">
      <header data-part="header">
        <h2 id="searchable-dropdown-title" data-part="title">
          1. 可搜索下拉框（Searchable dropdown）
        </h2>
        <p data-part="desc">支持输入搜索与一键清除当前筛选。</p>
      </header>
      <div ref="stageRef" data-part="stage">
        <SearchableDropdown
          v-model="selected"
          :options="OPTIONS"
          :is-dark="isDark"
          :mouse-container="stageRef"
          placeholder="请选择"
          :search-placeholder="searchPlaceholder"
          :panel-width="280"
          empty-text="没有匹配的选项"
        />
      </div>
    </section>

    <section data-part="demo" aria-labelledby="font-family-select-title">
      <header data-part="header">
        <h2 id="font-family-select-title" data-part="title">
          2. 字体家族选择下拉框（Font family select dropdown）
        </h2>
        <p data-part="desc">按中文名或英文族名搜索本机字体，选中后应用到右侧示例文字。</p>
      </header>
      <div ref="fontStageRef" data-part="stage" data-layout="row">
        <FontFamilySelect
          v-model="selectedFont"
          :is-dark="isDark"
          :mouse-container="fontStageRef"
        />
        <p data-part="font-sample" :style="{ fontFamily: sampleFontFamily }">
          字体示例 Font Sample 123
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
[data-part="page"] {
  display: flex;
  flex-direction: column;
  gap: 40px;
}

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

[data-part="stage"][data-layout="row"] {
  gap: 24px;
}

[data-part="font-sample"] {
  margin: 0;
  max-width: 420px;
  color: var(--color-text-primary);
  font-size: 1.25rem;
  line-height: 1.5;
  text-shadow: var(--glass-text-shadow);
}
</style>
