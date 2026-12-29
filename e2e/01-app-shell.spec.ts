import { test, expect } from "./fixtures";

test("窗口骨架与左侧组件列表", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole("button")).toHaveCount(2);

  const cardItem = nav.getByRole("button", { name: "用户信息卡片", exact: true });
  await expect(cardItem).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", { name: "用户信息卡片", exact: true })).toBeVisible();
});
