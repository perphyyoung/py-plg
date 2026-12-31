import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

async function openTags(page: Page) {
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  // 先切到其他页面再进入，保证每条用例从全新的标签示例状态开始
  await nav.getByRole("button", { name: "常用图标", exact: true }).click();
  await expect(page.getByRole("heading", { name: "常用图标", exact: true })).toBeVisible();
  await nav.getByRole("button", { name: "标签", exact: true }).click();
  const region = page.getByRole("region", { name: "标签", exact: true });
  await expect(region.getByRole("heading", { name: "标签", exact: true })).toBeVisible();
  return { nav, region };
}

test("标签页展示各种标签变体", async ({ slot }) => {
  const { page } = slot;
  const { region } = await openTags(page);

  const stateGroup = region.getByRole("group", { name: "选中态", exact: true });
  await expect(stateGroup.getByText("checked", { exact: true })).toBeVisible();
  await expect(stateGroup.getByText("solid", { exact: true })).toBeVisible();
  await expect(
    region.getByRole("group", { name: "尺寸", exact: true }).getByText("小标签", { exact: true }),
  ).toBeVisible();
  const countGroup = region.getByRole("group", { name: "计数徽章", exact: true });
  await expect(countGroup.getByText("12", { exact: true })).toBeVisible();
  await expect(countGroup.getByText("128", { exact: true })).toBeVisible();
  await expect(
    region.getByRole("group", { name: "卡片小标签", exact: true }).getByText("+4", { exact: true }),
  ).toBeVisible();
  await expect(
    region
      .getByRole("group", { name: "快捷标签", exact: true })
      .getByRole("button", { name: "添加快捷标签：常用", exact: true }),
  ).toBeVisible();
});

test("可移除标签悬停显示删除按钮并移除", async ({ slot }) => {
  const { page } = slot;
  const { region } = await openTags(page);
  const removableGroup = region.getByRole("group", { name: "可移除", exact: true });

  const tag = removableGroup.getByText("旅行", { exact: true });
  await expect(tag).toBeVisible();
  const removeButton = removableGroup.getByTitle("删除标签").first();
  await expect(removeButton).toHaveCSS("opacity", "0");

  await tag.hover();
  await expect(removeButton).not.toHaveCSS("opacity", "0");
  await removeButton.click();
  await expect(removableGroup.getByText("旅行", { exact: true })).toBeHidden();
});

test("可交互标签点击切换选中状态", async ({ slot }) => {
  const { page } = slot;
  const { region } = await openTags(page);
  const interactiveGroup = region.getByRole("group", { name: "可交互", exact: true });

  const design = interactiveGroup.getByRole("button", { name: "设计", exact: true });
  await expect(design).toHaveAttribute("aria-pressed", "true");
  await design.click();
  await expect(design).toHaveAttribute("aria-pressed", "false");
  await design.click();
  await expect(design).toHaveAttribute("aria-pressed", "true");
});

test("标签颜色随深浅主题切换", async ({ slot }) => {
  const { page } = slot;
  const { region } = await openTags(page);
  const checked = region
    .getByRole("group", { name: "选中态", exact: true })
    .getByText("checked", { exact: true });
  const quick = region.getByRole("button", { name: "添加快捷标签：常用", exact: true });

  const textColor = await checked.evaluate((el) => getComputedStyle(el).color);
  const quickBackground = await quick.evaluate((el) => getComputedStyle(el).backgroundColor);

  await page.getByRole("button", { name: "深色模式", exact: true }).click();
  await expect.poll(() => checked.evaluate((el) => getComputedStyle(el).color)).not.toBe(textColor);
  await expect
    .poll(() => quick.evaluate((el) => getComputedStyle(el).backgroundColor))
    .not.toBe(quickBackground);
});

test("键盘聚焦可移除标签显示删除按钮并可用键盘删除", async ({ slot }) => {
  const { page } = slot;
  const { region } = await openTags(page);
  const removableGroup = region.getByRole("group", { name: "可移除", exact: true });

  const tag = removableGroup.getByText("旅行", { exact: true });
  const removeButton = removableGroup.getByTitle("删除标签").first();
  await expect(removeButton).toHaveCSS("opacity", "0");

  await removeButton.focus();
  await expect(removeButton).not.toHaveCSS("opacity", "0");
  await page.keyboard.press("Enter");
  await expect(tag).toBeHidden();
});
