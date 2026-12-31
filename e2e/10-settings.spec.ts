import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

async function openSettings(page: Page) {
  await page.getByRole("button", { name: "设置", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "设置", exact: true });
  await expect(dialog).toBeVisible();
  return dialog;
}

test("设置中可切换 Liquid Glass 动画并在重启后保持", async ({ slot }) => {
  const { page } = slot;
  const dialog = await openSettings(page);
  const toggle = dialog.getByRole("switch", { name: "启用 Liquid Glass 动画", exact: true });
  const initial = await toggle.getAttribute("aria-checked");
  expect(initial === "true" || initial === "false").toBe(true);
  const next = initial === "true" ? "false" : "true";

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", next);
  await expect(page.getByTestId("app-shell")).toHaveAttribute(
    "data-lg-motion",
    next === "true" ? "on" : "off",
  );
  await page.getByRole("button", { name: "关闭设置", exact: true }).click();
  await expect(dialog).toBeHidden();

  await slot.relaunch();
  const nextDialog = await openSettings(slot.page);
  await expect(
    nextDialog.getByRole("switch", { name: "启用 Liquid Glass 动画", exact: true }),
  ).toHaveAttribute("aria-checked", next);
  await slot.page.getByRole("button", { name: "关闭设置", exact: true }).click();
  await expect(nextDialog).toBeHidden();
});

test("设置弹窗支持 Esc 关闭且关闭动画后标签交互仍可用", async ({ slot }) => {
  const { page } = slot;
  const dialog = await openSettings(page);
  const toggle = dialog.getByRole("switch", { name: "启用 Liquid Glass 动画", exact: true });
  if ((await toggle.getAttribute("aria-checked")) === "true") await toggle.click();
  await expect(toggle).toHaveAttribute("aria-checked", "false");

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "标签", exact: true }).click();
  const interactiveGroup = page
    .getByRole("region", { name: "标签", exact: true })
    .getByRole("group", { name: "可交互", exact: true });
  const design = interactiveGroup.getByRole("button", { name: "设计", exact: true });
  await expect(design).toHaveAttribute("aria-pressed", "true");
  await design.click();
  await expect(design).toHaveAttribute("aria-pressed", "false");
});
