import { describe, expect, it } from "vitest";
import { resolveLgMotionPreference } from "./use-lg-motion";

describe("Liquid Glass 动效偏好", () => {
  it("已保存偏好优先于系统设置", () => {
    expect(resolveLgMotionPreference("on", true)).toBe("on");
    expect(resolveLgMotionPreference("off", false)).toBe("off");
  });

  it("未保存或非法值时跟随 prefers-reduced-motion", () => {
    expect(resolveLgMotionPreference(null, true)).toBe("off");
    expect(resolveLgMotionPreference(null, false)).toBe("on");
    expect(resolveLgMotionPreference("bad", true)).toBe("off");
    expect(resolveLgMotionPreference("bad", false)).toBe("on");
  });
});
