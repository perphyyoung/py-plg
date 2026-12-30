<script setup lang="ts">
/**
 * 字体家族选择下拉框：复用 SearchableDropdown，引入 paim 的字体家族选择逻辑。
 *
 * - 首次展开才枚举本机字体（Local Font Access API 需要用户手势触发）；
 * - 中文名映射来自构建期内嵌的模板，搜索按中英文同时匹配；
 * - 读不到本机字体时回退常用字体并在列表上方固定提示（不静默）。
 */
import { computed, ref } from "vue";
import SearchableDropdown from "./SearchableDropdown.vue";
import {
  displayFontFamily,
  filterFontFamilies,
  loadSystemFonts,
  sanitizeFontFamily,
  type FontListStatus,
} from "../lib/font";
import { FONT_FAMILY_MAP } from "../lib/fontFamilyMap";

const props = defineProps<{
  modelValue: string;
  isDark: boolean;
  mouseContainer?: HTMLElement;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", v: string): void;
}>();

const loading = ref(false);
const loaded = ref(false);
const fonts = ref<string[]>([]);
const listStatus = ref<FontListStatus>("ok");
const listDetail = ref("");

const notice = computed(() =>
  listStatus.value === "ok" ? "" : "未能读取本机字体，以下为常用字体。",
);

const searchPlaceholder = computed(() =>
  fonts.value.length ? `在 ${fonts.value.length} 个字体家族中筛选` : "搜索字体",
);

const filterFn = (options: string[], query: string): string[] =>
  filterFontFamilies(options, query, FONT_FAMILY_MAP);

const displayFn = (value: string): string => displayFontFamily(value, FONT_FAMILY_MAP);

async function loadFonts() {
  if (loaded.value) return;
  loaded.value = true;
  loading.value = true;
  try {
    const result = await loadSystemFonts();
    fonts.value = result.families;
    listStatus.value = result.status;
    listDetail.value = result.detail;
    if (result.status !== "ok") {
      void window.api.log(
        "warn",
        `[FontFamilySelect] 未能读取本机字体 status=${result.status} detail=${result.detail} fallback=${result.families.length}`,
      );
    }
  } finally {
    loading.value = false;
  }
}

function pickFont(value: string) {
  emit("update:modelValue", sanitizeFontFamily(value));
}
</script>

<template>
  <SearchableDropdown
    :model-value="modelValue"
    :options="fonts"
    :is-dark="isDark"
    :mouse-container="mouseContainer"
    :loading="loading"
    placeholder="默认（系统字体栈）"
    :search-placeholder="searchPlaceholder"
    empty-text="没有匹配的字体家族"
    :notice="notice"
    :filter="filterFn"
    :display="displayFn"
    :panel-width="320"
    @open="loadFonts"
    @update:model-value="pickFont"
  />
</template>
