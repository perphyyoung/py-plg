import { test, expect } from "./fixtures";

test("常用图标页展示截图图标", async ({ slot }) => {
  const { page } = slot;
  await expect(page.getByRole("heading", { name: "常用图标", exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "EB3A", exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "展开", exact: true })).toBeVisible();
  await expect(page.getByText("EB3A", { exact: true })).toBeVisible();
  await expect(page.getByText("EB46", { exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "成功", exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "错误", exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "警告", exact: true })).toBeVisible();
  await expect(page.getByText("EBCE", { exact: true })).toBeVisible();
  await expect(page.getByText("EC07", { exact: true })).toBeVisible();
  await expect(page.getByText("EC10", { exact: true })).toBeVisible();
});
