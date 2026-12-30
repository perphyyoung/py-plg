<script setup lang="ts">
import { computed, ref, watch } from "vue";
import FontFamilySelect from "./FontFamilySelect.vue";
import SearchableDropdown from "./SearchableDropdown.vue";
import {
  loadAllFontFamilySelection,
  loadAllFontRecent,
  loadMonoFontFamilySelection,
  loadMonoFontRecent,
  loadSearchableDropdownSelected,
  pushRecentFont,
  removeRecentFont,
  saveAllFontFamilySelection,
  saveAllFontRecent,
  saveMonoFontFamilySelection,
  saveMonoFontRecent,
  saveSearchableDropdownSelected,
} from "../lib/dropdownSelections";
import { buildFontFamilyValue, buildMonoFontFamilyValue } from "../lib/font";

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

const SAMPLE_LINES = [
  "字体示例 Font Sample 123",
  "可搜索下拉框 Searchable dropdown",
  "中英文混合排版 Mixed Chinese & English Text",
  "The quick brown fox jumps over the lazy dog",
  "等宽字体等宽字体 Monospace 1lI0O",
  "0123456789 ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  'const fontFamily = "Microsoft YaHei";',
  "支持中英文名搜索与一键清除当前筛选",
  "Liquid Glass 材质与字体家族选择示例",
  "思源黑体 / 苹方 / 微软雅黑 / 楷体",
  "Line height and letter spacing sample text",
  "示例文字随对应下拉框的字体家族即时变化",
  "重复填充 Repeat fill to cover the panel area",
  "第二行填充 Additional line 456789",
  "字体家族 Font family 选择演示",
];

const stageRef = ref<HTMLElement>();
const allPanelRef = ref<HTMLElement>();
const monoPanelRef = ref<HTMLElement>();
const selected = ref(loadSearchableDropdownSelected(OPTIONS));
const allFont = ref(loadAllFontFamilySelection());
const monoFont = ref(loadMonoFontFamilySelection());
const allRecent = ref(loadAllFontRecent());
const monoRecent = ref(loadMonoFontRecent());

watch(selected, (value) => {
  saveSearchableDropdownSelected(value);
});
watch(allFont, (value) => {
  saveAllFontFamilySelection(value);
  if (value) {
    allRecent.value = pushRecentFont(allRecent.value, value);
    saveAllFontRecent(allRecent.value);
  }
});
watch(monoFont, (value) => {
  saveMonoFontFamilySelection(value);
  if (value) {
    monoRecent.value = pushRecentFont(monoRecent.value, value);
    saveMonoFontRecent(monoRecent.value);
  }
});

function handleRemoveAllRecent(family: string): void {
  allRecent.value = removeRecentFont(allRecent.value, family);
  saveAllFontRecent(allRecent.value);
}

function handleRemoveMonoRecent(family: string): void {
  monoRecent.value = removeRecentFont(monoRecent.value, family);
  saveMonoFontRecent(monoRecent.value);
}

const searchPlaceholder = computed(() => `在 ${OPTIONS.length} 个选项中筛选`);
const allSampleFontFamily = computed(() => buildFontFamilyValue(allFont.value));
const monoSampleFontFamily = computed(() => buildMonoFontFamilyValue(monoFont.value));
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
        <p data-part="desc">左右两个子面板分别选择全部字体与等宽字体，示例文字受各自下拉框控制。</p>
      </header>
      <div data-part="stage" data-layout="panels">
        <div ref="allPanelRef" data-part="font-panel" role="group" aria-label="全部字体家族">
          <p data-part="panel-text" :style="{ fontFamily: allSampleFontFamily }">
            <span v-for="line in SAMPLE_LINES" :key="line" data-part="sample-line">{{ line }}</span>
          </p>
          <div data-part="panel-control">
            <FontFamilySelect
              v-model="allFont"
              :is-dark="isDark"
              :mouse-container="allPanelRef"
              :recent="allRecent"
              @remove-recent="handleRemoveAllRecent"
            />
          </div>
        </div>
        <div ref="monoPanelRef" data-part="font-panel" role="group" aria-label="等宽字体">
          <p data-part="panel-text" :style="{ fontFamily: monoSampleFontFamily }">
            <span v-for="line in SAMPLE_LINES" :key="line" data-part="sample-line">{{ line }}</span>
          </p>
          <div data-part="panel-control">
            <FontFamilySelect
              v-model="monoFont"
              :is-dark="isDark"
              :mouse-container="monoPanelRef"
              :recent="monoRecent"
              mono-only
              @remove-recent="handleRemoveMonoRecent"
            />
          </div>
        </div>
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

[data-part="stage"][data-layout="panels"] {
  align-items: stretch;
  gap: 16px;
}

[data-part="font-panel"] {
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 360px;
  border-radius: 12px;
  border: 1px solid var(--color-border);
  overflow: hidden;
}

[data-part="panel-text"] {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 16px 24px 16px 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--color-border) transparent;
  color: var(--color-text-primary);
  font-size: 0.9375rem;
  line-height: 1.7;
  text-shadow: var(--glass-text-shadow);
}

[data-part="panel-text"]::-webkit-scrollbar {
  width: 8px;
}

[data-part="panel-text"]::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: var(--color-border);
}

[data-part="panel-text"]::-webkit-scrollbar-track {
  background: transparent;
}

[data-part="sample-line"] {
  display: block;
  overflow-wrap: break-word;
}

[data-part="panel-control"] {
  position: absolute;
  top: 24px;
  left: 50%;
  transform: translateX(-50%);
}
</style>
