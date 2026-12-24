/** 仅向已知装备模板写入白名单字段。所有玩家文本在写入这些字段之后才序列化。 */
export const materials = [
  ["leather", "皮革"], ["chainmail", "锁链"], ["iron", "铁"], ["golden", "金"], ["diamond", "钻石"],
];
export const patterns = [
  ["sentry", "哨兵"], ["dune", "沙丘"], ["coast", "海岸"], ["wild", "荒野"], ["ward", "监守"],
  ["eye", "眼眸"], ["vex", "恼鬼"], ["tide", "潮汐"], ["snout", "猪鼻"], ["rib", "肋骨"],
  ["spire", "尖塔"], ["wayfinder", "向导"], ["shaper", "塑造"], ["silence", "幽静"],
  ["raiser", "牧民"], ["host", "雇主"],
];
export const inlays = [
  ["amethyst", "紫水晶"], ["diamond", "钻石"], ["gold", "金"], ["emerald", "绿宝石"],
  ["quartz", "石英"], ["iron", "铁"], ["copper", "铜"], ["lapis", "青金石"],
  ["redstone", "红石"], ["netherite", "下界合金"],
];
export const embellishments = [
  ["", "原版样式"], ["gold", "金色"], ["aqua", "水蓝"], ["light_purple", "粉紫"],
  ["green", "翠绿"], ["red", "朱红"], ["white", "白色"],
];
export function extras() {
  return {
    material: "", pattern: "", inlay: "amethyst", set: "", required: "",
    quality: "", accent: "", bold: false, bonuses: {} as Record<string, string>,
  };
}

const armorItem = /^\/give @s minecraft:(leather|chainmail|iron|golden|diamond)_(helmet|chestplate|leggings|boots)\{/;
type Extra = ReturnType<typeof extras>;
type Field = {
  id: string; title: string; unit: string; min: number; max: number;
  group?: string; key?: string; attribute?: string; operation?: number;
};
const attributes: Field[] = [
  { id: "health", title: "最大生命", unit: "", min: -10, max: 1000, attribute: "max_health" },
  { id: "armor", title: "护甲", unit: "", min: -30, max: 30, attribute: "armor" },
  { id: "tough", title: "护甲韧性", unit: "", min: -20, max: 20, attribute: "armor_toughness" },
  { id: "move", title: "移动速度", unit: "%", min: -90, max: 300, attribute: "movement_speed", operation: 1 },
  { id: "kb", title: "抗击退率", unit: "%", min: -100, max: 100, attribute: "knockback_resistance" },
  { id: "luck", title: "幸运值", unit: "", min: -100, max: 100, attribute: "luck" },
  { id: "haste", title: "近战攻速", unit: "%", min: -90, max: 500, attribute: "attack_speed", operation: 1, group: "multiply_base", key: "atk_sp" },
  { id: "power", title: "最终进攻", unit: "%", min: -90, max: 500, group: "multiply", key: "atk_pt" },
  { id: "cool", title: "速度力", unit: "%", min: -90, max: 100, group: "multiply_base", key: "speed_pc" },
  { id: "consume", title: "阵法不消耗率", unit: "%", min: 0, max: 100, group: "multiply_base", key: "consume_rc" },
  { id: "protection", title: "保护附魔", unit: "级", min: 0, max: 5, group: "base", key: "protection_level" },
  { id: "projectile", title: "弹射物保护", unit: "级", min: 0, max: 5, group: "base", key: "projectile_protection_level" },
];

export function extraOptions(raw: string, e: Extra, enchant: number) {
  const material = raw.match(armorItem)?.[1] ?? "";
  const active = raw.includes("act:0");
  const weapon = active && raw.includes("type:1");
  const furnace = raw.includes('id:"panling:furnace');
  const fields = attributes.filter(f => {
    if (f.id === "haste") return weapon && raw.includes("atk_sp:");
    if (f.id === "consume") return furnace;
    if (f.id === "protection") return material && active && enchant !== 1;
    if (f.id === "projectile") return material && active && enchant !== 3;
    if (f.group) return active || furnace;
    return active || furnace || raw.includes("AttributeModifiers:") || !material;
  });
  const set = raw.match(/\bset_bonus_id:([0-4])\b/)?.[1];
  const level = active && raw.includes("pl.lore.limit_lvl_") ? raw.match(/\blimit_lvl:(\d+)/)?.[1] : undefined;
  return { material, leather: (e.material || material) === "leather", fields, set, level };
}

export function cleanExtras(raw: string, input: Extra | undefined, enchant: number) {
  const e = extras();
  if (!input) return e;
  const opts = extraOptions(raw, e, enchant);
  if (opts.material) {
    if (materials.some(([k]) => k === input.material)) e.material = input.material;
    if (patterns.some(([k]) => k === input.pattern)) e.pattern = input.pattern;
    if (inlays.some(([k]) => k === input.inlay)) e.inlay = input.inlay;
  }
  if (opts.set && ["0","1","2","3","4"].includes(input.set)) e.set = input.set;
  if (opts.level && ["0","10","20","30","40","50"].includes(input.required)) e.required = input.required;
  if (embellishments.some(([k]) => k === input.accent)) e.accent = input.accent;
  if (typeof input.quality === "string") e.quality = input.quality.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 12);
  e.bold = input.bold === true;
  for (const f of opts.fields) {
    const value = input.bonuses?.[f.id];
    if (typeof value === "string" && /^-?\d{1,4}$/.test(value) && +value >= f.min && +value <= f.max) {
      e.bonuses[f.id] = String(+value);
    }
  }
  return e;
}

function addField(command: string, key: string, value: string) {
  return command.replace(/\} 1$/, () => "," + key + ":" + value + "} 1");
}

// PLattributes 为两层纯数字复合标签。保留原型已有的其他组和同名基础值。
function increasePL(command: string, group: string, key: string, amount: number) {
  const pl = /PLattributes:\{(?:\w+:\{[^{}]*\},?)*\}/;
  const part = new RegExp("\\b" + group + ":\\{([^{}]*)\\}");
  const entry = new RegExp("\\b" + key + ":(-?[\\d.]+)");
  const pair = key + ":" + amount;
  const value = group + ":{" + pair + "}";
  if (!command.includes("PLattributes:")) return addField(command, "PLattributes", "{" + value + "}");
  return command.replace(pl, block => {
    if (!part.test(block)) return block.slice(0, -1) + "," + value + "}";
    return block.replace(part, (_, body: string) => {
      const updated = entry.test(body)
        ? body.replace(entry, (_, n) => key + ":" + (Number(n) + amount))
        : body + (body ? "," : "") + pair;
      return group + ":{" + updated + "}";
    });
  });
}

export function applyExtras(raw: string, slot: string, e: Extra) {
  let command = raw;
  const lines: string[] = [];
  if (e.material) {
    command = command.replace(armorItem, (_, _material, part) => "/give @s minecraft:" + e.material + "_" + part + "{");
    if (e.material !== "leather") command = command.replace(/display:\{color:\d+,/, "display:{");
    else if (!command.includes("display:{color:")) command = command.replace("display:{", "display:{color:10511680,");
  }
  if (e.pattern) command = addField(command, "Trim", '{material:"minecraft:' + e.inlay + '",pattern:"minecraft:' + e.pattern + '"}');
  if (e.required) command = command.replace(/\blimit_lvl:\d+/, "limit_lvl:" + e.required)
    .replace(/pl\.lore\.limit_lvl_\d+/, "pl.lore.limit_lvl_" + e.required);

  const modifiers: string[] = [];
  const positions = slot === "weapon"
    ? raw.includes('id:"panling:furnace') ? ["mainhand", "offhand"] : ["mainhand"]
    : [slot];
  for (const [index, field] of attributes.entries()) {
    const n = Number(e.bonuses[field.id]);
    if (!n) continue;
    lines.push(field.title + " " + (n > 0 ? "+" : "") + n + field.unit);
    if (field.group && field.key) command = increasePL(command, field.group, field.key, n);
    if (!field.attribute) continue;
    for (const pos of positions) {
      const id = ["head", "chest", "legs", "feet", "mainhand", "offhand"].indexOf(pos) + 1;
      const amount = field.unit === "%" ? n / 100 : n;
      modifiers.push('{Slot:"' + pos + '",UUID:[I;202612,21,' + id + "," + (index + 1) +
        "],Operation:" + (field.operation ?? 0) + ',AttributeName:"minecraft:generic.' +
        field.attribute + '",Name:"plworkshop.' + field.id + '",Amount:' + amount + "d}");
    }
  }
  if (modifiers.length) {
    const key = command.includes("act:0") ? "attribute_to_enable" : "AttributeModifiers";
    const start = key + ":[";
    if (command.includes(start)) command = command.replace(start, start + modifiers.join(",") + (command.includes(start + "]") ? "" : ","));
    else command = addField(command, key, "[" + modifiers.join(",") + "]");
  }
  return { command, lines };
}
