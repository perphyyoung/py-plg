<script setup lang="ts">
import { ref } from "vue";
import { showToast } from "../composables/use-toast";
import TagChip from "./TagChip.vue";

interface InteractiveTag {
  name: string;
  active: boolean;
}

interface FilterTag extends InteractiveTag {
  count: number;
}

const removableTags = ref(["旅行", "拍照", "周末", "咖啡"]);
const interactiveTags = ref<InteractiveTag[]>([
  { name: "设计", active: true },
  { name: "摄影", active: false },
  { name: "旅行", active: true },
]);
const filterTags = ref<FilterTag[]>([
  { name: "设计", count: 12, active: true },
  { name: "摄影", count: 8, active: false },
  { name: "旅行", count: 3, active: true },
]);
const hoverTag = "风景";
const cardTags = ["风景", "人像", "街拍"];
const quickTags = [
  { name: "常用", owned: false },
  { name: "已归档", owned: true },
  { name: "一个比较长的快捷标签名称用来展示截断", owned: false },
];

function removeRemovable(name: string): void {
  removableTags.value = removableTags.value.filter((tag) => tag !== name);
}

function toggleTag(item: InteractiveTag): void {
  item.active = !item.active;
}

function handleHoverAction(action: string): void {
  showToast(`${action}：${hoverTag}`, "info");
}

function clickQuickTag(name: string, owned: boolean): void {
  if (owned) return;
  showToast(`添加快捷标签：${name}`, "info");
}
</script>

<template>
  <section data-part="demo" aria-labelledby="tag-title">
    <header data-part="header">
      <h2 id="tag-title" data-part="title">标签</h2>
      <p data-part="desc">展示 paim 标签组件的各种变体形态（保留原始深色配色）。</p>
    </header>
    <div data-part="stage">
      <div data-part="tag-board">
        <div role="group" aria-label="选中态" data-part="tag-group">
          <h3 data-part="group-title">选中态</h3>
          <div data-part="tag-row">
            <TagChip>checked</TagChip>
            <TagChip variant="solid">solid</TagChip>
          </div>
        </div>

        <div role="group" aria-label="尺寸" data-part="tag-group">
          <h3 data-part="group-title">尺寸</h3>
          <div data-part="tag-row">
            <TagChip size="sm">小标签</TagChip>
            <TagChip>默认尺寸</TagChip>
            <TagChip size="sm" variant="solid">小号实心</TagChip>
          </div>
        </div>

        <div role="group" aria-label="计数徽章" data-part="tag-group">
          <h3 data-part="group-title">计数徽章</h3>
          <div data-part="tag-row">
            <TagChip :count="3">风景</TagChip>
            <TagChip variant="solid" :count="12">人像</TagChip>
            <TagChip :count="0">零计数</TagChip>
            <TagChip :count="128">多位数</TagChip>
          </div>
        </div>

        <div role="group" aria-label="可移除" data-part="tag-group">
          <h3 data-part="group-title">可移除</h3>
          <div data-part="tag-row">
            <TagChip
              v-for="tag in removableTags"
              :key="tag"
              removable
              @remove="removeRemovable(tag)"
            >
              {{ tag }}
            </TagChip>
            <p v-if="removableTags.length === 0" data-part="empty">已全部移除</p>
          </div>
        </div>

        <div role="group" aria-label="悬停淡出与操作" data-part="tag-group">
          <h3 data-part="group-title">悬停淡出与操作</h3>
          <div data-part="tag-row">
            <span class="group relative flex items-center">
              <TagChip :count="5" dim-on-hover>{{ hoverTag }}</TagChip>
              <button
                type="button"
                title="重命名"
                class="absolute -left-2 -top-2 z-[2] flex h-5 w-5 items-center justify-center rounded-full border border-gray-600 bg-gray-800 text-blue-400 opacity-0 shadow transition hover:scale-110 hover:bg-blue-500/15 group-hover:opacity-90"
                @click="handleHoverAction('重命名')"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" class="h-3 w-3" aria-hidden="true">
                  <path
                    d="M13.586 3.586a1 1 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.381-8.379-2.83-2.828z"
                  />
                </svg>
              </button>
              <button
                type="button"
                title="删除"
                class="absolute -right-2 -top-2 z-[2] flex h-5 w-5 items-center justify-center rounded-full border border-gray-600 bg-gray-800 text-gray-400 opacity-0 shadow transition hover:scale-110 hover:bg-red-500/15 hover:text-red-500 group-hover:opacity-90"
                @click="handleHoverAction('删除')"
              >
                ✕
              </button>
            </span>
          </div>
        </div>

        <div role="group" aria-label="可交互" data-part="tag-group">
          <h3 data-part="group-title">可交互</h3>
          <div data-part="tag-row">
            <TagChip
              v-for="item in interactiveTags"
              :key="item.name"
              interactive
              :variant="item.active ? 'solid' : 'checked'"
              :aria-pressed="item.active ? 'true' : 'false'"
              @click="toggleTag(item)"
            >
              {{ item.name }}
            </TagChip>
          </div>
        </div>

        <div role="group" aria-label="筛选标签组" data-part="tag-group">
          <h3 data-part="group-title">筛选标签组</h3>
          <div data-part="tag-row">
            <TagChip
              v-for="item in filterTags"
              :key="item.name"
              interactive
              :variant="item.active ? 'solid' : 'checked'"
              :count="item.count"
              :aria-pressed="item.active ? 'true' : 'false'"
              @click="toggleTag(item)"
            >
              {{ item.name }}
            </TagChip>
          </div>
        </div>

        <div role="group" aria-label="卡片小标签" data-part="tag-group">
          <h3 data-part="group-title">卡片小标签</h3>
          <div data-part="tag-row">
            <div class="flex items-center gap-1">
              <TagChip v-for="tag in cardTags" :key="tag" size="sm">{{ tag }}</TagChip>
              <span
                class="shrink-0 rounded bg-black/60 px-1 text-[10px] leading-4 font-semibold text-amber-400"
                >+4</span
              >
            </div>
          </div>
        </div>

        <div role="group" aria-label="快捷标签" data-part="tag-group">
          <h3 data-part="group-title">快捷标签</h3>
          <div data-part="tag-row">
            <button
              v-for="tag in quickTags"
              :key="tag.name"
              type="button"
              class="max-w-40 truncate rounded border px-2 py-1 text-xs transition-colors border-gray-600 text-gray-300 hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-blue-400"
              :class="tag.owned ? 'opacity-50' : ''"
              :aria-label="`添加快捷标签：${tag.name}`"
              :aria-disabled="tag.owned ? 'true' : 'false'"
              :title="tag.name"
              @click="clickQuickTag(tag.name, tag.owned)"
            >
              {{ tag.name }}
            </button>
          </div>
        </div>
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
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  background: var(--stage-tags-bg);
}

[data-part="tag-board"] {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 24px;
  border-radius: 14px;
  border: 1px solid var(--tag-board-border);
  background: var(--tag-board-bg);
}

[data-part="tag-group"] {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

[data-part="tag-group"] + [data-part="tag-group"] {
  padding-top: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

[data-part="group-title"] {
  margin: 0;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.72);
}

[data-part="tag-row"] {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  padding: 6px 8px 6px 0;
}

[data-part="empty"] {
  margin: 0;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.55);
}
</style>
