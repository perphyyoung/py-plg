/**
 * Toast 基础设施：全局单条提示状态 + 自动消失计时器；渲染交给 LiquidToastHost。
 */
import { reactive, readonly } from "vue";

/** 提示自动消失时长（毫秒） */
export const TOAST_DURATION = 2000;

const state = reactive<{ message: string }>({ message: "" });
let timer: ReturnType<typeof setTimeout> | null = null;

export const toastState = readonly(state);

function clearTimer(): void {
  if (timer !== null) {
    clearTimeout(timer);
    timer = null;
  }
}

/** 显示提示（只保留最新一条，重复调用重置计时） */
export function showToast(message: string): void {
  clearTimer();
  state.message = message;
  timer = setTimeout(() => {
    state.message = "";
    timer = null;
  }, TOAST_DURATION);
}

export function dismissToast(): void {
  clearTimer();
  state.message = "";
}
