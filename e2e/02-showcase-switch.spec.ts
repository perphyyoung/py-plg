import { test, expect } from "./fixtures";

test("点击左侧列表切换示例", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  const cardItem = nav.getByRole("button", { name: "用户信息卡片", exact: true });
  const logoutItem = nav.getByRole("button", { name: "退出登录按钮", exact: true });

  await expect(cardItem).toHaveAttribute("aria-current", "true");
  await logoutItem.click();

  await expect(logoutItem).toHaveAttribute("aria-current", "true");
  await expect(cardItem).toHaveAttribute("aria-current", "false");
  await expect(page.getByRole("heading", { name: "退出登录按钮", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "用户信息卡片", exact: true })).toBeHidden();
});

test("点击退出登录按钮出现反馈", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "退出登录按钮", exact: true }).click();

  const logoutButton = page.getByRole("button", { name: "退出登录", exact: true });
  await expect(logoutButton).toBeVisible();
  await logoutButton.click();
  await expect(page.getByRole("status")).toHaveText("已点击退出登录按钮");
});

test("主题跟随系统深浅色", async ({ slot }) => {
  const { page } = slot;
  const darkToggle = page.getByRole("button", { name: "深色模式", exact: true });

  await page.emulateMedia({ colorScheme: "dark" });
  await expect(darkToggle).toHaveAttribute("aria-pressed", "true");

  await page.emulateMedia({ colorScheme: "light" });
  await expect(darkToggle).toHaveAttribute("aria-pressed", "false");
});

test("重启后恢复上次选中项", async ({ slot }) => {
  let { page } = slot;
  const logoutItem = page
    .getByRole("navigation", { name: "组件列表", exact: true })
    .getByRole("button", { name: "退出登录按钮", exact: true });
  await logoutItem.click();
  await expect(page.getByRole("heading", { name: "退出登录按钮", exact: true })).toBeVisible();

  await slot.relaunch();
  page = slot.page;

  await expect(page.getByRole("heading", { name: "退出登录按钮", exact: true })).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "组件列表", exact: true })
      .getByRole("button", { name: "退出登录按钮", exact: true }),
  ).toHaveAttribute("aria-current", "true");
});
