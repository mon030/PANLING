<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, useId, watch } from "vue";
import { JOBS } from "../data/equipments.ts";
import { prefs, readTabs, useAdvancedTips } from "../preferences.js";
import McTexture from "./McTexture.vue";
import {
  ARMOR_ELEMENT_PRESETS,
  ARMOR_SLOT_LABELS,
  CUSTOM_TARGET_MATERIAL_OPTIONS,
  ELEMENT_LABELS,
  FISHING_ROD_OPTIONS,
  PLANNING_FOCUS_OPTIONS,
  alongWayName,
  computePlayerCombatProfile,
  computeUpgradeGapPlan,
  evaluateAllFarmingSpots,
  getMaterialMeta,
  getSpotEffectiveMaterialRatePerMin,
  getUpgradeTierLimits,
  type ArmorElementPresetId,
  type ArmorSlot,
  type ElementId,
  type FarmingPaceMode,
  type JobBranch,
  type JobId,
  type MobFaceVisual,
  type PlanningFocus,
  type SimulatedSpotResult,
} from "./materialPlannerEngine.ts";
import type { UpgradeBillItem, UpgradePlanSummary } from "./materialPlannerEngine.ts";
import type { AdvancementDataset } from "./advancementUtils.js";
import { cores, exchangeInputs, runsForOne, type RouteStrategy } from "./materialPlannerRoutes.ts";
import { useMapLink } from "./useMapLink.js";

const STORAGE_KEY = "panling:material-planner:v1";

const uid = useId();
const resolveMapLink = useMapLink();
const advancedTips = useAdvancedTips();

type ActiveTab = "recommend" | "upgrade" | "matrix";
type KindFilter = "all" | "wild" | "dungeon" | "fishing";
type MatrixSortKey = "score" | "custom" | "liquid" | "equiv" | "metal" | "wood" | "water" | "fire" | "earth";

const activeTab = ref<ActiveTab>("recommend");
const showAllRoutes = ref(false);

// 角色与装备状态
const job = ref<JobId>("warrior");
const branch = ref<JobBranch>("burst");
const playerLevel = ref<number>(15);
const weaponTier = ref<1 | 2 | 3 | 4 | 5 | 6>(2);
const armorTier = ref<1 | 2 | 3 | 4 | 5 | 6>(2);
const hasEnchant = ref<boolean>(false);

// 刷怪模拟参数
const durationMinutes = ref<number>(30);
const paceMode = ref<FarmingPaceMode>("patrol");
const includeAreaBoss = ref<boolean>(false);
const lootHead = ref(false);
const earthBonus = ref(false);
const includeAlongWay = ref(false);
const killsPerRun = reactive<Record<string, number>>({});
const channelNames = { base: "基础", alchemy: "炼丹师", honor: "掠夺头饰", earth: "土系套装" };
function setKills(id: string, input: HTMLInputElement) {
  const key = selectedSpotId.value + "/" + id;
  if (input.value === "") {
    delete killsPerRun[key];
    input.value = String(selectedSpotResult.value?.spot.dungeonConfig?.alongWayKills.find(k => k.lootSourceId === id)?.count ?? 0);
    return;
  }
  killsPerRun[key] = Math.min(9999, cleanCount(input.value));
  input.value = String(killsPerRun[key]);
}
const useChestKeys = ref<boolean>(true);
const fishingRodId = ref<string>("fishing_rod0");
const focus = ref<PlanningFocus>("auto");
const kindFilter = ref<KindFilter>("all");
const selectedSpotId = ref<string>("east_temple");

// 换装与自定义材料清单状态
const targetTier = ref<2 | 3 | 4 | 5 | 6>(3);
const includeArmor = ref<boolean>(true);
const selectedArmorSlots = reactive<Record<ArmorSlot, boolean>>({
  head: true,
  chest: true,
  legs: true,
  feet: true,
});
const armorPreset = ref<ArmorElementPresetId>("wood_earth");
const armorElements = reactive<Record<ElementId, number>>({
  metal: 0,
  wood: 2,
  water: 0,
  fire: 0,
  earth: 2,
});
const includeWeapon = ref<boolean>(true);
const weaponEnhanceFrom = ref<0 | 1 | 2 | 3>(0);
const weaponEnhanceLevel = ref<0 | 1 | 2 | 3 | 4>(0);
const enchantLevel = ref<0 | 1 | 2 | 3>(1);
const claimFirstClearCores = ref(false);
const clearedCoreIds = ref<string[]>([]);
const hasFourBlessings = ref(false);
const strategy = ref<RouteStrategy>("safe");
const measurements = reactive<Record<string, number[]>>({});
const measureKey = (id: string) => (paceMode.value === "party" ? "party" : "solo") + "/" + id;
const measuredMinutes = computed(() => {
  const result: Record<string, number> = {};
  for (const [key, samples] of Object.entries(measurements)) {
    const id = key.split("/")[1];
    if (samples.length && key === measureKey(id)) result[id] = samples.reduce((a, b) => a + b, 0) / samples.length;
  }
  return result;
});
const runInput = ref<number | "">("");
watch(selectedSpotId, () => { runInput.value = ""; });
const storageWarning = ref("");
const search = ref("");
const matrixSearch = ref("");
const targets = new Set(CUSTOM_TARGET_MATERIAL_OPTIONS.flatMap(g => g.ids));
const stockIds = new Set([...targets, ...exchangeInputs]);
const cleanCount = (n: unknown) => Number.isFinite(Number(n)) ? Math.max(0, Math.floor(Number(n))) : 0;
const hideCompletedRows = ref<boolean>(false);
const ownedInventory = reactive<Record<string, number>>({});
const extraMaterials = reactive<Record<string, number>>({});

// 手动追加材料表单
const addMatId = ref<string>("salmon");
const addMatCount = ref<number>(10);

// 对比总表状态
const matrixSort = ref<MatrixSortKey>("score");
const matrixInspectItemId = ref<string>("acore4");

// 复制状态反馈
const copyFeedback = ref<string>("");
let copyTimer: ReturnType<typeof setTimeout> | null = null;

function setCopyNotice(msg: string) {
  copyFeedback.value = msg;
  if (copyTimer) clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyFeedback.value = "";
  }, 2200);
}

async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    setCopyNotice(`已复制${label}`);
  } catch {
    setCopyNotice(`复制失败：${text}`);
  }
}

interface StagePreset {
  id: string;
  label: string;
  level: number;
  wTier: 1 | 2 | 3 | 4 | 5 | 6;
  aTier: 1 | 2 | 3 | 4 | 5 | 6;
  enchant: boolean;
  nextTier: 2 | 3 | 4 | 5 | 6;
  pace: FarmingPaceMode;
  rod: string;
}

const STAGE_PRESETS: StagePreset[] = [
  { id: "s1", label: "5级 · 一阶", level: 5, wTier: 1, aTier: 1, enchant: false, nextTier: 2, pace: "patrol", rod: "fishing_rod1" },
  { id: "s2", label: "15级 · 二阶", level: 15, wTier: 2, aTier: 2, enchant: false, nextTier: 3, pace: "patrol", rod: "fishing_rod0" },
  { id: "s3", label: "25级 · 三阶", level: 25, wTier: 3, aTier: 3, enchant: true, nextTier: 4, pace: "patrol", rod: "fishing_rod4" },
  { id: "s4", label: "35级 · 四阶", level: 35, wTier: 4, aTier: 4, enchant: true, nextTier: 5, pace: "party", rod: "fishing_rod5" },
  { id: "s5", label: "42级 · 五阶", level: 42, wTier: 5, aTier: 5, enchant: true, nextTier: 6, pace: "party", rod: "fishing_rod5" },
  { id: "s6", label: "50级 · 六阶", level: 50, wTier: 6, aTier: 6, enchant: true, nextTier: 6, pace: "party", rod: "fishing_rod5" },
];

const QUICK_DURATIONS = [15, 30, 60, 120] as const;

function applyStagePreset(p: StagePreset) {
  playerLevel.value = p.level;
  weaponTier.value = job.value === "alchemist" ? (Math.max(3, p.wTier) as 3 | 4 | 5 | 6) : p.wTier;
  armorTier.value = p.aTier;
  hasEnchant.value = p.enchant;
  targetTier.value = p.nextTier;
  paceMode.value = p.pace;
  fishingRodId.value = p.rod;
  focus.value = "auto";
  const lim = getUpgradeTierLimits(p.nextTier, job.value);
  enchantLevel.value = lim.maxAllowedEnchant as 0 | 1 | 2 | 3;
  weaponEnhanceLevel.value = Math.min(weaponEnhanceLevel.value, lim.maxAllowedWeaponEnhance) as 0 | 1 | 2 | 3 | 4;
  weaponEnhanceFrom.value = 0;
}

function syncPresetFromLevel(lvl: number) {
  if (lvl < 10) applyStagePreset(STAGE_PRESETS[0]);
  else if (lvl < 20) applyStagePreset(STAGE_PRESETS[1]);
  else if (lvl < 30) applyStagePreset(STAGE_PRESETS[2]);
  else if (lvl < 40) applyStagePreset(STAGE_PRESETS[3]);
  else if (lvl < 50) applyStagePreset(STAGE_PRESETS[4]);
  else applyStagePreset(STAGE_PRESETS[5]);
  playerLevel.value = lvl;
}

const mounted = ref(false);
const booleanSettings = { lootHead, earthBonus, includeAlongWay, includeArmor, includeWeapon, hideCompletedRows, hasFourBlessings, showAllRoutes };
const selectSettings = {
  activeTab: [activeTab, ["recommend", "upgrade", "matrix"]],
  strategy: [strategy, ["fast", "safe", "compact"]],
  kindFilter: [kindFilter, ["all", "dungeon", "wild", "fishing"]],
  focus: [focus, PLANNING_FOCUS_OPTIONS.map(o => o.id)],
  matrixSort: [matrixSort, ["score", "liquid", "equiv", "custom", ...Object.keys(ELEMENT_LABELS)]],
  matrixInspectItemId: [matrixInspectItemId, [...targets]],
  armorPreset: [armorPreset, ["custom", ...ARMOR_ELEMENT_PRESETS.map(p => p.id)]],
  weaponEnhanceLevel: [weaponEnhanceLevel, [0, 1, 2, 3, 4]],
  weaponEnhanceFrom: [weaponEnhanceFrom, [0, 1, 2, 3]],
  enchantLevel: [enchantLevel, [0, 1, 2, 3]],
} as const;
const settings = computed(() => ({
  ...Object.fromEntries(Object.entries(booleanSettings).map(([k, v]) => [k, v.value])),
  ...Object.fromEntries(Object.entries(selectSettings).map(([k, [v]]) => [k, v.value])),
  armorElements: { ...armorElements }, clearedCoreIds: clearedCoreIds.value,
  killsPerRun: { ...killsPerRun },
  measurements: { ...measurements }, selectedSpotId: selectedSpotId.value,
}));
function restoreSettings(s: Record<string, any>) {
  for (const [key, target] of Object.entries(booleanSettings))
    if (typeof s[key] === "boolean") target.value = s[key];
  for (const [key, [target, values]] of Object.entries(selectSettings))
    if (values.some(v => v === s[key])) target.value = s[key];
  if (typeof s.selectedSpotId === "string") selectedSpotId.value = s.selectedSpotId;
  if (s.armorPreset === "custom" && s.armorElements) {
    let slots = 4;
    for (const el of Object.keys(armorElements) as ElementId[]) {
      armorElements[el] = Math.min(slots, cleanCount(s.armorElements[el]));
      slots -= armorElements[el];
    }
  }
  if (Array.isArray(s.clearedCoreIds)) clearedCoreIds.value = cores.filter(id => s.clearedCoreIds.includes(id));
  for (const [key, count] of Object.entries(s.killsPerRun ?? {}))
    if (/^dungeon_\w+\/pld:instance\d\/\w+$/.test(key)) killsPerRun[key] = Math.min(9999, cleanCount(count));
  for (const [key, samples] of Object.entries(s.measurements ?? {}))
    if (Array.isArray(samples) && /^(solo|party)\/dungeon_\w+$/.test(key))
      measurements[key] = samples.filter(n => typeof n === "number" && n >= 1 && n <= 720).slice(-10);
}

onMounted(() => {
  const { Jobs } = readTabs();
  const matchedJob = JOBS.find((j) => j.name === Jobs)?.id;
  if (matchedJob) job.value = matchedJob;

  syncPresetFromLevel(prefs.level || 15);

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && typeof saved === "object") {
        if (["warrior", "archer", "alchemist"].includes(saved.job)) job.value = saved.job;
        if (["burst", "sustain"].includes(saved.branch)) branch.value = saved.branch;
        if (Number.isFinite(saved.playerLevel)) {
          playerLevel.value = Math.max(1, Math.min(100, Math.floor(saved.playerLevel)));
        }
        if ([1, 2, 3, 4, 5, 6].includes(saved.weaponTier)) weaponTier.value = saved.weaponTier;
        if ([1, 2, 3, 4, 5, 6].includes(saved.armorTier)) armorTier.value = saved.armorTier;
        if (typeof saved.hasEnchant === "boolean") hasEnchant.value = saved.hasEnchant;
        if (Number.isFinite(saved.durationMinutes)) {
          durationMinutes.value = Math.max(5, Math.min(360, Math.floor(saved.durationMinutes)));
        }
        if (["stand", "patrol", "party"].includes(saved.paceMode)) paceMode.value = saved.paceMode;
        if (typeof saved.includeAreaBoss === "boolean") includeAreaBoss.value = saved.includeAreaBoss;
        if (typeof saved.useChestKeys === "boolean") useChestKeys.value = saved.useChestKeys;
        if (typeof saved.fishingRodId === "string") fishingRodId.value = saved.fishingRodId;
        if ([2, 3, 4, 5, 6].includes(saved.targetTier)) targetTier.value = saved.targetTier;
        if (typeof saved.claimFirstClearCores === "boolean") claimFirstClearCores.value = saved.claimFirstClearCores;
        restoreSettings(saved);
        if (saved.selectedArmorSlots && typeof saved.selectedArmorSlots === "object") {
          for (const s of ["head", "chest", "legs", "feet"] as ArmorSlot[]) {
            if (typeof saved.selectedArmorSlots[s] === "boolean") {
              selectedArmorSlots[s] = saved.selectedArmorSlots[s];
            }
          }
        }
        if (saved.ownedInventory && typeof saved.ownedInventory === "object") {
          for (const [k, v] of Object.entries(saved.ownedInventory)) {
            const num = cleanCount(v);
            if (num > 0 && k !== "__proto__") ownedInventory[k] = num;
          }
        }
        if (saved.extraMaterials && typeof saved.extraMaterials === "object") {
          for (const [k, v] of Object.entries(saved.extraMaterials)) {
            const num = cleanCount(v);
            if (num > 0 && targets.has(k)) extraMaterials[k] = num;
          }
        }
      }
    }
  } catch {
    storageWarning.value = "本地记录无法读取，本次修改仅在当前页面生效。";
    return;
  }
  nextTick(() => { mounted.value = true; });
});

function persistState() {
  if (!mounted.value) return;
  try {
    const cleanOwned: Record<string, number> = {};
    for (const [k, v] of Object.entries(ownedInventory)) {
      const n = Math.max(0, Math.floor(Number(v) || 0));
      if (n > 0) cleanOwned[k] = n;
    }
    const cleanExtra: Record<string, number> = {};
    for (const [k, v] of Object.entries(extraMaterials)) {
      const n = Math.max(0, Math.floor(Number(v) || 0));
      if (n > 0) cleanExtra[k] = n;
    }
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...settings.value,
        job: job.value,
        branch: branch.value,
        playerLevel: playerLevel.value,
        weaponTier: weaponTier.value,
        armorTier: armorTier.value,
        hasEnchant: hasEnchant.value,
        durationMinutes: durationMinutes.value,
        paceMode: paceMode.value,
        includeAreaBoss: includeAreaBoss.value,
        useChestKeys: useChestKeys.value,
        fishingRodId: fishingRodId.value,
        targetTier: targetTier.value,
        claimFirstClearCores: claimFirstClearCores.value,
        selectedArmorSlots: { ...selectedArmorSlots },
        ownedInventory: cleanOwned,
        extraMaterials: cleanExtra,
      }),
    );
  } catch {
    storageWarning.value = "本地存储不可用，刷新后可能丢失本次修改。";
  }
}

watch(
  [
    settings,
    job,
    branch,
    playerLevel,
    weaponTier,
    armorTier,
    hasEnchant,
    durationMinutes,
    paceMode,
    includeAreaBoss,
    useChestKeys,
    fishingRodId,
    targetTier,
    claimFirstClearCores,
    selectedArmorSlots,
    ownedInventory,
    extraMaterials,
  ],
  persistState,
  { deep: true },
);

watch(job, (newJob) => {
  if (newJob === "alchemist" && weaponTier.value < 3) {
    weaponTier.value = 3;
  }
  const lim = getUpgradeTierLimits(targetTier.value, newJob);
  if (weaponEnhanceLevel.value > lim.maxAllowedWeaponEnhance) {
    weaponEnhanceLevel.value = lim.maxAllowedWeaponEnhance as 0 | 1 | 2 | 3 | 4;
  }
  if (weaponEnhanceFrom.value >= lim.maxAllowedWeaponEnhance) {
    weaponEnhanceFrom.value = 0;
  }
});

watch(armorPreset, (presetId) => {
  const found = ARMOR_ELEMENT_PRESETS.find((p) => p.id === presetId);
  if (found) {
    for (const el of ["metal", "wood", "water", "fire", "earth"] as ElementId[]) {
      armorElements[el] = found.counts[el];
    }
  }
});

watch(targetTier, (t) => {
  const lim = getUpgradeTierLimits(t, job.value);
  if (weaponEnhanceLevel.value > lim.maxAllowedWeaponEnhance) {
    weaponEnhanceLevel.value = lim.maxAllowedWeaponEnhance as 0 | 1 | 2 | 3 | 4;
  }
  if (weaponEnhanceFrom.value >= lim.maxAllowedWeaponEnhance) {
    weaponEnhanceFrom.value = 0;
  }
  if (enchantLevel.value > lim.maxAllowedEnchant) {
    enchantLevel.value = lim.maxAllowedEnchant as 0 | 1 | 2 | 3;
  }
});

watch([weaponEnhanceFrom, weaponEnhanceLevel, includeWeapon], () => {
  if (!includeWeapon.value && weaponEnhanceLevel.value < weaponEnhanceFrom.value)
    weaponEnhanceLevel.value = weaponEnhanceFrom.value;
});

const branchOptions = computed(() => {
  if (job.value === "warrior") {
    return [
      { id: "burst" as JobBranch, label: "破军分支" },
      { id: "sustain" as JobBranch, label: "金钟分支" },
    ];
  }
  if (job.value === "archer") {
    return [
      { id: "burst" as JobBranch, label: "狙击（弓）" },
      { id: "sustain" as JobBranch, label: "游侠（弩）" },
    ];
  }
  return [
    { id: "burst" as JobBranch, label: "金阵输出" },
    { id: "sustain" as JobBranch, label: "普阵续航" },
  ];
});

const combatProfile = computed(() =>
  computePlayerCombatProfile({
    job: job.value,
    branch: branch.value,
    playerLevel: playerLevel.value,
    weaponTier: weaponTier.value,
    armorTier: armorTier.value,
    hasEnchant: hasEnchant.value,
  }),
);

const allEvaluatedSpots = computed(() =>
  evaluateAllFarmingSpots(combatProfile.value, {
    durationMinutes: durationMinutes.value,
    paceMode: paceMode.value,
    includeAreaBoss: includeAreaBoss.value,
    fishingRodId: fishingRodId.value,
    useChestKeys: useChestKeys.value,
    hasFourBlessings: hasFourBlessings.value,
    measuredMinutes: measuredMinutes.value,
    lootHead: lootHead.value,
    earthBonus: earthBonus.value,
    includeAlongWay: includeAlongWay.value,
    killsPerRun: { ...killsPerRun },
    focus: focus.value,
  }),
);

const filteredSpots = computed(() => {
  if (kindFilter.value === "all") return allEvaluatedSpots.value;
  return allEvaluatedSpots.value.filter((s) => s.spot.kind === kindFilter.value);
});

watch(
  filteredSpots,
  (list) => {
    if (!list.length) return;
    const cur = list.find((r) => r.spot.id === selectedSpotId.value);
    if (!cur) {
      selectedSpotId.value = list[0].spot.id;
    }
  },
  { immediate: true },
);

watch([job, playerLevel, weaponTier, armorTier, focus], () => {
  if (mounted.value && filteredSpots.value.length > 0) {
    selectedSpotId.value = filteredSpots.value[0].spot.id;
  }
});

const selectedSpotResult = computed<SimulatedSpotResult | null>(
  () =>
    allEvaluatedSpots.value.find((r) => r.spot.id === selectedSpotId.value) ??
    filteredSpots.value[0] ??
    null,
);

const visibleRouteRows = computed(() => {
  const list = filteredSpots.value;
  if (showAllRoutes.value || list.length <= 7) {
    return list.map((item, index) => ({ item, rank: index + 1 }));
  }
  const top = list.slice(0, 7).map((item, index) => ({ item, rank: index + 1 }));
  const selIdx = list.findIndex((r) => r.spot.id === selectedSpotId.value);
  if (selIdx >= 7) {
    top.push({ item: list[selIdx], rank: selIdx + 1 });
  }
  return top;
});

const upgradeLimits = computed(() => getUpgradeTierLimits(targetTier.value, job.value));

const armorPieceSum = computed(() =>
  (["metal", "wood", "water", "fire", "earth"] as ElementId[]).reduce(
    (s, el) => s + Math.max(0, Math.floor(armorElements[el] || 0)),
    0,
  ),
);

function makePlan(stock: Record<string, number>) {
  return computeUpgradeGapPlan(
    combatProfile.value,
    {
      targetTier: targetTier.value,
      includeArmor: includeArmor.value,
      selectedArmorSlots,
      armorElements,
      includeWeapon: includeWeapon.value,
      weaponEnhanceFrom: weaponEnhanceFrom.value,
      weaponEnhanceLevel: weaponEnhanceLevel.value,
      enchantLevel: enchantLevel.value,
      claimFirstClearCores: claimFirstClearCores.value,
      extraMaterials,
      strategy: strategy.value,
      clearedCoreIds: clearedCoreIds.value,
    },
    stock,
    allEvaluatedSpots.value,
    durationMinutes.value,
  );
}
const upgradePlan = computed(() => makePlan(ownedInventory));
const visibleBillRows = computed(() => upgradePlan.value.bill.filter(r =>
  (!hideCompletedRows.value || r.status !== "owned") && r.meta.name.includes(search.value.trim())));
const rawStockIds = computed(() => [...new Set([...exchangeInputs, ...Object.keys(extraMaterials), ...Object.keys(ownedInventory)])]
  .filter(id => stockIds.has(id) && !upgradePlan.value.bill.some(r => r.itemId === id))
  .map(id => getMaterialMeta(id)));

function getElementPerHour(res: SimulatedSpotResult, el: ElementId): number {
  return res.drops.find((d) => d.itemId === el)?.perHourRate ?? 0;
}

function getCustomInspectPerHour(res: SimulatedSpotResult): number {
  const ratePerMin = getSpotEffectiveMaterialRatePerMin(res, matrixInspectItemId.value, durationMinutes.value);
  return ratePerMin * 60;
}

function copperPerHour(res: SimulatedSpotResult): number {
  return getSpotEffectiveMaterialRatePerMin(res, "copper") * 60;
}

const inspectMaterialMeta = computed(() => getMaterialMeta(matrixInspectItemId.value));

const sortedMatrixSpots = computed(() => {
  const list = allEvaluatedSpots.value.filter(s => [s.spot.name, s.spot.shortName, s.spot.regionName, ...s.encounteredMobs.map(m => m.name)]
    .some(name => name.includes(matrixSearch.value.trim())));
  list.sort((a, b) => {
    switch (matrixSort.value) {
      case "custom":
        return getCustomInspectPerHour(b) - getCustomInspectPerHour(a);
      case "liquid":
        return copperPerHour(b) - copperPerHour(a);
      case "equiv":
        return b.valuePerHourCopper - a.valuePerHourCopper;
      case "metal":
      case "wood":
      case "water":
      case "fire":
      case "earth":
        return getElementPerHour(b, matrixSort.value) - getElementPerHour(a, matrixSort.value);
      default:
        return b.compositeScore - a.compositeScore;
    }
  });
  return list;
});

function faceStyle(face: MobFaceVisual) {
  return {
    backgroundImage: `url(${face.tex})`,
    backgroundSize: face.bgSize,
    backgroundPosition: face.bgPos,
  };
}

function faceOverlayStyle(face: MobFaceVisual) {
  if (!face.overlayTex) return undefined;
  return {
    backgroundImage: `url(${face.overlayTex})`,
    backgroundSize: face.overlaySize,
    backgroundPosition: face.overlayPos,
  };
}

function formatCount(n: number): string {
  if (n > 0 && n < 0.01) return "<0.01";
  if (n >= 100) return Math.round(n).toLocaleString("zh-CN");
  if (n >= 10) return (Math.round(n * 10) / 10).toString();
  return (Math.round(n * 100) / 100).toString();
}

function formatCurrencyBreakdown(totalCopper: number): string {
  const c = Math.max(0, Math.round(totalCopper));
  if (c < 100) return `${c} 铜钱`;
  const silver = Math.floor(c / 100);
  const rem = c % 100;
  const gold = Math.floor(rem / 10);
  const cop = rem % 10;
  const parts: string[] = [];
  if (silver > 0) parts.push(`${silver} 银票`);
  if (gold > 0) parts.push(`${gold} 金元宝`);
  if (cop > 0) parts.push(`${cop} 铜`);
  return parts.join(" ");
}

function formatMinutesText(mins: number): string {
  if (mins <= 0) return "—";
  if (mins < 60) return `${mins} 分钟`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h} 小时 ${m} 分` : `${h} 小时`;
}

const detailPanel = ref<HTMLElement | null>(null);
const billPane = ref<HTMLElement | null>(null);
const returnPoint = ref<{ tab: ActiveTab; y: number; top: number; filter: KindFilter; spot: string } | null>(null);
async function jumpToSpotDetail(spotId: string) {
  if (!spotId) return;
  if (activeTab.value !== "recommend") {
    returnPoint.value = { tab: activeTab.value, y: window.scrollY, top: billPane.value?.scrollTop ?? 0, filter: kindFilter.value, spot: selectedSpotId.value };
    kindFilter.value = "all";
  } else returnPoint.value = null;
  selectedSpotId.value = spotId;
  activeTab.value = "recommend";
  await nextTick();
  detailPanel.value?.scrollIntoView({ block: "start" });
  detailPanel.value?.focus({ preventScroll: true });
}
async function backToPlan() {
  const pos = returnPoint.value;
  if (!pos) return;
  returnPoint.value = null;
  activeTab.value = pos.tab;
  kindFilter.value = pos.filter;
  selectedSpotId.value = pos.spot;
  await nextTick();
  if (billPane.value) billPane.value.scrollTop = pos.top;
  window.scrollTo({ top: pos.y, behavior: "instant" });
}

const preview = ref<Record<string, number> | null>(null);
const undoInventory = ref<Record<string, number> | null>(null);
const previewInventory = computed(() => {
  const stock = { ...ownedInventory };
  for (const [id, qty] of Object.entries(preview.value ?? {}))
    stock[id] = (stock[id] || 0) + cleanCount(qty);
  return stock;
});
const previewPlan = computed(() => preview.value ? makePlan(previewInventory.value) : null);
watch([selectedSpotResult, activeTab], () => { preview.value = null; });
function previewYield() {
  const spot = selectedSpotResult.value;
  if (!spot || spot.safety === "locked") return;
  const mins = spot.runMinutes ? Math.floor(durationMinutes.value / spot.runMinutes) * spot.runMinutes : durationMinutes.value;
  const next: Record<string, number> = {};
  for (const drop of spot.drops) {
    if (!stockIds.has(drop.itemId)) continue;
    const qty = Math.floor(drop.perHourRate * mins / 60 + 1e-7);
    next[drop.itemId] = qty;
  }
  preview.value = next;
}
function replaceInventory(next: Record<string, number>) {
  for (const id of Object.keys(ownedInventory)) delete ownedInventory[id];
  for (const [id, n] of Object.entries(next)) if (n > 0) ownedInventory[id] = n;
}
function confirmYield() {
  if (!preview.value) return;
  undoInventory.value = { ...ownedInventory };
  replaceInventory(previewInventory.value);
  preview.value = null;
  setCopyNotice("已按确认数量入库，可撤销");
}
function undoLast() {
  if (undoInventory.value) replaceInventory(undoInventory.value);
  undoInventory.value = null;
}
function clearOwnedInventory() {
  if (!window.confirm("清空全部库存？将同时移除兑换原料，保留目标和路线设置。")) return;
  undoInventory.value = { ...ownedInventory };
  replaceInventory({});
}
function addExtraCustomMaterial() {
  const id = addMatId.value;
  const qty = Math.min(9999, Math.max(1, cleanCount(addMatCount.value)));
  extraMaterials[id] = (extraMaterials[id] ?? 0) + qty;
}
function removeExtraMaterial(id: string) {
  delete extraMaterials[id];
}
function clearExtraMaterials() {
  if (window.confirm("移除所有追加目标？已有库存会保留。"))
    for (const k of Object.keys(extraMaterials)) delete extraMaterials[k];
}

function totalLabel(plan: UpgradePlanSummary) {
  if (!plan.bill.length) return "尚未选择目标";
  if (plan.unavailableCount) return plan.totalEstimatedMinutes
    ? "可刷部分 " + formatMinutesText(plan.totalEstimatedMinutes) : "暂无法估算";
  if (plan.totalEstimatedMinutes) return formatMinutesText(plan.totalEstimatedMinutes);
  return plan.trades.length ? "仅需兑换" : "材料已齐";
}
function rowLabel(row: UpgradeBillItem) {
  switch (row.status) {
    case "locked": return "条件未满足";
    case "unknown": return "暂无法估算";
    case "exchange": return "待兑换";
    case "along": return "沿途获取";
    case "owned": return "—";
    case "first": return "首通 · " + formatMinutesText(row.estimatedMinutes);
    default: return formatMinutesText(row.estimatedMinutes);
  }
}
function exportUpgradeChecklistText() {
  const plan = upgradePlan.value;
  const lines = [
    "【盘灵古域 · " + combatProfile.value.jobName + " Lv." + combatProfile.value.playerLevel + " 材料规划单】",
    "目标 " + targetTier.value + " 阶装备｜" + totalLabel(plan),
  ];
  for (const b of plan.bill.filter(b => b.status !== "owned")) {
    lines.push("- " + b.meta.name + " 需 " + b.required + "，库存 " + b.owned +
      (b.exchangeCredit ? "，可换 " + b.exchangeCredit : "") + "，还差 " + b.deficit +
      " · " + b.recommendedSpotName + " " + rowLabel(b));
  }
  for (const st of plan.steps) lines.push(st.step + ". " + st.title + " " + st.detail);
  copyText(lines.join("\n"), "材料缺口清单");
}

const archiveNotice = ref("");
async function readClears() {
  try {
    const [{ default: data }, store] = await Promise.all([import("../data/advancements.json"), import("./advancementStore.js")]);
    const archive = store.loadAdvancementStateFromStorage(localStorage, data as AdvancementDataset);
    if (archive.corruptReport) throw new Error();
    const race = data.races.find(r => r.id === archive.selectedRace);
    if (!race) {
      archiveNotice.value = "请先在进度与成就页选择种族并保存进度。";
      return;
    }
    const done = archive.completedByRace[race.id];
    const cleared = cores.filter((_, i) => done.includes("pld:instance" + (i + 1) + "/finish"));
    clearedCoreIds.value = [...new Set([...clearedCoreIds.value, ...cleared])];
    archiveNotice.value = race.name + "存档中有 " + cleared.length + " 项通关记录，已排除对应首通奖励。";
  } catch {
    archiveNotice.value = "进度存档不可用，请手动勾选已通关的副本。";
  }
}

function recordTime() {
  const n = Number(runInput.value);
  if (!(n >= 1 && n <= 720)) return;
  const key = measureKey(selectedSpotId.value);
  measurements[key] = [...(measurements[key] ?? []), n].slice(-10);
  runInput.value = "";
}

const keyOdds = computed(() => {
  const s = selectedSpotResult.value;
  if (!s?.runMinutes || !s.chestsEnabled) return null;
  const item = s.drops.find(d => cores.includes(d.itemId));
  if (!item) return null;
  const p = item.perHourRate * s.runMinutes / 60;
  return { name: item.meta.name, chance: Number((p * 100).toFixed(2)), runs: [0.5, 0.9, 0.95].map(c => runsForOne(p, c)) };
});

function onCustomElementInput(el: ElementId, input: HTMLInputElement) {
  const limit = 4 - armorPieceSum.value + armorElements[el];
  const n = cleanCount(input.value);
  if (n > limit) setCopyNotice("防具最多 4 件，请先减少其他五行的件数");
  armorPreset.value = "custom";
  armorElements[el] = Math.min(limit, n);
  if (Number(input.value) !== armorElements[el]) input.value = String(armorElements[el]);
}

function setOwnedCount(itemId: string, input: HTMLInputElement) {
  undoInventory.value = null;
  const n = Math.min(99999999, cleanCount(input.value));
  if (Number(input.value) !== n) input.value = String(n);
  if (n === 0) delete ownedInventory[itemId];
  else ownedInventory[itemId] = n;
}

const focusGroups = computed(() => {
  const map = new Map<string, typeof PLANNING_FOCUS_OPTIONS>();
  for (const opt of PLANNING_FOCUS_OPTIONS) {
    const arr = map.get(opt.group) ?? [];
    arr.push(opt);
    map.set(opt.group, arr);
  }
  return [...map.entries()];
});

const customMaterialGroups = computed(() =>
  CUSTOM_TARGET_MATERIAL_OPTIONS.map((g) => ({
    group: g.group,
    items: g.ids.map((id) => getMaterialMeta(id)),
  })),
);
</script>

<template>
  <div class="pl-planner">
    <div v-if="storageWarning" class="pl-planner__warn-bar" role="alert">{{ storageWarning }}</div>
    <div v-if="copyFeedback" class="pl-planner__toast" role="status">{{ copyFeedback }}</div>

    <!-- 一、角色参数与刷怪时长控制栏 -->
    <section class="pl-planner__config" aria-label="角色参数与模拟时长">
      <div class="pl-planner__config-head">
        <span class="pl-planner__sec-label">角色与模拟参数</span>
        <div class="pl-planner__presets">
          <span class="pl-planner__field-label">常用档位：</span>
          <button
            v-for="sp in STAGE_PRESETS"
            :key="sp.id"
            type="button"
            class="pl-planner__preset-btn"
            :class="{ 'is-active': playerLevel === sp.level && armorTier === sp.aTier }"
            @click="applyStagePreset(sp)"
          >
            {{ sp.label }}
          </button>
        </div>
      </div>

      <div class="pl-planner__config-grid">
        <div class="pl-planner__cell">
          <span class="pl-planner__field-label">职业与分支</span>
          <div class="pl-planner__row">
            <div class="pl-planner__seg">
              <button
                v-for="j in JOBS"
                :key="j.id"
                type="button"
                class="pl-planner__seg-btn"
                :class="{ 'is-active': job === j.id }"
                @click="job = j.id"
              >
                {{ j.name }}
              </button>
            </div>
            <select v-model="branch" class="pl-planner__select" aria-label="职业分支">
              <option v-for="b in branchOptions" :key="b.id" :value="b.id">{{ b.label }}</option>
            </select>
          </div>
        </div>

        <div class="pl-planner__cell">
          <label :for="`${uid}-lvl`" class="pl-planner__field-label">角色等级与现有品阶</label>
          <div class="pl-planner__row">
            <input
              :id="`${uid}-lvl`"
              v-model.number="playerLevel"
              @change="playerLevel = Math.max(1, Math.min(100, cleanCount(playerLevel)))"
              type="number"
              min="1"
              max="100"
              class="pl-planner__input-num"
              title="角色等级"
            />
            <span class="pl-planner__unit">级</span>
            <select v-model.number="weaponTier" class="pl-planner__select" aria-label="现有武器品阶">
              <option v-if="job !== 'alchemist'" :value="1">一阶武器</option>
              <option v-if="job !== 'alchemist'" :value="2">二阶武器</option>
              <option :value="3">{{ job === "alchemist" ? "三阶丹炉" : "三阶武器" }}</option>
              <option :value="4">四阶武器</option>
              <option :value="5">五阶武器</option>
              <option :value="6">六阶武器</option>
            </select>
            <select v-model.number="armorTier" class="pl-planner__select" aria-label="现有防具品阶">
              <option :value="1">一阶防具</option>
              <option :value="2">二阶防具</option>
              <option :value="3">三阶防具</option>
              <option :value="4">四阶防具</option>
              <option :value="5">五阶防具</option>
              <option :value="6">六阶防具</option>
            </select>
            <label class="pl-planner__checkbox">
              <input v-model="hasEnchant" type="checkbox" />
              <span>已附灵</span>
            </label>
          </div>
        </div>

        <div class="pl-planner__cell">
          <label :for="`${uid}-dur`" class="pl-planner__field-label">计划花费时间与刷怪方式</label>
          <div class="pl-planner__row">
            <div class="pl-planner__seg">
              <button
                v-for="d in QUICK_DURATIONS"
                :key="d"
                type="button"
                class="pl-planner__seg-btn"
                :class="{ 'is-active': durationMinutes === d }"
                @click="durationMinutes = d"
              >
                {{ d >= 60 ? `${d / 60}h` : `${d}m` }}
              </button>
            </div>
            <input
              :id="`${uid}-dur`"
              v-model.number="durationMinutes"
              @change="durationMinutes = Math.max(5, Math.min(360, cleanCount(durationMinutes)))"
              type="number"
              min="5"
              max="360"
              step="5"
              class="pl-planner__input-num"
              aria-label="自定义分钟数"
            />
            <span class="pl-planner__unit">分</span>
            <select v-model="paceMode" class="pl-planner__select" aria-label="刷怪范围与组队方式">
              <option value="stand">单人 18 格驻点</option>
              <option value="patrol">单人 36 格巡逻</option>
              <option value="party">组队分点 / 副本</option>
            </select>
          </div>
        </div>
      </div>

      <div class="pl-planner__options">
        <label class="pl-planner__checkbox"><input v-model="lootHead" type="checkbox" />「掠夺的」头饰</label>
        <label class="pl-planner__checkbox"><input v-model="earthBonus" type="checkbox" />土系传说套装效果已激活</label>
        <label class="pl-planner__checkbox"><input v-model="includeAreaBoss" type="checkbox" :disabled="paceMode === 'stand'" />巡逻绕路打首领</label>
        <label class="pl-planner__checkbox"><input v-model="includeAlongWay" type="checkbox" />计入副本沿途掉落</label>
        <label class="pl-planner__checkbox"><input v-model="useChestKeys" type="checkbox" />开启副本宝箱</label>
        <label class="pl-planner__checkbox"><input v-model="hasFourBlessings" type="checkbox" />已集齐四圣兽祝福</label>
      </div>
      <!-- 装备等级未激活提示 -->
      <div v-if="combatProfile.weaponLocked || combatProfile.armorLocked" class="pl-planner__warn-bar">
        <span v-if="combatProfile.weaponLocked">
          {{ weaponTier }} 阶武器需 <strong>{{ combatProfile.weaponLevelReq }} 级</strong>激活属性；
        </span>
        <span v-if="combatProfile.armorLocked">
          {{ armorTier }} 阶防具需 <strong>{{ combatProfile.armorLevelReq }} 级</strong>激活属性；
        </span>
        <span>
          当前 {{ combatProfile.playerLevel }} 级按实际可生效的
          <strong>{{ combatProfile.effectiveWeaponTier }} 阶武器 / {{ combatProfile.effectiveArmorTier }} 阶防具</strong>计算。
        </span>
      </div>

      <!-- 面板基准数值条 -->
      <div class="pl-planner__metrics-strip">
        <dl class="pl-planner__dl">
          <div>
            <dt>基准武器</dt>
            <dd><RouterLink :to="combatProfile.weaponUrl">{{ combatProfile.weaponName }}</RouterLink></dd>
          </div>
          <div>
            <dt>生命上限</dt>
            <dd>{{ combatProfile.maxHealth }}</dd>
          </div>
          <div>
            <dt>物理减伤</dt>
            <dd>{{ combatProfile.physDR10Pct }}%</dd>
          </div>
          <div>
            <dt>单次伤害</dt>
            <dd>{{ combatProfile.singleHitDamage }}</dd>
          </div>
          <div>
            <dt>持续输出</dt>
            <dd>{{ combatProfile.sustainedDps }} / 秒</dd>
          </div>
        </dl>
        <div class="pl-planner__job-summary">{{ combatProfile.jobAdvantageNote }}</div>
      </div>
    </section>

    <!-- 二、主功能导航栏 -->
    <div class="pl-planner__tabbar" role="tablist" aria-label="规划器模块">
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'recommend'"
        class="pl-planner__tab"
        :class="{ 'is-active': activeTab === 'recommend' }"
        @click="returnPoint = null; activeTab = 'recommend'"
      >
        刷点推荐
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'upgrade'"
        class="pl-planner__tab"
        :class="{ 'is-active': activeTab === 'upgrade' }"
        @click="returnPoint = null; activeTab = 'upgrade'"
      >
        材料清单
        <span v-if="upgradePlan.bill.length" class="pl-planner__tab-count">
          {{ upgradePlan.completedItemCount }}/{{ upgradePlan.bill.length }}
        </span>
      </button>
      <button
        type="button"
        role="tab"
        :aria-selected="activeTab === 'matrix'"
        class="pl-planner__tab"
        :class="{ 'is-active': activeTab === 'matrix' }"
        @click="returnPoint = null; activeTab = 'matrix'"
      >
        效率对比
      </button>
    </div>

    <!-- ==================== 模块 1：刷点推荐与限时产出测算 ==================== -->
    <section v-if="activeTab === 'recommend'" class="pl-planner__module">
      <!-- 筛选控制行 -->
      <div class="pl-planner__filter-row">
        <div class="pl-planner__filter-main">
          <label :for="`${uid}-focus`" class="pl-planner__field-label">优先材料</label>
          <select :id="`${uid}-focus`" v-model="focus" class="pl-planner__select pl-planner__select--wide">
            <optgroup v-for="[gName, opts] in focusGroups" :key="gName" :label="gName">
              <option v-for="o in opts" :key="o.id" :value="o.id">{{ o.label }}</option>
            </optgroup>
          </select>
        </div>

        <div class="pl-planner__seg">
          <button
            v-for="[k, label] in [
              ['all', '全部路线'],
              ['wild', '野外刷怪笼'],
              ['dungeon', '副本 / 镇妖塔'],
              ['fishing', '垂钓'],
            ] as const"
            :key="k"
            type="button"
            class="pl-planner__seg-btn"
            :class="{ 'is-active': kindFilter === k }"
            @click="kindFilter = k"
          >
            {{ label }}
          </button>
        </div>


      </div>

      <!-- 路线推荐表（直接展示每处会遇到的怪物图标+名字与核心目标效率） -->
      <div class="pl-planner__box">
        <div class="pl-planner__box-head">
          <strong>推荐路线列表（点击行切换下方详细测算）</strong>
          <span class="pl-planner__muted">按当前等级段、战斗耗时与交通便利度综合排序</span>
        </div>
        <div class="pl-planner__table-wrap">
          <table class="pl-planner__table pl-planner__route-table">
            <thead>
              <tr>
                <th class="col-rank">序</th>
                <th>地点 / 区域</th>
                <th class="is-num">适合等级</th>
                <th>会遇到的怪物</th>
                <th class="is-num">目标效率</th>
                <th class="is-num">{{ durationMinutes }}分频次</th>
                <th>评估</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="{ item, rank } in visibleRouteRows"
                :key="item.spot.id"
                class="pl-planner__route-row"
                :class="{
                  'is-selected': selectedSpotResult?.spot.id === item.spot.id,
                  'is-locked': item.safety === 'locked',
                }"
                tabindex="0"
                role="button"
                :aria-pressed="selectedSpotResult?.spot.id === item.spot.id"
                @click="jumpToSpotDetail(item.spot.id)"
                @keydown.enter.prevent="jumpToSpotDetail(item.spot.id)"
                @keydown.space.prevent="jumpToSpotDetail(item.spot.id)"
              >
                <td class="col-rank">
                  <span class="pl-planner__rank-badge" :class="{ 'is-top': rank <= 2 }">{{ rank }}</span>
                </td>
                <td>
                  <div class="pl-planner__place-cell">
                    <strong>{{ item.spot.shortName }}</strong>
                    <span>{{ item.spot.regionName }}</span>
                  </div>
                </td>
                <td class="is-num">{{ item.spot.recommendedLevel[0] }}～{{ item.spot.recommendedLevel[1] }}</td>
                <td>
                  <div v-if="item.encounteredMobs.length" class="pl-planner__mob-inline-list">
                    <span
                      v-for="m in item.encounteredMobs.slice(0, 3)"
                      :key="m.mobId"
                      class="pl-planner__mob-chip"
                      :class="{ 'is-boss': m.isBoss }"
                      :title="`${m.name}（HP ${m.hp} / 伤 ${m.rawDamageText}）`"
                    >
                      <span class="pl-planner__mob-face pl-planner__mob-face--sm" :style="faceStyle(m.face)">
                        <span
                          v-if="m.face.overlayTex"
                          class="pl-planner__mob-face-ov"
                          :style="faceOverlayStyle(m.face)"
                        />
                      </span>
                      <span class="pl-planner__mob-chip-name">{{ m.name }}</span>
                    </span>
                    <span v-if="item.encounteredMobs.length > 3" class="pl-planner__mob-more">
                      +{{ item.encounteredMobs.length - 3 }}
                    </span>
                  </div>
                  <span v-else class="pl-planner__muted">无战斗（水域垂钓）</span>
                </td>
                <td class="is-num">
                  <strong class="pl-planner__metric-em">{{ item.primaryMetricValue }}</strong>
                  <small class="pl-planner__metric-sub">{{ item.primaryMetricLabel }}</small>
                </td>
                <td class="is-num">{{ formatCount(item.expectedActions) }} {{ item.actionUnit }}</td>
                <td>
                  <span class="pl-planner__status" :class="`is-${item.safety}`">{{ item.safetyLabel }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="filteredSpots.length > 7" class="pl-planner__box-foot">
          <button type="button" class="pl-planner__text-btn" @click="showAllRoutes = !showAllRoutes">
            {{ showAllRoutes ? "收起至前 7 条推荐路线 ▲" : `展开全部 ${filteredSpots.length} 条路线 ▼` }}
          </button>
        </div>
      </div>

      <!-- 选中路线的完整详情工作区 -->
      <div v-if="selectedSpotResult" ref="detailPanel" tabindex="-1" class="pl-planner__detail-panel pl-planner__destination">
        <button v-if="returnPoint" type="button" class="pl-planner__btn pl-planner__back" @click="backToPlan">
          ← 返回{{ returnPoint.tab === "upgrade" ? "材料清单" : "效率对比" }}
        </button>
        <header class="pl-planner__detail-header">
          <div class="pl-planner__detail-title-group">
            <h3>
              {{ selectedSpotResult.spot.name }}
              <code v-if="advancedTips" class="pl-planner__tech-id">{{ selectedSpotResult.spot.id }}</code>
            </h3>
            <p>{{ selectedSpotResult.spot.convenienceNote }}</p>
          </div>
          <div class="pl-planner__detail-btns">
            <button
              type="button"
              class="pl-planner__btn"
              :title="advancedTips ? `点击复制 /tp @s ${selectedSpotResult.spot.coords}` : `点击复制坐标 ${selectedSpotResult.spot.coords}`"
              @click="copyText(advancedTips ? `/tp @s ${selectedSpotResult.spot.coords}` : selectedSpotResult.spot.coords, advancedTips ? ' /tp 指令' : '坐标')"
            >
              {{ advancedTips ? `复制 /tp ${selectedSpotResult.spot.coords}` : `复制坐标 ${selectedSpotResult.spot.coords}` }}
            </button>
            <component
              :is="resolveMapLink(selectedSpotResult.spot.mapUrl, selectedSpotResult.spot.coords).href ? 'a' : 'RouterLink'"
              v-bind="resolveMapLink(selectedSpotResult.spot.mapUrl, selectedSpotResult.spot.coords)"
              class="pl-planner__btn"
            >
              地图定位
            </component>
            <RouterLink :to="selectedSpotResult.spot.mobPageUrl" class="pl-planner__btn">
              区域图鉴
            </RouterLink>
            <button
              type="button"
              class="pl-planner__btn pl-planner__btn--primary"
              :disabled="selectedSpotResult.safety === 'locked'"
              @click="previewYield"
            >
              预览入库
            </button>
          </div>
        </header>

        <section v-if="preview && previewPlan" class="pl-planner__preview">
          <strong>本次入库预览 · {{ durationMinutes }} 分钟</strong>
          <div>仅列清单可用的直接掉落，按整件和完整副本趟数向下取整。请按实际收获修改，兑换原料不会自动消耗。</div>
          <div class="pl-planner__stock">
            <label v-for="(_, id) in preview" :key="id">
              {{ getMaterialMeta(String(id)).name }}
              <input v-model.number="preview[id]" type="number" min="0" class="pl-planner__input-num" />
            </label>
          </div>
          <div class="pl-planner__bill-actions">
            <strong>预计剩余 {{ totalLabel(upgradePlan) }} → {{ totalLabel(previewPlan) }}</strong>
            <button type="button" class="pl-planner__btn pl-planner__btn--primary" :disabled="!Object.values(preview).some(q => cleanCount(q))" @click="confirmYield">确认实际入库</button>
            <button type="button" class="pl-planner__btn" @click="preview = null">取消</button>
          </div>
        </section>
        <div v-if="undoInventory" class="pl-planner__bill-actions">
          <button type="button" class="pl-planner__btn" @click="undoLast">撤销库存变动</button>
        </div>
        <div v-if="selectedSpotResult.runMinutes && selectedSpotResult.safety !== 'locked'" class="pl-planner__first">
          <label>实测单趟
            <input type="number" min="1" max="720" step="0.1" class="pl-planner__input-num"
              v-model.number="runInput" placeholder="分钟" @keydown.enter.prevent="recordTime" />
          </label>
          <button type="button" class="pl-planner__btn" :disabled="!runInput || runInput < 1 || runInput > 720" @click="recordTime">记录用时</button>
          <span>本次可完成 {{ Math.floor(durationMinutes / selectedSpotResult.runMinutes) }} 趟</span>
          <div v-if="measuredMinutes[selectedSpotId]">
            {{ paceMode === "party" ? "组队" : "单人" }}近 {{ measurements[measureKey(selectedSpotId)].length }} 趟平均
            {{ measuredMinutes[selectedSpotId].toFixed(1) }} 分钟（{{ measurements[measureKey(selectedSpotId)].join("、") }}）
            <button type="button" class="pl-planner__btn" @click="delete measurements[measureKey(selectedSpotId)]">恢复估算</button>
          </div>
          <div v-if="keyOdds">金宝箱单次获得{{ keyOdds.name }}的概率为 {{ keyOdds.chance }}%。至少获得 1 件的概率达到 50%、90%、95% 分别需开 {{ keyOdds.runs.join("、") }} 箱，不含首通奖励。</div>
        </div>
        <!-- 垂钓模式钓竿选择 -->
        <div v-if="selectedSpotResult.spot.kind === 'fishing'" class="pl-planner__subbar">
          <span class="pl-planner__field-label">钓竿只影响估算速度，单竿宝藏概率为 5%</span>
          <div class="pl-planner__seg">
            <button
              v-for="r in FISHING_ROD_OPTIONS"
              :key="r.id"
              type="button"
              class="pl-planner__seg-btn"
              :class="{ 'is-active': fishingRodId === r.id }"
              @click="fishingRodId = r.id"
            >
              {{ r.name }}
            </button>
          </div>
        </div>

        <details v-if="selectedSpotResult.spot.dungeonConfig?.alongWayKills.length" class="pl-planner__materials">
          <summary>沿途掉落 · {{ includeAlongWay ? "已按估计击杀数计入" : "未计入" }}</summary>
          <label class="pl-planner__checkbox"><input type="checkbox" v-model="includeAlongWay" />计入副本沿途掉落（所有副本）</label>
          <div>每趟击杀数随打法而变。请按本人实际拾取的份额填写，填 0 可排除该怪物。通关和开箱单独计算。</div>
          <div v-if="includeAlongWay" class="pl-planner__stock">
            <label v-for="kill in selectedSpotResult.spot.dungeonConfig.alongWayKills" :key="kill.lootSourceId">
              {{ alongWayName(kill.lootSourceId) }}
              <input type="number" class="pl-planner__input-num" min="0" max="9999"
                :value="killsPerRun[selectedSpotId + '/' + kill.lootSourceId] ?? kill.count"
                @change="setKills(kill.lootSourceId, $event.target as HTMLInputElement)" />
            </label>
          </div>
        </details>
        <details v-if="selectedSpotResult.origins.length" class="pl-planner__materials" :key="selectedSpotId">
          <summary>掉落概率与产出来源 · {{ selectedSpotResult.origins.length }} 项</summary>
          <div>概率表示单次至少获得 1 件的机会。均值包含空手的次数，乘以预计次数即为该项产出。各加成独立列出。</div>
          <details v-for="origin in selectedSpotResult.origins" :key="origin.name" class="pl-planner__origin">
            <summary>
              {{ origin.name }}
              <code v-if="advancedTips && origin.sourceId" class="pl-planner__tech-id">{{ origin.sourceId }}</code>
              · 预计 {{ formatCount(origin.actions) }} {{ origin.unit }}
            </summary>
            <div class="pl-planner__roll"><span>物品</span><span>概率</span><span>单次均值</span><span>预计产出</span></div>
            <div v-for="[id, channel, prob, mean, lo, hi] of origin.rolls" :key="id + channel" class="pl-planner__roll">
              <span>{{ getMaterialMeta(id).name }}<small v-if="hi > 1"> ×{{ lo === hi ? hi : lo + '～' + hi }}</small>
                <small v-if="channel !== 'base'"> · {{ channelNames[channel] }}</small>
                <small v-if="id === 'bird_tear'">（关卡道具，不计入）</small>
                <code v-if="advancedTips" class="pl-planner__tech-id">{{ id }}</code>
              </span>
              <span>{{ Number((prob * 100).toFixed(3)) }}%</span>
              <span>{{ Number(mean.toPrecision(4)) }}</span>
              <span>{{ formatCount(mean * origin.actions) }}</span>
            </div>
          </details>
        </details>

        <!-- 4 栏关键指标摘要表 -->
        <div class="pl-planner__summary-grid">
          <div class="pl-planner__summary-item">
            <span class="pl-planner__summary-k">{{ durationMinutes }} 分钟预计进度</span>
            <strong class="pl-planner__summary-v">
              {{ formatCount(selectedSpotResult.expectedActions) }} {{ selectedSpotResult.actionUnit }}{{ selectedSpotResult.runMinutes ? "（均值）" : "" }}
            </strong>
            <span class="pl-planner__summary-s">
              折合 {{ formatCount(selectedSpotResult.actionsPerHour) }} {{ selectedSpotResult.actionUnit }} / 小时
            </span>
          </div>
          <div class="pl-planner__summary-item">
            <span class="pl-planner__summary-k">{{ selectedSpotResult.primaryMetricLabel }}</span>
            <strong class="pl-planner__summary-v">{{ selectedSpotResult.primaryMetricValue }}</strong>
            <span class="pl-planner__summary-s">含直接掉落与任务物兑换</span>
          </div>
          <div class="pl-planner__summary-item">
            <span class="pl-planner__summary-k">货币与杂物直接变现</span>
            <strong class="pl-planner__summary-v">
              {{ formatCurrencyBreakdown(selectedSpotResult.liquidCopperTotal) }}
            </strong>
            <span class="pl-planner__summary-s">钱庄通兑合 {{ selectedSpotResult.liquidCopperTotal }} 铜钱</span>
          </div>
          <div class="pl-planner__summary-item">
            <span class="pl-planner__summary-k">强度评估</span>
            <strong class="pl-planner__summary-v">{{ selectedSpotResult.safetyLabel }}</strong>
            <span class="pl-planner__summary-s">{{ selectedSpotResult.safetyDetail }}</span>
          </div>
        </div>

        <!-- 行前准备清单 & 打法要点（双行正式说明表） -->
        <div class="pl-planner__info-table">
          <div class="pl-planner__info-row">
            <span class="pl-planner__info-k">行前准备</span>
            <span class="pl-planner__info-v">{{ selectedSpotResult.spot.prepChecklist }}</span>
          </div>
          <div class="pl-planner__info-row">
            <span class="pl-planner__info-k">打法与机制</span>
            <span class="pl-planner__info-v">
              {{ selectedSpotResult.spot.tacticsNote }}
              <strong v-if="selectedSpotResult.spot.dungeonConfig?.firstClearBonusNote" class="pl-planner__inline-em">
                （{{ selectedSpotResult.spot.dungeonConfig.firstClearBonusNote }}）
              </strong>
            </span>
          </div>
          <div v-if="selectedSpotResult.spot.kind === 'wild'" class="pl-planner__info-row">
            <span class="pl-planner__info-k">刷怪笼判定</span>
            <span class="pl-planner__info-v pl-planner__muted">
              18 格内 {{ selectedSpotResult.standCount }} 处，36 格内 {{ selectedSpotResult.patrolCount }} 处。当前计入 {{ selectedSpotResult.activeSpawnersCount }} 处，{{
                selectedSpotResult.spawnerBottlenecked
                  ? "预计已达刷新上限"
                  : "受当前输出与走位间隔限制，未达刷怪笼上限"
              }}
            </span>
          </div>
        </div>

        <!-- 会遇到的怪物及实战测算表（怪物像素图标 + 名字 + 血甲 + 折后受击 + 击杀次数） -->
        <div v-if="selectedSpotResult.encounteredMobs.length" class="pl-planner__subbox">
          <div class="pl-planner__subbox-title">
            <span>会遇到的怪物与实战测算（共 {{ selectedSpotResult.encounteredMobs.length }} 种）</span>
            <span class="pl-planner__muted">点击怪物名称可跳转对应怪物图鉴查看 3D 模型与刷怪笼坐标</span>
          </div>
          <div class="pl-planner__table-wrap">
            <table class="pl-planner__table">
              <thead>
                <tr>
                  <th>怪物（图标 / 名称）</th>
                  <th>分布 / 定位</th>
                  <th class="is-num">生命 / 护甲</th>
                  <th class="is-num">原伤（折后受击）</th>
                  <th class="is-num">预计击杀</th>
                  <th>特性与机制</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="mob in selectedSpotResult.encounteredMobs" :key="mob.mobId">
                  <td>
                    <div class="pl-planner__mob-cell">
                      <span class="pl-planner__mob-face" :style="faceStyle(mob.face)">
                        <span
                          v-if="mob.face.overlayTex"
                          class="pl-planner__mob-face-ov"
                          :style="faceOverlayStyle(mob.face)"
                        />
                      </span>
                      <RouterLink :to="mob.bestiaryUrl" class="pl-planner__mob-link">
                        {{ mob.name }}
                      </RouterLink>
                      <span v-if="mob.isBoss" class="pl-planner__boss-tag">首领</span>
                    </div>
                  </td>
                  <td class="pl-planner__muted">{{ mob.spawnNote }}</td>
                  <td class="is-num" data-label="生命 / 护甲">
                    <strong>{{ mob.hp }}</strong>
                    <span v-if="mob.armor > 0" class="pl-planner__muted"> / 甲 {{ mob.armor }}</span>
                  </td>
                  <td class="is-num" data-label="原伤（折后受击）">
                    <span>{{ mob.rawDamageText }}</span>
                    <span
                      v-if="mob.estTakenDamage !== null"
                      class="pl-planner__taken"
                      :class="{ 'is-danger': mob.highThreat }"
                    >
                      （掉 {{ mob.estTakenDamage }} 血）
                    </span>
                  </td>
                  <td class="is-num" data-label="预计击杀">
                    <template v-if="mob.isBoss || mob.hp >= 200">
                      约 {{ mob.estKillSec }} 秒
                    </template>
                    <template v-else>
                      约 {{ mob.estHitsToKill }} 下（{{ mob.estKillSec }}s）
                    </template>
                  </td>
                  <td>
                    <div v-if="mob.traits.length" class="pl-planner__trait-list">
                      <span
                        v-for="(tr, ti) in mob.traits.slice(0, 4)"
                        :key="ti"
                        class="pl-planner__trait"
                        :class="`is-${tr.tone}`"
                      >
                        {{ tr.label }}
                      </span>
                    </div>
                    <span v-else class="pl-planner__muted">常规近战</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- NPC 兑换与元素精炼折算表 -->
        <div v-if="selectedSpotResult.conversions.length" class="pl-planner__subbox">
          <div class="pl-planner__subbox-title">
            <span>{{ durationMinutes }} 分钟产出可兑换 / 精炼折算</span>
            <span class="pl-planner__muted">单项均值，同一批原料只能选择一种用途</span>
          </div>
          <div class="pl-planner__table-wrap">
            <table class="pl-planner__table">
              <thead>
                <tr>
                  <th>兑换产物</th>
                  <th class="is-num">预计可换数量</th>
                  <th>消耗原料与比例</th>
                  <th>办理 NPC 与其他可选兑换</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="cv in selectedSpotResult.conversions" :key="cv.key">
                  <td>
                    <div class="pl-planner__item-cell">
                      <McTexture :src="cv.toMeta.icon" :alt="cv.toMeta.name" class="pl-planner__icon-sm" />
                      <RouterLink :to="cv.toMeta.url"><strong>{{ cv.toMeta.name }}</strong></RouterLink>
                    </div>
                  </td>
                  <td class="is-num" data-label="预计可换"><strong>{{ formatCount(cv.convertedCount) }}</strong></td>
                  <td data-label="消耗原料">{{ cv.fromText }}</td>
                  <td class="pl-planner__muted">
                    <RouterLink :to="cv.npcUrl">{{ cv.npcName }}</RouterLink>
                    <span v-if="cv.remainderText">｜{{ cv.remainderText }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- 直接掉落完整明细表 -->
        <div class="pl-planner__subbox">
          <div class="pl-planner__subbox-title">
            <span>{{ durationMinutes }} 分钟预计直接产出明细（{{ selectedSpotResult.drops.length }} 项）</span>
          </div>
          <div class="pl-planner__table-wrap">
            <table class="pl-planner__table">
              <thead>
                <tr>
                  <th>材料名称</th>
                  <th class="is-num">{{ durationMinutes }} 分钟预计</th>
                  <th class="is-num">每小时速率</th>
                  <th>用途或商人收购价</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="d in selectedSpotResult.drops" :key="d.itemId">
                  <td>
                    <div class="pl-planner__item-cell">
                      <McTexture :src="d.meta.icon" :alt="d.meta.name" class="pl-planner__icon-sm" />
                      <RouterLink :to="d.meta.url">{{ d.meta.name }}</RouterLink>
                      <span v-if="d.alchemistBonusCount > 0" class="pl-planner__alch-badge">
                        炼丹师 +{{ formatCount(d.alchemistBonusCount) }}
                      </span>
                      <span v-if="d.equipmentBonusCount" class="pl-planner__alch-badge">装备 +{{ formatCount(d.equipmentBonusCount) }}</span>
                    </div>
                  </td>
                  <td class="is-num" :data-label="durationMinutes + ' 分钟预计'"><strong>{{ formatCount(d.expectedCount) }}</strong></td>
                  <td class="is-num" data-label="每小时速率">{{ formatCount(d.perHourRate) }}</td>
                  <td class="pl-planner__muted">
                    <template v-if="d.meta.category === 'junk' && d.meta.sellCopper > 0">
                      收购价 {{ d.meta.sellCopper }} 铜/个（共约 {{ Math.round(d.expectedCount * d.meta.sellCopper) }} 铜）
                    </template>
                    <template v-else-if="d.meta.category === 'currency'">
                      合 {{ Math.round(d.expectedCount * d.meta.sellCopper) }} 铜钱
                    </template>
                    <template v-else-if="d.meta.category === 'element'">
                      5:1 换精炼元素约 {{ formatCount(d.expectedCount / 5) }} 个
                    </template>
                    <template v-else-if="d.meta.category === 'task'">
                      区域任务交付物，换取原核、矿锭或药引
                    </template>
                    <template v-else-if="d.meta.category === 'token'">
                      六阶七星防具/传说武器材料，或找旅行收藏家兑换
                    </template>
                    <template v-else-if="d.meta.category === 'core'">
                      防具锻核或武器雏形核心材料
                    </template>
                    <template v-else-if="d.itemId === 'enchant_stone_t3_any'">敲碎每枚可返还 16 个碎片</template>
                    <template v-else-if="d.meta.category === 'enchant'">
                      4 / 16 / 64 枚分别换壹 / 贰 / 叁级附灵石
                    </template>
                    <template v-else>炼丹药材或战斗消耗品</template>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== 模块 2：装备进阶与自定义材料缺口表 ==================== -->
    <section v-else-if="activeTab === 'upgrade'" class="pl-planner__detail-panel">
      <div class="pl-planner__upgrade-controls">
        <!-- 第一排：目标阶位、防具、武器、强化差额、附灵 -->
        <div class="pl-planner__row pl-planner__row--wrap">
          <div class="pl-planner__inline-group">
            <span class="pl-planner__field-label">目标品阶</span>
            <div class="pl-planner__seg">
              <button
                v-for="t in [2, 3, 4, 5, 6] as const"
                :key="t"
                type="button"
                class="pl-planner__seg-btn"
                :class="{ 'is-active': targetTier === t }"
                @click="targetTier = t"
              >
                {{ t === 6 ? "六阶" : `${t}阶` }}
              </button>
            </div>
          </div>

          <label class="pl-planner__checkbox">
            <input v-model="includeArmor" type="checkbox" />
            <span>防具升阶</span>
          </label>

          <label class="pl-planner__checkbox">
            <input v-model="includeWeapon" type="checkbox" />
            <span>
              新做武器
              <small v-if="job === 'alchemist' && targetTier <= 3">（三阶沿用初始丹炉）</small>
            </span>
          </label>

          <div class="pl-planner__inline-group">
            <span class="pl-planner__field-label">武器强化</span>
            <template v-if="!includeWeapon && upgradeLimits.maxAllowedWeaponEnhance > 0">
              <select
                v-model.number="weaponEnhanceFrom"
                class="pl-planner__select"
                aria-label="当前已有锻数"
              >
                <option :value="0">现 0 锻</option>
                <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 2" :value="1">现 1 锻</option>
                <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 3" :value="2">现 2 锻</option>
                <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 4" :value="3">现 3 锻</option>
              </select>
              <span class="pl-planner__muted">→</span>
            </template>
            <select
              v-model.number="weaponEnhanceLevel"
              class="pl-planner__select"
              :disabled="upgradeLimits.maxAllowedWeaponEnhance === 0"
              aria-label="目标强化锻数"
            >
              <option :value="0">0 锻</option>
              <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 1" :value="1">1 锻</option>
              <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 2" :value="2">2 锻</option>
              <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 3" :value="3">3 锻</option>
              <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 4" :value="4">4 锻</option>
            </select>
          </div>

          <div class="pl-planner__inline-group">
            <span class="pl-planner__field-label">附灵</span>
            <select
              v-model.number="enchantLevel"
              class="pl-planner__select"
              :disabled="upgradeLimits.maxAllowedEnchant === 0"
              aria-label="全身附灵等级"
            >
              <option :value="0">不计</option>
              <option v-if="upgradeLimits.maxAllowedEnchant >= 1" :value="1">壹级（4碎片/件）</option>
              <option v-if="upgradeLimits.maxAllowedEnchant >= 2" :value="2">贰级（16碎片/件）</option>
              <option v-if="upgradeLimits.maxAllowedEnchant >= 3" :value="3">叁级（64碎片/件）</option>
            </select>
          </div>
        </div>

        <!-- 第二排：二~五阶五行件数配比 或 六阶七星分部位勾选 -->
        <div v-if="includeArmor && targetTier < 6" class="pl-planner__row pl-planner__row--wrap">
          <div class="pl-planner__inline-group">
            <span class="pl-planner__field-label">防具五行分配</span>
            <select v-model="armorPreset" class="pl-planner__select" aria-label="防具五行套装预设">
              <option v-for="p in ARMOR_ELEMENT_PRESETS" :key="p.id" :value="p.id">{{ p.label }}</option>
              <option value="custom">自定义件数</option>
            </select>
          </div>
          <div class="pl-planner__el-counts">
            <label v-for="el in ['metal', 'wood', 'water', 'fire', 'earth'] as ElementId[]" :key="el">
              <span>{{ ELEMENT_LABELS[el] }}</span>
              <input
                :value="armorElements[el]"
                type="number"
                min="0"
                max="4"
                class="pl-planner__input-num pl-planner__input-num--xs"
                @input="onCustomElementInput(el, $event.target as HTMLInputElement)"
              />
            </label>
            <span class="pl-planner__piece-total" :class="{ 'is-warn': armorPieceSum === 0 }">
              {{ armorPieceSum }} / 4 件
            </span>
          </div>
        </div>

        <div v-else-if="includeArmor && targetTier === 6" class="pl-planner__row pl-planner__row--wrap">
          <span class="pl-planner__field-label">计划锻造的七星防具部位：</span>
          <label
            v-for="slot in ['head', 'chest', 'legs', 'feet'] as ArmorSlot[]"
            :key="slot"
            class="pl-planner__checkbox"
          >
            <input v-model="selectedArmorSlots[slot]" type="checkbox" />
            <span>{{ ARMOR_SLOT_LABELS[slot] }}</span>
          </label>
        </div>
        <div v-if="targetTier === 6 || cores.some(id => extraMaterials[id])" class="pl-planner__first">
          <label class="pl-planner__checkbox">
            <input v-model="claimFirstClearCores" type="checkbox" />
            计划领取首通奖励（计入通关时间）
          </label>
          <template v-if="claimFirstClearCores">
            <div class="pl-planner__bill-actions">
              <span>已通关，不再领取</span>
              <label v-for="(id, i) in cores" :key="id" class="pl-planner__checkbox">
                <input v-model="clearedCoreIds" type="checkbox" :value="id" />
                {{ ["始皇陵", "火焰魔王", "正塔", "哭声山谷", "圣山"][i] }}
              </label>
              <button class="pl-planner__btn" type="button" title="仅追加当前存档已完成的副本，不会修改存档" @click="readClears">从进度页读取通关记录</button>
            </div>
            <span role="status">{{ archiveNotice }}</span>
          </template>
        </div>

        <!-- 第三排：手动追加任意材料目标（生鲑鱼/洗炼信物/药引等） -->
        <div class="pl-planner__row pl-planner__row--wrap pl-planner__add-bar">
          <span class="pl-planner__field-label">追加额外材料目标：</span>
          <select v-model="addMatId" class="pl-planner__select" aria-label="选择要追加的材料">
            <optgroup v-for="g in customMaterialGroups" :key="g.group" :label="g.group">
              <option v-for="it in g.items" :key="it.id" :value="it.id">{{ it.name }}</option>
            </optgroup>
          </select>
          <input
            v-model.number="addMatCount"
              @change="addMatCount = Math.max(1, Math.min(9999, cleanCount(addMatCount)))"
            type="number"
            min="1"
            max="9999"
            class="pl-planner__input-num"
            aria-label="追加数量"
          />
          <button type="button" class="pl-planner__btn" @click="addExtraCustomMaterial">+ 加入清单</button>
          <button
            v-if="Object.keys(extraMaterials).length > 0"
            type="button"
            class="pl-planner__btn"
            @click="clearExtraMaterials"
          >
            清除追加项
          </button>
        </div>
        <div v-if="Object.keys(extraMaterials).length" class="pl-planner__bill-actions">
          <button v-for="(qty, id) of extraMaterials" :key="id" type="button" class="pl-planner__link-btn"
            :aria-label="'移除追加的' + getMaterialMeta(String(id)).name" @click="removeExtraMaterial(String(id))">
            {{ getMaterialMeta(String(id)).name }} +{{ qty }} ×
          </button>
        </div>
        <details class="pl-planner__materials">
          <summary>兑换原料与其他库存（精炼元素、信物、货币等）</summary>
          <div>清单内的材料直接在下表填写。优先预留锻造及追加目标所需的信物，余额按整组兑换。</div>
          <div>叁级附灵石只填写愿意敲碎的数量。每枚返还 16 个碎片。</div>
          <div class="pl-planner__stock">
            <label v-for="it in rawStockIds" :key="it.id">{{ it.name }}
              <input type="number" min="0" class="pl-planner__input-num" :value="ownedInventory[it.id] ?? 0"
                @input="setOwnedCount(it.id, $event.target as HTMLInputElement)" />
            </label>
          </div>
        </details>
        <div class="pl-planner__bill-actions">
          <strong>路线偏好</strong>
          <div class="pl-planner__seg">
            <button v-for="[id, label] in [['safe','稳妥优先'],['fast','省时优先'],['compact','少换地点']] as const"
              :key="id" type="button" class="pl-planner__seg-btn" :aria-pressed="strategy === id"
              :class="{ 'is-active': strategy === id }" @click="strategy = id">{{ label }}</button>
          </div>
          <span class="pl-planner__muted">{{ strategy === 'safe' ? '优先选择难度较低的地点' : strategy === 'fast' ? '按用时和沿途掉落选点' : '优先在已选地点继续刷取' }}</span>
        </div>
      </div>

      <!-- 统计与操作栏 -->
      <div class="pl-planner__bill-toolbar">
        <div class="pl-planner__bill-summary" aria-live="polite">
          <strong>{{ totalLabel(upgradePlan) }}</strong>
          <span>锻造费用 {{ upgradePlan.currencyFeeNote }}</span>
          <span v-if="upgradePlan.unavailableCount" class="pl-planner__deficit" role="status">另有 {{ upgradePlan.unavailableCount }} 项未计时，请检查等级、祝福和宝箱设置。</span>
        </div>
        <div class="pl-planner__bill-actions">
          <label class="pl-planner__checkbox">
            <input v-model="hideCompletedRows" type="checkbox" />
            <span>只看未齐</span>
          </label>
          <input v-model="search" type="search" class="pl-planner__select pl-planner__search" placeholder="搜索清单" aria-label="搜索清单" />
          <button type="button" class="pl-planner__btn" :disabled="!upgradePlan.bill.length" @click="exportUpgradeChecklistText">
            复制文本清单
          </button>
          <button v-if="undoInventory" type="button" class="pl-planner__btn" @click="undoLast">撤销库存变动</button>
          <button type="button" class="pl-planner__btn" :disabled="!Object.keys(ownedInventory).length" @click="clearOwnedInventory">
            清空已填库存
          </button>
        </div>
      </div>

      <div class="pl-planner__progress" v-if="upgradePlan.bill.length">
        <progress :value="upgradePlan.completedItemCount" :max="upgradePlan.bill.length" aria-label="库存已齐材料"></progress>
        <span>库存已齐 {{ upgradePlan.completedItemCount }} / {{ upgradePlan.bill.length }} 项</span>
      </div>
      <div ref="billPane" class="pl-planner__table-wrap pl-planner__bill">
        <table class="pl-planner__table">
          <thead>
            <tr>
              <th>材料名称</th>
              <th class="is-num">总需求</th>
              <th class="is-num">已有库存</th>
              <th class="is-num">待刷</th>
              <th>推荐刷点</th>
              <th class="is-num">追加用时</th>
              <th>用途说明</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="visibleBillRows.length === 0">
              <td colspan="7" class="pl-planner__empty-cell">{{ search ? "没有匹配的材料。" : upgradePlan.bill.length ? "库存已齐。" : "选择装备或追加材料后开始规划。" }}</td>
            </tr>
            <tr v-for="row in visibleBillRows" :key="row.itemId" :class="{ 'is-done': row.status === 'owned' }">
              <td>
                <div class="pl-planner__item-cell">
                  <McTexture :src="row.meta.icon" :alt="row.meta.name" class="pl-planner__icon-sm" />
                  <RouterLink :to="row.meta.url">{{ row.meta.name }}</RouterLink>
                  <small v-if="row.exchangeCredit" class="pl-planner__credit">可换 {{ row.exchangeCredit }}</small>
                </div>
              </td>
              <td class="is-num"><strong>{{ row.required }}</strong></td>
              <td class="is-num">
                <input
                  :value="ownedInventory[row.itemId] ?? 0"
                  type="number"
                  min="0"
                  max="99999999"
                  class="pl-planner__input-num"
                  :aria-label="`已有的${row.meta.name}`"
                  @input="setOwnedCount(row.itemId, $event.target as HTMLInputElement)"
                />
              </td>
              <td class="is-num">
                <span v-if="row.status === 'owned'" class="pl-planner__status is-easy">已齐</span>
                <strong v-else class="pl-planner__deficit">{{ row.deficit || "—" }}</strong>
              </td>
              <td>
                <button
                  v-if="row.recommendedSpotId && row.deficit > 0"
                  type="button"
                  class="pl-planner__link-btn"
                  @click="jumpToSpotDetail(row.recommendedSpotId)"
                >
                  {{ row.recommendedSpotName }}
                </button>
                <span v-else class="pl-planner__muted">{{ row.recommendedSpotName }}</span>
              </td>
              <td class="is-num" :class="{ 'pl-planner__deficit': ['unknown', 'locked'].includes(row.status) }">{{ rowLabel(row) }}</td>
              <td class="pl-planner__muted">{{ row.usageNote }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 刷取与锻造顺序表 -->
      <div v-if="upgradePlan.steps.length" class="pl-planner__subbox">
        <div class="pl-planner__subbox-title">
          <span>刷取与兑换顺序</span>
        </div>
        <ol class="pl-planner__steps">
          <li v-for="st in upgradePlan.steps" :key="st.step">
            <div class="pl-planner__bill-actions">
              <button v-if="st.spotId" type="button" class="pl-planner__link-btn" @click="jumpToSpotDetail(st.spotId)">{{ st.title }}</button>
              <strong v-else>{{ st.title }}</strong>
              <strong v-if="st.estimatedMinutes">{{ formatMinutesText(st.estimatedMinutes) }}</strong>
              <RouterLink :to="st.spotOrNpcUrl">{{ st.spotId ? "查看地图" : "查看 NPC" }}</RouterLink>
            </div>
            <template v-if="st.title === '材料兑换'">
              <div v-for="(trade, i) in upgradePlan.trades" :key="i">
                <RouterLink :to="trade.url">{{ trade.npc }}</RouterLink> · {{ trade.detail }}
              </div>
            </template>
            <div v-else>{{ st.detail }}</div>
          </li>
        </ol>
      </div>
    </section>

    <!-- ==================== 模块 3：全大陆 20 路线效率总表 ==================== -->
    <section v-else class="pl-planner__detail-panel">
      <div class="pl-planner__matrix-bar">
        <input v-model="matrixSearch" type="search" class="pl-planner__select" placeholder="搜索路线、区域或怪物" aria-label="搜索路线、区域或怪物" />
        <div class="pl-planner__inline-group">
          <span class="pl-planner__field-label">单项材料查表：</span>
          <select
            v-model="matrixInspectItemId" aria-description="单项长期平均产出"
            class="pl-planner__select"
            aria-label="在总表中查询特定材料每小时产量"
            @change="matrixSort = 'custom'"
          >
            <optgroup v-for="g in customMaterialGroups.filter(group => !group.items.some(it => it.id.startsWith('ar')))" :key="g.group" :label="g.group">
              <option v-for="it in g.items" :key="it.id" :value="it.id">{{ it.name }}（含兑换折算）</option>
            </optgroup>
          </select>
        </div>

        <div class="pl-planner__seg">
          <button
            v-for="[k, label] in [
              ['score', '阶段排序'],
              ['custom', inspectMaterialMeta.name],
              ['liquid', '变现铜/时'],
              ['equiv', '总折算/时'],
              ['metal', '金'],
              ['wood', '木'],
              ['water', '水'],
              ['fire', '火'],
              ['earth', '土'],
            ] as const"
            :key="k"
            type="button"
            class="pl-planner__seg-btn"
            :class="{ 'is-active': matrixSort === k }"
            @click="matrixSort = k"
          >
            {{ label }}
          </button>
        </div>
      </div>

      <div class="pl-planner__table-wrap pl-planner__matrix">
        <table class="pl-planner__table">
          <thead>
            <tr>
              <th>路线名称</th>
              <th class="is-num">等级段</th>
              <th>主要怪物</th>
              <th>评估</th>
              <th class="is-num">频次/时</th>
              <th class="is-num">{{ inspectMaterialMeta.name }}/时</th>
              <th class="is-num">变现铜/时</th>
              <th class="is-num">金</th>
              <th class="is-num">木</th>
              <th class="is-num">水</th>
              <th class="is-num">火</th>
              <th class="is-num">土</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!sortedMatrixSpots.length"><td colspan="12">没有匹配的路线。</td></tr>
            <tr v-for="r in sortedMatrixSpots" :key="r.spot.id">
              <td>
                <button
                  type="button"
                  class="pl-planner__link-btn"
                  @click="jumpToSpotDetail(r.spot.id)"
                >
                  {{ r.spot.shortName }}
                </button>
                <small class="pl-planner__block-sub">{{ r.spot.regionName }}</small>
              </td>
              <td class="is-num">{{ r.spot.recommendedLevel[0] }}～{{ r.spot.recommendedLevel[1] }}</td>
              <td>
                <div v-if="r.encounteredMobs.length" class="pl-planner__face-stack">
                  <span
                    v-for="m in r.encounteredMobs.slice(0, 4)"
                    :key="m.mobId"
                    class="pl-planner__mob-face pl-planner__mob-face--sm"
                    :style="faceStyle(m.face)"
                    :title="m.name"
                  >
                    <span
                      v-if="m.face.overlayTex"
                      class="pl-planner__mob-face-ov"
                      :style="faceOverlayStyle(m.face)"
                    />
                  </span>
                </div>
                <span v-else class="pl-planner__muted">钓鱼</span>
              </td>
              <td>
                <span class="pl-planner__status" :class="`is-${r.safety}`">{{ r.safetyLabel }}</span>
              </td>
              <td class="is-num">{{ formatCount(r.actionsPerHour) }} {{ r.actionUnit }}</td>
              <td class="is-num" :data-label="inspectMaterialMeta.name + '/时'">
                <strong v-if="getCustomInspectPerHour(r) > 0">{{ formatCount(getCustomInspectPerHour(r)) }}</strong>
                <span v-else class="pl-planner__muted">—</span>
              </td>
              <td class="is-num">
                {{ formatCount(copperPerHour(r)) }}
              </td>
              <td class="is-num">{{ getElementPerHour(r, "metal") ? formatCount(getElementPerHour(r, "metal")) : "—" }}</td>
              <td class="is-num">{{ getElementPerHour(r, "wood") ? formatCount(getElementPerHour(r, "wood")) : "—" }}</td>
              <td class="is-num">{{ getElementPerHour(r, "water") ? formatCount(getElementPerHour(r, "water")) : "—" }}</td>
              <td class="is-num">{{ getElementPerHour(r, "fire") ? formatCount(getElementPerHour(r, "fire")) : "—" }}</td>
              <td class="is-num">{{ getElementPerHour(r, "earth") ? formatCount(getElementPerHour(r, "earth")) : "—" }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.pl-planner {
  container-type: inline-size;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-block: 14px 24px;
  color: var(--vp-c-text, #2c3e50);
  font-size: 13px;
  line-height: 1.5;

  &__tech-id {
    margin-left: 0.35rem;
    padding: 0.08rem 0.35rem;
    font-size: 0.75rem;
    font-weight: 400;
    vertical-align: middle;
  }
  &__toast {
    padding: 7px 12px;
    border: 1px solid var(--vp-c-accent, #c4432b);
    border-radius: 6px;
    background: var(--vp-c-bg-elv, #fff);
    font-size: 12.5px;
    font-weight: 600;
  }

  /* 顶部参数区：正式表单面板 */
  &__config {
    border: 1px solid var(--vp-c-border, #d0d7de);
    border-radius: 8px;
    background: var(--vp-c-bg-elv, #fff);
    overflow: hidden;
  }

  &__config-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
    padding: 8px 14px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__sec-label {
    font-size: 12.5px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  &__presets {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }

  &__preset-btn {
    padding: 2px 8px;
    border: 1px solid var(--vp-c-border, #c8ccd0);
    border-radius: 4px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text-mute, #555);
    font: inherit;
    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
    cursor: pointer;

    &:hover {
      border-color: var(--vp-c-accent, #c4432b);
      color: var(--vp-c-text, #222);
    }

    &.is-active {
      border-color: var(--vp-c-accent, #c4432b);
      background: var(--vp-c-accent, #c4432b);
      color: #fff;
      font-weight: 600;
    }
  }

  &__config-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);

    @container (max-width: 820px) {
      grid-template-columns: 1fr;
    }
  }

  &__cell {
    padding: 10px 14px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    border-right: 1px solid var(--vp-c-divider, #e2e2e3);

    &:last-child {
      border-right: none;
    }

    @container (max-width: 820px) {
      border-right: none;
      border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);

      &:last-child {
        border-bottom: none;
      }
    }
  }

  &__field-label {
    font-size: 11.5px;
    font-weight: 600;
    color: var(--vp-c-text-mute, #666);
    white-space: nowrap;
  }

  &__row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;

    &--wrap {
      gap: 8px 12px;
    }
  }

  &__inline-group {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  &__seg {
    display: inline-flex;
    flex-wrap: wrap;
    border: 1px solid var(--vp-c-border, #c8ccd0);
    border-radius: 5px;
    overflow: hidden;
    background: var(--vp-c-bg-alt, #f6f8fa);
  }

  &__seg-btn {
    padding: 4px 9px;
    border: none;
    border-right: 1px solid var(--vp-c-divider, #e2e2e3);
    background: transparent;
    color: var(--vp-c-text, #333);
    font: inherit;
    font-size: 12px;
    cursor: pointer;

    &:last-child {
      border-right: none;
    }

    &:hover {
      background: var(--vp-c-bg-elv, #fff);
    }

    &.is-active {
      background: var(--vp-c-accent, #c4432b);
      color: #fff;
      font-weight: 600;
    }
  }

  &__select {
    padding: 4px 7px;
    border: 1px solid var(--vp-c-border, #c8ccd0);
    border-radius: 5px;
    background: var(--vp-c-bg-elv, #fff);
    color: inherit;
    font: inherit;
    font-size: 12px;
    max-width: 100%;

    &--wide {
      min-width: 220px;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  &__input-num {
    width: 58px;
    padding: 4px 6px;
    border: 1px solid var(--vp-c-border, #c8ccd0);
    border-radius: 5px;
    background: var(--vp-c-bg-elv, #fff);
    color: inherit;
    font: inherit;
    font-size: 12px;
    font-variant-numeric: tabular-nums;

    &--xs {
      width: 44px;
      padding: 2px 5px;
    }
  }

  &__unit {
    font-size: 12px;
    color: var(--vp-c-text-mute, #666);
  }

  &__checkbox {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    cursor: pointer;
    user-select: none;

    input {
      accent-color: var(--vp-c-accent, #c4432b);
    }
  }

  &__warn-bar {
    padding: 7px 14px;
    background: rgba(217, 155, 0, 0.12);
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
    font-size: 12px;
  }

  &__metrics-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 16px;
    padding: 8px 14px;
    background: var(--vp-c-bg-alt, #f8f9fa);
    font-size: 12px;
  }

  &__dl {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    margin: 0;

    > div {
      display: inline-flex;
      align-items: baseline;
      gap: 5px;
    }

    dt {
      color: var(--vp-c-text-mute, #666);
      font-weight: 500;
    }

    dd {
      margin: 0;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
    }
  }

  &__job-summary {
    color: var(--vp-c-text-mute, #555);
    font-size: 11.5px;
  }

  /* 正式底线式页签导航 */
  &__tabbar {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    border-bottom: 2px solid var(--vp-c-divider, #e2e2e3);
  }

  &__tab {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 14px;
    margin-bottom: -2px;
    border: none;
    border-bottom: 2px solid transparent;
    background: transparent;
    color: var(--vp-c-text-mute, #666);
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      color: var(--vp-c-text, #222);
    }

    &.is-active {
      color: var(--vp-c-accent, #c4432b);
      border-bottom-color: var(--vp-c-accent, #c4432b);
    }
  }

  &__tab-count {
    padding: 1px 6px;
    border-radius: 4px;
    background: var(--vp-c-bg-alt, #eee);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
  }

  &__module {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__filter-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
    padding: 8px 12px;
    border: 1px solid var(--vp-c-border, #d0d7de);
    border-radius: 8px;
    background: var(--vp-c-bg-elv, #fff);
  }

  &__filter-main,
  &__filter-checks {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  /* 通用正式线框盒子 */
  &__box,
  &__detail-panel {
    border: 1px solid var(--vp-c-border, #d0d7de);
    border-radius: 8px;
    background: var(--vp-c-bg-elv, #fff);
    overflow: hidden;
  }

  &__detail-panel {
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__box-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
    padding: 8px 12px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
    font-size: 12.5px;
  }

  &__box-foot {
    padding: 6px 12px;
    text-align: center;
    background: var(--vp-c-bg-alt, #f6f8fa);
    border-top: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__text-btn {
    border: none;
    background: transparent;
    color: var(--vp-c-text-mute, #555);
    font: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      color: var(--vp-c-accent, #c4432b);
    }
  }

  /* 正式数据表规范 */
  &__table-wrap {
    overflow-x: auto;
  }

  &__table {
    display: table;
    width: 100%;
    border-collapse: collapse;
    margin: 0 !important;
    font-size: 12.5px;

    th,
    td {
      padding: 7px 10px;
      border: none;
      border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
      text-align: left;
      vertical-align: middle;
      background: transparent;
    }

    thead tr {
      background: var(--vp-c-bg-alt, #f6f8fa) !important;
    }

    th {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--vp-c-text-mute, #555);
      white-space: nowrap;
    }

    tbody tr:last-child td {
      border-bottom: none;
    }

    tbody tr:nth-child(2n) {
      background: transparent;
    }

    .col-rank {
      width: 36px;
      text-align: center;
    }

    .is-num {
      text-align: right;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    tr.is-done td {
      opacity: 0.56;
    }
  }

  &__route-row {
    cursor: pointer;
    transition: background-color 0.12s;

    &:hover td {
      background: var(--vp-c-bg-alt, #f6f8fa);
    }

    &.is-selected td {
      background: color-mix(in srgb, var(--vp-c-accent, #c4432b) 7%, var(--vp-c-bg-elv, #fff));

      &:first-child {
        box-shadow: inset 3px 0 0 var(--vp-c-accent, #c4432b);
      }
    }

    &.is-locked {
      opacity: 0.58;
    }
  }

  &__rank-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 4px;
    background: var(--vp-c-bg-alt, #eaecef);
    color: var(--vp-c-text-mute, #555);
    font-size: 11.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;

    &.is-top {
      background: var(--vp-c-accent, #c4432b);
      color: #fff;
    }
  }

  &__place-cell {
    display: flex;
    flex-direction: column;
    line-height: 1.3;

    span {
      font-size: 11px;
      color: var(--vp-c-text-mute, #666);
    }
  }

  &__metric-em {
    display: block;
    color: var(--vp-c-text, #222);
  }

  &__metric-sub {
    display: block;
    font-size: 10.5px;
    color: var(--vp-c-text-mute, #777);
  }

  /* 怪物原版像素头像（支持双层叠加，如蜘蛛发光眼 / 溺尸外层） */
  &__mob-face {
    position: relative;
    display: inline-block;
    width: 22px;
    height: 22px;
    border-radius: 3px;
    border: 1px solid rgba(0, 0, 0, 0.22);
    background-color: #1f2328;
    background-repeat: no-repeat;
    image-rendering: pixelated;
    flex-shrink: 0;

    &--sm {
      width: 18px;
      height: 18px;
    }
  }

  &__mob-face-ov {
    position: absolute;
    inset: 0;
    background-repeat: no-repeat;
    image-rendering: pixelated;
  }

  &__mob-inline-list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }

  &__mob-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px 2px 3px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 4px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    font-size: 11.5px;
    max-width: 165px;

    &.is-boss {
      border-color: rgba(196, 67, 43, 0.45);
    }
  }

  &__mob-chip-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__mob-more {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
    padding: 0 3px;
  }

  &__face-stack {
    display: inline-flex;
    align-items: center;
    gap: 3px;
  }

  &__mob-cell {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    flex-wrap: wrap;
  }

  &__mob-link {
    font-weight: 600;
  }

  &__boss-tag {
    padding: 0 5px;
    border-radius: 3px;
    border: 1px solid rgba(196, 67, 43, 0.5);
    color: var(--vp-c-accent, #c4432b);
    font-size: 10.5px;
    font-weight: 700;
  }

  &__taken {
    font-size: 11.5px;
    color: var(--vp-c-text-mute, #666);

    &.is-danger {
      color: #c4432b;
      font-weight: 600;
    }
  }

  &__trait-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  &__trait {
    padding: 1px 5px;
    border-radius: 3px;
    border: 1px solid var(--vp-c-divider, #ddd);
    background: var(--vp-c-bg-alt, #f6f8fa);
    font-size: 11px;

    &.is-danger {
      border-color: rgba(196, 67, 43, 0.4);
      color: #b52b1d;
    }
    &.is-warn {
      border-color: rgba(196, 125, 14, 0.4);
      color: #965a00;
    }
  }

  /* 统一克制的状态标签 */
  &__status {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 3px;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;

    &.is-easy {
      background: rgba(26, 145, 78, 0.12);
      color: #167a42;
    }
    &.is-optimal {
      background: rgba(38, 112, 212, 0.12);
      color: #1d5cb3;
    }
    &.is-hard {
      background: rgba(212, 115, 18, 0.14);
      color: #a65200;
    }
    &.is-locked {
      background: rgba(140, 140, 140, 0.15);
      color: #666;
    }
  }

  /* 详情头部与通用按钮 */
  &__detail-header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__detail-title-group {
    h3 {
      margin: 0;
      font-size: 15.5px;
      line-height: 1.35;
    }
    p {
      margin: 2px 0 0;
      font-size: 12px;
      color: var(--vp-c-text-mute, #666);
    }
  }

  &__detail-btns {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__btn {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    border: 1px solid var(--vp-c-border, #c8ccd0);
    border-radius: 5px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    color: var(--vp-c-text, #333) !important;
    font: inherit;
    font-size: 12px;
    font-weight: 500;
    text-decoration: none !important;
    cursor: pointer;

    &:hover {
      border-color: var(--vp-c-accent, #c4432b);
      color: var(--vp-c-accent, #c4432b) !important;
    }

    &--primary {
      border-color: var(--vp-c-accent, #c4432b);
      background: var(--vp-c-accent, #c4432b);
      color: #fff !important;

      &:hover {
        opacity: 0.92;
        color: #fff !important;
      }
    }
  }

  &__subbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 6px;
    background: var(--vp-c-bg-alt, #f6f8fa);
  }

  /* 4 格正式线框指标栏 */
  &__summary-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 6px;
    overflow: hidden;

    @container (max-width: 640px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  &__summary-item {
    padding: 9px 12px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    border-right: 1px solid var(--vp-c-divider, #e2e2e3);
    background: var(--vp-c-bg-alt, #f9fafb);

    &:last-child {
      border-right: none;
    }
  }

  &__summary-k {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
  }

  &__summary-v {
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }

  &__summary-s {
    font-size: 11px;
    color: var(--vp-c-text-mute, #777);
  }

  /* 行前准备与打法双行说明表 */
  &__info-table {
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 6px;
    overflow: hidden;
    font-size: 12.5px;
  }

  &__info-row {
    display: grid;
    grid-template-columns: 88px minmax(0, 1fr);
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);

    &:last-child {
      border-bottom: none;
    }

    @container (max-width: 480px) {
      grid-template-columns: 1fr;
    }
  }

  &__info-k {
    padding: 7px 10px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    border-right: 1px solid var(--vp-c-divider, #e2e2e3);
    font-size: 12px;
    font-weight: 700;
    color: var(--vp-c-text-mute, #555);
  }

  &__info-v {
    padding: 7px 12px;
    line-height: 1.55;
  }

  &__inline-em {
    color: var(--vp-c-accent, #c4432b);
  }

  &__subbox {
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 6px;
    overflow: hidden;
  }

  &__subbox-title {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
    padding: 7px 10px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
    font-size: 12.5px;
    font-weight: 700;
  }

  &__item-cell {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  &__icon-sm {
    width: 20px;
    height: 20px;
    image-rendering: pixelated;
    flex-shrink: 0;
  }

  &__alch-badge {
    padding: 0 5px;
    border-radius: 3px;
    border: 1px solid rgba(130, 70, 210, 0.35);
    color: #6f2dbd;
    font-size: 10.5px;
    font-weight: 600;
  }

  &__muted {
    color: var(--vp-c-text-mute, #666);
    font-size: 12px;
    font-weight: 400;
  }

  /* 缺口计算模块 */
  &__upgrade-controls {
    display: flex;
    flex-direction: column;
    gap: 9px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__el-counts {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    font-size: 12px;

    label {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
  }

  &__piece-total {
    font-weight: 700;
    color: #167a42;

    &.is-warn {
      color: #c4432b;
    }
  }

  &__add-bar {
    padding-top: 8px;
    border-top: 1px dashed var(--vp-c-divider, #e2e2e3);
  }

  &__bill-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
    padding: 8px 12px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 6px;
    background: var(--vp-c-bg-alt, #f6f8fa);
  }

  &__bill-summary {
    display: flex;
    flex-direction: column;
    gap: 2px;

    strong {
      font-size: 13.5px;
    }

    span {
      font-size: 12px;
      color: var(--vp-c-text-mute, #666);
    }
  }

  &__bill-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  &__deficit {
    color: var(--vp-c-accent, #c4432b);
  }

  &__link-btn {
    padding: 2px 7px;
    border: 1px solid var(--vp-c-border, #c8ccd0);
    border-radius: 4px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    color: var(--vp-c-accent, #c4432b);
    font: inherit;
    font-size: 12px;
    cursor: pointer;

    &:hover {
      border-color: var(--vp-c-accent, #c4432b);
    }
  }

  &__del-btn {
    padding: 0 5px;
    border: 1px solid var(--vp-c-border, #ccc);
    border-radius: 3px;
    background: transparent;
    color: var(--vp-c-text-mute, #777);
    font-size: 12px;
    line-height: 1.2;
    cursor: pointer;

    &:hover {
      border-color: #c4432b;
      color: #c4432b;
    }
  }

  &__empty-cell {
    text-align: center !important;
    padding: 16px !important;
    color: var(--vp-c-text-mute, #666);
  }

  &__matrix-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 12px;
  }

  &__block-sub {
    display: block;
    font-size: 11px;
    color: var(--vp-c-text-mute, #777);
    margin-top: 2px;
  }
}


.pl-planner {
  &__origin {
    padding: 7px 0;
    border-top: 1px solid var(--vp-c-divider);
    summary { color: var(--vp-c-accent); }
  }
  &__roll {
    display: grid;
    grid-template-columns: minmax(0, 1fr) repeat(3, minmax(52px, 15%));
    gap: 4px;
    text-align: right;
    font-variant-numeric: tabular-nums;
    font-size: 12px;
    padding: 5px 0;
    span:first-child { text-align: left; }
    small { color: var(--vp-c-text-mute); }
    &:nth-child(even) { background: var(--vp-c-bg-elv); }
    @container (max-width: 415px) {
      grid-template-columns: minmax(0, 1fr) 50px 47px 47px;
      font-size: 11px;
    }
  }
  &__options, &__first, &__progress {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 18px;
  }
  &__options { padding: 10px 14px; border-top: 1px solid var(--vp-c-divider); }
  &__first > div { flex-basis: 100%; }
  &__progress progress { flex: 1; height: 8px; accent-color: var(--vp-c-accent); }
  &__bill-summary strong { font-size: 18px; }
  &__materials summary { cursor: pointer; font-weight: 600; }
  &__materials[open] summary { margin-bottom: 6px; }
  &__preview, &__materials[open] {
    display: grid;
    gap: 10px;
    padding: 12px;
    background: var(--vp-c-bg-alt);
    border-radius: 8px;
  }
  &__stock {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 185px), 1fr));
    gap: 6px 16px;
    label { display: flex; justify-content: space-between; align-items: center; gap: 4px; }
  }
  &__steps {
    margin: 0;
    padding-inline-start: 22px;
    li { padding: 8px 0; }
    li + li { border-top: 1px solid var(--vp-c-divider); }
    li::marker { color: var(--vp-c-accent); font-weight: bold; }
    .pl-planner__bill-actions { margin-bottom: 4px; }
  }
  &__destination { scroll-margin-top: 90px; outline-offset: 2px; }
  &__back { align-self: flex-start; }
  &__search { width: 8em; }
  &__btn:disabled { opacity: 0.5; cursor: not-allowed; }
  &__btn, &__link-btn { min-height: 30px; }
  &__item-cell { flex-wrap: wrap; }
  &__credit { color: var(--vp-c-accent); white-space: nowrap; }
  &__bill .pl-planner__table td { padding: 9px 6px; }
  &__bill .pl-planner__table td:last-child { font-size: 12px; }
  &__bill .pl-planner__table tr.is-done td { opacity: 0.8; }
  &__matrix .pl-planner__table td:first-child, &__matrix .pl-planner__table th:first-child {
    position: sticky; left: 0; z-index: 1; background: var(--vp-c-bg-elv, #fff); white-space: nowrap;
  }
  &__tech-id {
    margin-left: 0.35rem;
    padding: 0.08rem 0.35rem;
    font-size: 0.75rem;
    font-weight: 400;
    vertical-align: middle;
  }
  &__toast {
    position: fixed; z-index: 21; inset: auto 50% 20px auto;
    transform: translateX(50%); width: max-content; max-width: 80vw; overflow-wrap: anywhere;
    box-shadow: 0 2px 10px #0002;
  }
  @container (min-width: 681px) {
    &__bill .pl-planner__table, &__matrix .pl-planner__table {
      th, td { padding: 8px 5px; }
      .pl-planner__link-btn { white-space: nowrap; }
    }
    &__bill .pl-planner__table {
      td:first-child { min-width: 100px; }
      td:last-child { min-width: 128px; }
      td:nth-child(5) { min-width: 82px; }
      th { position: sticky; top: 0; z-index: 2; background: var(--vp-c-bg-alt); }
    }
    &__bill { max-height: 72vh; }
    &__matrix .pl-planner__table {
      td, th { padding-inline: 3px; }
      th:nth-child(6) { white-space: normal; max-width: 82px; }
      td:first-child { white-space: normal; }
      .pl-planner__block-sub { max-width: 100px; }
    }
  }
  @container (max-width: 680px) {
    &__destination .pl-planner__table-wrap {
      tr { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      td:first-child, td:last-child { grid-column: 1 / -1; }
      td::before { content: attr(data-label); }
      tr:has(td:nth-child(6)) {
        td:nth-child(2), td:nth-child(5) { grid-column: 1 / -1; }
      }
      td[data-label="消耗原料"] { grid-column: 1 / -1; }
    }
    &__bill, &__matrix, &__route-table, &__destination .pl-planner__table-wrap {
      table, tbody, & { display: block; width: 100%; }
      thead { display: none; }
      tbody tr {
        display: grid; align-items: center; gap: 6px 4px;
        padding: 12px 8px; border: 1px solid var(--vp-c-divider); border-radius: 8px;
        margin-bottom: 8px;
      }
      .pl-planner__table tbody tr td, tbody tr td {
        border: none; padding: 0; white-space: normal;
        text-align: left; font-size: 13px;
      }
      td::before { display: block; font-size: 11px; color: var(--vp-c-text-mute); }
      td[colspan] { grid-column: 1 / -1; }
    }
    &__bill {
      tr { grid-template-columns: 1fr 1.2fr 1fr; }
      td:first-child, td:last-child { grid-column: 1 / -1; }
      td:nth-child(2)::before { content: "总需求"; }
      td:nth-child(3)::before { content: "已有库存"; }
      td:nth-child(4)::before { content: "待刷"; }
      td:nth-child(5) { grid-column: 1 / 3; }
      td:nth-child(6) { justify-self: end; }
      td:nth-child(7) { color: var(--vp-c-text-mute); }
      .pl-planner__item-cell { font-size: 15px; }
    }
    &__matrix {
      tr { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      .pl-planner__table tbody tr td:first-child { position: static; background: transparent; grid-column: span 3; }
      td:nth-child(2), td:nth-child(4) { grid-column: span 2; }
      td:nth-child(3) { grid-column: span 3; }
      td:nth-child(5), td:nth-child(6) { grid-column: span 2; }
      td:nth-child(5)::before { content: "频次/时"; }
      td:nth-child(6)::before { content: attr(data-label); }
      td:nth-child(7)::before { content: "铜/时"; }
      @each $i, $el in (8: "金", 9: "木", 10: "水", 11: "火", 12: "土") {
        td:nth-child(#{$i})::before { content: $el; }
      }
    }
    &__route-table {
      tr { grid-template-columns: 28px 1fr 1fr auto; }
      td:nth-child(4) { grid-row: 2; grid-column: 1 / -1; }
      td:nth-child(5), td:nth-child(6) { grid-row: 3; grid-column: span 2; }
      td:nth-child(7) { grid-row: 1; grid-column: 4; }
      tr.is-selected { border-color: var(--vp-c-accent); }
    }
  }
  @container (max-width: 520px) {
    &__tabbar { justify-content: space-between; }
    &__tab { padding: 10px 3px; font-size: 12px; gap: 3px; }
    &__tab-count { padding: 1px 3px; }
    &__detail-panel { padding: 9px; }
    &__config-head, &__cell, &__options { padding: 9px; }
    &__seg-btn, &__input-num, &__select, &__btn, &__link-btn { min-height: 34px; box-sizing: border-box; }
    &__filter-main, &__inline-group, &__row, &__seg, &__select { min-width: 0; max-width: 100%; }
    &__presets { display: grid; grid-template-columns: repeat(3, 1fr); width: 100%; }
    &__presets .pl-planner__field-label { display: none; }
    &__preset-btn { min-height: 30px; padding: 2px; }
    &__seg-btn { flex: auto; }
    &__bill-actions { gap: 6px; }
    &__progress progress { min-width: 60px; }
  }
}

:root[data-theme="dark"] {
  .pl-planner {
    &__warn-bar {
      background: rgba(245, 179, 1, 0.16);
    }

    &__status {
      &.is-easy {
        background: rgba(46, 204, 113, 0.18);
        color: #63e29a;
      }
      &.is-optimal {
        background: rgba(74, 154, 255, 0.2);
        color: #82baff;
      }
      &.is-hard {
        background: rgba(245, 154, 35, 0.22);
        color: #ffbc63;
      }
      &.is-locked {
        background: rgba(160, 160, 160, 0.2);
        color: #aaa;
      }
    }

    &__taken.is-danger {
      color: #ff7f73;
    }

    &__trait {
      &.is-danger {
        border-color: rgba(255, 120, 105, 0.45);
        color: #ff9488;
      }
      &.is-warn {
        border-color: rgba(255, 185, 75, 0.45);
        color: #ffca7a;
      }
    }

    &__alch-badge {
      border-color: rgba(185, 135, 255, 0.45);
      color: #d4afff;
    }

    &__piece-total {
      color: #63e29a;

      &.is-warn {
        color: #ff7f73;
      }
    }
  }
}
</style>
