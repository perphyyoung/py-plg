<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import "vditor/dist/index.css";
import { buildVditorCdnUrl, buildVditorOptions, vditorThemeArgs } from "../lib/vditor";

const props = defineProps<{
  isDark: boolean;
}>();

const INITIAL_MARKDOWN = `# Vditor 示例

这是一段 **Markdown** 文本，支持所见即所得、即时渲染与分屏预览。

- 列表项一
- 列表项二

> 引用：在编辑器中直接修改内容

\`\`\`ts
const message: string = "Hello, Vditor";
console.log(message);
\`\`\`
`;

type VditorOptions = ReturnType<typeof buildVditorOptions>;

interface VditorInstance {
  setTheme(
    theme: "dark" | "classic",
    contentTheme?: string,
    codeTheme?: string,
    contentThemePath?: string,
  ): void;
  destroy(): void;
}

type VditorConstructor = new (element: HTMLElement, options: VditorOptions) => VditorInstance;

declare global {
  interface Window {
    Vditor?: VditorConstructor;
  }
}

const host = ref<HTMLDivElement | null>(null);
let vditor: VditorInstance | null = null;
let disposed = false;

function logWarn(message: string): void {
  void window.api.log("warn", `[VditorDemo] ${message}`);
}

function loadScript(id: string, src: string): Promise<void> {
  const existing = document.getElementById(id);
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error(`脚本加载失败：${src}`)), {
        once: true,
      });
    });
  }
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener(
      "error",
      () => {
        script.remove();
        reject(new Error(`脚本加载失败：${src}`));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });
}

async function ensureCoreScript(cdn: string): Promise<VditorConstructor> {
  if (!window.Vditor) {
    await loadScript("vditor-core-script", `${cdn}/dist/index.js`);
  }
  if (!window.Vditor) throw new Error("Vditor 核心脚本未提供 window.Vditor");
  return window.Vditor;
}

/** Vditor 的 addScriptSync 用同步 XHR 加载图标，在 file:// + CSP 下会失败；预加载图标脚本并占住 id 让它跳过 */
async function ensureIconScript(cdn: string): Promise<void> {
  if (document.getElementById("vditorIconScript")) return;
  if (document.getElementById("vditor-icon-bold")) {
    const marker = document.createElement("script");
    marker.id = "vditorIconScript";
    document.head.appendChild(marker);
    return;
  }
  await loadScript("vditorIconScript", `${cdn}/dist/js/icons/ant.js`);
}

async function mountVditor(): Promise<void> {
  const cdn = buildVditorCdnUrl(document.baseURI);
  try {
    const VditorConstructor = await ensureCoreScript(cdn);
    await ensureIconScript(cdn);
    if (disposed || !host.value) return;
    vditor = new VditorConstructor(
      host.value,
      buildVditorOptions({ isDark: props.isDark, cdn, value: INITIAL_MARKDOWN }),
    );
  } catch (error) {
    logWarn(`初始化失败：${error instanceof Error ? error.message : String(error)}`);
  }
}

onMounted(() => {
  void mountVditor();
});

watch(
  () => props.isDark,
  (isDark) => {
    vditor?.setTheme(...vditorThemeArgs(isDark));
  },
);

onBeforeUnmount(() => {
  disposed = true;
  if (!vditor) return;
  try {
    vditor.destroy();
  } catch (error) {
    logWarn(`销毁失败：${error instanceof Error ? error.message : String(error)}`);
  }
  vditor = null;
});
</script>

<template>
  <section data-part="demo" aria-labelledby="vditor-title">
    <header data-part="header">
      <h2 id="vditor-title" data-part="title">Vditor</h2>
      <p data-part="desc">浏览器端 Markdown 编辑器，支持所见即所得、即时渲染与分屏预览。</p>
    </header>
    <div data-part="stage">
      <div data-part="vditor-frame">
        <div ref="host" data-part="vditor-host"></div>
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
  min-height: 440px;
  padding: 24px;
  border-radius: 16px;
  border: 1px solid var(--color-border);
  overflow: hidden;
  background: var(--stage-vditor-bg);
}

[data-part="vditor-frame"] {
  width: 100%;
  max-width: 820px;
  border-radius: 12px;
  border: 1px solid var(--color-border);
  overflow: hidden;
}

[data-part="vditor-host"] {
  width: 100%;
}
</style>
