import { test, expect } from "./fixtures";

test("字体家族下拉框支持中文名搜索并应用到示例文字", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "2. 字体家族选择下拉框（Font family select dropdown）",
    exact: true,
  });
  const sample = region.getByText("字体示例 Font Sample 123", { exact: true });
  await expect(sample).toBeVisible();
  await expect(sample).not.toHaveCSS("font-family", /^"Microsoft YaHei"/);

  const trigger = region.getByRole("button", { name: "默认（系统字体栈）", exact: true });
  await trigger.click();

  const search = page.getByRole("textbox", { name: "搜索选项", exact: true });
  await expect(search).toBeFocused();
  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await search.fill("雅黑");
  await listbox.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }).click();
  await expect(listbox).toBeHidden();

  await expect(
    region.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }),
  ).toBeVisible();
  await expect(sample).toHaveCSS("font-family", /^"Microsoft YaHei"/);

  await region.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }).click();
  await expect(
    page.getByText("当前筛选：微软雅黑 (Microsoft YaHei)", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "清除筛选", exact: true }).click();
  await expect(trigger).toBeVisible();
  await expect(sample).not.toHaveCSS("font-family", /^"Microsoft YaHei"/);

  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
});
