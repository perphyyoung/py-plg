<script setup lang="ts">
import { ref } from "vue";
import { GlassMode, LiquidGlass } from "@wxperia/liquid-glass-vue";
import { STATIC_MOUSE_POINT, lgMotionEnabled } from "../composables/use-lg-motion";

defineProps<{
  isDark: boolean;
}>();

const stageRef = ref<HTMLElement>();
</script>

<template>
  <section data-part="demo" aria-labelledby="user-info-card-title">
    <header data-part="header">
      <h2 id="user-info-card-title" data-part="title">卡片</h2>
      <p data-part="desc">展示头像、姓名、职位与联系信息。</p>
    </header>
    <div ref="stageRef" data-part="stage">
      <LiquidGlass
        :displacement-scale="100"
        :blur-amount="0.5"
        :saturation="140"
        :aberration-intensity="2"
        :elasticity="0"
        :corner-radius="32"
        :over-light="!isDark"
        :mouse-container="lgMotionEnabled ? stageRef : undefined"
        :global-mouse-pos="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mouse-offset="lgMotionEnabled ? undefined : STATIC_MOUSE_POINT"
        :mode="GlassMode.standard"
        :style="{ position: 'absolute', top: '50%', left: '50%' }"
        padding="24px"
      >
        <div data-part="card">
          <h3 data-part="card-title">用户信息</h3>
          <div data-part="profile">
            <div data-part="avatar" aria-hidden="true">J</div>
            <div>
              <p data-part="profile-name">John</p>
              <p data-part="profile-role">Software Engineer</p>
            </div>
          </div>
          <dl data-part="meta">
            <div data-part="meta-row">
              <dt>邮箱</dt>
              <dd>john@example.com</dd>
            </div>
            <div data-part="meta-row">
              <dt>地点</dt>
              <dd>Wanderland, Earth</dd>
            </div>
            <div data-part="meta-row">
              <dt>加入时间</dt>
              <dd>2023 年 3 月</dd>
            </div>
          </dl>
        </div>
      </LiquidGlass>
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
  position: relative;
  min-height: 360px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  overflow: hidden;
  background: var(--stage-card-bg);
}

[data-part="card"] {
  width: 288px;
  color: #ffffff;
  font-family: var(--font-sans);
  font-size: 0.875rem;
  line-height: 1.5;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.35);
}

[data-part="card-title"] {
  margin: 0 0 16px;
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.3;
}

[data-part="profile"] {
  display: flex;
  align-items: center;
  gap: 12px;
}

[data-part="avatar"] {
  width: 48px;
  height: 48px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.16);
  font-weight: 600;
}

[data-part="profile-name"] {
  margin: 0;
  font-weight: 600;
}

[data-part="profile-role"] {
  margin: 0;
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.85);
}

[data-part="meta"] {
  margin: 16px 0 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

[data-part="meta-row"] {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

[data-part="meta-row"] dt {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.85);
}

[data-part="meta-row"] dd {
  margin: 0;
  font-size: 0.75rem;
}
</style>
