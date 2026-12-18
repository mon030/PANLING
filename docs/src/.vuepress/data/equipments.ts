/* Auto-generated from docs/src/equipments & panlingdata — equipment calculator dataset */

export type JobId = "warrior" | "archer" | "alchemist";
export type JobOrAll = JobId | "all";
export type RaceId = "shen" | "yao" | "xian" | "zhan" | "ren";
export type TrialId = "tiger" | "dragon" | "turtle" | "bird";
export type BlessId = "" | "shen" | "zhan" | "ren";
export type MissionBuffId =
  | "race_side"
  | "race_hide"
  | "ex_te32"
  | "ex_murder"
  | "ex_doctor"
  | "ex_sunday"
  | "ex_sword";
export type ArmorSlot = "head" | "chest" | "legs" | "feet";
export type ElementId = "metal" | "wood" | "water" | "fire" | "earth";
export type ArmorCategory = "set" | "legend" | "special" | "fashion";
export type WeaponKind = "sword" | "axe" | "bow" | "crossbow" | "furnace" | "dagger";

export interface EquipStatBlock {
  armor?: number;
  toughness?: number;
  maxHealth?: number;
  /** Operation 1: 最大生命值 +% (multiply_base) */
  maxHealthPct?: number;
  /** Operation 2: 最终生命值 +% (multiply) */
  finalHealthMultPct?: number;
  /** Operation 1: 移动速度 +% (multiply_base) */
  speedPct?: number;
  /** Operation 2: 最终移动速度 +% (multiply，如武器附灵[神速]) */
  finalSpeedMultPct?: number;
  /** 抗击退率 +% (0-100) */
  kbResistPct?: number;
  /** 全伤害减免 +% (保护附魔/天璇/雨竹/千炼) */
  damageReductionPct?: number;
  /** 火焰伤害减免 +% */
  fireReductionPct?: number;
  /** 灼烧时间减少 +% */
  burnTimeReducePct?: number;
  /** 箭矢/弹射物伤害减免 +% */
  arrowReductionPct?: number;
  /** 速度力 +% (冷却缩减相关) */
  speedPowerPct?: number;
  /** 武器基础进攻点数 (近战伤害/箭矢强度/阵法强度) */
  weaponBaseAtk?: number;
  /** 武器基础攻速 (战士武器) */
  attackSpeed?: number;
  /** 防具/词缀提供的基础进攻属性 +X (注：开阳对战士为+3，其余装备按数值) */
  atkFlat?: number;
  /** 进攻属性 +% (multiply_base) */
  atkPct?: number;
  /** 最终进攻乘区 +% (multiply，如六阶四锻[斗战]/[落日]/[初合一]) */
  finalAtkMultPct?: number;
  /** 最终进攻固定加成 +X (final_add，如[力击]/[破击]/[神击]/[张弓]/[满弓]/[满月]/[初法]/[源法]/[神法]) */
  finalAtkAdd?: number;
  /** 近战攻击速度 +% (Operation 1，如[灵巧] +20%、[神巧] +50%) */
  attackSpeedPct?: number;
  /** 阵法冷却缩减 +% */
  zfCooldownPct?: number;
  /** 阵法不消耗率 +% (如[节俭]/[节流]/[应五行]) */
  zfConsumeReducePct?: number;
}

export interface LegendAwakeTier {
  enchantMax: number;
  effectLabel: string;
  stats: EquipStatBlock;
}

export interface ArmorItemDef {
  id: string;
  name: string;
  slot: ArmorSlot;
  tier: number;
  category: ArmorCategory;
  job: JobOrAll;
  levelReq: number;
  element?: ElementId;
  setGroup?: ElementId | "beginner";
  setName?: string;
  enchantMax: number;
  supportsLegendPrefix?: boolean;
  supportsHonorPrefix?: boolean;
  passiveNote?: string;
  icon: string;
  url: string;
  stats: EquipStatBlock;
  awakeTiers?: LegendAwakeTier[];
}

export interface WeaponItemDef {
  id: string;
  name: string;
  job: JobOrAll;
  weaponKind: WeaponKind;
  tier: number;
  levelReq: number;
  enchantMax: number;
  branchTag: string;
  skillName: string;
  icon: string;
  url: string;
  stats: EquipStatBlock;
}

export interface ArmorEnchantDef {
  id: "defense" | "fire_armor" | "arrow_defense";
  name: string;
  icon: string;
  url: string;
  levels: {
    lvl: 1 | 2 | 3;
    label: string;
    summary: string;
    stats: EquipStatBlock;
  }[];
}

export interface WeaponEnchantDef {
  id: "blade" | "bow" | "alchemy" | "speed" | "knockback";
  name: string;
  recommendedJobs: JobOrAll[];
  icon: string;
  url: string;
  levels: {
    lvl: 1 | 2 | 3;
    label: string;
    summary: string;
    /** 仅对指定职业生效的基础攻击加成 */
    jobOnly?: JobId;
    stats: EquipStatBlock;
  }[];
}

export interface WeaponEnhanceDef {
  id: number;
  name: string;
  summary: string;
  tierMin: number;
  tierMax: number;
  jobs: JobId[];
  /** 需要区分弓/弩或排除弓时限定武器类型 */
  weaponKinds?: WeaponKind[];
  /** 仅限六阶第 4 锻槽位（红色专属特性） */
  slot4Only?: boolean;
  rarity: "gold" | "red";
  weight: number;
  stats: EquipStatBlock;
  note?: string;
}

export interface LegendPrefixDef {
  id: string;
  name: string;
  summary: string;
  stats: EquipStatBlock;
  /** 开阳在数据包中对战士提供 +3.0，对弓/丹提供 +2.0 */
  warriorAtkFlat?: number;
}

export interface HonorPrefixDef {
  id: string;
  name: string;
  cost: number;
  summary: string;
  stats: EquipStatBlock;
  /** 命脉：每 10 点最大生命值提供 1 点进攻属性（战士按 1.5 倍换算） */
  hpToAtkScale?: boolean;
  /** 迅捷：满血额外 +20% 移速 */
  fullHpSpeedPct?: number;
  /** 战斗：力量 I 常驻（与战神族试炼祝福同源，按原版药水规则不叠加） */
  grantsStrength?: number;
  note?: string;
}

export interface ElementSetBonusDef {
  id: ElementId;
  name: string;
  beast: string;
  twoPiece: {
    title: string;
    desc: string;
    /** 触发时提供的进攻属性 +%（展示用参考） */
    conditionalAtkPct?: number;
    /** 土二件套常驻护盾吸收量 */
    shieldPoints?: number;
  };
  fourPieceByJob: Record<JobId, { title: string; desc: string; conditionalAtkPct?: number; conditionalAtkFlat?: number; conditionalSpeedPct?: number; conditionalZfCoolPct?: number }>;
  legendFourPiece: {
    title: string;
    desc: string;
    /** 完成试炼后常驻数值（白虎/朱雀 +15% 进攻，青龙/玄武 +20% 生命） */
    trialAtkPct?: number;
    trialMaxHealthPct?: number;
  };
}

export interface RaceDef {
  id: RaceId;
  name: string;
  blessingLabel: string;
  /** 常驻种族庇佑属性（来自 ticks/player/1s.mcfunction） */
  blessing: {
    healthBoostHp?: number;
    speedMultPct?: number;
    resistancePct?: number;
    fireImmune?: boolean;
    note?: string;
  };
  /** 本族专属支线奖励（来自 system/attribute/misson.mcfunction） */
  sideQuestLabel: string;
  sideQuestStats: EquipStatBlock;
  sideQuestWarriorAtkFlat?: number;
}

export interface TrialOptionDef {
  id: TrialId;
  element: ElementId;
  name: string;
  summary: string;
}

export interface MissionBuffDef {
  id: MissionBuffId;
  group: "race" | "common";
  name: string;
  summary: string;
  stats: EquipStatBlock;
  warriorAtkFlat?: number;
}

export const RACES: RaceDef[] = [
  {
    id: "shen",
    name: "神族",
    blessingLabel: "生命提升 III（基础生命 +12）",
    blessing: { healthBoostHp: 12 },
    sideQuestLabel: "神族支线（生命 +2、韧性 +1）",
    sideQuestStats: { maxHealth: 2, toughness: 1 },
  },
  {
    id: "yao",
    name: "妖族",
    blessingLabel: "速度 I（最终移速 +20%）",
    blessing: { speedMultPct: 20 },
    sideQuestLabel: "妖族支线（生命 +2、移速 +5%）",
    sideQuestStats: { maxHealth: 2, speedPct: 5 },
  },
  {
    id: "xian",
    name: "仙族",
    blessingLabel: "跳跃提升 II",
    blessing: { note: "常驻跳跃提升 II" },
    sideQuestLabel: "仙族支线（生命 +2、抗击退 +20%）",
    sideQuestStats: { maxHealth: 2, kbResistPct: 20 },
  },
  {
    id: "zhan",
    name: "战神族",
    blessingLabel: "常驻防火（免疫火焰伤害）",
    blessing: { fireImmune: true, note: "常驻防火（火焰伤害免疫）" },
    sideQuestLabel: "战神族支线（护甲 +2、基础进攻 战+1.5/弓丹+1）",
    sideQuestStats: { armor: 2, atkFlat: 1 },
    sideQuestWarriorAtkFlat: 1.5,
  },
  {
    id: "ren",
    name: "人族",
    blessingLabel: "抗性提升 I（独立 20% 伤害减免）",
    blessing: { resistancePct: 20 },
    sideQuestLabel: "人族支线（生命 +2、韧性 +1）",
    sideQuestStats: { maxHealth: 2, toughness: 1 },
  },
];

export const TRIAL_OPTIONS: TrialOptionDef[] = [
  { id: "tiger", element: "metal", name: "白虎试炼", summary: "金 4 件套（五/六阶）进攻 +15%" },
  { id: "dragon", element: "wood", name: "青龙试炼", summary: "木 4 件套（五/六阶）最大生命 +20%" },
  { id: "turtle", element: "water", name: "玄武试炼", summary: "水 4 件套（五/六阶）最大生命 +20%" },
  { id: "bird", element: "fire", name: "朱雀试炼", summary: "火 4 件套（五/六阶）进攻 +15%" },
];

export const MISSION_BUFFS: MissionBuffDef[] = [
  {
    id: "race_side",
    group: "race",
    name: "本族支线任务奖励",
    summary: "随当前所选种族自动生效",
    stats: {},
  },
  {
    id: "race_hide",
    group: "race",
    name: "种族隐藏任务（背负真相）",
    summary: "最大生命 +2",
    stats: { maxHealth: 2 },
  },
  {
    id: "ex_te32",
    group: "common",
    name: "雨竹支线",
    summary: "护甲 +2",
    stats: { armor: 2 },
  },
  {
    id: "ex_murder",
    group: "common",
    name: "凶案支线",
    summary: "基础进攻（战 +1.5 / 弓·丹 +1）",
    stats: { atkFlat: 1 },
    warriorAtkFlat: 1.5,
  },
  {
    id: "ex_doctor",
    group: "common",
    name: "李大夫支线",
    summary: "最大生命 +2",
    stats: { maxHealth: 2 },
  },
  {
    id: "ex_sunday",
    group: "common",
    name: "辛齐天支线",
    summary: "护甲韧性 +1",
    stats: { toughness: 1 },
  },
  {
    id: "ex_sword",
    group: "common",
    name: "三剑意支线",
    summary: "最大生命 +2",
    stats: { maxHealth: 2 },
  },
];

export const BLESS_OPTIONS: { id: BlessId; name: string; summary: string }[] = [
  { id: "", name: "未启用试炼祝福", summary: "无额外试炼祝福" },
  { id: "shen", name: "神族试炼祝福", summary: "非神族 生命提升 III(+12)｜神族 抗性提升 I(20%)" },
  { id: "zhan", name: "战神族试炼祝福", summary: "力量 I（战/弓进攻 +20%）" },
  { id: "ren", name: "人族试炼祝福", summary: "非人族 抗性提升 I(20%)｜人族 生命提升 III(+12)" },
];

export const JOBS: { id: JobId; name: string; atkLabel: string; short: string }[] = [
  { id: "warrior", name: "战士", atkLabel: "近战伤害", short: "战" },
  { id: "archer", name: "弓箭手", atkLabel: "箭矢强度", short: "弓" },
  { id: "alchemist", name: "炼丹师", atkLabel: "阵法强度", short: "丹" },
];

export const ARMOR_SLOTS: { id: ArmorSlot; label: string }[] = [
  { id: "head", label: "头部" },
  { id: "chest", label: "胸甲" },
  { id: "legs", label: "护腿" },
  { id: "feet", label: "靴子" },
];

export const ARMOR_ENCHANTS: ArmorEnchantDef[] = [
  {
    id: "defense",
    name: "守御",
    icon: "/assets/panling/panling/textures/item/enchant_stone_armor.png",
    url: "/items/common/enchant_stone/armor/defense.html",
    levels: [
      { lvl: 1, label: "守御·壹", summary: "全伤害减免 +4%", stats: { damageReductionPct: 4 } },
      { lvl: 2, label: "守御·贰", summary: "全伤害减免 +8%", stats: { damageReductionPct: 8 } },
      { lvl: 3, label: "守御·叁", summary: "全伤害减免 +12%", stats: { damageReductionPct: 12 } },
    ],
  },
  {
    id: "fire_armor",
    name: "炎铠",
    icon: "/assets/panling/panling/textures/item/enchant_stone_armor.png",
    url: "/items/common/enchant_stone/armor/fire_armor.html",
    levels: [
      { lvl: 1, label: "炎铠·壹", summary: "火焰减免 +16%，灼烧 -45%", stats: { fireReductionPct: 16, burnTimeReducePct: 45 } },
      { lvl: 2, label: "炎铠·贰", summary: "火焰减免 +32%，灼烧 -60%", stats: { fireReductionPct: 32, burnTimeReducePct: 60 } },
      { lvl: 3, label: "炎铠·叁", summary: "火焰减免 +64%，灼烧 -75%", stats: { fireReductionPct: 64, burnTimeReducePct: 75 } },
    ],
  },
  {
    id: "arrow_defense",
    name: "落矢",
    icon: "/assets/panling/panling/textures/item/enchant_stone_armor.png",
    url: "/items/common/enchant_stone/armor/arrow_defense.html",
    levels: [
      { lvl: 1, label: "落矢·壹", summary: "箭矢减免 +8%", stats: { arrowReductionPct: 8 } },
      { lvl: 2, label: "落矢·贰", summary: "箭矢减免 +16%", stats: { arrowReductionPct: 16 } },
      { lvl: 3, label: "落矢·叁", summary: "箭矢减免 +32%", stats: { arrowReductionPct: 32 } },
    ],
  },
];

export const WEAPON_ENCHANTS: WeaponEnchantDef[] = [
  {
    id: "blade",
    name: "利刃",
    recommendedJobs: ["warrior"],
    icon: "/assets/panling/panling/textures/item/enchant_stone_weapon.png",
    url: "/items/common/enchant_stone/weapon/blade.html",
    levels: [
      { lvl: 1, label: "利刃·壹", summary: "基础近战伤害 +1.5", jobOnly: "warrior", stats: { atkFlat: 1.5 } },
      { lvl: 2, label: "利刃·贰", summary: "基础近战伤害 +3", jobOnly: "warrior", stats: { atkFlat: 3 } },
      { lvl: 3, label: "利刃·叁", summary: "基础近战伤害 +4.5", jobOnly: "warrior", stats: { atkFlat: 4.5 } },
    ],
  },
  {
    id: "bow",
    name: "强弓",
    recommendedJobs: ["archer"],
    icon: "/assets/panling/panling/textures/item/enchant_stone_weapon.png",
    url: "/items/common/enchant_stone/weapon/bow.html",
    levels: [
      { lvl: 1, label: "强弓·壹", summary: "基础箭矢强度 +1", jobOnly: "archer", stats: { atkFlat: 1 } },
      { lvl: 2, label: "强弓·贰", summary: "基础箭矢强度 +2", jobOnly: "archer", stats: { atkFlat: 2 } },
      { lvl: 3, label: "强弓·叁", summary: "基础箭矢强度 +3", jobOnly: "archer", stats: { atkFlat: 3 } },
    ],
  },
  {
    id: "alchemy",
    name: "法枢",
    recommendedJobs: ["alchemist"],
    icon: "/assets/panling/panling/textures/item/enchant_stone_weapon.png",
    url: "/items/common/enchant_stone/weapon/alchemy.html",
    levels: [
      { lvl: 1, label: "法枢·壹", summary: "基础阵法强度 +1", jobOnly: "alchemist", stats: { atkFlat: 1 } },
      { lvl: 2, label: "法枢·贰", summary: "基础阵法强度 +2", jobOnly: "alchemist", stats: { atkFlat: 2 } },
      { lvl: 3, label: "法枢·叁", summary: "基础阵法强度 +3", jobOnly: "alchemist", stats: { atkFlat: 3 } },
    ],
  },
  {
    id: "speed",
    name: "神速",
    recommendedJobs: ["all"],
    icon: "/assets/panling/panling/textures/item/enchant_stone_weapon.png",
    url: "/items/common/enchant_stone/weapon/speed.html",
    levels: [
      { lvl: 1, label: "神速·壹", summary: "最终移动速度 +5%", stats: { finalSpeedMultPct: 5 } },
      { lvl: 2, label: "神速·贰", summary: "最终移动速度 +10%", stats: { finalSpeedMultPct: 10 } },
      { lvl: 3, label: "神速·叁", summary: "最终移动速度 +15%", stats: { finalSpeedMultPct: 15 } },
    ],
  },
  {
    id: "knockback",
    name: "千斤",
    recommendedJobs: ["all"],
    icon: "/assets/panling/panling/textures/item/enchant_stone_weapon.png",
    url: "/items/common/enchant_stone/weapon/knockback.html",
    levels: [
      { lvl: 1, label: "千斤·壹", summary: "击退抗性 +50%", stats: { kbResistPct: 50 } },
      { lvl: 2, label: "千斤·贰", summary: "击退抗性 +70%", stats: { kbResistPct: 70 } },
      { lvl: 3, label: "千斤·叁", summary: "击退抗性 +100%", stats: { kbResistPct: 100 } },
    ],
  },
];

export const WEAPON_ENHANCES: WeaponEnhanceDef[] = [
  // 六阶四锻专属红色特性（36–41）
  { id: 36, name: "斗战", summary: "最终近战伤害 +20%", tierMin: 6, tierMax: 6, jobs: ["warrior"], slot4Only: true, rarity: "red", weight: 1, stats: { finalAtkMultPct: 20 } },
  { id: 41, name: "如意", summary: "武器技冷却缩减 +30%", tierMin: 6, tierMax: 6, jobs: ["warrior"], slot4Only: true, rarity: "red", weight: 1, stats: { speedPowerPct: 30 } },
  { id: 37, name: "落日", summary: "最终箭矢强度 +20%", tierMin: 6, tierMax: 6, jobs: ["archer"], slot4Only: true, rarity: "red", weight: 1, stats: { finalAtkMultPct: 20 } },
  { id: 38, name: "杀气箭", summary: "基础箭矢强度 +2，箭支不再消耗", tierMin: 6, tierMax: 6, jobs: ["archer"], slot4Only: true, rarity: "red", weight: 1, stats: { atkFlat: 2 }, note: "箭支不再消耗（无限）" },
  { id: 39, name: "初合一", summary: "最终阵法强度 +20%", tierMin: 6, tierMax: 6, jobs: ["alchemist"], slot4Only: true, rarity: "red", weight: 1, stats: { finalAtkMultPct: 20 } },
  { id: 40, name: "应五行", summary: "阵法不消耗率 +20%", tierMin: 6, tierMax: 6, jobs: ["alchemist"], slot4Only: true, rarity: "red", weight: 1, stats: { zfConsumeReducePct: 20 } },
  // 战士专属特性（1–11）
  { id: 1, name: "力击", summary: "近战额外伤害 +1.5", tierMin: 2, tierMax: 6, jobs: ["warrior"], rarity: "gold", weight: 3, stats: { finalAtkAdd: 1.5 } },
  { id: 2, name: "破击", summary: "近战额外伤害 +3", tierMin: 4, tierMax: 6, jobs: ["warrior"], rarity: "gold", weight: 2, stats: { finalAtkAdd: 3 } },
  { id: 3, name: "神击", summary: "近战额外伤害 +4.5", tierMin: 6, tierMax: 6, jobs: ["warrior"], rarity: "gold", weight: 1, stats: { finalAtkAdd: 4.5 } },
  { id: 4, name: "灵巧", summary: "近战攻速 +20%", tierMin: 2, tierMax: 3, jobs: ["warrior"], rarity: "gold", weight: 3, stats: { attackSpeedPct: 20 } },
  { id: 5, name: "神巧", summary: "近战攻速 +50%（文本称无冷却）", tierMin: 4, tierMax: 6, jobs: ["warrior"], rarity: "gold", weight: 2, stats: { attackSpeedPct: 50 }, note: "数据包实测提供近战攻速 +50%" },
  { id: 6, name: "镇邪", summary: "对死气生物额外 +2.5 伤害", tierMin: 2, tierMax: 3, jobs: ["warrior"], rarity: "gold", weight: 3, stats: {}, note: "对死气生物近战额外 +2.5 伤害（亡灵杀手 I）" },
  { id: 7, name: "破邪", summary: "对死气生物额外 +5 伤害", tierMin: 4, tierMax: 5, jobs: ["warrior"], rarity: "gold", weight: 2, stats: {}, note: "对死气生物近战额外 +5 伤害（亡灵杀手 II）" },
  { id: 8, name: "无邪", summary: "对死气生物额外 +7.5 伤害", tierMin: 6, tierMax: 6, jobs: ["warrior"], rarity: "gold", weight: 1, stats: {}, note: "对死气生物近战额外 +7.5 伤害（亡灵杀手 III）" },
  { id: 9, name: "斩击", summary: "对节肢生物额外 +2.5 伤害", tierMin: 2, tierMax: 3, jobs: ["warrior"], rarity: "gold", weight: 3, stats: {}, note: "对节肢生物近战额外 +2.5 伤害（节肢杀手 I）" },
  { id: 10, name: "斩断", summary: "对节肢生物额外 +5 伤害", tierMin: 4, tierMax: 5, jobs: ["warrior"], rarity: "gold", weight: 2, stats: {}, note: "对节肢生物近战额外 +5 伤害（节肢杀手 II）" },
  { id: 11, name: "斩灭", summary: "对节肢生物额外 +7.5 伤害", tierMin: 6, tierMax: 6, jobs: ["warrior"], rarity: "gold", weight: 1, stats: {}, note: "对节肢生物近战额外 +7.5 伤害（节肢杀手 III）" },
  // 弓箭手专属特性（12–19, 33–35）
  { id: 12, name: "张弓", summary: "最终箭矢强度 +1", tierMin: 2, tierMax: 6, jobs: ["archer"], rarity: "gold", weight: 3, stats: { finalAtkAdd: 1 } },
  { id: 13, name: "满弓", summary: "最终箭矢强度 +2", tierMin: 4, tierMax: 6, jobs: ["archer"], rarity: "gold", weight: 2, stats: { finalAtkAdd: 2 } },
  { id: 14, name: "满月", summary: "最终箭矢强度 +3", tierMin: 6, tierMax: 6, jobs: ["archer"], rarity: "gold", weight: 1, stats: { finalAtkAdd: 3 } },
  { id: 15, name: "穿透", summary: "箭矢额外穿透 1 个目标", tierMin: 2, tierMax: 3, jobs: ["archer"], rarity: "gold", weight: 3, stats: {}, note: "箭矢额外穿透 1 个目标" },
  { id: 16, name: "破穿", summary: "箭矢额外穿透 2 个目标", tierMin: 4, tierMax: 6, jobs: ["archer"], rarity: "gold", weight: 2, stats: {}, note: "箭矢额外穿透 2 个目标" },
  { id: 17, name: "破天", summary: "箭矢额外穿透 3 个目标", tierMin: 6, tierMax: 6, jobs: ["archer"], rarity: "gold", weight: 1, stats: {}, note: "箭矢额外穿透 3 个目标" },
  { id: 18, name: "重整", summary: "装填时间 -0.25 秒", tierMin: 2, tierMax: 5, jobs: ["archer"], weaponKinds: ["crossbow"], rarity: "gold", weight: 3, stats: {}, note: "弩装填时间降低 0.25 秒（快速装填 III）" },
  { id: 19, name: "精准", summary: "满弦箭附带额外暴击伤害", tierMin: 2, tierMax: 6, jobs: ["archer"], weaponKinds: ["bow"], rarity: "gold", weight: 3, stats: {}, note: "满弦弓箭解锁额外暴击伤害" },
  { id: 33, name: "力矢", summary: "箭矢击退力增加", tierMin: 2, tierMax: 3, jobs: ["archer"], weaponKinds: ["bow"], rarity: "gold", weight: 3, stats: {}, note: "箭矢击退力增加（冲击 I）" },
  { id: 34, name: "强矢", summary: "箭矢强力击退怪物", tierMin: 4, tierMax: 6, jobs: ["archer"], weaponKinds: ["bow"], rarity: "gold", weight: 3, stats: {}, note: "箭矢强力击退怪物（冲击 II）" },
  { id: 35, name: "火矢", summary: "箭矢附加点火效果", tierMin: 2, tierMax: 6, jobs: ["archer"], weaponKinds: ["bow"], rarity: "gold", weight: 3, stats: {}, note: "箭矢附加点火效果（火矢）" },
  // 炼丹师专属特性（20–26, 42）
  { id: 20, name: "初法", summary: "最终阵法强度 +1", tierMin: 4, tierMax: 6, jobs: ["alchemist"], rarity: "gold", weight: 3, stats: { finalAtkAdd: 1 } },
  { id: 21, name: "源法", summary: "最终阵法强度 +2", tierMin: 5, tierMax: 6, jobs: ["alchemist"], rarity: "gold", weight: 2, stats: { finalAtkAdd: 2 } },
  { id: 22, name: "神法", summary: "最终阵法强度 +3", tierMin: 6, tierMax: 6, jobs: ["alchemist"], rarity: "gold", weight: 1, stats: { finalAtkAdd: 3 } },
  { id: 23, name: "回流", summary: "阵法冷却缩减 +5%", tierMin: 4, tierMax: 6, jobs: ["alchemist"], rarity: "gold", weight: 3, stats: { zfCooldownPct: 5 } },
  { id: 24, name: "轮转", summary: "阵法冷却缩减 +10%", tierMin: 5, tierMax: 6, jobs: ["alchemist"], rarity: "gold", weight: 2, stats: { zfCooldownPct: 10 } },
  { id: 42, name: "万法", summary: "阵法冷却缩减 +15%", tierMin: 6, tierMax: 6, jobs: ["alchemist"], rarity: "gold", weight: 1, stats: { zfCooldownPct: 15 } },
  { id: 25, name: "节俭", summary: "阵法不消耗率 +5%", tierMin: 4, tierMax: 6, jobs: ["alchemist"], rarity: "gold", weight: 3, stats: { zfConsumeReducePct: 5 } },
  { id: 26, name: "节流", summary: "阵法不消耗率 +10%", tierMin: 5, tierMax: 6, jobs: ["alchemist"], rarity: "gold", weight: 2, stats: { zfConsumeReducePct: 10 } },
  // 跨职业通用特性（27–32）
  { id: 27, name: "策略", summary: "武器技冷却缩减 +5%", tierMin: 2, tierMax: 6, jobs: ["warrior", "archer"], rarity: "gold", weight: 3, stats: { speedPowerPct: 5 } },
  { id: 28, name: "神策", summary: "武器技冷却缩减 +10%", tierMin: 4, tierMax: 6, jobs: ["warrior", "archer"], rarity: "gold", weight: 2, stats: { speedPowerPct: 10 } },
  { id: 29, name: "附炎", summary: "近战附加点火效果", tierMin: 2, tierMax: 3, jobs: ["warrior", "archer", "alchemist"], weaponKinds: ["sword", "axe", "crossbow", "furnace"], rarity: "gold", weight: 3, stats: {}, note: "近战攻击附加点火（火焰附加 I）" },
  { id: 30, name: "炎袭", summary: "近战附加长点火效果", tierMin: 4, tierMax: 6, jobs: ["warrior", "archer", "alchemist"], rarity: "gold", weight: 2, stats: {}, note: "近战攻击附加长点火（火焰附加 II）" },
  { id: 31, name: "强力", summary: "近战击退力增加", tierMin: 2, tierMax: 3, jobs: ["warrior", "archer", "alchemist"], weaponKinds: ["sword", "axe", "crossbow", "furnace"], rarity: "gold", weight: 3, stats: {}, note: "近战攻击击退力增加（击退 I）" },
  { id: 32, name: "强击", summary: "近战强力击退怪物", tierMin: 4, tierMax: 6, jobs: ["warrior", "archer", "alchemist"], weaponKinds: ["sword", "axe", "crossbow", "furnace"], rarity: "gold", weight: 2, stats: {}, note: "近战攻击强力击退怪物（击退 II）" },
];

export function getWeaponEnhanceMax(weapon: WeaponItemDef | undefined): number {
  if (!weapon) return 0;
  if (weapon.tier <= 1 || weapon.id === "furnace3") return 0;
  if (weapon.id === "furnace4") return 2;
  if (weapon.tier === 2) return 1;
  if (weapon.tier === 3) return 2;
  if (weapon.tier === 4 || weapon.tier === 5) return 3;
  return 4;
}

export function isWeaponEnhanceEligible(
  enhance: WeaponEnhanceDef,
  weapon: WeaponItemDef | undefined,
  slotIndex: number,
): boolean {
  if (!weapon) return false;
  const maxSlots = getWeaponEnhanceMax(weapon);
  if (slotIndex < 0 || slotIndex >= maxSlots) return false;
  if (weapon.job === "all" || !enhance.jobs.includes(weapon.job)) return false;
  if (weapon.tier < enhance.tierMin || weapon.tier > enhance.tierMax) return false;
  if (enhance.weaponKinds && !enhance.weaponKinds.includes(weapon.weaponKind)) return false;
  if (enhance.slot4Only && slotIndex !== 3) return false;
  return true;
}

export const LEGEND_PREFIXES: LegendPrefixDef[] = [
  { id: "legend_0", name: "天枢", summary: "护甲韧性 +2", stats: { toughness: 2 } },
  { id: "legend_1", name: "天璇", summary: "伤害减免 +8%", stats: { damageReductionPct: 8 } },
  { id: "legend_2", name: "天玑", summary: "最大生命值 +15%", stats: { maxHealthPct: 15 } },
  { id: "legend_3", name: "天权", summary: "速度力 +10%", stats: { speedPowerPct: 10 } },
  { id: "legend_4", name: "玉衡", summary: "最大生命值 +8", stats: { maxHealth: 8 } },
  { id: "legend_5", name: "开阳", summary: "进攻属性 +2（战士实测 +3）", stats: { atkFlat: 2 }, warriorAtkFlat: 3 },
  { id: "legend_6", name: "瑶光", summary: "进攻属性 +10%", stats: { atkPct: 10 } },
];

export const HONOR_PREFIXES: HonorPrefixDef[] = [
  { id: "honor_head_prefix1", name: "感知的", cost: 400, summary: "持续夜视，标记周围敌对怪物", stats: {}, note: "夜视 + 敌怪高亮标记" },
  { id: "honor_head_prefix2", name: "不屈的", cost: 800, summary: "缓慢回血，低血量回复力提升", stats: {}, note: "常驻缓回；HP<50%/20% 强化回复" },
  { id: "honor_head_prefix3", name: "命脉的", cost: 800, summary: "最大生命 +5；每 10 点最大生命提供 1 点进攻属性", stats: { maxHealth: 5 }, hpToAtkScale: true },
  { id: "honor_head_prefix4", name: "迅捷的", cost: 500, summary: "移动速度 +20%，满血时额外 +20%", stats: { speedPct: 20 }, fullHpSpeedPct: 20 },
  { id: "honor_head_prefix5", name: "战斗的", cost: 800, summary: "常驻力量 I，半血以下提升为力量 III + 速度 I", stats: {}, grantsStrength: 1, note: "常驻力量 I 已计入面板（战/弓）；HP≤50% 时提升为力量 III + 速度 I（未计入）" },
  { id: "honor_head_prefix6", name: "掠夺的", cost: 1000, summary: "击杀野外怪物低概率额外掉落战利品", stats: {}, note: "野外击杀额外战利品掉落" },
  { id: "honor_head_prefix7", name: "铁壁的", cost: 1000, summary: "周期性提供吸收伤害的护盾", stats: {}, note: "周期性短时吸收护盾" },
];

export const ELEMENT_SET_BONUSES: Record<ElementId, ElementSetBonusDef> = {
  metal: {
    id: "metal",
    name: "金",
    beast: "白虎",
    twoPiece: {
      title: "[飞金] (2件)",
      desc: "激活武器技时，提升附近玩家进攻属性（持续 10 秒，可叠 2 层）",
      conditionalAtkPct: 16,
    },
    fourPieceByJob: {
      warrior: { title: "[飞金·战] (4件·四阶+)", desc: "冷却 0.7 秒；造成近战伤害后 5 秒移速 +20%，武器技冷却 -1 秒", conditionalSpeedPct: 20 },
      archer: { title: "[飞金·弓] (4件·四阶+)", desc: "冷却 10 秒；箭矢强度 +4 点，受到任意伤害后消失", conditionalAtkFlat: 4 },
      alchemist: { title: "[飞金·丹] (4件·四阶+)", desc: "冷却 5 秒持续 5 秒；使用阵法后阵法冷却缩减 +10%", conditionalZfCoolPct: 10 },
    },
    legendFourPiece: {
      title: "[传说·白虎] (4件·五阶+)",
      desc: "完成白虎试炼后，进攻属性提升 15%",
      trialAtkPct: 15,
    },
  },
  wood: {
    id: "wood",
    name: "木",
    beast: "青龙",
    twoPiece: {
      title: "[活木] (2件)",
      desc: "冷却 10 秒持续 8 秒；受到伤害后持续恢复生命值",
    },
    fourPieceByJob: {
      warrior: { title: "[活木·战] (4件·四阶+)", desc: "冷却 5 秒；受伤后 5 秒内近战伤害 +20%、攻速 +20%", conditionalAtkPct: 20 },
      archer: { title: "[活木·弓] (4件·四阶+)", desc: "冷却 5 秒；受伤后 5 秒内箭矢强度 +20%、移速 +20%", conditionalAtkPct: 20, conditionalSpeedPct: 20 },
      alchemist: { title: "[活木·丹] (4件·四阶+)", desc: "冷却 10 秒；使用阵法后 5 秒内下次阵法强度 +30%", conditionalAtkPct: 30 },
    },
    legendFourPiece: {
      title: "[传说·青龙] (4件·五阶+)",
      desc: "完成青龙试炼后，最大生命值提升 20%",
      trialMaxHealthPct: 20,
    },
  },
  water: {
    id: "water",
    name: "水",
    beast: "玄武",
    twoPiece: {
      title: "[净水] (2件)",
      desc: "冷却 10 秒；获得持续 5 秒的毒素抗性 II 与火焰防御",
    },
    fourPieceByJob: {
      warrior: { title: "[净水·战] (4件·四阶+)", desc: "冷却 10 秒；受伤后 5 秒内最大生命 +20% 并获得抗性提升 II" },
      archer: { title: "[净水·弓] (4件·四阶+)", desc: "冷却 10 秒；受伤血量 <20% 时立即回复 8 生命，获得 2 秒抗性 IV 与 +50% 移速" },
      alchemist: { title: "[净水·丹] (4件·四阶+)", desc: "冷却 5 秒持续 10 秒；使用阵法后额外为附近队友提供护盾" },
    },
    legendFourPiece: {
      title: "[传说·玄武] (4件·五阶+)",
      desc: "完成玄武试炼后，最大生命值提升 20%",
      trialMaxHealthPct: 20,
    },
  },
  fire: {
    id: "fire",
    name: "火",
    beast: "朱雀",
    twoPiece: {
      title: "[舞火] (2件)",
      desc: "生命值高于 80% 时，进攻属性提升 15%（面板标注 20%）",
      conditionalAtkPct: 15,
    },
    fourPieceByJob: {
      warrior: { title: "[舞火·战] (4件·四阶+)", desc: "冷却 20 秒；造成伤害后为周围玩家提供生命回复与 +25% 进攻属性（10 秒）", conditionalAtkPct: 25 },
      archer: { title: "[舞火·弓] (4件·四阶+)", desc: "冷却 20 秒；激活武器技移速 +20%（10 秒），每移动 2 格 +5% 箭矢强度（最多 5 层 +25%）", conditionalAtkPct: 25, conditionalSpeedPct: 20 },
      alchemist: { title: "[舞火·丹] (4件·四阶+)", desc: "冷却 2 秒；使用阵法为附近玩家回复 4 点生命" },
    },
    legendFourPiece: {
      title: "[传说·朱雀] (4件·五阶+)",
      desc: "完成朱雀试炼后，进攻属性提升 15%",
      trialAtkPct: 15,
    },
  },
  earth: {
    id: "earth",
    name: "土",
    beast: "麒麟",
    twoPiece: {
      title: "[厚土] (2件)",
      desc: "每 10 秒获得一个能够吸收 8 点伤害的护盾",
      shieldPoints: 8,
    },
    fourPieceByJob: {
      warrior: { title: "[厚土·战] (4件·四阶+)", desc: "拥有护盾时，近战伤害提升 35%", conditionalAtkPct: 35 },
      archer: { title: "[厚土·弓] (4件·四阶+)", desc: "拥有护盾时，箭矢强度提升 25%", conditionalAtkPct: 25 },
      alchemist: { title: "[厚土·丹] (4件·四阶+)", desc: "拥有护盾时，阵法强度提升 15%", conditionalAtkPct: 15 },
    },
    legendFourPiece: {
      title: "[传说·麒麟] (4件·五阶+)",
      desc: "完成主线任务后，提升野外怪物的掉落价值",
    },
  },
};

export const ARMOR_ITEMS: ArmorItemDef[] = [
  {
    "id": "helmet1",
    "name": "初心者皮帽",
    "slot": "head",
    "tier": 1,
    "category": "set",
    "job": "all",
    "levelReq": 0,
    "setGroup": "beginner",
    "setName": "初心者套装",
    "enchantMax": 0,
    "icon": "/assets/panling/items/derived/leather_helmet_white.png",
    "url": "/equipments/armor/tier1/chuxinzhe.html",
    "stats": {
      "armor": 2
    }
  },
  {
    "id": "chestplate1",
    "name": "初心者皮甲",
    "slot": "chest",
    "tier": 1,
    "category": "set",
    "job": "all",
    "levelReq": 0,
    "setGroup": "beginner",
    "setName": "初心者套装",
    "enchantMax": 0,
    "icon": "/assets/panling/items/derived/leather_chestplate_white.png",
    "url": "/equipments/armor/tier1/chuxinzhe.html",
    "stats": {
      "armor": 2
    }
  },
  {
    "id": "leggings1",
    "name": "初心者皮裤",
    "slot": "legs",
    "tier": 1,
    "category": "set",
    "job": "all",
    "levelReq": 0,
    "setGroup": "beginner",
    "setName": "初心者套装",
    "enchantMax": 0,
    "icon": "/assets/panling/items/derived/leather_leggings_white.png",
    "url": "/equipments/armor/tier1/chuxinzhe.html",
    "stats": {
      "armor": 2
    }
  },
  {
    "id": "boots1",
    "name": "初心者布鞋",
    "slot": "feet",
    "tier": 1,
    "category": "set",
    "job": "all",
    "levelReq": 0,
    "setGroup": "beginner",
    "setName": "初心者套装",
    "enchantMax": 0,
    "icon": "/assets/panling/items/derived/leather_boots_white.png",
    "url": "/equipments/armor/tier1/chuxinzhe.html",
    "stats": {
      "armor": 2,
      "speedPct": 5
    }
  },
  {
    "id": "t2_metal_warrior_head",
    "name": "飞金头罩",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_warrior.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_warrior_chest",
    "name": "飞金皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_warrior.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_warrior_legs",
    "name": "飞金裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_warrior.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_warrior_feet",
    "name": "飞金靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_warrior.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_archer_head",
    "name": "飞金护额",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_archer.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_archer_chest",
    "name": "飞金皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_archer.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_archer_legs",
    "name": "飞金裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_archer.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_archer_feet",
    "name": "飞金靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_archer.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_alchemist_head",
    "name": "飞金冠",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_alchemist.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_alchemist_chest",
    "name": "飞金皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_alchemist.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_alchemist_legs",
    "name": "飞金裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_alchemist.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_metal_alchemist_feet",
    "name": "飞金靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "metal",
    "setGroup": "metal",
    "setName": "二阶·飞金套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_alchemist.png",
    "url": "/equipments/armor/tier2/feijin.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_warrior_head",
    "name": "活木头罩",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_warrior.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_warrior_chest",
    "name": "活木皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_warrior.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_warrior_legs",
    "name": "活木裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_warrior.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_warrior_feet",
    "name": "活木靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_warrior.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_archer_head",
    "name": "活木护额",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_archer.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_archer_chest",
    "name": "活木皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_archer.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_archer_legs",
    "name": "活木裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_archer.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_archer_feet",
    "name": "活木靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_archer.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_alchemist_head",
    "name": "活木冠",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_alchemist.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_alchemist_chest",
    "name": "活木皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_alchemist.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_alchemist_legs",
    "name": "活木裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_alchemist.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_wood_alchemist_feet",
    "name": "活木靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "wood",
    "setGroup": "wood",
    "setName": "二阶·活木套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_alchemist.png",
    "url": "/equipments/armor/tier2/huomu.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_warrior_head",
    "name": "净水头罩",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_warrior.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_warrior_chest",
    "name": "净水皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_warrior.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_warrior_legs",
    "name": "净水裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_warrior.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_warrior_feet",
    "name": "净水靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_warrior.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_archer_head",
    "name": "净水护额",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_archer.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_archer_chest",
    "name": "净水皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_archer.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_archer_legs",
    "name": "净水裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_archer.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_archer_feet",
    "name": "净水靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_archer.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_alchemist_head",
    "name": "净水冠",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_alchemist.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_alchemist_chest",
    "name": "净水皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_alchemist.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_alchemist_legs",
    "name": "净水裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_alchemist.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_water_alchemist_feet",
    "name": "净水靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "water",
    "setGroup": "water",
    "setName": "二阶·净水套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_alchemist.png",
    "url": "/equipments/armor/tier2/jingshui.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_warrior_head",
    "name": "舞火头罩",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_warrior.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_warrior_chest",
    "name": "舞火皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_warrior.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_warrior_legs",
    "name": "舞火裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_warrior.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_warrior_feet",
    "name": "舞火靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_warrior.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_archer_head",
    "name": "舞火护额",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_archer.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_archer_chest",
    "name": "舞火皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_archer.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_archer_legs",
    "name": "舞火裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_archer.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_archer_feet",
    "name": "舞火靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_archer.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_alchemist_head",
    "name": "舞火冠",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_alchemist.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_alchemist_chest",
    "name": "舞火皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_alchemist.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_alchemist_legs",
    "name": "舞火裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_alchemist.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_fire_alchemist_feet",
    "name": "舞火靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "fire",
    "setGroup": "fire",
    "setName": "二阶·舞火套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_alchemist.png",
    "url": "/equipments/armor/tier2/wuhuo.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_warrior_head",
    "name": "厚土头罩",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_warrior.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_warrior_chest",
    "name": "厚土皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_warrior.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_warrior_legs",
    "name": "厚土裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_warrior.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_warrior_feet",
    "name": "厚土靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "warrior",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_warrior.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 3,
      "toughness": 1,
      "maxHealth": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_archer_head",
    "name": "厚土护额",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_archer.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_archer_chest",
    "name": "厚土皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_archer.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_archer_legs",
    "name": "厚土裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_archer.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_archer_feet",
    "name": "厚土靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "archer",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_archer.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 2,
      "speedPct": 5,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_alchemist_head",
    "name": "厚土冠",
    "slot": "head",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_alchemist.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_alchemist_chest",
    "name": "厚土皮甲",
    "slot": "chest",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_chestplate_alchemist.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_alchemist_legs",
    "name": "厚土裤",
    "slot": "legs",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_leggings_alchemist.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t2_earth_alchemist_feet",
    "name": "厚土靴",
    "slot": "feet",
    "tier": 2,
    "category": "set",
    "job": "alchemist",
    "levelReq": 10,
    "element": "earth",
    "setGroup": "earth",
    "setName": "二阶·厚土套装",
    "enchantMax": 0,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/items/derived/leather_boots_alchemist.png",
    "url": "/equipments/armor/tier2/houtu.html",
    "stats": {
      "armor": 2,
      "kbResistPct": 5
    }
  },
  {
    "id": "t3_metal_warrior_head",
    "name": "紫金头饰",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·紫金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_warrior_chest",
    "name": "紫金胸甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·紫金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_warrior_legs",
    "name": "紫金护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·紫金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_warrior_feet",
    "name": "紫金战靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·紫金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_archer_head",
    "name": "铄金护额",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·铄金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_archer_chest",
    "name": "铄金轻甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·铄金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_archer_legs",
    "name": "铄金护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·铄金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_archer_feet",
    "name": "铄金靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·铄金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_alchemist_head",
    "name": "鎏金冠",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·鎏金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_alchemist_chest",
    "name": "鎏金袍",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·鎏金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_alchemist_legs",
    "name": "鎏金叶",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·鎏金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_metal_alchemist_feet",
    "name": "鎏金履",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "metal",
    "setGroup": "metal",
    "setName": "三阶·鎏金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier3/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_warrior_head",
    "name": "血木头饰",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·血木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_warrior_chest",
    "name": "血木胸甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·血木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_warrior_legs",
    "name": "血木护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·血木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_warrior_feet",
    "name": "血木战靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·血木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_archer_head",
    "name": "穿杨护额",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·穿杨套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_archer_chest",
    "name": "穿杨轻甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·穿杨套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_archer_legs",
    "name": "穿杨护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·穿杨套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_archer_feet",
    "name": "穿杨靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·穿杨套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_alchemist_head",
    "name": "缘木冠",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·缘木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_alchemist_chest",
    "name": "缘木袍",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·缘木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_alchemist_legs",
    "name": "缘木叶",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·缘木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_wood_alchemist_feet",
    "name": "缘木履",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "wood",
    "setGroup": "wood",
    "setName": "三阶·缘木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier3/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_warrior_head",
    "name": "玄水头饰",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·玄水套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_warrior_chest",
    "name": "玄水胸甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·玄水套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_warrior_legs",
    "name": "玄水护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·玄水套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_warrior_feet",
    "name": "玄水战靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·玄水套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_archer_head",
    "name": "逆浪护额",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·逆浪套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_archer_chest",
    "name": "逆浪轻甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·逆浪套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_archer_legs",
    "name": "逆浪护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·逆浪套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_archer_feet",
    "name": "逆浪靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·逆浪套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_alchemist_head",
    "name": "湍流冠",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·湍流套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_alchemist_chest",
    "name": "湍流袍",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·湍流套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_alchemist_legs",
    "name": "湍流叶",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·湍流套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_water_alchemist_feet",
    "name": "湍流履",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "water",
    "setGroup": "water",
    "setName": "三阶·湍流套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier3/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_warrior_head",
    "name": "灼焰头饰",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·灼焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_warrior_chest",
    "name": "灼焰胸甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·灼焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_warrior_legs",
    "name": "灼焰护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·灼焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_warrior_feet",
    "name": "灼焰战靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·灼焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_archer_head",
    "name": "踏火护额",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·踏火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_archer_chest",
    "name": "踏火轻甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·踏火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_archer_legs",
    "name": "踏火护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·踏火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_archer_feet",
    "name": "踏火靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·踏火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_alchemist_head",
    "name": "业火冠",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·业火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_alchemist_chest",
    "name": "业火袍",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·业火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_alchemist_legs",
    "name": "业火叶",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·业火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_fire_alchemist_feet",
    "name": "业火履",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "fire",
    "setGroup": "fire",
    "setName": "三阶·业火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier3/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_warrior_head",
    "name": "重山头饰",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·重山套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_warrior_chest",
    "name": "重山胸甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·重山套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_warrior_legs",
    "name": "重山护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·重山套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_warrior_feet",
    "name": "重山战靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "warrior",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·重山套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 3.5,
      "toughness": 1,
      "maxHealth": 3,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_archer_head",
    "name": "碎岩护额",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·碎岩套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_archer_chest",
    "name": "碎岩轻甲",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·碎岩套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_archer_legs",
    "name": "碎岩护胯",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·碎岩套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_archer_feet",
    "name": "碎岩靴",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "archer",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·碎岩套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 2.4,
      "maxHealth": 1,
      "speedPct": 10,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_alchemist_head",
    "name": "和玉冠",
    "slot": "head",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·和玉套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_alchemist_chest",
    "name": "和玉袍",
    "slot": "chest",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·和玉套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_alchemist_legs",
    "name": "和玉叶",
    "slot": "legs",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·和玉套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t3_earth_alchemist_feet",
    "name": "和玉履",
    "slot": "feet",
    "tier": 3,
    "category": "set",
    "job": "alchemist",
    "levelReq": 20,
    "element": "earth",
    "setGroup": "earth",
    "setName": "三阶·和玉套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier3/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 0.5,
      "kbResistPct": 8
    }
  },
  {
    "id": "t4_metal_warrior_head",
    "name": "亢金头饰",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·亢金套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_warrior_chest",
    "name": "亢金战甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·亢金套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_warrior_legs",
    "name": "亢金护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·亢金套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_warrior_feet",
    "name": "亢金战靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·亢金套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_archer_head",
    "name": "鬼金护额",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·鬼金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_archer_chest",
    "name": "鬼金轻甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·鬼金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_archer_legs",
    "name": "鬼金护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·鬼金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_archer_feet",
    "name": "鬼金靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·鬼金套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_alchemist_head",
    "name": "娄金冠",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·娄金套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_alchemist_chest",
    "name": "娄金袍",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·娄金套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_alchemist_legs",
    "name": "娄金叶",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·娄金套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_metal_alchemist_feet",
    "name": "娄金履",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "metal",
    "setGroup": "metal",
    "setName": "四阶·娄金套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier4/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_warrior_head",
    "name": "蛟木头饰",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·蛟木套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_warrior_chest",
    "name": "蛟木战甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·蛟木套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_warrior_legs",
    "name": "蛟木护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·蛟木套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_warrior_feet",
    "name": "蛟木战靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·蛟木套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_archer_head",
    "name": "奎木护额",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·奎木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_archer_chest",
    "name": "奎木轻甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·奎木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_archer_legs",
    "name": "奎木护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·奎木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_archer_feet",
    "name": "奎木靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·奎木套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_alchemist_head",
    "name": "斗木冠",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·斗木套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_alchemist_chest",
    "name": "斗木袍",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·斗木套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_alchemist_legs",
    "name": "斗木叶",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·斗木套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_wood_alchemist_feet",
    "name": "斗木履",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "wood",
    "setGroup": "wood",
    "setName": "四阶·斗木套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier4/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_warrior_head",
    "name": "箕水头饰",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·箕水套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_warrior_chest",
    "name": "箕水战甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·箕水套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_warrior_legs",
    "name": "箕水护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·箕水套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_warrior_feet",
    "name": "箕水战靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·箕水套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_archer_head",
    "name": "参水护额",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·参水套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_archer_chest",
    "name": "参水轻甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·参水套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_archer_legs",
    "name": "参水护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·参水套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_archer_feet",
    "name": "参水靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·参水套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_alchemist_head",
    "name": "壁水冠",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·壁水套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_alchemist_chest",
    "name": "壁水袍",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·壁水套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_alchemist_legs",
    "name": "壁水叶",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·壁水套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_water_alchemist_feet",
    "name": "壁水履",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "water",
    "setGroup": "water",
    "setName": "四阶·壁水套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier4/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_warrior_head",
    "name": "尾火头饰",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·尾火套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_warrior_chest",
    "name": "尾火战甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·尾火套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_warrior_legs",
    "name": "尾火护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·尾火套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_warrior_feet",
    "name": "尾火战靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·尾火套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_archer_head",
    "name": "翼火护额",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·翼火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_archer_chest",
    "name": "翼火轻甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·翼火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_archer_legs",
    "name": "翼火护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·翼火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_archer_feet",
    "name": "翼火靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·翼火套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_alchemist_head",
    "name": "室火冠",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·室火套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_alchemist_chest",
    "name": "室火袍",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·室火套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_alchemist_legs",
    "name": "室火叶",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·室火套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_fire_alchemist_feet",
    "name": "室火履",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "fire",
    "setGroup": "fire",
    "setName": "四阶·室火套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier4/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_warrior_head",
    "name": "氐土头饰",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·氐土套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_warrior_chest",
    "name": "氐土战甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·氐土套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_warrior_legs",
    "name": "氐土护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·氐土套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_warrior_feet",
    "name": "氐土战靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "warrior",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·氐土套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 4,
      "toughness": 1.5,
      "maxHealth": 4,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_archer_head",
    "name": "柳土护额",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·柳土套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_archer_chest",
    "name": "柳土轻甲",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·柳土套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_archer_legs",
    "name": "柳土护胯",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·柳土套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_archer_feet",
    "name": "柳土靴",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "archer",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·柳土套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 2.8,
      "maxHealth": 1.5,
      "speedPct": 12.5,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_alchemist_head",
    "name": "胃土冠",
    "slot": "head",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·胃土套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_alchemist_chest",
    "name": "胃土袍",
    "slot": "chest",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·胃土套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_alchemist_legs",
    "name": "胃土叶",
    "slot": "legs",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·胃土套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t4_earth_alchemist_feet",
    "name": "胃土履",
    "slot": "feet",
    "tier": 4,
    "category": "set",
    "job": "alchemist",
    "levelReq": 30,
    "element": "earth",
    "setGroup": "earth",
    "setName": "四阶·胃土套装",
    "enchantMax": 2,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier4/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "kbResistPct": 10
    }
  },
  {
    "id": "t5_metal_warrior_head",
    "name": "五阶·卧虎头饰",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·卧虎套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_warrior_chest",
    "name": "五阶·虎爪战铠",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·卧虎套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_warrior_legs",
    "name": "五阶·虎牙护腰",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·卧虎套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_warrior_feet",
    "name": "五阶·虎跃战靴",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·卧虎套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_archer_head",
    "name": "五阶·虎啸头饰",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·虎啸套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_archer_chest",
    "name": "五阶·驱虎轻甲",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·虎啸套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_archer_legs",
    "name": "五阶·霜秋护腰",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·虎啸套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_archer_feet",
    "name": "五阶·白霜靴",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·虎啸套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_alchemist_head",
    "name": "五阶·玉虎牙",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·监兵套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_alchemist_chest",
    "name": "五阶·监兵君袍",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·监兵套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_alchemist_legs",
    "name": "五阶·司金佩",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·监兵套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_metal_alchemist_feet",
    "name": "五阶·肃杀踏",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "metal",
    "setGroup": "metal",
    "setName": "五阶·白虎·监兵套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier5/metal.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_warrior_head",
    "name": "五阶·龙须回",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·龙须套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_warrior_chest",
    "name": "五阶·龙鳞软甲",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·龙须套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_warrior_legs",
    "name": "五阶·龙筋护腰",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·龙须套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_warrior_feet",
    "name": "五阶·龙爪履",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·龙须套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_archer_head",
    "name": "五阶·龙行鳞饰",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·龙行套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_archer_chest",
    "name": "五阶·龙腾轻甲",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·龙行套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_archer_legs",
    "name": "五阶·苍青护腰",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·龙行套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_archer_feet",
    "name": "五阶·潜龙爪",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·龙行套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_alchemist_head",
    "name": "五阶·苍龙冠",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·孟章套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_alchemist_chest",
    "name": "五阶·孟章君袍",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·孟章套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_alchemist_legs",
    "name": "五阶·控木佩",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·孟章套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_wood_alchemist_feet",
    "name": "五阶·龙腾踏",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "wood",
    "setGroup": "wood",
    "setName": "五阶·青龙·孟章套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier5/wood.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_warrior_head",
    "name": "五阶·甲骨头饰",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·甲骨套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_warrior_chest",
    "name": "五阶·玄灵武甲",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·甲骨套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_warrior_legs",
    "name": "五阶·龟宁护胯",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·甲骨套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_warrior_feet",
    "name": "五阶·灵龟出水",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·甲骨套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_archer_head",
    "name": "五阶·玄蛇牙",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·玄蛇套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_archer_chest",
    "name": "五阶·玄蛇鳞甲",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·玄蛇套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_archer_legs",
    "name": "五阶·玄墨护腰",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·玄蛇套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_archer_feet",
    "name": "五阶·蛇行足",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·玄蛇套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_alchemist_head",
    "name": "五阶·玄龟泪",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·执明套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_alchemist_chest",
    "name": "五阶·执明君袍",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·执明套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_alchemist_legs",
    "name": "五阶·驭水佩",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·执明套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_water_alchemist_feet",
    "name": "五阶·真武踏",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "water",
    "setGroup": "water",
    "setName": "五阶·玄武·执明套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier5/water.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_warrior_head",
    "name": "五阶·朱雀头饰",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·朱雀套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_warrior_chest",
    "name": "五阶·朱雀翼甲",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·朱雀套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_warrior_legs",
    "name": "五阶·朱羽护胯",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·朱雀套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_warrior_feet",
    "name": "五阶·回焰爪",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·朱雀套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_archer_head",
    "name": "五阶·飞焰羽",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·飞焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_archer_chest",
    "name": "五阶·神鸟火翼",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·飞焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_archer_legs",
    "name": "五阶·朱砂护腰",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·飞焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_archer_feet",
    "name": "五阶·朱雀靴",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·飞焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_alchemist_head",
    "name": "五阶·朱鸟翎",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·陵光套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_alchemist_chest",
    "name": "五阶·陵光君袍",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·陵光套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_alchemist_legs",
    "name": "五阶·掌火佩",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·陵光套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_fire_alchemist_feet",
    "name": "五阶·燃火踏",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "fire",
    "setGroup": "fire",
    "setName": "五阶·朱雀·陵光套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier5/fire.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_warrior_head",
    "name": "五阶·瑞麟头饰",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·瑞麟套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_helmet.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_warrior_chest",
    "name": "五阶·麒麟玉铠",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·瑞麟套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_chestplate.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_warrior_legs",
    "name": "五阶·瑞兽护腰",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·瑞麟套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_leggings.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_warrior_feet",
    "name": "五阶·瑞兽足",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "warrior",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·瑞麟套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/iron_boots.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 4,
      "toughness": 2,
      "maxHealth": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_archer_head",
    "name": "五阶·瑞兽玉",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·麒麟轻甲套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_helmet.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_archer_chest",
    "name": "五阶·麒麟轻甲",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·麒麟轻甲套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_chestplate.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_archer_legs",
    "name": "五阶·玄黄护腰",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·麒麟轻甲套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_leggings.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_archer_feet",
    "name": "五阶·麒麟踏",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "archer",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·麒麟轻甲套装",
    "enchantMax": 1,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/golden_boots.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 3.2,
      "maxHealth": 2.5,
      "speedPct": 15,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_alchemist_head",
    "name": "五阶·瑞兽冠",
    "slot": "head",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·仁德套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_helmet.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_alchemist_chest",
    "name": "五阶·仁德君袍",
    "slot": "chest",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·仁德套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_chestplate.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_alchemist_legs",
    "name": "五阶·司土佩",
    "slot": "legs",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·仁德套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_leggings.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t5_earth_alchemist_feet",
    "name": "五阶·祥瑞踏",
    "slot": "feet",
    "tier": 5,
    "category": "set",
    "job": "alchemist",
    "levelReq": 40,
    "element": "earth",
    "setGroup": "earth",
    "setName": "五阶·麒麟·仁德套装",
    "enchantMax": 3,
    "supportsLegendPrefix": false,
    "icon": "/assets/panling/minecraft/textures/item/chainmail_boots.png",
    "url": "/equipments/armor/tier5/earth.html",
    "stats": {
      "armor": 2,
      "maxHealth": 1,
      "speedPct": 5,
      "kbResistPct": 12.5,
      "atkPct": 5
    }
  },
  {
    "id": "t6_metal_warrior_head",
    "name": "六阶·卧虎头饰",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·卧虎套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_warrior_chest",
    "name": "六阶·虎爪战铠",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·卧虎套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_warrior_legs",
    "name": "六阶·虎牙护腰",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·卧虎套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_warrior_feet",
    "name": "六阶·虎跃战靴",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·卧虎套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_archer_head",
    "name": "六阶·虎啸头饰",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·虎啸套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_archer_chest",
    "name": "六阶·驱虎轻甲",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·虎啸套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_archer_legs",
    "name": "六阶·霜秋护腰",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·虎啸套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_archer_feet",
    "name": "六阶·白霜靴",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·虎啸套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_alchemist_head",
    "name": "六阶·玉虎牙",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·监兵套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_alchemist_chest",
    "name": "六阶·监兵君袍",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·监兵套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_alchemist_legs",
    "name": "六阶·司金佩",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·监兵套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_metal_alchemist_feet",
    "name": "六阶·肃杀踏",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "metal",
    "setGroup": "metal",
    "setName": "六阶·白虎·监兵套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/metal.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_warrior_head",
    "name": "六阶·龙须回",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·龙须套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_warrior_chest",
    "name": "六阶·龙鳞软甲",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·龙须套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_warrior_legs",
    "name": "六阶·龙筋护腰",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·龙须套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_warrior_feet",
    "name": "六阶·龙爪履",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·龙须套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_archer_head",
    "name": "六阶·龙行鳞饰",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·龙行套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_archer_chest",
    "name": "六阶·龙腾轻甲",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·龙行套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_archer_legs",
    "name": "六阶·苍青护腰",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·龙行套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_archer_feet",
    "name": "六阶·潜龙爪",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·龙行套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_alchemist_head",
    "name": "六阶·苍龙冠",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·孟章套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_alchemist_chest",
    "name": "六阶·孟章君袍",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·孟章套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_alchemist_legs",
    "name": "六阶·控木佩",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·孟章套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_wood_alchemist_feet",
    "name": "六阶·龙腾踏",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "wood",
    "setGroup": "wood",
    "setName": "六阶·青龙·孟章套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/wood.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_warrior_head",
    "name": "六阶·甲骨头饰",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·甲骨套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_warrior_chest",
    "name": "六阶·玄灵武甲",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·甲骨套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_warrior_legs",
    "name": "六阶·龟宁护胯",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·甲骨套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_warrior_feet",
    "name": "六阶·灵龟出水",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·甲骨套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_archer_head",
    "name": "六阶·玄蛇牙",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·玄蛇套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_archer_chest",
    "name": "六阶·玄蛇鳞甲",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·玄蛇套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_archer_legs",
    "name": "六阶·玄墨护腰",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·玄蛇套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_archer_feet",
    "name": "六阶·蛇行足",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·玄蛇套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_alchemist_head",
    "name": "六阶·玄龟泪",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·执明套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_alchemist_chest",
    "name": "六阶·执明君袍",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·执明套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_alchemist_legs",
    "name": "六阶·驭水佩",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·执明套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_water_alchemist_feet",
    "name": "六阶·真武踏",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "water",
    "setGroup": "water",
    "setName": "六阶·玄武·执明套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/water.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_warrior_head",
    "name": "六阶·朱雀头饰",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·朱雀套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_warrior_chest",
    "name": "六阶·朱雀翼甲",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·朱雀套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_warrior_legs",
    "name": "六阶·朱羽护胯",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·朱雀套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_warrior_feet",
    "name": "六阶·回焰爪",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·朱雀套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_archer_head",
    "name": "六阶·飞焰羽",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·飞焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_archer_chest",
    "name": "六阶·神鸟火翼",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·飞焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_archer_legs",
    "name": "六阶·朱砂护腰",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·飞焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_archer_feet",
    "name": "六阶·朱雀靴",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·飞焰套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_alchemist_head",
    "name": "六阶·朱鸟翎",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·陵光套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_alchemist_chest",
    "name": "六阶·陵光君袍",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·陵光套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_alchemist_legs",
    "name": "六阶·掌火佩",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·陵光套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_fire_alchemist_feet",
    "name": "六阶·燃火踏",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "fire",
    "setGroup": "fire",
    "setName": "六阶·朱雀·陵光套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/fire.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_warrior_head",
    "name": "六阶·瑞麟头饰",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·瑞麟套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_warrior_chest",
    "name": "六阶·麒麟玉铠",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·瑞麟套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_warrior_legs",
    "name": "六阶·瑞兽护腰",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·瑞麟套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_warrior_feet",
    "name": "六阶·瑞兽足",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "warrior",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·瑞麟套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 5,
      "toughness": 2,
      "maxHealth": 6,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_archer_head",
    "name": "六阶·瑞兽玉",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·麒麟轻甲套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_archer_chest",
    "name": "六阶·麒麟轻甲",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·麒麟轻甲套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_archer_legs",
    "name": "六阶·玄黄护腰",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·麒麟轻甲套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_archer_feet",
    "name": "六阶·麒麟踏",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "archer",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·麒麟轻甲套装",
    "enchantMax": 1,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 4,
      "maxHealth": 3.5,
      "speedPct": 20,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_alchemist_head",
    "name": "六阶·瑞兽冠",
    "slot": "head",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·仁德套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_alchemist_chest",
    "name": "六阶·仁德君袍",
    "slot": "chest",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·仁德套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_alchemist_legs",
    "name": "六阶·司土佩",
    "slot": "legs",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·仁德套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "t6_earth_alchemist_feet",
    "name": "六阶·祥瑞踏",
    "slot": "feet",
    "tier": 6,
    "category": "set",
    "job": "alchemist",
    "levelReq": 50,
    "element": "earth",
    "setGroup": "earth",
    "setName": "六阶·麒麟·仁德套装",
    "enchantMax": 3,
    "supportsLegendPrefix": true,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/tier6/earth.html",
    "stats": {
      "armor": 3,
      "maxHealth": 2,
      "speedPct": 10,
      "kbResistPct": 15,
      "atkPct": 10
    }
  },
  {
    "id": "helmet4e1",
    "name": "凭依冠（雨竹四阶）",
    "slot": "head",
    "tier": 4,
    "category": "special",
    "job": "all",
    "levelReq": 30,
    "enchantMax": 1,
    "icon": "/assets/panling/items/derived/leather_helmet_yuzhu.png",
    "url": "/equipments/armor/special/yuzhu.html",
    "stats": {
      "toughness": 2,
      "kbResistPct": 20,
      "damageReductionPct": 8
    }
  },
  {
    "id": "chestplate4e1",
    "name": "洛水甲（雨竹四阶）",
    "slot": "chest",
    "tier": 4,
    "category": "special",
    "job": "warrior",
    "levelReq": 30,
    "enchantMax": 1,
    "icon": "/assets/panling/items/derived/leather_chestplate_yuzhu.png",
    "url": "/equipments/armor/special/yuzhu.html",
    "stats": {
      "maxHealthPct": 15,
      "atkFlat": 6
    }
  },
  {
    "id": "leggings4e1",
    "name": "宿月裤（雨竹四阶）",
    "slot": "legs",
    "tier": 4,
    "category": "special",
    "job": "archer",
    "levelReq": 30,
    "enchantMax": 1,
    "icon": "/assets/panling/items/derived/leather_leggings_yuzhu.png",
    "url": "/equipments/armor/special/yuzhu.html",
    "stats": {
      "speedPct": 20,
      "atkFlat": 4
    }
  },
  {
    "id": "boots4e1",
    "name": "观天羽（雨竹四阶）",
    "slot": "feet",
    "tier": 4,
    "category": "special",
    "job": "alchemist",
    "levelReq": 30,
    "enchantMax": 1,
    "icon": "/assets/panling/items/derived/leather_boots_yuzhu.png",
    "url": "/equipments/armor/special/yuzhu.html",
    "stats": {
      "atkFlat": 4,
      "zfCooldownPct": 10
    }
  },
  {
    "id": "helmet5e1",
    "name": "三绫冠（千炼五阶）",
    "slot": "head",
    "tier": 5,
    "category": "special",
    "job": "all",
    "levelReq": 40,
    "enchantMax": 2,
    "icon": "/assets/panling/items/derived/leather_helmet_qianlian.png",
    "url": "/equipments/armor/special/qianlian.html",
    "stats": {
      "toughness": 3,
      "kbResistPct": 50,
      "damageReductionPct": 12
    }
  },
  {
    "id": "chestplate5e1",
    "name": "乐游甲（千炼五阶）",
    "slot": "chest",
    "tier": 5,
    "category": "special",
    "job": "warrior",
    "levelReq": 40,
    "enchantMax": 2,
    "icon": "/assets/panling/items/derived/leather_chestplate_qianlian.png",
    "url": "/equipments/armor/special/qianlian.html",
    "stats": {
      "maxHealthPct": 20,
      "atkFlat": 9
    }
  },
  {
    "id": "leggings5e1",
    "name": "司正裤（千炼五阶）",
    "slot": "legs",
    "tier": 5,
    "category": "special",
    "job": "archer",
    "levelReq": 40,
    "enchantMax": 2,
    "icon": "/assets/panling/items/derived/leather_leggings_qianlian.png",
    "url": "/equipments/armor/special/qianlian.html",
    "stats": {
      "speedPct": 25,
      "atkFlat": 6
    }
  },
  {
    "id": "boots5e1",
    "name": "听音羽（千炼五阶）",
    "slot": "feet",
    "tier": 5,
    "category": "special",
    "job": "alchemist",
    "levelReq": 40,
    "enchantMax": 2,
    "icon": "/assets/panling/items/derived/leather_boots_qianlian.png",
    "url": "/equipments/armor/special/qianlian.html",
    "stats": {
      "atkFlat": 6,
      "zfCooldownPct": 15
    }
  },
  {
    "id": "chestplate6",
    "name": "传说·太初神甲",
    "slot": "chest",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/legend/chestplate6.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "maxHealthPct": 20
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "最大生命值 +10%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "maxHealthPct": 10
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "最大生命值 +15%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "maxHealthPct": 15
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "最大生命值 +20%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "maxHealthPct": 20
        }
      }
    ]
  },
  {
    "id": "leggings6",
    "name": "传说·紫砂缠",
    "slot": "legs",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/legend/leggings6.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "maxHealthPct": 20
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "最大生命值 +10%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "maxHealthPct": 10
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "最大生命值 +15%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "maxHealthPct": 15
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "最大生命值 +20%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "maxHealthPct": 20
        }
      }
    ]
  },
  {
    "id": "helmet61",
    "name": "传说·混天绫",
    "slot": "head",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/legend/helmet61.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "speedPowerPct": 20
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "速度力 +10%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "speedPowerPct": 10
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "速度力 +15%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "speedPowerPct": 15
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "速度力 +20%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "speedPowerPct": 20
        }
      }
    ]
  },
  {
    "id": "helmet62",
    "name": "传说·玄凤翎",
    "slot": "head",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/legend/helmet62.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "atkPct": 10
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "进攻属性 +5%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "atkPct": 5
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "进攻属性 +8%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "atkPct": 8
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "进攻属性 +10%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "atkPct": 10
        }
      }
    ]
  },
  {
    "id": "helmet63",
    "name": "传说·无极",
    "slot": "head",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_helmet.png",
    "url": "/equipments/armor/legend/helmet63.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "maxHealthPct": 20
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "最大生命值 +10%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "maxHealthPct": 10
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "最大生命值 +15%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "maxHealthPct": 15
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "最大生命值 +20%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "maxHealthPct": 20
        }
      }
    ]
  },
  {
    "id": "chestplate62",
    "name": "传说·九黎战铠",
    "slot": "chest",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/legend/chestplate62.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "atkPct": 10
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "进攻属性 +5%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "atkPct": 5
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "进攻属性 +8%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "atkPct": 8
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "进攻属性 +10%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "atkPct": 10
        }
      }
    ]
  },
  {
    "id": "chestplate63",
    "name": "传说·玄金羽泪",
    "slot": "chest",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_chestplate.png",
    "url": "/equipments/armor/legend/chestplate63.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "speedPowerPct": 20
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "速度力 +10%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "speedPowerPct": 10
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "速度力 +15%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "speedPowerPct": 15
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "速度力 +20%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "speedPowerPct": 20
        }
      }
    ]
  },
  {
    "id": "leggings62",
    "name": "传说·甲兵释司",
    "slot": "legs",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/legend/leggings62.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "atkPct": 10
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "进攻属性 +5%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "atkPct": 5
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "进攻属性 +8%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "atkPct": 8
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "进攻属性 +10%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "atkPct": 10
        }
      }
    ]
  },
  {
    "id": "leggings63",
    "name": "传说·掠火焱翼",
    "slot": "legs",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_leggings.png",
    "url": "/equipments/armor/legend/leggings63.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "speedPowerPct": 20
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "速度力 +10%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "speedPowerPct": 10
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "速度力 +15%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "speedPowerPct": 15
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "速度力 +20%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "speedPowerPct": 20
        }
      }
    ]
  },
  {
    "id": "boots61",
    "name": "传说·风火轮",
    "slot": "feet",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/legend/boots61.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "atkPct": 10
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "进攻属性 +5%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "atkPct": 5
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "进攻属性 +8%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "atkPct": 8
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "进攻属性 +10%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "atkPct": 10
        }
      }
    ]
  },
  {
    "id": "boots62",
    "name": "传说·韦驮天",
    "slot": "feet",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/legend/boots62.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "speedPowerPct": 20
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "速度力 +10%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "speedPowerPct": 10
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "速度力 +15%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "speedPowerPct": 15
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "速度力 +20%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "speedPowerPct": 20
        }
      }
    ]
  },
  {
    "id": "boots63",
    "name": "传说·九天玄羽",
    "slot": "feet",
    "tier": 6,
    "category": "legend",
    "job": "all",
    "levelReq": 50,
    "enchantMax": 3,
    "icon": "/assets/panling/minecraft/textures/item/diamond_boots.png",
    "url": "/equipments/armor/legend/boots63.html",
    "stats": {
      "armor": 5,
      "maxHealth": 7,
      "toughness": 2,
      "speedPct": 10,
      "kbResistPct": 25,
      "atkFlat": 2,
      "maxHealthPct": 20
    },
    "awakeTiers": [
      {
        "enchantMax": 1,
        "effectLabel": "",
        "stats": {
          "armor": 3,
          "maxHealth": 3,
          "toughness": 0.5,
          "speedPct": 2.5,
          "kbResistPct": 7.5,
          "atkFlat": 1
        }
      },
      {
        "enchantMax": 2,
        "effectLabel": "最大生命值 +10%",
        "stats": {
          "armor": 3.5,
          "maxHealth": 4,
          "toughness": 1,
          "speedPct": 5,
          "kbResistPct": 10,
          "atkFlat": 1.5,
          "maxHealthPct": 10
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "最大生命值 +15%",
        "stats": {
          "armor": 4,
          "maxHealth": 5,
          "toughness": 1,
          "speedPct": 7.5,
          "kbResistPct": 12.5,
          "atkFlat": 2,
          "maxHealthPct": 15
        }
      },
      {
        "enchantMax": 3,
        "effectLabel": "最大生命值 +20%",
        "stats": {
          "armor": 5,
          "maxHealth": 7,
          "toughness": 2,
          "speedPct": 10,
          "kbResistPct": 25,
          "atkFlat": 2,
          "maxHealthPct": 20
        }
      }
    ]
  },
  {
    "id": "flower_helmet",
    "name": "时装·花冠",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": false,
    "icon": "/assets/panling/items/derived/leather_helmet_brown.png",
    "url": "/equipments/armor/fashion/flower_helmet.html",
    "stats": {},
    "passiveNote": "佩戴时每隔一定时间在原地释放烟花（不可通过忠烈祠祭台附灵）"
  },
  {
    "id": "honor_head1",
    "name": "时装·易容眼镜",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head1.png",
    "url": "/equipments/armor/fashion/honor_head1.html",
    "stats": {}
  },
  {
    "id": "honor_head2",
    "name": "时装·拳击头带",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head2.png",
    "url": "/equipments/armor/fashion/honor_head2.html",
    "stats": {}
  },
  {
    "id": "honor_head3",
    "name": "时装·金箍护额",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head3.png",
    "url": "/equipments/armor/fashion/honor_head3.html",
    "stats": {}
  },
  {
    "id": "honor_head4",
    "name": "时装·血色面罩",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head4.png",
    "url": "/equipments/armor/fashion/honor_head4.html",
    "stats": {}
  },
  {
    "id": "honor_head5",
    "name": "时装·单眼眼罩",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head5.png",
    "url": "/equipments/armor/fashion/honor_head5.html",
    "stats": {}
  },
  {
    "id": "honor_head6",
    "name": "时装·得道高僧",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head6.png",
    "url": "/equipments/armor/fashion/honor_head6.html",
    "stats": {}
  },
  {
    "id": "honor_head7",
    "name": "时装·诈尸面具",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head7.png",
    "url": "/equipments/armor/fashion/honor_head7.html",
    "stats": {}
  },
  {
    "id": "honor_head8",
    "name": "时装·耍酷行头",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head8.png",
    "url": "/equipments/armor/fashion/honor_head8.html",
    "stats": {}
  },
  {
    "id": "honor_head9",
    "name": "时装·神族易容面具",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head9.png",
    "url": "/equipments/armor/fashion/honor_head9.html",
    "stats": {}
  },
  {
    "id": "honor_head10",
    "name": "时装·妖族易容面具",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head10.png",
    "url": "/equipments/armor/fashion/honor_head10.html",
    "stats": {}
  },
  {
    "id": "honor_head11",
    "name": "时装·仙族易容面具",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head11.png",
    "url": "/equipments/armor/fashion/honor_head11.html",
    "stats": {}
  },
  {
    "id": "honor_head12",
    "name": "时装·战神族易容面具",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head12.png",
    "url": "/equipments/armor/fashion/honor_head12.html",
    "stats": {}
  },
  {
    "id": "honor_head13",
    "name": "时装·人族易容面具",
    "slot": "head",
    "tier": 0,
    "category": "fashion",
    "job": "all",
    "levelReq": 0,
    "enchantMax": 0,
    "supportsHonorPrefix": true,
    "icon": "/assets/panling/items/derived/honor_head13.png",
    "url": "/equipments/armor/fashion/honor_head13.html",
    "stats": {}
  }
];

export const WEAPON_ITEMS: WeaponItemDef[] = [
  {
    "id": "sword1",
    "name": "桃木剑",
    "job": "warrior",
    "weaponKind": "sword",
    "tier": 1,
    "levelReq": 0,
    "enchantMax": 0,
    "branchTag": "",
    "skillName": "[驱邪]",
    "icon": "/assets/panling/panling/textures/item/sword1.png",
    "url": "/equipments/weapon/warrior/sword1.html",
    "stats": {
      "weaponBaseAtk": 2,
      "attackSpeed": 1.6
    }
  },
  {
    "id": "sword2",
    "name": "青铜剑[金钟]",
    "job": "warrior",
    "weaponKind": "sword",
    "tier": 2,
    "levelReq": 10,
    "enchantMax": 0,
    "branchTag": "金钟（最终生命 +20%、横扫攻击）",
    "skillName": "[防守架势]",
    "icon": "/assets/panling/panling/textures/item/sword2.png",
    "url": "/equipments/weapon/warrior/sword2.html",
    "stats": {
      "weaponBaseAtk": 2.6,
      "attackSpeed": 1.6,
      "finalHealthMultPct": 20
    }
  },
  {
    "id": "sword3",
    "name": "巨铜战锤[金钟]",
    "job": "warrior",
    "weaponKind": "sword",
    "tier": 3,
    "levelReq": 20,
    "enchantMax": 1,
    "branchTag": "金钟（最终生命 +20%、横扫攻击）",
    "skillName": "[巨锤撼地]",
    "icon": "/assets/panling/panling/textures/item/sword3.png",
    "url": "/equipments/weapon/warrior/sword3.html",
    "stats": {
      "weaponBaseAtk": 4.4,
      "attackSpeed": 1.6,
      "finalHealthMultPct": 20
    }
  },
  {
    "id": "sword4",
    "name": "太极剑[金钟]",
    "job": "warrior",
    "weaponKind": "sword",
    "tier": 4,
    "levelReq": 30,
    "enchantMax": 2,
    "branchTag": "金钟（最终生命 +20%、横扫攻击）",
    "skillName": "[两仪]",
    "icon": "/assets/panling/panling/textures/item/sword4.png",
    "url": "/equipments/weapon/warrior/sword4.html",
    "stats": {
      "weaponBaseAtk": 7.1,
      "attackSpeed": 1.6,
      "finalHealthMultPct": 20
    }
  },
  {
    "id": "sword5",
    "name": "昆仑飞仙剑[金钟]",
    "job": "warrior",
    "weaponKind": "sword",
    "tier": 5,
    "levelReq": 40,
    "enchantMax": 3,
    "branchTag": "金钟（最终生命 +20%、横扫攻击）",
    "skillName": "[飞仙剑阵]",
    "icon": "/assets/panling/panling/textures/item/sword5.png",
    "url": "/equipments/weapon/warrior/sword5.html",
    "stats": {
      "weaponBaseAtk": 11.2,
      "attackSpeed": 1.6,
      "finalHealthMultPct": 20
    }
  },
  {
    "id": "sword6",
    "name": "如意金箍棒",
    "job": "warrior",
    "weaponKind": "sword",
    "tier": 6,
    "levelReq": 50,
    "enchantMax": 3,
    "branchTag": "斗战（最终生命 +30%、横扫攻击）",
    "skillName": "[齐天]",
    "icon": "/assets/panling/panling/textures/item/stick2.png",
    "url": "/equipments/weapon/warrior/sword6.html",
    "stats": {
      "weaponBaseAtk": 22.8,
      "attackSpeed": 2,
      "finalHealthMultPct": 30
    }
  },
  {
    "id": "axe2",
    "name": "开山刀[破军]",
    "job": "warrior",
    "weaponKind": "axe",
    "tier": 2,
    "levelReq": 10,
    "enchantMax": 0,
    "branchTag": "破军（移动速度 +20%）",
    "skillName": "[追击架势]",
    "icon": "/assets/panling/panling/textures/item/axe2.png",
    "url": "/equipments/weapon/warrior/axe2.html",
    "stats": {
      "weaponBaseAtk": 3.5,
      "attackSpeed": 2,
      "speedPct": 20
    }
  },
  {
    "id": "axe3",
    "name": "赤铜剑[破军]",
    "job": "warrior",
    "weaponKind": "axe",
    "tier": 3,
    "levelReq": 20,
    "enchantMax": 1,
    "branchTag": "破军（移动速度 +20%）",
    "skillName": "[燎原]",
    "icon": "/assets/panling/panling/textures/item/axe3.png",
    "url": "/equipments/weapon/warrior/axe3.html",
    "stats": {
      "weaponBaseAtk": 5.8,
      "attackSpeed": 2,
      "speedPct": 20
    }
  },
  {
    "id": "axe4",
    "name": "破空斧[破军]",
    "job": "warrior",
    "weaponKind": "axe",
    "tier": 4,
    "levelReq": 30,
    "enchantMax": 2,
    "branchTag": "破军（移动速度 +20%）",
    "skillName": "[割裂]",
    "icon": "/assets/panling/panling/textures/item/axe4.png",
    "url": "/equipments/weapon/warrior/axe4.html",
    "stats": {
      "weaponBaseAtk": 9.1,
      "attackSpeed": 2,
      "speedPct": 20
    }
  },
  {
    "id": "axe5",
    "name": "三宝玉如意[破军]",
    "job": "warrior",
    "weaponKind": "axe",
    "tier": 5,
    "levelReq": 40,
    "enchantMax": 3,
    "branchTag": "破军（移动速度 +20%）",
    "skillName": "[镇邪]",
    "icon": "/assets/panling/panling/textures/item/axe5.png",
    "url": "/equipments/weapon/warrior/axe5.html",
    "stats": {
      "weaponBaseAtk": 14.2,
      "attackSpeed": 2,
      "speedPct": 20
    }
  },
  {
    "id": "bow1",
    "name": "藤木弓",
    "job": "archer",
    "weaponKind": "bow",
    "tier": 1,
    "levelReq": 0,
    "enchantMax": 0,
    "branchTag": "",
    "skillName": "[檀香]",
    "icon": "/assets/panling/minecraft/textures/item/bow.png",
    "url": "/equipments/weapon/archer/bow1.html",
    "stats": {
      "weaponBaseAtk": 2
    }
  },
  {
    "id": "bow2",
    "name": "青铜弓[狙击]",
    "job": "archer",
    "weaponKind": "bow",
    "tier": 2,
    "levelReq": 10,
    "enchantMax": 0,
    "branchTag": "狙击（最终生命 -20%）",
    "skillName": "[狙击架势]",
    "icon": "/assets/panling/panling/textures/item/bow2.png",
    "url": "/equipments/weapon/archer/bow2.html",
    "stats": {
      "weaponBaseAtk": 3,
      "finalHealthMultPct": -20
    }
  },
  {
    "id": "bow3",
    "name": "焰铁弓[狙击]",
    "job": "archer",
    "weaponKind": "bow",
    "tier": 3,
    "levelReq": 20,
    "enchantMax": 1,
    "branchTag": "狙击（最终生命 -20%）",
    "skillName": "[灼焰]",
    "icon": "/assets/panling/panling/textures/item/bow3.png",
    "url": "/equipments/weapon/archer/bow3.html",
    "stats": {
      "weaponBaseAtk": 4.5,
      "finalHealthMultPct": -20
    }
  },
  {
    "id": "bow4",
    "name": "重锤弓[狙击]",
    "job": "archer",
    "weaponKind": "bow",
    "tier": 4,
    "levelReq": 30,
    "enchantMax": 2,
    "branchTag": "狙击（最终生命 -20%）",
    "skillName": "[重锤震荡]",
    "icon": "/assets/panling/panling/textures/item/bow4.png",
    "url": "/equipments/weapon/archer/bow4.html",
    "stats": {
      "weaponBaseAtk": 6.8,
      "finalHealthMultPct": -20
    }
  },
  {
    "id": "bow5",
    "name": "北斗灭神弓[狙击]",
    "job": "archer",
    "weaponKind": "bow",
    "tier": 5,
    "levelReq": 40,
    "enchantMax": 3,
    "branchTag": "狙击（最终生命 -20%）",
    "skillName": "[魁杓]",
    "icon": "/assets/panling/panling/textures/item/bow5.png",
    "url": "/equipments/weapon/archer/bow5.html",
    "stats": {
      "weaponBaseAtk": 10.1,
      "finalHealthMultPct": -20
    }
  },
  {
    "id": "bow6",
    "name": "逐日",
    "job": "archer",
    "weaponKind": "bow",
    "tier": 6,
    "levelReq": 50,
    "enchantMax": 3,
    "branchTag": "落日（移动速度 +20%、最终生命 -20%）",
    "skillName": "[日落九天]",
    "icon": "/assets/panling/panling/textures/item/bow6.png",
    "url": "/equipments/weapon/archer/bow6.html",
    "stats": {
      "weaponBaseAtk": 15.2,
      "speedPct": 20,
      "finalHealthMultPct": -20
    }
  },
  {
    "id": "crossbow2",
    "name": "黑铁弩[游侠]",
    "job": "archer",
    "weaponKind": "crossbow",
    "tier": 2,
    "levelReq": 10,
    "enchantMax": 0,
    "branchTag": "游侠（移动速度 +20%、快速装填、散射）",
    "skillName": "[游走架势]",
    "icon": "/assets/panling/panling/textures/item/crossbow2.png",
    "url": "/equipments/weapon/archer/crossbow2.html",
    "stats": {
      "weaponBaseAtk": 2,
      "speedPct": 20
    }
  },
  {
    "id": "crossbow3",
    "name": "红翎弩[游侠]",
    "job": "archer",
    "weaponKind": "crossbow",
    "tier": 3,
    "levelReq": 20,
    "enchantMax": 1,
    "branchTag": "游侠（移动速度 +20%、快速装填、散射）",
    "skillName": "[凤翎]",
    "icon": "/assets/panling/panling/textures/item/crossbow3.png",
    "url": "/equipments/weapon/archer/crossbow3.html",
    "stats": {
      "weaponBaseAtk": 3,
      "speedPct": 20
    }
  },
  {
    "id": "crossbow4",
    "name": "蛟龙弩[游侠]",
    "job": "archer",
    "weaponKind": "crossbow",
    "tier": 4,
    "levelReq": 30,
    "enchantMax": 2,
    "branchTag": "游侠（移动速度 +20%、快速装填、散射）",
    "skillName": "[蛟龙出海]",
    "icon": "/assets/panling/panling/textures/item/crossbow4.png",
    "url": "/equipments/weapon/archer/crossbow4.html",
    "stats": {
      "weaponBaseAtk": 4.5,
      "speedPct": 20
    }
  },
  {
    "id": "crossbow5",
    "name": "日月流星弩[游侠]",
    "job": "archer",
    "weaponKind": "crossbow",
    "tier": 5,
    "levelReq": 40,
    "enchantMax": 3,
    "branchTag": "游侠（移动速度 +20%、快速装填、散射）",
    "skillName": "[流星群]",
    "icon": "/assets/panling/panling/textures/item/crossbow5.png",
    "url": "/equipments/weapon/archer/crossbow5.html",
    "stats": {
      "weaponBaseAtk": 6.8,
      "speedPct": 20
    }
  },
  {
    "id": "furnace3",
    "name": "炼丹炉",
    "job": "alchemist",
    "weaponKind": "furnace",
    "tier": 3,
    "levelReq": 0,
    "enchantMax": 0,
    "branchTag": "",
    "skillName": "[元素炼化]",
    "icon": "/assets/panling/panling/textures/item/ldl.png",
    "url": "/equipments/weapon/alchemist/furnace3.html",
    "stats": {
      "weaponBaseAtk": 9
    }
  },
  {
    "id": "furnace4",
    "name": "锁魂炉",
    "job": "alchemist",
    "weaponKind": "furnace",
    "tier": 4,
    "levelReq": 30,
    "enchantMax": 2,
    "branchTag": "",
    "skillName": "[元素炼化]",
    "icon": "/assets/panling/panling/textures/item/furnace4.png",
    "url": "/equipments/weapon/alchemist/furnace4.html",
    "stats": {
      "weaponBaseAtk": 12.5
    }
  },
  {
    "id": "furnace5",
    "name": "七煞鼎",
    "job": "alchemist",
    "weaponKind": "furnace",
    "tier": 5,
    "levelReq": 40,
    "enchantMax": 3,
    "branchTag": "",
    "skillName": "[高等元素炼化]",
    "icon": "/assets/panling/panling/textures/item/furnace5.png",
    "url": "/equipments/weapon/alchemist/furnace5.html",
    "stats": {
      "weaponBaseAtk": 17.5,
      "zfCooldownPct": 5
    }
  },
  {
    "id": "furnace6",
    "name": "混元神鼎",
    "job": "alchemist",
    "weaponKind": "furnace",
    "tier": 6,
    "levelReq": 50,
    "enchantMax": 3,
    "branchTag": "始源（阵法冷却 -10%）",
    "skillName": "[完美元素炼化]",
    "icon": "/assets/panling/panling/textures/item/furnace6.png",
    "url": "/equipments/weapon/alchemist/furnace6.html",
    "stats": {
      "weaponBaseAtk": 22,
      "zfCooldownPct": 10
    }
  },
  {
    "id": "dagger",
    "name": "防身短匕",
    "job": "all",
    "weaponKind": "dagger",
    "tier": 1,
    "levelReq": 0,
    "enchantMax": 0,
    "branchTag": "强力 I（近战击退力增加）",
    "skillName": "",
    "icon": "/assets/panling/items/derived/dagger.png",
    "url": "/equipments/weapon/dagger.html",
    "stats": {
      "weaponBaseAtk": 1,
      "attackSpeed": 4
    }
  }
];
