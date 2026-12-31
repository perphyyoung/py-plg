import { test, expect } from "./fixtures";

test("标签页展示 paim 各种标签变体", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "标签", exact: true }).click();

  await expect(page.getByRole("heading", { name: "标签", exact: true })).toBeVisible();
  const region = page.getByRole("region", { name: "标签", exact: true });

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
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "标签", exact: true }).click();
  const region = page.getByRole("region", { name: "标签", exact: true });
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
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "标签", exact: true }).click();
  const region = page.getByRole("region", { name: "标签", exact: true });
  const interactiveGroup = region.getByRole("group", { name: "可交互", exact: true });

  const design = interactiveGroup.getByRole("button", { name: "设计", exact: true });
  await expect(design).toHaveAttribute("aria-pressed", "true");
  await design.click();
  await expect(design).toHaveAttribute("aria-pressed", "false");
  await design.click();
  await expect(design).toHaveAttribute("aria-pressed", "true");
});
