/** Vditor 本地资源与主题配置（纯函数，便于单测） */
export interface VditorPalette {
  theme: "classic" | "dark";
  contentTheme: "light" | "dark";
  codeTheme: "github" | "github-dark";
}

/** 本地 cdn 根路径：相对 index.html 指向 out/renderer/vditor（dev 由 Vite 中间件提供） */
export function buildVditorCdnUrl(baseUri: string): string {
  return new URL("./vditor", baseUri).href.replace(/\/+$/, "");
}

export function resolveVditorPalette(isDark: boolean): VditorPalette {
  return isDark
    ? { theme: "dark", contentTheme: "dark", codeTheme: "github-dark" }
    : { theme: "classic", contentTheme: "light", codeTheme: "github" };
}

export function vditorThemeArgs(
  isDark: boolean,
): ["classic" | "dark", "light" | "dark", "github" | "github-dark"] {
  const { theme, contentTheme, codeTheme } = resolveVditorPalette(isDark);
  return [theme, contentTheme, codeTheme];
}

/** Vditor 代码块复制按钮默认用内联 onmouseover/onclick（被 script-src 'self' CSP 拦截），在 renderMenu 钩子里移除并改为事件监听 */
export function replaceInlineCodeCopyHandlers(copy: HTMLElement, copiedLabel = "已复制"): void {
  const button = copy.querySelector<HTMLElement>("span.vditor-tooltipped");
  const textarea = copy.querySelector<HTMLTextAreaElement>("textarea");
  if (!button || !textarea) return;
  button.removeAttribute("onmouseover");
  button.removeAttribute("onclick");
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    textarea.select();
    document.execCommand("copy");
    button.setAttribute("aria-label", copiedLabel);
    textarea.blur();
  });
}

export interface VditorCallbacks {
  onInput?: (value: string) => void;
  onBlur?: (value: string) => void;
}

export function buildVditorOptions(input: {
  isDark: boolean;
  cdn: string;
  value: string;
  callbacks?: VditorCallbacks;
}) {
  const { theme, contentTheme, codeTheme } = resolveVditorPalette(input.isDark);
  return {
    cdn: input.cdn,
    value: input.value,
    input: input.callbacks?.onInput,
    blur: input.callbacks?.onBlur,
    height: 360,
    mode: "ir" as const,
    lang: "zh_CN" as const,
    icon: "ant" as const,
    theme,
    toolbarConfig: { pin: true },
    cache: { enable: false },
    image: { isPreview: false },
    preview: {
      theme: { current: contentTheme, path: `${input.cdn}/dist/css/content-theme` },
      hljs: {
        style: codeTheme,
        renderMenu: (_code: HTMLElement, copy: HTMLElement) => replaceInlineCodeCopyHandlers(copy),
      },
      markdown: { inlineMath: false, mathBlockPreview: false },
    },
  };
}
