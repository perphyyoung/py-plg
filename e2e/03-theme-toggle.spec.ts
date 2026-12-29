import { test, expect } from "./fixtures";

test("深浅模式切换并记住选择", async ({ slot }) => {
  let { page } = slot;

  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.getByRole("button", { name: "深色模式", exact: true })).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  await page.getByRole("button", { name: "深色模式", exact: true }).click();
  await expect(page.getByRole("button", { name: "深色模式", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  /* 手动选择后不再跟随系统 */
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.getByRole("button", { name: "深色模式", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await slot.relaunch();
  page = slot.page;
  await expect(page.getByRole("button", { name: "深色模式", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
