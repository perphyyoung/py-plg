import { test, expect } from "./fixtures";

test("全部字体家族面板支持中文名搜索并应用到示例文字", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "2. 字体家族选择下拉框（Font family select dropdown）",
    exact: true,
  });
  const allPanel = region.getByRole("group", { name: "全部字体家族", exact: true });
  const sample = allPanel.getByText("字体示例 Font Sample 123", { exact: true });
  await expect(sample).toBeVisible();
  await expect(sample).not.toHaveCSS("font-family", /^"Microsoft YaHei"/);

  const lastLine = allPanel.getByText("字体家族 Font family 选择演示", { exact: true });
  await expect(lastLine).not.toBeInViewport();
  await allPanel.hover();
  await page.mouse.wheel(0, 800);
  await expect(lastLine).toBeInViewport();

  const trigger = allPanel.getByRole("button", { name: "默认（系统字体栈）", exact: true });
  await trigger.click();

  const search = page.getByRole("textbox", { name: "搜索选项", exact: true });
  await expect(search).toBeFocused();
  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await search.fill("雅黑");
  await listbox.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }).click();
  await expect(listbox).toBeHidden();

  await expect(
    allPanel.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }),
  ).toBeVisible();
  await expect(sample).toHaveCSS("font-family", /^"Microsoft YaHei"/);

  await allPanel.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }).click();
  await expect(
    page.getByText("当前筛选：微软雅黑 (Microsoft YaHei)", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "清除筛选", exact: true }).click();
  await expect(trigger).toBeVisible();
  await expect(sample).not.toHaveCSS("font-family", /^"Microsoft YaHei"/);

  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
});

test("等宽字体面板只列等宽字体并应用到示例文字", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "2. 字体家族选择下拉框（Font family select dropdown）",
    exact: true,
  });
  const monoPanel = region.getByRole("group", { name: "等宽字体", exact: true });
  const allPanel = region.getByRole("group", { name: "全部字体家族", exact: true });
  const sample = monoPanel.getByText("字体示例 Font Sample 123", { exact: true });
  await expect(sample).not.toHaveCSS("font-family", /^"?Consolas/);

  const trigger = monoPanel.getByRole("button", { name: "默认（等宽字体栈）", exact: true });
  await trigger.click();

  const search = page.getByRole("textbox", { name: "搜索选项", exact: true });
  await expect(search).toBeFocused();
  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await search.fill("雅黑");
  await expect(listbox.getByText("没有匹配的字体家族", { exact: true })).toBeVisible();

  await search.fill("Consolas");
  await listbox.getByRole("button", { name: "Consolas", exact: true }).click();
  await expect(listbox).toBeHidden();

  await expect(monoPanel.getByRole("button", { name: "Consolas", exact: true })).toBeVisible();
  await expect(sample).toHaveCSS("font-family", /^"?Consolas/);
  await expect(allPanel.getByText("字体示例 Font Sample 123", { exact: true })).not.toHaveCSS(
    "font-family",
    /^"?Consolas/,
  );

  await monoPanel.getByRole("button", { name: "Consolas", exact: true }).click();
  await expect(page.getByText("当前筛选：Consolas", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "清除筛选", exact: true }).click();
  await expect(trigger).toBeVisible();
  await expect(sample).not.toHaveCSS("font-family", /^"?Consolas/);

  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
});

test("三个下拉框的选择重启后恢复", async ({ slot }) => {
  let { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const searchableRegion = page.getByRole("region", {
    name: "1. 可搜索下拉框（Searchable dropdown）",
    exact: true,
  });
  await searchableRegion.getByRole("button", { name: "请选择", exact: true }).click();
  await page
    .getByRole("listbox", { name: "选项", exact: true })
    .getByRole("button", { name: "Apple 苹果", exact: true })
    .click();

  const fontRegion = page.getByRole("region", {
    name: "2. 字体家族选择下拉框（Font family select dropdown）",
    exact: true,
  });
  const allPanel = fontRegion.getByRole("group", { name: "全部字体家族", exact: true });
  await allPanel.getByRole("button", { name: "默认（系统字体栈）", exact: true }).click();
  const search = page.getByRole("textbox", { name: "搜索选项", exact: true });
  await search.fill("雅黑");
  await page
    .getByRole("listbox", { name: "选项", exact: true })
    .getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true })
    .click();

  const monoPanel = fontRegion.getByRole("group", { name: "等宽字体", exact: true });
  await monoPanel.getByRole("button", { name: "默认（等宽字体栈）", exact: true }).click();
  await search.fill("Consolas");
  await page
    .getByRole("listbox", { name: "选项", exact: true })
    .getByRole("button", { name: "Consolas", exact: true })
    .click();

  await slot.relaunch();
  page = slot.page;
  const nextNav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nextNav.getByRole("button", { name: "下拉框", exact: true }).click();

  const nextSearchable = page.getByRole("region", {
    name: "1. 可搜索下拉框（Searchable dropdown）",
    exact: true,
  });
  await expect(
    nextSearchable.getByRole("button", { name: "Apple 苹果", exact: true }),
  ).toBeVisible();

  const nextFont = page.getByRole("region", {
    name: "2. 字体家族选择下拉框（Font family select dropdown）",
    exact: true,
  });
  const nextAll = nextFont.getByRole("group", { name: "全部字体家族", exact: true });
  await expect(
    nextAll.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }),
  ).toBeVisible();
  await expect(nextAll.getByText("字体示例 Font Sample 123", { exact: true })).toHaveCSS(
    "font-family",
    /^"Microsoft YaHei"/,
  );

  const nextMono = nextFont.getByRole("group", { name: "等宽字体", exact: true });
  await expect(nextMono.getByRole("button", { name: "Consolas", exact: true })).toBeVisible();
  await expect(nextMono.getByText("字体示例 Font Sample 123", { exact: true })).toHaveCSS(
    "font-family",
    /^"?Consolas/,
  );
});

test("最近使用分组排在最前且打开时默认选中第一项", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "2. 字体家族选择下拉框（Font family select dropdown）",
    exact: true,
  });
  const allPanel = region.getByRole("group", { name: "全部字体家族", exact: true });
  const trigger = allPanel.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true });
  await trigger.click();

  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await expect(page.getByText("最近使用", { exact: true })).toBeVisible();
  await expect(page.getByText("其他字体", { exact: true })).toBeVisible();
  // 顺序本身有含义：最近使用第一项应排在下拉最上方
  await expect(listbox.getByRole("button").first()).toHaveAccessibleName(
    "微软雅黑 (Microsoft YaHei)",
  );
  await expect(
    listbox.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }),
  ).toHaveCount(1);

  const search = page.getByRole("textbox", { name: "搜索选项", exact: true });
  await search.fill("Arial");
  await listbox.getByRole("button", { name: "Arial", exact: true }).click();
  await expect(listbox).toBeHidden();
  await expect(allPanel.getByRole("button", { name: "Arial", exact: true })).toBeVisible();

  // 再打开：Arial 成为最近使用第一项并已勾选，原微软雅黑不再出现在其他字体中重复渲染
  await allPanel.getByRole("button", { name: "Arial", exact: true }).click();
  await expect(listbox.getByRole("button").first()).toHaveAccessibleName("Arial");
  await expect(listbox.getByRole("button", { name: "Arial", exact: true })).toHaveAttribute(
    "data-selected",
    "true",
  );
  await expect(
    listbox.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }),
  ).toHaveAttribute("data-selected", "false");
  await expect(
    listbox.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true }),
  ).toHaveCount(1);

  // 清除筛选后重新打开：默认选择调整为最近使用第一项（Arial）
  await page.getByRole("button", { name: "清除筛选", exact: true }).click();
  await expect(
    allPanel.getByRole("button", { name: "默认（系统字体栈）", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();

  await allPanel.getByRole("button", { name: "默认（系统字体栈）", exact: true }).click();
  await expect(allPanel.getByRole("button", { name: "Arial", exact: true })).toBeVisible();
  await expect(page.getByText("当前筛选：Arial", { exact: true })).toBeVisible();
  await expect(listbox.getByRole("button", { name: "Arial", exact: true })).toHaveAttribute(
    "data-selected",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();

  // 等宽面板的最近使用独立：只保留等宽字体的最近选择
  const monoPanel = region.getByRole("group", { name: "等宽字体", exact: true });
  await monoPanel.getByRole("button", { name: "Consolas", exact: true }).click();
  await expect(page.getByText("最近使用", { exact: true })).toBeVisible();
  await expect(listbox.getByRole("button").first()).toHaveAccessibleName("Consolas");
  await expect(listbox.getByRole("button", { name: "Consolas", exact: true })).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
});

test("最近使用字体右键可移除且重启后保持移除", async ({ slot }) => {
  let { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "2. 字体家族选择下拉框（Font family select dropdown）",
    exact: true,
  });
  const allPanel = region.getByRole("group", { name: "全部字体家族", exact: true });
  await allPanel.getByRole("button", { name: "Arial", exact: true }).click();

  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  await expect(page.getByText("最近使用", { exact: true })).toBeVisible();
  const yahei = listbox.getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true });

  await yahei.click({ button: "right" });
  const removeItem = page.getByRole("menuitem", { name: "从最近使用移除", exact: true });
  await expect(removeItem).toBeVisible();
  await removeItem.click();
  await expect(removeItem).toBeHidden();
  await expect(listbox).toBeVisible();
  await expect(page.getByText("最近使用", { exact: true })).toBeVisible();
  await expect(yahei).toHaveCount(1);

  // 已不在最近使用：再次右键只出现「复制名称」，不出现移除菜单
  await yahei.scrollIntoViewIfNeeded();
  await expect(yahei).toBeInViewport();
  await yahei.click({ button: "right" });
  await expect(removeItem).toBeHidden();
  await expect(page.getByRole("menuitem", { name: "复制名称", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.getByRole("textbox", { name: "搜索选项", exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();

  await slot.relaunch();
  page = slot.page;
  const nextNav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nextNav.getByRole("button", { name: "下拉框", exact: true }).click();
  const nextRegion = page.getByRole("region", {
    name: "2. 字体家族选择下拉框（Font family select dropdown）",
    exact: true,
  });
  const nextAll = nextRegion.getByRole("group", { name: "全部字体家族", exact: true });
  await nextAll.getByRole("button", { name: "Arial", exact: true }).click();
  await expect(page.getByText("最近使用", { exact: true })).toBeVisible();
  const nextYahei = page
    .getByRole("listbox", { name: "选项", exact: true })
    .getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true });
  await nextYahei.scrollIntoViewIfNeeded();
  await expect(nextYahei).toBeInViewport();
  await nextYahei.click({ button: "right" });
  await expect(page.getByRole("menuitem", { name: "从最近使用移除", exact: true })).toBeHidden();
  await expect(page.getByRole("menuitem", { name: "复制名称", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("textbox", { name: "搜索选项", exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox", { name: "选项", exact: true })).toBeHidden();
});

test("所有字体右键复制名称且固定在首项", async ({ slot }) => {
  const { page } = slot;
  await page.emulateMedia({ colorScheme: "light" });
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "下拉框", exact: true }).click();

  const region = page.getByRole("region", {
    name: "2. 字体家族选择下拉框（Font family select dropdown）",
    exact: true,
  });
  const allPanel = region.getByRole("group", { name: "全部字体家族", exact: true });
  const listbox = page.getByRole("listbox", { name: "选项", exact: true });
  const search = page.getByRole("textbox", { name: "搜索选项", exact: true });

  // 先选中 Arial，保证它位于最近使用第一项（不依赖前序用例状态）
  await allPanel.getByRole("button").click();
  await search.fill("Arial");
  await listbox.getByRole("button", { name: "Arial", exact: true }).click();
  await expect(listbox).toBeHidden();
  await allPanel.getByRole("button", { name: "Arial", exact: true }).click();

  const menu = page.getByRole("menu", { name: "选项操作", exact: true });
  const copyItem = menu.getByRole("menuitem", { name: "复制名称", exact: true });

  // 最近使用项：菜单第一项为复制名称，第二项为从最近使用移除
  await listbox.getByRole("button", { name: "Arial", exact: true }).click({ button: "right" });
  // 顺序本身有含义：复制名称固定在右键菜单第一项
  await expect(menu.getByRole("menuitem").first()).toHaveAccessibleName("复制名称");
  await expect(menu.getByRole("menuitem", { name: "从最近使用移除", exact: true })).toBeVisible();
  await copyItem.click();
  await expect(menu).toBeHidden();
  await expect(listbox).toBeVisible();
  await expect.poll(() => slot.app.evaluate(({ clipboard }) => clipboard.readText())).toBe("Arial");
  await expect(page.getByRole("status")).toHaveText("已复制：Arial");
  await expect(page.getByText("已复制：Arial", { exact: true })).toHaveCSS(
    "color",
    "rgb(0, 137, 50)",
  );
  await expect(page.getByText("已复制：Arial", { exact: true })).toBeHidden();

  // 其他字体（已映射中文名）：右键只有复制名称，复制的是显示名称
  await search.fill("雅黑");
  await listbox
    .getByRole("button", { name: "微软雅黑 (Microsoft YaHei)", exact: true })
    .click({ button: "right" });
  await expect(menu.getByRole("menuitem").first()).toHaveAccessibleName("复制名称");
  await expect(menu.getByRole("menuitem", { name: "从最近使用移除", exact: true })).toBeHidden();
  await copyItem.click();
  await expect(menu).toBeHidden();
  await expect
    .poll(() => slot.app.evaluate(({ clipboard }) => clipboard.readText()))
    .toBe("微软雅黑 (Microsoft YaHei)");
  await expect(page.getByRole("status")).toHaveText("已复制：微软雅黑 (Microsoft YaHei)");
  await expect(page.getByText("已复制：微软雅黑 (Microsoft YaHei)", { exact: true })).toBeHidden();

  await search.focus();
  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();
});
