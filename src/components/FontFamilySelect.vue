<script setup lang="ts">
/**
 * 字体家族选择下拉框：复用 SearchableDropdown，引入 paim 的字体家族选择逻辑。
 *
 * - 首次展开才枚举本机字体（Local Font Access API 需要用户手势触发），枚举结果模块级单例；
 * - 中文名映射来自构建期内嵌的模板，搜索按中英文同时匹配；
 * - 读不到本机字体时回退常用字体并在列表上方固定提示（不静默）；
 * - `monoOnly` 时只列出等宽字体（等宽判定移植自 chat-manager），默认栈用等宽栈。
 */
import { computed, ref } from "vue";
import SearchableDropdown from "./SearchableDropdown.vue";
import {
  displayFontFamily,
  filterFontFamilies,
  loadFontList,
  sanitizeFontFamily,
  type FontListStatus,
} from "../lib/font";
import { FONT_FAMILY_MAP } from "../lib/fontFamilyMap";

const props = withDefaults(
  defineProps<{
    modelValue: string;
    isDark: boolean;
    mouseContainer?: HTMLElement;
    /** true 时仅列等宽字体，占位文案改为「默认（等宽字体栈）」 */
    monoOnly?: boolean;
  }>(),
  {
    mouseContainer: undefined,
    monoOnly: false,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: string): void;
}>();

const loading = ref(false);
const loaded = ref(false);
const families = ref<string[]>([]);
const monoFlags = ref<boolean[]>([]);
const listStatus = ref<FontListStatus>("ok");
const listDetail = ref("");

const options = computed(() =>
  props.monoOnly ? families.value.filter((_, i) => monoFlags.value[i]) : families.value,
);

const placeholder = computed(() => (props.monoOnly ? "默认（等宽字体栈）" : "默认（系统字体栈）"));

const notice = computed(() =>
  listStatus.value === "ok" ? "" : "未能读取本机字体，以下为常用字体。",
);

const searchPlaceholder = computed(() =>
  options.value.length ? `在 ${options.value.length} 个字体家族中筛选` : "搜索字体",
);

const filterFn = (list: string[], query: string): string[] =>
  filterFontFamilies(list, query, FONT_FAMILY_MAP);

const displayFn = (value: string): string => displayFontFamily(value, FONT_FAMILY_MAP);

async function loadFonts() {
  if (loaded.value) return;
  loaded.value = true;
  loading.value = true;
  try {
    const result = await loadFontList();
    families.value = result.families;
    monoFlags.value = result.monoFlags;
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
    :options="options"
    :is-dark="isDark"
    :mouse-container="mouseContainer"
    :loading="loading"
    :placeholder="placeholder"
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
