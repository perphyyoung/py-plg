<script setup lang="ts">
import { ref } from "vue";
import { showToast } from "../composables/use-toast";
import TagChip from "./TagChip.vue";

defineProps<{
  isDark: boolean;
}>();

interface InteractiveTag {
  name: string;
  active: boolean;
}

interface FilterTag extends InteractiveTag {
  count: number;
}

const stageRef = ref<HTMLElement>();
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
      <p data-part="desc">展示标签组件的各种变体形态（Liquid Glass 风格，适配深浅主题）。</p>
    </header>
    <div ref="stageRef" data-part="stage">
      <div role="group" aria-label="选中态" data-part="tag-group">
        <h3 data-part="group-title">选中态</h3>
        <div data-part="tag-row">
          <TagChip :is-dark="isDark" :mouse-container="stageRef">checked</TagChip>
          <TagChip variant="solid" :is-dark="isDark" :mouse-container="stageRef">solid</TagChip>
        </div>
      </div>

      <div role="group" aria-label="尺寸" data-part="tag-group">
        <h3 data-part="group-title">尺寸</h3>
        <div data-part="tag-row">
          <TagChip size="sm" :is-dark="isDark" :mouse-container="stageRef">小标签</TagChip>
          <TagChip :is-dark="isDark" :mouse-container="stageRef">默认尺寸</TagChip>
          <TagChip size="sm" variant="solid" :is-dark="isDark" :mouse-container="stageRef">
            小号实心
          </TagChip>
        </div>
      </div>

      <div role="group" aria-label="计数徽章" data-part="tag-group">
        <h3 data-part="group-title">计数徽章</h3>
        <div data-part="tag-row">
          <TagChip :count="3" :is-dark="isDark" :mouse-container="stageRef">风景</TagChip>
          <TagChip variant="solid" :count="12" :is-dark="isDark" :mouse-container="stageRef">
            人像
          </TagChip>
          <TagChip :count="0" :is-dark="isDark" :mouse-container="stageRef">零计数</TagChip>
          <TagChip :count="128" :is-dark="isDark" :mouse-container="stageRef">多位数</TagChip>
        </div>
      </div>

      <div role="group" aria-label="可移除" data-part="tag-group">
        <h3 data-part="group-title">可移除</h3>
        <div data-part="tag-row">
          <TagChip
            v-for="tag in removableTags"
            :key="tag"
            removable
            :is-dark="isDark"
            :mouse-container="stageRef"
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
          <span data-part="hover-action-host">
            <TagChip :count="5" dim-on-hover :is-dark="isDark" :mouse-container="stageRef">
              {{ hoverTag }}
            </TagChip>
            <button
              type="button"
              data-part="hover-action"
              data-side="left"
              title="重命名"
              aria-label="重命名"
              @click="handleHoverAction('重命名')"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path
                  d="M13.586 3.586a1 1 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.381-8.379-2.83-2.828z"
                />
              </svg>
            </button>
            <button
              type="button"
              data-part="hover-action"
              data-side="right"
              title="删除"
              aria-label="删除"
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
            :is-dark="isDark"
            :mouse-container="stageRef"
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
            :is-dark="isDark"
            :mouse-container="stageRef"
            @click="toggleTag(item)"
          >
            {{ item.name }}
          </TagChip>
        </div>
      </div>

      <div role="group" aria-label="卡片小标签" data-part="tag-group">
        <h3 data-part="group-title">卡片小标签</h3>
        <div data-part="tag-row">
          <div data-part="card-tags">
            <TagChip
              v-for="tag in cardTags"
              :key="tag"
              size="sm"
              :is-dark="isDark"
              :mouse-container="stageRef"
            >
              {{ tag }}
            </TagChip>
            <span data-part="overflow-badge">+4</span>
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
            data-part="quick-tag"
            :data-owned="tag.owned ? 'true' : 'false'"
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
  flex-direction: column;
  gap: 22px;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  background: var(--stage-tags-bg);
}

[data-part="tag-group"] {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

[data-part="tag-group"] + [data-part="tag-group"] {
  padding-top: 18px;
  border-top: 1px solid var(--color-border);
}

[data-part="group-title"] {
  margin: 0;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-secondary);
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
  color: var(--color-text-secondary);
}

[data-part="card-tags"] {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}

[data-part="overflow-badge"] {
  flex: none;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--tag-overflow-bg);
  color: var(--tag-overflow-text);
  font: 700 0.75rem/1.5 var(--font-sans);
}

[data-part="hover-action-host"] {
  position: relative;
  display: inline-flex;
  align-items: center;
}

[data-part="hover-action"] {
  position: absolute;
  top: -8px;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border-radius: 999px;
  border: 1px solid var(--tag-action-border);
  background: var(--tag-action-bg);
  color: var(--tag-action-text);
  box-shadow: var(--tag-action-shadow);
  backdrop-filter: blur(12px) saturate(150%);
  font: 600 0.75rem/1 var(--font-sans);
  cursor: pointer;
  opacity: 0;
  transform: scale(0.9);
  transition:
    opacity 150ms ease,
    transform 150ms ease,
    color 150ms ease;
}

[data-part="hover-action"][data-side="left"] {
  left: -8px;
  color: var(--color-focus-ring);
}

[data-part="hover-action"][data-side="right"] {
  right: -8px;
}

[data-part="hover-action"] svg {
  width: 0.75rem;
  height: 0.75rem;
}

[data-part="hover-action-host"]:hover [data-part="hover-action"],
[data-part="hover-action-host"]:focus-within [data-part="hover-action"] {
  opacity: 1;
  transform: scale(1);
}

[data-part="hover-action"][data-side="right"]:hover,
[data-part="hover-action"][data-side="right"]:focus-visible {
  color: var(--tag-action-danger);
}

[data-part="hover-action"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

[data-part="quick-tag"] {
  max-width: 10rem;
  min-height: 28px;
  overflow: hidden;
  padding: 0 10px;
  border-radius: 8px;
  border: 1px solid var(--tag-quick-border);
  background: var(--tag-quick-bg);
  color: var(--tag-quick-text);
  box-shadow:
    var(--tag-glass-shadow),
    inset 0 1px 0 var(--tag-sheen);
  backdrop-filter: blur(12px) saturate(150%);
  font: 500 0.75rem/1.2 var(--font-sans);
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color 150ms ease,
    border-color 150ms ease;
}

[data-part="quick-tag"]:hover {
  background: var(--tag-quick-hover-bg);
  border-color: var(--tag-glass-hover-border);
}

[data-part="quick-tag"]:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

[data-part="quick-tag"][data-owned="true"] {
  opacity: 0.65;
  cursor: not-allowed;
}
</style>
