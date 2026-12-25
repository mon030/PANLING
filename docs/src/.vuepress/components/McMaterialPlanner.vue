<script setup lang="ts">
import { computed, onMounted, reactive, ref, useId, watch } from "vue";
import { JOBS } from "../data/equipments.ts";
import { prefs, readTabs, useAdvancedTips } from "../preferences.js";
import McTexture from "./McTexture.vue";
import {
  ARMOR_ELEMENT_PRESETS,
  ELEMENT_LABELS,
  FISHING_ROD_OPTIONS,
  PLANNING_FOCUS_OPTIONS,
  computePlayerCombatProfile,
  computeUpgradeGapPlan,
  evaluateAllFarmingSpots,
  getUpgradeTierLimits,
  type ArmorElementPresetId,
  type ElementId,
  type FarmingPaceMode,
  type JobBranch,
  type JobId,
  type PlanningFocus,
  type SimulatedSpotResult,
} from "./materialPlannerEngine.ts";
import { useMapLink } from "./useMapLink.js";

const STORAGE_KEY = "panling:material-planner:v1";

const uid = useId();
const advancedTips = useAdvancedTips();
const resolveMapLink = useMapLink();

type ActiveTab = "recommend" | "upgrade" | "matrix";
type KindFilter = "all" | "wild" | "dungeon" | "fishing";
type MatrixSortKey = "score" | "liquid" | "equiv" | "metal" | "wood" | "water" | "fire" | "earth";

const activeTab = ref<ActiveTab>("recommend");
const showAllCompactRoutes = ref(false);

const job = ref<JobId>("warrior");
const branch = ref<JobBranch>("burst");
const playerLevel = ref<number>(15);
const weaponTier = ref<1 | 2 | 3 | 4 | 5 | 6>(2);
const armorTier = ref<1 | 2 | 3 | 4 | 5 | 6>(2);
const hasEnchant = ref<boolean>(false);

const durationMinutes = ref<number>(30);
const paceMode = ref<FarmingPaceMode>("patrol");
const includeAreaBoss = ref<boolean>(false);
const useChestKeys = ref<boolean>(true);
const fishingRodId = ref<string>("fishing_rod0");
const focus = ref<PlanningFocus>("auto");
const kindFilter = ref<KindFilter>("all");
const selectedSpotId = ref<string>("east_temple");

const targetTier = ref<2 | 3 | 4 | 5 | 6>(3);
const includeArmor = ref<boolean>(true);
const armorPreset = ref<ArmorElementPresetId>("wood_earth");
const armorElements = reactive<Record<ElementId, number>>({
  metal: 0,
  wood: 2,
  water: 0,
  fire: 0,
  earth: 2,
});
const includeWeapon = ref<boolean>(true);
const weaponEnhanceLevel = ref<0 | 1 | 2 | 3 | 4>(0);
const enchantLevel = ref<0 | 1 | 2 | 3>(1);
const claimFirstClearCores = ref<boolean>(true);
const ownedInventory = reactive<Record<string, number>>({});

const matrixSort = ref<MatrixSortKey>("score");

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
  { id: "s1", label: "Lv.5 · 一阶", level: 5, wTier: 1, aTier: 1, enchant: false, nextTier: 2, pace: "patrol", rod: "fishing_rod1" },
  { id: "s2", label: "Lv.15 · 二阶", level: 15, wTier: 2, aTier: 2, enchant: false, nextTier: 3, pace: "patrol", rod: "fishing_rod0" },
  { id: "s3", label: "Lv.25 · 三阶", level: 25, wTier: 3, aTier: 3, enchant: true, nextTier: 4, pace: "patrol", rod: "fishing_rod4" },
  { id: "s4", label: "Lv.35 · 四阶", level: 35, wTier: 4, aTier: 4, enchant: true, nextTier: 5, pace: "party", rod: "fishing_rod5" },
  { id: "s5", label: "Lv.42 · 五阶", level: 42, wTier: 5, aTier: 5, enchant: true, nextTier: 6, pace: "party", rod: "fishing_rod5" },
  { id: "s6", label: "Lv.50 · 六阶", level: 50, wTier: 6, aTier: 6, enchant: true, nextTier: 6, pace: "party", rod: "fishing_rod5" },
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
        if (saved.ownedInventory && typeof saved.ownedInventory === "object") {
          for (const [k, v] of Object.entries(saved.ownedInventory)) {
            const num = Math.max(0, Math.floor(Number(v) || 0));
            if (num > 0) ownedInventory[k] = num;
          }
        }
      }
    }
  } catch {
    // 忽略存储不可用环境
  }
  mounted.value = true;
});

function persistState() {
  if (!mounted.value) return;
  try {
    const cleanOwned: Record<string, number> = {};
    for (const [k, v] of Object.entries(ownedInventory)) {
      const n = Math.max(0, Math.floor(Number(v) || 0));
      if (n > 0) cleanOwned[k] = n;
    }
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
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
        ownedInventory: cleanOwned,
      }),
    );
  } catch {
    // 忽略存储配额限制
  }
}

watch(
  [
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
    ownedInventory,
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
  if (enchantLevel.value > lim.maxAllowedEnchant) {
    enchantLevel.value = lim.maxAllowedEnchant as 0 | 1 | 2 | 3;
  }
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
    if (!cur || cur.safety === "locked") {
      selectedSpotId.value = list[0].spot.id;
    }
  },
  { immediate: true },
);

function selectTopRecommended() {
  if (filteredSpots.value.length > 0) {
    selectedSpotId.value = filteredSpots.value[0].spot.id;
  }
}

watch([job, playerLevel, weaponTier, armorTier, focus], () => {
  selectTopRecommended();
});

const selectedSpotResult = computed<SimulatedSpotResult | null>(
  () =>
    allEvaluatedSpots.value.find((r) => r.spot.id === selectedSpotId.value) ??
    filteredSpots.value[0] ??
    null,
);

/** 窄容器双列网格默认展示前 6 条（若当前选中项在 6 条之外也一并保留显示），可随时展开全部 */
const visibleRouteCards = computed(() => {
  const list = filteredSpots.value;
  if (showAllCompactRoutes.value || list.length <= 6) {
    return list.map((item, index) => ({ item, rank: index + 1 }));
  }
  const top = list.slice(0, 6).map((item, index) => ({ item, rank: index + 1 }));
  const selIdx = list.findIndex((r) => r.spot.id === selectedSpotId.value);
  if (selIdx >= 6) {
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

const upgradePlan = computed(() =>
  computeUpgradeGapPlan(
    combatProfile.value,
    {
      targetTier: targetTier.value,
      includeArmor: includeArmor.value,
      armorElements,
      includeWeapon: includeWeapon.value,
      weaponEnhanceLevel: weaponEnhanceLevel.value,
      enchantLevel: enchantLevel.value,
      claimFirstClearCores: claimFirstClearCores.value,
    },
    ownedInventory,
    allEvaluatedSpots.value,
    durationMinutes.value,
  ),
);

function getElementPerHour(res: SimulatedSpotResult, el: ElementId): number {
  return Math.round(res.drops.find((d) => d.itemId === el)?.perHourRate ?? 0);
}

const sortedMatrixSpots = computed(() => {
  const list = [...allEvaluatedSpots.value];
  const hourFactor = 60 / Math.max(1, durationMinutes.value);
  list.sort((a, b) => {
    switch (matrixSort.value) {
      case "liquid":
        return b.liquidCopperTotal * hourFactor - a.liquidCopperTotal * hourFactor;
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

function formatCount(n: number): string {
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
  if (mins <= 0) return "已齐";
  if (mins < 60) return `约 ${mins} 分钟`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `约 ${h} 小时 ${m} 分` : `约 ${h} 小时`;
}

function jumpToSpotDetail(spotId: string) {
  if (!spotId) return;
  kindFilter.value = "all";
  selectedSpotId.value = spotId;
  activeTab.value = "recommend";
}

function clearOwnedInventory() {
  for (const k of Object.keys(ownedInventory)) {
    delete ownedInventory[k];
  }
}

function onCustomElementInput(el: ElementId, val: string) {
  armorPreset.value = "custom";
  armorElements[el] = Math.max(0, Math.min(4, Math.floor(Number(val) || 0)));
}

function setOwnedCount(itemId: string, val: string) {
  const n = Math.max(0, Math.floor(Number(val) || 0));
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
</script>

<template>
  <div class="mc-mat-planner">
    <!-- 顶部控制台：紧凑分组行 -->
    <section class="mc-mat-planner__toolbar" aria-label="角色与刷怪条件设置">
      <!-- 第 1 行：职业、流派、等级与常用档位 -->
      <div class="mc-mat-planner__bar-row">
        <div class="mc-mat-planner__group">
          <span class="mc-mat-planner__label">职业</span>
          <div class="mc-mat-planner__btn-group">
            <button
              v-for="j in JOBS"
              :key="j.id"
              type="button"
              class="mc-mat-planner__btn"
              :class="{ 'is-active': job === j.id }"
              @click="job = j.id"
            >
              {{ j.name }}
            </button>
          </div>
          <select v-model="branch" class="mc-mat-planner__select" aria-label="武器或阵法分支">
            <option v-for="b in branchOptions" :key="b.id" :value="b.id">{{ b.label }}</option>
          </select>
        </div>

        <div class="mc-mat-planner__group">
          <label :for="`${uid}-lvl`" class="mc-mat-planner__label">等级</label>
          <input
            :id="`${uid}-lvl`"
            v-model.number="playerLevel"
            type="number"
            min="1"
            max="100"
            class="mc-mat-planner__num"
          />
        </div>

        <div class="mc-mat-planner__group mc-mat-planner__presets">
          <span class="mc-mat-planner__label">阶段预设</span>
          <button
            v-for="sp in STAGE_PRESETS"
            :key="sp.id"
            type="button"
            class="mc-mat-planner__preset-pill"
            :class="{ 'is-active': playerLevel === sp.level && armorTier === sp.aTier }"
            @click="applyStagePreset(sp)"
          >
            {{ sp.label }}
          </button>
        </div>
      </div>

      <!-- 第 2 行：当前装备品阶 & 刷怪时长、节奏 -->
      <div class="mc-mat-planner__bar-row">
        <div class="mc-mat-planner__group">
          <span class="mc-mat-planner__label">现有装备</span>
          <select v-model.number="weaponTier" class="mc-mat-planner__select" aria-label="武器品阶">
            <option v-if="job !== 'alchemist'" :value="1">一阶武器</option>
            <option v-if="job !== 'alchemist'" :value="2">二阶武器</option>
            <option :value="3">{{ job === "alchemist" ? "三阶丹炉" : "三阶武器" }}</option>
            <option :value="4">四阶武器</option>
            <option :value="5">五阶武器</option>
            <option :value="6">六阶武器</option>
          </select>
          <select v-model.number="armorTier" class="mc-mat-planner__select" aria-label="防具品阶">
            <option :value="1">一阶防具</option>
            <option :value="2">二阶防具</option>
            <option :value="3">三阶防具</option>
            <option :value="4">四阶防具</option>
            <option :value="5">五阶防具</option>
            <option :value="6">六阶防具</option>
          </select>
          <label class="mc-mat-planner__switch" :class="{ 'is-on': hasEnchant }">
            <input v-model="hasEnchant" type="checkbox" />
            <span class="mc-mat-planner__switch-track" />
            <span class="mc-mat-planner__switch-text">已附灵</span>
          </label>
        </div>

        <div class="mc-mat-planner__group mc-mat-planner__group--right">
          <label :for="`${uid}-dur`" class="mc-mat-planner__label">时长</label>
          <div class="mc-mat-planner__btn-group">
            <button
              v-for="d in QUICK_DURATIONS"
              :key="d"
              type="button"
              class="mc-mat-planner__btn"
              :class="{ 'is-active': durationMinutes === d }"
              @click="durationMinutes = d"
            >
              {{ d >= 60 ? `${d / 60}h` : `${d}m` }}
            </button>
          </div>
          <input
            :id="`${uid}-dur`"
            v-model.number="durationMinutes"
            type="number"
            min="5"
            max="360"
            step="5"
            class="mc-mat-planner__num"
            aria-label="刷怪分钟数"
          />
          <span class="mc-mat-planner__unit">分</span>
          <select v-model="paceMode" class="mc-mat-planner__select" aria-label="刷怪范围与人数">
            <option value="stand">18格驻点</option>
            <option value="patrol">36格巡逻</option>
            <option value="party">组队清场</option>
          </select>
        </div>
      </div>

      <!-- 穿戴等级未激活警告 -->
      <div v-if="combatProfile.weaponLocked || combatProfile.armorLocked" class="mc-mat-planner__alert">
        <span v-if="combatProfile.weaponLocked">
          {{ weaponTier }} 阶武器需 <strong>{{ combatProfile.weaponLevelReq }} 级</strong>激活属性；
        </span>
        <span v-if="combatProfile.armorLocked">
          {{ armorTier }} 阶防具需 <strong>{{ combatProfile.armorLevelReq }} 级</strong>激活属性；
        </span>
        <span>
          当前 {{ combatProfile.playerLevel }} 级按已激活的
          <strong>{{ combatProfile.effectiveWeaponTier }} 阶武器 / {{ combatProfile.effectiveArmorTier }} 阶防具</strong>测算。
        </span>
      </div>

      <!-- 紧凑面板摘要条 -->
      <div class="mc-mat-planner__hud-bar">
        <div class="mc-mat-planner__hud-pills">
          <span class="mc-mat-planner__pill">
            武器 <RouterLink :to="combatProfile.weaponUrl">{{ combatProfile.weaponName }}</RouterLink>
          </span>
          <span class="mc-mat-planner__pill">生命 <strong>{{ combatProfile.maxHealth }}</strong></span>
          <span class="mc-mat-planner__pill">物理减伤 <strong>{{ combatProfile.physDR10Pct }}%</strong></span>
          <span class="mc-mat-planner__pill">单伤 <strong>{{ combatProfile.singleHitDamage }}</strong></span>
          <span class="mc-mat-planner__pill">输出 <strong>{{ combatProfile.sustainedDps }}/秒</strong></span>
        </div>
        <span class="mc-mat-planner__hud-note">{{ combatProfile.jobAdvantageNote }}</span>
      </div>
    </section>

    <!-- 视图切换条 -->
    <div class="mc-mat-planner__nav-row">
      <div class="mc-mat-planner__view-tabs" role="tablist" aria-label="规划器功能切换">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'recommend'"
          class="mc-mat-planner__view-tab"
          :class="{ 'is-active': activeTab === 'recommend' }"
          @click="activeTab = 'recommend'"
        >
          路线排行与 {{ durationMinutes }} 分钟产出
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'upgrade'"
          class="mc-mat-planner__view-tab"
          :class="{ 'is-active': activeTab === 'upgrade' }"
          @click="activeTab = 'upgrade'"
        >
          换装与强化缺口计算
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'matrix'"
          class="mc-mat-planner__view-tab"
          :class="{ 'is-active': activeTab === 'matrix' }"
          @click="activeTab = 'matrix'"
        >
          20 路线效率对比表
        </button>
      </div>
    </div>

    <!-- ==================== 视图 1：路线排行与限时产出 ==================== -->
    <section v-if="activeTab === 'recommend'" class="mc-mat-planner__body">
      <div class="mc-mat-planner__filter-strip">
        <div class="mc-mat-planner__group mc-mat-planner__focus-wrap">
          <label :for="`${uid}-focus`" class="mc-mat-planner__label">目标材料</label>
          <select :id="`${uid}-focus`" v-model="focus" class="mc-mat-planner__select mc-mat-planner__select--grow">
            <optgroup v-for="[gName, opts] in focusGroups" :key="gName" :label="gName">
              <option v-for="o in opts" :key="o.id" :value="o.id">{{ o.label }}</option>
            </optgroup>
          </select>
        </div>

        <div class="mc-mat-planner__btn-group">
          <button
            v-for="[k, label] in [
              ['all', '全部'],
              ['wild', '野外'],
              ['dungeon', '副本'],
              ['fishing', '钓鱼'],
            ] as const"
            :key="k"
            type="button"
            class="mc-mat-planner__btn"
            :class="{ 'is-active': kindFilter === k }"
            @click="kindFilter = k"
          >
            {{ label }}
          </button>
        </div>

        <div class="mc-mat-planner__group mc-mat-planner__group--right">
          <label class="mc-mat-planner__check">
            <input v-model="includeAreaBoss" type="checkbox" />
            <span>含野外 Boss</span>
          </label>
          <label class="mc-mat-planner__check">
            <input v-model="useChestKeys" type="checkbox" />
            <span>开副本宝箱</span>
          </label>
        </div>
      </div>

      <div class="mc-mat-planner__master-detail">
        <!-- 路线选择区：宽屏侧栏完整滚动，常规列宽自动转为 2 列精简卡片网格 -->
        <div class="mc-mat-planner__routes-col">
          <div class="mc-mat-planner__route-grid" role="listbox" aria-label="刷点排行列表">
            <button
              v-for="{ item, rank } in visibleRouteCards"
              :key="item.spot.id"
              type="button"
              class="mc-mat-planner__route-card"
              :class="{
                'is-selected': selectedSpotResult?.spot.id === item.spot.id,
                'is-locked': item.safety === 'locked',
              }"
              @click="selectedSpotId = item.spot.id"
            >
              <div class="mc-mat-planner__route-top">
                <span class="mc-mat-planner__rank" :class="`is-r${rank}`">#{{ rank }}</span>
                <span class="mc-mat-planner__route-title">{{ item.spot.shortName }}</span>
                <span class="mc-mat-planner__safety" :class="`is-${item.safety}`">{{ item.safetyLabel }}</span>
                <span class="mc-mat-planner__route-score">{{ item.compositeScore }}</span>
              </div>

              <div class="mc-mat-planner__route-meta">
                <span>{{ item.spot.regionName }} · Lv.{{ item.spot.recommendedLevel[0] }}~{{ item.spot.recommendedLevel[1] }}</span>
                <span>{{ item.expectedActions }} {{ item.actionUnit }} / {{ item.liquidCopperTotal }} 铜</span>
              </div>

              <div v-if="item.drops.length || item.badges.length" class="mc-mat-planner__route-tags">
                <span
                  v-for="(b, bi) in item.badges.slice(0, 2)"
                  :key="`b-${bi}`"
                  class="mc-mat-planner__tag"
                  :class="`is-${b.tone}`"
                >
                  {{ b.text }}
                </span>
                <span
                  v-for="d in item.drops.slice(0, 2)"
                  :key="d.itemId"
                  class="mc-mat-planner__drop-chip"
                >
                  <McTexture :src="d.meta.icon" :alt="d.meta.name" class="mc-mat-planner__icon-xs" />
                  {{ d.meta.name }} ×{{ formatCount(d.expectedCount) }}
                </span>
              </div>
            </button>
          </div>

          <button
            v-if="filteredSpots.length > 6"
            type="button"
            class="mc-mat-planner__more-btn"
            @click="showAllCompactRoutes = !showAllCompactRoutes"
          >
            {{ showAllCompactRoutes ? "收起至前 6 条路线 ▲" : `展开全部 ${filteredSpots.length} 条路线 ▼` }}
          </button>
        </div>

        <!-- 选中路线详情卡片 -->
        <div v-if="selectedSpotResult" class="mc-mat-planner__detail-card">
          <div class="mc-mat-planner__detail-head">
            <div class="mc-mat-planner__detail-heading">
              <h3>{{ selectedSpotResult.spot.name }}</h3>
              <p>{{ selectedSpotResult.spot.convenienceNote }}</p>
            </div>
            <div class="mc-mat-planner__detail-actions">
              <component
                :is="resolveMapLink(selectedSpotResult.spot.mapUrl, selectedSpotResult.spot.coords).href ? 'a' : 'RouterLink'"
                v-bind="resolveMapLink(selectedSpotResult.spot.mapUrl, selectedSpotResult.spot.coords)"
                class="mc-mat-planner__action-link"
              >
                坐标 {{ selectedSpotResult.spot.coords }}
              </component>
              <RouterLink :to="selectedSpotResult.spot.mobPageUrl" class="mc-mat-planner__action-link">
                怪物与掉落表
              </RouterLink>
            </div>
          </div>

          <!-- 钓鱼点钓竿选择栏 -->
          <div v-if="selectedSpotResult.spot.kind === 'fishing'" class="mc-mat-planner__rod-strip">
            <span class="mc-mat-planner__label">钓竿</span>
            <div class="mc-mat-planner__btn-group">
              <button
                v-for="r in FISHING_ROD_OPTIONS"
                :key="r.id"
                type="button"
                class="mc-mat-planner__btn"
                :class="{ 'is-active': fishingRodId === r.id }"
                @click="fishingRodId = r.id"
              >
                {{ r.name }}
              </button>
            </div>
          </div>

          <!-- 4 格核心数据摘要 -->
          <div class="mc-mat-planner__stats-row">
            <div class="mc-mat-planner__stat-card">
              <span class="mc-mat-planner__stat-label">{{ durationMinutes }} 分钟预计频次</span>
              <strong class="mc-mat-planner__stat-value">
                {{ selectedSpotResult.expectedActions }} {{ selectedSpotResult.actionUnit }}
              </strong>
              <small>{{ selectedSpotResult.actionsPerHour }} {{ selectedSpotResult.actionUnit }}/小时</small>
            </div>
            <div class="mc-mat-planner__stat-card">
              <span class="mc-mat-planner__stat-label">货币与杂物出售</span>
              <strong class="mc-mat-planner__stat-value">
                {{ formatCurrencyBreakdown(selectedSpotResult.liquidCopperTotal) }}
              </strong>
              <small>合计 {{ selectedSpotResult.liquidCopperTotal }} 铜钱</small>
            </div>
            <div class="mc-mat-planner__stat-card">
              <span class="mc-mat-planner__stat-label">产出总折算价值</span>
              <strong class="mc-mat-planner__stat-value">
                {{ selectedSpotResult.totalValueEquivCopper.toLocaleString("zh-CN") }} 铜
              </strong>
              <small>约 {{ selectedSpotResult.valuePerHourCopper.toLocaleString("zh-CN") }} 铜/小时</small>
            </div>
            <div class="mc-mat-planner__stat-card">
              <span class="mc-mat-planner__stat-label">强度与交通</span>
              <strong class="mc-mat-planner__stat-value">{{ selectedSpotResult.safetyLabel }}</strong>
              <small>{{ selectedSpotResult.safetyDetail }}</small>
            </div>
          </div>

          <!-- 打法与路线要点 -->
          <div class="mc-mat-planner__note-box">
            <p>{{ selectedSpotResult.spot.tacticsNote }}</p>
            <p v-if="selectedSpotResult.spot.dungeonConfig?.firstClearBonusNote" class="mc-mat-planner__first-bonus">
              首通奖励：{{ selectedSpotResult.spot.dungeonConfig.firstClearBonusNote }}
            </p>
            <p v-if="advancedTips && selectedSpotResult.spot.kind === 'wild'" class="mc-mat-planner__adv-note">
              覆盖刷怪笼：{{ selectedSpotResult.activeSpawnersCount }} / 区域共
              {{ selectedSpotResult.spot.totalLandmarkSpawners }} 处｜{{
                selectedSpotResult.spawnerBottlenecked
                  ? "当前清怪速度已贴近 18 格激活圈刷新上限"
                  : "受当前输出与移动间隔限制，尚未触及刷怪笼上限"
              }}
            </p>
          </div>

          <!-- NPC 兑换与精炼折算 -->
          <div v-if="selectedSpotResult.conversions.length" class="mc-mat-planner__section">
            <div class="mc-mat-planner__sec-head">NPC 兑换与元素折算</div>
            <div class="mc-mat-planner__conv-grid">
              <div
                v-for="cv in selectedSpotResult.conversions"
                :key="cv.key"
                class="mc-mat-planner__conv-card"
                :class="{ 'is-accent': cv.highlight }"
              >
                <McTexture :src="cv.toMeta.icon" :alt="cv.toMeta.name" class="mc-mat-planner__icon-md" />
                <div class="mc-mat-planner__conv-text">
                  <div class="mc-mat-planner__conv-line">
                    <span>{{ cv.fromText }} → </span>
                    <RouterLink :to="cv.toMeta.url">
                      <strong>{{ cv.toMeta.name }} ×{{ formatCount(cv.convertedCount) }}</strong>
                    </RouterLink>
                  </div>
                  <div class="mc-mat-planner__conv-sub">
                    <RouterLink :to="cv.npcUrl">{{ cv.npcName }}</RouterLink>
                    <span v-if="cv.remainderText"> · {{ cv.remainderText }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 直接产出明细表 -->
          <div class="mc-mat-planner__section">
            <div class="mc-mat-planner__sec-head">
              {{ durationMinutes }} 分钟预计直接掉落（{{ selectedSpotResult.drops.length }} 项）
            </div>
            <div class="mc-mat-planner__table-wrap">
              <table class="mc-mat-planner__table">
                <thead>
                  <tr>
                    <th>物品</th>
                    <th class="is-num">预计数量</th>
                    <th class="is-num">每小时</th>
                    <th>用途或出售价格</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="d in selectedSpotResult.drops" :key="d.itemId">
                    <td>
                      <div class="mc-mat-planner__item-cell">
                        <McTexture :src="d.meta.icon" :alt="d.meta.name" class="mc-mat-planner__icon-sm" />
                        <RouterLink :to="d.meta.url">{{ d.meta.name }}</RouterLink>
                        <span v-if="d.alchemistBonusCount > 0" class="mc-mat-planner__alch-pill">
                          炼丹师 +{{ formatCount(d.alchemistBonusCount) }}
                        </span>
                      </div>
                    </td>
                    <td class="is-num"><strong>{{ formatCount(d.expectedCount) }}</strong></td>
                    <td class="is-num">{{ formatCount(d.perHourRate) }}</td>
                    <td class="is-muted">
                      <template v-if="d.meta.category === 'junk' && d.meta.sellCopper > 0">
                        收购价 {{ d.meta.sellCopper }} 铜（约 {{ Math.round(d.expectedCount * d.meta.sellCopper) }} 铜）
                      </template>
                      <template v-else-if="d.meta.category === 'currency'">
                        合 {{ Math.round(d.expectedCount * d.meta.sellCopper) }} 铜钱
                      </template>
                      <template v-else-if="d.meta.category === 'element'">
                        5:1 换精炼元素约 {{ formatCount(d.expectedCount / 5) }} 个
                      </template>
                      <template v-else-if="d.meta.category === 'task'">
                        交给区域 NPC 换原核、矿锭或药引
                      </template>
                      <template v-else-if="d.meta.category === 'token'">
                        七星防具/六阶武器材料，或找旅行收藏家兑换
                      </template>
                      <template v-else-if="d.meta.category === 'core'">
                        防具锻核或武器雏形兑换材料
                      </template>
                      <template v-else-if="d.meta.category === 'enchant'">
                        4 / 16 / 64 枚分别换壹 / 贰 / 叁级附灵石
                      </template>
                      <template v-else>炼丹或补给材料</template>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== 视图 2：换装与强化缺口计算 ==================== -->
    <section v-else-if="activeTab === 'upgrade'" class="mc-mat-planner__card-panel">
      <div class="mc-mat-planner__upgrade-bar">
        <div class="mc-mat-planner__bar-row">
          <div class="mc-mat-planner__group">
            <span class="mc-mat-planner__label">目标品阶</span>
            <div class="mc-mat-planner__btn-group">
              <button
                v-for="t in [2, 3, 4, 5, 6] as const"
                :key="t"
                type="button"
                class="mc-mat-planner__btn"
                :class="{ 'is-active': targetTier === t }"
                @click="targetTier = t"
              >
                {{ t === 6 ? "六阶" : `${t}阶` }}
              </button>
            </div>
          </div>

          <label class="mc-mat-planner__check">
            <input v-model="includeArmor" type="checkbox" />
            <span>四件防具升阶</span>
          </label>

          <label class="mc-mat-planner__check">
            <input v-model="includeWeapon" type="checkbox" />
            <span>
              新做武器
              <small v-if="job === 'alchemist' && targetTier <= 3">（三阶沿用初始丹炉）</small>
            </span>
          </label>

          <div class="mc-mat-planner__group">
            <span class="mc-mat-planner__label">强化</span>
            <select
              v-model.number="weaponEnhanceLevel"
              class="mc-mat-planner__select"
              :disabled="upgradeLimits.maxAllowedWeaponEnhance === 0"
              aria-label="目标武器强化锻数"
            >
              <option :value="0">不强化</option>
              <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 1" :value="1">一锻</option>
              <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 2" :value="2">二锻</option>
              <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 3" :value="3">三锻</option>
              <option v-if="upgradeLimits.maxAllowedWeaponEnhance >= 4" :value="4">四锻</option>
            </select>
          </div>

          <div class="mc-mat-planner__group">
            <span class="mc-mat-planner__label">附灵</span>
            <select
              v-model.number="enchantLevel"
              class="mc-mat-planner__select"
              :disabled="upgradeLimits.maxAllowedEnchant === 0"
              aria-label="全身附灵等级"
            >
              <option :value="0">不计附灵</option>
              <option v-if="upgradeLimits.maxAllowedEnchant >= 1" :value="1">壹级（4碎片/件）</option>
              <option v-if="upgradeLimits.maxAllowedEnchant >= 2" :value="2">贰级（16碎片/件）</option>
              <option v-if="upgradeLimits.maxAllowedEnchant >= 3" :value="3">叁级（64碎片/件）</option>
            </select>
          </div>

          <label v-if="targetTier === 6" class="mc-mat-planner__check">
            <input v-model="claimFirstClearCores" type="checkbox" />
            <span>扣除首通必给血珀/镔铁</span>
          </label>
        </div>

        <!-- 二至五阶防具五行分配 -->
        <div v-if="includeArmor && targetTier < 6" class="mc-mat-planner__bar-row">
          <div class="mc-mat-planner__group">
            <span class="mc-mat-planner__label">防具五行</span>
            <select v-model="armorPreset" class="mc-mat-planner__select" aria-label="防具五行套装配比">
              <option v-for="p in ARMOR_ELEMENT_PRESETS" :key="p.id" :value="p.id">{{ p.label }}</option>
              <option value="custom">自定义件数</option>
            </select>
          </div>
          <div class="mc-mat-planner__el-stepper">
            <label v-for="el in ['metal', 'wood', 'water', 'fire', 'earth'] as ElementId[]" :key="el">
              <span>{{ ELEMENT_LABELS[el] }}</span>
              <input
                :value="armorElements[el]"
                type="number"
                min="0"
                max="4"
                class="mc-mat-planner__num mc-mat-planner__num--xs"
                @input="onCustomElementInput(el, ($event.target as HTMLInputElement).value)"
              />
            </label>
            <span class="mc-mat-planner__piece-count" :class="{ 'is-mismatch': armorPieceSum !== 4 }">
              合计 {{ armorPieceSum }} 件
            </span>
          </div>
        </div>
      </div>

      <div class="mc-mat-planner__summary-strip">
        <div>
          <strong>剩余材料预计刷取时间：{{ formatMinutesText(upgradePlan.totalEstimatedMinutes) }}</strong>
          <span>兑换手续费：{{ upgradePlan.currencyFeeNote }}（同地点伴生掉落已合并计时）</span>
        </div>
        <button type="button" class="mc-mat-planner__btn" @click="clearOwnedInventory">
          清零已有库存
        </button>
      </div>

      <div class="mc-mat-planner__table-wrap">
        <table class="mc-mat-planner__table">
          <thead>
            <tr>
              <th>材料</th>
              <th class="is-num">需求</th>
              <th class="is-num">背包已有</th>
              <th class="is-num">缺口</th>
              <th>推荐刷点</th>
              <th class="is-num">预计耗时</th>
              <th>用途明细</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in upgradePlan.bill" :key="row.itemId" :class="{ 'is-done': row.deficit === 0 }">
              <td>
                <div class="mc-mat-planner__item-cell">
                  <McTexture :src="row.meta.icon" :alt="row.meta.name" class="mc-mat-planner__icon-sm" />
                  <RouterLink :to="row.meta.url">{{ row.meta.name }}</RouterLink>
                </div>
              </td>
              <td class="is-num"><strong>{{ row.required }}</strong></td>
              <td class="is-num">
                <input
                  :value="ownedInventory[row.itemId] ?? 0"
                  type="number"
                  min="0"
                  max="99999"
                  class="mc-mat-planner__num"
                  :aria-label="`已有的${row.meta.name}数量`"
                  @input="setOwnedCount(row.itemId, ($event.target as HTMLInputElement).value)"
                />
              </td>
              <td class="is-num">
                <span v-if="row.deficit === 0" class="mc-mat-planner__done-pill">已齐</span>
                <strong v-else class="mc-mat-planner__deficit">{{ row.deficit }}</strong>
              </td>
              <td>
                <button
                  v-if="row.recommendedSpotId && row.deficit > 0"
                  type="button"
                  class="mc-mat-planner__jump-btn"
                  @click="jumpToSpotDetail(row.recommendedSpotId)"
                >
                  {{ row.recommendedSpotName }}
                </button>
                <span v-else class="is-muted">{{ row.recommendedSpotName }}</span>
              </td>
              <td class="is-num">{{ row.deficit === 0 ? "—" : formatMinutesText(row.estimatedMinutes) }}</td>
              <td class="is-muted">{{ row.usageNote }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mc-mat-planner__section">
        <div class="mc-mat-planner__sec-head">刷取与锻造顺序</div>
        <ol class="mc-mat-planner__steps">
          <li v-for="st in upgradePlan.steps" :key="st.step" class="mc-mat-planner__step">
            <span class="mc-mat-planner__step-num">{{ st.step }}</span>
            <div class="mc-mat-planner__step-content">
              <div class="mc-mat-planner__step-title">
                <strong>{{ st.title }}</strong>
                <span v-if="st.estimatedMinutes" class="mc-mat-planner__time-pill">
                  {{ formatMinutesText(st.estimatedMinutes) }}
                </span>
                <RouterLink :to="st.spotOrNpcUrl" class="mc-mat-planner__step-url">坐标 / NPC</RouterLink>
              </div>
              <p>{{ st.detail }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- ==================== 视图 3：20 路线效率对比表 ==================== -->
    <section v-else class="mc-mat-planner__card-panel">
      <div class="mc-mat-planner__matrix-head">
        <span class="mc-mat-planner__label">
          当前按 {{ combatProfile.jobName }}（Lv.{{ combatProfile.playerLevel }}）测算，排序依据：
        </span>
        <div class="mc-mat-planner__btn-group">
          <button
            v-for="[k, label] in [
              ['score', '匹配分'],
              ['equiv', '总折算/时'],
              ['liquid', '变现铜/时'],
              ['metal', '金/时'],
              ['wood', '木/时'],
              ['water', '水/时'],
              ['fire', '火/时'],
              ['earth', '土/时'],
            ] as const"
            :key="k"
            type="button"
            class="mc-mat-planner__btn"
            :class="{ 'is-active': matrixSort === k }"
            @click="matrixSort = k"
          >
            {{ label }}
          </button>
        </div>
      </div>

      <div class="mc-mat-planner__table-wrap">
        <table class="mc-mat-planner__table is-compact">
          <thead>
            <tr>
              <th>路线</th>
              <th class="is-num">等级段</th>
              <th>强度</th>
              <th class="is-num">每小时频次</th>
              <th class="is-num">变现铜/时</th>
              <th class="is-num">总折算/时</th>
              <th class="is-num">金</th>
              <th class="is-num">木</th>
              <th class="is-num">水</th>
              <th class="is-num">火</th>
              <th class="is-num">土</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in sortedMatrixSpots" :key="r.spot.id">
              <td>
                <button
                  type="button"
                  class="mc-mat-planner__jump-btn"
                  @click="jumpToSpotDetail(r.spot.id)"
                >
                  {{ r.spot.shortName }}
                </button>
                <span class="mc-mat-planner__sub-region">{{ r.spot.regionName }}</span>
              </td>
              <td class="is-num">{{ r.spot.recommendedLevel[0] }}~{{ r.spot.recommendedLevel[1] }}</td>
              <td>
                <span class="mc-mat-planner__safety" :class="`is-${r.safety}`">{{ r.safetyLabel }}</span>
              </td>
              <td class="is-num">{{ r.actionsPerHour }} {{ r.actionUnit }}</td>
              <td class="is-num">
                {{ Math.round(r.liquidCopperTotal * (60 / Math.max(1, durationMinutes))).toLocaleString("zh-CN") }}
              </td>
              <td class="is-num"><strong>{{ r.valuePerHourCopper.toLocaleString("zh-CN") }}</strong></td>
              <td class="is-num">{{ getElementPerHour(r, "metal") || "—" }}</td>
              <td class="is-num">{{ getElementPerHour(r, "wood") || "—" }}</td>
              <td class="is-num">{{ getElementPerHour(r, "water") || "—" }}</td>
              <td class="is-num">{{ getElementPerHour(r, "fire") || "—" }}</td>
              <td class="is-num">{{ getElementPerHour(r, "earth") || "—" }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.mc-mat-planner {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-block: 14px 22px;
  padding: 14px 16px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 14px;
  background: var(--vp-c-bg-alt, #f6f6f7);
  color: var(--vp-c-text, #3c3c43);
  font-size: 13px;

  /* 顶部控制台 */
  &__toolbar {
    display: flex;
    flex-direction: column;
    gap: 9px;
    padding-bottom: 11px;
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__bar-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }

  &__group {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;

    &--right {
      margin-left: auto;

      @container (max-width: 720px) {
        margin-left: 0;
      }
    }
  }

  &__presets {
    margin-left: auto;

    @container (max-width: 820px) {
      margin-left: 0;
    }
  }

  &__label {
    font-size: 12px;
    font-weight: 600;
    color: var(--vp-c-text-mute, #666);
    white-space: nowrap;
  }

  &__unit {
    font-size: 12px;
    color: var(--vp-c-text-mute, #666);
  }

  &__btn-group {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  &__btn {
    padding: 4px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 7px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 0.15s, background-color 0.15s, color 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, #c4432b);
    }

    &.is-active {
      border-color: var(--vp-c-accent, #c4432b);
      background: var(--vp-c-accent, #c4432b);
      color: #fff;
    }
  }

  &__preset-pill {
    padding: 3px 8px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 99px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text-mute, #555);
    font: inherit;
    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s, background-color 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, #c4432b);
      color: var(--vp-c-text, #222);
    }

    &.is-active {
      border-color: var(--vp-c-accent, #c4432b);
      background: color-mix(in srgb, var(--vp-c-accent, #c4432b) 12%, var(--vp-c-bg-elv, #fff));
      color: var(--vp-c-accent, #c4432b);
      font-weight: 600;
    }
  }

  &__select {
    padding: 4px 8px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 7px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font: inherit;
    font-size: 12px;
    max-width: 100%;

    &--grow {
      min-width: 210px;
      flex: 1;
    }

    &:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  }

  &__num {
    width: 60px;
    padding: 4px 6px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 7px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font: inherit;
    font-size: 12px;
    font-variant-numeric: tabular-nums;

    &--xs {
      width: 44px;
      padding: 2px 5px;
    }
  }

  /* 与 McEquipmentCalc 一致的开关样式 */
  &__switch {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    cursor: pointer;
    user-select: none;

    input {
      position: absolute;
      opacity: 0;
      width: 0;
      height: 0;

      &:focus-visible + .mc-mat-planner__switch-track {
        outline: 2px solid var(--vp-c-accent, #c4432b);
        outline-offset: 2px;
      }
    }

    &-track {
      position: relative;
      width: 32px;
      height: 18px;
      border-radius: 99px;
      background: var(--vp-c-border-hard, #b8b8be);
      transition: background-color 0.18s;

      &::after {
        content: "";
        position: absolute;
        top: 2px;
        left: 2px;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: #fff;
        transition: transform 0.18s;
      }
    }

    &.is-on &-track {
      background: #e59a1a;

      &::after {
        transform: translateX(14px);
      }
    }

    &-text {
      font-size: 12px;
      font-weight: 600;
    }
  }

  &__check {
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

  &__alert {
    padding: 7px 11px;
    border-radius: 8px;
    border: 1px solid #d9a300;
    background: rgba(245, 179, 1, 0.12);
    font-size: 12px;
    line-height: 1.5;
  }

  &__hud-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 12px;
    padding: 7px 10px;
    border-radius: 9px;
    background: var(--vp-c-bg-elv, #fff);
    border: 1px dashed var(--vp-c-border, #c8ccd0);
  }

  &__hud-pills {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px 8px;
  }

  &__pill {
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    padding-right: 8px;
    border-right: 1px solid var(--vp-c-divider, #e2e2e3);

    &:last-child {
      border-right: none;
      padding-right: 0;
    }
  }

  &__hud-note {
    font-size: 11.5px;
    color: var(--vp-c-text-mute, #666);
    line-height: 1.45;
  }

  /* 视图切换导航 */
  &__nav-row {
    display: flex;
  }

  &__view-tabs {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 3px;
    border-radius: 9px;
    background: var(--vp-c-bg-elv, #fff);
    border: 1px solid var(--vp-c-border, #d0d7de);
    width: 100%;
  }

  &__view-tab {
    flex: 1 1 170px;
    padding: 6px 10px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--vp-c-text-mute, #555);
    font: inherit;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.15s, color 0.15s;

    &:hover {
      color: var(--vp-c-text, #222);
    }

    &.is-active {
      background: var(--vp-c-accent, #c4432b);
      color: #fff;
    }
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  &__filter-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    padding: 8px 12px;
    border-radius: 10px;
    background: var(--vp-c-bg-elv, #fff);
    border: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__focus-wrap {
    flex: 1 1 250px;
  }

  /* 自适应主从布局：宽容器左右分栏，标准文章宽度上下排列（上方双列路线网格 + 下方全宽详情） */
  &__master-detail {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    align-items: start;

    @container (min-width: 860px) {
      grid-template-columns: 295px minmax(0, 1fr);
    }
  }

  &__routes-col {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__route-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;

    @container (max-width: 540px) {
      grid-template-columns: 1fr;
    }

    @container (min-width: 860px) {
      grid-template-columns: 1fr;
      max-height: 740px;
      overflow-y: auto;
      padding-right: 3px;
    }
  }

  &__more-btn {
    padding: 5px 10px;
    border: 1px dashed var(--vp-c-border, #c2c2c4);
    border-radius: 8px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text-mute, #555);
    font: inherit;
    font-size: 12px;
    cursor: pointer;

    &:hover {
      border-color: var(--vp-c-accent, #c4432b);
      color: var(--vp-c-accent, #c4432b);
    }
  }

  &__route-card {
    text-align: left;
    padding: 8px 10px;
    border: 1px solid var(--vp-c-border, #d0d7de);
    border-radius: 9px;
    background: var(--vp-c-bg-elv, #fff);
    color: inherit;
    font: inherit;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 5px;
    transition: border-color 0.15s, box-shadow 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, #c4432b);
    }

    &.is-selected {
      border-color: var(--vp-c-accent, #c4432b);
      box-shadow: inset 0 0 0 1px var(--vp-c-accent, #c4432b);
      background: color-mix(in srgb, var(--vp-c-accent, #c4432b) 4%, var(--vp-c-bg-elv, #fff));
    }

    &.is-locked {
      opacity: 0.6;
    }
  }

  &__route-top {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &__rank {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 24px;
    height: 20px;
    padding: 0 4px;
    border-radius: 5px;
    font-size: 11px;
    font-weight: 700;
    background: var(--vp-c-bg-alt, #eee);
    color: var(--vp-c-text-mute, #666);

    &.is-r1 {
      background: #e59a1a;
      color: #fff;
    }
    &.is-r2 {
      background: #4e83e6;
      color: #fff;
    }
    &.is-r3 {
      background: #c57b57;
      color: #fff;
    }
  }

  &__route-title {
    flex: 1;
    min-width: 0;
    font-size: 12.5px;
    font-weight: 700;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__route-score {
    font-size: 13px;
    font-weight: 800;
    color: var(--vp-c-accent, #c4432b);
    font-variant-numeric: tabular-nums;
  }

  &__route-meta {
    display: flex;
    justify-content: space-between;
    gap: 6px;
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
    font-variant-numeric: tabular-nums;
  }

  &__route-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px;
  }

  &__safety,
  &__tag {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 99px;
    font-size: 10.5px;
    font-weight: 600;
    white-space: nowrap;
  }

  &__safety {
    &.is-easy {
      background: rgba(26, 158, 85, 0.14);
      color: #167c43;
    }
    &.is-optimal {
      background: rgba(45, 125, 233, 0.14);
      color: #1f63c2;
    }
    &.is-hard {
      background: rgba(224, 122, 22, 0.16);
      color: #b55900;
    }
    &.is-locked {
      background: rgba(150, 150, 150, 0.18);
      color: #666;
    }
  }

  &__tag {
    &.is-gold {
      background: rgba(229, 154, 26, 0.18);
      color: #a66800;
    }
    &.is-green {
      background: rgba(26, 158, 85, 0.14);
      color: #167c43;
    }
    &.is-blue {
      background: rgba(45, 125, 233, 0.14);
      color: #1f63c2;
    }
    &.is-purple {
      background: rgba(147, 75, 228, 0.15);
      color: #7730c9;
    }
    &.is-warn {
      background: rgba(220, 70, 55, 0.15);
      color: #b82c1e;
    }
  }

  &__drop-chip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 1px 5px;
    border-radius: 4px;
    background: var(--vp-c-bg-alt, #f3f4f6);
    font-size: 10.5px;
    font-variant-numeric: tabular-nums;
  }

  /* 详情卡片与子面板 */
  &__detail-card,
  &__card-panel {
    padding: 14px 16px;
    border-radius: 11px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    background: var(--vp-c-bg-elv, #fff);
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  &__detail-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__detail-heading {
    h3 {
      margin: 0;
      font-size: 16px;
      line-height: 1.35;
    }
    p {
      margin: 3px 0 0;
      font-size: 12px;
      color: var(--vp-c-text-mute, #666);
    }
  }

  &__detail-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__action-link {
    display: inline-flex;
    align-items: center;
    padding: 4px 9px;
    border-radius: 7px;
    border: 1px solid var(--vp-c-border, #c8ccd0);
    background: var(--vp-c-bg-alt, #f6f8fa);
    font-size: 12px;
    font-weight: 500;
    text-decoration: none !important;
    color: var(--vp-c-text, #333) !important;

    &:hover {
      border-color: var(--vp-c-accent, #c4432b);
      color: var(--vp-c-accent, #c4432b) !important;
    }
  }

  &__rod-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border-radius: 8px;
    background: var(--vp-c-bg-alt, #f6f8fa);
  }

  &__stats-row {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;

    @container (max-width: 640px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  &__stat-card {
    padding: 9px 11px;
    border-radius: 8px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__stat-label {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
  }

  &__stat-value {
    font-size: 14px;
    color: var(--vp-c-accent, #c4432b);
    font-variant-numeric: tabular-nums;
    line-height: 1.3;
  }

  &__stat-card small {
    font-size: 11px;
    color: var(--vp-c-text-mute, #777);
    line-height: 1.35;
  }

  &__note-box {
    padding: 9px 12px;
    border-radius: 8px;
    border-left: 3px solid var(--vp-c-accent, #c4432b);
    background: var(--vp-c-bg-alt, #f6f8fa);
    font-size: 12.5px;
    line-height: 1.6;

    p {
      margin: 0 0 4px;
      &:last-child {
        margin-bottom: 0;
      }
    }
  }

  &__first-bonus {
    font-weight: 600;
    color: #a66200;
  }

  &__adv-note {
    padding-top: 5px;
    border-top: 1px dashed var(--vp-c-divider, #ddd);
    font-size: 11.5px;
    color: var(--vp-c-text-mute, #666);
  }

  &__section {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  &__sec-head {
    font-size: 13px;
    font-weight: 700;
    color: var(--vp-c-text, #222);
  }

  &__conv-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
    gap: 8px;
  }

  &__conv-card {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    background: var(--vp-c-bg-alt, #f8f9fa);

    &.is-accent {
      border-color: color-mix(in srgb, var(--vp-c-accent, #c4432b) 40%, var(--vp-c-border, #d0d7de));
    }
  }

  &__conv-text {
    flex: 1;
    min-width: 0;
    font-size: 12px;
    line-height: 1.45;
  }

  &__conv-sub {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
  }

  /* 表格显式覆盖 VuePress Hope 默认 markdown table 边距与 display: block */
  &__table-wrap {
    overflow-x: auto;
    border: 1px solid var(--vp-c-divider, #e2e2e3);
    border-radius: 8px;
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
      font-weight: 600;
      color: var(--vp-c-text-mute, #555);
      white-space: nowrap;
    }

    tbody tr:last-child td {
      border-bottom: none;
    }

    tbody tr:nth-child(2n) {
      background: transparent;
    }

    tbody tr:hover {
      background: var(--vp-c-bg-alt, #f8f9fa);
    }

    tr.is-done td {
      opacity: 0.58;
    }

    &.is-compact {
      th,
      td {
        padding: 6px 8px;
      }
    }

    .is-num {
      text-align: right;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .is-muted {
      font-size: 12px;
      color: var(--vp-c-text-mute, #666);
    }
  }

  &__item-cell {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  &__alch-pill {
    padding: 1px 6px;
    border-radius: 99px;
    font-size: 10.5px;
    font-weight: 600;
    background: rgba(147, 75, 228, 0.14);
    color: #7730c9;
  }

  &__icon-xs {
    width: 15px;
    height: 15px;
    image-rendering: pixelated;
    flex-shrink: 0;
  }

  &__icon-sm {
    width: 20px;
    height: 20px;
    image-rendering: pixelated;
    flex-shrink: 0;
  }

  &__icon-md {
    width: 28px;
    height: 28px;
    image-rendering: pixelated;
    flex-shrink: 0;
  }

  /* 换装缺口视图 */
  &__upgrade-bar {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__el-stepper {
    display: flex;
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

  &__piece-count {
    font-weight: 700;
    color: #167c43;

    &.is-mismatch {
      color: #c4432b;
    }
  }

  &__summary-strip {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px 12px;
    padding: 9px 12px;
    border-radius: 8px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    border: 1px solid var(--vp-c-divider, #e2e2e3);

    strong {
      display: block;
      font-size: 13.5px;
      color: var(--vp-c-accent, #c4432b);
    }

    span {
      font-size: 12px;
      color: var(--vp-c-text-mute, #666);
    }
  }

  &__done-pill {
    padding: 1px 7px;
    border-radius: 99px;
    background: rgba(26, 158, 85, 0.15);
    color: #167c43;
    font-size: 11px;
    font-weight: 600;
  }

  &__deficit {
    color: var(--vp-c-accent, #c4432b);
  }

  &__jump-btn {
    padding: 2px 7px;
    border: 1px solid var(--vp-c-border, #c8ccd0);
    border-radius: 6px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    color: var(--vp-c-accent, #c4432b);
    font: inherit;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;

    &:hover {
      border-color: var(--vp-c-accent, #c4432b);
    }
  }

  &__steps {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  &__step {
    display: flex;
    gap: 10px;
    padding: 9px 11px;
    border-radius: 8px;
    background: var(--vp-c-bg-alt, #f6f8fa);
    border: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__step-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--vp-c-accent, #c4432b);
    color: #fff;
    font-size: 11.5px;
    font-weight: 700;
    flex-shrink: 0;
  }

  &__step-content {
    flex: 1;
    min-width: 0;

    p {
      margin: 3px 0 0;
      font-size: 12px;
      color: var(--vp-c-text-mute, #666);
      line-height: 1.5;
    }
  }

  &__step-title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  &__time-pill {
    padding: 1px 7px;
    border-radius: 99px;
    background: rgba(229, 154, 26, 0.18);
    color: #9b6100;
    font-size: 11px;
    font-weight: 600;
  }

  &__step-url {
    margin-left: auto;
    font-size: 12px;
  }

  /* 20 路线对比表 */
  &__matrix-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  &__sub-region {
    display: block;
    font-size: 11px;
    color: var(--vp-c-text-mute, #777);
    margin-top: 2px;
  }
}

:root[data-theme="dark"] {
  .mc-mat-planner {
    &__alert {
      border-color: #b88a00;
      background: rgba(245, 179, 1, 0.16);
    }

    &__first-bonus {
      color: #f3b44c;
    }

    &__safety {
      &.is-easy {
        background: rgba(46, 204, 113, 0.18);
        color: #5ee397;
      }
      &.is-optimal {
        background: rgba(74, 154, 255, 0.2);
        color: #7eb8ff;
      }
      &.is-hard {
        background: rgba(245, 154, 35, 0.22);
        color: #ffb85c;
      }
      &.is-locked {
        background: rgba(160, 160, 160, 0.2);
        color: #aaa;
      }
    }

    &__tag {
      &.is-gold {
        background: rgba(245, 179, 1, 0.22);
        color: #ffd15c;
      }
      &.is-green {
        background: rgba(46, 204, 113, 0.18);
        color: #5ee397;
      }
      &.is-blue {
        background: rgba(74, 154, 255, 0.2);
        color: #7eb8ff;
      }
      &.is-purple {
        background: rgba(175, 115, 255, 0.22);
        color: #d2a6ff;
      }
      &.is-warn {
        background: rgba(240, 90, 75, 0.22);
        color: #ff8f85;
      }
    }

    &__alch-pill {
      background: rgba(175, 115, 255, 0.22);
      color: #d2a6ff;
    }

    &__done-pill {
      background: rgba(46, 204, 113, 0.2);
      color: #5ee397;
    }

    &__piece-count {
      color: #5ee397;
      &.is-mismatch {
        color: #ff7b6b;
      }
    }

    &__time-pill {
      background: rgba(245, 179, 1, 0.22);
      color: #ffd15c;
    }
  }
}
</style>
