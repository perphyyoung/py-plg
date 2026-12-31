import { readonly, ref } from "vue";
import { STORAGE_KEY_PREFIX, createPersistedValue } from "../lib/storage";

export const LG_MOTION_STORAGE_KEY = `${STORAGE_KEY_PREFIX}lg-motion`;

/** LiquidGlass 静态化使用的固定鼠标坐标：跳过库内 mousemove 监听与弹性/方向缩放计算 */
export const STATIC_MOUSE_POINT: { x: number; y: number } = { x: 0, y: 0 };

export type LgMotionValue = "on" | "off";

/** 未保存偏好时跟随系统 prefers-reduced-motion；系统减弱动效默认关闭 */
export function resolveLgMotionPreference(
  raw: string | null,
  prefersReducedMotion: boolean,
): LgMotionValue {
  if (raw === "on" || raw === "off") return raw;
  return prefersReducedMotion ? "off" : "on";
}

function systemPrefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const persisted = createPersistedValue<LgMotionValue>({
  key: LG_MOTION_STORAGE_KEY,
  label: "Liquid Glass 动画",
  parse: (raw) => resolveLgMotionPreference(raw, systemPrefersReducedMotion()),
  fallback: "on",
});

const enabled = ref(true);
let initialized = false;

/** 应用启动时调用一次：读取持久化设置，之后各组件共享同一响应式状态 */
export function initLgMotion(): void {
  if (initialized) return;
  initialized = true;
  enabled.value = persisted.load() === "on";
}

export const lgMotionEnabled = readonly(enabled);

export function setLgMotionEnabled(next: boolean): void {
  enabled.value = next;
  persisted.save(next ? "on" : "off");
}

export function toggleLgMotion(): void {
  setLgMotionEnabled(!enabled.value);
}
