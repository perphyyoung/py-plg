import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildVditorCdnUrl,
  buildVditorOptions,
  replaceInlineCodeCopyHandlers,
  resolveVditorPalette,
  vditorThemeArgs,
} from "./vditor";

describe("Vditor 本地配置", () => {
  it("按页面基准路径生成本地 cdn 地址", () => {
    expect(buildVditorCdnUrl("http://localhost:5173/")).toBe("http://localhost:5173/vditor");
    expect(buildVditorCdnUrl("file:///D:/py-code/py-plg/out/renderer/index.html")).toBe(
      "file:///D:/py-code/py-plg/out/renderer/vditor",
    );
  });

  it("深浅主题映射编辑器/内容/代码主题", () => {
    expect(resolveVditorPalette(false)).toEqual({
      theme: "classic",
      contentTheme: "light",
      codeTheme: "github",
    });
    expect(resolveVditorPalette(true)).toEqual({
      theme: "dark",
      contentTheme: "dark",
      codeTheme: "github-dark",
    });
    expect(vditorThemeArgs(false)).toEqual(["classic", "light", "github"]);
    expect(vditorThemeArgs(true)).toEqual(["dark", "dark", "github-dark"]);
  });

  it("配置使用本地 cdn、关闭缓存与数学解析", () => {
    const options = buildVditorOptions({
      isDark: false,
      cdn: "file:///app/vditor",
      value: "# hi",
    });
    expect(options.cdn).toBe("file:///app/vditor");
    expect(options.cache.enable).toBe(false);
    expect(options.toolbarConfig.pin).toBe(true);
    expect(options.height).toBe(360);
    expect(options.preview.theme.path).toBe("file:///app/vditor/dist/css/content-theme");
    expect(options.preview.hljs.style).toBe("github");
    expect(typeof options.preview.hljs.renderMenu).toBe("function");
    expect(options.image.isPreview).toBe(false);
    expect(options.preview.markdown.inlineMath).toBe(false);
    expect(options.preview.markdown.mathBlockPreview).toBe(false);
  });

  it("透传输入与失焦回调", () => {
    const onInput = vi.fn();
    const onBlur = vi.fn();
    const options = buildVditorOptions({
      isDark: false,
      cdn: "file:///app/vditor",
      value: "# hi",
      callbacks: { onInput, onBlur },
    });
    options.input?.("# changed");
    options.blur?.("# blurred");
    expect(onInput).toHaveBeenCalledWith("# changed");
    expect(onBlur).toHaveBeenCalledWith("# blurred");
  });
});

describe("Vditor 代码块复制按钮", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renderMenu 移除内联事件并绑定点击复制", () => {
    const attrs = new Map<string, string>([
      ["onmouseover", "this.setAttribute('aria-label', '复制')"],
      ["onclick", "event.stopPropagation()"],
    ]);
    let clickHandler: ((event: { stopPropagation(): void }) => void) | undefined;
    const button = {
      removeAttribute: (name: string) => {
        attrs.delete(name);
      },
      setAttribute: (name: string, value: string) => {
        attrs.set(name, value);
      },
      addEventListener: (_name: string, handler: (event: { stopPropagation(): void }) => void) => {
        clickHandler = handler;
      },
    };
    let selected = 0;
    let blurred = 0;
    const textarea = {
      select: () => {
        selected += 1;
      },
      blur: () => {
        blurred += 1;
      },
    };
    const copy = {
      querySelector: (selector: string) => (selector.startsWith("span") ? button : textarea),
    } as unknown as HTMLElement;
    const execCommand = vi.fn(() => true);
    vi.stubGlobal("document", { execCommand });

    replaceInlineCodeCopyHandlers(copy);

    expect(attrs.has("onmouseover")).toBe(false);
    expect(attrs.has("onclick")).toBe(false);
    expect(clickHandler).toBeTypeOf("function");

    let stopped = 0;
    clickHandler?.({ stopPropagation: () => (stopped += 1) });
    expect(stopped).toBe(1);
    expect(selected).toBe(1);
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(blurred).toBe(1);
    expect(attrs.get("aria-label")).toBe("已复制");
  });
});
