import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TOAST_DURATIONS, dismissToast, showToast, toastState } from "./use-toast";

describe("toast 基础设施", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    dismissToast();
  });

  afterEach(() => {
    dismissToast();
    vi.useRealTimers();
  });

  it("showToast 缺省级别为 info，并在默认时长后自动清空", () => {
    showToast("已点击");
    expect(toastState.items.map((item) => [item.message, item.level])).toEqual([
      ["已点击", "info"],
    ]);

    vi.advanceTimersByTime(TOAST_DURATIONS.info - 1);
    expect(toastState.items).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(toastState.items).toEqual([]);
  });

  it("警告/错误停留更久（4s），info/success 沿用 paim 的 2.5s", () => {
    expect(TOAST_DURATIONS).toEqual({ info: 2500, success: 2500, warning: 4000, error: 4000 });

    showToast("复制失败", "error");
    expect(toastState.items[0].level).toBe("error");
    vi.advanceTimersByTime(TOAST_DURATIONS.error - 1);
    expect(toastState.items).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(toastState.items).toEqual([]);

    showToast("已复制", "success");
    expect(toastState.items[0].level).toBe("success");
    vi.advanceTimersByTime(TOAST_DURATIONS.success);
    expect(toastState.items).toEqual([]);
  });

  it("多条提示叠放，各自计时，按条关闭只移除对应一条", () => {
    const first = showToast("第一条", "info");
    vi.advanceTimersByTime(1000);
    const second = showToast("第二条", "warning");
    expect(toastState.items.map((item) => item.message)).toEqual(["第一条", "第二条"]);

    dismissToast(first);
    expect(toastState.items.map((item) => item.message)).toEqual(["第二条"]);

    vi.advanceTimersByTime(TOAST_DURATIONS.info - 1000);
    expect(toastState.items.map((item) => item.message)).toEqual(["第二条"]);

    vi.advanceTimersByTime(TOAST_DURATIONS.warning - (TOAST_DURATIONS.info - 1000));
    expect(toastState.items).toEqual([]);
    expect(second).toBeGreaterThan(first);
  });

  it("duration 可覆盖默认停留时长", () => {
    showToast("慢提示", "info", 5000);
    vi.advanceTimersByTime(TOAST_DURATIONS.info);
    expect(toastState.items).toHaveLength(1);
    vi.advanceTimersByTime(5000 - TOAST_DURATIONS.info);
    expect(toastState.items).toEqual([]);
  });

  it("dismissToast 不传 id 时清空全部并取消计时器", () => {
    showToast("已复制", "success");
    showToast("失败", "error");
    dismissToast();
    expect(toastState.items).toEqual([]);
    vi.advanceTimersByTime(TOAST_DURATIONS.error);
    expect(toastState.items).toEqual([]);
  });
});
