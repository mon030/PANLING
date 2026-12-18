<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import rawDataset from "../data/advancements.json";
import { hdTexture } from "../hdTextures.js";
import { prefs, readTabs, saveTabs, useAdvancedTips } from "../preferences.js";
import McAdvFrame from "./McAdvFrame.vue";
import McFormattedText from "./McFormattedText.vue";
import {
  applyRaceProgressDelta,
  computeRaceStats,
  computeTabStatsMap,
  type CorruptStorageReport,
  createEmptyCompletedByRace,
  getBrowserLocalStorage,
  getDescendantNodeIds,
  getNodesForRace,
  loadAdvancementStateFromStorage,
  type LoadedAdvancementState,
  type StorageLike,
  recoveryMessage,
  restorePendingWrite,
  STORAGE_PENDING_KEY,
  withArchiveLock,
  removeCustomNodeState,
  resolveOwnerRaceForTab,
  saveSelectedRaceOnly,
  STORAGE_CUSTOM_KEY,
  STORAGE_PROGRESS_KEY,
  STORAGE_RACE_KEY,
  upsertCustomNodeState,
  validateAdvancementImport,
  writeStorageTransaction,
} from "./advancementStore.js";
import {
  type AdvancementDataset,
  type AdvancementFrame,
  type AdvancementNode,
  FRAME_DEFAULTS,
  layoutAdvancementTree,
  MC_COLOR_BUTTONS,
  NODE_SIZE,
  renderToastToCanvas,
  stripMcText,
  type ToastConfig,
} from "./advancementUtils.js";

const dataset = rawDataset as AdvancementDataset;
const advancedTips = useAdvancedTips();

const mounted = ref(false);
const selectedRace = ref<string>("ren");
const activeTabId = ref<string>("mission_ren");
const showAllRaceTabs = ref(false);
const showHidden = ref(true);
const cascadeParents = ref(true);
const toastOnComplete = ref(true);

// Per-race completed advancement IDs: { ren: string[], shen: string[], ... }
const completedByRace = ref<Record<string, string[]>>(createEmptyCompletedByRace(dataset));

// User-created custom advancements
const customNodes = ref<AdvancementNode[]>([]);
const corruptReport = ref<CorruptStorageReport | null>(null);

// Tree viewport interaction state
const viewportEl = ref<HTMLDivElement>();
const panX = ref(0);
const panY = ref(0);
const zoom = ref(1);
const dragging = ref(false);
const dragMoved = ref(false);
const dragStart = reactive({ x: 0, y: 0, panX: 0, panY: 0 });
const hoveredNode = ref<AdvancementNode | null>(null);
const selectedNodeId = ref<string | null>(null);
const highlightedNodeId = ref<string | null>(null);
const tooltipPos = reactive({ x: 0, y: 0 });

// Wiki table filters
const tableScope = ref<"tab" | "all">("tab");
const searchQuery = ref("");
const statusFilter = ref<"all" | "done" | "todo" | "custom">("all");
const copiedHint = ref("");

// Floating Minecraft Toast queue
interface ActiveToast {
  uid: number;
  frame: AdvancementFrame;
  header: string;
  headerColor: string;
  title: string;
  icon: string;
  leaving: boolean;
}
const activeToasts = ref<ActiveToast[]>([]);
let toastUid = 1;

// Toast Generator state
const showToastStudio = ref(false);
const toastCanvasEl = ref<HTMLCanvasElement>();
const toastIconSearch = ref("");
const toastCfg = reactive<ToastConfig>({
  frame: "challenge",
  header: FRAME_DEFAULTS.challenge.header,
  headerColor: FRAME_DEFAULTS.challenge.headerColor,
  title: "界限突破",
  icon: "/assets/panling/minecraft/textures/item/experience_bottle.png",
  scale: 2,
  autoWidth: true,
});

// Custom Advancement Editor modal state
const showEditor = ref(false);
const editingNodeId = ref<string | null>(null);
const editorIconSearch = ref("");
const editorError = ref("");
const editorForm = reactive({
  tabId: "experience",
  parent: "pld:experience/root",
  id: "",
  title: "",
  description: "§f达成自定义目标\n§b资历点 §f10",
  frame: "task" as AdvancementFrame,
  icon: "/assets/panling/minecraft/textures/item/emerald.png",
  glint: false,
  hidden: false,
  points: 10,
  requirement: "自定义进度条件。",
});

// Import/Export & persistence feedback
const ioStatus = ref("");
const ioIsError = ref(false);
let ioTimer = 0;
const importInputEl = ref<HTMLInputElement>();

function setIoStatus(message: string, isError = false) {
  ioStatus.value = message;
  ioIsError.value = isError;
  if (ioTimer) window.clearTimeout(ioTimer);
  ioTimer = window.setTimeout(() => {
    ioStatus.value = "";
    ioIsError.value = false;
    ioTimer = 0;
  }, isError ? 6500 : 3200);
}

// Computed collections
const currentRaceObj = computed(
  () => dataset.races.find((r) => r.id === selectedRace.value) ?? dataset.races[0],
);

function raceNameById(raceId: string): string {
  return dataset.races.find((r) => r.id === raceId)?.name ?? raceId;
}

const visibleTabs = computed(() => {
  if (showAllRaceTabs.value) return dataset.tabs;
  return dataset.tabs.filter((t) => t.race === null || t.race === selectedRace.value);
});

const activeTab = computed(
  () => visibleTabs.value.find((t) => t.id === activeTabId.value) ?? visibleTabs.value[0],
);

const allNodes = computed<AdvancementNode[]>(() => [...dataset.nodes, ...customNodes.value]);

const nodeMap = computed(() => {
  const m = new Map<string, AdvancementNode>();
  for (const n of allNodes.value) m.set(n.id, n);
  return m;
});

const nodesByTabMap = computed(() => {
  const m: Record<string, AdvancementNode[]> = {};
  for (const t of dataset.tabs) m[t.id] = [];
  for (const n of allNodes.value) {
    (m[n.tabId] ??= []).push(n);
  }
  return m;
});

const completedSetsByRace = computed<Record<string, Set<string>>>(() => {
  const out: Record<string, Set<string>> = {};
  for (const r of dataset.races) {
    out[r.id] = new Set(completedByRace.value[r.id] ?? []);
  }
  return out;
});

function isDone(id: string): boolean {
  const node = nodeMap.value.get(id);
  if (!node) return false;
  const ownerRace = resolveOwnerRaceForTab(dataset, node.tabId, selectedRace.value);
  return completedSetsByRace.value[ownerRace]?.has(id) ?? false;
}

const currentRaceAllNodes = computed(() =>
  getNodesForRace(allNodes.value, dataset, selectedRace.value),
);

const hiddenNodeCount = computed(() =>
  currentRaceAllNodes.value.filter((n) => n.hidden).length,
);

const raceStats = computed(() =>
  computeRaceStats(allNodes.value, dataset, selectedRace.value, completedSetsByRace.value),
);

const tabStatsMap = computed(() =>
  computeTabStatsMap(allNodes.value, dataset, selectedRace.value, completedSetsByRace.value),
);

function tabStats(tabId: string) {
  return tabStatsMap.value[tabId] ?? { done: 0, total: 0, ownerRace: selectedRace.value };
}

const activeTabNodes = computed(() => {
  const tab = activeTab.value;
  if (!tab) return [];
  const list = nodesByTabMap.value[tab.id] ?? [];
  return list.filter((n) => {
    if (!showHidden.value && n.hidden && !isDone(n.id)) return false;
    return true;
  });
});

const treeLayout = computed(() => {
  const tab = activeTab.value;
  if (!tab) return { nodes: [], edges: [], width: 480, height: 320, byId: {} };
  return layoutAdvancementTree(activeTabNodes.value, tab.rootId);
});

const selectedNode = computed(() => (selectedNodeId.value ? nodeMap.value.get(selectedNodeId.value) ?? null : null));

const filteredTableNodes = computed(() => {
  const base = tableScope.value === "tab"
    ? (activeTab.value ? nodesByTabMap.value[activeTab.value.id] ?? [] : [])
    : currentRaceAllNodes.value;

  const q = searchQuery.value.trim().toLowerCase();
  return base.filter((n) => {
    if (!showHidden.value && n.hidden && !isDone(n.id)) return false;
    if (statusFilter.value === "done" && !isDone(n.id)) return false;
    if (statusFilter.value === "todo" && isDone(n.id)) return false;
    if (statusFilter.value === "custom" && !n.custom) return false;
    if (q) {
      const hay = advancedTips.value
        ? `${stripMcText(n.title)} ${stripMcText(n.description)} ${n.requirement} ${n.id} ${n.criteriaSummary ?? ""}`.toLowerCase()
        : `${stripMcText(n.title)} ${stripMcText(n.description)} ${n.requirement}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
});

const filteredToastIcons = computed(() => {
  const q = toastIconSearch.value.trim().toLowerCase();
  if (!q) return dataset.iconCatalog;
  return dataset.iconCatalog.filter((ic) =>
    advancedTips.value
      ? ic.label.toLowerCase().includes(q) || ic.item.toLowerCase().includes(q)
      : ic.label.toLowerCase().includes(q),
  );
});

const filteredEditorIcons = computed(() => {
  const q = editorIconSearch.value.trim().toLowerCase();
  if (!q) return dataset.iconCatalog;
  return dataset.iconCatalog.filter((ic) =>
    advancedTips.value
      ? ic.label.toLowerCase().includes(q) || ic.item.toLowerCase().includes(q)
      : ic.label.toLowerCase().includes(q),
  );
});

const editorParentChoices = computed(() => {
  const forbidden = editingNodeId.value
    ? getDescendantNodeIds(customNodes.value, editingNodeId.value)
    : new Set<string>();
  if (editingNodeId.value) forbidden.add(editingNodeId.value);
  return (nodesByTabMap.value[editorForm.tabId] ?? []).filter((n) => !forbidden.has(n.id));
});

function resolveIconForDisplay(src: string): string {
  if (!src) return "";
  if (src.startsWith("data:") || src.startsWith("blob:")) return src;
  if (mounted.value && prefs.hdTextures) return hdTexture(src) || src;
  return src;
}

/**
 * Downscales large user-uploaded icon images to <=64x64 WebP/PNG so custom icons
 * stay tiny (~2-6 KB) and avoid blowing past localStorage quota.
 */
function readAndCompressIconFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("请选择有效的图片文件。"));
      return;
    }
    const readDirect = () => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") resolve(reader.result);
        else reject(new Error("图片读取失败。"));
      };
      reader.onerror = () => reject(new Error("图片读取失败。"));
      reader.readAsDataURL(file);
    };
    // Tiny icons (<= 8 KB) can be kept losslessly as-is
    if (file.size <= 8192) {
      readDirect();
      return;
    }
    const blobUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(blobUrl);
      const maxDim = 64;
      const w = img.naturalWidth || maxDim;
      const h = img.naturalHeight || maxDim;
      if (w <= maxDim && h <= maxDim && file.size <= 16384) {
        readDirect();
        return;
      }
      const scale = Math.min(1, maxDim / Math.max(w, h));
      const dstW = Math.max(1, Math.round(w * scale));
      const dstH = Math.max(1, Math.round(h * scale));
      const cv = document.createElement("canvas");
      cv.width = dstW;
      cv.height = dstH;
      const ctx = cv.getContext("2d");
      if (!ctx) {
        readDirect();
        return;
      }
      ctx.imageSmoothingEnabled = w > maxDim || h > maxDim;
      ctx.clearRect(0, 0, dstW, dstH);
      ctx.drawImage(img, 0, 0, dstW, dstH);
      let dataUrl = cv.toDataURL("image/webp", 0.86);
      if (!dataUrl.startsWith("data:image/webp")) {
        dataUrl = cv.toDataURL("image/png");
      }
      resolve(dataUrl);
    };
    img.onerror = () => {
      URL.revokeObjectURL(blobUrl);
      reject(new Error("图片解码失败，请更换其他图片文件。"));
    };
    img.src = blobUrl;
  });
}

// Persistence & Cross-tab Sync
function loadState(initial = true) {
  if (typeof window === "undefined") return;
  const storage = getBrowserLocalStorage();
  const loaded = loadAdvancementStateFromStorage(storage, dataset);

  if (initial) {
    const siteTabRace = readTabs().Races;
    const matchedSiteRace = siteTabRace ? dataset.races.find((r) => r.name === siteTabRace)?.id : undefined;
    const initialRace = loaded.selectedRace ?? matchedSiteRace;
    if (initialRace && dataset.races.some((r) => r.id === initialRace)) {
      selectedRace.value = initialRace;
      activeTabId.value = dataset.races.find((r) => r.id === initialRace)!.tabId;
    }
  }

  displayArchive(loaded);
}

function displayArchive(loaded: LoadedAdvancementState) {
  completedByRace.value = loaded.completedByRace;
  customNodes.value = loaded.customNodes;
  corruptReport.value = loaded.corruptReport;

  if (selectedNodeId.value && !nodeMap.value.has(selectedNodeId.value)) {
    selectedNodeId.value = null;
  }
}

function onStorageEvent(e: StorageEvent) {
  if (
    e.key === null ||
    e.key === STORAGE_PROGRESS_KEY ||
    e.key === STORAGE_CUSTOM_KEY ||
    e.key === STORAGE_PENDING_KEY
  ) {
    // A multi-key commit sends several events. Read only after its writer exits.
    void withArchiveLock(() => loadState(false)).catch(() => loadState(false));
  }
}

function exportRawCorruptData() {
  const snap = corruptReport.value?.rawSnapshot;
  if (!snap) return;
  const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "panling-advancements-raw-backup.json";
  a.click();
  URL.revokeObjectURL(url);
  setIoStatus("已导出原始本地存储备份。");
}

function archiveError(message: string) {
  setIoStatus(message, true);
  if (showEditor.value) editorError.value = message;
}

function editArchive(
  action: (storage: StorageLike, base: LoadedAdvancementState) => void,
  repair = false,
) {
  return withArchiveLock(() => {
    const storage = getBrowserLocalStorage();
    if (!storage) return archiveError("本地存储不可用，请检查浏览器权限。");
    const base = loadAdvancementStateFromStorage(storage, dataset);
    if (base.corruptReport && !repair) {
      displayArchive(base);
      return archiveError(recoveryMessage);
    }
    action(storage, base);
  }).catch(() => archiveError("无法安全更新存档，请检查浏览器存储权限后重试。"));
}

function repairCorruptStorage() {
  const expected = JSON.stringify(corruptReport.value);
  return editArchive((storage, base) => {
    if (base.corruptReport?.unreadable) {
      displayArchive(base);
      return archiveError("存档仍无法读取，已保留原始数据。");
    }
    if (!base.corruptReport || JSON.stringify(base.corruptReport) !== expected) {
      displayArchive(base);
      return archiveError("存档已发生变化，请重新确认。");
    }
    const res = base.corruptReport.pendingWrite
      ? restorePendingWrite(storage)
      : writeStorageTransaction(storage, {
          [STORAGE_RACE_KEY]: base.selectedRace ?? selectedRace.value,
          [STORAGE_PROGRESS_KEY]: JSON.stringify(base.completedByRace),
          [STORAGE_CUSTOM_KEY]: JSON.stringify(base.customNodes),
        });
    loadState(false);
    if (!res.ok) return archiveError(res.message!);
    setIoStatus("已恢复存档。");
  }, true);
}

function persistRace(id: string) {
  return editArchive((storage) => {
    const res = saveSelectedRaceOnly(storage, id);
    if (!res.ok) archiveError(res.message!);
  });
}

// Race & tab selection
function selectRace(raceId: string) {
  const race = dataset.races.find((r) => r.id === raceId);
  if (!race) return;
  const prevTab = activeTab.value;
  selectedRace.value = raceId;
  if (!prevTab || prevTab.race !== null) {
    activeTabId.value = race.tabId;
    nextTick(() => centerView());
  }
  saveTabs({ ...readTabs(), Races: race.name });
  void persistRace(raceId);
}

function selectTab(tabId: string) {
  activeTabId.value = tabId;
  hoveredNode.value = null;
  nextTick(() => centerView());
}

// Progress toggling (strictly scoped to node's owning race archive)
function toggleNodeComplete(node: AdvancementNode, triggerToast = true) {
  const owner = resolveOwnerRaceForTab(dataset, node.tabId, selectedRace.value);
  const cascade = cascadeParents.value;
  return editArchive((storage, base) => {
    const nodes = new Map([...dataset.nodes, ...base.customNodes].map((n) => [n.id, n]));
    const current = nodes.get(node.id);
    if (!current || current.tabId !== node.tabId) {
      displayArchive(base);
      return archiveError("该进度已在另一页面修改，请重新选择。");
    }
    const done = base.completedByRace[owner].includes(current.id);
    const ids = new Set([current.id]);
    if (!done && cascade) {
      let parent = current.parent;
      while (parent && !ids.has(parent)) {
        const entry = nodes.get(parent);
        if (!entry || entry.tabId !== current.tabId) break;
        ids.add(parent);
        parent = entry.parent;
      }
    }
    const res = applyRaceProgressDelta(storage, base, owner, done ? { remove: ids } : { add: ids });
    if (!res.ok) return archiveError(res.message);
    displayArchive({ ...base, completedByRace: res.completedByRace });
    if (!done && triggerToast && toastOnComplete.value) triggerMcToastFromNode(current);
  });
}

function updateTabProgress(complete: boolean) {
  const tab = activeTab.value;
  if (!tab) return;
  const owner = resolveOwnerRaceForTab(dataset, tab.id, selectedRace.value);
  return editArchive((storage, base) => {
    // Include hidden nodes and edits from other tabs made before this lock was granted.
    const ids = [...dataset.nodes, ...base.customNodes].filter(n => n.tabId === tab.id).map(n => n.id);
    const res = applyRaceProgressDelta(storage, base, owner, complete ? { add: ids } : { remove: ids });
    if (!res.ok) return archiveError(res.message);
    displayArchive({ ...base, completedByRace: res.completedByRace });
    if (complete) fireToast({
      frame: "goal",
      header: "标签页全部达成！",
      headerColor: "#ffff00",
      title: tab.title,
      icon: tab.icon,
    });
  });
}

function resetRaceProgress() {
  const owner = selectedRace.value;
  return editArchive((storage, base) => {
    const res = applyRaceProgressDelta(storage, base, owner, { reset: true });
    if (!res.ok) return archiveError(res.message);
    displayArchive({ ...base, completedByRace: res.completedByRace });
  });
}

// Viewport pan & zoom
function centerView(focusId?: string) {
  const el = viewportEl.value;
  if (!el) return;
  const vw = el.clientWidth;
  const vh = el.clientHeight;
  const layout = treeLayout.value;

  if (focusId && layout.byId[focusId]) {
    const ln = layout.byId[focusId];
    panX.value = Math.round(vw / 2 - (ln.x + NODE_SIZE / 2) * zoom.value);
    panY.value = Math.round(vh / 2 - (ln.y + NODE_SIZE / 2) * zoom.value);
    return;
  }

  // Center vertically on tree and align root near left side (just like Minecraft!)
  const root = activeTab.value ? layout.byId[activeTab.value.rootId] : layout.nodes[0];
  if (root) {
    panX.value = Math.round(36 - root.x * zoom.value);
    panY.value = Math.round(vh / 2 - (root.y + NODE_SIZE / 2) * zoom.value);
  } else {
    panX.value = Math.round((vw - layout.width * zoom.value) / 2);
    panY.value = Math.round((vh - layout.height * zoom.value) / 2);
  }
}

function adjustZoom(delta: number) {
  const next = Math.max(0.55, Math.min(1.5, Number((zoom.value + delta).toFixed(2))));
  zoom.value = next;
}

let activePointerId: number | null = null;
let pointerCaptured = false;
let suppressNodeClick = false;
let suppressClickTimer = 0;

function onPointerDown(e: PointerEvent) {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  if (suppressClickTimer) {
    window.clearTimeout(suppressClickTimer);
    suppressClickTimer = 0;
  }
  suppressNodeClick = false;
  dragMoved.value = false;
  dragging.value = false;
  activePointerId = e.pointerId;
  pointerCaptured = false;
  dragStart.x = e.clientX;
  dragStart.y = e.clientY;
  dragStart.panX = panX.value;
  dragStart.panY = panY.value;
}

function onPointerMove(e: PointerEvent) {
  if (activePointerId === null || e.pointerId !== activePointerId) return;
  const dx = e.clientX - dragStart.x;
  const dy = e.clientY - dragStart.y;
  if (!dragMoved.value && Math.hypot(dx, dy) > 4) {
    dragMoved.value = true;
    dragging.value = true;
    hoveredNode.value = null;
    if (!pointerCaptured) {
      try {
        viewportEl.value?.setPointerCapture(e.pointerId);
        pointerCaptured = true;
      } catch {
        // ignore synthetic test events
      }
    }
  }
  if (dragMoved.value) {
    panX.value = dragStart.panX + dx;
    panY.value = dragStart.panY + dy;
  }
}

function endPointerGesture(e: PointerEvent, cancelled: boolean) {
  if (activePointerId === null || e.pointerId !== activePointerId) return;
  const moved = dragMoved.value;
  if (pointerCaptured) {
    try {
      viewportEl.value?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  }
  activePointerId = null;
  pointerCaptured = false;
  dragging.value = false;
  dragMoved.value = false;

  if (!cancelled && moved) {
    suppressNodeClick = true;
    suppressClickTimer = window.setTimeout(() => {
      suppressNodeClick = false;
      suppressClickTimer = 0;
    }, 0);
  } else {
    suppressNodeClick = false;
  }
}

function onPointerUp(e: PointerEvent) {
  endPointerGesture(e, false);
}

function onPointerCancel(e: PointerEvent) {
  endPointerGesture(e, true);
}

function onNodeHover(node: AdvancementNode, e: MouseEvent) {
  hoveredNode.value = node;
  updateTooltipPos(e);
}

function updateTooltipPos(e: MouseEvent) {
  const el = viewportEl.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const relX = e.clientX - rect.left;
  const relY = e.clientY - rect.top;
  const tipW = 280;
  tooltipPos.x = relX + 20 + tipW > rect.width ? Math.max(8, relX - tipW - 14) : relX + 18;
  tooltipPos.y = Math.max(8, Math.min(rect.height - 130, relY - 12));
}

function onNodeClick(node: AdvancementNode, e?: MouseEvent) {
  // e.detail === 0 indicates keyboard activation (Enter / Space)
  if (e && e.detail === 0) {
    suppressNodeClick = false;
  } else if (suppressNodeClick || dragMoved.value) {
    suppressNodeClick = false;
    return;
  }
  selectedNodeId.value = node.id;
  toggleNodeComplete(node, true);
}

function jumpToNode(nodeId: string) {
  const target = nodeMap.value.get(nodeId);
  if (!target) return;
  if (activeTabId.value !== target.tabId) {
    // Ensure tab is visible without mixing or overwriting archives
    const tab = dataset.tabs.find((t) => t.id === target.tabId);
    if (tab?.race && tab.race !== selectedRace.value && !showAllRaceTabs.value) {
      selectedRace.value = tab.race;
      const race = dataset.races.find((r) => r.id === tab.race);
      if (race) saveTabs({ ...readTabs(), Races: race.name });
      void persistRace(tab.race);
    }
    activeTabId.value = target.tabId;
  }
  selectedNodeId.value = target.id;
  highlightedNodeId.value = target.id;
  nextTick(() => {
    centerView(target.id);
    viewportEl.value?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  window.setTimeout(() => {
    if (highlightedNodeId.value === target.id) highlightedNodeId.value = null;
  }, 2400);
}

// Floating Minecraft Toast system
function fireToast(opts: {
  frame: AdvancementFrame;
  header: string;
  headerColor: string;
  title: string;
  icon: string;
}) {
  const uid = toastUid++;
  activeToasts.value.push({
    uid,
    frame: opts.frame,
    header: opts.header,
    headerColor: opts.headerColor,
    title: opts.title,
    icon: opts.icon,
    leaving: false,
  });
  if (activeToasts.value.length > 4) {
    activeToasts.value.shift();
  }
  window.setTimeout(() => dismissToast(uid), 4200);
}

function dismissToast(uid: number) {
  const item = activeToasts.value.find((t) => t.uid === uid);
  if (!item || item.leaving) return;
  item.leaving = true;
  window.setTimeout(() => {
    activeToasts.value = activeToasts.value.filter((t) => t.uid !== uid);
  }, 320);
}

function triggerMcToastFromNode(node: AdvancementNode) {
  const def = FRAME_DEFAULTS[node.frame] ?? FRAME_DEFAULTS.task;
  fireToast({
    frame: node.frame,
    header: def.header,
    headerColor: def.headerColor,
    title: node.title,
    icon: node.icon,
  });
}

// Toast Generator functions
function loadNodeIntoToastStudio(node: AdvancementNode) {
  const def = FRAME_DEFAULTS[node.frame] ?? FRAME_DEFAULTS.task;
  toastCfg.frame = node.frame;
  toastCfg.header = def.header;
  toastCfg.headerColor = def.headerColor;
  toastCfg.title = node.title;
  toastCfg.icon = node.icon;
  showToastStudio.value = true;
  nextTick(() => {
    redrawToastCanvas();
    document.getElementById("mc-toast-studio")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

function applyToastFramePreset(frame: AdvancementFrame) {
  const prevDefault = FRAME_DEFAULTS[toastCfg.frame];
  const nextDefault = FRAME_DEFAULTS[frame];
  if (!toastCfg.header || toastCfg.header === prevDefault.header) {
    toastCfg.header = nextDefault.header;
  }
  toastCfg.frame = frame;
  toastCfg.headerColor = nextDefault.headerColor;
}

function appendToastCode(code: string) {
  toastCfg.title += code;
}

async function onToastIconUpload(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    toastCfg.icon = await readAndCompressIconFile(file);
  } catch (err) {
    setIoStatus(err instanceof Error ? err.message : "图标上传失败。", true);
  }
}

let loadedIconCache = new Map<string, HTMLImageElement>();
let toastDrawId = 0;
function redrawToastCanvas(useOriginal = false) {
  const drawId = ++toastDrawId;
  const canvas = toastCanvasEl.value;
  if (!canvas || typeof window === "undefined") return;
  const src = useOriginal ? toastCfg.icon : resolveIconForDisplay(toastCfg.icon);
  if (!src) {
    renderToastToCanvas(canvas, toastCfg, null);
    return;
  }
  const cached = loadedIconCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    renderToastToCanvas(canvas, toastCfg, cached);
    return;
  }
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if (drawId !== toastDrawId) return;
    loadedIconCache.set(src, img);
    if (toastCanvasEl.value) renderToastToCanvas(toastCanvasEl.value, toastCfg, img);
  };
  img.onerror = () => {
    if (drawId !== toastDrawId) return;
    if (src !== toastCfg.icon) return redrawToastCanvas(true);
    if (toastCanvasEl.value) renderToastToCanvas(toastCanvasEl.value, toastCfg, null);
  };
  img.src = src;
}

function playToastStudioAnimation() {
  fireToast({
    frame: toastCfg.frame,
    header: toastCfg.header || FRAME_DEFAULTS[toastCfg.frame].header,
    headerColor: toastCfg.headerColor,
    title: toastCfg.title || "自定义进度",
    icon: toastCfg.icon,
  });
}

function downloadToastPng() {
  const canvas = toastCanvasEl.value;
  if (!canvas) return;
  redrawToastCanvas();
  const a = document.createElement("a");
  const safeName = stripMcText(toastCfg.title || "advancement").replace(/[\\/:*?"<>|]/g, "_");
  a.download = `mc-toast-${safeName}.png`;
  a.href = canvas.toDataURL("image/png");
  a.click();
}

function createCustomFromToast() {
  openCreateEditor({
    title: toastCfg.title,
    frame: toastCfg.frame,
    icon: toastCfg.icon,
  });
}

// Custom Advancement CRUD
function generateUniqueCustomId(): string {
  const base = `custom:${Date.now().toString(36)}`;
  if (!nodeMap.value.has(base)) return base;
  let suffix = 1;
  while (nodeMap.value.has(`${base}_${suffix}`)) suffix++;
  return `${base}_${suffix}`;
}

function openCreateEditor(prefill?: Partial<typeof editorForm>) {
  editingNodeId.value = null;
  editorError.value = "";
  const tab = activeTab.value ?? dataset.tabs[0];
  editorForm.tabId = prefill?.tabId ?? tab.id;
  editorForm.parent = prefill?.parent ?? (selectedNode.value?.tabId === tab.id ? selectedNode.value.id : tab.rootId);
  editorForm.id = generateUniqueCustomId();
  editorForm.title = prefill?.title ?? "新的自定义进度";
  editorForm.description = prefill?.description ?? "§f描述如何达成这个自定义进度\n§b资历点 §f10";
  editorForm.frame = prefill?.frame ?? "task";
  editorForm.icon = prefill?.icon ?? "/assets/panling/minecraft/textures/item/emerald.png";
  editorForm.glint = prefill?.glint ?? false;
  editorForm.hidden = prefill?.hidden ?? false;
  editorForm.points = prefill?.points ?? 10;
  editorForm.requirement = prefill?.requirement ?? "由用户自定义添加。";
  editorIconSearch.value = "";
  showEditor.value = true;
}

function openEditEditor(node: AdvancementNode) {
  if (!node.custom) return;
  editingNodeId.value = node.id;
  editorError.value = "";
  editorForm.tabId = node.tabId;
  editorForm.parent = node.parent ?? "";
  editorForm.id = node.id;
  editorForm.title = node.title;
  editorForm.description = node.description;
  editorForm.frame = node.frame;
  editorForm.icon = node.icon;
  editorForm.glint = node.glint;
  editorForm.hidden = node.hidden;
  editorForm.points = node.points;
  editorForm.requirement = node.requirement;
  editorIconSearch.value = "";
  showEditor.value = true;
}

async function onEditorIconUpload(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    editorForm.icon = await readAndCompressIconFile(file);
    editorError.value = "";
  } catch (err) {
    editorError.value = err instanceof Error ? err.message : "图标上传失败。";
  }
}

function saveCustomNode() {
  editorError.value = "";
  const input = { ...editorForm, editingNodeId: editingNodeId.value };
  return editArchive((storage, base) => {
    const upsertRes = upsertCustomNodeState(input, base.customNodes, base.completedByRace, dataset);
    if (!upsertRes.ok) {
      editorError.value = upsertRes.error;
      return;
    }

    const writeRes = writeStorageTransaction(storage, {
      [STORAGE_CUSTOM_KEY]: JSON.stringify(upsertRes.customNodes),
      [STORAGE_PROGRESS_KEY]: JSON.stringify(upsertRes.completedByRace),
    });
    if (!writeRes.ok) {
      loadState(false);
      editorError.value = writeRes.message!;
      setIoStatus(writeRes.message!, true);
      return;
    }

    const wasEditing = Boolean(input.editingNodeId);
    customNodes.value = upsertRes.customNodes;
    completedByRace.value = upsertRes.completedByRace;
    showEditor.value = false;

    const targetTab = dataset.tabs.find((t) => t.id === upsertRes.node.tabId);
    if (targetTab?.race && targetTab.race !== selectedRace.value && !showAllRaceTabs.value) {
      showAllRaceTabs.value = true;
    }
    activeTabId.value = upsertRes.node.tabId;
    selectedNodeId.value = upsertRes.node.id;
    nextTick(() => centerView(upsertRes.node.id));
    fireToast({
      frame: upsertRes.node.frame,
      header: wasEditing ? "已更新自定义进度" : "已添加自定义进度",
      headerColor: "#55ff55",
      title: upsertRes.node.title,
      icon: upsertRes.node.icon,
    });
  });
}

function deleteCustomNode(node: AdvancementNode) {
  if (!node.custom) return;
  return editArchive((storage, base) => {
    const removed = removeCustomNodeState(node.id, base.customNodes, base.completedByRace, dataset);

    const writeRes = writeStorageTransaction(storage, {
      [STORAGE_CUSTOM_KEY]: JSON.stringify(removed.customNodes),
      [STORAGE_PROGRESS_KEY]: JSON.stringify(removed.completedByRace),
    });
    if (!writeRes.ok) {
      loadState(false);
      setIoStatus(writeRes.message!, true);
      return;
    }

    customNodes.value = removed.customNodes;
    completedByRace.value = removed.completedByRace;
    if (selectedNodeId.value === node.id) selectedNodeId.value = null;
  });
}

// Import / Export user data
function exportUserData() {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          version: 1,
          selectedRace: selectedRace.value,
          completedByRace: completedByRace.value,
          customNodes: customNodes.value,
        },
        null,
        2,
      ),
    ],
    { type: "application/json" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `panling-advancements-${selectedRace.value}.json`;
  a.click();
  URL.revokeObjectURL(url);
  setIoStatus("已导出个人进度与自定义节点 JSON。");
}

function triggerImport() {
  importInputEl.value?.click();
}

function onImportFile(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(String(reader.result));
    } catch {
      setIoStatus("导入失败：JSON 语法格式无效，原存档已保留。", true);
      return;
    }

    const validated = validateAdvancementImport(parsed, dataset);
    if (!validated.ok) {
      setIoStatus(`导入失败：${validated.error} 原存档已保留。`, true);
      return;
    }

    const { data } = validated;
    void editArchive((storage) => {
      const writeRes = writeStorageTransaction(storage, {
        [STORAGE_PROGRESS_KEY]: JSON.stringify(data.completedByRace),
        [STORAGE_CUSTOM_KEY]: JSON.stringify(data.customNodes),
        [STORAGE_RACE_KEY]: data.selectedRace,
      });
      if (!writeRes.ok) {
        loadState(false);
        setIoStatus(writeRes.message!, true);
        return;
      }

      completedByRace.value = data.completedByRace;
      customNodes.value = data.customNodes;
      selectedRace.value = data.selectedRace;
      corruptReport.value = null;
      const race = dataset.races.find((r) => r.id === data.selectedRace);
      if (race) {
        activeTabId.value = race.tabId;
        saveTabs({ ...readTabs(), Races: race.name });
      }
      if (selectedNodeId.value && !nodeMap.value.has(selectedNodeId.value)) {
        selectedNodeId.value = null;
      }
      nextTick(() => centerView());
      setIoStatus("导入成功！");
    });
  };
  reader.onerror = () => {
    setIoStatus("导入失败：无法读取所选文件，原存档已保留。", true);
  };
  reader.readAsText(file);
  (e.target as HTMLInputElement).value = "";
}

async function copyText(text: string, label = "已复制") {
  try {
    await navigator.clipboard.writeText(text);
    copiedHint.value = `${label}: ${text}`;
  } catch {
    copiedHint.value = text;
  }
  window.setTimeout(() => { copiedHint.value = ""; }, 2200);
}

function frameLabel(frame: AdvancementFrame): string {
  if (frame === "goal") return "目标";
  if (frame === "challenge") return "挑战";
  return "任务";
}

function tabTitleById(tabId: string): string {
  return dataset.tabs.find((t) => t.id === tabId)?.title ?? tabId;
}

watch(
  () => [
    toastCfg.frame,
    toastCfg.header,
    toastCfg.headerColor,
    toastCfg.title,
    toastCfg.icon,
    toastCfg.scale,
    toastCfg.autoWidth,
    showToastStudio.value,
    prefs.hdTextures,
  ],
  () => {
    if (showToastStudio.value) nextTick(() => redrawToastCanvas());
  },
);

watch(
  () => editorForm.tabId,
  (tabId) => {
    const tab = dataset.tabs.find((t) => t.id === tabId);
    if (tab && !editorParentChoices.value.some((n) => n.id === editorForm.parent)) {
      editorForm.parent = tab.rootId;
    }
  },
);

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape" && showEditor.value) {
    showEditor.value = false;
  }
}

onMounted(() => {
  mounted.value = true;
  loadState(true);
  nextTick(() => {
    centerView();
    if (showToastStudio.value) redrawToastCanvas();
  });
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("storage", onStorageEvent);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
  window.removeEventListener("storage", onStorageEvent);
  if (ioTimer) window.clearTimeout(ioTimer);
  if (suppressClickTimer) window.clearTimeout(suppressClickTimer);
});
</script>

<template>
  <div class="pl-adv-root">
    <!-- Floating Minecraft Advancement Toast Overlay (top-right, just like in-game) -->
    <Teleport v-if="mounted" to="body">
      <div class="mc-toast-stack" aria-live="polite">
        <div
          v-for="t in activeToasts"
          :key="t.uid"
          class="mc-toast-banner"
          :class="{ 'is-leaving': t.leaving }"
          role="status"
          title="点击关闭提示"
          @click="dismissToast(t.uid)"
        >
          <McTexture
            class="mc-toast-icon"
            :src="t.icon"
            alt=""
            draggable="false"
          />
          <div class="mc-toast-text">
            <div class="mc-toast-header" :style="{ color: t.headerColor }">
              <McFormattedText :text="t.header" surface="mc" :default-color="t.headerColor" />
            </div>
            <div class="mc-toast-title">
              <McFormattedText :text="t.title" surface="mc" default-color="#ffffff" />
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- 1. Race Selector & Progress Dashboard -->
    <section class="pl-adv-dashboard">
      <div v-if="corruptReport" class="pl-corrupt-banner" role="alert">
        <div class="pl-corrupt-text">
          <strong>本地存档包含异常记录：</strong>
          <span>{{ corruptReport.issues[0] }} 已暂停写入，建议先导出原始数据备份。</span>
        </div>
        <div class="pl-corrupt-actions">
          <button type="button" class="pl-btn pl-btn-sm" @click="exportRawCorruptData">
            导出原始数据
          </button>
          <button type="button" class="pl-btn pl-btn-sm pl-btn-primary" @click="repairCorruptStorage">
            {{ corruptReport.unreadable ? "重新读取存档" : corruptReport.pendingWrite ? "恢复写入前的存档" : "清理并恢复存档" }}
          </button>
        </div>
      </div>

      <div class="pl-race-row">
        <div class="pl-race-label">选择种族：</div>
        <div class="pl-race-pills" role="radiogroup" aria-label="选择种族">
          <button
            v-for="race in dataset.races"
            :key="race.id"
            type="button"
            class="pl-race-btn"
            :class="{ 'is-active': selectedRace === race.id }"
            :style="{ '--race-color': race.color }"
            :aria-checked="selectedRace === race.id"
            role="radio"
            @click="selectRace(race.id)"
          >
            <McTexture :src="race.badge" :alt="race.name" class="pl-race-badge" />
            <span>{{ race.name }}</span>
          </button>
        </div>
      </div>

      <div class="pl-stats-bar">
        <div class="pl-stat-main">
          <div class="pl-stat-numbers">
            <strong>{{ currentRaceObj.name }}总进度</strong>
            <span>{{ raceStats.done }} / {{ raceStats.total }}（{{ raceStats.pct }}%）</span>
            <span class="pl-stat-pts">资历点 {{ raceStats.points }} / {{ raceStats.maxPoints }}</span>
            <span v-if="customNodes.length" class="pl-stat-custom">含 {{ customNodes.length }} 个自定义进度</span>
          </div>
          <div class="pl-progress-track">
            <div
              class="pl-progress-fill"
              :style="{ width: `${raceStats.pct}%`, backgroundColor: currentRaceObj.color }"
            />
          </div>
        </div>

        <div class="pl-quick-actions">
          <button type="button" class="pl-btn pl-btn-primary" @click="openCreateEditor()">
            ＋ 自定义进度
          </button>
          <button
            type="button"
            class="pl-btn"
            :class="{ 'is-active': showToastStudio }"
            @click="showToastStudio = !showToastStudio"
          >
            ✨ 弹出提示生成器
          </button>
          <button type="button" class="pl-btn" @click="exportUserData">导出</button>
          <button type="button" class="pl-btn" @click="triggerImport">导入</button>
          <input ref="importInputEl" type="file" accept="application/json" hidden @change="onImportFile">
          <button
            v-if="raceStats.done > 0"
            type="button"
            class="pl-btn pl-btn-danger"
            @click="resetRaceProgress"
          >
            重置本族进度
          </button>
        </div>
      </div>

      <div class="pl-toggles-row">
        <label class="pl-check"><input v-model="cascadeParents" type="checkbox"> 勾选时自动完成上游进度</label>
        <label class="pl-check"><input v-model="toastOnComplete" type="checkbox"> 完成时弹出游戏提示</label>
        <label class="pl-check"><input v-model="showHidden" type="checkbox"> 显示隐藏进度（{{ hiddenNodeCount }}项）</label>
        <label class="pl-check"><input v-model="showAllRaceTabs" type="checkbox"> 同时显示全部五族主线页</label>
        <span
          v-if="ioStatus"
          class="pl-io-msg"
          :class="{ 'is-error': ioIsError }"
          :role="ioIsError ? 'alert' : 'status'"
        >{{ ioStatus }}</span>
        <span v-if="copiedHint" class="pl-io-msg" role="status">{{ copiedHint }}</span>
      </div>
    </section>

    <!-- 2. Minecraft Java Edition Advancement Window -->
    <section class="mc-window-shell" aria-label="Minecraft 进度树界面">
      <!-- Top Minecraft Advancement Tabs -->
      <div class="mc-tabs-bar" role="tablist">
        <button
          v-for="tab in visibleTabs"
          :key="tab.id"
          type="button"
          role="tab"
          class="mc-tab"
          :class="{ 'is-active': activeTab?.id === tab.id, 'is-race': tab.race !== null }"
          :aria-selected="activeTab?.id === tab.id"
          :title="`${tab.title} (${tabStatsMap[tab.id]?.done ?? 0}/${tabStatsMap[tab.id]?.total ?? 0})`"
          @click="selectTab(tab.id)"
        >
          <McTexture
            class="mc-tab-icon"
            :src="tab.icon"
            :alt="tab.title"
            draggable="false"
          />
          <span class="mc-tab-label">{{ tab.title.replace(/^成就：/, '') }}</span>
          <span class="mc-tab-count">{{ tabStatsMap[tab.id]?.done ?? 0 }}/{{ tabStatsMap[tab.id]?.total ?? 0 }}</span>
        </button>
      </div>

      <!-- Stone-beveled Minecraft Window Frame -->
      <div class="mc-window-frame">
        <div class="mc-window-header">
          <div class="mc-window-title">
            <span>{{ activeTab?.title || '进度' }}</span>
            <span class="mc-window-subtitle">
              （<template v-if="activeTab?.race && activeTab.race !== selectedRace">归属：{{ raceNameById(activeTab.race) }}存档 · </template>{{ activeTab ? `${tabStatsMap[activeTab.id]?.done ?? 0}/${tabStatsMap[activeTab.id]?.total ?? 0}` : '' }} · 拖动平移画布 · 点击节点切换达成）
            </span>
          </div>
          <div class="mc-window-controls">
            <button type="button" class="mc-mini-btn" title="缩小" @click="adjustZoom(-0.15)">－</button>
            <span class="mc-zoom-readout">{{ Math.round(zoom * 100) }}%</span>
            <button type="button" class="mc-mini-btn" title="放大" @click="adjustZoom(0.15)">＋</button>
            <button type="button" class="mc-mini-btn" title="居中对齐" @click="centerView()">居中</button>
            <button type="button" class="mc-mini-btn" title="全部标记为已达成" @click="updateTabProgress(true)">全达成</button>
            <button type="button" class="mc-mini-btn" title="清空本页完成状态" @click="updateTabProgress(false)">清空</button>
          </div>
        </div>

        <!-- Draggable Viewport with Tiled Datapack Background -->
        <div
          ref="viewportEl"
          class="mc-viewport"
          :class="{ 'is-dragging': dragging }"
          :style="{
            backgroundImage: activeTab ? `url(${activeTab.background})` : undefined,
            backgroundPosition: `${panX}px ${panY}px`,
            backgroundSize: `${Math.round(64 * zoom)}px ${Math.round(64 * zoom)}px`,
          }"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerCancel"
          @mouseleave="hoveredNode = null"
        >
          <div class="mc-viewport-vignette" aria-hidden="true" />

          <!-- Transformed Tree Stage -->
          <div
            class="mc-tree-stage"
            :style="{
              width: `${treeLayout.width}px`,
              height: `${treeLayout.height}px`,
              transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
            }"
          >
            <!-- Right-angle Minecraft connector lines (black outline + white/gold core) -->
            <svg
              class="mc-edges-svg"
              :width="treeLayout.width"
              :height="treeLayout.height"
              aria-hidden="true"
            >
              <!-- Black outline pass -->
              <path
                v-for="edge in treeLayout.edges"
                :key="`${edge.id}-bg`"
                :d="`M ${edge.x1} ${edge.y1} H ${edge.midX} V ${edge.y2} H ${edge.x2}`"
                fill="none"
                stroke="#000000"
                stroke-width="6"
                stroke-linecap="square"
                stroke-linejoin="miter"
              />
              <!-- Inner white / gold pass -->
              <path
                v-for="edge in treeLayout.edges"
                :key="`${edge.id}-fg`"
                :d="`M ${edge.x1} ${edge.y1} H ${edge.midX} V ${edge.y2} H ${edge.x2}`"
                fill="none"
                :stroke="isDone(edge.parentId) && isDone(edge.childId) ? '#ffe169' : '#ffffff'"
                stroke-width="2.5"
                stroke-linecap="square"
                stroke-linejoin="miter"
              />
            </svg>

            <!-- Advancement Nodes -->
            <button
              v-for="ln in treeLayout.nodes"
              :key="ln.node.id"
              type="button"
              class="mc-adv-node"
              :class="{
                'is-selected': selectedNodeId === ln.node.id,
                'is-highlighted': highlightedNodeId === ln.node.id,
                'is-race-highlight': ln.node.id === currentRaceObj.exploreId,
                'is-hidden-node': ln.node.hidden && !isDone(ln.node.id),
                'is-custom-node': ln.node.custom,
              }"
              :style="{ left: `${ln.x}px`, top: `${ln.y}px` }"
              :aria-label="stripMcText(ln.node.title)"
              @mouseenter="onNodeHover(ln.node, $event)"
              @mousemove="updateTooltipPos"
              @mouseleave="hoveredNode = null"
              @click.stop="onNodeClick(ln.node, $event)"
            >
              <McAdvFrame
                :icon="ln.node.icon"
                :frame="ln.node.frame"
                :obtained="isDone(ln.node.id)"
                :glint="ln.node.glint"
                :size="NODE_SIZE"
                :alt="stripMcText(ln.node.title)"
              />
              <span v-if="ln.node.custom" class="mc-node-tag">自</span>
              <span v-else-if="ln.node.hidden" class="mc-node-tag is-hidden">隐</span>
            </button>
          </div>

          <!-- Minecraft In-Game Hover Tooltip -->
          <div
            v-if="hoveredNode && !dragging"
            class="mc-tooltip"
            :style="{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }"
          >
            <div
              class="mc-tooltip-head"
              :class="{
                'is-obtained': isDone(hoveredNode.id),
                'is-challenge': hoveredNode.frame === 'challenge' && !isDone(hoveredNode.id),
              }"
            >
              <McFormattedText :text="hoveredNode.title" surface="mc" default-color="#ffffff" />
              <span class="mc-tooltip-badge">{{ frameLabel(hoveredNode.frame) }}</span>
            </div>
            <div class="mc-tooltip-body">
              <McFormattedText :text="hoveredNode.description" surface="mc" default-color="#55ff55" />
              <div
                v-if="advancedTips || hoveredNode.hidden || hoveredNode.custom"
                class="mc-tooltip-meta"
              >
                <code v-if="advancedTips">{{ hoveredNode.id }}</code>
                <span v-if="hoveredNode.hidden">{{ advancedTips ? " · " : "" }}隐藏进度</span>
                <span v-if="hoveredNode.custom">{{ advancedTips || hoveredNode.hidden ? " · " : "" }}自定义</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Selected Node Quick Action Footer -->
        <div v-if="selectedNode" class="mc-selected-bar">
          <div class="mc-selected-info">
            <McAdvFrame
              :icon="selectedNode.icon"
              :frame="selectedNode.frame"
              :obtained="isDone(selectedNode.id)"
              :glint="selectedNode.glint"
              :size="38"
            />
            <div>
              <div class="mc-selected-title">
                <strong><McFormattedText :text="selectedNode.title" surface="wiki" /></strong>
                <span class="pl-pill">{{ frameLabel(selectedNode.frame) }}</span>
                <span v-if="selectedNode.points > 0" class="pl-pill is-pts">资历点 {{ selectedNode.points }}</span>
                <span v-if="selectedNode.extraReward" class="pl-pill is-bonus">奖励：{{ selectedNode.extraReward }}</span>
              </div>
              <div class="mc-selected-req">{{ selectedNode.requirement }}</div>
            </div>
          </div>
          <div class="mc-selected-actions">
            <button type="button" class="pl-btn pl-btn-sm" @click="triggerMcToastFromNode(selectedNode)">
              弹出提示
            </button>
            <button type="button" class="pl-btn pl-btn-sm" @click="loadNodeIntoToastStudio(selectedNode)">
              载入弹窗生成器
            </button>
            <button
              v-if="advancedTips && !selectedNode.custom"
              type="button"
              class="pl-btn pl-btn-sm"
              @click="copyText(`/advancement grant @s only ${selectedNode.id}`, '已复制命令')"
            >
              复制授予命令
            </button>
            <button
              v-if="selectedNode.custom"
              type="button"
              class="pl-btn pl-btn-sm"
              @click="openEditEditor(selectedNode)"
            >
              编辑
            </button>
            <button
              v-if="selectedNode.custom"
              type="button"
              class="pl-btn pl-btn-sm pl-btn-danger"
              @click="deleteCustomNode(selectedNode)"
            >
              删除
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Custom Advancement Toast Generator -->
    <section id="mc-toast-studio" class="pl-studio-card">
      <div class="pl-studio-head" @click="showToastStudio = !showToastStudio">
        <div>
          <h3>✨ 自定义进度完成弹出提示生成器</h3>
          <p>自定义边框类型、标题颜色（支持 <code>§</code> 颜色码）与图标，支持游戏内动画预览与高清像素 PNG 导出。</p>
        </div>
        <button type="button" class="pl-btn">
          {{ showToastStudio ? "收起生成器" : "展开生成器" }}
        </button>
      </div>

      <div v-if="showToastStudio" class="pl-studio-body">
        <div class="pl-studio-preview-col">
          <div class="pl-canvas-stage">
            <canvas ref="toastCanvasEl" class="pl-toast-canvas" />
          </div>
          <div class="pl-studio-preview-actions">
            <button type="button" class="pl-btn pl-btn-primary" @click="playToastStudioAnimation">
              ▶ 模拟游戏内弹出
            </button>
            <button type="button" class="pl-btn" @click="downloadToastPng">
              ⬇ 导出 PNG 图片
            </button>
            <button type="button" class="pl-btn" @click="createCustomFromToast">
              ＋ 添加为自定义进度
            </button>
          </div>
        </div>

        <div class="pl-studio-form-col">
          <div class="pl-form-grid">
            <label class="pl-field">
              <span>进度类型</span>
              <div class="pl-seg-group">
                <button
                  v-for="fr in (['task', 'goal', 'challenge'] as AdvancementFrame[])"
                  :key="fr"
                  type="button"
                  class="pl-seg-btn"
                  :class="{ 'is-active': toastCfg.frame === fr }"
                  @click="applyToastFramePreset(fr)"
                >
                  {{ FRAME_DEFAULTS[fr].label }}
                </button>
              </div>
            </label>

            <div class="pl-field-inline">
              <label class="pl-field">
                <span>顶部提示文案</span>
                <input v-model="toastCfg.header" type="text" placeholder="已达成进度！">
              </label>
              <label class="pl-field pl-field-color">
                <span>提示色</span>
                <input v-model="toastCfg.headerColor" type="color">
              </label>
            </div>

            <label class="pl-field">
              <span>进度标题（支持 § 颜色代码）</span>
              <input v-model="toastCfg.title" type="text" placeholder="例如：§e昆仑飞仙剑">
              <div class="pl-color-chips">
                <button
                  v-for="c in MC_COLOR_BUTTONS"
                  :key="c.code"
                  type="button"
                  class="pl-color-chip"
                  :title="`${c.name} (${c.code})`"
                  @click="appendToastCode(c.code)"
                >
                  <span class="pl-chip-dot" :style="{ background: c.hex }" />
                  {{ c.code }}
                </button>
              </div>
            </label>

            <div class="pl-field-inline">
              <label class="pl-field">
                <span>导出像素倍率</span>
                <select v-model.number="toastCfg.scale">
                  <option :value="1">1×（原版 160×32）</option>
                  <option :value="2">2×（推荐 320×64）</option>
                  <option :value="3">3×（高清 480×96）</option>
                  <option :value="4">4×（超清 640×128）</option>
                </select>
              </label>
              <label class="pl-check pl-check-align">
                <input v-model="toastCfg.autoWidth" type="checkbox">
                长标题自动延展宽度
              </label>
            </div>

            <div class="pl-field">
              <div class="pl-icon-picker-head">
                <span>选择图标（内置图标 / 上传图片）</span>
                <label class="pl-upload-label">
                  上传本地图标
                  <input type="file" accept="image/*" hidden @change="onToastIconUpload">
                </label>
              </div>
              <input
                v-model="toastIconSearch"
                type="search"
                :placeholder="advancedTips ? '搜索物品图标名称或物品 ID，如：剑、弓、emerald…' : '搜索物品图标名称，如：剑、弓、炼丹炉、友好证明…'"
              >
              <div class="pl-icon-grid">
                <button
                  v-for="ic in filteredToastIcons"
                  :key="ic.src"
                  type="button"
                  class="pl-icon-cell"
                  :class="{ 'is-active': toastCfg.icon === ic.src }"
                  :title="ic.label"
                  @click="toastCfg.icon = ic.src"
                >
                  <McTexture :src="ic.src" :alt="ic.label" loading="lazy" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Minecraft Wiki-Style Advancement Table -->
    <section class="pl-wiki-section" aria-label="进度详细列表">
      <div class="pl-wiki-toolbar">
        <div class="pl-seg-group">
          <button
            type="button"
            class="pl-seg-btn"
            :class="{ 'is-active': tableScope === 'tab' }"
            @click="tableScope = 'tab'"
          >
            当前标签页
          </button>
          <button
            type="button"
            class="pl-seg-btn"
            :class="{ 'is-active': tableScope === 'all' }"
            @click="tableScope = 'all'"
          >
            {{ currentRaceObj.name }}全部标签
          </button>
        </div>

        <input
          v-model="searchQuery"
          type="search"
          class="pl-wiki-search"
          :placeholder="advancedTips ? '搜索进度名称、描述、实际需求或命名空间 ID…' : '搜索进度名称、描述或实际需求…'"
        >

        <select v-model="statusFilter" class="pl-wiki-select" aria-label="按状态筛选">
          <option value="all">全部状态</option>
          <option value="done">仅看已达成</option>
          <option value="todo">仅看未达成</option>
          <option value="custom">仅看自定义进度</option>
        </select>
      </div>

      <div class="pl-wiki-table-wrap">
        <table class="pl-wiki-table">
          <thead>
            <tr class="pl-wiki-banner-row">
              <th :colspan="advancedTips ? 6 : 5">
                <div class="pl-wiki-banner-inner">
                  <McTexture
                    v-if="tableScope === 'tab' && activeTab"
                    :src="activeTab.icon"
                    alt=""
                    class="pl-wiki-banner-icon"
                  />
                  <McTexture
                    v-else
                    :src="currentRaceObj.badge"
                    alt=""
                    class="pl-wiki-banner-icon"
                  />
                  <span>
                    {{ tableScope === 'tab' && activeTab ? activeTab.title : `${currentRaceObj.name} · 全部进度总览` }}
                  </span>
                  <span class="pl-wiki-banner-count">共 {{ filteredTableNodes.length }} 项</span>
                </div>
              </th>
            </tr>
            <tr class="pl-wiki-col-row">
              <th class="col-icon">图标</th>
              <th class="col-name">进度</th>
              <th class="col-desc">游戏内描述</th>
              <th class="col-parent">上游进度</th>
              <th class="col-req">实际需求（若异）</th>
              <th v-if="advancedTips" class="col-id">命名空间 ID</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="node in filteredTableNodes"
              :key="node.id"
              :class="{
                'is-row-done': isDone(node.id),
                'is-row-selected': selectedNodeId === node.id,
              }"
            >
              <td class="col-icon">
                <button
                  type="button"
                  class="pl-table-icon-btn"
                  :title="isDone(node.id) ? '点击取消完成' : '点击标记完成'"
                  @click="toggleNodeComplete(node, true)"
                >
                  <McAdvFrame
                    :icon="node.icon"
                    :frame="node.frame"
                    :obtained="isDone(node.id)"
                    :glint="node.glint"
                    :size="42"
                    :alt="stripMcText(node.title)"
                  />
                </button>
              </td>
              <td class="col-name">
                <button type="button" class="pl-node-link" @click="jumpToNode(node.id)">
                  <McFormattedText :text="node.title" surface="wiki" />
                </button>
                <div class="pl-name-sub">
                  <span class="pl-mini-tag" :class="`tag-${node.frame}`">{{ frameLabel(node.frame) }}</span>
                  <span v-if="tableScope === 'all'" class="pl-mini-tag">{{ tabTitleById(node.tabId).replace(/^成就：/, '') }}</span>
                  <span v-if="node.hidden" class="pl-mini-tag tag-hidden">隐藏</span>
                  <span v-if="node.custom" class="pl-mini-tag tag-custom">自定义</span>
                </div>
                <div class="pl-row-micro-actions">
                  <button type="button" class="pl-link-btn" @click="triggerMcToastFromNode(node)">预览弹窗</button>
                  <button type="button" class="pl-link-btn" @click="loadNodeIntoToastStudio(node)">定制弹窗</button>
                  <button v-if="node.custom" type="button" class="pl-link-btn" @click="openEditEditor(node)">编辑</button>
                  <button v-if="node.custom" type="button" class="pl-link-btn is-danger" @click="deleteCustomNode(node)">删除</button>
                </div>
              </td>
              <td class="col-desc">
                <McFormattedText :text="node.description" surface="wiki" />
              </td>
              <td class="col-parent">
                <button
                  v-if="node.parent && nodeMap.get(node.parent)"
                  type="button"
                  class="pl-parent-link"
                  @click="jumpToNode(node.parent)"
                >
                  {{ stripMcText(nodeMap.get(node.parent)!.title) }}
                </button>
                <span v-else class="pl-muted">-</span>
              </td>
              <td class="col-req">
                <div>{{ node.requirement }}</div>
                <details v-if="advancedTips && node.criteriaSummary" class="pl-tech-details">
                  <summary>数据包触发详情</summary>
                  <small>{{ node.criteriaSummary }}</small>
                </details>
              </td>
              <td v-if="advancedTips" class="col-id">
                <code class="pl-id-code" title="点击复制命名空间 ID" @click="copyText(node.id, '已复制 ID')">
                  {{ node.id }}
                </code>
                <button
                  v-if="!node.custom"
                  type="button"
                  class="pl-link-btn pl-copy-cmd-btn"
                  @click="copyText(`/advancement grant @s only ${node.id}`, '已复制命令')"
                >
                  复制命令
                </button>
                <span v-else class="pl-muted">本地自定义</span>
              </td>
            </tr>
            <tr v-if="filteredTableNodes.length === 0">
              <td :colspan="advancedTips ? 6 : 5" class="pl-empty-cell">没有符合当前筛选条件的进度。</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- 5. Custom Advancement Creator / Editor Modal -->
    <Teleport v-if="mounted" to="body">
      <div v-if="showEditor" class="pl-modal-backdrop" @click.self="showEditor = false">
        <div class="pl-modal" role="dialog" aria-modal="true" aria-label="自定义进度编辑器">
          <div class="pl-modal-head">
            <h3>{{ editingNodeId ? "编辑自定义进度" : "添加自定义进度" }}</h3>
            <button type="button" class="pl-btn pl-btn-sm" @click="showEditor = false">✕</button>
          </div>

          <div class="pl-modal-body">
            <div class="pl-editor-preview">
              <McAdvFrame
                :icon="editorForm.icon"
                :frame="editorForm.frame"
                :obtained="true"
                :glint="editorForm.glint"
                :size="56"
              />
              <div class="pl-editor-preview-card">
                <div class="mc-tooltip-head is-obtained">
                  <McFormattedText :text="editorForm.title || '未命名进度'" surface="mc" />
                  <span class="mc-tooltip-badge">{{ frameLabel(editorForm.frame) }}</span>
                </div>
                <div class="mc-tooltip-body">
                  <McFormattedText :text="editorForm.description" surface="mc" default-color="#55ff55" />
                </div>
              </div>
            </div>

            <div class="pl-form-grid">
              <div class="pl-field-inline">
                <label class="pl-field">
                  <span>所属标签页</span>
                  <select v-model="editorForm.tabId">
                    <option v-for="t in dataset.tabs" :key="t.id" :value="t.id">{{ t.title }}</option>
                  </select>
                </label>
                <label class="pl-field">
                  <span>上游父进度</span>
                  <select v-model="editorForm.parent">
                    <option v-for="p in editorParentChoices" :key="p.id" :value="p.id">
                      {{ advancedTips ? `${stripMcText(p.title)} (${p.id})` : stripMcText(p.title) }}
                    </option>
                  </select>
                </label>
              </div>

              <div class="pl-field-inline">
                <label class="pl-field">
                  <span>进度标题（支持 § 颜色码）</span>
                  <input v-model="editorForm.title" type="text" placeholder="例如：§e盘灵大师">
                </label>
                <label v-if="advancedTips" class="pl-field">
                  <span>命名空间 ID</span>
                  <input v-model="editorForm.id" type="text" placeholder="custom:my_adv">
                </label>
              </div>

              <label class="pl-field">
                <span>游戏内描述（支持换行与 § 颜色码）</span>
                <textarea v-model="editorForm.description" rows="3" />
                <div class="pl-color-chips">
                  <button
                    v-for="c in MC_COLOR_BUTTONS"
                    :key="c.code"
                    type="button"
                    class="pl-color-chip"
                    @click="editorForm.description += c.code"
                  >
                    <span class="pl-chip-dot" :style="{ background: c.hex }" />
                    {{ c.code }}
                  </button>
                </div>
              </label>

              <div class="pl-field-inline">
                <label class="pl-field">
                  <span>边框类型</span>
                  <select v-model="editorForm.frame">
                    <option value="task">任务 (Task · 方形)</option>
                    <option value="goal">目标 (Goal · 圆角)</option>
                    <option value="challenge">挑战 (Challenge · 星芒)</option>
                  </select>
                </label>
                <label class="pl-field">
                  <span>资历点</span>
                  <input v-model.number="editorForm.points" type="number" min="0" max="999">
                </label>
              </div>

              <label class="pl-field">
                <span>实际需求（显示在 Wiki 表格中）</span>
                <input v-model="editorForm.requirement" type="text" placeholder="例如：通关全部五大副本并收集齐传说武器。">
              </label>

              <div class="pl-toggles-row">
                <label class="pl-check"><input v-model="editorForm.glint" type="checkbox"> 附魔光效</label>
                <label class="pl-check"><input v-model="editorForm.hidden" type="checkbox"> 设为隐藏进度</label>
              </div>

              <div class="pl-field">
                <div class="pl-icon-picker-head">
                  <span>进度图标</span>
                  <label class="pl-upload-label">
                    上传自定义图片
                    <input type="file" accept="image/*" hidden @change="onEditorIconUpload">
                  </label>
                </div>
                <input
                  v-model="editorIconSearch"
                  type="search"
                  :placeholder="advancedTips ? '筛选图标名称或物品 ID…' : '筛选图标名称…'"
                >
                <div class="pl-icon-grid is-compact">
                  <button
                    v-for="ic in filteredEditorIcons"
                    :key="ic.src"
                    type="button"
                    class="pl-icon-cell"
                    :class="{ 'is-active': editorForm.icon === ic.src }"
                    :title="ic.label"
                    @click="editorForm.icon = ic.src"
                  >
                    <McTexture :src="ic.src" :alt="ic.label" loading="lazy" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="pl-modal-foot">
            <span v-if="editorError" class="pl-editor-error" role="alert">{{ editorError }}</span>
            <button type="button" class="pl-btn" @click="showEditor = false">取消</button>
            <button type="button" class="pl-btn pl-btn-primary" @click="saveCustomNode">
              {{ editingNodeId ? "保存修改" : "添加到进度树" }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.pl-adv-root {
  display: grid;
  gap: 1.25rem;
  margin-block: 1rem 2rem;
}

/* Dashboard */
.pl-adv-dashboard {
  display: grid;
  gap: 0.85rem;
  padding: 1rem 1.15rem;
  border: 1px solid var(--vp-c-border, #e2e8f0);
  border-radius: 0.75rem;
  background: var(--vp-c-bg-alt, #f8fafc);
}

.pl-race-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
}

.pl-race-label {
  font-weight: 700;
  font-size: 0.95rem;
}

.pl-race-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.pl-race-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  padding: 0.38rem 0.82rem;
  border: 1.5px solid var(--vp-c-border, #cbd5e1);
  border-radius: 999px;
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #1e293b);
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
  transition: transform 0.12s ease, border-color 0.15s ease, box-shadow 0.15s ease;
}

.pl-race-btn:hover {
  border-color: var(--race-color);
  transform: translateY(-1px);
}

.pl-race-btn.is-active {
  border-color: var(--race-color);
  background: color-mix(in srgb, var(--race-color) 14%, var(--vp-c-bg, #ffffff));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--race-color) 28%, transparent);
}

.pl-race-badge {
  width: 20px;
  height: 20px;
  object-fit: contain;
  image-rendering: pixelated;
}

.pl-stats-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
}

.pl-stat-main {
  flex: 1 1 280px;
  display: grid;
  gap: 0.4rem;
}

.pl-stat-numbers {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
  font-size: 0.88rem;
}

.pl-stat-pts {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: rgba(14, 165, 233, 0.14);
  color: #0284c7;
  font-weight: 600;
}

.pl-stat-custom {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: rgba(168, 85, 247, 0.14);
  color: #9333ea;
  font-weight: 600;
}

.pl-progress-track {
  height: 8px;
  border-radius: 999px;
  background: var(--vp-c-border, #e2e8f0);
  overflow: hidden;
}

.pl-progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.25s ease;
}

.pl-quick-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.pl-toggles-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem;
  font-size: 0.84rem;
  color: var(--vp-c-text-mute, #64748b);
}

.pl-check {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
  user-select: none;
}

.pl-io-msg {
  font-weight: 600;
  color: var(--vp-c-accent, #2563eb);
}

.pl-io-msg.is-error {
  color: #dc2626;
}

.pl-corrupt-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  padding: 0.7rem 0.9rem;
  border-radius: 0.55rem;
  border: 1px solid rgba(217, 119, 6, 0.45);
  background: rgba(245, 158, 11, 0.12);
  font-size: 0.85rem;
  color: var(--vp-c-text, #1e293b);
}

.pl-corrupt-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.pl-editor-error {
  margin-right: auto;
  font-size: 0.82rem;
  font-weight: 600;
  color: #dc2626;
}

/* Buttons */
.pl-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  padding: 0.4rem 0.78rem;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  border-radius: 0.45rem;
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #1e293b);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.pl-btn:hover {
  border-color: var(--vp-c-accent, #3b82f6);
}

.pl-btn.is-active,
.pl-btn-primary {
  background: var(--vp-c-accent, #2563eb);
  border-color: var(--vp-c-accent, #2563eb);
  color: #ffffff;
}

.pl-btn-sm {
  padding: 0.26rem 0.58rem;
  font-size: 0.78rem;
}

.pl-btn-danger {
  color: #dc2626;
  border-color: rgba(220, 38, 38, 0.35);
}

.pl-btn-danger:hover {
  background: rgba(220, 38, 38, 0.08);
  border-color: #dc2626;
}

/* Minecraft Window */
.mc-window-shell {
  display: grid;
  gap: 0;
}

.mc-tabs-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding-inline: 10px;
  align-items: flex-end;
  position: relative;
  z-index: 2;
}

.mc-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.38rem 0.68rem;
  border: 2px solid #000000;
  border-bottom: none;
  border-radius: 4px 4px 0 0;
  background: #8b8b8b;
  box-shadow: inset 2px 2px 0 #a8a8a8, inset -2px 0 0 #555555;
  color: #f4f4f5;
  font-size: 0.8rem;
  font-weight: 600;
  text-shadow: 1px 1px 0 rgba(0, 0, 0, 0.75);
  cursor: pointer;
  transform: translateY(2px);
  transition: background 0.12s ease, transform 0.12s ease;
}

.mc-tab:hover {
  background: #a3a3a3;
}

.mc-tab.is-active {
  background: #c6c6c6;
  box-shadow: inset 2px 2px 0 #ffffff, inset -2px 0 0 #555555;
  color: #202020;
  text-shadow: none;
  transform: translateY(3px);
  padding-bottom: 0.46rem;
}

.mc-tab.is-race:not(.is-active) {
  background: #7c6f5b;
}

.mc-tab-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  image-rendering: pixelated;
}

.mc-tab-count {
  font-size: 0.72rem;
  opacity: 0.85;
}

.mc-window-frame {
  border: 3px solid #000000;
  border-radius: 4px;
  background: #c6c6c6;
  box-shadow: inset 3px 3px 0 #ffffff, inset -3px -3px 0 #555555, 0 8px 24px rgba(0, 0, 0, 0.22);
  padding: 10px 12px 12px;
  position: relative;
  z-index: 1;
}

.mc-window-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 8px;
  color: #2b2b2b;
}

.mc-window-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem;
  font-weight: 800;
  font-size: 0.98rem;
}

.mc-window-subtitle {
  font-weight: 500;
  font-size: 0.78rem;
  color: #4b4b4b;
}

.mc-window-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
}

.mc-mini-btn {
  padding: 2px 8px;
  border: 2px solid #000000;
  background: #9f9f9f;
  box-shadow: inset 1.5px 1.5px 0 #d4d4d4, inset -1.5px -1.5px 0 #555555;
  color: #1a1a1a;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
}

.mc-mini-btn:hover {
  background: #b7b7b7;
}

.mc-mini-btn:active {
  box-shadow: inset 1.5px 1.5px 0 #555555, inset -1.5px -1.5px 0 #d4d4d4;
}

.mc-zoom-readout {
  min-width: 40px;
  text-align: center;
  font-size: 0.78rem;
  font-weight: 700;
  color: #2b2b2b;
}

.mc-viewport {
  position: relative;
  height: 460px;
  overflow: hidden;
  border: 3px solid #2b2b2b;
  box-shadow: inset 0 0 0 2px #000000;
  background-color: #141414;
  background-repeat: repeat;
  image-rendering: pixelated;
  cursor: grab;
  touch-action: none;
  user-select: none;
}

.mc-viewport.is-dragging {
  cursor: grabbing;
}

.mc-viewport-vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse at center, rgba(0, 0, 0, 0.22) 0%, rgba(0, 0, 0, 0.56) 100%),
    rgba(0, 0, 0, 0.28);
  z-index: 0;
}

.mc-tree-stage {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  z-index: 1;
}

.mc-edges-svg {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  overflow: visible;
}

.mc-adv-node {
  position: absolute;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: transform 0.1s ease, filter 0.15s ease;
}

.mc-adv-node:hover {
  transform: scale(1.08);
  z-index: 5;
}

.mc-adv-node.is-selected {
  filter: drop-shadow(0 0 8px rgba(255, 225, 105, 0.95));
  z-index: 4;
}

.mc-adv-node.is-highlighted {
  animation: mc-node-pulse 0.7s ease-in-out 3;
  z-index: 6;
}

.mc-adv-node.is-race-highlight {
  filter: drop-shadow(0 0 7px rgba(56, 189, 248, 0.9));
}

.mc-adv-node.is-hidden-node {
  opacity: 0.72;
}

@keyframes mc-node-pulse {
  0%, 100% { transform: scale(1); filter: drop-shadow(0 0 0 transparent); }
  50% { transform: scale(1.2); filter: drop-shadow(0 0 12px #38bdf8); }
}

.mc-node-tag {
  position: absolute;
  right: -3px;
  bottom: -3px;
  z-index: 4;
  padding: 0 4px;
  border: 1.5px solid #000;
  border-radius: 3px;
  background: #9333ea;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.3;
}

.mc-node-tag.is-hidden {
  background: #475569;
}

/* Minecraft Tooltip */
.mc-tooltip {
  position: absolute;
  z-index: 20;
  width: 280px;
  pointer-events: none;
  border: 2px solid #000000;
  border-radius: 3px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.65);
  overflow: hidden;
  font-size: 0.84rem;
  line-height: 1.45;
}

.mc-tooltip-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 5px 9px;
  background: linear-gradient(180deg, #1f6fa8 0%, #154e78 100%);
  border-bottom: 2px solid #000000;
  color: #ffffff;
  font-weight: 700;
}

.mc-tooltip-head.is-obtained {
  background: linear-gradient(180deg, #d4961a 0%, #9b640b 100%);
}

.mc-tooltip-head.is-challenge {
  background: linear-gradient(180deg, #8b2bb8 0%, #5c187d 100%);
}

.mc-tooltip-badge {
  flex-shrink: 0;
  padding: 0 5px;
  border-radius: 2px;
  background: rgba(0, 0, 0, 0.35);
  font-size: 0.7rem;
  font-weight: 600;
}

.mc-tooltip-body {
  padding: 7px 9px;
  background: rgba(20, 20, 20, 0.94);
  color: #55ff55;
}

.mc-tooltip-meta {
  margin-top: 5px;
  padding-top: 4px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 0.72rem;
  color: #a1a1aa;
}

.mc-tooltip-meta code {
  color: #d4d4d8;
  background: transparent;
  padding: 0;
}

/* Selected node quick bar */
.mc-selected-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 10px;
  padding: 0.6rem 0.75rem;
  border: 2px solid #555555;
  border-radius: 4px;
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #1e293b);
}

.mc-selected-info {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.mc-selected-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
}

.mc-selected-req {
  font-size: 0.82rem;
  color: var(--vp-c-text-mute, #64748b);
  margin-top: 2px;
}

.mc-selected-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.pl-pill {
  padding: 0.08rem 0.45rem;
  border-radius: 999px;
  background: var(--vp-c-bg-alt, #f1f5f9);
  font-size: 0.74rem;
  font-weight: 600;
}

.pl-pill.is-pts {
  background: rgba(14, 165, 233, 0.15);
  color: #0284c7;
}

.pl-pill.is-bonus {
  background: rgba(245, 158, 11, 0.16);
  color: #b45309;
}

/* Toast Studio */
.pl-studio-card {
  border: 1px solid var(--vp-c-border, #e2e8f0);
  border-radius: 0.75rem;
  background: var(--vp-c-bg-alt, #f8fafc);
  overflow: hidden;
}

.pl-studio-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.9rem 1.15rem;
  cursor: pointer;
}

.pl-studio-head h3 {
  margin: 0;
  font-size: 1.02rem;
}

.pl-studio-head p {
  margin: 0.2rem 0 0;
  font-size: 0.84rem;
  color: var(--vp-c-text-mute, #64748b);
}

.pl-studio-body {
  display: grid;
  grid-template-columns: minmax(260px, 1fr) minmax(300px, 1.35fr);
  gap: 1.15rem;
  padding: 0 1.15rem 1.15rem;
  border-top: 1px solid var(--vp-c-border, #e2e8f0);
  padding-top: 1rem;
}

.pl-studio-preview-col {
  display: grid;
  align-content: start;
  gap: 0.75rem;
}

.pl-canvas-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 150px;
  padding: 1rem;
  border-radius: 0.55rem;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  background:
    linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
  overflow-x: auto;
}

.pl-toast-canvas {
  max-width: 100%;
  height: auto;
  image-rendering: pixelated;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.5));
}

.pl-studio-preview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.pl-form-grid {
  display: grid;
  gap: 0.75rem;
}

.pl-field {
  display: grid;
  gap: 0.3rem;
  font-size: 0.84rem;
  font-weight: 600;
}

.pl-field input[type="text"],
.pl-field input[type="search"],
.pl-field input[type="number"],
.pl-field select,
.pl-field textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 0.42rem 0.62rem;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  border-radius: 0.4rem;
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #1e293b);
  font-size: 0.86rem;
}

.pl-field-inline {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  align-items: end;
}

.pl-field-inline > .pl-field {
  flex: 1 1 160px;
}

.pl-field-color {
  flex: 0 0 74px !important;
}

.pl-field-color input[type="color"] {
  width: 100%;
  height: 35px;
  padding: 2px;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  border-radius: 0.4rem;
  background: var(--vp-c-bg, #ffffff);
  cursor: pointer;
}

.pl-check-align {
  padding-bottom: 0.45rem;
}

.pl-seg-group {
  display: inline-flex;
  flex-wrap: wrap;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  border-radius: 0.45rem;
  overflow: hidden;
  background: var(--vp-c-bg, #ffffff);
}

.pl-seg-btn {
  padding: 0.34rem 0.68rem;
  border: none;
  background: transparent;
  color: var(--vp-c-text, #334155);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.pl-seg-btn + .pl-seg-btn {
  border-left: 1px solid var(--vp-c-border, #cbd5e1);
}

.pl-seg-btn.is-active {
  background: var(--vp-c-accent, #2563eb);
  color: #ffffff;
}

.pl-color-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.pl-color-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  border-radius: 4px;
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #1e293b);
  font-size: 0.72rem;
  font-family: monospace;
  cursor: pointer;
}

.pl-chip-dot {
  width: 9px;
  height: 9px;
  border-radius: 2px;
  border: 1px solid rgba(0, 0, 0, 0.35);
}

.pl-icon-picker-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.pl-upload-label {
  font-size: 0.78rem;
  color: var(--vp-c-accent, #2563eb);
  cursor: pointer;
  text-decoration: underline;
}

.pl-icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
  gap: 4px;
  max-height: 152px;
  overflow-y: auto;
  padding: 6px;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  border-radius: 0.45rem;
  background: var(--vp-c-bg, #ffffff);
}

.pl-icon-grid.is-compact {
  max-height: 120px;
}

.pl-icon-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 3px;
  border: 1.5px solid transparent;
  border-radius: 4px;
  background: var(--vp-c-bg-alt, #f1f5f9);
  cursor: pointer;
}

.pl-icon-cell:hover {
  border-color: var(--vp-c-accent, #3b82f6);
}

.pl-icon-cell.is-active {
  border-color: var(--vp-c-accent, #2563eb);
  background: rgba(37, 99, 235, 0.14);
}

.pl-icon-cell img {
  width: 24px;
  height: 24px;
  object-fit: contain;
  image-rendering: pixelated;
}

/* Minecraft Wiki-Style Advancement Table */
.pl-wiki-section {
  display: grid;
  gap: 0.75rem;
}

.pl-wiki-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

.pl-wiki-search {
  flex: 1 1 240px;
  padding: 0.4rem 0.7rem;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  border-radius: 0.45rem;
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #1e293b);
  font-size: 0.86rem;
}

.pl-wiki-select {
  padding: 0.4rem 0.65rem;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  border-radius: 0.45rem;
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #1e293b);
  font-size: 0.86rem;
}

.pl-wiki-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  border-radius: 0.55rem;
  background: var(--vp-c-bg, #ffffff);
}

.pl-wiki-table {
  width: 100%;
  border-collapse: collapse;
  margin: 0 !important;
  display: table !important;
  font-size: 0.88rem;
  line-height: 1.5;
}

.pl-wiki-table th,
.pl-wiki-table td {
  border: 1px solid var(--vp-c-border, #d1d5db);
  padding: 0.55rem 0.7rem;
  vertical-align: middle;
}

.pl-wiki-banner-row th {
  background: var(--vp-c-bg-alt, #eaecf0);
  padding: 0.65rem 0.85rem;
}

.pl-wiki-banner-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  font-size: 0.96rem;
  font-weight: 700;
}

.pl-wiki-banner-icon {
  width: 22px;
  height: 22px;
  object-fit: contain;
  image-rendering: pixelated;
}

.pl-wiki-banner-count {
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--vp-c-text-mute, #64748b);
}

.pl-wiki-col-row th {
  background: var(--vp-c-bg-alt, #f3f4f6);
  font-weight: 700;
  text-align: center;
  white-space: nowrap;
}

.pl-wiki-table tbody tr:hover {
  background: color-mix(in srgb, var(--vp-c-accent, #2563eb) 4%, transparent);
}

.pl-wiki-table tbody tr.is-row-done {
  background: rgba(34, 197, 94, 0.06);
}

.pl-wiki-table tbody tr.is-row-selected {
  outline: 2px solid var(--vp-c-accent, #2563eb);
  outline-offset: -2px;
}

.col-icon {
  width: 60px;
  text-align: center;
}

.col-name {
  min-width: 155px;
  text-align: center;
}

.col-desc {
  min-width: 200px;
}

.col-parent {
  min-width: 115px;
  text-align: center;
}

.col-req {
  min-width: 220px;
}

.col-id {
  min-width: 185px;
}

.pl-table-icon-btn {
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  transition: transform 0.12s ease;
}

.pl-table-icon-btn:hover {
  transform: scale(1.08);
}

.pl-node-link {
  padding: 0;
  border: none;
  background: transparent;
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--vp-c-text, #1e293b);
  cursor: pointer;
}

.pl-node-link:hover {
  color: var(--vp-c-accent, #2563eb);
  text-decoration: underline;
}

.pl-name-sub {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px;
  margin-top: 3px;
}

.pl-mini-tag {
  padding: 0 5px;
  border-radius: 3px;
  font-size: 0.7rem;
  font-weight: 600;
  background: var(--vp-c-bg-alt, #f1f5f9);
  color: var(--vp-c-text-mute, #475569);
}

.pl-mini-tag.tag-goal {
  background: rgba(234, 179, 8, 0.16);
  color: #a16207;
}

.pl-mini-tag.tag-challenge {
  background: rgba(168, 85, 247, 0.16);
  color: #7e22ce;
}

.pl-mini-tag.tag-hidden {
  background: rgba(100, 116, 139, 0.18);
}

.pl-mini-tag.tag-custom {
  background: rgba(16, 185, 129, 0.16);
  color: #047857;
}

.pl-row-micro-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  margin-top: 4px;
}

.pl-link-btn {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--vp-c-accent, #2563eb);
  font-size: 0.74rem;
  cursor: pointer;
}

.pl-link-btn:hover {
  text-decoration: underline;
}

.pl-link-btn.is-danger {
  color: #dc2626;
}

.pl-parent-link {
  padding: 0;
  border: none;
  background: transparent;
  color: var(--vp-c-accent, #2563eb);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
}

.pl-parent-link:hover {
  text-decoration: underline;
}

.pl-muted {
  color: var(--vp-c-text-mute, #94a3b8);
}

.pl-tech-details {
  margin-top: 4px;
  font-size: 0.76rem;
  color: var(--vp-c-text-mute, #64748b);
}

.pl-tech-details summary {
  cursor: pointer;
}

.pl-id-code {
  display: inline-block;
  font-size: 0.76rem;
  padding: 2px 5px;
  border-radius: 4px;
  background: var(--vp-c-bg-alt, #f1f5f9);
  cursor: pointer;
  word-break: break-all;
}

.pl-id-code:hover {
  outline: 1px solid var(--vp-c-accent, #2563eb);
}

.pl-copy-cmd-btn {
  display: block;
  margin-top: 4px;
}

.pl-empty-cell {
  text-align: center;
  padding: 2rem !important;
  color: var(--vp-c-text-mute, #64748b);
}

/* Modal */
.pl-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 9500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.58);
}

.pl-modal {
  width: min(680px, 100%);
  max-height: 90vh;
  display: grid;
  grid-template-rows: auto 1fr auto;
  border-radius: 0.75rem;
  border: 1px solid var(--vp-c-border, #cbd5e1);
  background: var(--vp-c-bg, #ffffff);
  color: var(--vp-c-text, #1e293b);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.35);
  overflow: hidden;
}

.pl-modal-head,
.pl-modal-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.85rem 1.15rem;
  border-bottom: 1px solid var(--vp-c-border, #e2e8f0);
}

.pl-modal-foot {
  border-bottom: none;
  border-top: 1px solid var(--vp-c-border, #e2e8f0);
  justify-content: flex-end;
  gap: 0.55rem;
}

.pl-modal-head h3 {
  margin: 0;
  font-size: 1.04rem;
}

.pl-modal-body {
  padding: 1rem 1.15rem;
  overflow-y: auto;
  display: grid;
  gap: 0.9rem;
}

.pl-editor-preview {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.8rem;
  border-radius: 0.55rem;
  background: #141414;
}

.pl-editor-preview-card {
  flex: 1;
  border: 2px solid #000000;
  border-radius: 3px;
  overflow: hidden;
  font-size: 0.84rem;
}

@media (max-width: 820px) {
  .pl-studio-body {
    grid-template-columns: 1fr;
  }
  .mc-viewport {
    height: 380px;
  }
}
</style>

<!-- Global styles for Teleported Minecraft Floating Toasts -->
<style>
.mc-toast-stack {
  position: fixed;
  top: 72px;
  right: 16px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.mc-toast-banner {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 300px;
  max-width: min(420px, calc(100vw - 32px));
  padding: 9px 14px 9px 12px;
  background: #212121;
  border: 2px solid #000000;
  border-radius: 4px;
  box-shadow:
    inset 0 0 0 2px #555555,
    inset 0 0 0 4px #181818,
    0 10px 24px rgba(0, 0, 0, 0.55);
  cursor: pointer;
  animation: mc-toast-slide-in 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
}

.mc-toast-banner.is-leaving {
  animation: mc-toast-slide-out 0.3s ease-in forwards;
}

.mc-toast-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  object-fit: contain;
  image-rendering: pixelated;
}

.mc-toast-text {
  min-width: 0;
  display: grid;
  gap: 2px;
  line-height: 1.3;
}

.mc-toast-header {
  font-size: 0.84rem;
  font-weight: 700;
}

.mc-toast-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #ffffff;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@keyframes mc-toast-slide-in {
  from {
    opacity: 0;
    transform: translateX(115%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes mc-toast-slide-out {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(115%);
  }
}
</style>
