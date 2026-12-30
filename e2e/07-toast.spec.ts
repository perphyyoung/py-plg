import { test, expect } from "./fixtures";

test("toast 出现后位置保持稳定不跳变", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "常用图标", exact: true }).click();

  await page.getByRole("button", { name: "展开 EB46", exact: true }).click();

  const text = page.getByText("已点击：展开（EB46）", { exact: true });
  await expect(text).toBeVisible();
  const first = await text.boundingBox();
  expect(first).not.toBeNull();

  // 等待入场过渡与玻璃定位稳定后再量最终位置（300ms 为稳定窗口，非默认断言超时）
  await page.waitForTimeout(300);
  const settled = await text.boundingBox();
  expect(settled).not.toBeNull();

  expect(Math.abs((first?.x ?? 0) - (settled?.x ?? 0))).toBeLessThanOrEqual(1);
  expect(Math.abs((first?.y ?? 0) - (settled?.y ?? 0))).toBeLessThanOrEqual(1);
});
