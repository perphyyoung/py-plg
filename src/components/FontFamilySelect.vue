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
import { copyToClipboard } from "../lib/clipboard";
import { showToast } from "../composables/use-toast";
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
    /** 最近使用字体（最多 5 项，已按最近在前排序）；面板顶部展示并默认选中第一项 */
    recent?: string[];
  }>(),
  {
    mouseContainer: undefined,
    monoOnly: false,
    recent: () => [],
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", v: string): void;
  (e: "remove-recent", family: string): void;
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

/** 分组：顶部「最近使用」（仅保留当前面板可用的字体），其余为「其他字体」并排除最近使用 */
const groups = computed(() => {
  const base = options.value;
  const recent = props.recent.filter((family) => base.includes(family));
  if (recent.length === 0) return [{ label: "", options: base }];
  const other = base.filter((family) => !recent.includes(family));
  return [
    { label: "最近使用", options: recent },
    { label: "其他字体", options: other },
  ];
});

const placeholder = computed(() => (props.monoOnly ? "默认（等宽字体栈）" : "默认（系统字体栈）"));

const notice = computed(() =>
  listStatus.value === "ok" ? "" : "未能读取本机字体，以下为常用字体。",
);

const searchPlaceholder = computed(() =>
  options.value.length ? `在 ${options.value.length} 个字体家族中筛选` : "搜索字体",
);

/** 右键菜单按数组顺序展示：复制名称为第一项（所有字体可用），移除仅最近使用可用 */
async function copyFontFamilyName(family: string): Promise<void> {
  const text = displayFontFamily(family, FONT_FAMILY_MAP);
  const ok = await copyToClipboard(text);
  showToast(ok ? `已复制：${text}` : "复制失败", ok ? "success" : "error");
}

const contextActions = [
  {
    label: "复制名称",
    run: (family: string) => void copyFontFamilyName(family),
  },
  {
    label: "从最近使用移除",
    available: (family: string) => props.recent.includes(family),
    run: (family: string) => emit("remove-recent", family),
  },
];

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

/** 展开时枚举字体（首次）；默认选择调整为最近使用的第一项 */
async function handleOpen() {
  await loadFonts();
  const firstRecent = props.recent.find((family) => options.value.includes(family));
  if (firstRecent && props.modelValue !== firstRecent) {
    emit("update:modelValue", sanitizeFontFamily(firstRecent));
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
    :groups="groups"
    :context-actions="contextActions"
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
    @open="handleOpen"
    @update:model-value="pickFont"
  />
</template>
