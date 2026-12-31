import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { defineConfig } from "electron-vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import type { Plugin } from "vite";

const VDITOR_DIST = resolve("node_modules/vditor/dist");
const VDITOR_MIME: Record<string, string> = {
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".png": "image/png",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

/** 运行时按需资源最小子集；只保留基础编辑、预览、代码高亮与表情所需文件 */
function vditorAssetList(): string[] {
  const emojiDir = join(VDITOR_DIST, "images/emoji");
  return [
    "index.js",
    "js/i18n/zh_CN.js",
    "js/lute/lute.min.js",
    "js/icons/ant.js",
    "js/highlight.js/highlight.min.js",
    "js/highlight.js/third-languages.js",
    "js/highlight.js/styles/github.min.css",
    "js/highlight.js/styles/github-dark.min.css",
    "css/content-theme/light.css",
    "css/content-theme/dark.css",
    ...readdirSync(emojiDir).map((name) => `images/emoji/${name}`),
  ];
}

/**
 * Vditor 4.0.1 的 codeRender 用 innerHTML 写入 onmouseover/onclick 内联事件，
 * 在 script-src 'self' CSP 下解析即被拦截；构建前去掉内联属性，
 * 复制按钮点击行为由 preview.hljs.renderMenu 钩子在运行时绑定。
 */
const VDITOR_INLINE_CODE_COPY_RE =
  /divElement\.innerHTML = [\s\S]*?\.concat\(iconHTML, "<\/span>"\);/;
const VDITOR_CLEAN_CODE_COPY_HTML = `divElement.innerHTML = '<span aria-label="' + ((window.VditorI18n && window.VditorI18n.copy) || "复制") + '" class="vditor-tooltipped vditor-tooltipped__w">' + iconHTML + '</span>';`;

function patchVditorCodeRender(source: string): string {
  if (!VDITOR_INLINE_CODE_COPY_RE.test(source)) {
    throw new Error("未匹配到 Vditor codeRender 内联事件代码，请核对 vditor 版本");
  }
  return source.replace(VDITOR_INLINE_CODE_COPY_RE, VDITOR_CLEAN_CODE_COPY_HTML);
}

function readVditorAsset(relative: string): Buffer {
  const content = readFileSync(join(VDITOR_DIST, relative));
  if (relative !== "index.js") return content;
  return Buffer.from(patchVditorCodeRender(content.toString("utf8")), "utf8");
}

/** Vditor 本地 cdn：dev 中间件直出，构建时拷贝到 out/renderer/vditor/dist */
function vditorAssetsPlugin(): Plugin {
  const assets = vditorAssetList();
  const assetSet = new Set(assets);
  return {
    name: "vditor-assets",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split("?")[0] ?? "";
        const prefix = "/vditor/dist/";
        if (!pathname.startsWith(prefix)) {
          next();
          return;
        }
        const relative = decodeURIComponent(pathname.slice(prefix.length));
        if (!assetSet.has(relative)) {
          next();
          return;
        }
        res.setHeader("Content-Type", VDITOR_MIME[extname(relative)] ?? "application/octet-stream");
        res.end(readVditorAsset(relative));
      });
    },
    writeBundle(options) {
      const outDir = options.dir ?? resolve("out/renderer");
      for (const asset of assets) {
        const target = join(outDir, "vditor/dist", asset);
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, readVditorAsset(asset));
      }
    },
  };
}

/** 生产 CSP 保持 connect-src 'self'；仅 dev server 放宽 HMR WebSocket，仍不允许 unsafe-eval */
function devCspPlugin(): Plugin {
  return {
    name: "dev-csp",
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return html;
      return html.replace(
        "connect-src 'self'",
        "connect-src 'self' ws://localhost:* ws://127.0.0.1:*",
      );
    },
  };
}

export default defineConfig({
  main: {
    build: {
      externalizeDeps: true,
      rollupOptions: {
        input: resolve("electron/main.ts"),
      },
    },
  },
  preload: {
    build: {
      externalizeDeps: true,
      rollupOptions: {
        input: resolve("electron/preload.ts"),
      },
    },
  },
  renderer: {
    root: "src",
    build: {
      rollupOptions: {
        input: resolve("src/index.html"),
      },
    },
    plugins: [vue(), tailwindcss(), devCspPlugin(), vditorAssetsPlugin()],
  },
});
