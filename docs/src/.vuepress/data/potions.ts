/* Structured potion effect definitions verified from panlingdata & resource pack lang */

export type PotionEffectId =
  | "speed"
  | "slowness"
  | "haste"
  | "mining_fatigue"
  | "strength"
  | "instant_health"
  | "instant_damage"
  | "jump_boost"
  | "nausea"
  | "regeneration"
  | "resistance"
  | "fire_resistance"
  | "water_breathing"
  | "invisibility"
  | "blindness"
  | "night_vision"
  | "hunger"
  | "weakness"
  | "poison"
  | "wither"
  | "health_boost"
  | "absorption"
  | "saturation"
  | "glowing"
  | "levitation"
  | "luck"
  | "unluck"
  | "slow_falling"
  | "conduit_power"
  | "dolphins_grace";

export type EffectPolarity = "beneficial" | "harmful" | "neutral";

export interface EffectMeta {
  /** 盘灵中文名称 */
  name: string;
  /** 状态图标路径 */
  icon: string;
  /** 增益 / 减益 / 中性 */
  polarity: EffectPolarity;
  /** 是否属于原版瞬时效果（无倒计时条） */
  instant?: boolean;
  /** 等级是否影响效果（用于无等级差异的效果如夜视/防火等） */
  levelAgnostic?: boolean;
  /** 生成该等级与持续时间对应的具体说明 */
  describe: (level: number, durationTicks?: number) => string;
}

export interface PotionEffectEntry {
  /** Minecraft 效果键名 */
  id: PotionEffectId;
  /** Minecraft NBT Amplifier（0 对应 I 级） */
  amplifier: number;
  /** 持续时间（tick，20 tick = 1 秒）；瞬时效果可省略或为 1 */
  duration?: number;
  /** 自定义覆盖说明（如解毒丹、鹤顶丹等特殊机制） */
  detail?: string;
  advancedDetail?: string;
}

export type PotionUsage = "drink" | "splash";
export type PotionCategory = "normal" | "yao" | "fa" | "shu";

export interface PotionDef {
  id: string;
  name: string;
  url: string;
  icon: string;
  category: PotionCategory;
  /** 细分标签，如 常规丹药 / 初级[药] / 究极[法] */
  tier: string;
  /** 使用方式：饮用 / 喷溅投掷 */
  usage: PotionUsage;
  /** 职业限制，不填表示全职业可用 */
  jobLimit?: string;
  /** 药水液体颜色（来自 CustomPotionColor） */
  color: string;
  /** 游戏内是否带 HideFlags 隐藏原版药水词条 */
  hiddenTooltip?: boolean;
  /** 生效状态列表 */
  effects: PotionEffectEntry[];
  /** 额外说明 */
  note?: string;
}

const MOB_EFFECT_BASE = "/assets/panling/minecraft/textures/mob_effect";

function fmtNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, "");
}

function fmtHearts(hp: number): string {
  return `${fmtNum(hp)} 点（${fmtNum(hp / 2)}♥）`;
}

export const EFFECT_META: Record<PotionEffectId, EffectMeta> = {
  speed: {
    name: "迅捷",
    icon: `${MOB_EFFECT_BASE}/speed.png`,
    polarity: "beneficial",
    describe: (lvl) => `移动速度 +${lvl * 20}%`,
  },
  slowness: {
    name: "缓慢",
    icon: `${MOB_EFFECT_BASE}/slowness.png`,
    polarity: "harmful",
    describe: (lvl) => `移动速度 -${lvl * 15}%`,
  },
  haste: {
    name: "急迫",
    icon: `${MOB_EFFECT_BASE}/haste.png`,
    polarity: "beneficial",
    describe: (lvl) => `挖掘速度 +${lvl * 20}%，攻击速度 +${lvl * 10}%`,
  },
  mining_fatigue: {
    name: "坎水禁锢",
    icon: `${MOB_EFFECT_BASE}/mining_fatigue.png`,
    polarity: "harmful",
    describe: (lvl) => `大幅降低挖掘速度与攻击速度（-${lvl * 10}% 攻速）`,
  },
  strength: {
    name: "力量",
    icon: `${MOB_EFFECT_BASE}/strength.png`,
    polarity: "beneficial",
    describe: (lvl) => `近战攻击 & 箭矢强度 +${lvl * 20}%（盘灵机制）`,
  },
  instant_health: {
    name: "瞬间治疗",
    icon: `${MOB_EFFECT_BASE}/instant_health.png`,
    polarity: "beneficial",
    instant: true,
    describe: (lvl) => {
      const hp = 2 * Math.pow(2, lvl);
      return `立即回复 ${fmtHearts(hp)}生命值（对亡灵生物改为造成等量伤害）`;
    },
  },
  instant_damage: {
    name: "瞬间伤害",
    icon: `${MOB_EFFECT_BASE}/instant_damage.png`,
    polarity: "harmful",
    instant: true,
    describe: (lvl) => {
      if (lvl >= 15) {
        return "造成极高瞬间魔法伤害（对亡灵生物改为回复生命值）";
      }
      const dmg = 3 * Math.pow(2, lvl);
      return `立即造成 ${fmtHearts(dmg)}魔法伤害（对亡灵生物改为回复等量生命值）`;
    },
  },
  jump_boost: {
    name: "跳跃提升",
    icon: `${MOB_EFFECT_BASE}/jump_boost.png`,
    polarity: "beneficial",
    describe: (lvl) => {
      const approxHeight = lvl === 1 ? "约 1.8 格" : lvl === 2 ? "约 2.5 格" : `提高 ${lvl} 阶`;
      return `跳跃高度提升（${approxHeight}），并减免 ${lvl} 点摔落伤害`;
    },
  },
  nausea: {
    name: "反胃",
    icon: `${MOB_EFFECT_BASE}/nausea.png`,
    polarity: "harmful",
    levelAgnostic: true,
    describe: () => "视野剧烈扭曲晃动（视觉干扰）",
  },
  regeneration: {
    name: "生命恢复",
    icon: `${MOB_EFFECT_BASE}/regeneration.png`,
    polarity: "beneficial",
    describe: (lvl, dur) => {
      const intervalTicks = Math.max(1, 50 >> (lvl - 1));
      const intervalSec = intervalTicks / 20;
      const rateStr = `每 ${Number(intervalSec.toFixed(2))} 秒回复 1 点生命`;
      if (dur && dur > 1) {
        const total = Math.floor(dur / intervalTicks);
        if (total > 0) {
          return `${rateStr}，满时长共约回复 ${fmtHearts(total)}`;
        }
      }
      return rateStr;
    },
  },
  resistance: {
    name: "抗性提升",
    icon: `${MOB_EFFECT_BASE}/resistance.png`,
    polarity: "beneficial",
    describe: (lvl) => `受到的伤害减少 ${Math.min(100, lvl * 20)}%`,
  },
  fire_resistance: {
    name: "防火",
    icon: `${MOB_EFFECT_BASE}/fire_resistance.png`,
    polarity: "beneficial",
    levelAgnostic: true,
    describe: () => "免疫火焰、岩浆等火焰类型伤害",
  },
  water_breathing: {
    name: "水下呼吸",
    icon: `${MOB_EFFECT_BASE}/water_breathing.png`,
    polarity: "beneficial",
    levelAgnostic: true,
    describe: () => "水下不会消耗氧气值，并略微改善水下视野",
  },
  invisibility: {
    name: "隐身",
    icon: `${MOB_EFFECT_BASE}/invisibility.png`,
    polarity: "beneficial",
    levelAgnostic: true,
    describe: () => "隐藏角色模型并缩小怪物侦测距离",
  },
  blindness: {
    name: "失明",
    icon: `${MOB_EFFECT_BASE}/blindness.png`,
    polarity: "harmful",
    levelAgnostic: true,
    describe: () => "大幅缩小视野范围，无法疾跑与暴击",
  },
  night_vision: {
    name: "夜视",
    icon: `${MOB_EFFECT_BASE}/night_vision.png`,
    polarity: "beneficial",
    levelAgnostic: true,
    describe: () => "大幅提升黑暗与水下环境的视野亮度",
  },
  hunger: {
    name: "饥饿",
    icon: `${MOB_EFFECT_BASE}/hunger.png`,
    polarity: "harmful",
    describe: (lvl) => `加快饱食度消耗速率（每秒 +${(0.005 * lvl * 20).toFixed(2)} 消耗度）`,
  },
  weakness: {
    name: "虚弱",
    icon: `${MOB_EFFECT_BASE}/weakness.png`,
    polarity: "harmful",
    describe: (lvl) => `近战攻击 & 箭矢强度 -${lvl * 25}%（盘灵机制）`,
  },
  poison: {
    name: "中毒",
    icon: `${MOB_EFFECT_BASE}/poison.png`,
    polarity: "harmful",
    describe: (lvl) => {
      const intervalTicks = Math.max(1, 25 >> (lvl - 1));
      return `每 ${Number((intervalTicks / 20).toFixed(2))} 秒扣减 1 点生命（最低降至 1 点）`;
    },
  },
  wither: {
    name: "瘴气",
    icon: `${MOB_EFFECT_BASE}/wither.png`,
    polarity: "harmful",
    describe: (lvl) => {
      const intervalTicks = Math.max(1, 40 >> (lvl - 1));
      return `每 ${Number((intervalTicks / 20).toFixed(2))} 秒扣减 1 点生命（可致死）`;
    },
  },
  health_boost: {
    name: "生命提升",
    icon: `${MOB_EFFECT_BASE}/health_boost.png`,
    polarity: "beneficial",
    describe: (lvl) => `最大生命值上限 +${fmtHearts(lvl * 4)}`,
  },
  absorption: {
    name: "伤害吸收",
    icon: `${MOB_EFFECT_BASE}/absorption.png`,
    polarity: "beneficial",
    describe: (lvl) => `获得 ${fmtHearts(lvl * 4)}额外护盾（护盾归零时自动结束）`,
  },
  saturation: {
    name: "饱和",
    icon: `${MOB_EFFECT_BASE}/saturation.png`,
    polarity: "beneficial",
    instant: true,
    describe: (lvl, dur) => {
      const ticks = Math.max(1, dur ?? 1);
      const hunger = lvl * ticks;
      const sat = lvl * 2 * ticks;
      return `立即恢复 ${hunger} 点饱食度与 ${sat} 点饱和度`;
    },
  },
  glowing: {
    name: "发光",
    icon: `${MOB_EFFECT_BASE}/glowing.png`,
    polarity: "neutral",
    levelAgnostic: true,
    describe: () => "轮廓高亮显示，可穿透方块观察位置",
  },
  levitation: {
    name: "飘浮",
    icon: `${MOB_EFFECT_BASE}/levitation.png`,
    polarity: "harmful",
    describe: (lvl) => `使目标以每秒约 ${(0.9 * lvl).toFixed(1)} 格的速度向上漂浮`,
  },
  luck: {
    name: "抵抗毒素",
    icon: `${MOB_EFFECT_BASE}/luck.png`,
    polarity: "beneficial",
    describe: (lvl) => {
      if (lvl >= 3) return "清除中毒、瘴气（凋零）、缓慢、虚弱与饥饿效果（盘灵抗毒机制）";
      if (lvl === 2) return "清除中毒与瘴气（凋零）效果（盘灵抗毒机制）";
      return "清除中毒效果（盘灵抗毒机制）";
    },
  },
  unluck: {
    name: "背负真相",
    icon: `${MOB_EFFECT_BASE}/unluck.png`,
    polarity: "harmful",
    levelAgnostic: true,
    describe: () => "隐藏主线剧情专属标记状态",
  },
  slow_falling: {
    name: "羽落",
    icon: `${MOB_EFFECT_BASE}/slow_falling.png`,
    polarity: "beneficial",
    levelAgnostic: true,
    describe: () => "减缓下落速度并完全免疫摔落伤害",
  },
  conduit_power: {
    name: "洛神祝福",
    icon: `${MOB_EFFECT_BASE}/conduit_power.png`,
    polarity: "beneficial",
    levelAgnostic: true,
    describe: () => "水下呼吸、水下夜视，并提升水下挖掘速度",
  },
  dolphins_grace: {
    name: "飞鱼",
    icon: `${MOB_EFFECT_BASE}/dolphins_grace.png`,
    polarity: "beneficial",
    levelAgnostic: true,
    describe: () => "大幅提升水下游泳速度",
  },
};

const POTION_LIST: PotionDef[] = [
  // ==================== 常规丹药 ====================
  {
    id: "td0",
    name: "解毒丹",
    url: "/items/function/potion/td0.html",
    icon: "/assets/panling/items/derived/td0.png",
    category: "normal",
    tier: "常规丹药",
    usage: "drink",
    color: "#4e9331",
    effects: [
      {
        id: "luck",
        amplifier: 1,
        duration: 1,
        detail: "瞬时生效，清除身上的中毒与瘴气（凋零）效果（盘灵抗毒机制）",
      },
    ],
  },
  {
    id: "td1",
    name: "一般疗伤丹",
    url: "/items/function/potion/td1.html",
    icon: "/assets/panling/items/derived/td1.png",
    category: "normal",
    tier: "常规丹药",
    usage: "drink",
    color: "#f82423",
    effects: [{ id: "instant_health", amplifier: 1 }],
  },
  {
    id: "td2",
    name: "中级疗愈丹",
    url: "/items/function/potion/td2.html",
    icon: "/assets/panling/items/derived/td2.png",
    category: "normal",
    tier: "常规丹药",
    usage: "drink",
    color: "#f82423",
    effects: [
      { id: "instant_health", amplifier: 2 },
      { id: "regeneration", amplifier: 0, duration: 600 },
      { id: "absorption", amplifier: 1, duration: 18000 },
    ],
  },
  {
    id: "td3",
    name: "高级痊愈丹",
    url: "/items/function/potion/td3.html",
    icon: "/assets/panling/items/derived/td3.png",
    category: "normal",
    tier: "常规丹药",
    usage: "drink",
    color: "#f82423",
    effects: [
      { id: "instant_health", amplifier: 3 },
      { id: "regeneration", amplifier: 1, duration: 600 },
      { id: "absorption", amplifier: 1, duration: 36000 },
    ],
  },
  {
    id: "td4",
    name: "山神的祝福",
    url: "/items/function/potion/td4.html",
    icon: "/assets/panling/items/derived/td4.png",
    category: "normal",
    tier: "特殊丹药",
    usage: "drink",
    color: "#f82423",
    effects: [{ id: "regeneration", amplifier: 1, duration: 36000 }],
  },
  {
    id: "example_potion",
    name: "逢木回春露（训练用）",
    url: "/items/function/potion/example_potion.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "normal",
    tier: "训练用",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#f82423",
    effects: [
      { id: "instant_health", amplifier: 1 },
      { id: "regeneration", amplifier: 1, duration: 100 },
    ],
    note: "炼丹师职业训练场试炼用喷溅药剂，实际药效与「逢木回春露(初级[法])」一致。",
  },
  {
    id: "potionfornew",
    name: "新手疗愈丹",
    url: "/items/function/potion/potionfornew.html",
    icon: "/assets/panling/items/derived/potionfornew.png",
    category: "normal",
    tier: "新手丹药",
    usage: "drink",
    color: "#ff0000",
    effects: [{ id: "instant_health", amplifier: 0 }],
  },
  {
    id: "southm1",
    name: "抵抗岩浆的试验丹药",
    url: "/items/function/potion/southm1.html",
    icon: "/assets/panling/items/derived/potion_d9c043.png",
    category: "normal",
    tier: "任务丹药",
    usage: "drink",
    color: "#d9c043",
    effects: [{ id: "fire_resistance", amplifier: 0, duration: 1200 }],
  },
  {
    id: "killpotion",
    name: "剧毒-鹤顶丹",
    url: "/items/function/potion/killpotion.html",
    icon: "/assets/panling/items/derived/killpotion.png",
    category: "normal",
    tier: "特殊丹药",
    usage: "drink",
    color: "#430a09",
    effects: [
      {
        id: "instant_damage",
        amplifier: 19,
        duration: 20,
        detail: "造成极高的瞬间魔法伤害，饮用后立即死亡。",
        advancedDetail: "极高瞬间魔法伤害，且饮用同时触发数据包强制致死（/kill）",
      },
    ],
    note: "卡点自救专用：饮用后必然死亡，无视抗性提升与伤害吸收护盾。",
  },

  // ==================== 炼丹师配方：[药] 饮用 ====================
  {
    id: "yd1",
    name: "万灵丹-速(初级[药])",
    url: "/items/function/potion/yd1.html",
    icon: "/assets/panling/items/derived/potion_22ff4c.png",
    category: "yao",
    tier: "初级[药]",
    usage: "drink",
    color: "#22ff4c",
    effects: [
      { id: "speed", amplifier: 0, duration: 12000 },
      { id: "night_vision", amplifier: 0, duration: 12000 },
    ],
  },
  {
    id: "yd2",
    name: "洛神丹(初级[药])",
    url: "/items/function/potion/yd2.html",
    icon: "/assets/panling/items/derived/potion_1f1fa1.png",
    category: "yao",
    tier: "初级[药]",
    usage: "drink",
    color: "#1f1fa1",
    effects: [
      { id: "conduit_power", amplifier: 0, duration: 12000 },
      { id: "dolphins_grace", amplifier: 0, duration: 12000 },
    ],
  },
  {
    id: "yd31",
    name: "混元一气丹(初级[药])",
    url: "/items/function/potion/yd31.html",
    icon: "/assets/panling/items/derived/potion_d9c043.png",
    category: "yao",
    tier: "初级[药]",
    usage: "drink",
    color: "#d9c043",
    effects: [
      { id: "resistance", amplifier: 0, duration: 18000 },
      { id: "fire_resistance", amplifier: 0, duration: 18000 },
      { id: "absorption", amplifier: 0, duration: 18000 },
    ],
  },
  {
    id: "yd32",
    name: "混元一气丹(中级[药])",
    url: "/items/function/potion/yd32.html",
    icon: "/assets/panling/items/derived/potion_d9c043.png",
    category: "yao",
    tier: "中级[药]",
    usage: "drink",
    color: "#d9c043",
    effects: [
      { id: "resistance", amplifier: 0, duration: 24000 },
      { id: "fire_resistance", amplifier: 0, duration: 24000 },
      { id: "absorption", amplifier: 0, duration: 24000 },
    ],
  },
  {
    id: "yd33",
    name: "混元一气丹(高级[药])",
    url: "/items/function/potion/yd33.html",
    icon: "/assets/panling/items/derived/potion_d9c043.png",
    category: "yao",
    tier: "高级[药]",
    usage: "drink",
    color: "#d9c043",
    effects: [
      { id: "resistance", amplifier: 0, duration: 30000 },
      { id: "fire_resistance", amplifier: 0, duration: 30000 },
      { id: "absorption", amplifier: 0, duration: 30000 },
    ],
  },
  {
    id: "yd41",
    name: "辟谷丹(初级[药])",
    url: "/items/function/potion/yd41.html",
    icon: "/assets/panling/items/derived/potion_f82423.png",
    category: "yao",
    tier: "初级[药]",
    usage: "drink",
    color: "#f82423",
    effects: [
      { id: "regeneration", amplifier: 0, duration: 1200 },
      { id: "saturation", amplifier: 1, duration: 1 },
    ],
  },
  {
    id: "yd42",
    name: "辟谷丹(中级[药])",
    url: "/items/function/potion/yd42.html",
    icon: "/assets/panling/items/derived/potion_f82423.png",
    category: "yao",
    tier: "中级[药]",
    usage: "drink",
    color: "#f82423",
    effects: [
      { id: "regeneration", amplifier: 1, duration: 1200 },
      { id: "saturation", amplifier: 5, duration: 1 },
    ],
  },
  {
    id: "yd43",
    name: "辟谷丹(高级[药])",
    url: "/items/function/potion/yd43.html",
    icon: "/assets/panling/items/derived/potion_f82423.png",
    category: "yao",
    tier: "高级[药]",
    usage: "drink",
    color: "#f82423",
    effects: [
      { id: "regeneration", amplifier: 1, duration: 1200 },
      { id: "saturation", amplifier: 9, duration: 1 },
    ],
  },
  {
    id: "yd51",
    name: "巨力丸(初级[药])",
    url: "/items/function/potion/yd51.html",
    icon: "/assets/panling/items/derived/potion_932423.png",
    category: "yao",
    tier: "初级[药]",
    usage: "drink",
    color: "#932423",
    effects: [{ id: "strength", amplifier: 0, duration: 6000 }],
  },
  {
    id: "yd52",
    name: "巨力丸(中级[药])",
    url: "/items/function/potion/yd52.html",
    icon: "/assets/panling/items/derived/potion_932423.png",
    category: "yao",
    tier: "中级[药]",
    usage: "drink",
    color: "#932423",
    effects: [{ id: "strength", amplifier: 1, duration: 6000 }],
  },
  {
    id: "yd53",
    name: "巨力丸(高级[药])",
    url: "/items/function/potion/yd53.html",
    icon: "/assets/panling/items/derived/potion_932423.png",
    category: "yao",
    tier: "高级[药]",
    usage: "drink",
    color: "#932423",
    effects: [{ id: "strength", amplifier: 2, duration: 6000 }],
  },
  {
    id: "yd61",
    name: "玄甲丹(初级[药])",
    url: "/items/function/potion/yd61.html",
    icon: "/assets/panling/items/derived/potion_99453a.png",
    category: "yao",
    tier: "初级[药]",
    usage: "drink",
    color: "#99453a",
    effects: [
      { id: "resistance", amplifier: 1, duration: 600 },
      { id: "absorption", amplifier: 1, duration: 18000 },
      { id: "slowness", amplifier: 0, duration: 600 },
    ],
  },
  {
    id: "yd62",
    name: "玄甲丹(中级[药])",
    url: "/items/function/potion/yd62.html",
    icon: "/assets/panling/items/derived/potion_99453a.png",
    category: "yao",
    tier: "中级[药]",
    usage: "drink",
    color: "#99453a",
    effects: [
      { id: "resistance", amplifier: 2, duration: 600 },
      { id: "absorption", amplifier: 2, duration: 18000 },
      { id: "slowness", amplifier: 1, duration: 600 },
    ],
  },
  {
    id: "yd63",
    name: "玄甲丹(高级[药])",
    url: "/items/function/potion/yd63.html",
    icon: "/assets/panling/items/derived/potion_99453a.png",
    category: "yao",
    tier: "高级[药]",
    usage: "drink",
    color: "#99453a",
    effects: [
      { id: "resistance", amplifier: 3, duration: 600 },
      { id: "absorption", amplifier: 3, duration: 18000 },
      { id: "slowness", amplifier: 2, duration: 600 },
    ],
  },
  {
    id: "yd7",
    name: "万灵丹-跃(初级[药])",
    url: "/items/function/potion/yd7.html",
    icon: "/assets/panling/items/derived/potion_22ff4c.png",
    category: "yao",
    tier: "初级[药]",
    usage: "drink",
    color: "#22ff4c",
    effects: [
      { id: "jump_boost", amplifier: 1, duration: 12000 },
      { id: "slow_falling", amplifier: 0, duration: 12000 },
    ],
  },

  // ==================== 炼丹师配方：[法] 辅助喷溅 ====================
  {
    id: "fd11",
    name: "逢木回春露(初级[法])",
    url: "/items/function/potion/fd11.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "初级[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#f82423",
    effects: [
      { id: "instant_health", amplifier: 1 },
      { id: "regeneration", amplifier: 1, duration: 100 },
    ],
  },
  {
    id: "fd12",
    name: "逢木回春露(中级[法])",
    url: "/items/function/potion/fd12.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "中级[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#f82423",
    effects: [
      { id: "instant_health", amplifier: 2 },
      { id: "regeneration", amplifier: 2, duration: 100 },
    ],
  },
  {
    id: "fd13",
    name: "逢木回春露(高级[法])",
    url: "/items/function/potion/fd13.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "高级[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#f82423",
    effects: [
      { id: "instant_health", amplifier: 3 },
      { id: "regeneration", amplifier: 3, duration: 200 },
    ],
  },
  {
    id: "fd21",
    name: "天神护体(初级[法])",
    url: "/items/function/potion/fd21.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "初级[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#932423",
    effects: [
      { id: "absorption", amplifier: 1, duration: 12000 },
      { id: "strength", amplifier: 0, duration: 6000 },
    ],
  },
  {
    id: "fd22",
    name: "天神护体(中级[法])",
    url: "/items/function/potion/fd22.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "中级[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#932423",
    effects: [
      { id: "absorption", amplifier: 2, duration: 12000 },
      { id: "strength", amplifier: 1, duration: 6000 },
    ],
  },
  {
    id: "fd23",
    name: "天神护体(高级[法])",
    url: "/items/function/potion/fd23.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "高级[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#932423",
    effects: [
      { id: "absorption", amplifier: 3, duration: 12000 },
      { id: "strength", amplifier: 2, duration: 6000 },
    ],
  },
  {
    id: "fd31",
    name: "九转还魂香(初级[法])",
    url: "/items/function/potion/fd31.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "初级[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#551d4a",
    effects: [
      { id: "health_boost", amplifier: 0, duration: 12000 },
      { id: "regeneration", amplifier: 0, duration: 12000 },
      { id: "weakness", amplifier: 0, duration: 200 },
      { id: "nausea", amplifier: 0, duration: 200 },
    ],
  },
  {
    id: "fd32",
    name: "九转还魂香(中级[法])",
    url: "/items/function/potion/fd32.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "中级[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#551d4a",
    effects: [
      { id: "health_boost", amplifier: 1, duration: 12000 },
      { id: "regeneration", amplifier: 1, duration: 12000 },
      { id: "weakness", amplifier: 0, duration: 200 },
      { id: "nausea", amplifier: 0, duration: 200 },
    ],
  },
  {
    id: "fd33",
    name: "九转还魂香(高级[法])",
    url: "/items/function/potion/fd33.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "高级[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#551d4a",
    effects: [
      { id: "health_boost", amplifier: 2, duration: 18000 },
      { id: "regeneration", amplifier: 1, duration: 18000 },
      { id: "weakness", amplifier: 0, duration: 200 },
      { id: "nausea", amplifier: 0, duration: 200 },
    ],
  },
  {
    id: "fd4",
    name: "起死回生泉(究极[法])",
    url: "/items/function/potion/fd4.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "fa",
    tier: "究极[法]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#e49a3a",
    hiddenTooltip: true,
    effects: [
      { id: "instant_health", amplifier: 4 },
      { id: "regeneration", amplifier: 4, duration: 100 },
    ],
  },

  // ==================== 炼丹师配方：[术] 攻击喷溅 ====================
  {
    id: "sd11",
    name: "封喉(初级[术])",
    url: "/items/function/potion/sd11.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "shu",
    tier: "初级[术]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#430a09",
    effects: [{ id: "instant_damage", amplifier: 1 }],
  },
  {
    id: "sd12",
    name: "封喉(中级[术])",
    url: "/items/function/potion/sd12.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "shu",
    tier: "中级[术]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#430a09",
    effects: [{ id: "instant_damage", amplifier: 3 }],
  },
  {
    id: "sd13",
    name: "封喉(高级[术])",
    url: "/items/function/potion/sd13.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "shu",
    tier: "高级[术]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#430a09",
    effects: [{ id: "instant_damage", amplifier: 5 }],
  },
  {
    id: "sd2",
    name: "见血封喉(究极[术])",
    url: "/items/function/potion/sd2.html",
    icon: "/assets/panling/items/derived/splash_potion.webp",
    category: "shu",
    tier: "究极[术]",
    usage: "splash",
    jobLimit: "炼丹师 [丹]",
    color: "#e49a3a",
    hiddenTooltip: true,
    effects: [{ id: "instant_damage", amplifier: 6 }],
  },
];

export const POTION_ORDER: string[] = POTION_LIST.map((p) => p.id);

export const POTIONS: Record<string, PotionDef> = Object.fromEntries(
  POTION_LIST.map((p) => [p.id, p]),
);

export const POTION_CATEGORY_LABELS: Record<PotionCategory, string> = {
  normal: "常规丹药",
  yao: "炼丹 · [药] 饮用",
  fa: "炼丹 · [法] 辅助",
  shu: "炼丹 · [术] 攻击",
};
