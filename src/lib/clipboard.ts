/**
 * 剪贴板基础设施：经 IPC 调主进程写入系统剪贴板，失败写告警日志并返回 false。
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await window.api.copyText(text);
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    void window.api.log("warn", `[clipboard] 复制失败：${message}`);
    return false;
  }
}
