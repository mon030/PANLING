import type { StorageLike } from "./advancementStore.js";
import type { AdvancementFrame } from "./advancementUtils.js";

export const READING_KEY = "panling-adv-reading-v1";
export const readingGroups = { stories: "任务剧情", equipments: "装备图鉴", guide: "游戏指南" };
export type ReadingEntry = {
  path: string;
  group: keyof typeof readingGroups;
  title: string;
};
export type ReadingAward = ReadingEntry & { icon: string; frame: AdvancementFrame };

// 与五族进度、离线缓存分开。只保存页面路径，不存查询参数或访问时间。
export function readProgress(storage: StorageLike): Set<string> {
  const raw = storage.getItem(READING_KEY);
  if (raw === null) return new Set();
  const paths: unknown = JSON.parse(raw);
  if (!Array.isArray(paths) || paths.some(path => typeof path !== "string" || !path.startsWith("/"))) {
    throw new Error("阅读成就记录异常");
  }
  return new Set(paths);
}

// 由调用方在 withArchiveLock 内执行。写入失败时保留原记录。
export function unlockReading(storage: StorageLike, path: string) {
  const paths = readProgress(storage);
  if (paths.has(path)) return false;
  paths.add(path);
  storage.setItem(READING_KEY, JSON.stringify([...paths]));
  return true;
}
