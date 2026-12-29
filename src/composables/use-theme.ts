import { computed, onBeforeUnmount, onMounted, ref, type ComputedRef } from "vue";
import {
  loadThemePreference,
  resolveThemeMode,
  saveThemePreference,
  toggleThemeMode,
  type ThemeMode,
  type ThemePreference,
  type ThemeStorageErrorReporter,
} from "../lib/theme";

export interface ThemeController {
  mode: ComputedRef<ThemeMode>;
  isDark: ComputedRef<boolean>;
  toggle(): void;
}

/** 首次启动跟随系统；手动切换后记住选择，不再随系统变化 */
export function useTheme(onStorageError: ThemeStorageErrorReporter): ThemeController {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const systemDark = ref(media.matches);
  const preference = ref<ThemePreference>(loadThemePreference(window.localStorage, onStorageError));

  const mode = computed<ThemeMode>(() => resolveThemeMode(preference.value, systemDark.value));
  const isDark = computed(() => mode.value === "dark");

  function handleSystemChange(event: MediaQueryListEvent): void {
    systemDark.value = event.matches;
  }

  function toggle(): void {
    const next = toggleThemeMode(mode.value);
    preference.value = next;
    saveThemePreference(window.localStorage, next, onStorageError);
  }

  onMounted(() => {
    systemDark.value = media.matches;
    media.addEventListener("change", handleSystemChange);
  });

  onBeforeUnmount(() => {
    media.removeEventListener("change", handleSystemChange);
  });

  return { mode, isDark, toggle };
}
