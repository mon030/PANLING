import {
  ARMOR_ENCHANTS,
  ARMOR_ITEMS,
  JOBS,
  WEAPON_ENCHANTS,
  WEAPON_ITEMS,
  type ArmorSlot,
  type ElementId,
  type JobId,
} from "../data/equipments.ts";
import { LOOT_TABLES } from "../data/lootTables.ts";
import { MOBS_DATA, type MobDef, type MobEntityType, type MobTrait } from "../data/mobs.ts";

export type { ArmorSlot, ElementId, JobId, MobEntityType, MobTrait };

export type JobBranch = "burst" | "sustain";
export type FarmingPaceMode = "stand" | "patrol" | "party";
export type SafetyGrade = "easy" | "optimal" | "hard" | "locked";

export type PlanningFocus =
  | "auto"
  | "tier3"
  | "tier4"
  | "tier5"
  | "tier6"
  | "el_metal"
  | "el_wood"
  | "el_water"
  | "el_fire"
  | "el_earth"
  | "el_all"
  | "currency"
  | "enchant"
  | "alchemy";

export interface MaterialMeta {
  id: string;
  name: string;
  icon: string;
  url: string;
  category: "core" | "element" | "token" | "currency" | "alchemy" | "enchant" | "task" | "junk" | "other";
  copperWeight: number;
  sellCopper: number;
}

export interface FishingRodMeta {
  id: string;
  name: string;
  url: string;
  lure: number;
  luck: number;
  enchantText: string;
  avgCycleSec: number;
  minRecommendedLevel: number;
}

export const FISHING_ROD_OPTIONS: FishingRodMeta[] = [
  {
    id: "fishing_rod1",
    name: "一般钓竿",
    url: "/equipments/fishingrod/fishing_rod1.html",
    lure: 0,
    luck: 0,
    enchantText: "无附魔",
    avgCycleSec: 20.5,
    minRecommendedLevel: 1,
  },
  {
    id: "fishing_rod0",
    name: "顾小汉的旧钓竿",
    url: "/equipments/fishingrod/fishing_rod0.html",
    lure: 1,
    luck: 1,
    enchantText: "饵钓 I · 海之眷顾 I",
    avgCycleSec: 18.0,
    minRecommendedLevel: 10,
  },
  {
    id: "fishing_rod2",
    name: "快速咬饵钓竿",
    url: "/equipments/fishingrod/fishing_rod2.html",
    lure: 2,
    luck: 0,
    enchantText: "饵钓 II",
    avgCycleSec: 15.5,
    minRecommendedLevel: 15,
  },
  {
    id: "fishing_rod3",
    name: "好运钓竿",
    url: "/equipments/fishingrod/fishing_rod3.html",
    lure: 0,
    luck: 2,
    enchantText: "海之眷顾 II",
    avgCycleSec: 20.5,
    minRecommendedLevel: 20,
  },
  {
    id: "fishing_rod4",
    name: "高级钓竿",
    url: "/equipments/fishingrod/fishing_rod4.html",
    lure: 2,
    luck: 1,
    enchantText: "饵钓 II · 海之眷顾 I",
    avgCycleSec: 15.5,
    minRecommendedLevel: 25,
  },
  {
    id: "fishing_rod5",
    name: "愿者上钩",
    url: "/equipments/fishingrod/fishing_rod5.html",
    lure: 3,
    luck: 3,
    enchantText: "饵钓 III · 海之眷顾 III",
    avgCycleSec: 13.0,
    minRecommendedLevel: 35,
  },
];

export const ELEMENT_LABELS: Record<ElementId, string> = {
  metal: "金",
  wood: "木",
  water: "水",
  fire: "火",
  earth: "土",
};

export const ARMOR_SLOT_LABELS: Record<ArmorSlot, string> = {
  head: "头饰",
  chest: "胸甲",
  legs: "护腿",
  feet: "战靴",
};

export const ELEMENT_REFINED_IDS: Record<ElementId, string> = {
  metal: "rmetal",
  wood: "rwood",
  water: "rwater",
  fire: "rfire",
  earth: "rearth",
};

export const ELEMENT_CONCENTRATED_IDS: Record<ElementId, string> = {
  metal: "armetal",
  wood: "arwood",
  water: "arwater",
  fire: "arfire",
  earth: "arearth",
};

export const PLANNING_FOCUS_OPTIONS: { id: PlanningFocus; label: string; group: string }[] = [
  { id: "auto", label: "按当前等级与下一阶换装匹配", group: "综合路线" },
  { id: "tier3", label: "三阶换装（三阶原核 / 赤铜锭）", group: "装备升阶" },
  { id: "tier4", label: "四阶换装（四阶原核 / 玄铁锭）", group: "装备升阶" },
  { id: "tier5", label: "五阶换装（五阶原核 / 灵玉简）", group: "装备升阶" },
  { id: "tier6", label: "六阶装备（化玉血珀 / 九转镔铁 / 信物）", group: "装备升阶" },
  { id: "el_all", label: "五行元素（五系合计）", group: "五行元素" },
  { id: "el_metal", label: "金元素", group: "五行元素" },
  { id: "el_wood", label: "木元素", group: "五行元素" },
  { id: "el_water", label: "水元素", group: "五行元素" },
  { id: "el_fire", label: "火元素", group: "五行元素" },
  { id: "el_earth", label: "土元素", group: "五行元素" },
  { id: "currency", label: "铜钱与银票（含杂物出售）", group: "货币与养成" },
  { id: "enchant", label: "附灵石碎片与叁级附灵石", group: "货币与养成" },
  { id: "alchemy", label: "药引、人参、灵芝与生鲑鱼", group: "货币与养成" },
];

/** 支持在缺口计算器中手动追加的常用目标材料清单 */
export const CUSTOM_TARGET_MATERIAL_OPTIONS: { group: string; ids: string[] }[] = [
  { group: "五行元素（普通）", ids: ["metal", "wood", "water", "fire", "earth"] },
  { group: "装备原核与武器核心", ids: ["acore3", "wcore3", "acore4", "wcore4", "acore5", "wcore5", "core_iron_weapon"] },
  { group: "副本信物（七星锻造/洗炼/羽枝）", ids: ["instance1_collection", "instance2_collection", "instance3_collection", "instance4_collection", "instance5_collection"] },
  { group: "附灵与炼丹药材", ids: ["enchant_stonepart", "yy1", "yy2", "yy3", "yy40", "yy41", "salmon", "relifestone"] },
  { group: "流通货币", ids: ["copper", "gold", "silver"] },
];

const lootItemById = new Map(
  LOOT_TABLES.items.filter((it) => !!it.id).map((it) => [it.id!, it]),
);

const EXTRA_MATERIALS: Record<string, Omit<MaterialMeta, "id">> = {
  silver: {
    name: "银票",
    icon: "/assets/panling/minecraft/textures/item/iron_ingot.png",
    url: "/items/function/currency/silver.html",
    category: "currency",
    copperWeight: 100,
    sellCopper: 100,
  },
  rmetal: {
    name: "精炼金元素",
    icon: "/assets/panling/minecraft/textures/item/emerald.png",
    url: "/items/common/element/refined/rmetal.html",
    category: "element",
    copperWeight: 5,
    sellCopper: 4,
  },
  rwood: {
    name: "精炼木元素",
    icon: "/assets/panling/minecraft/textures/item/bone.png",
    url: "/items/common/element/refined/rwood.html",
    category: "element",
    copperWeight: 5,
    sellCopper: 4,
  },
  rwater: {
    name: "精炼水元素",
    icon: "/assets/panling/minecraft/textures/item/string.png",
    url: "/items/common/element/refined/rwater.html",
    category: "element",
    copperWeight: 5,
    sellCopper: 4,
  },
  rfire: {
    name: "精炼火元素",
    icon: "/assets/panling/minecraft/textures/item/blaze_rod.png",
    url: "/items/common/element/refined/rfire.html",
    category: "element",
    copperWeight: 5,
    sellCopper: 4,
  },
  rearth: {
    name: "精炼土元素",
    icon: "/assets/panling/minecraft/textures/item/magma_cream.png",
    url: "/items/common/element/refined/rearth.html",
    category: "element",
    copperWeight: 5,
    sellCopper: 4,
  },
  armetal: {
    name: "浓缩金元素",
    icon: "/assets/panling/minecraft/textures/item/flint.png",
    url: "/items/common/element/concentrated/armetal.html",
    category: "element",
    copperWeight: 38,
    sellCopper: 0,
  },
  arwood: {
    name: "浓缩木元素",
    icon: "/assets/panling/minecraft/textures/item/melon_seeds.png",
    url: "/items/common/element/concentrated/arwood.html",
    category: "element",
    copperWeight: 38,
    sellCopper: 0,
  },
  arwater: {
    name: "浓缩水元素",
    icon: "/assets/panling/minecraft/textures/item/wheat_seeds.png",
    url: "/items/common/element/concentrated/arwater.html",
    category: "element",
    copperWeight: 38,
    sellCopper: 0,
  },
  arfire: {
    name: "浓缩火元素",
    icon: "/assets/panling/minecraft/textures/item/charcoal.png",
    url: "/items/common/element/concentrated/arfire.html",
    category: "element",
    copperWeight: 38,
    sellCopper: 0,
  },
  arearth: {
    name: "浓缩土元素",
    icon: "/assets/panling/minecraft/textures/item/pumpkin_seeds.png",
    url: "/items/common/element/concentrated/arearth.html",
    category: "element",
    copperWeight: 38,
    sellCopper: 0,
  },
  yy3: {
    name: "高级药引",
    icon: "/assets/panling/minecraft/textures/item/poisonous_potato.png",
    url: "/items/common/yy/yy3.html",
    category: "alchemy",
    copperWeight: 55,
    sellCopper: 0,
  },
  td2: {
    name: "中级疗愈丹",
    icon: "/assets/panling/items/derived/td2.png",
    url: "/items/function/potion/td2.html",
    category: "alchemy",
    copperWeight: 8,
    sellCopper: 0,
  },
  td3: {
    name: "高级痊愈丹",
    icon: "/assets/panling/items/derived/td3.png",
    url: "/items/function/potion/td3.html",
    category: "alchemy",
    copperWeight: 20,
    sellCopper: 0,
  },
  enchant_stone_t3_any: {
    name: "叁级附灵石（随机词条）",
    icon: "/assets/panling/panling/textures/item/enchant_stone_weapon.png",
    url: "/items/common/enchant_stone/",
    category: "enchant",
    copperWeight: 220,
    sellCopper: 0,
  },
};

const MATERIAL_VALUE_TABLE: Record<
  string,
  { category: MaterialMeta["category"]; copperWeight: number; sellCopper: number }
> = {
  copper: { category: "currency", copperWeight: 1, sellCopper: 1 },
  gold: { category: "currency", copperWeight: 10, sellCopper: 10 },
  silver: { category: "currency", copperWeight: 100, sellCopper: 100 },
  metal: { category: "element", copperWeight: 1.0, sellCopper: 0.8 },
  wood: { category: "element", copperWeight: 1.0, sellCopper: 0.8 },
  water: { category: "element", copperWeight: 1.0, sellCopper: 0.8 },
  fire: { category: "element", copperWeight: 1.0, sellCopper: 0.8 },
  earth: { category: "element", copperWeight: 1.0, sellCopper: 0.8 },
  acore3: { category: "core", copperWeight: 28, sellCopper: 0 },
  wcore3: { category: "core", copperWeight: 56, sellCopper: 0 },
  acore4: { category: "core", copperWeight: 55, sellCopper: 0 },
  wcore4: { category: "core", copperWeight: 110, sellCopper: 0 },
  acore5: { category: "core", copperWeight: 120, sellCopper: 0 },
  wcore5: { category: "core", copperWeight: 240, sellCopper: 0 },
  acore52: { category: "core", copperWeight: 160, sellCopper: 0 },
  core_iron_armor_helmet: { category: "core", copperWeight: 500, sellCopper: 0 },
  core_iron_armor_chestplate: { category: "core", copperWeight: 500, sellCopper: 0 },
  core_iron_armor_leggings: { category: "core", copperWeight: 500, sellCopper: 0 },
  core_iron_armor_boots: { category: "core", copperWeight: 500, sellCopper: 0 },
  core_iron_weapon: { category: "core", copperWeight: 800, sellCopper: 0 },
  instance1_collection: { category: "token", copperWeight: 60, sellCopper: 50 },
  instance2_collection: { category: "token", copperWeight: 60, sellCopper: 50 },
  instance3_collection: { category: "token", copperWeight: 60, sellCopper: 50 },
  instance4_collection: { category: "token", copperWeight: 60, sellCopper: 50 },
  instance5_collection: { category: "token", copperWeight: 65, sellCopper: 50 },
  enchant_stonepart: { category: "enchant", copperWeight: 7.5, sellCopper: 0 },
  enchanted_book: { category: "task", copperWeight: 11.25, sellCopper: 0 },
  old_lock: { category: "task", copperWeight: 28, sellCopper: 0 },
  old_key: { category: "task", copperWeight: 6, sellCopper: 0 },
  silverkey: { category: "other", copperWeight: 18, sellCopper: 0 },
  goldkey: { category: "other", copperWeight: 80, sellCopper: 0 },
  yy1: { category: "alchemy", copperWeight: 6, sellCopper: 0.5 },
  yy2: { category: "alchemy", copperWeight: 16, sellCopper: 0 },
  yy3: { category: "alchemy", copperWeight: 55, sellCopper: 0 },
  yy40: { category: "alchemy", copperWeight: 10, sellCopper: 0 },
  yy41: { category: "alchemy", copperWeight: 10, sellCopper: 0 },
  hsw: { category: "alchemy", copperWeight: 25, sellCopper: 0 },
  medicinal_liquor: { category: "alchemy", copperWeight: 3, sellCopper: 0 },
  relifestone: { category: "other", copperWeight: 18, sellCopper: 0 },
  teren: { category: "task", copperWeight: 0.95, sellCopper: 0 },
  te1: { category: "task", copperWeight: 3.125, sellCopper: 2.5 },
  tezhan: { category: "task", copperWeight: 2.75, sellCopper: 2.5 },
  texian: { category: "task", copperWeight: 2.4, sellCopper: 0 },
  teshen: { category: "task", copperWeight: 2.2, sellCopper: 0 },
  teyao: { category: "task", copperWeight: 2.4, sellCopper: 0 },
  te2: { category: "task", copperWeight: 5.5, sellCopper: 0 },
  te3: { category: "task", copperWeight: 44, sellCopper: 0 },
  spidereye: { category: "junk", copperWeight: 2, sellCopper: 2 },
  rabbit_hide: { category: "junk", copperWeight: 2, sellCopper: 2 },
  leather: { category: "junk", copperWeight: 4, sellCopper: 4 },
  coal: { category: "junk", copperWeight: 4, sellCopper: 4 },
  unkonwn_colorful_crystal: { category: "junk", copperWeight: 100, sellCopper: 100 },
  arrow: { category: "other", copperWeight: 0.06, sellCopper: 0.03125 },
  fish: { category: "other", copperWeight: 0.8, sellCopper: 0 },
  salmon: { category: "alchemy", copperWeight: 6, sellCopper: 0 },
  tropical_fish: { category: "other", copperWeight: 8, sellCopper: 0 },
  rabbit: { category: "other", copperWeight: 0.6, sellCopper: 0.5 },
  rotten_bamboo: { category: "junk", copperWeight: 0.5, sellCopper: 0 },
  boot: { category: "junk", copperWeight: 0.5, sellCopper: 0 },
};

export function getMaterialMeta(id: string): MaterialMeta {
  if (EXTRA_MATERIALS[id]) {
    return { id, ...EXTRA_MATERIALS[id] };
  }
  const lootIt = lootItemById.get(id);
  const val = MATERIAL_VALUE_TABLE[id] ?? {
    category: "other" as const,
    copperWeight: 1,
    sellCopper: 0,
  };
  return {
    id,
    name: lootIt?.n ?? id,
    icon: lootIt?.i ?? "/assets/panling/minecraft/textures/item/paper.png",
    url: lootIt?.u ?? "/items/",
    category: val.category,
    copperWeight: val.copperWeight,
    sellCopper: val.sellCopper,
  };
}

/* ============================================================================
 * 怪物像素头像 UV 裁剪映射（直接复用资源包实体与方块贴图，分辨率无关百分比定位）
 * ============================================================================ */

export interface MobFaceVisual {
  tex: string;
  bgSize: string;
  bgPos: string;
  overlayTex?: string;
  overlaySize?: string;
  overlayPos?: string;
}

const BLOCK_HEAD_ICONS: Record<string, string> = {
  diamond_block: "/assets/panling/minecraft/textures/block/diamond_block.png",
  lime_terracotta: "/assets/panling/minecraft/textures/block/lime_terracotta.png",
  jack_o_lantern: "/assets/panling/minecraft/textures/block/jack_o_lantern.png",
  end_stone: "/assets/panling/minecraft/textures/block/end_stone.png",
  bedrock: "/assets/panling/minecraft/textures/block/bedrock.png",
};

function uvRectToCss(u0: number, v0: number, fw: number, fh: number, tw: number, th: number) {
  const sizeX = (tw / fw) * 100;
  const sizeY = (th / fh) * 100;
  const posX = tw > fw ? (u0 / (tw - fw)) * 100 : 0;
  const posY = th > fh ? (v0 / (th - fh)) * 100 : 0;
  return {
    bgSize: `${sizeX.toFixed(3)}% ${sizeY.toFixed(3)}%`,
    bgPos: `${posX.toFixed(3)}% ${posY.toFixed(3)}%`,
  };
}

const ENTITY_FACE_SPECS: Record<
  MobEntityType,
  { tex: string; u0: number; v0: number; fw: number; fh: number; tw: number; th: number }
> = {
  zombie: { tex: "/assets/panling/minecraft/textures/entity/zombie/zombie.png", u0: 8, v0: 8, fw: 8, fh: 8, tw: 64, th: 64 },
  husk: { tex: "/assets/panling/minecraft/textures/entity/zombie/husk.png", u0: 8, v0: 8, fw: 8, fh: 8, tw: 64, th: 64 },
  drowned: { tex: "/assets/panling/minecraft/textures/entity/zombie/drowned.png", u0: 8, v0: 8, fw: 8, fh: 8, tw: 64, th: 64 },
  skeleton: { tex: "/assets/panling/minecraft/textures/entity/skeleton/skeleton.png", u0: 8, v0: 8, fw: 8, fh: 8, tw: 64, th: 32 },
  wither_skeleton: { tex: "/assets/panling/minecraft/textures/entity/skeleton/wither_skeleton.png", u0: 8, v0: 8, fw: 8, fh: 8, tw: 64, th: 32 },
  spider: { tex: "/assets/panling/minecraft/textures/entity/spider/spider.png", u0: 40, v0: 12, fw: 8, fh: 8, tw: 64, th: 32 },
  cave_spider: { tex: "/assets/panling/minecraft/textures/entity/spider/cave_spider.png", u0: 40, v0: 12, fw: 8, fh: 8, tw: 64, th: 32 },
  blaze: { tex: "/assets/panling/minecraft/textures/entity/blaze.png", u0: 8, v0: 8, fw: 8, fh: 8, tw: 64, th: 32 },
  magma_cube: { tex: "/assets/panling/minecraft/textures/entity/slime/magmacube.png", u0: 32, v0: 16, fw: 8, fh: 8, tw: 64, th: 32 },
  slime: { tex: "/assets/panling/minecraft/textures/entity/slime/slime.png", u0: 8, v0: 8, fw: 8, fh: 8, tw: 64, th: 32 },
  ghast: { tex: "/assets/panling/minecraft/textures/entity/ghast/ghast.png", u0: 16, v0: 16, fw: 16, fh: 16, tw: 64, th: 32 },
  creeper: { tex: "/assets/panling/minecraft/textures/entity/zombie/zombie.png", u0: 8, v0: 8, fw: 8, fh: 8, tw: 64, th: 64 },
  endermite: { tex: "/assets/panling/minecraft/textures/entity/endermite.png", u0: 2, v0: 2, fw: 4, fh: 3, tw: 64, th: 32 },
  silverfish: { tex: "/assets/panling/minecraft/textures/entity/silverfish.png", u0: 2, v0: 2, fw: 3, fh: 2, tw: 64, th: 32 },
  guardian: { tex: "/assets/panling/minecraft/textures/entity/guardian.png", u0: 16, v0: 16, fw: 12, fh: 12, tw: 64, th: 64 },
  elder_guardian: { tex: "/assets/panling/minecraft/textures/entity/guardian_elder.png", u0: 16, v0: 16, fw: 12, fh: 12, tw: 64, th: 64 },
  wither: { tex: "/assets/panling/minecraft/textures/entity/wither/wither.png", u0: 8, v0: 8, fw: 8, fh: 8, tw: 64, th: 64 },
  rabbit: { tex: "/assets/panling/minecraft/textures/entity/rabbit/caerbannog.png", u0: 37, v0: 5, fw: 5, fh: 4, tw: 64, th: 32 },
};

export function resolveMobFaceVisual(mob: MobDef): MobFaceVisual {
  const headItem = mob.armorVisual?.head?.item;
  if (headItem && BLOCK_HEAD_ICONS[headItem]) {
    return {
      tex: BLOCK_HEAD_ICONS[headItem],
      bgSize: "100% 100%",
      bgPos: "0% 0%",
    };
  }
  if (headItem === "player_head") {
    const css = uvRectToCss(8, 8, 8, 8, 64, 64);
    return {
      tex: "/assets/panling/minecraft/textures/entity/steve.png",
      ...css,
    };
  }
  const spec = ENTITY_FACE_SPECS[mob.entity] ?? ENTITY_FACE_SPECS.zombie;
  const base = uvRectToCss(spec.u0, spec.v0, spec.fw, spec.fh, spec.tw, spec.th);
  if (mob.entity === "spider" || mob.entity === "cave_spider") {
    const eyes = uvRectToCss(40, 12, 8, 8, 64, 32);
    return {
      tex: spec.tex,
      ...base,
      overlayTex: "/assets/panling/minecraft/textures/entity/spider_eyes.png",
      overlaySize: eyes.bgSize,
      overlayPos: eyes.bgPos,
    };
  }
  if (mob.entity === "drowned") {
    const outer = uvRectToCss(40, 8, 8, 8, 64, 64);
    return {
      tex: spec.tex,
      ...base,
      overlayTex: "/assets/panling/minecraft/textures/entity/zombie/drowned_outer_layer.png",
      overlaySize: outer.bgSize,
      overlayPos: outer.bgPos,
    };
  }
  return {
    tex: spec.tex,
    ...base,
  };
}

export function getMobBestiaryUrl(mob: MobDef): string {
  const anchor = `mob-${mob.id.replace(/[^a-zA-Z0-9_]/g, "_")}`;
  return `/mobs/${mob.cat}.html#${anchor}`;
}

export function getTierRequiredLevel(tier: number, isAlchemistWeapon = false): number {
  if (isAlchemistWeapon && tier <= 3) return 0;
  if (tier <= 1) return 0;
  return (tier - 1) * 10;
}

export interface PlayerInputState {
  job: JobId;
  branch: JobBranch;
  playerLevel: number;
  weaponTier: 1 | 2 | 3 | 4 | 5 | 6;
  armorTier: 1 | 2 | 3 | 4 | 5 | 6;
  hasEnchant: boolean;
}

export interface PlayerCombatProfile {
  job: JobId;
  jobName: string;
  branch: JobBranch;
  branchLabel: string;
  playerLevel: number;
  selectedWeaponTier: number;
  selectedArmorTier: number;
  effectiveWeaponTier: number;
  effectiveArmorTier: number;
  weaponLevelReq: number;
  armorLevelReq: number;
  weaponLocked: boolean;
  armorLocked: boolean;
  weaponName: string;
  weaponUrl: string;
  maxHealth: number;
  armor: number;
  toughness: number;
  physDR10Pct: number;
  singleHitDamage: number;
  sustainedDps: number;
  aoeEfficiency: number;
  recommendedNextTier: 2 | 3 | 4 | 5 | 6;
  jobAdvantageNote: string;
}

function pickRepresentativeWeapon(job: JobId, tier: number, branch: JobBranch) {
  const effectiveTier = job === "alchemist" ? Math.max(3, tier) : tier;
  const candidates = WEAPON_ITEMS.filter((w) => w.job === job && w.tier === effectiveTier);
  if (candidates.length === 0) {
    return WEAPON_ITEMS.find((w) => w.job === job) ?? WEAPON_ITEMS[0];
  }
  if (job === "warrior") {
    return (
      candidates.find((w) =>
        branch === "burst" ? w.branchTag.includes("破军") || w.weaponKind === "axe" : w.branchTag.includes("金钟"),
      ) ?? candidates[0]
    );
  }
  if (job === "archer") {
    return (
      candidates.find((w) =>
        branch === "burst" ? w.branchTag.includes("狙击") || w.weaponKind === "bow" : w.branchTag.includes("游侠"),
      ) ?? candidates[0]
    );
  }
  return candidates[0];
}

export function computePlayerCombatProfile(input: PlayerInputState): PlayerCombatProfile {
  const safeLevel = Math.max(1, Math.min(100, Math.floor(Number(input.playerLevel) || 1)));
  const jobMeta = JOBS.find((j) => j.id === input.job) ?? JOBS[0];

  const weaponLevelReq = getTierRequiredLevel(input.weaponTier, input.job === "alchemist");
  const armorLevelReq = getTierRequiredLevel(input.armorTier, false);
  const weaponLocked = safeLevel < weaponLevelReq;
  const armorLocked = safeLevel < armorLevelReq;

  const maxAllowedTier = Math.min(6, Math.floor(safeLevel / 10) + 1) as 1 | 2 | 3 | 4 | 5 | 6;
  const effectiveWeaponTier = weaponLocked
    ? input.job === "alchemist"
      ? Math.max(3, maxAllowedTier)
      : maxAllowedTier
    : input.job === "alchemist"
      ? Math.max(3, input.weaponTier)
      : input.weaponTier;
  const effectiveArmorTier = armorLocked ? maxAllowedTier : input.armorTier;

  const weapon = pickRepresentativeWeapon(input.job, effectiveWeaponTier, input.branch);
  const armorSet = ARMOR_ITEMS.filter(
    (a) =>
      a.category === "set" &&
      a.tier === effectiveArmorTier &&
      (a.job === "all" || a.job === input.job) &&
      (effectiveArmorTier === 1 ? a.setGroup === "beginner" : a.element === "wood" || a.element === "earth"),
  );
  const pickedArmors = ["head", "chest", "legs", "feet"]
    .map((slot, idx) => {
      const targetEl = idx < 2 ? "wood" : "earth";
      return (
        armorSet.find((a) => a.slot === slot && (effectiveArmorTier === 1 || a.element === targetEl)) ??
        ARMOR_ITEMS.find(
          (a) => a.category === "set" && a.tier === effectiveArmorTier && a.slot === slot && (a.job === "all" || a.job === input.job),
        )
      );
    })
    .filter(Boolean);

  let armorPts = 0;
  let toughness = 0;
  let bonusHp = 0;
  let bonusHpPct = 0;
  let drPct = 0;
  let atkFlat = 0;
  let atkPct = 0;
  let finalHpMult = 1;

  for (const a of pickedArmors) {
    if (!a) continue;
    armorPts += a.stats.armor ?? 0;
    toughness += a.stats.toughness ?? 0;
    bonusHp += a.stats.maxHealth ?? 0;
    bonusHpPct += a.stats.maxHealthPct ?? 0;
    drPct += a.stats.damageReductionPct ?? 0;
    atkFlat += a.stats.atkFlat ?? 0;
    atkPct += a.stats.atkPct ?? 0;
    if (a.stats.finalHealthMultPct) finalHpMult *= 1 + a.stats.finalHealthMultPct / 100;
    if (input.hasEnchant && a.enchantMax > 0) {
      const defEnc = ARMOR_ENCHANTS.find((e) => e.id === "defense")?.levels.find((l) => l.lvl === a.enchantMax);
      if (defEnc?.stats.damageReductionPct) drPct += defEnc.stats.damageReductionPct;
    }
  }

  if (weapon.stats.armor) armorPts += weapon.stats.armor;
  if (weapon.stats.maxHealth) bonusHp += weapon.stats.maxHealth;
  if (weapon.stats.maxHealthPct) bonusHpPct += weapon.stats.maxHealthPct;
  if (weapon.stats.finalHealthMultPct) finalHpMult *= 1 + weapon.stats.finalHealthMultPct / 100;

  let weaponBaseAtk = weapon.stats.weaponBaseAtk ?? 0;
  if (input.hasEnchant && weapon.enchantMax > 0) {
    const encId = input.job === "warrior" ? "blade" : input.job === "archer" ? "bow" : "alchemy";
    const wEnc = WEAPON_ENCHANTS.find((e) => e.id === encId)?.levels.find((l) => l.lvl === weapon.enchantMax);
    if (wEnc?.stats.weaponBaseAtk) weaponBaseAtk += wEnc.stats.weaponBaseAtk;
    if (wEnc?.stats.atkFlat) atkFlat += wEnc.stats.atkFlat;
  }

  const lvlBonusHp = Math.min(10, Math.floor(safeLevel / 10)) * 2;
  const maxHealth = Math.round((20 + lvlBonusHp + bonusHp) * (1 + bonusHpPct / 100) * finalHpMult);

  const effDef10 = Math.max(armorPts / 5, armorPts - 40 / (toughness + 8));
  const armorDR10 = Math.min(20, effDef10) / 25;
  const cappedDr = Math.min(80, drPct) / 100;
  const physDR10Pct = Math.round((1 - (1 - armorDR10) * (1 - cappedDr)) * 1000) / 10;

  const innateAtk = input.job === "warrior" ? 1 : 0;
  const atkFinal = (innateAtk + weaponBaseAtk + atkFlat) * (1 + atkPct / 100);

  let singleHitDamage = 4;
  let sustainedDps = 6;
  let aoeEfficiency = 1.0;
  let branchLabel = "";
  let jobAdvantageNote = "";

  if (input.job === "warrior") {
    const atkSpd = weapon.stats.attackSpeed ?? 1.6;
    singleHitDamage = Math.round(atkFinal * 10) / 10;
    sustainedDps = Math.round(atkFinal * atkSpd * 0.88 * 10) / 10;
    aoeEfficiency = input.branch === "burst" ? 1.12 : 1.04;
    branchLabel = input.branch === "burst" ? "破军" : "金钟";
    jobAdvantageNote =
      "近战无箭矢或阵法元素损耗，在山神庙、墓园、破庙及镇妖塔中低层等刷怪笼密集点站桩稳。";
  } else if (input.job === "archer") {
    const isCrossbow = weapon.weaponKind === "crossbow" || input.branch === "sustain";
    singleHitDamage = Math.ceil(atkFinal * (isCrossbow ? 3.15 : 3.0));
    sustainedDps = Math.round((singleHitDamage / (isCrossbow ? 1.25 : 1.15)) * (isCrossbow ? 1.18 : 1.0) * 10) / 10;
    aoeEfficiency = isCrossbow ? 1.22 : 1.08;
    branchLabel = input.branch === "burst" ? "狙击" : "游侠";
    jobAdvantageNote =
      "远程攻击减少跑位追怪耗时；骷髅点掉落箭矢可抵消弹药消耗，在温泉客栈、马贼窝外围及哭声山谷输出环境好。";
  } else {
    const zfStr = Math.max(1, Math.floor(atkFinal));
    const normalMetalHit = zfStr * 2.5;
    const refinedMetalHit = zfStr * 5.0;
    const canConcentrated = safeLevel >= 40 && effectiveWeaponTier >= 5;
    singleHitDamage = Math.round((input.branch === "burst" ? refinedMetalHit : normalMetalHit) * 10) / 10;
    const arrayDps =
      input.branch === "burst"
        ? normalMetalHit / 2.5 + refinedMetalHit / 9.5 + 3.5
        : normalMetalHit / 2.6 + 4.2;
    sustainedDps = Math.round(arrayDps * (canConcentrated ? 1.25 : 1.0) * 10) / 10;
    aoeEfficiency = canConcentrated ? 1.45 : input.branch === "burst" ? 1.2 : 1.06;
    branchLabel = input.branch === "burst" ? "金阵输出" : "普阵续航";
    jobAdvantageNote =
      "四大野外区域与破庙击杀怪物额外掉 1～2 个主属性元素，镇妖塔分层结算多给 1 枚药引；可用若木露与厚土御维持血线。";
  }

  const minCurrentTier =
    input.job === "alchemist" && input.armorTier < 3
      ? input.armorTier
      : Math.min(input.weaponTier, input.armorTier);
  let recommendedNextTier: 2 | 3 | 4 | 5 | 6 = 2;
  if (minCurrentTier <= 1 || safeLevel < 10) recommendedNextTier = 2;
  else if (minCurrentTier === 2 || safeLevel < 20) recommendedNextTier = 3;
  else if (minCurrentTier === 3 || safeLevel < 30) recommendedNextTier = 4;
  else if (minCurrentTier === 4 || safeLevel < 40) recommendedNextTier = 5;
  else recommendedNextTier = 6;

  return {
    job: input.job,
    jobName: jobMeta.name,
    branch: input.branch,
    branchLabel,
    playerLevel: safeLevel,
    selectedWeaponTier: input.weaponTier,
    selectedArmorTier: input.armorTier,
    effectiveWeaponTier,
    effectiveArmorTier,
    weaponLevelReq,
    armorLevelReq,
    weaponLocked,
    armorLocked,
    weaponName: weapon.name,
    weaponUrl: weapon.url,
    maxHealth,
    armor: armorPts,
    toughness,
    physDR10Pct,
    singleHitDamage,
    sustainedDps,
    aoeEfficiency,
    recommendedNextTier,
    jobAdvantageNote,
  };
}

export interface SpawnerMobSlice {
  mobId: string;
  standSpawners: number;
  patrolSpawners: number;
  optionalBoss?: boolean;
}

export interface DungeonRewardItem {
  itemId: string;
  count: number;
  alchemistOnly?: boolean;
}

export interface FarmingSpotDef {
  id: string;
  name: string;
  shortName: string;
  regionKey: string;
  regionName: string;
  kind: "wild" | "dungeon" | "fishing";
  mapUrl: string;
  coords: string;
  mobPageUrl: string;
  minLevelReq: number;
  recommendedLevel: [number, number];
  recommendedTier: number;
  convenienceScore: number;
  convenienceNote: string;
  /** 出发前准备（钥匙、重生点、解毒丹、背包空位要求） */
  prepChecklist: string;
  jobAffinity: Record<JobId, number>;
  tacticsNote: string;
  mobSlices?: SpawnerMobSlice[];
  /** 副本路线中遭遇的代表怪物与首领 ID（来自 mobs.ts） */
  encounterMobIds?: string[];
  totalLandmarkSpawners?: number;
  dungeonConfig?: {
    baseClearMinutesSolo: number;
    baseClearMinutesParty: number;
    benchmarkDps: number;
    requiresFourBlessings?: boolean;
    partyRecommended?: boolean;
    guaranteedRewards: DungeonRewardItem[];
    alongWayKills: { lootSourceId: string; count: number }[];
    copperChests?: number;
    silverChests?: number;
    goldChestLootId?: string;
    firstClearCoreId?: string;
    firstClearBonusNote?: string;
  };
  exchangeNpc?: {
    id: string;
    name: string;
    npcUrl: string;
    summary: string;
  };
}

export const FARMING_SPOTS: FarmingSpotDef[] = [
  {
    id: "east_teashop",
    name: "龙鳞之森 · 茶点铺至龙须镇",
    shortName: "茶点铺沿线",
    regionKey: "east",
    regionName: "龙鳞之森",
    kind: "wild",
    mapUrl: "/maps/east.html#茶点铺",
    coords: "562 53 149",
    mobPageUrl: "/mobs/east.html",
    minLevelReq: 1,
    recommendedLevel: [1, 12],
    recommendedTier: 1,
    convenienceScore: 9.6,
    convenienceNote: "出皇城东门沿火把直走，紧靠茶点铺重生点与龙须镇商人",
    prepChecklist: "茶点铺踩踏板记重生点；携带新手口粮（烤鱼/包子），弓箭手备 1 组箭",
    jobAffinity: { warrior: 1.05, archer: 1.05, alchemist: 1.15 },
    tacticsNote: "蜘蛛 8 血、僵尸 18 血；打枯骨弓箭手可借树干挡箭。前期攒二阶防具与武器所需的木、土元素和铜钱主要在此处完成。",
    totalLandmarkSpawners: 37,
    mobSlices: [
      { mobId: "east/spider", standSpawners: 2, patrolSpawners: 5 },
      { mobId: "east/zombie", standSpawners: 2, patrolSpawners: 5 },
      { mobId: "east/skeleton", standSpawners: 1, patrolSpawners: 5 },
    ],
    exchangeNpc: {
      id: "middle/tong8",
      name: "皇城铁匠铺 · 元素精炼师 / 锻造师",
      npcUrl: "/npcs/middle.html",
      summary: "5 普通元素换 1 精炼元素；二阶防具锻核 5 铜钱，二阶武器雏形 10 铜钱",
    },
  },
  {
    id: "east_temple",
    name: "龙鳞之森 · 山神庙",
    shortName: "山神庙",
    regionKey: "east",
    regionName: "龙鳞之森",
    kind: "wild",
    mapUrl: "/maps/east.html#山神庙",
    coords: "785 38 115",
    mobPageUrl: "/mobs/east.html#mob-east_box_zombie",
    minLevelReq: 1,
    recommendedLevel: [10, 22],
    recommendedTier: 2,
    convenienceScore: 9.5,
    convenienceNote: "茶点铺记重生点后步行可达，庙公就在刷怪点旁",
    prepChecklist: "先在茶点铺记重生点；预留背包格放贡品与五系元素，满 30/60 份贡品直接找庙公兑换",
    jobAffinity: { warrior: 1.08, archer: 1.04, alchemist: 1.18 },
    tacticsNote: "专打名字带「携带供品的」三种怪（单只期望 0.8 份贡品），30 份换三阶装备原核、60 份换赤铜锭；赤铜锭也可去镇妖塔正塔过第五层直接领取。",
    totalLandmarkSpawners: 30,
    mobSlices: [
      { mobId: "east/box_zombie", standSpawners: 3, patrolSpawners: 5 },
      { mobId: "east/box_spider", standSpawners: 2, patrolSpawners: 5 },
      { mobId: "east/box_skeleton", standSpawners: 2, patrolSpawners: 4 },
      { mobId: "east/zombie", standSpawners: 0, patrolSpawners: 1 },
    ],
    exchangeNpc: {
      id: "east/teren",
      name: "山神庙的庙公",
      npcUrl: "/npcs/east.html",
      summary: "30 贡品 → 三阶装备原核×1 / 初级药引×2 / 山神的祝福×1；60 贡品 → 赤铜锭×1",
    },
  },
  {
    id: "east_queen",
    name: "龙鳞之森 · 废弃村庄与石制祭坛",
    shortName: "蜘蛛女王点",
    regionKey: "east",
    regionName: "龙鳞之森",
    kind: "wild",
    mapUrl: "/maps/east.html#废弃村庄",
    coords: "529 32 337",
    mobPageUrl: "/mobs/east.html#mob-east_bossspider",
    minLevelReq: 1,
    recommendedLevel: [15, 25],
    recommendedTier: 2,
    convenienceScore: 7.8,
    convenienceNote: "18 格内含 1 个蜘蛛女王刷怪笼与 6 个精英怪刷怪笼",
    prepChecklist: "备一般疗伤丹；女王移速 0.4 且可攀爬，近战注意拉扯回血",
    jobAffinity: { warrior: 1.0, archer: 1.12, alchemist: 1.08 },
    tacticsNote: "蜘蛛女王 240 血、0 护甲；击杀必掉重生石，另有 20% 概率直掉三阶装备原核、10% 掉赤铜锭、20.9% 掉附灵石碎片。",
    totalLandmarkSpawners: 10,
    mobSlices: [
      { mobId: "east/bossspider", standSpawners: 1, patrolSpawners: 1 },
      { mobId: "east/zombie2", standSpawners: 2, patrolSpawners: 2 },
      { mobId: "east/skeleton2", standSpawners: 2, patrolSpawners: 2 },
      { mobId: "east/spider2", standSpawners: 1, patrolSpawners: 2 },
    ],
  },
  {
    id: "dungeon_tower_5f",
    name: "镇妖塔·正塔（2～5 层领奖）",
    shortName: "正塔 2~5 层",
    regionKey: "instance3",
    regionName: "镇妖塔",
    kind: "dungeon",
    mapUrl: "/maps/west.html#镇妖塔",
    coords: "-202 65 -180",
    mobPageUrl: "/mobs/instance3.html",
    minLevelReq: 10,
    recommendedLevel: [12, 24],
    recommendedTier: 2,
    convenienceScore: 9.0,
    convenienceNote: "10 级可进，过第五层后按南墙按钮领赤铜锭，同时解锁第六层入口",
    prepChecklist: "10 级以上；领奖前背包预留至少 8 格空位（常规 7 格 + 炼丹师额外药引 1 格）",
    jobAffinity: { warrior: 1.08, archer: 1.05, alchemist: 1.12 },
    tacticsNote: "每层倒计时 150 秒，每杀 1 只怪减 1 秒；二至五层怪物血量 16～25，穿二阶装备单人可过，比在山神庙攒 60 份贡品换赤铜锭省时。",
    encounterMobIds: [
      "instance3/2_spider",
      "instance3/2_zombie",
      "instance3/3_skeleton",
      "instance3/4_blaze",
      "instance3/5_magma_cube",
    ],
    dungeonConfig: {
      baseClearMinutesSolo: 7.5,
      baseClearMinutesParty: 6.5,
      benchmarkDps: 12,
      guaranteedRewards: [
        { itemId: "wcore3", count: 1 },
        { itemId: "yy1", count: 1 },
        { itemId: "yy1", count: 1, alchemistOnly: true },
        { itemId: "metal", count: 5 },
        { itemId: "wood", count: 5 },
        { itemId: "water", count: 5 },
        { itemId: "fire", count: 5 },
        { itemId: "earth", count: 5 },
      ],
      alongWayKills: [
        { lootSourceId: "pld:instance3/2_spider", count: 14 },
        { lootSourceId: "pld:instance3/2_zombie", count: 12 },
        { lootSourceId: "pld:instance3/3_skeleton", count: 12 },
        { lootSourceId: "pld:instance3/4_blaze", count: 12 },
        { lootSourceId: "pld:instance3/5_magma_cube", count: 10 },
      ],
    },
  },
  {
    id: "south_inn",
    name: "焱砂大漠 · 温泉客栈",
    shortName: "温泉客栈",
    regionKey: "south",
    regionName: "焱砂大漠",
    kind: "wild",
    mapUrl: "/maps/south.html#温泉客栈",
    coords: "-362 61 328",
    mobPageUrl: "/mobs/south.html#mob-south_box2_blaze",
    minLevelReq: 1,
    recommendedLevel: [20, 32],
    recommendedTier: 3,
    convenienceScore: 9.4,
    convenienceNote: "巡逻一圈覆盖 14 个补给品刷怪笼，无区域 Boss 干扰，客栈大老板就在旁边",
    prepChecklist: "在温泉客栈记重生点；备中级疗愈丹或防火手段，满 20/40 份补给品就地兑换",
    jobAffinity: { warrior: 1.04, archer: 1.15, alchemist: 1.24 },
    tacticsNote: "收集「温泉客栈需要的补给品」，20 份换四阶装备原核、40 份换玄铁锭或 1 张银票；炼丹师每杀一只额外掉 2 个火元素。",
    totalLandmarkSpawners: 15,
    mobSlices: [
      { mobId: "south/box2_blaze", standSpawners: 2, patrolSpawners: 5 },
      { mobId: "south/box2_magma_cube", standSpawners: 2, patrolSpawners: 5 },
      { mobId: "south/box2_husk", standSpawners: 1, patrolSpawners: 4 },
    ],
    exchangeNpc: {
      id: "south/tezhan",
      name: "温泉客栈的大老板",
      npcUrl: "/npcs/south.html",
      summary: "20 补给品 → 四阶装备原核×1；40 补给品 → 玄铁锭×1 或 银票×1",
    },
  },
  {
    id: "south_bandit",
    name: "焱砂大漠 · 马贼窝与王员外",
    shortName: "大漠马贼窝",
    regionKey: "south",
    regionName: "焱砂大漠",
    kind: "wild",
    mapUrl: "/maps/south.html#马贼窝",
    coords: "-178 40 551",
    mobPageUrl: "/mobs/south.html#mob-south_skeleton",
    minLevelReq: 1,
    recommendedLevel: [20, 34],
    recommendedTier: 3,
    convenienceScore: 8.8,
    convenienceNote: "马贼窝与王员外周边共 42 笼，王员外处可换四阶原核、玄铁锭、疗愈丹与银票",
    prepChecklist: "绿洲小镇记重生点；应对火矢与凋零建议备盾牌或炎铠/落矢附灵",
    jobAffinity: { warrior: 1.05, archer: 1.12, alchemist: 1.22 },
    tacticsNote: "马贼射手带火矢（伤害约 12），战士带凋零；只刷换装货物时可绕开 700 血的马贼团团长。王员外货物与温泉客栈补给品不能混交。",
    totalLandmarkSpawners: 42,
    mobSlices: [
      { mobId: "south/skeleton", standSpawners: 2, patrolSpawners: 4 },
      { mobId: "south/zombie", standSpawners: 2, patrolSpawners: 5 },
      { mobId: "south/wither_skeleton", standSpawners: 1, patrolSpawners: 2 },
      { mobId: "south/bosshusk", standSpawners: 0, patrolSpawners: 1, optionalBoss: true },
    ],
    exchangeNpc: {
      id: "south/te20",
      name: "被抢劫的富商-王员外",
      npcUrl: "/npcs/south.html",
      summary: "20 货物 → 四阶装备原核×1；40 货物 → 玄铁锭×1；16 货物 → 中级疗愈丹×5；64 货物 → 银票×2",
    },
  },
  {
    id: "south_stele",
    name: "焱砂大漠 · 大石碑",
    shortName: "大漠大石碑",
    regionKey: "south",
    regionName: "焱砂大漠",
    kind: "wild",
    mapUrl: "/maps/south.html#大石碑",
    coords: "159 46 817",
    mobPageUrl: "/mobs/south.html#mob-south_box_blaze",
    minLevelReq: 1,
    recommendedLevel: [20, 34],
    recommendedTier: 3,
    convenienceScore: 8.2,
    convenienceNote: "15 笼「携带文献的」怪物，文献交给篆元真人换中级药引或中级疗愈丹",
    prepChecklist: "沙漠客栈或绿洲小镇记重生点；满 20 份文献找大石碑附近篆元真人兑换",
    jobAffinity: { warrior: 1.03, archer: 1.1, alchemist: 1.26 },
    tacticsNote: "怪物血量 35～52，无区域 Boss，适合刷火元素时顺路攒中级药引。",
    totalLandmarkSpawners: 15,
    mobSlices: [
      { mobId: "south/box_blaze", standSpawners: 1, patrolSpawners: 3 },
      { mobId: "south/box_husk", standSpawners: 1, patrolSpawners: 3 },
      { mobId: "south/box_magma_cube", standSpawners: 1, patrolSpawners: 3 },
    ],
    exchangeNpc: {
      id: "south/texian",
      name: "篆元真人",
      npcUrl: "/npcs/south.html",
      summary: "20 文献 → 中级药引×3 或 中级疗愈丹×5",
    },
  },
  {
    id: "west_buffalo",
    name: "虎爪山脉 · 水牛精迷宫外围",
    shortName: "水牛精外围",
    regionKey: "west",
    regionName: "虎爪山脉",
    kind: "wild",
    mapUrl: "/maps/west.html#水牛精",
    coords: "-814 153 -159",
    mobPageUrl: "/mobs/west.html",
    minLevelReq: 1,
    recommendedLevel: [24, 42],
    recommendedTier: 3,
    convenienceScore: 8.1,
    convenienceNote: "周边共 54 个刷怪笼，36 格巡逻圈覆盖 14～15 笼，主产金元素",
    prepChecklist: "备解毒丹（毒牙蜘蛛）；打焦骨战士时收起盾牌让其近战命中一次以破除抗性 V 无敌",
    jobAffinity: { warrior: 1.06, archer: 1.1, alchemist: 1.25 },
    tacticsNote: "战士五阶武器锻造与每锻强化各需 100 个普通金元素，野外刷金元素主要来此；焦骨战士带击退 III 与凋零，注意背靠掩体。",
    totalLandmarkSpawners: 54,
    mobSlices: [
      { mobId: "west/zombie", standSpawners: 2, patrolSpawners: 6 },
      { mobId: "west/skeleton", standSpawners: 2, patrolSpawners: 4 },
      { mobId: "west/cave_spider", standSpawners: 1, patrolSpawners: 4 },
      { mobId: "west/boss_wither_skeleton", standSpawners: 0, patrolSpawners: 1, optionalBoss: true },
    ],
  },
  {
    id: "west_herb",
    name: "虎爪山脉 · 陈大夫的草药寨",
    shortName: "陈大夫草药寨",
    regionKey: "west",
    regionName: "虎爪山脉",
    kind: "wild",
    mapUrl: "/maps/west.html#陈大夫的草药寨",
    coords: "-200 48 124",
    mobPageUrl: "/mobs/west.html#mob-west_box_skeleton",
    minLevelReq: 1,
    recommendedLevel: [22, 36],
    recommendedTier: 3,
    convenienceScore: 8.9,
    convenienceNote: "距皇城西门较近，陈大夫就在寨内，20 份草药束可换人参、灵芝或中级疗愈丹",
    prepChecklist: "备解毒丹；草药束满 20 份找寨内陈大夫兑换人参×4、灵芝×4 或中级疗愈丹×5",
    jobAffinity: { warrior: 1.05, archer: 1.08, alchemist: 1.26 },
    tacticsNote: "炼制中高级增益丹药缺人参、灵芝，或去白虎试炼前备中级疗愈丹可在此顺路刷齐。",
    totalLandmarkSpawners: 13,
    mobSlices: [
      { mobId: "west/box_skeleton", standSpawners: 2, patrolSpawners: 4 },
      { mobId: "west/box_zombie", standSpawners: 1, patrolSpawners: 3 },
      { mobId: "west/box_cave_spider", standSpawners: 1, patrolSpawners: 2 },
    ],
    exchangeNpc: {
      id: "west/teshen",
      name: "陈大夫",
      npcUrl: "/npcs/west.html",
      summary: "20 草药束 → 人参×4 / 灵芝×4 / 中级疗愈丹×5",
    },
  },
  {
    id: "west_goldtown",
    name: "虎爪山脉 · 千丝谷与废弃金矿镇",
    shortName: "千丝谷/金矿镇",
    regionKey: "west",
    regionName: "虎爪山脉",
    kind: "wild",
    mapUrl: "/maps/west.html#废弃的金矿小镇",
    coords: "-680 105 480",
    mobPageUrl: "/mobs/west.html",
    minLevelReq: 1,
    recommendedLevel: [22, 36],
    recommendedTier: 3,
    convenienceScore: 8.7,
    convenienceNote: "靠近千丝谷补给点与杂物收购商，无焦骨战士干扰",
    prepChecklist: "在千丝谷记重生点；备解毒丹，背包杂物满后就近回千丝谷杂货铺变现",
    jobAffinity: { warrior: 1.06, archer: 1.1, alchemist: 1.22 },
    tacticsNote: "刷金元素、铜钱及皮革、蜘蛛眼的平稳点位。",
    totalLandmarkSpawners: 18,
    mobSlices: [
      { mobId: "west/zombie", standSpawners: 2, patrolSpawners: 4 },
      { mobId: "west/skeleton", standSpawners: 1, patrolSpawners: 3 },
      { mobId: "west/cave_spider", standSpawners: 1, patrolSpawners: 3 },
    ],
  },
  {
    id: "north_graveyard",
    name: "玄水湖泊 · 枯木林-乱葬岗（墓园）",
    shortName: "玄水墓园",
    regionKey: "north",
    regionName: "玄水湖泊",
    kind: "wild",
    mapUrl: "/maps/north.html#枯木林-乱葬岗-墓园",
    coords: "139 46 -541",
    mobPageUrl: "/mobs/north.html#mob-north_box_skeleton",
    minLevelReq: 1,
    recommendedLevel: [24, 45],
    recommendedTier: 3,
    convenienceScore: 9.2,
    convenienceNote: "18 格驻点覆盖 7 笼、36 格巡逻达 20 笼，墓园白骨精就在场内收怨气结晶",
    prepChecklist: "骷髅密集（单发约 12 伤），近战备老战士的旧盾或穿戴「落矢」附灵防具",
    jobAffinity: { warrior: 1.08, archer: 1.08, alchemist: 1.28 },
    tacticsNote: "水元素、铜钱与中级药引产量高；20 份怨气的结晶可就地找墓园白骨精换 3 个中级药引或 5 枚中级疗愈丹。",
    totalLandmarkSpawners: 41,
    mobSlices: [
      { mobId: "north/box_zombie", standSpawners: 3, patrolSpawners: 8 },
      { mobId: "north/box_skeleton", standSpawners: 2, patrolSpawners: 7 },
      { mobId: "north/box_spider", standSpawners: 2, patrolSpawners: 5 },
    ],
    exchangeNpc: {
      id: "north/teyao",
      name: "墓园的白骨精",
      npcUrl: "/npcs/north.html",
      summary: "20 怨气的结晶 → 中级药引×3 或 中级疗愈丹×5",
    },
  },
  {
    id: "north_temple",
    name: "玄水湖泊 · 破庙（雨竹支线）",
    shortName: "玄水破庙",
    regionKey: "north",
    regionName: "玄水湖泊",
    kind: "wild",
    mapUrl: "/maps/north.html#破庙",
    coords: "-351 98 -431",
    mobPageUrl: "/mobs/north.html#mob-te17_zombie",
    minLevelReq: 1,
    recommendedLevel: [30, 50],
    recommendedTier: 4,
    convenienceScore: 8.6,
    convenienceNote: "18 格驻点即覆盖 13～18 个刷怪笼，山魅可就地找雨竹换四阶特殊防具与高级药引",
    prepChecklist: "穿四阶以上防具并备足疗愈丹；魑魅伤害高达约 20，优先清理",
    jobAffinity: { warrior: 1.1, archer: 1.06, alchemist: 1.3 },
    tacticsNote: "全图刷怪笼最密点位，主产土元素（炼丹师每只多掉 2 土）、重生石（10%）及山魅、山魅晶铁。",
    totalLandmarkSpawners: 42,
    mobSlices: [
      { mobId: "te17/zombie", standSpawners: 4, patrolSpawners: 8 },
      { mobId: "te17/skeleton", standSpawners: 5, patrolSpawners: 10 },
      { mobId: "te17/wither_skeleton", standSpawners: 4, patrolSpawners: 8 },
    ],
    exchangeNpc: {
      id: "north/te16",
      name: "破庙 · 雨竹",
      npcUrl: "/npcs/north.html",
      summary: "20 山魅 → 高级药引×2 或 高级痊愈丹×3；24 山魅（3 山魅晶铁）→ 雨竹四阶防具单件",
    },
  },
  {
    id: "fishing_open",
    name: "开阔水域钓鱼",
    shortName: "开阔水域钓鱼",
    regionKey: "fishing",
    regionName: "皇城 / 龙须镇 / 玄水湖泊",
    kind: "fishing",
    mapUrl: "/maps/ImperialCity.html",
    coords: "179 43 63",
    mobPageUrl: "/loots/animals_fishing.html",
    minLevelReq: 1,
    recommendedLevel: [1, 60],
    recommendedTier: 1,
    convenienceScore: 9.8,
    convenienceNote: "无战斗消耗、不受装备限制",
    prepChecklist: "准备高阶钓竿；落钩点周围 5×4×5 须无睡莲、水草或方块遮挡（满足开阔水域才出宝藏池）",
    jobAffinity: { warrior: 1.0, archer: 1.0, alchemist: 1.12 },
    tacticsNote: "生鲑鱼是试炼之池药童兑换浓缩元素的必需材料；宝藏池另出三阶原核、古老的长生锁（皇城 1:1 换三阶原核）和古老的竹简（叶灵谷 2:3 换附灵石碎片）。",
    exchangeNpc: {
      id: "yao/tong20",
      name: "皇城古董收购员 / 叶灵谷竹简管理员",
      npcUrl: "/npcs/yao.html",
      summary: "长生锁×1 → 三阶原核×1；古老竹简×2 → 叶灵谷换附灵石碎片×3；药酒×2 → 初级药引×1",
    },
  },
  {
    id: "dungeon_tower_6to9",
    name: "镇妖塔·正塔（跳 6～9 层领奖）",
    shortName: "正塔 6~9 层",
    regionKey: "instance3",
    regionName: "镇妖塔",
    kind: "dungeon",
    mapUrl: "/maps/west.html#正塔金砖",
    coords: "-200 53 -164",
    mobPageUrl: "/mobs/instance3.html",
    minLevelReq: 10,
    recommendedLevel: [28, 40],
    recommendedTier: 3,
    convenienceScore: 9.1,
    convenienceNote: "解锁第六层后进塔直接转身按南侧按钮开打，过第九层领 2 枚四阶原核、1 个玄铁锭与五系元素各 20",
    prepChecklist: "解毒丹（7层毒蛛）、铜钥匙 ×2（6/7层箱）、银钥匙 ×2（8/9层箱）；九层领奖实发 8 种物品，背包至少留 9 格空位",
    jobAffinity: { warrior: 1.06, archer: 1.08, alchemist: 1.14 },
    tacticsNote: "第九层白骨精（力量 X 火矢）和枯骨妖血量 100～120，清怪吃力时可守住一侧等 150 秒倒计时走完。",
    encounterMobIds: [
      "instance3/6_magma_cube",
      "instance3/7_cave_spider",
      "instance3/7_skeleton",
      "instance3/8_husk",
      "instance3/9_skeleton",
      "instance3/9_wither_skeleton",
    ],
    dungeonConfig: {
      baseClearMinutesSolo: 8.5,
      baseClearMinutesParty: 7.0,
      benchmarkDps: 24,
      guaranteedRewards: [
        { itemId: "acore4", count: 2 },
        { itemId: "wcore4", count: 1 },
        { itemId: "yy2", count: 2 },
        { itemId: "yy2", count: 1, alchemistOnly: true },
        { itemId: "metal", count: 20 },
        { itemId: "wood", count: 20 },
        { itemId: "water", count: 20 },
        { itemId: "fire", count: 20 },
        { itemId: "earth", count: 20 },
      ],
      alongWayKills: [
        { lootSourceId: "pld:instance3/6_magma_cube", count: 12 },
        { lootSourceId: "pld:instance3/6_zombie", count: 10 },
        { lootSourceId: "pld:instance3/7_cave_spider", count: 10 },
        { lootSourceId: "pld:instance3/8_blaze", count: 10 },
        { lootSourceId: "pld:instance3/9_wither_skeleton", count: 8 },
      ],
      copperChests: 2,
      silverChests: 2,
    },
  },
  {
    id: "dungeon_tower_top",
    name: "镇妖塔·正塔（跳 6～10 层登顶）",
    shortName: "正塔登顶",
    regionKey: "instance3",
    regionName: "镇妖塔",
    kind: "dungeon",
    mapUrl: "/maps/west.html#正塔金砖",
    coords: "2664 70 -939",
    mobPageUrl: "/mobs/instance3.html",
    minLevelReq: 10,
    recommendedLevel: [32, 46],
    recommendedTier: 4,
    convenienceScore: 8.8,
    convenienceNote: "未满 40 级即可在此攒太极碎星与五阶原核，通关两趟够换 1 个灵玉简制作五阶武器",
    prepChecklist: "3～5 人组队、解毒丹、铜钥匙 ×2、银钥匙 ×2、金钥匙 ×1（奖励房先开金箱再领奖）；背包留 ≥9 格空位",
    jobAffinity: { warrior: 1.06, archer: 1.1, alchemist: 1.12 },
    tacticsNote: "塔顶看蚩尤红眼眶中间方块颜色：白眼打白无常往北眼漏斗投 8 枚白勾玉，黑眼打黑无常往南眼漏斗投 8 枚黑勾玉，累计 10 次通关。",
    encounterMobIds: [
      "instance3/8_husk",
      "instance3/9_skeleton",
      "instance3/9_wither_skeleton",
      "instance3/10_skeleton",
      "instance3/10_wither_skeleton",
    ],
    dungeonConfig: {
      baseClearMinutesSolo: 19.0,
      baseClearMinutesParty: 13.5,
      benchmarkDps: 36,
      partyRecommended: true,
      guaranteedRewards: [
        { itemId: "instance3_collection", count: 2 },
        { itemId: "acore5", count: 1 },
        { itemId: "yy3", count: 1, alchemistOnly: true },
        { itemId: "metal", count: 25 },
        { itemId: "wood", count: 25 },
        { itemId: "water", count: 25 },
        { itemId: "fire", count: 25 },
        { itemId: "earth", count: 25 },
      ],
      alongWayKills: [
        { lootSourceId: "pld:instance3/6_magma_cube", count: 12 },
        { lootSourceId: "pld:instance3/7_skeleton", count: 10 },
        { lootSourceId: "pld:instance3/8_husk", count: 10 },
        { lootSourceId: "pld:instance3/9_wither_skeleton", count: 8 },
      ],
      copperChests: 2,
      silverChests: 2,
      goldChestLootId: "pld:chests/goldchests/instance3",
      firstClearCoreId: "core_iron_armor_leggings",
      firstClearBonusNote: "正塔第十层首次领奖必得化玉血珀·裤 ×1（不耗金钥匙）",
    },
    exchangeNpc: {
      id: "west/trader_instance3",
      name: "旅行收藏家-镇妖塔",
      npcUrl: "/npcs/west.html",
      summary: "太极碎星×2 → 五阶装备原核×1；×4 → 灵玉简×1；×1 → 附灵石碎片×8 / 中级药引×4 / 元素兑换券×10",
    },
  },
  {
    id: "dungeon_utower_full",
    name: "镇妖塔·反塔（爻阴～无极）",
    shortName: "镇妖塔反塔",
    regionKey: "instance3",
    regionName: "镇妖塔",
    kind: "dungeon",
    mapUrl: "/maps/west.html#反塔金砖",
    coords: "-200 53 -180",
    mobPageUrl: "/mobs/instance3.html#mob-instance3_0_boss_21_zombie",
    minLevelReq: 40,
    recommendedLevel: [40, 60],
    recommendedTier: 5,
    convenienceScore: 9.0,
    convenienceNote: "反塔金宝箱 80% 概率开出 5 枚太极碎星、20% 开出化玉血珀·裤，带金钥匙单趟期望 6 枚太极碎星",
    prepChecklist: "40 级、4～5 人组队（阳剑需 3 人分摊）、金钥匙 ×1、高级痊愈丹；背包留 ≥8 格空位",
    jobAffinity: { warrior: 1.08, archer: 1.08, alchemist: 1.12 },
    tacticsNote: "前三层杀满 20 名守卫出傀儡（珑需杀守卫降防）；无极层两人轮换接处决，定轨阴阳将黑白玄儡拉到对侧鱼眼再击杀，收尾退开一步防羊毛吸进背包。反塔不触发首通血珀奖励。",
    encounterMobIds: [
      "instance3_0/boss_21_zombie",
      "instance3_0/boss_20_skeleton",
      "instance3_0/boss_17_zombie",
      "instance3_0/boss_14_zombie",
      "instance3_0/boss_22_skeleton",
      "instance3_0/boss_23_wither_skeleton",
    ],
    dungeonConfig: {
      baseClearMinutesSolo: 24.0,
      baseClearMinutesParty: 14.0,
      benchmarkDps: 58,
      partyRecommended: true,
      guaranteedRewards: [
        { itemId: "instance3_collection", count: 2 },
        { itemId: "acore5", count: 1 },
        { itemId: "yy3", count: 1, alchemistOnly: true },
        { itemId: "metal", count: 25 },
        { itemId: "wood", count: 25 },
        { itemId: "water", count: 25 },
        { itemId: "fire", count: 25 },
        { itemId: "earth", count: 25 },
      ],
      alongWayKills: [],
      goldChestLootId: "pld:chests/goldchests/instance30",
    },
    exchangeNpc: {
      id: "west/trader_instance3",
      name: "旅行收藏家-镇妖塔",
      npcUrl: "/npcs/west.html",
      summary: "单趟开金箱期望 6 枚太极碎星，可换 1.5 个灵玉简、3 枚五阶原核或 48 枚附灵石碎片",
    },
  },
  {
    id: "dungeon_mausoleum",
    name: "始皇陵",
    shortName: "始皇陵",
    regionKey: "instance1",
    regionName: "始皇陵",
    kind: "dungeon",
    mapUrl: "/maps/east.html#金砖",
    coords: "2807 71 -414",
    mobPageUrl: "/mobs/instance1.html",
    minLevelReq: 40,
    recommendedLevel: [40, 60],
    recommendedTier: 5,
    convenienceScore: 8.8,
    convenienceNote: "产出六阶七星头饰所需的化玉血珀·帽与皇陵信物，通关另给木、土元素各 20",
    prepChecklist: "40 级、3～5 人、金钥匙 ×1（首通领血珀免钥匙，开金箱另备）、高级痊愈丹；背包留 ≥6 格空位",
    jobAffinity: { warrior: 1.1, archer: 1.08, alchemist: 1.08 },
    tacticsNote: "一人报羊毛颜色击杀对应御林军，亲卫出场分守东西两侧，末阶段先杀始皇帝座骑降其移速。",
    encounterMobIds: [
      "instance1/boss_7_wither_skeleton",
      "instance1/boss_6_cave_spider",
      "instance1/boss_5_wither_skeleton",
      "instance1/boss_4_skeleton",
      "instance1/husk",
      "instance1/skeleton",
    ],
    dungeonConfig: {
      baseClearMinutesSolo: 16.0,
      baseClearMinutesParty: 10.5,
      benchmarkDps: 50,
      partyRecommended: true,
      guaranteedRewards: [
        { itemId: "instance1_collection", count: 2 },
        { itemId: "acore5", count: 1 },
        { itemId: "wood", count: 20 },
        { itemId: "earth", count: 20 },
      ],
      alongWayKills: [
        { lootSourceId: "pld:instance1/zombie", count: 12 },
        { lootSourceId: "pld:instance1/skeleton", count: 12 },
        { lootSourceId: "pld:instance1/husk", count: 10 },
      ],
      goldChestLootId: "pld:chests/goldchests/instance1",
      firstClearCoreId: "core_iron_armor_helmet",
      firstClearBonusNote: "首次通关领奖必得化玉血珀·帽 ×1（不耗金钥匙）",
    },
    exchangeNpc: {
      id: "east/trader_instance1",
      name: "旅行收藏家-始皇陵",
      npcUrl: "/npcs/east.html",
      summary: "16 皇陵信物 → 七星头饰锻造 / 七星洗炼石·帽；4 信物 → 灵玉简 / 岩龙羽枝；1 信物 → 附灵石碎片×8",
    },
  },
  {
    id: "dungeon_fire_demon",
    name: "火焰魔王的巢穴",
    shortName: "火焰魔王巢穴",
    regionKey: "instance2",
    regionName: "火焰魔王的巢穴",
    kind: "dungeon",
    mapUrl: "/maps/south.html#金砖",
    coords: "1089 20 914",
    mobPageUrl: "/mobs/instance2.html",
    minLevelReq: 40,
    recommendedLevel: [40, 60],
    recommendedTier: 5,
    convenienceScore: 8.6,
    convenienceNote: "产出六阶七星胸甲所需的化玉血珀·衣与燃火种，通关另给火元素 20",
    prepChecklist: "40 级、4～5 人、金钥匙 ×1、防火手段或炎铠防具、高级痊愈丹；背包留 ≥5 格空位",
    jobAffinity: { warrior: 1.06, archer: 1.08, alchemist: 1.1 },
    tacticsNote: "先合力杀部下，再分人清宠物与护心侍卫破除双心脏护甲（未破甲前常驻抗性提升 IV 减伤 80%）。",
    encounterMobIds: [
      "instance2/boss_8_blaze",
      "instance2/boss_9_skeleton",
      "instance2/boss_10_blaze",
      "instance2/boss_11_magma_cube",
      "instance2/husk",
      "instance2/blaze",
    ],
    dungeonConfig: {
      baseClearMinutesSolo: 17.5,
      baseClearMinutesParty: 11.0,
      benchmarkDps: 54,
      partyRecommended: true,
      guaranteedRewards: [
        { itemId: "instance2_collection", count: 2 },
        { itemId: "acore5", count: 1 },
        { itemId: "fire", count: 20 },
      ],
      alongWayKills: [
        { lootSourceId: "pld:instance2/blaze", count: 14 },
        { lootSourceId: "pld:instance2/husk", count: 14 },
        { lootSourceId: "pld:instance2/magma_cube", count: 14 },
      ],
      goldChestLootId: "pld:chests/goldchests/instance2",
      firstClearCoreId: "core_iron_armor_chestplate",
      firstClearBonusNote: "首次通关领奖必得化玉血珀·衣 ×1（不耗金钥匙）",
    },
    exchangeNpc: {
      id: "south/trader_instance2",
      name: "旅行收藏家-火焰魔王巢穴",
      npcUrl: "/npcs/south.html",
      summary: "16 燃火种 → 七星胸甲锻造 / 七星洗炼石·衣；4 信物 → 灵玉简 / 常燃羽枝；1 信物 → 附灵石碎片×8",
    },
  },
  {
    id: "dungeon_valley",
    name: "回荡着哭声的山谷",
    shortName: "哭声山谷",
    regionKey: "instance4",
    regionName: "回荡着哭声的山谷",
    kind: "dungeon",
    mapUrl: "/maps/north.html#哭霸金砖",
    coords: "946 98 1266",
    mobPageUrl: "/mobs/instance4.html",
    minLevelReq: 40,
    recommendedLevel: [40, 60],
    recommendedTier: 5,
    convenienceScore: 8.6,
    convenienceNote: "产出六阶七星战靴所需的化玉血珀·鞋与余泪，通关另给水元素 20",
    prepChecklist: "40 级、3～5 人（必配五阶远程武器对空）、金钥匙 ×1、足量箭矢与高级痊愈丹；背包留 ≥5 格空位",
    jobAffinity: { warrior: 0.96, archer: 1.2, alchemist: 1.06 },
    tacticsNote: "金乌妖鸟与元神悬空发射爆炸火球，一人下水处理深海水魂与水位机关，其余人远程集火空中目标。",
    encounterMobIds: [
      "instance4/boss_29_ghast",
      "instance4/boss_26_elder_guardian",
      "instance4/ghast1",
      "instance4/boss_24_drowned",
      "instance4/skeleton1",
    ],
    dungeonConfig: {
      baseClearMinutesSolo: 16.5,
      baseClearMinutesParty: 10.5,
      benchmarkDps: 52,
      partyRecommended: true,
      guaranteedRewards: [
        { itemId: "instance4_collection", count: 2 },
        { itemId: "acore5", count: 1 },
        { itemId: "water", count: 20 },
      ],
      alongWayKills: [
        { lootSourceId: "pld:instance4/ghast", count: 10 },
        { lootSourceId: "pld:instance4/skeleton", count: 12 },
      ],
      goldChestLootId: "pld:chests/goldchests/instance4",
      firstClearCoreId: "core_iron_armor_boots",
      firstClearBonusNote: "首次通关领奖必得化玉血珀·鞋 ×1（不耗金钥匙）",
    },
    exchangeNpc: {
      id: "west/trader_instance4",
      name: "旅行收藏家-哭声回荡山谷",
      npcUrl: "/npcs/west.html",
      summary: "16 余泪 → 七星战靴锻造 / 七星洗炼石·鞋；4 信物 → 灵玉简 / 妖鸟羽枝；1 信物 → 附灵石碎片×8",
    },
  },
  {
    id: "dungeon_sacred_mountain",
    name: "圣山",
    shortName: "圣山",
    regionKey: "instance5",
    regionName: "蓬莱岛与圣山",
    kind: "dungeon",
    mapUrl: "/maps/Penglai.html#圣山集合点",
    coords: "3084 131 -1840",
    mobPageUrl: "/mobs/instance5.html",
    minLevelReq: 40,
    recommendedLevel: [44, 65],
    recommendedTier: 5,
    convenienceScore: 8.5,
    convenienceNote: "需集齐四圣兽祝福，产出圣兽徽记与五系元素各 20，金宝箱出九转镔铁",
    prepChecklist: "40 级且集齐四圣兽祝福、4 人以上、重生石（中途复活房可用）、金钥匙 ×1；奖励房踩红圈踏板前留 ≥8 格空位",
    jobAffinity: { warrior: 1.08, archer: 1.08, alchemist: 1.12 },
    tacticsNote: "分两组破八卦阵；首通得 1 块九转镔铁（找神匠·无名加 16 银票换六阶武器雏形），锻造与每锻强化各耗 16 枚圣兽徽记，多余九转镔铁也可 1:16 换圣兽徽记。",
    encounterMobIds: [
      "instance5/boss_40_blaze",
      "instance5/boss_30_wither",
      "instance5/boss_34_wither_skeleton",
      "instance5/boss_50_elder_guardian",
      "instance5/boss_39_slime",
      "instance5/boss_37_silverfish",
    ],
    dungeonConfig: {
      baseClearMinutesSolo: 28.0,
      baseClearMinutesParty: 16.0,
      benchmarkDps: 65,
      requiresFourBlessings: true,
      partyRecommended: true,
      guaranteedRewards: [
        { itemId: "instance5_collection", count: 2 },
        { itemId: "acore5", count: 1 },
        { itemId: "metal", count: 20 },
        { itemId: "wood", count: 20 },
        { itemId: "water", count: 20 },
        { itemId: "fire", count: 20 },
        { itemId: "earth", count: 20 },
      ],
      alongWayKills: [
        { lootSourceId: "pld:instance5/core", count: 4 },
      ],
      goldChestLootId: "pld:chests/goldchests/instance5",
      firstClearCoreId: "core_iron_weapon",
      firstClearBonusNote: "首次通关领奖必得九转镔铁 ×1",
    },
    exchangeNpc: {
      id: "penglai/trader_legend_forge",
      name: "圣山凉亭 · 神匠·无名 / 旅行收藏家",
      npcUrl: "/npcs/penglai.html",
      summary: "九转镔铁×1 + 银票×16 → 六阶武器雏形；九转镔铁×1 → 圣兽徽记×16；圣兽徽记可换灵玉简、五阶原核或彩虹羽枝",
    },
  },
];

const mobById = new Map<string, MobDef>(MOBS_DATA.mobs.map((m) => [m.id, m]));
const lootSourceById = new Map(LOOT_TABLES.sources.map((s) => [s.id, s]));
const FISH_POOL_NAMES = new Set(["生鱼", "生鲑鱼", "神秘的药酒", "奇特的鱼"]);

export interface EncounteredMobSummary {
  mobId: string;
  name: string;
  bestiaryUrl: string;
  face: MobFaceVisual;
  isBoss: boolean;
  optionalBoss: boolean;
  hp: number;
  armor: number;
  rawDamageText: string;
  /** 经角色护甲与减伤折算后的预计单次受击掉血 */
  estTakenDamage: number | null;
  highThreat: boolean;
  /** 预计需攻击几下或耗时几秒击杀 */
  estHitsToKill: number;
  estKillSec: number;
  spawnNote: string;
  traits: MobTrait[];
}

export interface DirectDropYield {
  itemId: string;
  meta: MaterialMeta;
  expectedCount: number;
  alchemistBonusCount: number;
  perHourRate: number;
}

export interface SmartConversionHint {
  key: string;
  npcName: string;
  npcUrl: string;
  fromText: string;
  toItemId: string;
  toMeta: MaterialMeta;
  convertedCount: number;
  remainderText?: string;
  highlight?: boolean;
}

export interface SpotSimulationOptions {
  durationMinutes: number;
  paceMode: FarmingPaceMode;
  includeAreaBoss: boolean;
  fishingRodId: string;
  useChestKeys: boolean;
  focus: PlanningFocus;
}

export interface SimulatedSpotResult {
  spot: FarmingSpotDef;
  safety: SafetyGrade;
  safetyLabel: string;
  safetyDetail: string;
  expectedActions: number;
  actionUnit: "只怪" | "竿" | "趟";
  actionsPerHour: number;
  activeSpawnersCount: number;
  spawnerBottlenecked: boolean;
  /** 该地点会遇到的怪物清单（含像素头像、属性与实战测算） */
  encounteredMobs: EncounteredMobSummary[];
  /** 针对当前所选重点目标的直观速率文案（替代抽象分数展示） */
  primaryMetricLabel: string;
  primaryMetricValue: string;
  drops: DirectDropYield[];
  conversions: SmartConversionHint[];
  liquidCopperTotal: number;
  totalValueEquivCopper: number;
  valuePerHourCopper: number;
  focusTargetScore: number;
  compositeScore: number;
  badges: { text: string; tone: "gold" | "green" | "blue" | "purple" | "warn" }[];
}

function buildEncounteredMobs(
  spot: FarmingSpotDef,
  profile: PlayerCombatProfile,
  opts: SpotSimulationOptions,
): EncounteredMobSummary[] {
  const list: EncounteredMobSummary[] = [];

  const pushMob = (mob: MobDef, spawnNote: string, optionalBoss = false) => {
    const mobArmorFactor = 1 / Math.max(0.2, 1 - Math.min(20, mob.armor) / 28);
    // 常驻高阶抗性提升减伤修正（如归偶上仙抗性IV/II、盘古内核抗性II）
    let resistMult = 1;
    if (mob.traits.some((t) => t.label.includes("抗性提升 IV"))) resistMult = 5;
    else if (mob.traits.some((t) => t.label.includes("抗性提升 II"))) resistMult = 1.67;
    else if (mob.traits.some((t) => t.label.includes("抗性提升 I"))) resistMult = 1.25;

    const effHp = mob.hp * mobArmorFactor * resistMult;
    const estHitsToKill = Math.max(1, Math.ceil(effHp / Math.max(1, profile.singleHitDamage)));
    const partyMult = opts.paceMode === "party" && (spot.kind === "dungeon" || mob.isBoss) ? 2.4 : 1.0;
    const estKillSec = Math.round((effHp / Math.max(1, profile.sustainedDps * partyMult)) * 10) / 10;

    const estTaken =
      mob.damage > 0
        ? Math.round(mob.damage * (1 - profile.physDR10Pct / 100) * 10) / 10
        : null;
    const highThreat = estTaken !== null && estTaken >= profile.maxHealth * 0.3;

    list.push({
      mobId: mob.id,
      name: mob.name,
      bestiaryUrl: getMobBestiaryUrl(mob),
      face: resolveMobFaceVisual(mob),
      isBoss: mob.isBoss,
      optionalBoss,
      hp: mob.hp,
      armor: mob.armor,
      rawDamageText: mob.damageText || (mob.damage > 0 ? String(mob.damage) : "—"),
      estTakenDamage: estTaken,
      highThreat,
      estHitsToKill,
      estKillSec,
      spawnNote,
      traits: mob.traits,
    });
  };

  if (spot.kind === "wild" && spot.mobSlices) {
    for (const slice of spot.mobSlices) {
      if (slice.optionalBoss && !opts.includeAreaBoss) continue;
      const mob = mobById.get(slice.mobId);
      if (!mob) continue;
      const count = opts.paceMode === "stand" ? slice.standSpawners : slice.patrolSpawners;
      if (count <= 0) continue;
      pushMob(mob, `${count} 处刷怪笼`, !!slice.optionalBoss);
    }
  } else if (spot.kind === "dungeon" && spot.encounterMobIds) {
    for (const id of spot.encounterMobIds) {
      const mob = mobById.get(id);
      if (!mob) continue;
      const note =
        mob.spawnType === "spawner"
          ? `${mob.spawners.length} 处刷怪笼`
          : mob.isBoss
            ? "首领 / 阵眼"
            : "机制召唤";
      pushMob(mob, note, false);
    }
  }

  return list;
}

function accumulateLootSource(
  lootId: string,
  kills: number,
  isAlchemist: boolean,
  acc: Map<string, { total: number; alchBonus: number }>,
) {
  if (kills <= 0) return;
  const src = lootSourceById.get(lootId);
  if (!src) return;
  for (const [itemIdx, prob, minC, maxC, conds] of src.drops) {
    const it = LOOT_TABLES.items[itemIdx];
    const alchOnly = conds.includes("仅炼丹师");
    if (alchOnly && !isAlchemist) continue;
    if (conds.includes("火焰击杀")) continue;

    let rolls = 1;
    for (const c of conds) {
      const m = /抽取 (\d+) 次/.exec(c);
      if (m) rolls = Number(m[1]);
    }
    const avgPerKill = prob * ((minC + maxC) / 2) * rolls;
    const addCount = kills * avgPerKill;
    if (addCount <= 0) continue;

    let canonicalId = it.id ?? "";
    if (!canonicalId) {
      if (it.n === "附灵石·武器" || it.n === "附灵石·防具" || it.n === "附灵石") {
        canonicalId = "enchant_stone_t3_any";
      } else {
        continue;
      }
    }

    const prev = acc.get(canonicalId) ?? { total: 0, alchBonus: 0 };
    prev.total += addCount;
    if (alchOnly) prev.alchBonus += addCount;
    acc.set(canonicalId, prev);
  }
}

function buildSmartConversions(
  spot: FarmingSpotDef,
  dropMap: Map<string, { total: number; alchBonus: number }>,
): SmartConversionHint[] {
  const hints: SmartConversionHint[] = [];
  const qty = (id: string) => dropMap.get(id)?.total ?? 0;

  const teren = qty("teren");
  if (teren >= 5) {
    hints.push({
      key: "teren_acore3",
      npcName: "山神庙的庙公",
      npcUrl: "/npcs/east.html",
      fromText: `贡品 ×${teren.toFixed(1)}（30:1）`,
      toItemId: "acore3",
      toMeta: getMaterialMeta("acore3"),
      convertedCount: Math.round((teren / 30) * 100) / 100,
      remainderText: `或换赤铜锭 ×${(teren / 60).toFixed(2)} / 初级药引 ×${((teren / 30) * 2).toFixed(1)}`,
      highlight: true,
    });
  }

  const tezhan = qty("tezhan");
  if (tezhan >= 4) {
    hints.push({
      key: "tezhan_acore4",
      npcName: "温泉客栈的大老板",
      npcUrl: "/npcs/south.html",
      fromText: `补给品 ×${tezhan.toFixed(1)}（20:1）`,
      toItemId: "acore4",
      toMeta: getMaterialMeta("acore4"),
      convertedCount: Math.round((tezhan / 20) * 100) / 100,
      remainderText: `或换玄铁锭 ×${(tezhan / 40).toFixed(2)} / 银票 ×${(tezhan / 40).toFixed(2)}`,
      highlight: true,
    });
  }

  const te1 = qty("te1");
  if (te1 >= 4) {
    hints.push({
      key: "te1_acore4",
      npcName: "被抢劫的富商-王员外",
      npcUrl: "/npcs/south.html",
      fromText: `被抢货物 ×${te1.toFixed(1)}（20:1）`,
      toItemId: "acore4",
      toMeta: getMaterialMeta("acore4"),
      convertedCount: Math.round((te1 / 20) * 100) / 100,
      remainderText: `或换玄铁锭 ×${(te1 / 40).toFixed(2)} / 银票 ×${((te1 / 64) * 2).toFixed(2)}`,
      highlight: true,
    });
  }

  for (const [taskId, label, npc, url] of [
    ["texian", "上仙文献", "篆元真人", "/npcs/south.html"],
    ["teyao", "怨气结晶", "墓园的白骨精", "/npcs/north.html"],
  ] as const) {
    const c = qty(taskId);
    if (c >= 4) {
      hints.push({
        key: `${taskId}_yy2`,
        npcName: npc,
        npcUrl: url,
        fromText: `${label} ×${c.toFixed(1)}（20:3）`,
        toItemId: "yy2",
        toMeta: getMaterialMeta("yy2"),
        convertedCount: Math.round(((c / 20) * 3) * 100) / 100,
        remainderText: `或换中级疗愈丹 ×${((c / 20) * 5).toFixed(1)}`,
      });
    }
  }

  const teshen = qty("teshen");
  if (teshen >= 4) {
    hints.push({
      key: "teshen_yy40",
      npcName: "陈大夫",
      npcUrl: "/npcs/west.html",
      fromText: `草药束 ×${teshen.toFixed(1)}（20:4）`,
      toItemId: "yy40",
      toMeta: getMaterialMeta("yy40"),
      convertedCount: Math.round(((teshen / 20) * 4) * 100) / 100,
      remainderText: `或换灵芝 ×${((teshen / 20) * 4).toFixed(1)} / 中级疗愈丹 ×${((teshen / 20) * 5).toFixed(1)}`,
      highlight: true,
    });
  }

  const te2 = qty("te2") + qty("te3") * 8;
  if (te2 >= 4) {
    hints.push({
      key: "te2_yy3",
      npcName: "破庙 · 雨竹",
      npcUrl: "/npcs/north.html",
      fromText: `山魅合计 ×${te2.toFixed(1)}（含晶铁折算，20:2）`,
      toItemId: "yy3",
      toMeta: getMaterialMeta("yy3"),
      convertedCount: Math.round(((te2 / 20) * 2) * 100) / 100,
      remainderText: `或 24 份山魅换 1 件雨竹防具（约 ${(te2 / 24).toFixed(2)} 件）`,
      highlight: true,
    });
  }

  for (const [tokenId, npcName, npcUrl] of [
    ["instance1_collection", "旅行收藏家-始皇陵", "/npcs/east.html"],
    ["instance2_collection", "旅行收藏家-火焰魔王巢穴", "/npcs/south.html"],
    ["instance3_collection", "旅行收藏家-镇妖塔", "/npcs/west.html"],
    ["instance4_collection", "旅行收藏家-哭声回荡山谷", "/npcs/west.html"],
    ["instance5_collection", "旅行收藏家-圣山", "/npcs/penglai.html"],
  ] as const) {
    const tk = qty(tokenId);
    if (tk >= 0.5) {
      const tkMeta = getMaterialMeta(tokenId);
      hints.push({
        key: `${tokenId}_wcore5`,
        npcName,
        npcUrl,
        fromText: `${tkMeta.name} ×${tk.toFixed(1)}（4:1 换灵玉简 / 2:1 换五阶原核）`,
        toItemId: "wcore5",
        toMeta: getMaterialMeta("wcore5"),
        convertedCount: Math.round((tk / 4) * 100) / 100,
        remainderText: `或换五阶原核 ×${(tk / 2).toFixed(2)} / 附灵石碎片 ×${(tk * 8).toFixed(1)}`,
        highlight: true,
      });
    }
  }

  const oldLock = qty("old_lock");
  if (oldLock >= 0.2) {
    hints.push({
      key: "lock_acore3",
      npcName: "皇城 · 古董收购员",
      npcUrl: "/npcs/middle.html",
      fromText: `长生锁 ×${oldLock.toFixed(2)} + 直钓三阶原核 ×${qty("acore3").toFixed(2)}`,
      toItemId: "acore3",
      toMeta: getMaterialMeta("acore3"),
      convertedCount: Math.round((oldLock + qty("acore3")) * 100) / 100,
      highlight: true,
    });
  }
  const book = qty("enchanted_book");
  if (book >= 0.2) {
    hints.push({
      key: "book_shard",
      npcName: "叶灵谷 · 竹简管理员",
      npcUrl: "/npcs/yao.html",
      fromText: `古老的竹简 ×${book.toFixed(2)}（叶灵谷 2:3，皇城为 1:1）`,
      toItemId: "enchant_stonepart",
      toMeta: getMaterialMeta("enchant_stonepart"),
      convertedCount: Math.round(book * 1.5 * 100) / 100,
      highlight: true,
    });
  }
  const liquor = qty("medicinal_liquor");
  if (liquor >= 1) {
    hints.push({
      key: "liquor_yy1",
      npcName: "皇城 · 古董收购员",
      npcUrl: "/npcs/middle.html",
      fromText: `神秘的药酒 ×${liquor.toFixed(1)}（2:1）`,
      toItemId: "yy1",
      toMeta: getMaterialMeta("yy1"),
      convertedCount: Math.round((liquor / 2) * 100) / 100,
      remainderText: `或 20:1 换中级药引（约 ${(liquor / 20).toFixed(2)} 个）`,
    });
  }

  const elements: ElementId[] = ["metal", "wood", "water", "fire", "earth"];
  let bestEl: ElementId = "wood";
  let bestElQty = 0;
  let totalElQty = 0;
  for (const el of elements) {
    const c = qty(el);
    totalElQty += c;
    if (c > bestElQty) {
      bestElQty = c;
      bestEl = el;
    }
  }
  if (bestElQty >= 10) {
    const refId = ELEMENT_REFINED_IDS[bestEl];
    const concCount = (bestElQty / 32).toFixed(1);
    hints.push({
      key: `el_${bestEl}_refined`,
      npcName: "元素精炼师 / 试炼之池药童",
      npcUrl: "/npcs/middle.html",
      fromText: `${ELEMENT_LABELS[bestEl]}元素 ×${bestElQty.toFixed(0)}（五系共 ${totalElQty.toFixed(0)} 个）`,
      toItemId: refId,
      toMeta: getMaterialMeta(refId),
      convertedCount: Math.round((bestElQty / 5) * 10) / 10,
      remainderText: `五系合 ${(totalElQty / 5).toFixed(1)} 精炼；按 64+2 生鲑鱼换 2 浓缩可换约 ${concCount} 个`,
      highlight: spot.kind === "wild",
    });
  }

  return hints;
}

function resolvePrimaryMetric(
  focus: PlanningFocus,
  recommendedNextTier: number,
  dropMap: Map<string, { total: number; alchBonus: number }>,
  liquidCopper: number,
  totalEquivCopper: number,
  durationMinutes: number,
): { label: string; value: string; score: number } {
  const scaleToHour = 60 / Math.max(1, durationMinutes);
  const perHr = (id: string) => (dropMap.get(id)?.total ?? 0) * scaleToHour;
  const fmt = (n: number) => (n >= 100 ? Math.round(n).toLocaleString("zh-CN") : n >= 10 ? n.toFixed(1) : n.toFixed(2));

  const effectiveFocus: PlanningFocus =
    focus === "auto"
      ? recommendedNextTier <= 2
        ? "el_all"
        : recommendedNextTier === 3
          ? "tier3"
          : recommendedNextTier === 4
            ? "tier4"
            : recommendedNextTier === 5
              ? "tier5"
              : "tier6"
      : focus;

  switch (effectiveFocus) {
    case "tier3": {
      const acore3Equiv = perHr("acore3") + perHr("teren") / 30 + perHr("old_lock");
      const wcore3Equiv = perHr("wcore3") + perHr("teren") / 60;
      const score = acore3Equiv * 32 + wcore3Equiv * 60 + (perHr("wood") + perHr("earth") + perHr("water")) * 0.25;
      return {
        label: "三阶原核等效",
        value: acore3Equiv >= 0.1 ? `${fmt(acore3Equiv)} 枚/时` : wcore3Equiv > 0 ? `赤铜锭 ${fmt(wcore3Equiv)}/时` : "—",
        score,
      };
    }
    case "tier4": {
      const acore4Equiv = perHr("acore4") + perHr("tezhan") / 20 + perHr("te1") / 20;
      const wcore4Equiv = perHr("wcore4") + perHr("tezhan") / 40 + perHr("te1") / 40;
      const score = acore4Equiv * 45 + wcore4Equiv * 85 + (perHr("fire") + perHr("wood") + perHr("earth")) * 0.2;
      return {
        label: "四阶原核等效",
        value: acore4Equiv >= 0.1 ? `${fmt(acore4Equiv)} 枚/时` : "—",
        score,
      };
    }
    case "tier5": {
      const tokenSum =
        perHr("instance1_collection") +
        perHr("instance2_collection") +
        perHr("instance3_collection") +
        perHr("instance4_collection") +
        perHr("instance5_collection");
      const acore5Equiv = perHr("acore5") + tokenSum / 2;
      const wcore5Equiv = perHr("wcore5") + tokenSum / 4;
      return {
        label: "五阶原核 / 灵玉简",
        value: acore5Equiv >= 0.1 ? `${fmt(acore5Equiv)} 核 · ${fmt(wcore5Equiv)} 简/时` : "—",
        score: acore5Equiv * 65 + wcore5Equiv * 120,
      };
    }
    case "tier6": {
      const bloodAmber =
        perHr("core_iron_armor_helmet") +
        perHr("core_iron_armor_chestplate") +
        perHr("core_iron_armor_leggings") +
        perHr("core_iron_armor_boots");
      const iron = perHr("core_iron_weapon");
      const tokens =
        perHr("instance1_collection") +
        perHr("instance2_collection") +
        perHr("instance3_collection") +
        perHr("instance4_collection") +
        perHr("instance5_collection");
      return {
        label: "秘境信物产出",
        value: tokens >= 0.1 ? `${fmt(tokens)} 信物/时` : "—",
        score: bloodAmber * 420 + iron * 650 + (tokens + perHr("instance5_collection") * 0.15) * 28 + perHr("acore5") * 20,
      };
    }
    case "el_metal":
      return { label: "金元素", value: `${fmt(perHr("metal"))}/时`, score: perHr("metal") * 2.2 };
    case "el_wood":
      return { label: "木元素", value: `${fmt(perHr("wood"))}/时`, score: perHr("wood") * 2.2 };
    case "el_water":
      return { label: "水元素", value: `${fmt(perHr("water"))}/时`, score: perHr("water") * 2.2 };
    case "el_fire":
      return { label: "火元素", value: `${fmt(perHr("fire"))}/时`, score: perHr("fire") * 2.2 };
    case "el_earth":
      return { label: "土元素", value: `${fmt(perHr("earth"))}/时`, score: perHr("earth") * 2.2 };
    case "el_all": {
      const sum = perHr("metal") + perHr("wood") + perHr("water") + perHr("fire") + perHr("earth");
      return {
        label: "五系元素合计",
        value: `${fmt(sum)}/时`,
        score: sum * 1.3 + liquidCopper * scaleToHour * 0.35,
      };
    }
    case "currency": {
      const copHr = liquidCopper * scaleToHour;
      return {
        label: "变现铜钱",
        value: `${fmt(copHr)} 铜/时`,
        score: copHr * 1.5,
      };
    }
    case "enchant": {
      const tokenShards =
        (perHr("instance1_collection") +
          perHr("instance2_collection") +
          perHr("instance3_collection") +
          perHr("instance4_collection") +
          perHr("instance5_collection")) *
        8;
      const bookShards = perHr("enchanted_book") * 1.5;
      const t3Stones = perHr("enchant_stone_t3_any") * 64;
      const totalShards = perHr("enchant_stonepart") + tokenShards + bookShards + t3Stones;
      return {
        label: "碎片等效",
        value: `${fmt(totalShards)} 枚/时`,
        score: totalShards * 8,
      };
    }
    case "alchemy": {
      const score =
        perHr("yy1") * 8 +
        perHr("yy2") * 22 +
        perHr("yy3") * 65 +
        (perHr("yy40") + perHr("yy41")) * 15 +
        (perHr("texian") + perHr("teyao")) * 2.6 +
        perHr("teshen") * 3.2 +
        perHr("te2") * 6.5 +
        perHr("salmon") * 10 +
        perHr("medicinal_liquor") * 4;
      const yy2Eq = perHr("yy2") + ((perHr("texian") + perHr("teyao")) / 20) * 3;
      const yy3Eq = perHr("yy3") + (perHr("te2") / 20) * 2;
      const salmon = perHr("salmon");
      const val =
        salmon >= 5
          ? `生鲑鱼 ${fmt(salmon)}/时`
          : yy3Eq >= 0.5
            ? `高级药引 ${fmt(yy3Eq)}/时`
            : perHr("teshen") >= 5
              ? `参/芝 ${fmt((perHr("teshen") / 20) * 4)}/时`
              : `中级药引 ${fmt(yy2Eq)}/时`;
      return { label: "炼丹产出", value: val, score };
    }
    default:
      return {
        label: "折算总产值",
        value: `${fmt(totalEquivCopper * scaleToHour)} 铜/时`,
        score: totalEquivCopper * scaleToHour,
      };
  }
}

function calcEffectiveActiveSpawners(slice: SpawnerMobSlice, paceMode: FarmingPaceMode): number {
  if (paceMode === "stand") {
    return slice.standSpawners * 0.88;
  }
  const outer = Math.max(0, slice.patrolSpawners - slice.standSpawners);
  if (paceMode === "party") {
    return slice.standSpawners * 0.92 + outer * 0.76;
  }
  return slice.standSpawners * 0.78 + outer * 0.45;
}

export function simulateSpotYield(
  spot: FarmingSpotDef,
  profile: PlayerCombatProfile,
  opts: SpotSimulationOptions,
): SimulatedSpotResult {
  const mins = Math.max(1, Math.min(720, Number(opts.durationMinutes) || 30));
  const isAlchemist = profile.job === "alchemist";
  const affinity = spot.jobAffinity[profile.job] ?? 1.0;
  const dropAcc = new Map<string, { total: number; alchBonus: number }>();

  let safety: SafetyGrade = "optimal";
  let safetyLabel = "适中";
  let safetyDetail = "";
  let expectedActions = 0;
  let actionUnit: "只怪" | "竿" | "趟" = "只怪";
  let activeSpawnersCount = 0;
  let spawnerBottlenecked = false;

  if (profile.playerLevel < spot.minLevelReq) {
    safety = "locked";
    safetyLabel = `需 ${spot.minLevelReq} 级`;
    safetyDetail = `未达该副本 ${spot.minLevelReq} 级入场条件。`;
  }

  if (spot.kind === "wild" && spot.mobSlices) {
    actionUnit = "只怪";
    const activeSlices = spot.mobSlices.filter((s) => !s.optionalBoss || opts.includeAreaBoss);
    let weightedHp = 0;
    let maxMobDmg = 0;
    let totalSpawners = 0;
    let totalSpawnRatePerMin = 0;

    for (const slice of activeSlices) {
      const rawCount = opts.paceMode === "stand" ? slice.standSpawners : slice.patrolSpawners;
      if (rawCount <= 0) continue;
      const effSpawners = calcEffectiveActiveSpawners(slice, opts.paceMode);
      const mob = mobById.get(slice.mobId);
      const hp = mob?.hp ?? 35;
      const armor = mob?.armor ?? 0;
      const dmg = mob?.damage ?? 6;
      const avgDelay = mob?.spawnRule ? (mob.spawnRule.minDelaySec + mob.spawnRule.maxDelaySec) / 2 : 35;
      const spawnCnt = mob?.spawnRule?.spawnCount ?? 1;
      const sliceSpawnPerMin = effSpawners * (60 / avgDelay) * spawnCnt;

      const mobArmorFactor = 1 / Math.max(0.2, 1 - Math.min(20, armor) / 28);
      weightedHp += hp * mobArmorFactor * sliceSpawnPerMin;
      maxMobDmg = Math.max(maxMobDmg, dmg);
      totalSpawners += rawCount;
      totalSpawnRatePerMin += sliceSpawnPerMin;
    }

    activeSpawnersCount = totalSpawners;
    const avgEffectiveMobHp = totalSpawnRatePerMin > 0 ? weightedHp / totalSpawnRatePerMin : 30;
    const partyDpsMult = opts.paceMode === "party" ? 2.1 : 1.0;
    const effDps = Math.max(1, profile.sustainedDps * profile.aoeEfficiency * affinity * partyDpsMult);

    const rawKillSec = avgEffectiveMobHp / effDps;
    const incomingAfterDR = maxMobDmg * (1 - profile.physDR10Pct / 100);
    const dangerRatio = incomingAfterDR / Math.max(10, profile.maxHealth);

    let dangerPenalty = 1.0;
    if (dangerRatio >= 0.36 || rawKillSec > 8.5 || profile.effectiveArmorTier < spot.recommendedTier - 1) {
      safety = "hard";
      safetyLabel = "吃力";
      safetyDetail = `单次受击折后最高约 ${incomingAfterDR.toFixed(1)} 伤（占生命 ${(dangerRatio * 100).toFixed(0)}%），耗药较快。`;
      dangerPenalty = 0.52;
    } else if (dangerRatio <= 0.16 && rawKillSec <= 2.2) {
      safety = "easy";
      safetyLabel = "碾压";
      safetyDetail = `清怪速度快于或贴近刷怪笼刷新，承伤低。`;
      dangerPenalty = 1.0;
    } else {
      safety = "optimal";
      safetyLabel = "适中";
      safetyDetail = `单只平均击杀约 ${rawKillSec.toFixed(1)} 秒，强度匹配。`;
      dangerPenalty = 0.9;
    }

    const moveOverheadSec = opts.paceMode === "stand" ? 1.3 : opts.paceMode === "party" ? 0.85 : 1.75;
    const playerKillCapPerMin = (60 / (rawKillSec + moveOverheadSec)) * dangerPenalty;
    const actualKillsPerMin = Math.min(totalSpawnRatePerMin, playerKillCapPerMin);
    spawnerBottlenecked = playerKillCapPerMin >= totalSpawnRatePerMin * 0.96;
    expectedActions = actualKillsPerMin * mins;

    for (const slice of activeSlices) {
      const rawCount = opts.paceMode === "stand" ? slice.standSpawners : slice.patrolSpawners;
      if (rawCount <= 0) continue;
      const effSpawners = calcEffectiveActiveSpawners(slice, opts.paceMode);
      const mob = mobById.get(slice.mobId);
      const avgDelay = mob?.spawnRule ? (mob.spawnRule.minDelaySec + mob.spawnRule.maxDelaySec) / 2 : 35;
      const spawnCnt = mob?.spawnRule?.spawnCount ?? 1;
      const sliceSpawnPerMin = effSpawners * (60 / avgDelay) * spawnCnt;
      const share = totalSpawnRatePerMin > 0 ? sliceSpawnPerMin / totalSpawnRatePerMin : 0;
      const sliceKills = expectedActions * share;
      if (mob?.lootId) {
        accumulateLootSource(mob.lootId, sliceKills, isAlchemist, dropAcc);
      }
    }
  } else if (spot.kind === "fishing") {
    actionUnit = "竿";
    const rod = FISHING_ROD_OPTIONS.find((r) => r.id === opts.fishingRodId) ?? FISHING_ROD_OPTIONS[0];
    safety = "easy";
    safetyLabel = "无战斗";
    safetyDetail = `按「${rod.name}（${rod.enchantText}）」开阔水域测算，平均 ${rod.avgCycleSec} 秒/竿。`;
    const catches = (mins * 60) / rod.avgCycleSec;
    expectedActions = catches;

    const src = lootSourceById.get("minecraft:gameplay/fishing");
    if (src) {
      const luck = rod.luck;
      const wf = Math.max(0, 85 - luck);
      const wj = Math.max(0, 10 - 2 * luck);
      const wt = Math.max(0, 5 + 2 * luck);
      const tot = wf + wj + wt || 1;

      for (const [idx, baseProb, minC, maxC, conds] of src.drops) {
        const it = LOOT_TABLES.items[idx];
        if (!it.id) continue;
        let prob = baseProb;
        if (conds.includes("需开阔水域")) {
          prob = (baseProb / 0.05) * (wt / tot);
        } else if (FISH_POOL_NAMES.has(it.n)) {
          prob = (baseProb / 0.85) * (wf / tot);
        } else {
          prob = (baseProb / 0.1) * (wj / tot);
        }
        const addCount = catches * prob * ((minC + maxC) / 2);
        if (addCount > 0) {
          const prev = dropAcc.get(it.id) ?? { total: 0, alchBonus: 0 };
          prev.total += addCount;
          dropAcc.set(it.id, prev);
        }
      }
    }
  } else if (spot.kind === "dungeon" && spot.dungeonConfig) {
    actionUnit = "趟";
    const cfg = spot.dungeonConfig;
    const isParty = opts.paceMode === "party";
    const baseMin = isParty ? cfg.baseClearMinutesParty : cfg.baseClearMinutesSolo;
    const dpsRatio = (profile.sustainedDps * affinity * (isParty ? 1.35 : 1.0)) / Math.max(1, cfg.benchmarkDps);
    const speedFactor = Math.max(0.45, Math.min(1.45, Math.pow(dpsRatio, 0.55)));
    const estClearMin = baseMin / speedFactor;

    if (safety !== "locked") {
      if (profile.effectiveArmorTier < spot.recommendedTier - 1 || dpsRatio < 0.58) {
        safety = "hard";
        safetyLabel = cfg.partyRecommended && !isParty ? "需组队" : "偏难";
        safetyDetail = `单趟约 ${estClearMin.toFixed(1)} 分钟；${cfg.partyRecommended ? "含多人分摊或分工机制。" : "装备偏低。"}`;
      } else if (dpsRatio >= 1.15 && (!cfg.partyRecommended || isParty)) {
        safety = "easy";
        safetyLabel = "速刷";
        safetyDetail = `单趟约 ${estClearMin.toFixed(1)} 分钟。`;
      } else {
        safety = "optimal";
        safetyLabel = cfg.partyRecommended && !isParty ? "宜组队" : "可刷";
        safetyDetail = `单趟约 ${estClearMin.toFixed(1)} 分钟。`;
      }
    }

    const runs = safety === "locked" ? 0 : mins / estClearMin;
    expectedActions = runs;

    if (runs > 0) {
      for (const rw of cfg.guaranteedRewards) {
        if (rw.alchemistOnly && !isAlchemist) continue;
        const prev = dropAcc.get(rw.itemId) ?? { total: 0, alchBonus: 0 };
        prev.total += runs * rw.count;
        if (rw.alchemistOnly) prev.alchBonus += runs * rw.count;
        dropAcc.set(rw.itemId, prev);
      }
      for (const aw of cfg.alongWayKills) {
        accumulateLootSource(aw.lootSourceId, runs * aw.count, isAlchemist, dropAcc);
      }
      if (opts.useChestKeys) {
        if (cfg.copperChests) {
          accumulateLootSource("pld:chests/copperchests/instance1", runs * cfg.copperChests, isAlchemist, dropAcc);
        }
        if (cfg.silverChests) {
          accumulateLootSource("pld:chests/silverchests/instance1", runs * cfg.silverChests, isAlchemist, dropAcc);
        }
        if (cfg.goldChestLootId) {
          accumulateLootSource(cfg.goldChestLootId, runs, isAlchemist, dropAcc);
        }
      }
    }
  }

  const drops: DirectDropYield[] = [];
  let liquidCopperTotal = 0;
  let totalValueEquivCopper = 0;
  const hourFactor = 60 / mins;

  for (const [itemId, { total, alchBonus }] of dropAcc.entries()) {
    if (total < 0.01) continue;
    if (
      ["instance3_0", "instance3_1", "in3_0_black", "in3_0_white", "instance5_dirt", "instance5_snowball", "bird_tear"].includes(
        itemId,
      )
    ) {
      continue;
    }
    const meta = getMaterialMeta(itemId);
    drops.push({
      itemId,
      meta,
      expectedCount: total,
      alchemistBonusCount: alchBonus,
      perHourRate: total * hourFactor,
    });
    if (meta.category === "currency" || meta.category === "junk") {
      liquidCopperTotal += total * meta.sellCopper;
    }
    totalValueEquivCopper += total * meta.copperWeight;
  }

  drops.sort((a, b) => b.expectedCount * b.meta.copperWeight - a.expectedCount * a.meta.copperWeight);

  const conversions = buildSmartConversions(spot, dropAcc);
  const metric = resolvePrimaryMetric(
    opts.focus,
    profile.recommendedNextTier,
    dropAcc,
    liquidCopperTotal,
    totalValueEquivCopper,
    mins,
  );
  const focusTargetScore = safety === "locked" ? 0 : metric.score;

  const [recLo, recHi] = spot.recommendedLevel;
  let stageFitMult = 1.0;
  if (opts.focus === "auto") {
    if (profile.playerLevel < recLo - 6) stageFitMult = 0.5;
    else if (profile.playerLevel > recHi + 12 && spot.recommendedTier < 3) stageFitMult = 0.6;
    else if (profile.playerLevel >= recLo && profile.playerLevel <= recHi + 5) stageFitMult = 1.15;
  }

  const safetyMult = safety === "locked" ? 0 : safety === "hard" ? 0.55 : safety === "easy" ? 1.06 : 1.0;
  const convenienceMult = 0.85 + spot.convenienceScore * 0.02;
  const rawRankScore = focusTargetScore * stageFitMult * safetyMult * convenienceMult;

  const badges: SimulatedSpotResult["badges"] = [];
  if (isAlchemist && drops.some((d) => d.alchemistBonusCount > 0)) {
    badges.push({ text: "炼丹师多掉", tone: "purple" });
  }
  if (spot.convenienceScore >= 9.2) {
    badges.push({ text: "近商人/重生点", tone: "green" });
  }
  if (spawnerBottlenecked && spot.kind === "wild") {
    badges.push({ text: "满刷怪速率", tone: "blue" });
  }
  if (safety === "hard") {
    badges.push({ text: "高压掉血", tone: "warn" });
  }

  const encounteredMobs = buildEncounteredMobs(spot, profile, opts);

  return {
    spot,
    safety,
    safetyLabel,
    safetyDetail,
    expectedActions: Math.round(expectedActions * 10) / 10,
    actionUnit,
    actionsPerHour: Math.round(expectedActions * hourFactor * 10) / 10,
    activeSpawnersCount,
    spawnerBottlenecked,
    encounteredMobs,
    primaryMetricLabel: metric.label,
    primaryMetricValue: safety === "locked" ? "等级未达" : metric.value,
    drops,
    conversions,
    liquidCopperTotal: Math.round(liquidCopperTotal),
    totalValueEquivCopper: Math.round(totalValueEquivCopper),
    valuePerHourCopper: Math.round(totalValueEquivCopper * hourFactor),
    focusTargetScore: Math.round(focusTargetScore * 10) / 10,
    compositeScore: rawRankScore,
    badges,
  };
}

export function evaluateAllFarmingSpots(
  profile: PlayerCombatProfile,
  opts: SpotSimulationOptions,
): SimulatedSpotResult[] {
  const results = FARMING_SPOTS.map((spot) => simulateSpotYield(spot, profile, opts));
  const maxRaw = Math.max(1, ...results.map((r) => r.compositeScore));
  for (const r of results) {
    r.compositeScore = r.safety === "locked" ? 0 : Math.min(99, Math.max(12, Math.round((r.compositeScore / maxRaw) * 98)));
  }
  results.sort((a, b) => {
    if ((a.safety === "locked") !== (b.safety === "locked")) {
      return a.safety === "locked" ? 1 : -1;
    }
    return b.compositeScore - a.compositeScore || b.valuePerHourCopper - a.valuePerHourCopper;
  });

  if (results[0] && results[0].safety !== "locked") {
    results[0].badges.unshift({ text: "首选", tone: "gold" });
  }
  if (results[1] && results[1].safety !== "locked") {
    results[1].badges.unshift({ text: "备选", tone: "blue" });
  }
  return results;
}

/** 计算单条路线对任意指定材料（含折算后原核/矿锭/碎片/药引）的每分钟产出率 */
export function getSpotEffectiveMaterialRatePerMin(
  res: SimulatedSpotResult,
  targetId: string,
  simDurationMinutes = 60,
): number {
  const hourFactor = 60 / Math.max(1, simDurationMinutes);
  const qtyPerMin = (id: string) => {
    const found = res.drops.find((d) => d.itemId === id);
    return found ? found.perHourRate / 60 : 0;
  };
  if (targetId === "copper") return (res.liquidCopperTotal * hourFactor) / 60;
  if (targetId === "gold") return (res.liquidCopperTotal * hourFactor) / 600;
  if (targetId === "silver") return (res.liquidCopperTotal * hourFactor) / 6000;
  if (targetId === "acore3") return qtyPerMin("acore3") + qtyPerMin("teren") / 30 + qtyPerMin("old_lock");
  if (targetId === "wcore3") return qtyPerMin("wcore3") + qtyPerMin("teren") / 60;
  if (targetId === "acore4") return qtyPerMin("acore4") + qtyPerMin("tezhan") / 20 + qtyPerMin("te1") / 20;
  if (targetId === "wcore4") return qtyPerMin("wcore4") + qtyPerMin("tezhan") / 40 + qtyPerMin("te1") / 40;
  const allTokensPerMin =
    qtyPerMin("instance1_collection") +
    qtyPerMin("instance2_collection") +
    qtyPerMin("instance3_collection") +
    qtyPerMin("instance4_collection") +
    qtyPerMin("instance5_collection");
  if (targetId === "acore5") return qtyPerMin("acore5") + allTokensPerMin / 2;
  if (targetId === "wcore5") return qtyPerMin("wcore5") + allTokensPerMin / 4;
  if (targetId === "enchant_stonepart") {
    return (
      qtyPerMin("enchant_stonepart") +
      qtyPerMin("enchanted_book") * 1.5 +
      allTokensPerMin * 8 +
      qtyPerMin("enchant_stone_t3_any") * 16
    );
  }
  if (targetId === "yy1") return qtyPerMin("yy1") + (qtyPerMin("teren") / 30) * 2 + qtyPerMin("medicinal_liquor") / 2;
  if (targetId === "yy2") return qtyPerMin("yy2") + ((qtyPerMin("texian") + qtyPerMin("teyao")) / 20) * 3 + allTokensPerMin * 4;
  if (targetId === "yy3") return qtyPerMin("yy3") + ((qtyPerMin("te2") + qtyPerMin("te3") * 8) / 20) * 2 + allTokensPerMin / 2;
  if (targetId === "yy40" || targetId === "yy41") return qtyPerMin(targetId) + (qtyPerMin("teshen") / 20) * 4;
  return qtyPerMin(targetId);
}

/* ============================================================================
 * 装备进阶与自定义材料清单缺口计算引擎（支持分部位勾选、起始锻数与附加材料）
 * ============================================================================ */

export type ArmorElementPresetId = "wood_earth" | "water_earth" | "all_metal" | "all_wood" | "all_fire" | "custom";

export const ARMOR_ELEMENT_PRESETS: {
  id: ArmorElementPresetId;
  label: string;
  counts: Record<ElementId, number>;
}[] = [
  { id: "wood_earth", label: "2 木 + 2 土（回血 + 吸收盾）", counts: { metal: 0, wood: 2, water: 0, fire: 0, earth: 2 } },
  { id: "water_earth", label: "2 水 + 2 土（解毒防火 + 吸收盾）", counts: { metal: 0, wood: 0, water: 2, fire: 0, earth: 2 } },
  { id: "all_metal", label: "4 金整套（进攻属性）", counts: { metal: 4, wood: 0, water: 0, fire: 0, earth: 0 } },
  { id: "all_wood", label: "4 木整套（生命与恢复）", counts: { metal: 0, wood: 4, water: 0, fire: 0, earth: 0 } },
  { id: "all_fire", label: "4 火整套（增伤与免火）", counts: { metal: 0, wood: 0, water: 0, fire: 4, earth: 0 } },
];

export interface UpgradeGoalConfig {
  targetTier: 2 | 3 | 4 | 5 | 6;
  includeArmor: boolean;
  /** 可选：指定勾选需要升阶的防具部位（默认四部位全选，特别适合六阶分部位锻造或半套补齐） */
  selectedArmorSlots?: Record<ArmorSlot, boolean>;
  armorElements: Record<ElementId, number>;
  includeWeapon: boolean;
  /** 若已有当前武器仅需补锻，可设已有锻数（默认 0） */
  weaponEnhanceFrom?: 0 | 1 | 2 | 3;
  weaponEnhanceLevel: 0 | 1 | 2 | 3 | 4;
  enchantLevel: 0 | 1 | 2 | 3;
  claimFirstClearCores?: boolean;
  /** 玩家手动追加的额外目标材料数量（如生鲑鱼 ×10、太极碎星 ×32 洗词缀、人参 ×16 炼丹） */
  extraMaterials?: Record<string, number>;
}

export interface UpgradeBillItem {
  itemId: string;
  meta: MaterialMeta;
  required: number;
  owned: number;
  deficit: number;
  isExtraCustom?: boolean;
  usageNote: string;
  recommendedSpotName: string;
  recommendedSpotId: string;
  estimatedMinutes: number;
}

export interface UpgradeActionStep {
  step: number;
  title: string;
  detail: string;
  spotOrNpcUrl: string;
  estimatedMinutes?: number;
}

export interface UpgradePlanSummary {
  targetTier: 2 | 3 | 4 | 5 | 6;
  maxAllowedWeaponEnhance: number;
  maxAllowedEnchant: number;
  effectiveEnhanceLevel: number;
  effectiveEnchantLevel: number;
  bill: UpgradeBillItem[];
  completedItemCount: number;
  currencyFeeNote: string;
  totalEstimatedMinutes: number;
  steps: UpgradeActionStep[];
}

const WEAPON_REFINED_ELEMENT_BY_TIER_JOB: Record<
  2 | 3 | 4 | 5,
  Record<JobId, { element: ElementId; count: number; maxEnhance: number } | null>
> = {
  2: {
    warrior: { element: "wood", count: 2, maxEnhance: 1 },
    archer: { element: "wood", count: 2, maxEnhance: 1 },
    alchemist: null,
  },
  3: {
    warrior: { element: "earth", count: 4, maxEnhance: 2 },
    archer: { element: "fire", count: 4, maxEnhance: 2 },
    alchemist: null,
  },
  4: {
    warrior: { element: "wood", count: 10, maxEnhance: 3 },
    archer: { element: "earth", count: 10, maxEnhance: 3 },
    alchemist: { element: "wood", count: 10, maxEnhance: 2 },
  },
  5: {
    warrior: { element: "metal", count: 20, maxEnhance: 3 },
    archer: { element: "wood", count: 20, maxEnhance: 3 },
    alchemist: { element: "fire", count: 20, maxEnhance: 3 },
  },
};

const ARMOR_REFINED_PER_PIECE: Record<2 | 3 | 4 | 5, number> = {
  2: 1,
  3: 2,
  4: 8,
  5: 20,
};

export function getUpgradeTierLimits(targetTier: 2 | 3 | 4 | 5 | 6, job: JobId) {
  const maxAllowedWeaponEnhance =
    targetTier === 6
      ? 4
      : WEAPON_REFINED_ELEMENT_BY_TIER_JOB[targetTier][job]?.maxEnhance ?? 0;
  const maxAllowedEnchant = targetTier <= 2 ? 0 : targetTier === 3 ? 1 : targetTier === 4 ? 2 : 3;
  return { maxAllowedWeaponEnhance, maxAllowedEnchant };
}

export function computeUpgradeGapPlan(
  profile: PlayerCombatProfile,
  goal: UpgradeGoalConfig,
  ownedInventory: Record<string, number>,
  rankedSpots: SimulatedSpotResult[],
  simDurationMinutes: number,
): UpgradePlanSummary {
  const tier = goal.targetTier;
  const useFirstClear = goal.claimFirstClearCores ?? true;
  const { maxAllowedWeaponEnhance, maxAllowedEnchant } = getUpgradeTierLimits(tier, profile.job);
  const effectiveEnhanceLevel = Math.min(goal.weaponEnhanceLevel, maxAllowedWeaponEnhance);
  const enhanceStart = goal.includeWeapon
    ? 0
    : Math.min(effectiveEnhanceLevel, Math.max(0, goal.weaponEnhanceFrom ?? 0));
  const netEnhanceDelta = Math.max(0, effectiveEnhanceLevel - enhanceStart);
  const effectiveEnchantLevel = Math.min(goal.enchantLevel, maxAllowedEnchant);

  const slotsMask: Record<ArmorSlot, boolean> = goal.selectedArmorSlots ?? {
    head: true,
    chest: true,
    legs: true,
    feet: true,
  };
  const activeSlotCount = (["head", "chest", "legs", "feet"] as ArmorSlot[]).filter((s) => slotsMask[s]).length;

  const reqMap = new Map<string, { count: number; notes: string[]; firstClearFree?: number; isCustom?: boolean }>();
  const addReq = (id: string, count: number, note: string, firstClearFree = 0, isCustom = false) => {
    if (count <= 0) return;
    const prev = reqMap.get(id) ?? { count: 0, notes: [], firstClearFree: 0, isCustom };
    prev.count += count;
    prev.firstClearFree = Math.max(prev.firstClearFree ?? 0, firstClearFree);
    if (isCustom && prev.notes.length === 0) prev.isCustom = true;
    else if (!isCustom) prev.isCustom = false;
    if (!prev.notes.includes(note)) prev.notes.push(note);
    reqMap.set(id, prev);
  };

  let copperFee = 0;
  let goldFee = 0;
  let silverFee = 0;

  const totalArmorPieces =
    goal.includeArmor && tier === 6
      ? activeSlotCount
      : goal.includeArmor
        ? Math.max(
            0,
            Object.values(goal.armorElements).reduce((s, n) => s + Math.max(0, Math.floor(n || 0)), 0),
          )
        : 0;

  if (goal.includeArmor && totalArmorPieces > 0) {
    if (tier >= 2 && tier <= 5) {
      const t = tier as 2 | 3 | 4 | 5;
      const refPerPiece = ARMOR_REFINED_PER_PIECE[t];
      for (const el of ["metal", "wood", "water", "fire", "earth"] as ElementId[]) {
        const pcs = Math.max(0, Math.floor(goal.armorElements[el] || 0));
        if (pcs > 0) {
          const refTotal = pcs * refPerPiece;
          addReq(el, refTotal * 5, `${pcs} 件${tier}阶${ELEMENT_LABELS[el]}系防具（精炼${ELEMENT_LABELS[el]} ×${refTotal}）`);
        }
      }
      if (tier === 2) {
        copperFee += totalArmorPieces * 5;
      } else if (tier === 3) {
        addReq("acore3", totalArmorPieces, `${totalArmorPieces} 枚三阶防具锻核`);
        copperFee += totalArmorPieces * 10;
      } else if (tier === 4) {
        addReq("acore4", totalArmorPieces, `${totalArmorPieces} 枚四阶防具锻核`);
        goldFee += totalArmorPieces * 4;
      } else if (tier === 5) {
        addReq("acore5", totalArmorPieces, `${totalArmorPieces} 枚五阶防具锻核`);
        silverFee += totalArmorPieces * 2;
      }
    } else if (tier === 6) {
      if (slotsMask.head) {
        addReq("core_iron_armor_helmet", 1, "七星头饰核心（始皇陵首通 / 金宝箱 10%）", useFirstClear ? 1 : 0);
        addReq("instance1_collection", 16, "七星头饰锻造");
      }
      if (slotsMask.chest) {
        addReq("core_iron_armor_chestplate", 1, "七星胸甲核心（火焰魔王巢穴首通 / 金宝箱 10%）", useFirstClear ? 1 : 0);
        addReq("instance2_collection", 16, "七星胸甲锻造");
      }
      if (slotsMask.legs) {
        addReq("core_iron_armor_leggings", 1, "七星护腿核心（正塔第十层首通 / 金宝箱）", useFirstClear ? 1 : 0);
        addReq("instance3_collection", 16, "七星护腿锻造");
      }
      if (slotsMask.feet) {
        addReq("core_iron_armor_boots", 1, "七星战靴核心（哭声山谷首通 / 金宝箱 10%）", useFirstClear ? 1 : 0);
        addReq("instance4_collection", 16, "七星战靴锻造");
      }
    }
  }

  const weaponPrototypesCount = (goal.includeWeapon ? 1 : 0) + netEnhanceDelta;
  if (weaponPrototypesCount > 0) {
    if (tier >= 2 && tier <= 5) {
      const t = tier as 2 | 3 | 4 | 5;
      const spec = WEAPON_REFINED_ELEMENT_BY_TIER_JOB[t][profile.job];
      if (spec) {
        const totalRef = spec.count * weaponPrototypesCount;
        const actionDesc =
          goal.includeWeapon && netEnhanceDelta > 0
            ? `${tier}阶新武器 + ${netEnhanceDelta}锻（精炼${ELEMENT_LABELS[spec.element]} ×${totalRef}）`
            : goal.includeWeapon
              ? `${tier}阶新武器（精炼${ELEMENT_LABELS[spec.element]} ×${totalRef}）`
              : `${tier}阶武器 ${enhanceStart}锻→${effectiveEnhanceLevel}锻（精炼${ELEMENT_LABELS[spec.element]} ×${totalRef}）`;
        addReq(spec.element, totalRef * 5, actionDesc);

        if (tier === 2) {
          copperFee += 10 * weaponPrototypesCount;
        } else if (tier === 3) {
          addReq("wcore3", weaponPrototypesCount, `${tier}阶武器雏形 ×${weaponPrototypesCount}`);
          copperFee += 20 * weaponPrototypesCount;
        } else if (tier === 4) {
          addReq("wcore4", weaponPrototypesCount, `${tier}阶武器雏形 ×${weaponPrototypesCount}`);
          goldFee += 8 * weaponPrototypesCount;
        } else if (tier === 5) {
          addReq("wcore5", weaponPrototypesCount, `${tier}阶武器雏形 ×${weaponPrototypesCount}`);
          silverFee += 4 * weaponPrototypesCount;
        }
      }
    } else if (tier === 6) {
      addReq(
        "core_iron_weapon",
        weaponPrototypesCount,
        `六阶武器雏形 ×${weaponPrototypesCount}（圣山首通 / 金宝箱 12.5%）`,
        useFirstClear && goal.includeWeapon ? 1 : 0,
      );
      addReq("instance5_collection", 16 * weaponPrototypesCount, `六阶武器锻造与强化（每把/每锻 16 枚）`);
      silverFee += 16 * weaponPrototypesCount;
    }
  }

  if (effectiveEnchantLevel > 0) {
    const shardPerStone = effectiveEnchantLevel === 1 ? 4 : effectiveEnchantLevel === 2 ? 16 : 64;
    const armorEnchantCount = goal.includeArmor ? Math.min(4, totalArmorPieces) : 0;
    const weaponEnchantCount =
      (goal.includeWeapon || netEnhanceDelta > 0) && !(tier === 3 && profile.job === "alchemist") ? 1 : 0;
    const totalStones = armorEnchantCount + weaponEnchantCount;
    if (totalStones > 0) {
      const lvlChar = ["", "壹", "贰", "叁"][effectiveEnchantLevel];
      addReq(
        "enchant_stonepart",
        totalStones * shardPerStone,
        `兑换 ${totalStones} 枚${lvlChar}级附灵石（每枚 ${shardPerStone} 碎片）`,
      );
    }
  }

  if (copperFee > 0) addReq("copper", copperFee, "铁匠铺兑换锻核与武器雏形费用");
  if (goldFee > 0) addReq("gold", goldFee, "铁匠铺兑换四阶锻核与雏形费用（1 金元宝 = 10 铜钱）");
  if (silverFee > 0) addReq("silver", silverFee, "兑换五/六阶锻核或六阶武器雏形费用（1 银票 = 100 铜钱）");

  // 额外自定义材料目标（支持直接追加任意物资）
  if (goal.extraMaterials) {
    for (const [id, qty] of Object.entries(goal.extraMaterials)) {
      const n = Math.max(0, Math.floor(Number(qty) || 0));
      if (n > 0) {
        addReq(id, n, "自定义追加目标", 0, true);
      }
    }
  }

  const feeParts: string[] = [];
  if (silverFee > 0) feeParts.push(`${silverFee} 银票`);
  if (goldFee > 0) feeParts.push(`${goldFee} 金元宝`);
  if (copperFee > 0) feeParts.push(`${copperFee} 铜钱`);
  const totalFeeCopper = silverFee * 100 + goldFee * 10 + copperFee;
  const currencyFeeNote =
    feeParts.length > 0
      ? `${feeParts.join(" + ")}（合 ${totalFeeCopper} 铜钱）`
      : "无货币开销";

  const accessibleSpots = rankedSpots.filter((r) => r.safety !== "locked");

  const bill: UpgradeBillItem[] = [];
  const sharedExchangePoolIds = new Set(["acore3", "wcore3", "acore4", "wcore4", "wcore5"]);
  const minutesBySpot = new Map<
    string,
    { spot: SimulatedSpotResult; poolMins: number; maxByproductMins: number; items: string[] }
  >();

  let completedItemCount = 0;

  for (const [itemId, { count: required, notes, firstClearFree = 0, isCustom = false }] of reqMap.entries()) {
    const userOwned = Math.max(0, Math.floor(Number(ownedInventory[itemId]) || 0));
    const effectiveOwned = userOwned + (userOwned === 0 ? firstClearFree : 0);
    const deficit = Math.max(0, required - effectiveOwned);
    if (deficit === 0) completedItemCount++;
    const meta = getMaterialMeta(itemId);

    let bestSpot: SimulatedSpotResult | null = null;
    let bestSelectionScore = 0;
    let chosenActualRate = 0;

    for (const cand of accessibleSpots) {
      const rate = getSpotEffectiveMaterialRatePerMin(cand, itemId, simDurationMinutes);
      if (rate <= 0) continue;
      const safetyWeight = cand.safety === "hard" ? 0.12 : cand.safety === "easy" ? 1.08 : 1.0;
      const selScore = rate * safetyWeight;
      if (selScore > bestSelectionScore) {
        bestSelectionScore = selScore;
        bestSpot = cand;
        chosenActualRate = rate;
      }
    }
    if (!bestSpot) {
      for (const cand of rankedSpots) {
        const rate = getSpotEffectiveMaterialRatePerMin(cand, itemId, simDurationMinutes);
        if (rate > chosenActualRate) {
          chosenActualRate = rate;
          bestSpot = cand;
        }
      }
    }

    const estMins = deficit <= 0 ? 0 : chosenActualRate > 0 ? Math.ceil(deficit / chosenActualRate) : 0;
    const noteWithBonus =
      userOwned === 0 && firstClearFree > 0
        ? `${notes.join("；")}（已扣首通 ×${firstClearFree}）`
        : notes.join("；");

    bill.push({
      itemId,
      meta,
      required,
      owned: effectiveOwned,
      deficit,
      isExtraCustom: isCustom,
      usageNote: noteWithBonus,
      recommendedSpotName:
        deficit === 0 && firstClearFree > 0
          ? "首通领取"
          : bestSpot?.spot.shortName ?? "副本首通 / NPC兑换",
      recommendedSpotId: bestSpot?.spot.id ?? "",
      estimatedMinutes: estMins,
    });

    if (deficit > 0 && bestSpot && estMins > 0) {
      const entry = minutesBySpot.get(bestSpot.spot.id) ?? {
        spot: bestSpot,
        poolMins: 0,
        maxByproductMins: 0,
        items: [],
      };
      if (sharedExchangePoolIds.has(itemId) && bestSpot.spot.kind === "wild") {
        entry.poolMins += estMins;
      } else {
        entry.maxByproductMins = Math.max(entry.maxByproductMins, estMins);
      }
      entry.items.push(`${meta.name} ×${deficit}`);
      minutesBySpot.set(bestSpot.spot.id, entry);
    }
  }

  let totalEstimatedMinutes = 0;
  const spotGroups = [...minutesBySpot.values()]
    .map((g) => ({
      ...g,
      effectiveMins: Math.max(g.poolMins, g.maxByproductMins),
    }))
    .sort((a, b) => b.effectiveMins - a.effectiveMins);

  for (const g of spotGroups) {
    totalEstimatedMinutes += g.effectiveMins;
  }

  const steps: UpgradeActionStep[] = [];
  let stepNo = 1;
  for (const g of spotGroups) {
    steps.push({
      step: stepNo++,
      title: g.spot.spot.name,
      detail: `缺口：${g.items.join("、")}。${g.spot.spot.exchangeNpc ? `刷齐后找「${g.spot.spot.exchangeNpc.name}」兑换。` : ""}`,
      spotOrNpcUrl: g.spot.spot.mapUrl,
      estimatedMinutes: g.effectiveMins,
    });
  }
  if (goal.includeArmor || goal.includeWeapon || netEnhanceDelta > 0 || effectiveEnchantLevel > 0) {
    steps.push({
      step: stepNo++,
      title: tier === 6 ? "圣山凉亭与皇城铁匠铺锻造" : "皇城铁匠铺精炼与锻造",
      detail:
        tier === 6
          ? "六阶武器在圣山凉亭找神匠·无名换雏形，配 16 枚圣兽徽记锻造；七星防具用五阶圣兽防具作底材，配对应血珀与 16 枚副本信物。"
          : `找元素精炼师 5:1 换精炼元素，找装备锻造师和武器锻造师换锻核与雏形（费用：${currencyFeeNote}）。防具升阶需把上一阶同部位防具放入左下格。`,
      spotOrNpcUrl: tier === 6 ? "/npcs/penglai.html" : "/npcs/middle.html",
    });
  }

  return {
    targetTier: tier,
    maxAllowedWeaponEnhance,
    maxAllowedEnchant,
    effectiveEnhanceLevel,
    effectiveEnchantLevel,
    bill,
    completedItemCount,
    currencyFeeNote,
    totalEstimatedMinutes,
    steps,
  };
}
