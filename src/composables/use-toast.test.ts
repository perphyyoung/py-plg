import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TOAST_DURATION, dismissToast, showToast, toastState } from "./use-toast";

describe("toast 基础设施", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    dismissToast();
  });

  afterEach(() => {
    dismissToast();
    vi.useRealTimers();
  });

  it("showToast 设置提示并在默认时长后自动清空", () => {
    showToast("已复制");
    expect(toastState.message).toBe("已复制");

    vi.advanceTimersByTime(TOAST_DURATION - 1);
    expect(toastState.message).toBe("已复制");

    vi.advanceTimersByTime(1);
    expect(toastState.message).toBe("");
  });

  it("连续显示只保留最新一条并重置计时", () => {
    showToast("第一条");
    vi.advanceTimersByTime(1000);
    showToast("第二条");
    expect(toastState.message).toBe("第二条");

    vi.advanceTimersByTime(TOAST_DURATION - 1);
    expect(toastState.message).toBe("第二条");

    vi.advanceTimersByTime(1);
    expect(toastState.message).toBe("");
  });

  it("dismissToast 立即清空并取消计时器", () => {
    showToast("已复制");
    dismissToast();
    expect(toastState.message).toBe("");
    vi.advanceTimersByTime(TOAST_DURATION);
    expect(toastState.message).toBe("");
  });
});
