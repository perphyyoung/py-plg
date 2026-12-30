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
    expect(toastState.message).toBe("已点击");
    expect(toastState.level).toBe("info");

    vi.advanceTimersByTime(TOAST_DURATIONS.info - 1);
    expect(toastState.message).toBe("已点击");

    vi.advanceTimersByTime(1);
    expect(toastState.message).toBe("");
    expect(toastState.level).toBe("info");
  });

  it("警告/错误停留更久（4s），成功为 2s", () => {
    expect(TOAST_DURATIONS).toEqual({ info: 2000, success: 2000, warning: 4000, error: 4000 });

    showToast("复制失败", "error");
    expect(toastState.level).toBe("error");
    vi.advanceTimersByTime(TOAST_DURATIONS.error - 1);
    expect(toastState.message).toBe("复制失败");
    vi.advanceTimersByTime(1);
    expect(toastState.message).toBe("");

    showToast("已复制", "success");
    expect(toastState.level).toBe("success");
    vi.advanceTimersByTime(TOAST_DURATIONS.success);
    expect(toastState.message).toBe("");
  });

  it("连续显示只保留最新一条并重置计时与级别", () => {
    showToast("第一条", "info");
    vi.advanceTimersByTime(1000);
    showToast("第二条", "warning");
    expect(toastState.message).toBe("第二条");
    expect(toastState.level).toBe("warning");

    vi.advanceTimersByTime(TOAST_DURATIONS.warning - 1);
    expect(toastState.message).toBe("第二条");

    vi.advanceTimersByTime(1);
    expect(toastState.message).toBe("");
    expect(toastState.level).toBe("info");
  });

  it("dismissToast 立即清空并取消计时器", () => {
    showToast("已复制", "success");
    dismissToast();
    expect(toastState.message).toBe("");
    expect(toastState.level).toBe("info");
    vi.advanceTimersByTime(TOAST_DURATIONS.error);
    expect(toastState.message).toBe("");
  });
});
