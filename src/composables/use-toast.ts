/**
 * Toast 基础设施：全局可叠放多条提示（带级别）+ 各自自动消失计时；渲染交给 LiquidToastHost。
 * 配色与 LG 外观沿用 plg，居中叠放、停留时长与按条关闭等观感保留 paim 特征。
 */
import { reactive, readonly } from "vue";

export type ToastLevel = "info" | "success" | "warning" | "error";

/** 各类型默认停留时长（毫秒）：沿用 paim，警告/错误停留更久 */
export const TOAST_DURATIONS: Record<ToastLevel, number> = {
  info: 2500,
  success: 2500,
  warning: 4000,
  error: 4000,
};

export interface ToastItem {
  id: number;
  message: string;
  level: ToastLevel;
}

const state = reactive<{ items: ToastItem[] }>({ items: [] });
const timers = new Map<number, ReturnType<typeof setTimeout>>();
let seq = 0;

export const toastState = readonly(state);

/** 显示提示（追加一条并返回其 id，各自计时）；level 缺省为 info，duration 可覆盖默认停留时长 */
export function showToast(message: string, level: ToastLevel = "info", duration?: number): number {
  const id = ++seq;
  state.items.push({ id, message, level });
  timers.set(
    id,
    setTimeout(() => dismissToast(id), duration ?? TOAST_DURATIONS[level]),
  );
  return id;
}

/** 关闭指定一条提示（点击该条时只移除它）；不传 id 清空全部并取消计时 */
export function dismissToast(id?: number): void {
  if (id === undefined) {
    for (const timer of timers.values()) clearTimeout(timer);
    timers.clear();
    state.items.splice(0, state.items.length);
    return;
  }
  const timer = timers.get(id);
  if (timer !== undefined) {
    clearTimeout(timer);
    timers.delete(id);
  }
  const idx = state.items.findIndex((item) => item.id === id);
  if (idx >= 0) state.items.splice(idx, 1);
}
