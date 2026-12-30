import { test, expect } from "./fixtures";

test("展开下拉框后可搜索并清除搜索词", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", { name: "下拉框", exact: true });
  await region.getByRole("button", { name: "请选择", exact: true }).click();

  const search = page.getByPlaceholder("在 9 个选项中筛选", { exact: true });
  await expect(search).toBeFocused();

  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await search.fill("apple");
  await expect(listbox.getByRole("button", { name: "Apple 苹果", exact: true })).toBeVisible();
  await expect(listbox.getByRole("button", { name: "Banana 香蕉", exact: true })).toBeHidden();

  await page.getByRole("button", { name: "清除搜索词", exact: true }).click();
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(listbox.getByRole("button", { name: "Banana 香蕉", exact: true })).toBeVisible();

  await search.fill("zzz");
  await expect(listbox.getByText("没有匹配的选项", { exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
});

test("选中后可一键清除当前筛选", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", { name: "下拉框", exact: true });
  await region.getByRole("button", { name: "请选择", exact: true }).click();

  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await listbox.getByRole("button", { name: "Apple 苹果", exact: true }).click();
  await expect(listbox).toBeHidden();
  await expect(region.getByRole("button", { name: "Apple 苹果", exact: true })).toBeVisible();

  await region.getByRole("button", { name: "Apple 苹果", exact: true }).click();
  await expect(page.getByText("当前筛选：Apple 苹果", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "清除筛选", exact: true }).click();
  await expect(listbox).toBeHidden();
  await expect(region.getByRole("button", { name: "请选择", exact: true })).toBeVisible();
});
