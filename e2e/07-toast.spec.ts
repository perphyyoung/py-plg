import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// toast 可叠放且按条消失：每条用例从干净页面开始，避免上一条同文案 toast 未到期造成歧义
test.beforeEach(async ({ slot }) => {
  await slot.page.reload();
  await slot.page.waitForLoadState("domcontentloaded");
});

async function toastGlassRects(page: Page) {
  return page.evaluate(() =>
    [...document.querySelectorAll("[data-part='toast-anchor'] .glass")].map((el) => {
      const rect = el.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
    }),
  );
}

test("toast 居中叠放，点击只关闭对应一条", async ({ slot }) => {
  const { page } = slot;
  await page
    .getByRole("navigation", { name: "组件列表", exact: true })
    .getByRole("button", { name: "常用图标", exact: true })
    .click();
  const viewport = await page.evaluate(() => ({
    width: window.innerWidth,
    height: window.innerHeight,
  }));

  // 先弹一条：单条位于画面正中（保留 paim 的居中观感）
  await page.getByRole("button", { name: "成功 EBCE", exact: true }).click();
  const success = page.getByText("已点击：成功（EBCE）", { exact: true });
  await expect(success).toBeVisible();
  await expect
    .poll(async () => {
      const [glass] = await toastGlassRects(page);
      return glass
        ? Math.abs(glass.x + glass.width / 2 - viewport.width / 2) +
            Math.abs(glass.y + glass.height / 2 - viewport.height / 2)
        : Infinity;
    })
    .toBeLessThanOrEqual(2);

  // 再弹一条：多条从旧到新向下叠放，整组仍居中
  await page.getByRole("button", { name: "展开 EB46", exact: true }).click();
  const info = page.getByText("已点击：展开（EB46）", { exact: true });
  await expect(info).toBeVisible();
  await expect.poll(async () => (await toastGlassRects(page)).length).toBe(2);
  const [top, bottom] = await toastGlassRects(page);
  expect(bottom.y).toBeGreaterThan(top.y);
  const groupCenterY = (top.y + bottom.y + bottom.height) / 2;
  expect(Math.abs(groupCenterY - viewport.height / 2)).toBeLessThanOrEqual(2);

  // 点击其中一条只移除该条，另一条保持（按条关闭，保留 paim 的多条行为）
  await info.click();
  await expect(info).toBeHidden({ timeout: 500 });
  await expect(success).toBeVisible();
  await success.click();
  await expect(success).toBeHidden({ timeout: 500 });
});

test("toast 出现后位置保持稳定不跳变", async ({ slot }) => {
  const { page } = slot;
  await page.emulateMedia({ colorScheme: "light" });
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "常用图标", exact: true }).click();

  await page.getByRole("button", { name: "展开 EB46", exact: true }).click();

  const text = page.getByText("已点击：展开（EB46）", { exact: true });
  await expect(text).toBeVisible();
  await expect(text).toHaveCSS("color", "rgb(30, 110, 244)");
  const first = await text.boundingBox();
  expect(first).not.toBeNull();

  // 等待入场过渡与玻璃定位稳定后再量最终位置（300ms 为稳定窗口，非默认断言超时）
  await page.waitForTimeout(300);
  const settled = await text.boundingBox();
  expect(settled).not.toBeNull();

  expect(Math.abs((first?.x ?? 0) - (settled?.x ?? 0))).toBeLessThanOrEqual(1);
  expect(Math.abs((first?.y ?? 0) - (settled?.y ?? 0))).toBeLessThanOrEqual(1);
});

const WHITE = "rgb(255, 255, 255)";

const LEVEL_CASES = [
  {
    iconName: "展开",
    buttonName: "展开 EB46",
    label: "已点击：展开（EB46）",
    light: "rgb(30, 110, 244)",
    dark: "rgb(0, 145, 255)",
    iconLight: WHITE,
    iconDark: WHITE,
  },
  {
    iconName: "成功",
    buttonName: "成功 EBCE",
    label: "已点击：成功（EBCE）",
    light: "rgb(0, 137, 50)",
    dark: "rgb(48, 209, 88)",
    iconLight: "rgb(0, 137, 50)",
    iconDark: "rgb(48, 209, 88)",
  },
  {
    iconName: "警告",
    buttonName: "警告 EC10",
    label: "已点击：警告（EC10）",
    light: "rgb(197, 83, 0)",
    dark: "rgb(255, 146, 48)",
    iconLight: "rgb(197, 83, 0)",
    iconDark: "rgb(255, 146, 48)",
  },
  {
    iconName: "错误",
    buttonName: "错误 EC07",
    label: "已点击：错误（EC07）",
    light: "rgb(233, 21, 45)",
    dark: "rgb(255, 66, 69)",
    iconLight: "rgb(233, 21, 45)",
    iconDark: "rgb(255, 66, 69)",
  },
];

const THEME_CASES = [
  { scheme: "light", key: "light", label: "浅色" },
  { scheme: "dark", key: "dark", label: "深色" },
] as const;

for (const theme of THEME_CASES) {
  for (const levelCase of LEVEL_CASES) {
    test(`${theme.label}主题下 ${levelCase.iconName} 图标与 toast 按级别取 HIG 语义色`, async ({
      slot,
    }) => {
      const { page } = slot;
      await page.emulateMedia({ colorScheme: theme.scheme });
      const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
      await nav.getByRole("button", { name: "常用图标", exact: true }).click();

      const expected = theme.key === "light" ? levelCase.light : levelCase.dark;
      const expectedIcon = theme.key === "light" ? levelCase.iconLight : levelCase.iconDark;
      // 常用图标页上的状态图标按级别取色
      await expect(page.getByRole("img", { name: levelCase.iconName, exact: true })).toHaveCSS(
        "color",
        expectedIcon,
      );

      await page.getByRole("button", { name: levelCase.buttonName, exact: true }).click();
      const text = page.getByText(levelCase.label, { exact: true });
      await expect(text).toBeVisible();
      await expect(text).toHaveCSS("color", expected);
    });
  }
}

test("点击 toast 立即消失且不阻塞后续操作", async ({ slot }) => {
  const { page } = slot;
  const nav = page.getByRole("navigation", { name: "组件列表", exact: true });
  await nav.getByRole("button", { name: "常用图标", exact: true }).click();

  await page.getByRole("button", { name: "警告 EC10", exact: true }).click();
  const text = page.getByText("已点击：警告（EC10）", { exact: true });
  await expect(text).toBeVisible();

  // 警告 toast 自然停留 4s：点击后需远短于该时长消失，确认由点击触发而非自动到期
  await text.click();
  await expect(text).toBeHidden({ timeout: 500 });

  // 宿主空白区域不拦截，后续图标仍可正常点击弹新 toast
  await page.getByRole("button", { name: "展开 EB46", exact: true }).click();
  await expect(page.getByText("已点击：展开（EB46）", { exact: true })).toBeVisible();
});
