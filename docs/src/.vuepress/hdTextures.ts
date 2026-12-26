import animations from "./data/animatedTextures.json" with { type: "json" };

// 保留原始 PNG 路径作为交易、存档与模型索引的键，只在预览时替换帧图。
const previews = new Map<string, string>(Object.entries(animations).map(([source, target]) =>
  [`/assets/panling/${source}`, `/assets/panling/${target}`] as const,
));

export function texturePreview(src: string) {
  return previews.get(src) ?? src;
}

// 按完整站内路径匹配。不同等级共用同一张原图时，只需保存一份重绘图。
const textures = new Map<string, string>();
const minecraft = "minecraft/textures/item";
const panling = "panling/textures/item";

function add(folder: string, names: string[], shared?: string) {
  for (const name of names) {
    textures.set(`/assets/panling/${folder}/${name}.png`, `/assets/panling/items/hd/${shared ?? name}.png`);
  }
}

for (const material of ["iron", "golden", "chainmail", "diamond"]) {
  add(minecraft, ["helmet", "chestplate", "leggings", "boots"].map(slot => `${material}_${slot}`));
}
add(minecraft, ["bow"]);
add(panling, ["bow2", "bow3", "bow4", "bow5", "bow6"], "bow");
add(panling, ["crossbow2", "crossbow3", "crossbow4", "crossbow5"], "crossbow2");
add(panling, ["ldl", "furnace4", "furnace5", "furnace6"], "ldl");
add(minecraft, ["honey_bottle", "pufferfish"], "honey_bottle");
add(panling, ["sword1", "sword2", "sword3", "sword4", "axe2", "axe3", "axe4", "arrowpack", "money1"]);
add("items/derived", ["dagger", "witherskull"]);
// 时装只切换物品图标，3D 佩戴预览继续使用原版头颅和皮甲贴图。
add("items/derived", ["honor_head3", "leather_helmet_brown", "honor_head5"]);
add(minecraft, [
  "feather", "fishing_rod", "firework_rocket", "glistering_melon_slice", "bread", "pumpkin_pie",
  "snowball", "enchanted_book", "brick", "blaze_powder", "green_dye", "purple_dye", "lapis_lazuli",
  "red_dye", "cocoa_beans",
  "black_dye", "magenta_dye", "melon_slice", "baked_potato", "cooked_cod", "mushroom_stew",
  "dye_powder_orange", "poisonous_potato", "gold_nugget", "gold_ingot",
  "emerald", "bone", "string", "blaze_rod", "magma_cream",
  "coal", "quartz", "clay_ball", "cod", "tropical_fish", "rabbit", "cooked_rabbit",
  "glowstone_dust", "leather", "rabbit_hide", "rabbit_stew", "bamboo", "potato", "spider_eye", "nether_star",
]);

const leatherSets = ["warrior", "archer", "alchemist", "qianlian", "yuzhu", "white"];
for (const set of leatherSets) {
  add("items/derived", ["helmet", "chestplate", "leggings"].map(slot => `leather_${slot}_${set}`));
}
// 三个职业、千炼、雨竹和初心者的靴子共用同一张原图。
add("items/derived", leatherSets.map(name => `leather_boots_${name}`), "leather_boots_warrior");

// 站内其他目录下与上述原图内容相同的物品和种族证明。
add("minecraft/textures/block", ["tripwire_hook"], "black_dye");
add(minecraft, ["rotten_flesh"], "emerald");
add("certificate", ["ren"], "cocoa_beans");
add("certificate", ["shen"], "green_dye");
add("certificate", ["xian"], "lapis_lazuli");
add("certificate", ["yao"], "purple_dye");
add("certificate", ["zhan"], "red_dye");
add(minecraft, ["golden_axe"], "axe4");
add(minecraft, ["crossbow_standby"], "crossbow2");
add(minecraft, ["totem_of_undying"], "green_dye");
add(panling, ["ren_test"], "cocoa_beans");
add(panling, ["zhan_test"], "red_dye");

export function hdTexture(src: string) {
  return textures.get(src);
}
