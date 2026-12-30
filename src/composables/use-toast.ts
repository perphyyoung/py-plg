/**
 * Toast 基础设施：全局单条提示状态（带级别）+ 自动消失计时器；渲染交给 LiquidToastHost。
 */
import { reactive, readonly } from "vue";

export type ToastLevel = "info" | "success" | "warning" | "error";

/** 各类型提示停留时长（毫秒）：警告/错误更重要，停留更久 */
export const TOAST_DURATIONS: Record<ToastLevel, number> = {
  info: 2000,
  success: 2000,
  warning: 4000,
  error: 4000,
};

const state = reactive<{ message: string; level: ToastLevel }>({ message: "", level: "info" });
let timer: ReturnType<typeof setTimeout> | null = null;

export const toastState = readonly(state);

function clearTimer(): void {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
}

/** 显示提示（只保留最新一条，重复调用重置计时）；level 缺省为 info */
export function showToast(message: string, level: ToastLevel = "info"): void {
  clearTimer();
  state.message = message;
  state.level = level;
  timer = setTimeout(() => {
    state.message = "";
    state.level = "info";
    timer = null;
  }, TOAST_DURATIONS[level]);
}

export function dismissToast(): void {
  clearTimer();
  state.message = "";
  state.level = "info";
}
