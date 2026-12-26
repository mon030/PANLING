import type { StorageLike } from "./advancementStore.js";

// 旧版按页面记录的阅读清单不代表数据包成就，保留原键，不参与提示去重。
export const SHOWN_KEY = "panling-adv-shown-v1";

// 在 withArchiveLock 内调用。只记录已展示的成就 ID，不改角色存档。
export function markToastShown(storage: StorageLike, id: string): boolean {
  const raw = storage.getItem(SHOWN_KEY);
  const shown: unknown = raw === null ? [] : JSON.parse(raw);
  if (!Array.isArray(shown) || shown.some(value => typeof value !== "string" || !value.startsWith("pld:"))) {
    throw new Error("成就提示记录异常");
  }
  if (shown.includes(id)) return false;
  storage.setItem(SHOWN_KEY, JSON.stringify([...shown, id]));
  return true;
}
