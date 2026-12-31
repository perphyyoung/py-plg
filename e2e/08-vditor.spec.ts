import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

async function openVditor(page: Page) {
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  // 先切到其他页面再进入，保证用例从全新挂载的编辑器开始，不受上一条用例模式切换影响
  await nav.getByRole("button", { name: "常用图标", exact: true }).click();
  await expect(page.getByRole("heading", { name: "常用图标", exact: true })).toBeVisible();
  await nav.getByRole("button", { name: "Vditor", exact: true }).click();
  const region = page.getByRole("region", { name: "Vditor", exact: true });
  const editor = region.locator('[contenteditable="true"]').filter({ visible: true });
  await expect(editor).toBeVisible();
  return { nav, region, editor };
}

test("切换到 Vditor 页展示编辑器与初始内容", async ({ slot }) => {
  const { page } = slot;
  const { region, editor } = await openVditor(page);

  await expect(page.getByRole("heading", { name: "Vditor", exact: true })).toBeVisible();
  await expect(editor).toContainText("Vditor 示例");
  await expect(region.getByRole("button", { name: /^粗体/ }).first()).toBeVisible();
});

test("Vditor 支持编辑内容并在分屏预览中渲染", async ({ slot }) => {
  const { page } = slot;
  const { region, editor } = await openVditor(page);

  await editor.getByText("引用：在编辑器中直接修改内容", { exact: true }).click();
  await page.keyboard.insertText("E2E 编辑内容");
  await expect(editor).toContainText("E2E 编辑内容");

  await region.getByRole("button", { name: /^切换编辑模式/ }).click();
  await page.getByRole("button", { name: /^分屏预览/ }).click();
  await expect(
    region.getByRole("heading", { level: 1, name: "Vditor 示例", exact: true }),
  ).toBeVisible();
});

test("Vditor 编辑器外观跟随深浅主题切换", async ({ slot }) => {
  const { page } = slot;
  const { editor } = await openVditor(page);

  const before = await editor.evaluate((el) => getComputedStyle(el).color);
  await page.getByRole("button", { name: "深色模式", exact: true }).click();
  await expect.poll(() => editor.evaluate((el) => getComputedStyle(el).color)).not.toBe(before);
});

test("离开 Vditor 页再返回可重新初始化编辑器", async ({ slot }) => {
  const { page } = slot;
  const { nav } = await openVditor(page);

  await nav.getByRole("button", { name: "常用图标", exact: true }).click();
  await expect(page.getByRole("heading", { name: "常用图标", exact: true })).toBeVisible();

  const { editor } = await openVditor(page);
  await expect(editor).toContainText("Vditor 示例");
  await expect(page.getByRole("button", { name: /^粗体/ }).first()).toBeVisible();
});

test("Vditor 代码块复制按钮可复制代码并显示已复制提示", async ({ slot }) => {
  const { page } = slot;
  const { region } = await openVditor(page);

  const codeBlock = region.locator("pre:has(> code)").filter({ visible: true }).first();
  await codeBlock.hover();
  const copy = region.locator('[aria-label="复制"]').first();
  await expect(copy).toBeVisible();
  await copy.click();

  await expect
    .poll(() => slot.app.evaluate(({ clipboard }) => clipboard.readText()))
    .toContain('const message: string = "Hello, Vditor";');
  await expect(region.locator('[aria-label="已复制"]').first()).toBeVisible();
});

test("Vditor 内容存入 SQLite 并在重启后恢复", async ({ slot }) => {
  const { page } = slot;
  const { nav, editor } = await openVditor(page);

  await editor.getByText("列表项一", { exact: true }).click();
  await page.keyboard.insertText(" SQLITE_PERSIST_MARKER");
  await expect(editor).toContainText("SQLITE_PERSIST_MARKER");

  await nav.getByRole("button", { name: "常用图标", exact: true }).click();
  await expect(page.getByRole("heading", { name: "常用图标", exact: true })).toBeVisible();

  await slot.relaunch();
  const reopened = await openVditor(slot.page);
  await expect(reopened.editor).toContainText("SQLITE_PERSIST_MARKER");
  await expect(reopened.editor).toContainText("Vditor 示例");
});
