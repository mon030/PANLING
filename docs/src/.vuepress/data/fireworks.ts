export type FireworkShapeType = 0 | 1 | 2 | 3 | 4;

export interface FireworkExplosionDef {
  /** 0: 小型球状, 1: 大型球状, 2: 星形, 3: 苦力怕形, 4: 爆裂 */
  type: FireworkShapeType;
  /** 初始粒子颜色 (#RRGGBB) */
  colors: string[];
  /** 后半程淡化目标颜色 (#RRGGBB) */
  fadeColors?: string[];
  /** 是否开启拖尾 (Trail) */
  trail: boolean;
  /** 是否开启闪烁 (Flicker) */
  flicker: boolean;
}

export interface FireworkPreset {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  flight: number;
  explosions: FireworkExplosionDef[];
  note?: string;
}

export const FIREWORK_SHAPE_LABELS: Record<FireworkShapeType, string> = {
  0: "小型球状",
  1: "大型球状",
  2: "星形",
  3: "苦力怕形",
  4: "爆裂",
};

/**
 * 盘灵古域 6 款烟花原版 NBT 定义
 * 数据真相源：panlingdata/pld/loot_tables/items/firework_*.json
 * 中文名真相源：assets/panling/lang/zh_cn.json
 */
export const FIREWORK_PRESETS: Record<string, FireworkPreset> = {
  firework_all: {
    id: "firework_all",
    name: "七色宝莲",
    subtitle: "七层彩虹连绽",
    url: "/items/function/firework/firework_all.html",
    flight: 1,
    explosions: [
      { type: 1, colors: ["#FF0000"], trail: false, flicker: false },
      { type: 0, colors: ["#FF8000"], trail: false, flicker: true },
      { type: 0, colors: ["#FFFF00"], trail: false, flicker: true },
      { type: 0, colors: ["#00FF00"], trail: false, flicker: true },
      { type: 0, colors: ["#000080"], trail: false, flicker: true },
      { type: 0, colors: ["#00FFFF"], trail: false, flicker: true },
      { type: 1, colors: ["#800080"], trail: false, flicker: false },
    ],
  },
  firework_ren: {
    id: "firework_ren",
    name: "人族烟花",
    subtitle: "大地棕 · 纯白 · 玄黑",
    url: "/items/function/firework/firework_ren.html",
    flight: 1,
    explosions: [
      { type: 1, colors: ["#815428"], trail: false, flicker: false },
      { type: 0, colors: ["#FFFFFF"], fadeColors: ["#FFFFFF"], trail: true, flicker: false },
      { type: 0, colors: ["#000000"], fadeColors: ["#000000"], trail: true, flicker: true },
    ],
  },
  firework_shen: {
    id: "firework_shen",
    name: "神族灵气",
    subtitle: "淡金 · 灵青 · 橙金星芒",
    url: "/items/function/firework/firework_shen.html",
    flight: 1,
    explosions: [
      { type: 1, colors: ["#FFFF66"], trail: false, flicker: false },
      { type: 0, colors: ["#00FFFF"], fadeColors: ["#FFFFFF"], trail: true, flicker: false },
      { type: 2, colors: ["#FF8000"], fadeColors: ["#FF8000"], trail: true, flicker: true },
    ],
  },
  firework_xian: {
    id: "firework_xian",
    name: "仙族真火",
    subtitle: "紫霞 · 冰青星芒 · 明黄",
    url: "/items/function/firework/firework_xian.html",
    flight: 1,
    explosions: [
      { type: 1, colors: ["#DB24FF"], fadeColors: ["#FFFFFF"], trail: false, flicker: false },
      { type: 2, colors: ["#90F1FF"], trail: true, flicker: false },
      { type: 0, colors: ["#FFFF00"], fadeColors: ["#FFFFFF"], trail: true, flicker: false },
    ],
  },
  firework_yao: {
    id: "firework_yao",
    name: "妖族魅火",
    subtitle: "魅紫 · 淡黄星芒 · 森绿",
    url: "/items/function/firework/firework_yao.html",
    flight: 1,
    explosions: [
      { type: 1, colors: ["#ED4EF8"], fadeColors: ["#FFFFFF"], trail: false, flicker: false },
      { type: 2, colors: ["#FFFF86"], fadeColors: ["#FFFFFF"], trail: false, flicker: false },
      { type: 0, colors: ["#80FF00"], fadeColors: ["#FFFFFF"], trail: true, flicker: false },
    ],
  },
  firework_zhan: {
    id: "firework_zhan",
    name: "战神狼烟",
    subtitle: "玄黑与血红交错星火",
    url: "/items/function/firework/firework_zhan.html",
    flight: 1,
    explosions: [
      { type: 1, colors: ["#000000"], fadeColors: ["#FF0000"], trail: false, flicker: false },
      { type: 2, colors: ["#FF0000"], fadeColors: ["#000000"], trail: true, flicker: false },
      { type: 0, colors: ["#000000"], fadeColors: ["#FF0000"], trail: true, flicker: false },
    ],
  },
};

export const FIREWORK_ORDER: string[] = [
  "firework_all",
  "firework_ren",
  "firework_shen",
  "firework_xian",
  "firework_yao",
  "firework_zhan",
];
