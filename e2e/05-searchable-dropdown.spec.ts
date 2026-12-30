import { test, expect } from "./fixtures";

test("展开下拉框后可搜索并清除搜索词", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "1. 可搜索下拉框（Searchable dropdown）",
    exact: true,
  });
  const trigger = region.getByRole("button", { name: "请选择", exact: true });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.hover();
  await expect(page.getByRole("tooltip", { name: "请选择", exact: true })).toBeHidden();
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");

  const search = page.getByPlaceholder("在 11 个选项中筛选", { exact: true });
  await expect(search).toBeFocused();

  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await search.fill("apple");
  await expect(listbox.getByRole("button", { name: "Apple 苹果", exact: true })).toBeVisible();
  await expect(listbox.getByRole("button", { name: "Banana 香蕉", exact: true })).toBeHidden();

  const clearQuery = page.getByRole("button", { name: "清除搜索词", exact: true });
  await clearQuery.hover();
  await expect(page.getByRole("tooltip", { name: "清除搜索词", exact: true })).toBeVisible();
  await clearQuery.click();
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(listbox.getByRole("button", { name: "Banana 香蕉", exact: true })).toBeVisible();

  await search.fill("zzz");
  await expect(listbox.getByText("没有匹配的选项", { exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("触发器文本被截断时悬停才显示完整提示", async ({ slot }) => {
  const { page } = slot;
  const longOption = "Advanced Configuration and Power Interface 高级配置与电源接口";
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "1. 可搜索下拉框（Searchable dropdown）",
    exact: true,
  });
  await region.getByRole("button", { name: "请选择", exact: true }).click();
  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await listbox.getByRole("button", { name: longOption, exact: true }).click();
  await expect(listbox).toBeHidden();

  const longTrigger = region.getByRole("button", { name: longOption, exact: true });
  await longTrigger.hover();
  await expect(page.getByRole("tooltip", { name: longOption, exact: true })).toBeVisible();

  await longTrigger.click();
  await expect(page.getByText(`当前筛选：${longOption}`, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "清除筛选", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
});

test("搜索词与当前筛选同时存在时两个清除按钮各自生效", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "1. 可搜索下拉框（Searchable dropdown）",
    exact: true,
  });
  await region.getByRole("button", { name: "请选择", exact: true }).click();

  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await listbox.getByRole("button", { name: "Apple 苹果", exact: true }).click();
  await region.getByRole("button", { name: "Apple 苹果", exact: true }).click();

  const search = page.getByPlaceholder("在 11 个选项中筛选", { exact: true });
  await search.fill("ban");
  await expect(listbox.getByRole("button", { name: "Banana 香蕉", exact: true })).toBeVisible();
  await expect(page.getByText("当前筛选：Apple 苹果", { exact: true })).toBeVisible();

  // 两个清除按钮同时存在时，点「清除搜索词」只清搜索词，当前筛选保留
  await page.getByRole("button", { name: "清除搜索词", exact: true }).click();
  await expect(search).toHaveValue("");
  await expect(page.getByText("当前筛选：Apple 苹果", { exact: true })).toBeVisible();
  await expect(listbox.getByRole("button", { name: "Apple 苹果", exact: true })).toBeVisible();

  // 再输入搜索词后，点「清除筛选」只清当前筛选，搜索词保留
  await search.fill("ban");
  await page.getByRole("button", { name: "清除筛选", exact: true }).click();
  await expect(search).toHaveValue("ban");
  await expect(page.getByText("当前筛选：Apple 苹果", { exact: true })).toBeHidden();
  await expect(listbox.getByRole("button", { name: "Banana 香蕉", exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
});

test("选中后可一键清除当前筛选", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "1. 可搜索下拉框（Searchable dropdown）",
    exact: true,
  });
  await region.getByRole("button", { name: "请选择", exact: true }).click();

  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await listbox.getByRole("button", { name: "Apple 苹果", exact: true }).click();
  await expect(listbox).toBeHidden();
  await expect(region.getByRole("button", { name: "Apple 苹果", exact: true })).toBeVisible();

  await region.getByRole("button", { name: "Apple 苹果", exact: true }).click();
  await expect(page.getByText("当前筛选：Apple 苹果", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "清除筛选", exact: true }).click();
  await expect(listbox).toBeVisible();
  await expect(page.getByText("当前筛选：Apple 苹果", { exact: true })).toBeHidden();
  const trigger = region.getByRole("button", { name: "请选择", exact: true });
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByPlaceholder("在 11 个选项中筛选", { exact: true })).toBeFocused();
});
