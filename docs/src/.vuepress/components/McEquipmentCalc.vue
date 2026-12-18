<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, useId, watch } from "vue";
import McArmorViewer, { type ArmorSlotVisual, type HeldWeaponVisual } from "./McArmorViewer.vue";
import {
  clampEnchantLvl,
  defaultWeaponEnchantForJob,
  defaultWeaponForJob,
  matchEquipmentPreset,
  QUICK_SETS,
  remapLoadoutForJob,
} from "./equipmentPresetUtils.js";
import { prefs, readTabs } from "../preferences.js";
import {
  ARMOR_ENCHANTS,
  ARMOR_ITEMS,
  ARMOR_SLOTS,
  BLESS_OPTIONS,
  ELEMENT_SET_BONUSES,
  HONOR_PREFIXES,
  JOBS,
  LEGEND_PREFIXES,
  MISSION_BUFFS,
  RACES,
  TRIAL_OPTIONS,
  WEAPON_ENCHANTS,
  WEAPON_ENHANCES,
  WEAPON_ITEMS,
  getWeaponEnhanceMax,
  isWeaponEnhanceEligible,
  type ArmorItemDef,
  type ArmorSlot,
  type BlessId,
  type ElementId,
  type EquipStatBlock,
  type JobId,
  type MissionBuffId,
  type RaceId,
  type TrialId,
  type WeaponEnhanceDef,
  type WeaponItemDef,
} from "../data/equipments.js";

interface ArmorSlotState {
  itemId: string;
  awake: 0 | 1 | 2 | 3;
  legendPrefixId: string;
  honorPrefixId: string;
  enchantId: "" | "defense" | "fire_armor" | "arrow_defense";
  enchantLvl: 1 | 2 | 3;
}

interface WeaponSlotState {
  itemId: string;
  enchantId: "" | "blade" | "bow" | "alchemy" | "speed" | "knockback";
  enchantLvl: 1 | 2 | 3;
  enhances: [number, number, number, number];
}

const job = ref<JobId>("warrior");
const race = ref<RaceId>("shen");
const playerLevel = ref(50);
const enableEnchant = ref(true);
const showSlotBreakdown = ref(false);

// Dropdown checkbox state: beast trials + mission buffs + trial blessing
const buffDropdownOpen = ref(false);
const buffDropdownRef = ref<HTMLElement | null>(null);

const trialState = reactive<Record<TrialId, boolean>>({
  tiger: true,
  dragon: true,
  turtle: true,
  bird: true,
});

const missionState = reactive<Record<MissionBuffId, boolean>>({
  race_side: false,
  race_hide: false,
  ex_te32: false,
  ex_murder: false,
  ex_doctor: false,
  ex_sunday: false,
  ex_sword: false,
});

const selectedBless = ref<BlessId>("");

// 同页多实例时保证 id / radio name 唯一
const uid = useId();
const presetSelectId = `${uid}-preset`;
const levelInputId = `${uid}-lvl`;
const blessRadioName = `${uid}-bless`;
const buffPanelId = `${uid}-buffs`;

function onDocPointerDown(e: PointerEvent) {
  if (!buffDropdownOpen.value) return;
  const el = buffDropdownRef.value;
  if (el && !el.contains(e.target as Node)) {
    buffDropdownOpen.value = false;
  }
}

function onDocKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape" && buffDropdownOpen.value) {
    buffDropdownOpen.value = false;
  }
}

onMounted(() => {
  const { Races, Jobs } = readTabs();
  race.value = RACES.find((item) => item.name === Races)?.id ?? race.value;
  job.value = JOBS.find((item) => item.name === Jobs)?.id ?? job.value;
  playerLevel.value = prefs.level;
  enableEnchant.value = prefs.enchant;
  showSlotBreakdown.value = prefs.breakdown;
  document.addEventListener("pointerdown", onDocPointerDown);
  document.addEventListener("keydown", onDocKeyDown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocPointerDown);
  document.removeEventListener("keydown", onDocKeyDown);
});

const activeBuffCount = computed(() => {
  let n = 0;
  for (const t of TRIAL_OPTIONS) if (trialState[t.id]) n++;
  for (const m of MISSION_BUFFS) if (missionState[m.id]) n++;
  if (selectedBless.value) n++;
  return n;
});

function setAllTrials(val: boolean) {
  for (const t of TRIAL_OPTIONS) trialState[t.id] = val;
}

function setAllMissions(val: boolean) {
  for (const m of MISSION_BUFFS) missionState[m.id] = val;
}

function clearAllSpecialBuffs() {
  setAllTrials(false);
  setAllMissions(false);
  selectedBless.value = "";
}

const armorState = reactive<Record<ArmorSlot, ArmorSlotState>>({
  head: { itemId: "t6_metal_warrior_head", awake: 3, legendPrefixId: "", honorPrefixId: "", enchantId: "defense", enchantLvl: 3 },
  chest: { itemId: "t6_metal_warrior_chest", awake: 3, legendPrefixId: "", honorPrefixId: "", enchantId: "defense", enchantLvl: 3 },
  legs: { itemId: "t6_metal_warrior_legs", awake: 3, legendPrefixId: "", honorPrefixId: "", enchantId: "defense", enchantLvl: 3 },
  feet: { itemId: "t6_metal_warrior_feet", awake: 3, legendPrefixId: "", honorPrefixId: "", enchantId: "defense", enchantLvl: 3 },
});

const weaponState = reactive<WeaponSlotState>({
  itemId: "sword6",
  enchantId: "blade",
  enchantLvl: 3,
  enhances: [0, 0, 0, 0],
});

const armorById = new Map<string, ArmorItemDef>(ARMOR_ITEMS.map((a) => [a.id, a]));
const weaponById = new Map<string, WeaponItemDef>(WEAPON_ITEMS.map((w) => [w.id, w]));
const weaponEnhanceById = new Map<number, WeaponEnhanceDef>(WEAPON_ENHANCES.map((e) => [e.id, e]));
const ENHANCE_SLOT_LABELS = ["一锻", "二锻", "三锻", "四锻"] as const;

const currentJobMeta = computed(() => JOBS.find((j) => j.id === job.value)!);
const currentRaceMeta = computed(() => RACES.find((r) => r.id === race.value)!);

const CATEGORY_ORDER: { key: string; label: string; match: (a: ArmorItemDef) => boolean }[] = [
  { key: "t6", label: "六阶 · 七星圣兽套装", match: (a) => a.category === "set" && a.tier === 6 },
  { key: "legend", label: "六阶 · 传说神器", match: (a) => a.category === "legend" },
  { key: "t5", label: "五阶 · 圣兽套装", match: (a) => a.category === "set" && a.tier === 5 },
  { key: "sp5", label: "五阶 · 千炼特殊防具", match: (a) => a.category === "special" && a.tier === 5 },
  { key: "t4", label: "四阶 · 星宿套装", match: (a) => a.category === "set" && a.tier === 4 },
  { key: "sp4", label: "四阶 · 雨竹特殊防具", match: (a) => a.category === "special" && a.tier === 4 },
  { key: "t3", label: "三阶 · 五行套装", match: (a) => a.category === "set" && a.tier === 3 },
  { key: "t2", label: "二阶 · 五行套装", match: (a) => a.category === "set" && a.tier === 2 },
  { key: "t1", label: "一阶 · 初心者套装", match: (a) => a.category === "set" && a.tier === 1 },
  { key: "fashion", label: "时装头饰", match: (a) => a.category === "fashion" },
];

function getArmorGroupsForSlot(slot: ArmorSlot) {
  const candidates = ARMOR_ITEMS.filter((a) => a.slot === slot && (a.job === "all" || a.job === job.value));
  return CATEGORY_ORDER.map((g) => ({
    key: g.key,
    label: g.label,
    items: candidates.filter(g.match),
  })).filter((g) => g.items.length > 0);
}

/** 按当前职业缓存各部位的分组下拉选项，避免每次重渲染重复全量过滤 */
const armorGroupsBySlot = computed(() => ({
  head: getArmorGroupsForSlot("head"),
  chest: getArmorGroupsForSlot("chest"),
  legs: getArmorGroupsForSlot("legs"),
  feet: getArmorGroupsForSlot("feet"),
}));

const equippedArmor = computed<Record<ArmorSlot, ArmorItemDef | undefined>>(() => ({
  head: armorById.get(armorState.head.itemId),
  chest: armorById.get(armorState.chest.itemId),
  legs: armorById.get(armorState.legs.itemId),
  feet: armorById.get(armorState.feet.itemId),
}));

const equippedWeapon = computed<WeaponItemDef | undefined>(() => weaponById.get(weaponState.itemId));
const weaponEnhanceMax = computed(() => getWeaponEnhanceMax(equippedWeapon.value));
const activeWeaponEnhanceCount = computed(
  () => weaponState.enhances.slice(0, weaponEnhanceMax.value).filter((id) => id > 0).length,
);
const hasActiveWeaponEnhances = computed(() => activeWeaponEnhanceCount.value > 0);

function getWeaponEnhanceOptions(slotIndex: number): WeaponEnhanceDef[] {
  return WEAPON_ENHANCES.filter((enh) => isWeaponEnhanceEligible(enh, equippedWeapon.value, slotIndex));
}

function isEnhanceTakenInOtherSlot(id: number, slotIndex: number): boolean {
  return weaponState.enhances.some((val, idx) => idx !== slotIndex && val === id);
}

function clearWeaponEnhances() {
  weaponState.enhances = [0, 0, 0, 0];
}

function pruneWeaponEnhances() {
  const w = equippedWeapon.value;
  const maxSlots = getWeaponEnhanceMax(w);
  const seen = new Set<number>();
  for (let i = 0; i < 4; i++) {
    const id = weaponState.enhances[i];
    if (!id || i >= maxSlots) {
      weaponState.enhances[i] = 0;
      continue;
    }
    const enh = weaponEnhanceById.get(id);
    if (!enh || !isWeaponEnhanceEligible(enh, w, i) || seen.has(id)) {
      weaponState.enhances[i] = 0;
    } else {
      seen.add(id);
    }
  }
}

const availableWeapons = computed(() =>
  WEAPON_ITEMS.filter((w) => w.job === "all" || w.job === job.value),
);

/** 严格限制仅展示本职及通用武器附灵，禁止选择非本职附灵 */
const availableWeaponEnchants = computed(() =>
  WEAPON_ENCHANTS.filter(
    (enc) => enc.recommendedJobs.includes("all") || enc.recommendedJobs.includes(job.value),
  ),
);

// Resolve 3D viewer material / tint / skull texture for each equipped armor slot
const TIER2_TINT_BY_JOB: Record<JobId, string> = {
  warrior: "#B02E26",
  archer: "#5E7C16",
  alchemist: "#3C44AA",
};

function resolveArmorVisual(item: ArmorItemDef | undefined): ArmorSlotVisual | null {
  if (!item) return null;
  if (item.category === "fashion") {
    if (item.id === "flower_helmet") return { material: "leather", tint: "#A06540" };
    if (item.id === "honor_head7") {
      return { headTexture: "/assets/panling/minecraft/textures/entity/zombie/zombie.png" };
    }
    return { headTexture: `/assets/panling/items/derived/skull_${item.id}.png` };
  }
  if (item.category === "legend") return { material: "diamond" };
  if (item.category === "special") {
    return item.tier === 4
      ? { material: "leather", tint: "#66CCFF" }
      : { material: "leather", tint: "#EE0000" };
  }
  if (item.tier === 1) return { material: "leather", tint: "#FFFFFF" };
  if (item.tier === 2) {
    const j = item.job === "all" ? job.value : item.job;
    return { material: "leather", tint: TIER2_TINT_BY_JOB[j] };
  }
  if (item.tier >= 3 && item.tier <= 5) {
    const j = item.job === "all" ? job.value : item.job;
    if (j === "warrior") return { material: "iron" };
    if (j === "archer") return { material: "gold" };
    return { material: "chainmail" };
  }
  return { material: "diamond" };
}

const viewerSlotStyles = computed<Record<ArmorSlot, ArmorSlotVisual | null>>(() => ({
  head: resolveArmorVisual(equippedArmor.value.head),
  chest: resolveArmorVisual(equippedArmor.value.chest),
  legs: resolveArmorVisual(equippedArmor.value.legs),
  feet: resolveArmorVisual(equippedArmor.value.feet),
}));

const viewerHeldWeapon = computed<HeldWeaponVisual | null>(() => {
  const w = equippedWeapon.value;
  if (!w?.icon) return null;
  return {
    texture: w.icon,
    kind: w.weaponKind,
    id: w.id,
  };
});

/** 根据当前实际穿戴反向匹配快捷整套；缺件、混搭或仅清空防具均准确显示为「自定义配置」 */
const presetDisplay = computed(() =>
  matchEquipmentPreset(
    {
      head: armorState.head.itemId,
      chest: armorState.chest.itemId,
      legs: armorState.legs.itemId,
      feet: armorState.feet.itemId,
    },
    weaponState.itemId,
    job.value,
  ),
);

function getEffectiveArmorEnchantMax(slot: ArmorSlot): number {
  const st = armorState[slot];
  const item = armorById.get(st.itemId);
  if (!item) return 0;
  if (item.category === "legend" && item.awakeTiers) {
    return item.awakeTiers[st.awake]?.enchantMax ?? 0;
  }
  return item.enchantMax;
}

function applyPreset(presetId: string) {
  const j = job.value;
  if (presetId === "clear") {
    for (const s of ARMOR_SLOTS) {
      armorState[s.id].itemId = "";
      armorState[s.id].legendPrefixId = "";
      armorState[s.id].honorPrefixId = "";
    }
    weaponState.itemId = "";
    clearWeaponEnhances();
    return;
  }
  if (!weaponState.itemId) {
    weaponState.itemId = defaultWeaponForJob(j);
    const nw = weaponById.get(weaponState.itemId);
    if (nw && nw.enchantMax > 0) {
      if (!weaponState.enchantId || !availableWeaponEnchants.value.some((e) => e.id === weaponState.enchantId)) {
        weaponState.enchantId = defaultWeaponEnchantForJob(j);
      }
      weaponState.enchantLvl = nw.enchantMax as 1 | 2 | 3;
    }
  }
  if (presetId === "t1") {
    armorState.head.itemId = "helmet1";
    armorState.chest.itemId = "chestplate1";
    armorState.legs.itemId = "leggings1";
    armorState.feet.itemId = "boots1";
    for (const s of ARMOR_SLOTS) {
      armorState[s.id].legendPrefixId = "";
      armorState[s.id].honorPrefixId = "";
    }
    return;
  }
  if (presetId === "legend_atk") {
    armorState.head.itemId = "helmet62";
    armorState.chest.itemId = "chestplate62";
    armorState.legs.itemId = "leggings62";
    armorState.feet.itemId = "boots61";
    for (const s of ARMOR_SLOTS) {
      armorState[s.id].awake = 3;
      armorState[s.id].legendPrefixId = "";
      armorState[s.id].honorPrefixId = "";
      if (!armorState[s.id].enchantId) armorState[s.id].enchantId = "defense";
      armorState[s.id].enchantLvl = 3;
    }
    return;
  }
  const m = presetId.match(/^t([2-6])_([a-z]+)$/);
  if (m) {
    const tier = Number(m[1]);
    const el = m[2];
    for (const s of ARMOR_SLOTS) {
      const id = `t${tier}_${el}_${j}_${s.id}`;
      if (armorById.has(id)) {
        armorState[s.id].itemId = id;
        armorState[s.id].legendPrefixId = "";
        armorState[s.id].honorPrefixId = "";
        const maxE = getEffectiveArmorEnchantMax(s.id);
        if (maxE > 0) {
          if (!armorState[s.id].enchantId) armorState[s.id].enchantId = "defense";
          armorState[s.id].enchantLvl = maxE as 1 | 2 | 3;
        }
      }
    }
  }
}

function applyAllEnchants(kind: "defense" | "fire_armor" | "arrow_defense" | "none") {
  for (const s of ARMOR_SLOTS) {
    if (kind === "none") armorState[s.id].honorPrefixId = "";
    const maxE = getEffectiveArmorEnchantMax(s.id);
    if (kind === "none" || maxE === 0) {
      armorState[s.id].enchantId = "";
    } else {
      armorState[s.id].enchantId = kind;
      armorState[s.id].enchantLvl = maxE as 1 | 2 | 3;
    }
  }
  const w = weaponById.get(weaponState.itemId);
  if (kind === "none" || !w || w.enchantMax === 0) {
    weaponState.enchantId = "";
  } else {
    weaponState.enchantId = defaultWeaponEnchantForJob(job.value);
    weaponState.enchantLvl = w.enchantMax as 1 | 2 | 3;
  }
}

// Keep equipment & weapon enchants strictly job-compatible when switching job
watch(job, (newJob) => {
  const remapped = remapLoadoutForJob(
    {
      head: armorState.head.itemId,
      chest: armorState.chest.itemId,
      legs: armorState.legs.itemId,
      feet: armorState.feet.itemId,
    },
    weaponState.itemId,
    newJob,
    armorById,
    weaponById,
  );
  for (const s of ARMOR_SLOTS) {
    const st = armorState[s.id];
    st.itemId = remapped.armorIds[s.id];
    const maxE = getEffectiveArmorEnchantMax(s.id);
    if (maxE > 0) st.enchantLvl = clampEnchantLvl(maxE, st.enchantLvl);
  }
  weaponState.itemId = remapped.weaponId;
  const nw = weaponById.get(weaponState.itemId);
  // Enforce job-only weapon enchant
  if (
    weaponState.enchantId &&
    !availableWeaponEnchants.value.some((e) => e.id === weaponState.enchantId)
  ) {
    weaponState.enchantId = defaultWeaponEnchantForJob(newJob);
  }
  if (nw && nw.enchantMax > 0) {
    weaponState.enchantLvl = clampEnchantLvl(nw.enchantMax, weaponState.enchantLvl);
  }
  pruneWeaponEnhances();
});

for (const s of ARMOR_SLOTS) {
  watch(
    () => [armorState[s.id].itemId, armorState[s.id].awake],
    () => {
      const maxE = getEffectiveArmorEnchantMax(s.id);
      if (maxE > 0) {
        armorState[s.id].enchantLvl = clampEnchantLvl(maxE, armorState[s.id].enchantLvl);
      }
      const item = armorById.get(armorState[s.id].itemId);
      if (!item?.supportsLegendPrefix) armorState[s.id].legendPrefixId = "";
      if (!item?.supportsHonorPrefix) armorState[s.id].honorPrefixId = "";
    },
  );
}

watch(
  () => weaponState.itemId,
  () => {
    const w = weaponById.get(weaponState.itemId);
    if (w && w.enchantMax > 0) {
      weaponState.enchantLvl = clampEnchantLvl(w.enchantMax, weaponState.enchantLvl);
    }
    pruneWeaponEnhances();
  },
);

interface AggStats {
  armor: number;
  toughness: number;
  maxHealth: number;
  maxHealthPct: number;
  finalHealthFactors: number[];
  speedPct: number;
  finalSpeedFactors: number[];
  kbResistPct: number;
  damageReductionPct: number;
  fireReductionPct: number;
  burnTimeReducePct: number;
  arrowReductionPct: number;
  speedPowerPct: number;
  weaponBaseAtk: number;
  attackSpeed: number | null;
  attackSpeedPct: number;
  atkFlat: number;
  atkPct: number;
  finalAtkFactors: number[];
  finalAtkAdd: number;
  zfCooldownPct: number;
  zfConsumeReducePct: number;
}

function createAgg(): AggStats {
  return {
    armor: 0,
    toughness: 0,
    maxHealth: 0,
    maxHealthPct: 0,
    finalHealthFactors: [],
    speedPct: 0,
    finalSpeedFactors: [],
    kbResistPct: 0,
    damageReductionPct: 0,
    fireReductionPct: 0,
    burnTimeReducePct: 0,
    arrowReductionPct: 0,
    speedPowerPct: 0,
    weaponBaseAtk: 0,
    attackSpeed: null,
    attackSpeedPct: 0,
    atkFlat: 0,
    atkPct: 0,
    finalAtkFactors: [],
    finalAtkAdd: 0,
    zfCooldownPct: 0,
    zfConsumeReducePct: 0,
  };
}

function addStatBlock(target: AggStats, s: EquipStatBlock | undefined) {
  if (!s) return;
  if (s.armor) target.armor += s.armor;
  if (s.toughness) target.toughness += s.toughness;
  if (s.maxHealth) target.maxHealth += s.maxHealth;
  if (s.maxHealthPct) target.maxHealthPct += s.maxHealthPct;
  if (s.finalHealthMultPct) target.finalHealthFactors.push(1 + s.finalHealthMultPct / 100);
  if (s.speedPct) target.speedPct += s.speedPct;
  if (s.finalSpeedMultPct) target.finalSpeedFactors.push(1 + s.finalSpeedMultPct / 100);
  if (s.kbResistPct) target.kbResistPct += s.kbResistPct;
  if (s.damageReductionPct) target.damageReductionPct += s.damageReductionPct;
  if (s.fireReductionPct) target.fireReductionPct += s.fireReductionPct;
  if (s.burnTimeReducePct) target.burnTimeReducePct = Math.max(target.burnTimeReducePct, s.burnTimeReducePct);
  if (s.arrowReductionPct) target.arrowReductionPct += s.arrowReductionPct;
  if (s.speedPowerPct) target.speedPowerPct += s.speedPowerPct;
  if (s.weaponBaseAtk) target.weaponBaseAtk += s.weaponBaseAtk;
  if (s.attackSpeed != null) target.attackSpeed = s.attackSpeed;
  if (s.attackSpeedPct) target.attackSpeedPct += s.attackSpeedPct;
  if (s.atkFlat) target.atkFlat += s.atkFlat;
  if (s.atkPct) target.atkPct += s.atkPct;
  if (s.finalAtkMultPct) target.finalAtkFactors.push(1 + s.finalAtkMultPct / 100);
  if (s.finalAtkAdd) target.finalAtkAdd += s.finalAtkAdd;
  if (s.zfCooldownPct) target.zfCooldownPct += s.zfCooldownPct;
  if (s.zfConsumeReducePct) target.zfConsumeReducePct += s.zfConsumeReducePct;
}

function getArmorBaseStats(slot: ArmorSlot): EquipStatBlock {
  const st = armorState[slot];
  const item = armorById.get(st.itemId);
  if (!item) return {};
  if (item.category === "legend" && item.awakeTiers) {
    return item.awakeTiers[st.awake]?.stats ?? item.stats;
  }
  return item.stats;
}

const ELEMENT_TO_TRIAL: Partial<Record<ElementId, TrialId>> = {
  metal: "tiger",
  wood: "dragon",
  water: "turtle",
  fire: "bird",
};

interface ActiveSetEntry {
  key: string;
  element?: ElementId;
  count: number;
  title: string;
  tierNote: string;
  effects: { title: string; desc: string; active: boolean; permanent?: boolean }[];
  trialAtkPct: number;
  trialMaxHealthPct: number;
  shieldPoints: number;
}

const activeSets = computed<ActiveSetEntry[]>(() => {
  const equipped = ARMOR_SLOTS.map((s) => armorById.get(armorState[s.id].itemId)).filter(
    (x): x is ArmorItemDef => !!x,
  );
  const res: ActiveSetEntry[] = [];

  const beginnerCount = equipped.filter((a) => a.setGroup === "beginner").length;
  if (beginnerCount >= 2) {
    res.push({
      key: "beginner",
      count: beginnerCount,
      title: `初心者套装 (${beginnerCount}/4)`,
      tierNote: "一阶",
      effects: [
        {
          title: "[初心者守护] (4件)",
          desc: "周围没有怪物时缓慢回复生命值",
          active: beginnerCount >= 4,
        },
      ],
      trialAtkPct: 0,
      trialMaxHealthPct: 0,
      shieldPoints: 0,
    });
  }

  const elements: ElementId[] = ["metal", "wood", "water", "fire", "earth"];
  for (const el of elements) {
    const pieces = equipped.filter((a) => a.setGroup === el);
    if (pieces.length < 2) continue;
    const def = ELEMENT_SET_BONUSES[el];
    const minTier = Math.min(...pieces.map((p) => p.tier));
    const has4a = pieces.length === 4 && minTier >= 4;
    const has4b = pieces.length === 4 && minTier >= 5;
    const trialKey = ELEMENT_TO_TRIAL[el];
    const trialDone = trialKey ? trialState[trialKey] : true;

    const effects: ActiveSetEntry["effects"] = [
      {
        title: def.twoPiece.title,
        desc: def.twoPiece.desc,
        active: true,
        permanent: !!def.twoPiece.shieldPoints,
      },
    ];
    if (pieces.length === 4) {
      const job4 = def.fourPieceByJob[job.value];
      effects.push({
        title: job4.title,
        desc: job4.desc,
        active: has4a,
      });
      effects.push({
        title: def.legendFourPiece.title,
        desc: def.legendFourPiece.desc,
        active: has4b && trialDone,
        permanent: has4b && trialDone && (!!def.legendFourPiece.trialAtkPct || !!def.legendFourPiece.trialMaxHealthPct),
      });
    }
    res.push({
      key: el,
      element: el,
      count: pieces.length,
      title: `${def.name}元素套装 · ${def.beast} (${pieces.length}/4)`,
      tierNote: pieces.length === 4 ? `最低 ${minTier} 阶` : "混搭",
      effects,
      trialAtkPct: has4b && trialDone ? def.legendFourPiece.trialAtkPct ?? 0 : 0,
      trialMaxHealthPct: has4b && trialDone ? def.legendFourPiece.trialMaxHealthPct ?? 0 : 0,
      shieldPoints: def.twoPiece.shieldPoints ?? 0,
    });
  }
  return res;
});

interface ComputedTotals {
  baseLevelHp: number;
  raceHealthBoostHp: number;
  missionFlatHp: number;
  maxHealth: number;
  shieldPoints: number;
  armor: number;
  toughness: number;
  armorPhysDR10: number;
  armorPhysDR20: number;
  damageReductionPct: number;
  resistanceDRPct: number;
  totalPhysDR10: number;
  totalPhysDR20: number;
  fireImmune: boolean;
  fireReductionPct: number;
  burnTimeReducePct: number;
  arrowReductionPct: number;
  atkFinal: number;
  atkBaseSum: number;
  atkPctSum: number;
  finalAtkMultPct: number;
  finalAtkAdd: number;
  attackSpeed: number;
  dps: number;
  critDamage: number;
  arrowMainHitDamage: number;
  arrowSideHitDamage: number;
  zfEffectiveStr: number;
  isCrossbow: boolean;
  speedFinalPct: number;
  fullHpSpeedFinalPct: number | null;
  kbResistPct: number;
  speedPowerPct: number;
  zfCooldownPct: number;
  zfConsumeReducePct: number;
  hpScaleAtkBonus: number;
  extraNotes: string[];
}

function computeSnapshot(withEnchant: boolean): ComputedTotals {
  const agg = createAgg();
  const extraNotes: string[] = [];
  let hasHpToAtk = false;
  let fullHpSpeedPct = 0;
  /** 力量效果等级（战神族试炼祝福 / 时装附灵[战斗的]），同名药水效果取最高等级不叠加 */
  let strengthLevel = 0;

  // 0. Race innate blessing + Trial blessing (exact ticks/player/1s.mcfunction rules)
  const raceMeta = currentRaceMeta.value;
  let healthBoostHp = raceMeta.blessing.healthBoostHp ?? 0;
  let resistanceDRPct = raceMeta.blessing.resistancePct ?? 0;
  const fireImmune = !!raceMeta.blessing.fireImmune;
  if (raceMeta.blessing.speedMultPct) {
    agg.finalSpeedFactors.push(1 + raceMeta.blessing.speedMultPct / 100);
  }
  if (raceMeta.blessing.note) extraNotes.push(`${raceMeta.name}庇佑：${raceMeta.blessing.note}`);

  if (selectedBless.value === "shen") {
    if (race.value === "shen") {
      resistanceDRPct = Math.max(resistanceDRPct, 20);
    } else {
      healthBoostHp = Math.max(healthBoostHp, 12);
    }
  } else if (selectedBless.value === "ren") {
    if (race.value === "ren") {
      healthBoostHp = Math.max(healthBoostHp, 12);
    } else {
      resistanceDRPct = Math.max(resistanceDRPct, 20);
    }
  } else if (selectedBless.value === "zhan") {
    strengthLevel = Math.max(strengthLevel, 1);
  }

  // 0b. Mission & hidden quest permanent bonuses (exact system/attribute/misson.mcfunction rules)
  let missionFlatHp = 0;
  if (missionState.race_side) {
    const s = raceMeta.sideQuestStats;
    const applied =
      raceMeta.sideQuestWarriorAtkFlat && job.value === "warrior"
        ? { ...s, atkFlat: raceMeta.sideQuestWarriorAtkFlat }
        : s;
    addStatBlock(agg, applied);
    if (applied.maxHealth) missionFlatHp += applied.maxHealth;
  }
  for (const mb of MISSION_BUFFS) {
    if (mb.id === "race_side" || !missionState[mb.id]) continue;
    const applied =
      mb.warriorAtkFlat && job.value === "warrior" ? { ...mb.stats, atkFlat: mb.warriorAtkFlat } : mb.stats;
    addStatBlock(agg, applied);
    if (applied.maxHealth) missionFlatHp += applied.maxHealth;
  }

  // 1. Armor slots
  for (const s of ARMOR_SLOTS) {
    const st = armorState[s.id];
    const item = armorById.get(st.itemId);
    if (!item) continue;
    addStatBlock(agg, getArmorBaseStats(s.id));
    if (item.passiveNote) extraNotes.push(`${item.name}：${item.passiveNote}`);

    if (item.supportsLegendPrefix && st.legendPrefixId) {
      const lp = LEGEND_PREFIXES.find((x) => x.id === st.legendPrefixId);
      if (lp) {
        if (lp.warriorAtkFlat && job.value === "warrior") {
          addStatBlock(agg, { ...lp.stats, atkFlat: lp.warriorAtkFlat });
        } else {
          addStatBlock(agg, lp.stats);
        }
      }
    }

    if (withEnchant && item.supportsHonorPrefix && st.honorPrefixId) {
      const hp = HONOR_PREFIXES.find((x) => x.id === st.honorPrefixId);
      if (hp) {
        addStatBlock(agg, hp.stats);
        if (hp.hpToAtkScale) hasHpToAtk = true;
        if (hp.fullHpSpeedPct) fullHpSpeedPct += hp.fullHpSpeedPct;
        if (hp.grantsStrength) strengthLevel = Math.max(strengthLevel, hp.grantsStrength);
        if (hp.note) extraNotes.push(`时装附灵[${hp.name}]：${hp.note}`);
      }
    }

    const maxE = getEffectiveArmorEnchantMax(s.id);
    if (withEnchant && maxE > 0 && st.enchantId) {
      const enc = ARMOR_ENCHANTS.find((e) => e.id === st.enchantId);
      const lvl = Math.min(maxE, st.enchantLvl) as 1 | 2 | 3;
      const lvlDef = enc?.levels.find((l) => l.lvl === lvl);
      if (lvlDef) addStatBlock(agg, lvlDef.stats);
    }
  }

  // 2. Weapon slot
  const wItem = weaponById.get(weaponState.itemId);
  if (wItem) {
    addStatBlock(agg, wItem.stats);
    const maxEnh = getWeaponEnhanceMax(wItem);
    for (let idx = 0; idx < maxEnh; idx++) {
      const enhId = weaponState.enhances[idx];
      if (!enhId) continue;
      const enh = weaponEnhanceById.get(enhId);
      if (!enh || !isWeaponEnhanceEligible(enh, wItem, idx)) continue;
      addStatBlock(agg, enh.stats);
      if (enh.note) extraNotes.push(`武器强化[${enh.name}]：${enh.note}`);
    }
    if (withEnchant && wItem.enchantMax > 0 && weaponState.enchantId) {
      const wEnc = availableWeaponEnchants.value.find((e) => e.id === weaponState.enchantId);
      const lvl = Math.min(wItem.enchantMax, weaponState.enchantLvl) as 1 | 2 | 3;
      const lvlDef = wEnc?.levels.find((l) => l.lvl === lvl);
      if (lvlDef && (!lvlDef.jobOnly || lvlDef.jobOnly === job.value)) {
        addStatBlock(agg, lvlDef.stats);
      }
    }
  }

  // 3. Permanent trial set bonuses & Earth shield
  let shieldPoints = 0;
  for (const set of activeSets.value) {
    if (set.trialAtkPct) agg.atkPct += set.trialAtkPct;
    if (set.trialMaxHealthPct) agg.maxHealthPct += set.trialMaxHealthPct;
    shieldPoints += set.shieldPoints;
  }

  // 3b. Strength effect (盘灵机制：每级 +20% 进攻，仅战士/弓箭手生效)
  if (strengthLevel > 0) {
    if (job.value === "warrior" || job.value === "archer") {
      agg.atkPct += 20 * strengthLevel;
    } else {
      extraNotes.push(`力量 ${"I".repeat(strengthLevel)}：仅对战士/弓箭手进攻生效，炼丹师阵法强度不受影响`);
    }
  }

  // 4. Max Health formula (MC Attribute: (base + level + health_boost + op0) * (1 + op1) * prod(op2))
  const safeLvl = Number.isFinite(Number(playerLevel.value)) ? Number(playerLevel.value) : 0;
  const lvlBonusHp = Math.min(10, Math.floor(Math.max(0, safeLvl) / 10)) * 2;
  const baseLevelHp = 20 + lvlBonusHp;
  let maxHealth = (baseLevelHp + healthBoostHp + agg.maxHealth) * (1 + agg.maxHealthPct / 100);
  for (const f of agg.finalHealthFactors) maxHealth *= f;

  // 5. Honor prefix [命脉]
  let hpScaleAtkBonus = 0;
  if (hasHpToAtk) {
    const baseTen = Math.floor(maxHealth / 10);
    hpScaleAtkBonus = job.value === "warrior" ? baseTen * 1.5 : baseTen;
  }

  // 6. Offense formula
  const innateAtk = job.value === "warrior" ? 1 : 0;
  const atkBaseSum = innateAtk + agg.weaponBaseAtk + agg.atkFlat + hpScaleAtkBonus;
  let finalAtkFactor = 1;
  for (const f of agg.finalAtkFactors) finalAtkFactor *= f;
  const finalAtkMultPct = (finalAtkFactor - 1) * 100;
  const atkFinal = atkBaseSum * (1 + agg.atkPct / 100) * finalAtkFactor + agg.finalAtkAdd;
  const attackSpeed = (agg.attackSpeed ?? 4.0) * (1 + agg.attackSpeedPct / 100);
  const dps = job.value === "warrior" ? atkFinal * attackSpeed : 0;
  const critDamage = job.value === "warrior" ? atkFinal * 1.5 : 0;
  const isCrossbow = wItem?.weaponKind === "crossbow";
  const arrowMainHitDamage =
    job.value === "archer" ? Math.ceil(atkFinal * (isCrossbow ? 3.15 : 3.0)) : 0;
  const arrowSideHitDamage =
    job.value === "archer" && isCrossbow ? Math.ceil(atkFinal * 0.2 * 3.15) : 0;
  const zfEffectiveStr = job.value === "alchemist" ? Math.floor(atkFinal) : 0;

  // 7. Armor + Enchant EPF + Resistance DR
  const calcArmorDR = (dmg: number) => {
    const effDef = Math.max(agg.armor / 5, agg.armor - (4 * dmg) / (agg.toughness + 8));
    return Math.min(20, effDef) / 25;
  };
  const armorPhysDR10 = calcArmorDR(10) * 100;
  const armorPhysDR20 = calcArmorDR(20) * 100;
  const damageReductionPct = Math.min(80, agg.damageReductionPct);
  const resFactor = 1 - resistanceDRPct / 100;
  const totalPhysDR10 = (1 - (1 - armorPhysDR10 / 100) * (1 - damageReductionPct / 100) * resFactor) * 100;
  const totalPhysDR20 = (1 - (1 - armorPhysDR20 / 100) * (1 - damageReductionPct / 100) * resFactor) * 100;

  const fireReductionPct = fireImmune ? 100 : Math.min(80, damageReductionPct + agg.fireReductionPct);
  const arrowReductionPct = Math.min(80, damageReductionPct + agg.arrowReductionPct);

  // 8. Speed formula
  let speedMult = 1 + agg.speedPct / 100;
  for (const f of agg.finalSpeedFactors) speedMult *= f;
  const speedFinalPct = speedMult * 100;
  let fullHpSpeedFinalPct: number | null = null;
  if (fullHpSpeedPct > 0) {
    let m2 = 1 + (agg.speedPct + fullHpSpeedPct) / 100;
    for (const f of agg.finalSpeedFactors) m2 *= f;
    fullHpSpeedFinalPct = m2 * 100;
  }

  const kbResistPct = Math.min(100, agg.kbResistPct);
  const zfCooldownPct = Math.min(100, agg.zfCooldownPct);
  const zfConsumeReducePct = Math.min(100, agg.zfConsumeReducePct);

  return {
    baseLevelHp,
    raceHealthBoostHp: healthBoostHp,
    missionFlatHp,
    maxHealth,
    shieldPoints,
    armor: agg.armor,
    toughness: agg.toughness,
    armorPhysDR10,
    armorPhysDR20,
    damageReductionPct,
    resistanceDRPct,
    totalPhysDR10,
    totalPhysDR20,
    fireImmune,
    fireReductionPct,
    burnTimeReducePct: agg.burnTimeReducePct,
    arrowReductionPct,
    atkFinal,
    atkBaseSum,
    atkPctSum: agg.atkPct,
    finalAtkMultPct,
    finalAtkAdd: agg.finalAtkAdd,
    attackSpeed,
    dps,
    critDamage,
    arrowMainHitDamage,
    arrowSideHitDamage,
    zfEffectiveStr,
    isCrossbow,
    speedFinalPct,
    fullHpSpeedFinalPct,
    kbResistPct,
    speedPowerPct: agg.speedPowerPct,
    zfCooldownPct,
    zfConsumeReducePct,
    hpScaleAtkBonus,
    extraNotes,
  };
}

const baseTotals = computed(() => computeSnapshot(false));
const enchantedTotals = computed(() => computeSnapshot(true));
const activeTotals = computed(() =>
  enableEnchant.value ? enchantedTotals.value : baseTotals.value,
);

interface HudIconCell {
  src: string;
  pulse?: boolean;
}

const heartHudRows = computed(() => {
  const cur = activeTotals.value;
  const baseHp = cur.baseLevelHp;
  const totalHp = cur.maxHealth;
  const totalUnits = Math.max(0, Math.round(totalHp));
  const baseUnits = Math.min(totalUnits, Math.round(baseHp));
  const maxDisplayUnits = 60;
  const shownUnits = Math.min(totalUnits, maxDisplayUnits);
  const overflowHp = Math.max(0, totalHp - maxDisplayUnits);

  const cells: HudIconCell[] = [];
  const slotsCount = Math.max(10, Math.ceil(shownUnits / 2));
  for (let i = 0; i < slotsCount; i++) {
    const uStart = i * 2;
    const fill = Math.max(0, Math.min(2, shownUnits - uStart));
    const isBonus = uStart >= baseUnits;
    if (fill === 0) {
      cells.push({ src: "/assets/panling/items/derived/hud_heart_empty.png" });
    } else if (fill === 1) {
      cells.push({
        src: isBonus
          ? "/assets/panling/items/derived/hud_heart_bonus_half.png"
          : "/assets/panling/items/derived/hud_heart_half.png",
        pulse: isBonus,
      });
    } else {
      cells.push({
        src: isBonus
          ? "/assets/panling/items/derived/hud_heart_bonus_full.png"
          : "/assets/panling/items/derived/hud_heart_full.png",
        pulse: isBonus,
      });
    }
  }

  const rows: HudIconCell[][] = [];
  for (let i = 0; i < cells.length; i += 10) {
    rows.push(cells.slice(i, i + 10));
  }

  const shieldCells: HudIconCell[] = [];
  const shieldUnits = Math.round(cur.shieldPoints);
  const shieldFull = Math.floor(shieldUnits / 2);
  const shieldHalf = shieldUnits % 2 === 1;
  for (let i = 0; i < shieldFull; i++) {
    shieldCells.push({ src: "/assets/panling/items/derived/hud_heart_absorb_full.png", pulse: true });
  }
  if (shieldHalf) {
    shieldCells.push({ src: "/assets/panling/items/derived/hud_heart_absorb_half.png", pulse: true });
  }

  return { rows, overflowHp, shieldCells };
});

const armorHudCells = computed<HudIconCell[]>(() => {
  const cur = activeTotals.value;
  const armorUnits = Math.round(cur.armor);
  const hasEnchantDR = cur.damageReductionPct > 0;
  const hasToughness = cur.toughness > 0;
  const cells: HudIconCell[] = [];

  const drSlots = Math.min(10, Math.ceil(cur.damageReductionPct / 8));
  const toughSlots = Math.min(10, Math.ceil(cur.toughness / 2));

  for (let i = 0; i < 10; i++) {
    const uStart = i * 2;
    const fill = Math.max(0, Math.min(2, armorUnits - uStart));
    const isGold = hasEnchantDR && i < drSlots;
    const isCyan = !isGold && hasToughness && i < toughSlots;
    if (fill === 0) {
      cells.push({ src: "/assets/panling/items/derived/hud_armor_empty.png" });
    } else if (fill === 1) {
      cells.push({
        src: isGold
          ? "/assets/panling/items/derived/hud_armor_gold_half.png"
          : isCyan
            ? "/assets/panling/items/derived/hud_armor_bonus_half.png"
            : "/assets/panling/items/derived/hud_armor_half.png",
        pulse: isGold,
      });
    } else {
      cells.push({
        src: isGold
          ? "/assets/panling/items/derived/hud_armor_gold_full.png"
          : isCyan
            ? "/assets/panling/items/derived/hud_armor_bonus_full.png"
            : "/assets/panling/items/derived/hud_armor_full.png",
        pulse: isGold,
      });
    }
  }
  return cells;
});

const atkHudSegments = computed(() => {
  const cur = activeTotals.value;
  const baseNoEnch = baseTotals.value;
  const total = Math.max(0.01, cur.atkFinal);
  const baseRaw = Math.min(total, baseNoEnch.atkBaseSum);
  const pctBoost = Math.max(0, baseNoEnch.atkFinal - baseRaw);
  const enchBoost = enableEnchant.value ? Math.max(0, cur.atkFinal - baseNoEnch.atkFinal) : 0;
  return {
    basePct: (baseRaw / total) * 100,
    pctPct: (pctBoost / total) * 100,
    enchPct: (enchBoost / total) * 100,
    enchDelta: enchBoost,
  };
});

const atkHudIcon = computed(() => {
  const w = weaponById.get(weaponState.itemId);
  if (w?.icon) return w.icon;
  if (job.value === "archer") return "/assets/panling/minecraft/textures/item/bow.png";
  if (job.value === "alchemist") return "/assets/panling/panling/textures/item/ldl.png";
  return "/assets/panling/panling/textures/item/sword1.png";
});

function fmtNum(v: number, digits = 1): string {
  if (!Number.isFinite(v)) return "0";
  const rounded = Number(v.toFixed(digits));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(digits).replace(/\.?0+$/, "");
}

function fmtDelta(diff: number, suffix = "", digits = 1): string {
  if (Math.abs(diff) < 0.005) return "—";
  const sign = diff > 0 ? "+" : "";
  return `${sign}${fmtNum(diff, digits)}${suffix}`;
}

interface SummaryTableRow {
  key: string;
  label: string;
  baseText: string;
  enchantText: string;
  enchantActive: boolean;
  finalText: string;
  detail: string;
  highlight?: boolean;
}

const summaryRows = computed<SummaryTableRow[]>(() => {
  const b = baseTotals.value;
  const a = activeTotals.value;
  const e = enchantedTotals.value;
  const on = enableEnchant.value;

  const hpDiff = e.maxHealth - b.maxHealth;
  const drDiff = e.damageReductionPct - b.damageReductionPct;
  const fireDiff = e.fireReductionPct - b.fireReductionPct;
  const arrowDiff = e.arrowReductionPct - b.arrowReductionPct;
  const atkDiff = e.atkFinal - b.atkFinal;
  const spdDiff = e.speedFinalPct - b.speedFinalPct;
  const kbDiff = e.kbResistPct - b.kbResistPct;

  const hpParts: string[] = [`基础 ${a.baseLevelHp}`];
  if (a.raceHealthBoostHp > 0) hpParts.push(`生命提升 +${a.raceHealthBoostHp}`);
  if (a.missionFlatHp > 0) hpParts.push(`任务 +${a.missionFlatHp}`);
  hpParts.push("含装备与百分比乘区");

  const rows: SummaryTableRow[] = [
    {
      key: "hp",
      label: "最大生命值",
      baseText: `${fmtNum(b.maxHealth)}`,
      enchantText: Math.abs(hpDiff) >= 0.05 ? fmtDelta(hpDiff) : "—",
      enchantActive: on && Math.abs(hpDiff) >= 0.05,
      finalText: `${fmtNum(a.maxHealth)}${a.shieldPoints > 0 ? ` (+${a.shieldPoints} 盾)` : ""}`,
      detail: hpParts.join("，"),
      highlight: true,
    },
    {
      key: "armor",
      label: "护甲 / 韧性",
      baseText: `${fmtNum(b.armor)} / 韧性 ${fmtNum(b.toughness)}`,
      enchantText: "—",
      enchantActive: false,
      finalText: `${fmtNum(a.armor)} / 韧性 ${fmtNum(a.toughness)}`,
      detail: `受 10 伤减免 ${fmtNum(a.armorPhysDR10)}%｜受 20 伤减免 ${fmtNum(a.armorPhysDR20)}%`,
    },
    {
      key: "dr",
      label: "全伤害减免",
      baseText: `${fmtNum(b.damageReductionPct)}%${b.resistanceDRPct > 0 ? ` + 抗性 ${b.resistanceDRPct}%` : ""}`,
      enchantText: fmtDelta(drDiff, "%"),
      enchantActive: on && drDiff > 0,
      finalText: `${fmtNum(a.damageReductionPct)}%${a.resistanceDRPct > 0 ? ` + 抗性 ${a.resistanceDRPct}%` : ""}`,
      detail: `综合承伤减免：10 伤 ${fmtNum(a.totalPhysDR10)}%｜20 伤 ${fmtNum(a.totalPhysDR20)}%（附灵上限 80%，抗性独立乘算）`,
      highlight: (on && drDiff > 0) || a.resistanceDRPct > 0,
    },
    {
      key: "fire_dr",
      label: "火焰伤害减免",
      baseText: b.fireImmune ? "免疫（战神族）" : `${fmtNum(b.fireReductionPct)}%`,
      enchantText: (() => {
        if (a.fireImmune) return "—";
        const parts: string[] = [];
        if (fireDiff > 0) parts.push(fmtDelta(fireDiff, "%"));
        if (e.burnTimeReducePct > 0) parts.push(`灼烧 -${e.burnTimeReducePct}%`);
        return parts.length ? parts.join(" / ") : "—";
      })(),
      enchantActive: on && !a.fireImmune && (fireDiff > 0 || e.burnTimeReducePct > 0),
      finalText: a.fireImmune
        ? "免疫（战神族庇佑）"
        : `${fmtNum(a.fireReductionPct)}%${a.burnTimeReducePct > 0 ? `（灼烧 -${a.burnTimeReducePct}%）` : ""}`,
      detail: a.fireImmune ? "战神族常驻防火效果，完全免疫火焰伤害" : "全减免 + 炎铠附灵叠加，上限 80%",
    },
    {
      key: "arrow_dr",
      label: "箭矢伤害减免",
      baseText: `${fmtNum(b.arrowReductionPct)}%`,
      enchantText: fmtDelta(arrowDiff, "%"),
      enchantActive: on && arrowDiff > 0,
      finalText: `${fmtNum(a.arrowReductionPct)}%`,
      detail: "全减免 + 落矢附灵叠加，上限 80%",
    },
    {
      key: "atk",
      label: currentJobMeta.value.atkLabel,
      baseText: fmtNum(b.atkFinal, 2),
      enchantText: fmtDelta(atkDiff, "", 2),
      enchantActive: on && Math.abs(atkDiff) >= 0.01,
      finalText: fmtNum(a.atkFinal, 2),
      detail: (() => {
        const parts = [`基础 ${fmtNum(a.atkBaseSum, 1)} × (1 + ${fmtNum(a.atkPctSum)}%)`];
        if (a.finalAtkMultPct > 0.05) parts.push(`× ${fmtNum(100 + a.finalAtkMultPct)}%`);
        if (a.finalAtkAdd > 0.05) parts.push(`+ ${fmtNum(a.finalAtkAdd)}`);
        return `${parts.join(" ")}${a.hpScaleAtkBonus > 0 ? `（含命脉 +${fmtNum(a.hpScaleAtkBonus)}）` : ""}`;
      })(),
      highlight: true,
    },
  ];

  if (job.value === "warrior") {
    rows.push({
      key: "dps",
      label: "跳劈暴击 / 理论秒伤",
      baseText: `暴击 ${fmtNum(b.critDamage, 1)} / DPS ${fmtNum(b.dps, 1)}`,
      enchantText: Math.abs(e.dps - b.dps) >= 0.05 ? `DPS ${fmtDelta(e.dps - b.dps, "", 1)}` : "—",
      enchantActive: on && Math.abs(e.dps - b.dps) >= 0.05,
      finalText: `暴击 ${fmtNum(a.critDamage, 1)} / DPS ${fmtNum(a.dps, 1)}`,
      detail: `攻速 ${fmtNum(a.attackSpeed, 1)} 次/秒，暴击按 1.5× 计算（未计技能与临时增益）`,
    });
  }

  if (job.value === "archer") {
    rows.push({
      key: "arrow_hit",
      label: a.isCrossbow ? "弩箭预计单发伤害" : "满蓄箭矢预计伤害",
      baseText: `${b.arrowMainHitDamage}${b.isCrossbow ? `（副箭 ${b.arrowSideHitDamage}×2）` : ""}`,
      enchantText:
        e.arrowMainHitDamage - b.arrowMainHitDamage > 0
          ? `+${e.arrowMainHitDamage - b.arrowMainHitDamage}`
          : "—",
      enchantActive: on && e.arrowMainHitDamage - b.arrowMainHitDamage > 0,
      finalText: `${a.arrowMainHitDamage}${a.isCrossbow ? `（副箭 ${a.arrowSideHitDamage}×2）` : ""}`,
      detail: a.isCrossbow
        ? "弩箭按速度 3.15 × 强度向上取整，散射副箭继承 20% 强度"
        : "满蓄弓箭按速度 3.0 × 强度向上取整（默认不暴击，强化可解锁）",
    });
  }

  if (job.value === "alchemist") {
    const consumeSuffix = (v: number) => (v > 0 ? ` / 不消耗 ${fmtNum(v)}%` : "");
    rows.push({
      key: "zfcool",
      label: "实效阵法强度 / 冷却",
      baseText: `${b.zfEffectiveStr} / 冷却 -${fmtNum(b.zfCooldownPct)}%${consumeSuffix(b.zfConsumeReducePct)}`,
      enchantText: e.zfEffectiveStr - b.zfEffectiveStr > 0 ? `+${e.zfEffectiveStr - b.zfEffectiveStr}` : "—",
      enchantActive: on && e.zfEffectiveStr - b.zfEffectiveStr > 0,
      finalText: `${a.zfEffectiveStr} / 冷却 -${fmtNum(a.zfCooldownPct)}%${consumeSuffix(a.zfConsumeReducePct)}`,
      detail: "游戏内阵法强度最终向下取整生效；冷却缩减与不消耗率来自丹炉、防具与武器强化",
    });
  }

  rows.push(
    {
      key: "speed",
      label: "移动速度",
      baseText: `${fmtNum(b.speedFinalPct)}%`,
      enchantText: fmtDelta(spdDiff, "%"),
      enchantActive: on && Math.abs(spdDiff) >= 0.05,
      finalText:
        a.fullHpSpeedFinalPct != null
          ? `${fmtNum(a.speedFinalPct)}%（满血 ${fmtNum(a.fullHpSpeedFinalPct)}%）`
          : `${fmtNum(a.speedFinalPct)}%`,
      detail: "100% 为默认移速；妖族速度 I 与神速附灵均为最终乘区",
    },
    {
      key: "kb",
      label: "抗击退率",
      baseText: `${fmtNum(b.kbResistPct)}%`,
      enchantText: fmtDelta(kbDiff, "%"),
      enchantActive: on && kbDiff > 0,
      finalText: `${fmtNum(a.kbResistPct)}%`,
      detail: "防具词条 + 仙族支线 + 武器附灵[千斤]，上限 100%",
    },
    {
      key: "speed_power",
      label: "速度力（冷却增益）",
      baseText: `+${fmtNum(b.speedPowerPct)}%`,
      enchantText: "—",
      enchantActive: false,
      finalText: `+${fmtNum(a.speedPowerPct)}%`,
      detail: "来自六阶传说神器、七星词缀[天权]与武器强化[策略]/[神策]/[如意]",
    },
  );

  return rows;
});

const slotBreakdownRows = computed(() => {
  const list: { slotLabel: string; name: string; url?: string; statsText: string; enchantText: string }[] = [];

  const describeStats = (s: EquipStatBlock): string => {
    const p: string[] = [];
    if (s.armor) p.push(`护甲 +${s.armor}`);
    if (s.toughness) p.push(`韧性 +${s.toughness}`);
    if (s.maxHealth) p.push(`生命 +${s.maxHealth}`);
    if (s.maxHealthPct) p.push(`生命 +${s.maxHealthPct}%`);
    if (s.finalHealthMultPct) p.push(`最终生命 ${s.finalHealthMultPct > 0 ? "+" : ""}${s.finalHealthMultPct}%`);
    if (s.damageReductionPct) p.push(`减伤 +${s.damageReductionPct}%`);
    if (s.fireReductionPct) p.push(`火焰减免 +${s.fireReductionPct}%`);
    if (s.burnTimeReducePct) p.push(`灼烧时间 -${s.burnTimeReducePct}%`);
    if (s.arrowReductionPct) p.push(`箭矢减免 +${s.arrowReductionPct}%`);
    if (s.speedPct) p.push(`移速 +${s.speedPct}%`);
    if (s.finalSpeedMultPct) p.push(`最终移速 +${s.finalSpeedMultPct}%`);
    if (s.kbResistPct) p.push(`抗击退 +${s.kbResistPct}%`);
    if (s.weaponBaseAtk) p.push(`基础攻 +${s.weaponBaseAtk}`);
    if (s.attackSpeed) p.push(`攻速 ${s.attackSpeed}`);
    if (s.attackSpeedPct) p.push(`攻速 +${s.attackSpeedPct}%`);
    if (s.atkFlat) p.push(`进攻 +${s.atkFlat}`);
    if (s.atkPct) p.push(`进攻 +${s.atkPct}%`);
    if (s.finalAtkMultPct) p.push(`最终进攻 +${s.finalAtkMultPct}%`);
    if (s.finalAtkAdd) p.push(`最终进攻 +${s.finalAtkAdd}`);
    if (s.speedPowerPct) p.push(`速度力 +${s.speedPowerPct}%`);
    if (s.zfCooldownPct) p.push(`阵法冷却 -${s.zfCooldownPct}%`);
    if (s.zfConsumeReducePct) p.push(`阵法不消耗 +${s.zfConsumeReducePct}%`);
    return p.length ? p.join("、") : "无直接面板属性";
  };

  list.push({
    slotLabel: "种族庇佑",
    name: currentRaceMeta.value.name,
    statsText: currentRaceMeta.value.blessingLabel,
    enchantText: "—",
  });

  const activeTrials = TRIAL_OPTIONS.filter((t) => trialState[t.id]).map((t) => t.name);
  if (activeTrials.length) {
    list.push({
      slotLabel: "圣兽试炼",
      name: `已完成 ${activeTrials.length}/${TRIAL_OPTIONS.length}`,
      statsText: `${activeTrials.join("、")}（用于激活五/六阶 4 件套传说加成）`,
      enchantText: "—",
    });
  }

  for (const mb of MISSION_BUFFS) {
    if (!missionState[mb.id]) continue;
    list.push({
      slotLabel: "任务增益",
      name: mb.name,
      statsText: mb.id === "race_side" ? currentRaceMeta.value.sideQuestLabel : mb.summary,
      enchantText: "—",
    });
  }

  if (selectedBless.value) {
    const bl = BLESS_OPTIONS.find((b) => b.id === selectedBless.value);
    if (bl) {
      list.push({ slotLabel: "试炼祝福", name: bl.name, statsText: bl.summary, enchantText: "—" });
    }
  }

  for (const s of ARMOR_SLOTS) {
    const st = armorState[s.id];
    const item = armorById.get(st.itemId);
    if (!item) {
      list.push({ slotLabel: s.label, name: "未装备", statsText: "—", enchantText: "—" });
      continue;
    }
    let statsStr = describeStats(getArmorBaseStats(s.id));
    if (item.supportsLegendPrefix && st.legendPrefixId) {
      const lp = LEGEND_PREFIXES.find((x) => x.id === st.legendPrefixId);
      if (lp) statsStr += `；[${lp.name}] ${lp.summary}`;
    }
    let enchStr = "无";
    if (!enableEnchant.value) {
      enchStr = "已关闭";
    } else if (item.supportsHonorPrefix && st.honorPrefixId) {
      const hp = HONOR_PREFIXES.find((x) => x.id === st.honorPrefixId);
      enchStr = hp ? `[${hp.name}] ${hp.summary}` : "无";
    } else {
      const maxE = getEffectiveArmorEnchantMax(s.id);
      if (maxE === 0) enchStr = "不可附灵";
      else if (st.enchantId) {
        const enc = ARMOR_ENCHANTS.find((e) => e.id === st.enchantId);
        const l = enc?.levels.find((x) => x.lvl === Math.min(maxE, st.enchantLvl));
        enchStr = l ? `[${l.label}] ${l.summary}` : "无";
      }
    }
    list.push({
      slotLabel: s.label,
      name: item.category === "legend" ? `${item.name}（${st.awake}★）` : item.name,
      url: item.url,
      statsText: statsStr,
      enchantText: enchStr,
    });
  }

  const w = weaponById.get(weaponState.itemId);
  if (!w) {
    list.push({ slotLabel: "主手武器", name: "未装备", statsText: "—", enchantText: "—" });
  } else {
    let enchStr = "无";
    if (!enableEnchant.value) enchStr = "已关闭";
    else if (w.enchantMax === 0) enchStr = "不可附灵";
    else if (weaponState.enchantId) {
      const enc = availableWeaponEnchants.value.find((e) => e.id === weaponState.enchantId);
      const l = enc?.levels.find((x) => x.lvl === Math.min(w.enchantMax, weaponState.enchantLvl));
      enchStr = l ? `[${l.label}] ${l.summary}` : "无";
    }
    let statsStr = describeStats(w.stats);
    const activeEnhParts: string[] = [];
    const maxEnh = getWeaponEnhanceMax(w);
    for (let idx = 0; idx < maxEnh; idx++) {
      const enhId = weaponState.enhances[idx];
      if (!enhId) continue;
      const enh = weaponEnhanceById.get(enhId);
      if (enh && isWeaponEnhanceEligible(enh, w, idx)) {
        activeEnhParts.push(`[${enh.name}] ${enh.summary}`);
      }
    }
    if (activeEnhParts.length) {
      statsStr += `；强化：${activeEnhParts.join("、")}`;
    }
    list.push({
      slotLabel: "主手武器",
      name: w.name,
      url: w.url,
      statsText: statsStr,
      enchantText: enchStr,
    });
  }
  return list;
});

const ENCHANT_LEVEL_LABELS: Record<1 | 2 | 3, string> = { 1: "壹级", 2: "贰级", 3: "叁级" };
</script>

<template>
  <div class="mc-equip-calc">
    <!-- Top Control Bar (2 tidy aligned rows) -->
    <div class="mc-equip-calc__toolbar">
      <div class="mc-equip-calc__bar-row">
        <div class="mc-equip-calc__group">
          <span class="mc-equip-calc__label">职业</span>
          <div class="mc-equip-calc__tabs">
            <button
              v-for="j in JOBS"
              :key="j.id"
              type="button"
              class="mc-equip-calc__btn"
              :class="{ 'is-active': job === j.id }"
              @click="job = j.id"
            >
              {{ j.name }}
            </button>
          </div>
        </div>

        <div class="mc-equip-calc__group">
          <span class="mc-equip-calc__label">种族</span>
          <div class="mc-equip-calc__tabs">
            <button
              v-for="r in RACES"
              :key="r.id"
              type="button"
              class="mc-equip-calc__btn"
              :class="{ 'is-active': race === r.id }"
              :title="r.blessingLabel"
              @click="race = r.id"
            >
              {{ r.name }}
            </button>
          </div>
          <span class="mc-equip-calc__race-hint">{{ currentRaceMeta.blessingLabel }}</span>
        </div>
      </div>

      <div class="mc-equip-calc__bar-row">
        <div class="mc-equip-calc__group">
          <label class="mc-equip-calc__label" :for="presetSelectId">快捷整套</label>
          <select
            :id="presetSelectId"
            class="mc-equip-calc__select"
            :value="presetDisplay"
            @change="applyPreset(($event.target as HTMLSelectElement).value)"
          >
            <option v-if="presetDisplay === 'custom'" value="custom" disabled>自定义配置</option>
            <option v-for="p in QUICK_SETS" :key="p.id" :value="p.id">{{ p.label }}</option>
          </select>
        </div>

        <div class="mc-equip-calc__group">
          <label class="mc-equip-calc__label" :for="levelInputId">等级</label>
          <input
            :id="levelInputId"
            v-model.number="playerLevel"
            type="number"
            min="0"
            max="100"
            step="10"
            class="mc-equip-calc__num"
          />
        </div>

        <div class="mc-equip-calc__group mc-equip-calc__toggles">
          <!-- Multi-select Checkbox Dropdown: Beast Trials & Mission Special Buffs -->
          <div ref="buffDropdownRef" class="mc-equip-dropdown">
            <button
              type="button"
              class="mc-equip-dropdown__trigger"
              :class="{ 'is-open': buffDropdownOpen }"
              :aria-expanded="buffDropdownOpen"
              :aria-controls="buffPanelId"
              aria-haspopup="true"
              @click="buffDropdownOpen = !buffDropdownOpen"
            >
              <span>试炼与任务增益</span>
              <span class="mc-equip-dropdown__count">{{ activeBuffCount }}</span>
              <span class="mc-equip-dropdown__caret">{{ buffDropdownOpen ? "▲" : "▼" }}</span>
            </button>

            <div v-if="buffDropdownOpen" :id="buffPanelId" class="mc-equip-dropdown__panel">
              <div class="mc-equip-dropdown__actions">
                <button type="button" class="mc-equip-calc__chip-btn" @click="setAllTrials(true)">全选圣兽</button>
                <button type="button" class="mc-equip-calc__chip-btn" @click="setAllMissions(true)">全选任务</button>
                <button type="button" class="mc-equip-calc__chip-btn is-muted" @click="clearAllSpecialBuffs">清空</button>
              </div>

              <div class="mc-equip-dropdown__section">
                <div class="mc-equip-dropdown__heading">圣兽试炼（激活五/六阶 4 件套传说加成）</div>
                <label v-for="t in TRIAL_OPTIONS" :key="t.id" class="mc-equip-dropdown__item">
                  <input v-model="trialState[t.id]" type="checkbox" />
                  <span class="mc-equip-dropdown__item-main">
                    <strong>{{ t.name }}</strong>
                    <small>{{ t.summary }}</small>
                  </span>
                </label>
              </div>

              <div class="mc-equip-dropdown__section">
                <div class="mc-equip-dropdown__heading">任务与隐藏任务常驻增益</div>
                <label v-for="mb in MISSION_BUFFS" :key="mb.id" class="mc-equip-dropdown__item">
                  <input v-model="missionState[mb.id]" type="checkbox" />
                  <span class="mc-equip-dropdown__item-main">
                    <strong>{{ mb.name }}</strong>
                    <small>{{ mb.id === "race_side" ? currentRaceMeta.sideQuestLabel : mb.summary }}</small>
                  </span>
                </label>
              </div>

              <div class="mc-equip-dropdown__section">
                <div class="mc-equip-dropdown__heading">试炼祝福（单选其一）</div>
                <label v-for="bl in BLESS_OPTIONS" :key="bl.id || 'none'" class="mc-equip-dropdown__item">
                  <input v-model="selectedBless" type="radio" :name="blessRadioName" :value="bl.id" />
                  <span class="mc-equip-dropdown__item-main">
                    <strong>{{ bl.name }}</strong>
                    <small>{{ bl.summary }}</small>
                  </span>
                </label>
              </div>
            </div>
          </div>

          <label class="mc-equip-calc__switch" :class="{ 'is-on': enableEnchant }">
            <input v-model="enableEnchant" type="checkbox" />
            <span class="mc-equip-calc__switch-track" />
            <span class="mc-equip-calc__switch-text">计入附灵</span>
          </label>
        </div>
      </div>
    </div>

    <!-- Quick Enchant Bar -->
    <div v-if="enableEnchant" class="mc-equip-calc__enchant-bar">
      <span class="mc-equip-calc__enchant-title">
        <img
          src="/assets/panling/panling/textures/item/enchant_stone_armor.png"
          alt=""
          class="mc-equip-calc__mini-icon"
          no-view
        />
        附灵一键填充：
      </span>
      <button type="button" class="mc-equip-calc__chip-btn" @click="applyAllEnchants('defense')">
        满级守御 + 本职武器
      </button>
      <button type="button" class="mc-equip-calc__chip-btn" @click="applyAllEnchants('fire_armor')">
        满级炎铠 + 本职武器
      </button>
      <button type="button" class="mc-equip-calc__chip-btn" @click="applyAllEnchants('arrow_defense')">
        满级落矢 + 本职武器
      </button>
      <button type="button" class="mc-equip-calc__chip-btn is-muted" @click="applyAllEnchants('none')">
        清空附灵
      </button>
    </div>

    <!-- Paperdoll Layout: Left 3D Preview + Right 2x2 Armor Grid & Full-Width Weapon Row -->
    <div class="mc-equip-paperdoll">
      <div class="mc-equip-paperdoll__viewer">
        <McArmorViewer
          :slot-styles="viewerSlotStyles"
          :held-weapon="viewerHeldWeapon"
          :hide-toggles="true"
          :width="232"
          :height="320"
          label="3D 穿戴"
        />
      </div>

      <div class="mc-equip-paperdoll__slots">
        <div class="mc-equip-calc__armor-grid">
          <div v-for="slotMeta in ARMOR_SLOTS" :key="slotMeta.id" class="mc-equip-slot">
            <div class="mc-equip-slot__head">
              <span class="mc-equip-slot__badge">{{ slotMeta.label }}</span>
              <RouterLink
                v-if="equippedArmor[slotMeta.id]"
                :to="equippedArmor[slotMeta.id]!.url"
                class="mc-equip-slot__item-link"
              >
                <McTexture
                  :src="equippedArmor[slotMeta.id]!.icon"
                  :alt="equippedArmor[slotMeta.id]!.name"
                  class="mc-equip-slot__icon"
                  no-view
                />
                <span class="mc-equip-slot__name">{{ equippedArmor[slotMeta.id]!.name }}</span>
              </RouterLink>
              <span v-else class="mc-equip-slot__empty">未装备</span>
            </div>

            <select v-model="armorState[slotMeta.id].itemId" class="mc-equip-calc__select mc-equip-slot__select">
              <option value="">（不装备）</option>
              <optgroup
                v-for="grp in armorGroupsBySlot[slotMeta.id]"
                :key="grp.key"
                :label="grp.label"
              >
                <option v-for="it in grp.items" :key="it.id" :value="it.id">
                  {{ it.name }}{{ it.setName ? ` · ${it.setName.replace(/^[一二三四五六]阶·/, "")}` : "" }}
                </option>
              </optgroup>
            </select>

            <div
              v-if="equippedArmor[slotMeta.id]?.category === 'legend'"
              class="mc-equip-slot__sub"
            >
              <span class="mc-equip-slot__sub-label">觉醒</span>
              <div class="mc-equip-slot__awake">
                <button
                  v-for="lv in ([0, 1, 2, 3] as const)"
                  :key="lv"
                  type="button"
                  class="mc-equip-calc__mini-btn"
                  :class="{ 'is-active': armorState[slotMeta.id].awake === lv }"
                  @click="armorState[slotMeta.id].awake = lv"
                >
                  {{ lv }}★
                </button>
              </div>
            </div>

            <div
              v-if="equippedArmor[slotMeta.id]?.supportsLegendPrefix"
              class="mc-equip-slot__sub"
            >
              <span class="mc-equip-slot__sub-label">七星</span>
              <select v-model="armorState[slotMeta.id].legendPrefixId" class="mc-equip-calc__select is-compact">
                <option value="">无七星词缀</option>
                <option v-for="lp in LEGEND_PREFIXES" :key="lp.id" :value="lp.id">
                  {{ lp.name }}（{{ lp.summary }}）
                </option>
              </select>
            </div>

            <div
              v-if="equippedArmor[slotMeta.id]?.supportsHonorPrefix"
              class="mc-equip-slot__sub"
            >
              <span class="mc-equip-slot__sub-label">附灵</span>
              <select
                v-model="armorState[slotMeta.id].honorPrefixId"
                :disabled="!enableEnchant"
                class="mc-equip-calc__select is-compact"
              >
                <option value="">{{ enableEnchant ? "无时装附灵" : "附灵已关闭" }}</option>
                <option v-for="hp in HONOR_PREFIXES" :key="hp.id" :value="hp.id">
                  {{ hp.name }}（{{ hp.summary }}）
                </option>
              </select>
            </div>

            <div
              v-else-if="equippedArmor[slotMeta.id]"
              class="mc-equip-slot__sub"
            >
              <span class="mc-equip-slot__sub-label">附灵</span>
              <template v-if="getEffectiveArmorEnchantMax(slotMeta.id) === 0">
                <span class="mc-equip-slot__muted">不可附灵</span>
              </template>
              <template v-else-if="!enableEnchant">
                <span class="mc-equip-slot__muted">
                  已关闭（上限 {{ ENCHANT_LEVEL_LABELS[getEffectiveArmorEnchantMax(slotMeta.id) as 1 | 2 | 3] }}）
                </span>
              </template>
              <template v-else>
                <select v-model="armorState[slotMeta.id].enchantId" class="mc-equip-calc__select is-compact">
                  <option value="">无附灵</option>
                  <option v-for="enc in ARMOR_ENCHANTS" :key="enc.id" :value="enc.id">{{ enc.name }}</option>
                </select>
                <select
                  v-if="armorState[slotMeta.id].enchantId"
                  v-model.number="armorState[slotMeta.id].enchantLvl"
                  class="mc-equip-calc__select is-compact is-lvl"
                >
                  <option
                    v-for="lv in ([1, 2, 3] as const).filter((n) => n <= getEffectiveArmorEnchantMax(slotMeta.id))"
                    :key="lv"
                    :value="lv"
                  >
                    {{ ENCHANT_LEVEL_LABELS[lv] }}
                  </option>
                </select>
              </template>
            </div>
          </div>
        </div>

        <!-- Full-Width Horizontal Weapon Card aligned below 2x2 Armor Grid -->
        <div class="mc-equip-slot mc-equip-slot--weapon">
          <div class="mc-equip-slot__weapon-top">
            <div class="mc-equip-slot__head">
              <span class="mc-equip-slot__badge is-weapon">主手武器</span>
              <RouterLink
                v-if="equippedWeapon"
                :to="equippedWeapon!.url"
                class="mc-equip-slot__item-link"
              >
                <McTexture
                  :src="equippedWeapon!.icon"
                  :alt="equippedWeapon!.name"
                  class="mc-equip-slot__icon"
                  no-view
                />
                <span class="mc-equip-slot__name">{{ equippedWeapon!.name }}</span>
              </RouterLink>
              <span v-else class="mc-equip-slot__empty">未装备</span>
            </div>
            <span v-if="equippedWeapon?.branchTag" class="mc-equip-slot__branch">
              {{ equippedWeapon!.branchTag }}
            </span>
          </div>

          <div class="mc-equip-slot__weapon-controls">
            <select v-model="weaponState.itemId" class="mc-equip-calc__select mc-equip-slot__select">
              <option value="">（空手）</option>
              <option v-for="w in availableWeapons" :key="w.id" :value="w.id">
                {{ "★".repeat(w.tier) }} {{ w.name }}
              </option>
            </select>

            <div v-if="equippedWeapon" class="mc-equip-slot__sub mc-equip-slot__weapon-ench">
              <span class="mc-equip-slot__sub-label">附灵</span>
              <template v-if="equippedWeapon!.enchantMax === 0">
                <span class="mc-equip-slot__muted">不可附灵</span>
              </template>
              <template v-else-if="!enableEnchant">
                <span class="mc-equip-slot__muted">
                  已关闭（上限 {{ ENCHANT_LEVEL_LABELS[equippedWeapon!.enchantMax as 1 | 2 | 3] }}）
                </span>
              </template>
              <template v-else>
                <select v-model="weaponState.enchantId" class="mc-equip-calc__select is-compact">
                  <option value="">无附灵</option>
                  <option v-for="enc in availableWeaponEnchants" :key="enc.id" :value="enc.id">
                    {{ enc.name }}
                  </option>
                </select>
                <select
                  v-if="weaponState.enchantId"
                  v-model.number="weaponState.enchantLvl"
                  class="mc-equip-calc__select is-compact is-lvl"
                >
                  <option
                    v-for="lv in ([1, 2, 3] as const).filter((n) => n <= equippedWeapon!.enchantMax)"
                    :key="lv"
                    :value="lv"
                  >
                    {{ ENCHANT_LEVEL_LABELS[lv] }}
                  </option>
                </select>
              </template>
            </div>
          </div>

          <div v-if="equippedWeapon" class="mc-equip-slot__weapon-enhances">
            <div class="mc-equip-slot__enhance-head">
              <span class="mc-equip-slot__sub-label">强化特性</span>
              <span v-if="weaponEnhanceMax === 0" class="mc-equip-slot__muted">不可强化</span>
              <template v-else>
                <span class="mc-equip-slot__muted">
                  {{
                    activeWeaponEnhanceCount > 0
                      ? `已选 ${activeWeaponEnhanceCount}/${weaponEnhanceMax} 锻`
                      : `上限 ${weaponEnhanceMax} 锻`
                  }}
                </span>
                <div class="mc-equip-slot__enhance-actions">
                  <RouterLink to="/equipments/weapon/enhance_affixes.html" class="mc-equip-slot__enhance-link">
                    词条表 ↗
                  </RouterLink>
                  <button
                    v-if="hasActiveWeaponEnhances"
                    type="button"
                    class="mc-equip-slot__enhance-clear"
                    @click="clearWeaponEnhances"
                  >
                    清空
                  </button>
                </div>
              </template>
            </div>
            <div v-if="weaponEnhanceMax > 0" class="mc-equip-slot__enhance-grid">
              <div
                v-for="slotIdx in weaponEnhanceMax"
                :key="slotIdx"
                class="mc-equip-slot__enhance-item"
              >
                <span class="mc-equip-slot__enhance-tag" :class="{ 'is-red': slotIdx === 4 }">
                  {{ ENHANCE_SLOT_LABELS[slotIdx - 1] }}
                </span>
                <select
                  v-model.number="weaponState.enhances[slotIdx - 1]"
                  class="mc-equip-calc__select is-compact mc-equip-slot__enhance-select"
                  :aria-label="`武器${ENHANCE_SLOT_LABELS[slotIdx - 1]}强化特性`"
                >
                  <option :value="0">无特性</option>
                  <option
                    v-for="enh in getWeaponEnhanceOptions(slotIdx - 1)"
                    :key="enh.id"
                    :value="enh.id"
                    :disabled="isEnhanceTakenInOtherSlot(enh.id, slotIdx - 1)"
                  >
                    {{ enh.rarity === "red" ? "★ " : "" }}[{{ enh.name }}] {{ enh.summary }}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Full-Width Aligned Panling HUD Bar Panel -->
    <div class="mc-equip-hud">
      <div class="mc-equip-hud__row">
        <div class="mc-equip-hud__meta">
          <div class="mc-equip-hud__meta-line">
            <span class="mc-equip-hud__title">生命值</span>
            <span class="mc-equip-hud__num is-hp">{{ fmtNum(activeTotals.maxHealth) }}</span>
            <span v-if="activeTotals.maxHealth > activeTotals.baseLevelHp" class="mc-equip-hud__delta">
              (+{{ fmtNum(activeTotals.maxHealth - activeTotals.baseLevelHp) }})
            </span>
          </div>
          <div v-if="activeTotals.shieldPoints > 0" class="mc-equip-hud__tags">
            <span class="mc-equip-hud__shield-tag">+{{ activeTotals.shieldPoints }} 护盾</span>
          </div>
        </div>

        <div class="mc-equip-hud__bars">
          <div v-for="(row, rIdx) in heartHudRows.rows" :key="`hr-${rIdx}`" class="mc-equip-hud__icon-row">
            <img
              v-for="(cell, cIdx) in row"
              :key="`h-${rIdx}-${cIdx}`"
              :src="cell.src"
              alt=""
              class="mc-equip-hud__icon"
              :class="{ 'is-pulse': cell.pulse }"
              no-view
            />
            <span
              v-if="rIdx === heartHudRows.rows.length - 1 && heartHudRows.overflowHp > 0.05"
              class="mc-equip-hud__overflow"
            >
              +{{ fmtNum(heartHudRows.overflowHp) }} HP
            </span>
          </div>
          <div v-if="heartHudRows.shieldCells.length" class="mc-equip-hud__icon-row">
            <img
              v-for="(cell, cIdx) in heartHudRows.shieldCells"
              :key="`sh-${cIdx}`"
              :src="cell.src"
              alt=""
              class="mc-equip-hud__icon is-pulse"
              no-view
            />
          </div>
        </div>
      </div>

      <div class="mc-equip-hud__row">
        <div class="mc-equip-hud__meta">
          <div class="mc-equip-hud__meta-line">
            <span class="mc-equip-hud__title">护甲与减伤</span>
            <span class="mc-equip-hud__num is-armor">{{ fmtNum(activeTotals.armor) }}</span>
          </div>
          <div
            v-if="activeTotals.toughness > 0 || activeTotals.damageReductionPct > 0 || activeTotals.resistanceDRPct > 0"
            class="mc-equip-hud__tags"
          >
            <span v-if="activeTotals.toughness > 0" class="mc-equip-hud__tough-tag">
              韧性 {{ fmtNum(activeTotals.toughness) }}
            </span>
            <span v-if="activeTotals.damageReductionPct > 0" class="mc-equip-hud__dr-tag">
              减伤 {{ fmtNum(activeTotals.damageReductionPct) }}%
            </span>
            <span v-if="activeTotals.resistanceDRPct > 0" class="mc-equip-hud__dr-tag">
              抗性 {{ activeTotals.resistanceDRPct }}%
            </span>
          </div>
        </div>

        <div class="mc-equip-hud__bars">
          <div class="mc-equip-hud__icon-row">
            <img
              v-for="(cell, idx) in armorHudCells"
              :key="`arm-${idx}`"
              :src="cell.src"
              alt=""
              class="mc-equip-hud__icon"
              :class="{ 'is-pulse': cell.pulse }"
              no-view
            />
            <span class="mc-equip-hud__dr-summary">
              综合承伤减免 {{ fmtNum(activeTotals.totalPhysDR10) }}%（20伤 {{ fmtNum(activeTotals.totalPhysDR20) }}%）
            </span>
          </div>
        </div>
      </div>

      <!-- Attack Power Row -->
      <div class="mc-equip-hud__row">
        <div class="mc-equip-hud__meta">
          <div class="mc-equip-hud__meta-line">
            <span class="mc-equip-hud__title">{{ currentJobMeta.atkLabel }}</span>
            <span class="mc-equip-hud__num is-atk">{{ fmtNum(activeTotals.atkFinal, 2) }}</span>
            <span v-if="atkHudSegments.enchDelta >= 0.01" class="mc-equip-hud__delta">
              (+{{ fmtNum(atkHudSegments.enchDelta, 2) }})
            </span>
          </div>
          <div class="mc-equip-hud__tags">
            <span class="mc-equip-hud__atk-tag">
              基础 {{ fmtNum(activeTotals.atkBaseSum, 1) }} × {{ fmtNum(100 + activeTotals.atkPctSum) }}%
            </span>
            <span v-if="activeTotals.finalAtkMultPct > 0.05 || activeTotals.finalAtkAdd > 0.05" class="mc-equip-hud__atk-tag">
              强化{{ activeTotals.finalAtkMultPct > 0.05 ? ` ×${fmtNum(100 + activeTotals.finalAtkMultPct)}%` : "" }}{{ activeTotals.finalAtkAdd > 0.05 ? ` +${fmtNum(activeTotals.finalAtkAdd)}` : "" }}
            </span>
            <span v-if="job === 'warrior'" class="mc-equip-hud__atk-tag">
              攻速 {{ fmtNum(activeTotals.attackSpeed, 1) }}
            </span>
          </div>
        </div>

        <div class="mc-equip-hud__bars">
          <div class="mc-equip-hud__atk-bar-wrap">
            <McTexture :src="atkHudIcon" alt="" class="mc-equip-hud__icon" no-view />
            <div class="mc-equip-hud__atk-track" aria-hidden="true">
              <span class="seg seg--base" :style="{ width: `${atkHudSegments.basePct}%` }" />
              <span class="seg seg--pct" :style="{ width: `${atkHudSegments.pctPct}%` }" />
              <span class="seg seg--ench" :style="{ width: `${atkHudSegments.enchPct}%` }" />
            </div>
            <span v-if="job === 'warrior'" class="mc-equip-hud__dr-summary">
              暴击 <strong>{{ fmtNum(activeTotals.critDamage, 1) }}</strong> · DPS <strong>{{ fmtNum(activeTotals.dps, 1) }}</strong>
            </span>
            <span v-else-if="job === 'archer'" class="mc-equip-hud__dr-summary">
              {{ activeTotals.isCrossbow ? "主箭约" : "满蓄约" }} <strong>{{ activeTotals.arrowMainHitDamage }}</strong> 伤<template v-if="activeTotals.isCrossbow">（副箭 {{ activeTotals.arrowSideHitDamage }}×2）</template>
            </span>
            <span v-else class="mc-equip-hud__dr-summary">
              实效取整 <strong>{{ activeTotals.zfEffectiveStr }}</strong> · 冷却 -{{ fmtNum(activeTotals.zfCooldownPct) }}%
            </span>
          </div>
        </div>
      </div>

      <div class="mc-equip-hud__legend">
        <span><i class="dot dot--base" /> 基础生命</span>
        <span><i class="dot dot--gold" /> 金边：装备/种族/附灵增益</span>
        <span><i class="dot dot--cyan" /> 青边：护甲韧性</span>
        <span><i class="dot dot--absorb" /> 金焰：护盾吸收</span>
      </div>
    </div>

    <!-- Active Set Bonuses & Special Effects -->
    <div v-if="activeSets.length || activeTotals.extraNotes.length" class="mc-equip-sets">
      <div v-for="set in activeSets" :key="set.key" class="mc-equip-set-card">
        <div class="mc-equip-set-card__head">
          <span class="mc-equip-set-card__title">{{ set.title }}</span>
          <span class="mc-equip-set-card__tier">{{ set.tierNote }}</span>
        </div>
        <ul class="mc-equip-set-card__list">
          <li
            v-for="ef in set.effects"
            :key="ef.title"
            :class="{ 'is-inactive': !ef.active, 'is-permanent': ef.permanent }"
          >
            <strong>{{ ef.title }}</strong>：{{ ef.desc }}
            <span v-if="ef.permanent" class="mc-equip-set-card__tag">已计入面板</span>
            <span v-else-if="!ef.active" class="mc-equip-set-card__tag is-off">未激活</span>
          </li>
        </ul>
      </div>

      <div v-if="activeTotals.extraNotes.length" class="mc-equip-set-card is-note">
        <div class="mc-equip-set-card__head">
          <span class="mc-equip-set-card__title">附加特殊效果</span>
        </div>
        <ul class="mc-equip-set-card__list">
          <li v-for="n in activeTotals.extraNotes" :key="n">{{ n }}</li>
        </ul>
      </div>
    </div>

    <!-- Stat Calculation Display Table -->
    <div class="mc-equip-table-wrap">
      <table class="mc-equip-table">
        <thead>
          <tr>
            <th>属性项</th>
            <th>装备基础</th>
            <th>
              附灵加成
              <span class="mc-equip-table__status" :class="{ 'is-on': enableEnchant }">
                {{ enableEnchant ? "已启用" : "已关闭" }}
              </span>
            </th>
            <th>最终合计</th>
            <th>计算说明</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in summaryRows" :key="row.key" :class="{ 'is-highlight': row.highlight }">
            <td class="col-label">{{ row.label }}</td>
            <td class="col-num">{{ row.baseText }}</td>
            <td
              class="col-num col-enchant"
              :class="{ 'is-active': row.enchantActive, 'is-disabled': !enableEnchant && row.enchantText !== '—' }"
            >
              {{ row.enchantText }}
            </td>
            <td class="col-num col-final">{{ row.finalText }}</td>
            <td class="col-detail">{{ row.detail }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Expandable Per-Slot Contribution Table -->
    <div class="mc-equip-breakdown">
      <button
        type="button"
        class="mc-equip-breakdown__toggle"
        @click="showSlotBreakdown = !showSlotBreakdown"
      >
        {{ showSlotBreakdown ? "收起各部位拆解明细 ▲" : "展开各部位拆解明细 ▼" }}
      </button>

      <div v-if="showSlotBreakdown" class="mc-equip-table-wrap">
        <table class="mc-equip-table is-compact">
          <thead>
            <tr>
              <th>部位 / 来源</th>
              <th>当前配置</th>
              <th>基础与词缀属性</th>
              <th>附灵效果</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(r, rIdx) in slotBreakdownRows" :key="`${rIdx}-${r.slotLabel}`">
              <td class="col-label">{{ r.slotLabel }}</td>
              <td>
                <RouterLink v-if="r.url" :to="r.url" class="mc-equip-breakdown__link">{{ r.name }}</RouterLink>
                <span v-else>{{ r.name }}</span>
              </td>
              <td>{{ r.statsText }}</td>
              <td>{{ r.enchantText }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.mc-equip-calc {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-block: 14px 24px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 14px;
  background: var(--vp-c-bg-alt, #f6f6f7);
  color: var(--vp-c-text, #3c3c43);
  font-size: 13px;

  &__toolbar {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__bar-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
  }

  &__group {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  &__race-hint {
    font-size: 11.5px;
    color: var(--vp-c-text-mute, #666);
    padding: 2px 7px;
    border-radius: 6px;
    background: var(--vp-c-bg-elv, #fff);
    border: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__label {
    font-size: 12px;
    font-weight: 600;
    color: var(--vp-c-text-mute, #666);
    white-space: nowrap;
  }

  &__tabs {
    display: inline-flex;
    gap: 4px;
  }

  &__btn {
    padding: 4px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 7px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: border-color 0.15s, background-color 0.15s, color 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
    }

    &.is-active {
      border-color: var(--vp-c-accent, tomato);
      background: var(--vp-c-accent, tomato);
      color: #fff;
    }
  }

  &__select {
    padding: 4px 8px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 7px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12px;
    max-width: 100%;

    &.is-compact {
      padding: 2px 6px;
      font-size: 11.5px;
      flex: 1;
      min-width: 0;
    }

    &.is-lvl {
      flex: 0 0 auto;
      width: 64px;
    }

    &:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
  }

  &__num {
    width: 62px;
    padding: 4px 6px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 7px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  &__toggles {
    margin-left: auto;
    gap: 12px;
    flex-wrap: wrap;
  }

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

      &:focus-visible + .mc-equip-calc__switch-track {
        outline: 2px solid var(--vp-c-accent, tomato);
        outline-offset: 2px;
      }
    }

    &-track {
      position: relative;
      width: 34px;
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
        transform: translateX(16px);
      }
    }

    &-text {
      font-size: 12.5px;
      font-weight: 600;
    }
  }

  &__enchant-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 8px 10px;
    border-radius: 9px;
    background: var(--vp-c-bg-elv, #fff);
    border: 1px dashed var(--vp-c-border, #c2c2c4);
  }

  &__enchant-title {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 600;
    color: var(--vp-c-text-mute, #666);
  }

  &__mini-icon {
    width: 18px;
    height: 18px;
    image-rendering: pixelated;
    display: block;
  }

  &__chip-btn {
    padding: 2px 8px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 6px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    color: var(--vp-c-text, #3c3c43);
    font-size: 11.5px;
    cursor: pointer;
    transition: border-color 0.15s, color 0.15s;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
      color: var(--vp-c-accent, tomato);
    }

    &.is-muted {
      color: var(--vp-c-text-mute, #666);
    }
  }

  &__mini-btn {
    padding: 1px 6px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 5px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    color: var(--vp-c-text, #3c3c43);
    font-size: 11px;
    cursor: pointer;

    &.is-active {
      border-color: #d9822b;
      background: #d9822b;
      color: #fff;
    }
  }

  &__armor-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;

    @media (max-width: 560px) {
      grid-template-columns: 1fr;
    }
  }
}

/* Paperdoll Layout: Left 3D Preview + Right 2x2 Armor Grid + Weapon Row */
.mc-equip-paperdoll {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 12px;
  align-items: stretch;

  &__viewer {
    display: flex;
    justify-content: center;

    :deep(.mc-armor-viewer) {
      margin-block: 0;
      width: 100%;
      background: var(--vp-c-bg-elv, #fff);
    }

    :deep(.mc-armor-viewer__stage) {
      flex: 1 1 auto;
      width: 100% !important;
      height: auto !important;
      min-height: 320px;
    }

    :deep(.mc-armor-viewer__panel) {
      padding-top: 8px;
      border-top: 1px dashed var(--vp-c-divider, #e2e2e3);
    }
  }

  &__slots {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }

  @media (max-width: 780px) {
    grid-template-columns: 1fr;

    &__viewer :deep(.mc-armor-viewer) {
      width: auto;
    }

    &__viewer :deep(.mc-armor-viewer__stage) {
      min-height: 280px;
    }
  }
}

/* Multi-select Checkbox Dropdown */
.mc-equip-dropdown {
  position: relative;

  &__trigger {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 7px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text, #3c3c43);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: border-color 0.15s;

    &:hover,
    &.is-open {
      border-color: var(--vp-c-accent, tomato);
    }
  }

  &__count {
    padding: 0 6px;
    border-radius: 99px;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    background: color-mix(in srgb, var(--vp-c-accent, tomato) 16%, transparent);
    color: var(--vp-c-accent, tomato);
  }

  &__caret {
    font-size: 10px;
    color: var(--vp-c-text-mute, #888);
  }

  &__panel {
    position: absolute;
    top: calc(100% + 6px);
    right: 0;
    z-index: 40;
    width: min(350px, 88vw);
    max-height: 440px;
    overflow-y: auto;
    padding: 10px 12px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 10px;
    background: var(--vp-c-bg-elv, #fff);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.16);
    display: flex;
    flex-direction: column;
    gap: 10px;

    @media (max-width: 640px) {
      left: 0;
      right: auto;
    }
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding-bottom: 6px;
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3);
  }

  &__section {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__heading {
    font-size: 11px;
    font-weight: 700;
    color: var(--vp-c-text-mute, #666);
    margin-bottom: 2px;
  }

  &__item {
    display: flex;
    align-items: flex-start;
    gap: 7px;
    padding: 3px 5px;
    border-radius: 6px;
    cursor: pointer;
    user-select: none;

    &:hover {
      background: var(--vp-c-bg-alt, #f6f6f7);
    }

    input {
      margin-top: 3px;
      accent-color: var(--vp-c-accent, tomato);
      cursor: pointer;
    }

    &-main {
      display: flex;
      flex-direction: column;
      gap: 1px;
      line-height: 1.3;

      strong {
        font-size: 12px;
        font-weight: 600;
      }

      small {
        font-size: 11px;
        color: var(--vp-c-text-mute, #666);
      }
    }
  }
}

.mc-equip-slot {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
  padding: 10px 11px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 10px;
  background: var(--vp-c-bg-elv, #fff);

  &--weapon {
    border-color: color-mix(in srgb, var(--vp-c-accent, tomato) 38%, var(--vp-c-divider, #e2e2e3));
  }

  &__weapon-top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 6px 10px;
  }

  &__weapon-controls {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    gap: 8px 12px;
    align-items: center;

    @media (max-width: 560px) {
      grid-template-columns: 1fr;
    }
  }

  &__weapon-ench {
    min-width: 0;
  }

  &__weapon-enhances {
    display: flex;
    flex-direction: column;
    gap: 7px;
    margin-top: 2px;
    padding-top: 8px;
    border-top: 1px dashed var(--vp-c-divider, #e2e2e3);
  }

  &__enhance-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
  }

  &__enhance-actions {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }

  &__enhance-link {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
    text-decoration: none;

    &:hover {
      color: var(--vp-c-accent, tomato);
      text-decoration: underline;
      text-underline-offset: 2px;
    }
  }

  &__enhance-clear {
    padding: 1px 7px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 5px;
    background: var(--vp-c-bg-alt, #f6f6f7);
    color: var(--vp-c-text-mute, #666);
    font-size: 11px;
    cursor: pointer;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
      color: var(--vp-c-accent, tomato);
    }
  }

  &__enhance-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px 10px;

    @media (max-width: 560px) {
      grid-template-columns: 1fr;
    }
  }

  &__enhance-item {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  &__enhance-tag {
    flex-shrink: 0;
    padding: 1px 5px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    background: color-mix(in srgb, #d97706 14%, transparent);
    color: #b45309;

    &.is-red {
      background: color-mix(in srgb, #dc2626 14%, transparent);
      color: #dc2626;
    }
  }

  &__enhance-select {
    flex: 1 1 0;
    min-width: 0;
    width: 100%;
    text-overflow: ellipsis;
  }

  &__head {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 24px;
  }

  &__badge {
    flex-shrink: 0;
    padding: 1px 6px;
    border-radius: 5px;
    font-size: 11px;
    font-weight: 600;
    background: var(--vp-c-bg-alt, #f0f0f2);
    color: var(--vp-c-text-mute, #666);

    &.is-weapon {
      background: color-mix(in srgb, var(--vp-c-accent, tomato) 16%, transparent);
      color: var(--vp-c-accent, tomato);
    }
  }

  &__item-link {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    text-decoration: none;
    color: var(--vp-c-text, #3c3c43);
    font-weight: 600;
    font-size: 12.5px;

    &:hover {
      color: var(--vp-c-accent, tomato);
    }
  }

  &__icon {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
    object-fit: contain;
    image-rendering: pixelated;
    display: block;
  }

  &__name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__empty {
    font-size: 12px;
    color: var(--vp-c-text-mute, #888);
  }

  &__select {
    width: 100%;
  }

  &__branch {
    font-size: 11.5px;
    color: var(--vp-c-text-mute, #666);
    line-height: 1.35;
  }

  &__sub {
    display: flex;
    align-items: center;
    gap: 5px;
  }

  &__sub-label {
    flex-shrink: 0;
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
    min-width: 2.2em;
  }

  &__awake {
    display: inline-flex;
    gap: 3px;
  }

  &__muted {
    font-size: 11.5px;
    color: var(--vp-c-text-mute, #888);
  }
}

/* Panling HUD Panel (aligned 2-col grid so heart & armor bars start flush) */
.mc-equip-hud {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 10px;
  background: var(--vp-c-bg-elv, #fff);

  &__row {
    display: grid;
    grid-template-columns: 196px minmax(0, 1fr);
    align-items: center;
    gap: 8px 14px;

    @media (max-width: 620px) {
      grid-template-columns: 1fr;
    }
  }

  &__meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  &__meta-line {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  &__title {
    font-size: 12px;
    font-weight: 600;
    color: var(--vp-c-text-mute, #666);
  }

  &__num {
    font-size: 18px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;

    &.is-hp {
      color: #cf3438;
    }

    &.is-armor {
      color: #2f7db8;
    }

    &.is-atk {
      color: #c9581a;
    }
  }

  &__delta {
    font-size: 12px;
    font-weight: 600;
    color: #d9822b;
    font-variant-numeric: tabular-nums;
  }

  &__shield-tag,
  &__tough-tag,
  &__dr-tag,
  &__atk-tag {
    padding: 1px 6px;
    border-radius: 99px;
    font-size: 11px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  &__atk-tag {
    background: rgba(215, 95, 30, 0.14);
    color: #b54a10;
  }

  &__atk-bar-wrap {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  &__atk-track {
    display: flex;
    flex: 1;
    min-width: 140px;
    max-width: 240px;
    height: 10px;
    border-radius: 99px;
    overflow: hidden;
    background: var(--vp-c-bg-alt, #e8e8ec);
    border: 1px solid var(--vp-c-divider, #d8d8dc);

    .seg {
      height: 100%;
      transition: width 0.2s ease;

      &--base {
        background: #d95b26;
      }

      &--pct {
        background: #e58e26;
      }

      &--ench {
        background: #f5b82e;
      }
    }
  }

  &__shield-tag {
    background: rgba(235, 180, 20, 0.16);
    color: #b57c00;
  }

  &__tough-tag {
    background: rgba(45, 175, 230, 0.16);
    color: #0b78a8;
  }

  &__dr-tag {
    background: rgba(245, 165, 25, 0.18);
    color: #b86c00;
  }

  &__bars {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 210px;
  }

  &__icon-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;
  }

  &__icon {
    width: 21px;
    height: 21px;
    display: block;
    image-rendering: pixelated;
    pointer-events: none;
    user-select: none;

    &.is-pulse {
      animation: pl-hud-pulse 2s ease-in-out infinite;
    }
  }

  &__overflow {
    margin-left: 6px;
    padding: 1px 7px;
    border-radius: 99px;
    font-size: 11px;
    font-weight: 700;
    color: #b86c00;
    background: rgba(245, 168, 24, 0.18);
    font-variant-numeric: tabular-nums;
  }

  &__dr-summary {
    margin-left: 8px;
    font-size: 11.5px;
    color: var(--vp-c-text-mute, #666);
    font-variant-numeric: tabular-nums;
  }

  &__legend {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 14px;
    padding-top: 6px;
    border-top: 1px dashed var(--vp-c-divider, #e2e2e3);
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);

    span {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      display: inline-block;

      &--base {
        background: #cf3438;
      }

      &--gold {
        background: #f5a818;
      }

      &--cyan {
        background: #40c4ff;
      }

      &--absorb {
        background: #d9b000;
      }
    }
  }
}

@keyframes pl-hud-pulse {
  0%,
  100% {
    filter: brightness(1);
  }
  50% {
    filter: brightness(1.16) drop-shadow(0 0 2px rgba(245, 175, 30, 0.55));
  }
}

@media (prefers-reduced-motion: reduce) {
  .mc-equip-hud__icon.is-pulse {
    animation: none;
  }
}

/* Active Set Cards */
.mc-equip-sets {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 10px;
}

.mc-equip-set-card {
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 10px;
  background: var(--vp-c-bg-elv, #fff);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 6px;
  }

  &__title {
    font-size: 12.5px;
    font-weight: 700;
  }

  &__tier {
    font-size: 11px;
    color: var(--vp-c-text-mute, #666);
  }

  &__list {
    margin: 0;
    padding-left: 16px;
    font-size: 12px;
    line-height: 1.5;

    li {
      margin-bottom: 3px;

      &.is-inactive {
        opacity: 0.55;
      }
    }
  }

  &__tag {
    display: inline-block;
    margin-left: 4px;
    padding: 0 5px;
    border-radius: 4px;
    font-size: 10.5px;
    font-weight: 600;
    background: rgba(45, 165, 85, 0.16);
    color: #207d40;

    &.is-off {
      background: var(--vp-c-bg-alt, #eee);
      color: var(--vp-c-text-mute, #777);
    }
  }
}

/* Main Calculation Table */
.mc-equip-table-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--vp-c-divider, #e2e2e3);
  border-radius: 10px;
  background: var(--vp-c-bg-elv, #fff);
}

.mc-equip-table {
  width: 100%;
  margin: 0 !important;
  border-collapse: collapse;
  display: table !important;
  font-size: 12.5px;

  th,
  td {
    padding: 8px 10px;
    border: none !important;
    border-bottom: 1px solid var(--vp-c-divider, #e2e2e3) !important;
    text-align: left;
    vertical-align: middle;
  }

  thead th {
    background: var(--vp-c-bg-alt, #f6f6f7);
    font-size: 12px;
    font-weight: 600;
    color: var(--vp-c-text-mute, #666);
    white-space: nowrap;

    &:nth-child(2),
    &:nth-child(3),
    &:nth-child(4) {
      text-align: right;
    }
  }

  &.is-compact thead th {
    &:nth-child(2),
    &:nth-child(3),
    &:nth-child(4) {
      text-align: left;
    }
  }

  tbody tr {
    background: var(--vp-c-bg-elv, #fff) !important;
  }

  tbody tr:last-child td {
    border-bottom: none !important;
  }

  tbody tr.is-highlight {
    background: color-mix(in srgb, var(--vp-c-accent, tomato) 6%, var(--vp-c-bg-elv, #fff)) !important;
  }

  &__status {
    display: inline-block;
    margin-left: 4px;
    padding: 0 5px;
    border-radius: 4px;
    font-size: 10.5px;
    background: var(--vp-c-bg-elv, #e8e8ec);
    color: var(--vp-c-text-mute, #666);

    &.is-on {
      background: rgba(235, 155, 20, 0.2);
      color: #b86c00;
    }
  }

  .col-label {
    font-weight: 600;
    white-space: nowrap;
  }

  .col-num {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    text-align: right;
  }

  .col-enchant {
    color: var(--vp-c-text-mute, #888);

    &.is-active {
      color: #c77700;
      font-weight: 700;
    }

    &.is-disabled {
      text-decoration: line-through;
      opacity: 0.55;
    }
  }

  .col-final {
    font-weight: 700;
    color: var(--vp-c-text, #222);
  }

  .col-detail {
    font-size: 11.5px;
    color: var(--vp-c-text-mute, #666);
    min-width: 180px;
  }

  &.is-compact {
    font-size: 12px;

    th,
    td {
      padding: 6px 9px;
    }
  }
}

.mc-equip-breakdown {
  display: flex;
  flex-direction: column;
  gap: 8px;

  &__toggle {
    align-self: flex-start;
    padding: 4px 10px;
    border: 1px solid var(--vp-c-border, #c2c2c4);
    border-radius: 7px;
    background: var(--vp-c-bg-elv, #fff);
    color: var(--vp-c-text-mute, #666);
    font-size: 12px;
    cursor: pointer;

    &:hover {
      border-color: var(--vp-c-accent, tomato);
      color: var(--vp-c-accent, tomato);
    }
  }

  &__link {
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
}

:root[data-theme="dark"] {
  .mc-equip-hud {
    &__num.is-hp {
      color: #ff7a7e;
    }

    &__num.is-armor {
      color: #7cc9ff;
    }

    &__num.is-atk {
      color: #ff9966;
    }

    &__atk-tag {
      color: #ffb07a;
    }

    &__delta,
    &__dr-tag,
    &__overflow {
      color: #ffc554;
    }

    &__shield-tag {
      color: #ffe066;
    }

    &__tough-tag {
      color: #7ee0ff;
    }
  }

  .mc-equip-table {
    &__status.is-on,
    .col-enchant.is-active {
      color: #ffc554;
    }
  }

  .mc-equip-set-card__tag {
    color: #82e6a2;
  }

  .mc-equip-slot__enhance-tag {
    color: #fbbf24;

    &.is-red {
      color: #f87171;
    }
  }
}
</style>
