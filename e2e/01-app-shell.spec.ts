import { test, expect } from "./fixtures";

test("窗口骨架与左侧组件列表", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole("button")).toHaveCount(6);

  const iconsItem = nav.getByRole("button", { name: "常用图标", exact: true });
  await expect(iconsItem).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", { name: "常用图标", exact: true })).toBeVisible();
  // E2E=1 启动且无已保存偏好：动效显式默认关闭
  await expect(page.getByTestId("app-shell")).toHaveAttribute("data-lg-motion", "off");
});
