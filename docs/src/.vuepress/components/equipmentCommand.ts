// 只有支持自定义的物品才需要加载配装规则和额外的成品堆栈。
export async function loadEquipmentData() {
  const [catalog, { default: stacks }] = await Promise.all([
    import("../data/equipments.js"),
    import("../data/equipmentCommands.json"),
  ]);
  return { catalog, stacks };
}

interface Variant {
  command: string;
  source: string;
  model?: number;
}

export interface EquipmentData {
  catalog: typeof import("../data/equipments.js");
  stacks: {
    awakened: Record<string, Variant[]>;
    forged: Record<string, Variant>;
    honorLore: Record<string, string[]>;
    modifiers: Record<string, string>;
    enchantments: Record<string, string>;
  };
}

export function canCustomize(command: string) {
  return command.startsWith("/give @s minecraft:") &&
    /\b(?:canenchant:[1-3]|enhance_lvl_max:[1-4]|awake:0|enchanted:0)\b/.test(command);
}

export function defaultSettings() {
  return { forged: true, awake: 0, enchant: 0, level: 1, prefix: "", traits: [] as number[] };
}

type Settings = ReturnType<typeof defaultSettings>;

// 数字对应附灵石的 enchant_id。武器和防具各自编号。
const enchantIds = {
  blade: 1, bow: 2, speed: 3, knockback: 4, alchemy: 5,
  defense: 1, fire_armor: 2, arrow_defense: 3,
};

export function equipmentOptions(id: string, base: Variant, settings: Settings, data: EquipmentData, free = false) {
  const { catalog, stacks } = data;
  const forged = stacks.forged[id];
  const stages = forged && settings.forged ? undefined : stacks.awakened[id];
  const variant = (stages ? stages[settings.awake - 1] : forged) ?? base;
  const { command } = variant;
  const nativeLevel = Number(command.match(/\bcanenchant:(\d+)/)?.[1] ?? 0);
  const slots = Number(command.match(/\benhance_lvl_max:(\d+)/)?.[1] ?? 0);
  const weapon = catalog.WEAPON_ITEMS.find((item) => item.id === id);
  // 丹炉使用与阶级匹配的双手属性模板，其他装备由 equipment_lock 读取附灵等级。
  const maxLevel = free && weapon?.weaponKind !== "furnace" && /\btype:[12]\b/.test(command)
    && command.includes("pl.enchant.canenchant") ? 3 : nativeLevel;
  const enchants = weapon
    ? catalog.WEAPON_ENCHANTS.filter((entry) =>
      entry.recommendedJobs.includes("all") || entry.recommendedJobs.includes(weapon.job))
    : catalog.ARMOR_ENCHANTS;
  const honor = command.includes('id:"panling:honor_head"');
  const legend = base.source.includes("/dzlegend/slot/");
  const traits = Array.from({ length: slots }, (_, slot) =>
    catalog.WEAPON_ENHANCES.filter((entry) => catalog.isWeaponEnhanceEligible(entry, weapon, slot)));

  return {
    variant, stages, forged, weapon, maxLevel, traits, honor,
    enchants: maxLevel ? enchants.map((entry) => ({ ...entry, number: enchantIds[entry.id] })) : [],
    prefixes: honor ? catalog.HONOR_PREFIXES : legend ? catalog.LEGEND_PREFIXES : [],
  };
}

const translate = (key: string) => JSON.stringify({ translate: key });
const lore = (key: string) => `'${translate(key)}'`;

export function customizeEquipment(
  options: ReturnType<typeof equipmentOptions>, settings: Settings, { stacks }: EquipmentData,
): string {
  const { variant, weapon, prefixes, honor, maxLevel, enchants, traits } = options;
  let text = variant.command;
  const fields: string[] = [];
  const prefix = prefixes.find((entry) => entry.id === settings.prefix);
  if (prefix) {
    const number = Number(prefix.id.at(-1));
    const name = translate("pl.item.name." + prefix.id);
    if (honor) {
      return text.replace("enchanted:0", "enchanted:" + number)
        .replace("Name:'[", `Name:'[${name},`)
        .replace(lore("pl.item.lore.honor_head_can_enchant"), stacks.honorLore[prefix.id].map(lore).join(","));
    }
    fields.push("legend_id:" + number);
    text = text.replace(/Name:'([^']+)'/, `Name:'[${name},$1]'`)
      .replace(lore("pl.lore.armor_enhance"), `$&,${lore("pl.item.lore." + prefix.id)}`);
  }

  const furnace = weapon?.weaponKind === "furnace";
  const applied: number[] = [];
  for (const [slot, id] of settings.traits.entries()) {
    if (!traits[slot]?.some((entry) => entry.id === id) || applied.includes(id)) break;
    applied.push(id);
    fields.push(`enhance${slot + 1}_id:${id}`);
    text = text.replace(lore("pl.lore.unlock_tag" + (slot + 1)), lore("pl.lore.enhance." + id));
  }
  if (applied.length) {
    const suffix = translate("pl.lore.enhance.lvl" + applied.length);
    text = text.replace("enhance_lvl:0", "enhance_lvl:" + applied.length)
      .replace(/Name:'([^']+)'/, `Name:'[$1,{"text":" "},${suffix}]'`);
    if (furnace) {
      const vanilla = applied.map((id) => stacks.enchantments[id]).filter(Boolean);
      if (vanilla.length) fields.push(`Enchantments:[${vanilla.join(",")}]`);
    }
  }

  const enchant = enchants.find((entry) => entry.number === settings.enchant);
  if (enchant && Number.isInteger(settings.level) && settings.level > 0) {
    const level = Math.min(settings.level, maxLevel);
    fields.push("enchant_id:" + enchant.number, "enchant_lvl:" + level);
    const line = lore(`pl.item.lore.enchant_stoned${weapon ? 1 : 2}${level}0${enchant.number}`);
    // 普通装备将附灵标题与上限合在一行，神器和旧版防具分为两行。
    text = text.replace(/'\[\{"translate":"pl\.enchant"\},\{"translate":"pl\.enchant\.canenchant\d"\}\]'|'\{"translate":"pl\.enchant\.canenchant\d"\}'/, line);
    if (furnace) {
      const modifiers = stacks.modifiers[`${weapon.tier}_${level}_${enchant.number}`];
      if (modifiers) {
        // 觉醒版混元神鼎已有双手属性，附灵时需要整组替换。
        text = text.replace(/,AttributeModifiers:\[\{.*?\}\]/, "");
        fields.push("AttributeModifiers:" + modifiers);
      }
    }
  }

  if (!fields.length) return text;
  // dzreturn 在末行前插入制作者。指令没有锻造者，留空以保留后续洗炼、附灵的倒数行号。
  if (text.includes("pl.lore.weapon_end") && !text.includes("pl.lore.maker")) {
    text = text.replace(lore("pl.lore.weapon_end"), `$&,'{"text":""}'`);
    fields.push("named:1");
  }
  return text.replace(/\} 1$/, `,${fields.join(",")}} 1`);
}
