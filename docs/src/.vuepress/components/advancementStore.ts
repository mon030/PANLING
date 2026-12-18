import type {
  AdvancementDataset,
  AdvancementFrame,
  AdvancementNode,
  AdvancementTab,
} from "./advancementUtils.js";

export const STORAGE_PROGRESS_KEY = "panling-adv-progress-v1";
export const STORAGE_CUSTOM_KEY = "panling-adv-custom-v1";
export const STORAGE_RACE_KEY = "panling-adv-race-v1";

export const DEFAULT_CUSTOM_ICON = "/assets/panling/minecraft/textures/item/paper.png";

const VALID_FRAMES = new Set<AdvancementFrame>(["task", "goal", "challenge"]);

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface StorageWriteResult {
  ok: boolean;
  reason?: "quota" | "unavailable" | "recovery";
  message?: string;
}

export interface AdvancementArchiveV1 {
  version: 1;
  selectedRace: string;
  completedByRace: Record<string, string[]>;
  customNodes: AdvancementNode[];
}

export interface CorruptStorageReport {
  issues: string[];
  pendingWrite?: boolean;
  unreadable?: boolean;
  rawSnapshot: {
    race: string | null;
    progress: string | null;
    custom: string | null;
  };
}

export interface LoadedAdvancementState {
  selectedRace: string | null;
  completedByRace: Record<string, string[]>;
  customNodes: AdvancementNode[];
  corruptReport: CorruptStorageReport | null;
}

export interface CustomNodeInput {
  editingNodeId: string | null;
  id: string;
  tabId: string;
  parent: string | null;
  title: string;
  description: string;
  frame: AdvancementFrame;
  hidden: boolean;
  glint: boolean;
  icon: string;
  points: number;
  requirement: string;
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return val !== null && typeof val === "object" && !Array.isArray(val);
}

function isQuotaExceededError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { name?: string; code?: number; message?: string };
  if (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED") return true;
  if (e.code === 22 || e.code === 1014) return true;
  if (typeof e.message === "string" && /quota/i.test(e.message)) return true;
  return false;
}

export function getBrowserLocalStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function createEmptyCompletedByRace(dataset: AdvancementDataset): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const r of dataset.races) {
    out[r.id] = [];
  }
  return out;
}

export const STORAGE_PENDING_KEY = "panling-adv-pending-v1";
const archiveKeys = [STORAGE_PROGRESS_KEY, STORAGE_CUSTOM_KEY, STORAGE_RACE_KEY];
const lockName = "panling-adv-archive";
export const recoveryMessage = "存档有异常，已暂停写入。请先导出原始数据，再恢复存档。";

// Hold the lock across the synchronous localStorage read, validation and commit.
// Older browsers serialize the same critical section with a readwrite IDB transaction.
export async function withArchiveLock<T>(
  action: () => T,
  locks: Pick<LockManager, "request"> | undefined = globalThis.navigator?.locks,
): Promise<T> {
  if (locks) return locks.request(lockName, action);
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open(lockName, 1);
    open.onupgradeneeded = () => open.result.createObjectStore("writer");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction("writer", "readwrite");
        tx.onabort = () => reject(tx.error);
        tx.objectStore("writer").get(0).onsuccess = () => {
          try { resolve(action()); } catch (error) { reject(error); }
        };
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}

type PreviousValues = Record<string, string | null>;

function parsePending(raw: string): PreviousValues {
  const values: unknown = JSON.parse(raw);
  if (!isPlainObject(values) || !Object.keys(values).length ||
      Object.entries(values).some(([key, value]) =>
        !archiveKeys.includes(key) || (value !== null && typeof value !== "string"))) {
    throw new Error("无效的恢复记录");
  }
  return values as PreviousValues;
}

function restoreValues(storage: StorageLike, previous: PreviousValues) {
  // Release space for entries that originally did not exist. Never delete an existing
  // value before replacing it. Keep the journal until every key has been verified.
  const keys = Object.keys(previous).reverse();
  for (const key of keys) {
    const value = previous[key];
    if (storage.getItem(key) === value) continue;
    if (value === null) storage.removeItem(key);
    else storage.setItem(key, value);
  }
  if (keys.some((key) => storage.getItem(key) !== previous[key])) throw new Error("恢复校验失败");
  storage.removeItem(STORAGE_PENDING_KEY);
}

export function restorePendingWrite(storage: StorageLike): StorageWriteResult {
  try {
    const raw = storage.getItem(STORAGE_PENDING_KEY);
    if (raw !== null) restoreValues(storage, parsePending(raw));
    return { ok: true };
  } catch {
    return { ok: false, reason: "recovery", message: "恢复未完成，请导出原始数据，检查存储空间和权限后重试。" };
  }
}

export function writeStorageTransaction(
  storage: StorageLike | null,
  writes: Record<string, string>,
): StorageWriteResult {
  const unavailable = "保存失败：浏览器本地存储不可用，请检查权限或导出 JSON 备份。";
  if (!storage) return { ok: false, reason: "unavailable", message: unavailable };

  const previous: PreviousValues = {};
  let journaled = false;
  try {
    if (storage.getItem(STORAGE_PENDING_KEY) !== null) {
      return { ok: false, reason: "recovery", message: recoveryMessage };
    }
    for (const [key, value] of Object.entries(writes)) {
      const oldValue = storage.getItem(key);
      if (oldValue !== value) previous[key] = oldValue;
    }
    const keys = Object.keys(previous);
    // A single setItem is atomic. For multiple keys, persist the rollback data first.
    if (keys.length > 1) {
      storage.setItem(STORAGE_PENDING_KEY, JSON.stringify(previous));
      journaled = true;
    }
    for (const key of keys) storage.setItem(key, writes[key]);
    if (journaled) storage.removeItem(STORAGE_PENDING_KEY);
    return { ok: true };
  } catch (err) {
    if (journaled) {
      try {
        restoreValues(storage, previous);
      } catch {
        return { ok: false, reason: "recovery", message: "保存失败且回滚未完成。已保留恢复记录，请导出原始数据或重试恢复。" };
      }
    }
    const quota = isQuotaExceededError(err);
    return {
      ok: false,
      reason: quota ? "quota" : "unavailable",
      message: quota
        ? "保存失败：浏览器存储空间不足，原存档未更改。请精简自定义图标或先导出备份。"
        : unavailable,
    };
  }
}

export function getTabMap(dataset: AdvancementDataset): Map<string, AdvancementTab> {
  return new Map(dataset.tabs.map((t) => [t.id, t]));
}

/**
 * Returns the exclusive race ID for race-specific main quest tabs, or null for shared tabs.
 */
export function getTabOwnerRace(dataset: AdvancementDataset, tabId: string): string | null {
  const tab = dataset.tabs.find((t) => t.id === tabId);
  return tab?.race ?? null;
}

/**
 * Resolves which race archive owns completion state for a node in `tabId` when viewing as `selectedRace`.
 * Exclusive main-quest tabs always map to their dedicated race; shared tabs map to `selectedRace`.
 */
export function resolveOwnerRaceForTab(
  dataset: AdvancementDataset,
  tabId: string,
  selectedRace: string,
): string {
  return getTabOwnerRace(dataset, tabId) ?? selectedRace;
}

/**
 * Returns all nodes belonging to a specific character race (its own main-quest tab + all shared tabs).
 * Never affected by `showAllRaceTabs` display toggle.
 */
export function getNodesForRace(
  allNodes: AdvancementNode[],
  dataset: AdvancementDataset,
  raceId: string,
): AdvancementNode[] {
  const tabMap = getTabMap(dataset);
  return allNodes.filter((n) => {
    const tab = tabMap.get(n.tabId);
    return tab ? tab.race === null || tab.race === raceId : false;
  });
}

export interface TabStatEntry {
  done: number;
  total: number;
  ownerRace: string;
}

/**
 * Single-pass O(N) precomputed tab statistics keyed by tabId.
 */
export function computeTabStatsMap(
  allNodes: AdvancementNode[],
  dataset: AdvancementDataset,
  selectedRace: string,
  completedSetsByRace: Record<string, Set<string>>,
): Record<string, TabStatEntry> {
  const out: Record<string, TabStatEntry> = {};
  for (const tab of dataset.tabs) {
    out[tab.id] = {
      done: 0,
      total: 0,
      ownerRace: tab.race ?? selectedRace,
    };
  }
  for (const node of allNodes) {
    const entry = out[node.tabId];
    if (!entry) continue;
    entry.total++;
    if (completedSetsByRace[entry.ownerRace]?.has(node.id)) {
      entry.done++;
    }
  }
  return out;
}

export function computeRaceStats(
  allNodes: AdvancementNode[],
  dataset: AdvancementDataset,
  raceId: string,
  completedSetsByRace: Record<string, Set<string>>,
) {
  const nodes = getNodesForRace(allNodes, dataset, raceId);
  const doneSet = completedSetsByRace[raceId] ?? new Set<string>();
  let done = 0;
  let points = 0;
  let maxPoints = 0;
  for (const n of nodes) {
    maxPoints += n.points;
    if (doneSet.has(n.id)) {
      done++;
      points += n.points;
    }
  }
  const pct = nodes.length ? Math.round((done / nodes.length) * 100) : 0;
  return { done, total: nodes.length, points, maxPoints, pct };
}

/**
 * Returns all transitive custom descendant node IDs of `rootId` (used to prevent parent cycles).
 */
export function getDescendantNodeIds(nodes: AdvancementNode[], rootId: string): Set<string> {
  const childrenByParent = new Map<string, string[]>();
  for (const n of nodes) {
    if (n.parent) {
      const list = childrenByParent.get(n.parent) ?? [];
      list.push(n.id);
      childrenByParent.set(n.parent, list);
    }
  }
  const descendants = new Set<string>();
  const stack = [...(childrenByParent.get(rootId) ?? [])];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (descendants.has(cur)) continue;
    descendants.add(cur);
    const kids = childrenByParent.get(cur);
    if (kids) stack.push(...kids);
  }
  return descendants;
}

function parseSingleCustomNodeFields(
  raw: unknown,
  index: number,
  tabMap: Map<string, AdvancementTab>,
): { ok: true; node: AdvancementNode } | { ok: false; error: string } {
  const label = `第 ${index + 1} 个自定义节点`;
  if (!isPlainObject(raw)) {
    return { ok: false, error: `${label}不是有效的对象。` };
  }
  if (typeof raw.id !== "string" || raw.id.trim().length === 0) {
    return { ok: false, error: `${label}缺少有效的字符串 ID。` };
  }
  const id = raw.id.trim();
  if (/\s/.test(id)) {
    return { ok: false, error: `节点 "${id}" 的 ID 不能包含空白字符。` };
  }
  if (typeof raw.tabId !== "string" || !tabMap.has(raw.tabId)) {
    return { ok: false, error: `节点 "${id}" 的所属标签页无效（${String(raw.tabId)}）。` };
  }
  const tab = tabMap.get(raw.tabId)!;

  if (typeof raw.title !== "string" || raw.title.trim().length === 0) {
    return { ok: false, error: `节点 "${id}" 的标题必须是非空字符串。` };
  }

  let parent: string | null;
  if (raw.parent === undefined || raw.parent === "") {
    parent = tab.rootId;
  } else if (raw.parent === null) {
    parent = null;
  } else if (typeof raw.parent === "string") {
    parent = raw.parent.trim() || tab.rootId;
  } else {
    return { ok: false, error: `节点 "${id}" 的父节点字段类型无效。` };
  }

  if (raw.description !== undefined && typeof raw.description !== "string") {
    return { ok: false, error: `节点 "${id}" 的描述必须是字符串。` };
  }
  const frame: AdvancementFrame =
    raw.frame === undefined ? "task" : (raw.frame as AdvancementFrame);
  if (!VALID_FRAMES.has(frame)) {
    return { ok: false, error: `节点 "${id}" 的边框类型无效（${String(raw.frame)}）。` };
  }

  for (const boolKey of ["hidden", "showToast", "announceToChat", "glint", "custom"] as const) {
    if (raw[boolKey] !== undefined && typeof raw[boolKey] !== "boolean") {
      return { ok: false, error: `节点 "${id}" 的 ${boolKey} 字段必须是布尔值。` };
    }
  }

  for (const strKey of ["icon", "iconItem", "extraReward", "requirement", "criteriaSummary"] as const) {
    if (raw[strKey] !== undefined && typeof raw[strKey] !== "string") {
      return { ok: false, error: `节点 "${id}" 的 ${strKey} 字段必须是字符串。` };
    }
  }

  if (raw.icon !== undefined && (raw.icon as string).trim().length === 0) {
    return { ok: false, error: `节点 "${id}" 的图标路径不能为空字符串。` };
  }

  let points = 0;
  if (raw.points !== undefined) {
    if (typeof raw.points !== "number" || !Number.isFinite(raw.points) || raw.points < 0) {
      return { ok: false, error: `节点 "${id}" 的资历点必须是非负数字。` };
    }
    points = raw.points;
  }

  return {
    ok: true,
    node: {
      id,
      tabId: raw.tabId,
      parent,
      title: raw.title.trim(),
      description: (raw.description as string | undefined) ?? "",
      frame,
      hidden: (raw.hidden as boolean | undefined) ?? false,
      showToast: (raw.showToast as boolean | undefined) ?? true,
      announceToChat: (raw.announceToChat as boolean | undefined) ?? false,
      icon: ((raw.icon as string | undefined) ?? DEFAULT_CUSTOM_ICON).trim(),
      iconItem: (raw.iconItem as string | undefined) ?? "panling:custom",
      glint: (raw.glint as boolean | undefined) ?? false,
      points,
      extraReward: (raw.extraReward as string | undefined) ?? "",
      requirement: (raw.requirement as string | undefined) ?? "由用户自定义添加。",
      criteriaSummary: (raw.criteriaSummary as string | undefined) ?? "用户自定义进度",
      custom: true,
    },
  };
}

/**
 * Strictly validates an array of custom nodes against built-in nodes, checking types,
 * ID uniqueness, parent existence, same-tab ownership, and cyclic parent references.
 */
export function validateCustomNodes(
  rawNodes: unknown,
  dataset: AdvancementDataset,
): { ok: true; nodes: AdvancementNode[] } | { ok: false; error: string } {
  if (!Array.isArray(rawNodes)) {
    return { ok: false, error: "customNodes 必须是数组。" };
  }
  const tabMap = getTabMap(dataset);
  const builtinMap = new Map(dataset.nodes.map((n) => [n.id, n]));
  const customMap = new Map<string, AdvancementNode>();
  const parsedNodes: AdvancementNode[] = [];

  for (let i = 0; i < rawNodes.length; i++) {
    const res = parseSingleCustomNodeFields(rawNodes[i], i, tabMap);
    if (!res.ok) return res;
    const node = res.node;
    if (builtinMap.has(node.id)) {
      return { ok: false, error: `自定义节点 ID "${node.id}" 与内置进度重复。` };
    }
    if (customMap.has(node.id)) {
      return { ok: false, error: `自定义节点存在重复 ID "${node.id}"。` };
    }
    customMap.set(node.id, node);
    parsedNodes.push(node);
  }

  const combinedMap = new Map<string, AdvancementNode>([
    ...builtinMap.entries(),
    ...customMap.entries(),
  ]);

  for (const node of parsedNodes) {
    if (node.parent !== null) {
      if (node.parent === node.id) {
        return { ok: false, error: `节点 "${node.id}" 不能将自身设为父节点。` };
      }
      const parentNode = combinedMap.get(node.parent);
      if (!parentNode) {
        return { ok: false, error: `节点 "${node.id}" 的父节点 "${node.parent}" 不存在。` };
      }
      if (parentNode.tabId !== node.tabId) {
        return {
          ok: false,
          error: `节点 "${node.id}" 的父节点 "${node.parent}" 不属于同一标签页（${node.tabId}）。`,
        };
      }
      // Cycle detection
      const visited = new Set<string>([node.id]);
      let cur: string | null = node.parent;
      while (cur) {
        if (visited.has(cur)) {
          return { ok: false, error: `节点 "${node.id}" 存在循环父子引用。` };
        }
        visited.add(cur);
        cur = combinedMap.get(cur)?.parent ?? null;
      }
    }
  }

  return { ok: true, nodes: parsedNodes };
}

/**
 * Validates `completedByRace` structure, race keys, item types, and race ownership.
 */
export function validateCompletedByRace(
  rawCompleted: unknown,
  dataset: AdvancementDataset,
  customNodes: AdvancementNode[],
  options: { rejectUnknownNodes?: boolean; rejectCrossRaceExclusive?: boolean } = {},
): { ok: true; completedByRace: Record<string, string[]> } | { ok: false; error: string } {
  if (!isPlainObject(rawCompleted)) {
    return { ok: false, error: "completedByRace 必须是对象。" };
  }
  const validRaceIds = new Set(dataset.races.map((r) => r.id));
  for (const key of Object.keys(rawCompleted)) {
    if (!validRaceIds.has(key)) {
      return { ok: false, error: `completedByRace 包含未知的种族键 "${key}"。` };
    }
  }

  const tabMap = getTabMap(dataset);
  const combinedMap = new Map<string, AdvancementNode>();
  for (const n of dataset.nodes) combinedMap.set(n.id, n);
  for (const n of customNodes) combinedMap.set(n.id, n);

  const normalized = createEmptyCompletedByRace(dataset);

  for (const race of dataset.races) {
    const rawList = rawCompleted[race.id];
    if (rawList === undefined) continue;
    if (!Array.isArray(rawList)) {
      return { ok: false, error: `种族 "${race.id}" 的完成列表必须是数组。` };
    }
    const seen = new Set<string>();
    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i];
      if (typeof item !== "string" || item.trim().length === 0) {
        return { ok: false, error: `种族 "${race.id}" 的完成列表包含非字符串或空 ID。` };
      }
      const id = item.trim();
      const node = combinedMap.get(id);
      if (!node) {
        if (options.rejectUnknownNodes) {
          return { ok: false, error: `种族 "${race.id}" 的完成列表包含未知进度 ID "${id}"。` };
        }
        continue;
      }
      const tab = tabMap.get(node.tabId);
      if (tab && tab.race !== null && tab.race !== race.id) {
        if (options.rejectCrossRaceExclusive) {
          return {
            ok: false,
            error: `种族 "${race.id}" 的完成列表包含专属于 "${tab.race}" 的主线进度 "${id}"。`,
          };
        }
        continue;
      }
      seen.add(id);
    }
    normalized[race.id] = Array.from(seen);
  }

  return { ok: true, completedByRace: normalized };
}

/**
 * Validates a full imported JSON payload (`version: 1`).
 * Whole-file atomic validation: fails if any field is malformed.
 */
export function validateAdvancementImport(
  raw: unknown,
  dataset: AdvancementDataset,
): { ok: true; data: AdvancementArchiveV1 } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return { ok: false, error: "导入内容不是有效的 JSON 对象。" };
  }
  if (raw.version !== 1) {
    return { ok: false, error: `不支持的存档版本（需为 version: 1，实际为 ${String(raw.version)}）。` };
  }

  const validRaceIds = new Set(dataset.races.map((r) => r.id));
  const customRes = validateCustomNodes(raw.customNodes, dataset);
  if (!customRes.ok) return { ok: false, error: customRes.error };
  if (typeof raw.selectedRace !== "string" || !validRaceIds.has(raw.selectedRace)) {
    return { ok: false, error: "存档缺少有效的当前种族。" };
  }
  const selectedRace = raw.selectedRace;
  const completed = raw.completedByRace;
  if (!isPlainObject(completed) || dataset.races.some((r) => !Object.hasOwn(completed, r.id))) {
    return { ok: false, error: "存档缺少完整的五族进度，请使用完整导出文件。" };
  }
  const progRes = validateCompletedByRace(completed, dataset, customRes.nodes, {
    rejectUnknownNodes: true, rejectCrossRaceExclusive: true,
  });
  if (!progRes.ok) {
    return { ok: false, error: progRes.error };
  }

  return {
    ok: true,
    data: {
      version: 1,
      selectedRace,
      completedByRace: progRes.completedByRace,
      customNodes: customRes.nodes,
    },
  };
}

/**
 * Salvages valid custom nodes from a corrupted array so the page can still render safely.
 */
function salvageCustomNodes(
  rawList: unknown[],
  dataset: AdvancementDataset,
  issues: string[],
): AdvancementNode[] {
  const tabMap = getTabMap(dataset);
  const builtinMap = new Map(dataset.nodes.map((n) => [n.id, n]));
  const customMap = new Map<string, AdvancementNode>();
  const candidates: AdvancementNode[] = [];

  for (let i = 0; i < rawList.length; i++) {
    const res = parseSingleCustomNodeFields(rawList[i], i, tabMap);
    if (!res.ok) {
      issues.push(res.error);
      continue;
    }
    if (builtinMap.has(res.node.id) || customMap.has(res.node.id)) {
      issues.push(`已跳过重复的自定义节点 ID "${res.node.id}"。`);
      continue;
    }
    customMap.set(res.node.id, res.node);
    candidates.push(res.node);
  }

  const combinedMap = new Map<string, AdvancementNode>([
    ...builtinMap.entries(),
    ...customMap.entries(),
  ]);

  // Repair invalid/cross-tab/cyclic parents to tab root so salvaged nodes stay visible
  for (const node of candidates) {
    if (node.parent === null) continue;
    const tab = tabMap.get(node.tabId)!;
    const pNode = combinedMap.get(node.parent);
    if (!pNode || pNode.tabId !== node.tabId || node.parent === node.id) {
      issues.push(`节点 "${node.id}" 的父节点无效，已回退至当前标签页根节点。`);
      node.parent = node.id === tab.rootId ? null : tab.rootId;
      continue;
    }
    const visited = new Set<string>([node.id]);
    let cur: string | null = node.parent;
    let hasCycle = false;
    while (cur) {
      if (visited.has(cur)) {
        hasCycle = true;
        break;
      }
      visited.add(cur);
      cur = combinedMap.get(cur)?.parent ?? null;
    }
    if (hasCycle) {
      issues.push(`节点 "${node.id}" 存在循环父子引用，已回退至根节点。`);
      node.parent = node.id === tab.rootId ? null : tab.rootId;
    }
  }
  return candidates;
}

/**
 * Loads state from localStorage using the shared validator.
 * If corrupt entries exist, the page still loads cleanly with salvaged data and returns `corruptReport`
 * without overwriting raw localStorage so the user can export raw data or click repair.
 */
export function loadAdvancementStateFromStorage(
  storage: StorageLike | null,
  dataset: AdvancementDataset,
): LoadedAdvancementState {
  const emptyCompleted = createEmptyCompletedByRace(dataset);
  if (!storage) {
    return {
      selectedRace: null,
      completedByRace: emptyCompleted,
      customNodes: [],
      corruptReport: null,
    };
  }

  let pendingWrite = false;
  let rawRace: string | null = null;
  let rawProgress: string | null = null;
  let rawCustom: string | null = null;
  try {
    rawRace = storage.getItem(STORAGE_RACE_KEY);
    rawProgress = storage.getItem(STORAGE_PROGRESS_KEY);
    rawCustom = storage.getItem(STORAGE_CUSTOM_KEY);
    const pending = storage.getItem(STORAGE_PENDING_KEY);
    if (pending !== null) {
      pendingWrite = true;
      const before = parsePending(pending);
      if (STORAGE_RACE_KEY in before) rawRace = before[STORAGE_RACE_KEY];
      if (STORAGE_PROGRESS_KEY in before) rawProgress = before[STORAGE_PROGRESS_KEY];
      if (STORAGE_CUSTOM_KEY in before) rawCustom = before[STORAGE_CUSTOM_KEY];
    }
  } catch {
    return {
      selectedRace: null,
      completedByRace: emptyCompleted,
      customNodes: [],
      corruptReport: {
        issues: ["无法读取完整存档，请检查浏览器存储权限和恢复记录。"],
        unreadable: true,
        pendingWrite,
        rawSnapshot: { race: rawRace, progress: rawProgress, custom: rawCustom },
      },
    };
  }

  const issues: string[] = pendingWrite ? ["上一次写入未完成，可恢复写入前的存档。"] : [];
  const validRaceIds = new Set(dataset.races.map((r) => r.id));

  let selectedRace: string | null = null;
  if (rawRace !== null) {
    if (validRaceIds.has(rawRace)) {
      selectedRace = rawRace;
    } else {
      issues.push(`本地记录的种族 "${rawRace}" 无效。`);
    }
  }

  let customNodes: AdvancementNode[] = [];
  if (rawCustom !== null) {
    try {
      const parsedCustom = JSON.parse(rawCustom);
      const strictCustom = validateCustomNodes(parsedCustom, dataset);
      if (strictCustom.ok) {
        customNodes = strictCustom.nodes;
      } else if (Array.isArray(parsedCustom)) {
        customNodes = salvageCustomNodes(parsedCustom, dataset, issues);
      } else {
        issues.push(strictCustom.error);
      }
    } catch {
      issues.push("本地自定义进度 JSON 解析失败。");
    }
  }

  let completedByRace = emptyCompleted;
  if (rawProgress !== null) {
    try {
      const parsedProg = JSON.parse(rawProgress);
      const strictProg = validateCompletedByRace(parsedProg, dataset, customNodes, {
        rejectUnknownNodes: true,
        rejectCrossRaceExclusive: true,
      });
      if (strictProg.ok) {
        completedByRace = strictProg.completedByRace;
      } else {
        issues.push(strictProg.error);
        if (isPlainObject(parsedProg)) {
          const tabMap = getTabMap(dataset);
          const combinedMap = new Map<string, AdvancementNode>();
          for (const n of dataset.nodes) combinedMap.set(n.id, n);
          for (const n of customNodes) combinedMap.set(n.id, n);

          for (const r of dataset.races) {
            const list = parsedProg[r.id];
            if (!Array.isArray(list)) continue;
            const clean = new Set<string>();
            for (const item of list) {
              if (typeof item !== "string" || !item.trim()) continue;
              const id = item.trim();
              const node = combinedMap.get(id);
              if (!node) continue;
              const tab = tabMap.get(node.tabId);
              if (tab && tab.race !== null && tab.race !== r.id) continue;
              clean.add(id);
            }
            completedByRace[r.id] = Array.from(clean);
          }
        }
      }
    } catch {
      issues.push("本地进度完成记录 JSON 解析失败。");
    }
  }

  return {
    selectedRace,
    completedByRace,
    customNodes,
    corruptReport: issues.length
      ? {
          issues,
          pendingWrite,
          rawSnapshot: {
            race: rawRace,
            progress: rawProgress,
            custom: rawCustom,
          },
        }
      : null,
  };
}

/**
 * Validates and applies create/edit of a custom node, migrating children & per-race completion on rename/move.
 */
export function upsertCustomNodeState(
  input: CustomNodeInput,
  currentCustomNodes: AdvancementNode[],
  currentCompletedByRace: Record<string, string[]>,
  dataset: AdvancementDataset,
):
  | {
      ok: true;
      node: AdvancementNode;
      customNodes: AdvancementNode[];
      completedByRace: Record<string, string[]>;
    }
  | { ok: false; error: string } {
  const cleanTitle = input.title.trim();
  if (!cleanTitle) {
    return { ok: false, error: "进度标题不能为空。" };
  }
  const cleanId = input.id.trim().replace(/\s+/g, "_");
  if (!cleanId) {
    return { ok: false, error: "命名空间 ID 不能为空。" };
  }

  const tabMap = getTabMap(dataset);
  const tab = tabMap.get(input.tabId);
  if (!tab) {
    return { ok: false, error: `所属标签页 "${input.tabId}" 无效。` };
  }

  if (!VALID_FRAMES.has(input.frame)) {
    return { ok: false, error: "边框类型无效。" };
  }

  const builtinMap = new Map(dataset.nodes.map((n) => [n.id, n]));
  if (builtinMap.has(cleanId)) {
    return { ok: false, error: `命名空间 ID "${cleanId}" 与内置进度冲突，请更换其他 ID。` };
  }

  const oldId = input.editingNodeId;
  if (oldId) {
    if (!currentCustomNodes.some((n) => n.id === oldId)) {
      return { ok: false, error: `待编辑的自定义节点 "${oldId}" 不存在。` };
    }
    if (cleanId !== oldId && currentCustomNodes.some((n) => n.id === cleanId)) {
      return { ok: false, error: `命名空间 ID "${cleanId}" 已存在，不能重复使用。` };
    }
  } else {
    if (currentCustomNodes.some((n) => n.id === cleanId)) {
      return { ok: false, error: `命名空间 ID "${cleanId}" 已存在，不能重复使用。` };
    }
  }

  const parentId = input.parent && input.parent.trim() ? input.parent.trim() : tab.rootId;
  if (parentId === cleanId || (oldId && parentId === oldId)) {
    return { ok: false, error: "不能将节点自身设为上游父进度。" };
  }

  // Check parent existence, same-tab ownership, and descendant cycle
  const otherCustomNodes = oldId
    ? currentCustomNodes.filter((n) => n.id !== oldId)
    : currentCustomNodes;
  const lookupMap = new Map<string, AdvancementNode>(builtinMap);
  for (const n of otherCustomNodes) lookupMap.set(n.id, n);

  const parentNode = lookupMap.get(parentId);
  if (!parentNode) {
    return { ok: false, error: `上游父进度 "${parentId}" 不存在。` };
  }
  if (parentNode.tabId !== tab.id) {
    return { ok: false, error: `上游父进度 "${parentId}" 不属于所选标签页。` };
  }

  if (oldId) {
    const descendants = getDescendantNodeIds(currentCustomNodes, oldId);
    if (descendants.has(parentId)) {
      return { ok: false, error: "不能将当前节点的子孙进度设为父节点（会产生循环引用）。" };
    }
  }

  const points = Number(input.points);
  if (!Number.isFinite(points) || points < 0) {
    return { ok: false, error: "资历点必须是非负数字。" };
  }

  const newNode: AdvancementNode = {
    id: cleanId,
    tabId: tab.id,
    parent: parentId,
    title: cleanTitle,
    description: input.description,
    frame: input.frame,
    hidden: Boolean(input.hidden),
    showToast: true,
    announceToChat: false,
    icon: input.icon.trim() || DEFAULT_CUSTOM_ICON,
    iconItem: "panling:custom",
    glint: Boolean(input.glint),
    points: Math.max(0, points),
    extraReward: "",
    requirement: input.requirement.trim() || "由用户自定义添加。",
    criteriaSummary: "用户自定义进度",
    custom: true,
  };

  let nextCustomNodes: AdvancementNode[];
  const nextCompleted = createEmptyCompletedByRace(dataset);
  for (const r of dataset.races) {
    nextCompleted[r.id] = [...(currentCompletedByRace[r.id] ?? [])];
  }

  if (oldId) {
    const oldNode = currentCustomNodes.find((n) => n.id === oldId)!;
    const oldTab = tabMap.get(oldNode.tabId);
    const tabChanged = oldNode.tabId !== newNode.tabId;

    nextCustomNodes = currentCustomNodes.map((n) => {
      if (n.id === oldId) return newNode;
      if (n.parent === oldId) {
        if (tabChanged) {
          // Keep former children valid in their original tab
          return { ...n, parent: oldNode.parent ?? oldTab?.rootId ?? null };
        }
        if (oldId !== cleanId) {
          return { ...n, parent: cleanId };
        }
      }
      return n;
    });

    // Migrate completion records across all races
    if (oldId !== cleanId || tabChanged) {
      const wasDoneInRace = new Set<string>();
      for (const r of dataset.races) {
        const list = nextCompleted[r.id];
        if (list.includes(oldId)) {
          wasDoneInRace.add(r.id);
        }
        nextCompleted[r.id] = list.filter((id) => id !== oldId);
      }

      if (tab.race !== null) {
        // Moved into (or renamed within) an exclusive race tab
        const sourceCheckRace = oldTab?.race ?? tab.race;
        if (wasDoneInRace.has(tab.race) || wasDoneInRace.has(sourceCheckRace)) {
          if (!nextCompleted[tab.race].includes(cleanId)) {
            nextCompleted[tab.race].push(cleanId);
          }
        }
      } else {
        // Common tab: preserve per-race completion for every race that had completed oldId
        for (const rId of wasDoneInRace) {
          if (!nextCompleted[rId].includes(cleanId)) {
            nextCompleted[rId].push(cleanId);
          }
        }
      }
    }
  } else {
    nextCustomNodes = [...currentCustomNodes, newNode];
  }

  // Final whole-tree validation safeguard
  const finalCheck = validateCustomNodes(nextCustomNodes, dataset);
  if (!finalCheck.ok) {
    return { ok: false, error: finalCheck.error };
  }

  return {
    ok: true,
    node: newNode,
    customNodes: finalCheck.nodes,
    completedByRace: nextCompleted,
  };
}

/**
 * Deletes a custom node, re-parents its direct children to its parent (or tab root),
 * and cleans up its completion state across ALL races.
 */
export function removeCustomNodeState(
  targetId: string,
  currentCustomNodes: AdvancementNode[],
  currentCompletedByRace: Record<string, string[]>,
  dataset: AdvancementDataset,
): {
  customNodes: AdvancementNode[];
  completedByRace: Record<string, string[]>;
} {
  const target = currentCustomNodes.find((n) => n.id === targetId);
  if (!target) {
    return {
      customNodes: currentCustomNodes,
      completedByRace: currentCompletedByRace,
    };
  }
  const tab = dataset.tabs.find((t) => t.id === target.tabId);
  const fallbackParent = target.parent ?? tab?.rootId ?? null;

  const customNodes = currentCustomNodes
    .filter((n) => n.id !== targetId)
    .map((n) => (n.parent === targetId ? { ...n, parent: fallbackParent } : n));

  const completedByRace = createEmptyCompletedByRace(dataset);
  for (const r of dataset.races) {
    completedByRace[r.id] = (currentCompletedByRace[r.id] ?? []).filter((id) => id !== targetId);
  }

  return { customNodes, completedByRace };
}


/**
 * Persists ONLY `STORAGE_RACE_KEY` so switching race in one tab never overwrites progress or custom nodes.
 */
export function saveSelectedRaceOnly(
  storage: StorageLike | null,
  raceId: string,
): StorageWriteResult {
  return writeStorageTransaction(storage, {
    [STORAGE_RACE_KEY]: raceId,
  });
}

/**
 * Apply a single race's delta to the snapshot read inside the current archive lock.
 */
export function applyRaceProgressDelta(
  storage: StorageLike | null,
  base: LoadedAdvancementState,
  targetRace: string,
  delta: { add?: Iterable<string>; remove?: Iterable<string>; reset?: boolean },
): { ok: true; completedByRace: Record<string, string[]> } | { ok: false; message: string } {
  if (base.corruptReport) return { ok: false, message: recoveryMessage };
  const nextSet = delta.reset
    ? new Set<string>()
    : new Set<string>(base.completedByRace[targetRace] ?? []);

  if (delta.remove) {
    for (const id of delta.remove) nextSet.delete(id);
  }
  if (delta.add) {
    for (const id of delta.add) nextSet.add(id);
  }

  const nextCompleted: Record<string, string[]> = {
    ...base.completedByRace,
    [targetRace]: Array.from(nextSet),
  };

  const writeRes = writeStorageTransaction(storage, {
    [STORAGE_PROGRESS_KEY]: JSON.stringify(nextCompleted),
  });
  if (!writeRes.ok) {
    return { ok: false, message: writeRes.message! };
  }
  return { ok: true, completedByRace: nextCompleted };
}
