import { test, expect } from "./fixtures";

test("点击左侧列表切换示例", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  const iconsItem = nav.getByRole("button", { name: "常用图标", exact: true });
  const cardItem = nav.getByRole("button", { name: "卡片", exact: true });
  const buttonItem = nav.getByRole("button", { name: "按钮", exact: true });

  await expect(iconsItem).toHaveAttribute("aria-current", "true");
  await cardItem.click();
  await expect(cardItem).toHaveAttribute("aria-current", "true");
  await expect(iconsItem).toHaveAttribute("aria-current", "false");
  await expect(page.getByRole("heading", { name: "卡片", exact: true })).toBeVisible();

  await buttonItem.click();
  await expect(buttonItem).toHaveAttribute("aria-current", "true");
  await expect(cardItem).toHaveAttribute("aria-current", "false");
  await expect(page.getByRole("heading", { name: "按钮", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "卡片", exact: true })).toBeHidden();
});

test("点击退出登录按钮出现反馈", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "按钮", exact: true }).click();

  const logoutButton = page.getByRole("button", { name: "退出登录", exact: true });
  await expect(logoutButton).toBeVisible();
  await logoutButton.click();
  await expect(
    page.getByRole("main", { name: "组件展示", exact: true }).getByRole("status"),
  ).toHaveText("已点击退出登录按钮");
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
  const buttonItem = page
    .getByRole("navigation", { name: "组件列表", exact: true })
    .getByRole("button", { name: "按钮", exact: true });
  await buttonItem.click();
  await expect(page.getByRole("heading", { name: "按钮", exact: true })).toBeVisible();

  await slot.relaunch();
  page = slot.page;

  await expect(page.getByRole("heading", { name: "按钮", exact: true })).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "组件列表", exact: true })
      .getByRole("button", { name: "按钮", exact: true }),
  ).toHaveAttribute("aria-current", "true");
});
