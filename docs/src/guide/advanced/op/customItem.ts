import textures from "../../../.vuepress/data/propTextures.json" with { type: "json" };

export const skins = textures;
export type Skin = typeof skins[number];
export const positions = [
  { id: "mainhand", name: "主手" }, { id: "offhand", name: "副手", slot: -106 },
  { id: "either", name: "任一只手" }, { id: "inventory", name: "随身背包" },
  { id: "head", name: "头部", slot: 103, part: "helmet" },
  { id: "chest", name: "胸部", slot: 102, part: "chestplate" },
  { id: "legs", name: "腿部", slot: 101, part: "leggings" },
  { id: "feet", name: "脚部", slot: 100, part: "boots" },
];
export const attributes = [
  { id: "max_health", name: "最大生命", max: 100 },
  { id: "armor", name: "护甲", max: 30 },
  { id: "armor_toughness", name: "护甲韧性", max: 20 },
  { id: "movement_speed", name: "移动速度", max: 100, percent: true },
  { id: "knockback_resistance", name: "击退抗性", max: 100, percent: true },
  { id: "attack_speed", name: "攻击速度", max: 100, percent: true },
  { id: "attack_damage", name: "原版攻击伤害", max: 100 },
  { id: "luck", name: "幸运值", max: 100 },
];
export const statuses = [
  { id: "speed", name: "速度" }, { id: "jump_boost", name: "跳跃提升" },
  { id: "haste", name: "急迫" }, { id: "strength", name: "力量" },
  { id: "resistance", name: "抗性提升" }, { id: "regeneration", name: "生命恢复", seconds: 3 },
  { id: "night_vision", name: "夜视", single: true, seconds: 12 },
  { id: "fire_resistance", name: "防火", single: true },
  { id: "water_breathing", name: "水下呼吸", single: true },
  { id: "slow_falling", name: "缓降", single: true },
  { id: "invisibility", name: "隐身", single: true },
  { id: "glowing", name: "发光", single: true },
  { id: "slowness", name: "缓慢" }, { id: "weakness", name: "虚弱" },
];
export const feathers = ["不借用羽毛", "大陆移速 +20%", "箭矢强度 +1", "阵法强度 +1", "近战伤害 +1.5", "最大生命 +2", "护甲 +2"];
type Values = Record<string, number | string>;

export function newItem() {
  return {
    skin: skins.find(s => s.base === "carrot_on_a_stick" && s.model === 3)!,
    name: "听风玉", lore: "风过玉鸣，护佑行路人。", titleColor: "#55ffff", loreColor: "#aaaaaa",
    position: "offhand", feather: 0, attributes: { max_health: 2 } as Values, statuses: {} as Values,
    showEffects: true, target: "",
  };
}
export type PropPlan = ReturnType<typeof newItem>;

export function fits(skin: Skin, position: string) {
  const part = positions.find(p => p.id === position)?.part;
  return !part || position === "head" || skin.base.endsWith("_" + part);
}

function textComponent(text: string, color: string) {
  const json = JSON.stringify({ text, color, italic: false });
  return "'" + json.replace(/['\\]/g, "\\$&") + "'";
}

// 用最终外观、文字、槽位和效果生成稳定标记。目标玩家与指令执行位置不参与。
function fingerprint(value: string, seed: number) {
  for (let i = 0; i < value.length; i++) seed = Math.imul(seed ^ value.charCodeAt(i), 16777619);
  return seed | 0;
}

export function generate(plan: PropPlan) {
  const pos = positions.find(p => p.id === plan.position);
  const skin = skins.find(s => s.base === plan.skin.base && s.model === plan.skin.model && s.color === plan.skin.color);
  const target = plan.target.trim() || "@p";
  const name = plan.name.trim() || skin?.name || "";
  const lore = plan.lore.replace(/\r\n?/g, "\n").split("\n");
  if (!pos || !skin || !fits(skin, pos.id)) return { error: "请选用对应部位的防具外观。" };
  if (target !== "@p" && !/^[a-zA-Z0-9_]{1,16}$/.test(target)) return { error: "玩家名限 1–16 位字母、数字或下划线。" };
  if (![plan.titleColor, plan.loreColor].every(c => /^#[\da-f]{6}$/i.test(c)) ||
      /[\u0000-\u001f\u007f]/.test(name + lore.join("")) || name.length > 48 || plan.lore.length > 500 || lore.length > 12)
    return { error: "请检查颜色和文字。名称最多 48 字，描述最多 12 行、500 字，不能含控制字符。" };

  const bag = pos.id === "inventory";
  const hat = pos.id === "head" && !skin.base.endsWith("_helmet");
  const slots = pos.id === "either" ? ["mainhand", "offhand"] : [pos.id];
  const details: string[] = [];
  const tags = ["Unbreakable:1b", "HideFlags:127"];
  if (skin.model) tags.push("CustomModelData:" + skin.model);
  if (bag && plan.feather) {
    if (!Number.isInteger(plan.feather) || !feathers[plan.feather]) return { error: "请选择有效的羽毛被动。" };
    tags.push('id:"panling:feather"', plan.feather === 1 ? "lvl:3" : "lvl:4,brunch:" + (plan.feather - 1));
    if (plan.feather > 1) details.push("大陆移速 +30%");
    details.push(feathers[plan.feather]);
  }
  const modifiers = [];
  for (const field of attributes) {
    if (bag || !(field.id in plan.attributes)) continue;
    const value = Number(plan.attributes[field.id]);
    if (!Number.isInteger(value) || value < 1 || value > field.max)
      return { error: field.name + "请填 1–" + field.max + " 的整数。" };
    details.push(field.name + " +" + value + (field.percent ? "%" : ""));
    modifiers.push({ ...field, value });
  }
  const buffs = [];
  for (const effect of statuses) {
    if (!(effect.id in plan.statuses)) continue;
    const level = Number(plan.statuses[effect.id]);
    if (!Number.isInteger(level) || level < 1 || level > (effect.single ? 1 : 5))
      return { error: effect.name + "等级无效。" };
    details.push(effect.name + (effect.single ? "" : " " + level + " 级"));
    buffs.push({ ...effect, level });
  }
  const summary = details.length ? [pos.name + "生效", ...details] : [];
  const lines = plan.lore ? lore.map(line => textComponent(line, plan.loreColor)) : [];
  if (plan.showEffects) lines.push(...summary.map(line => textComponent(line, "#55ff55")));
  tags.push("display:{" + (skin.color ? "color:" + skin.color + "," : "") +
    "Name:" + textComponent(name, plan.titleColor) + (lines.length ? ",Lore:[" + lines.join(",") + "]" : "") + "}");

  const signature = JSON.stringify([skin.base, tags, pos.id, details]);
  const a = fingerprint(signature, 2166136261), b = fingerprint(signature, 7919);
  const marker = "pl_prop:[I;" + a + "," + b + "]";
  if (buffs.length) tags.push(marker);
  // 显式覆盖原版武器和防具的默认属性。每个槽位有独立 UUID，双手切换不会相互移除。
  const fields = modifiers.flatMap(field => slots.map(slot => {
    const index = positions.findIndex(p => p.id === slot) * 100 + attributes.findIndex(f => f.id === field.id);
    const amount = field.percent ? field.value / 100 : field.value;
    const op = field.percent && field.id !== "knockback_resistance" ? 1 : 0;
    return '{Slot:"' + slot + '",UUID:[I;20261223,' + a + "," + b + "," + index +
      '],AttributeName:"minecraft:generic.' + field.id + '",Name:"pl_prop.' + field.id +
      '",Amount:' + amount + "d,Operation:" + op + "}";
  }));
  tags.push("AttributeModifiers:[" + fields.join(",") + "]");
  const stack = "minecraft:" + skin.base + "{" + tags.join(",") + "} 1";
  const give = hat
    ? "execute as " + target + " unless data entity @s Inventory[{Slot:103b}] run item replace entity @s armor.head with " + stack
    : "give " + target + " " + stack;
  const loops = buffs.flatMap(effect => slots.map(slot => {
    const loc = positions.find(p => p.id === slot)!;
    const tag = "tag:{" + marker + "}";
    const path = slot === "mainhand" ? "SelectedItem{" + tag + "}"
      : "Inventory[{" + (bag ? "" : "Slot:" + loc.slot + "b,") + tag + "}]";
    // 生命恢复 I 每 50 刻结算一次，逐刻重置 60 刻倒计时会使它无法结算。
    const wait = effect.id === "regeneration" ? " unless data entity @s ActiveEffects[{Id:10b}]" : "";
    return {
      name: loc.name + " · " + effect.name,
      command: "execute as @a[gamemode=!spectator] unless score @s inpvp matches 1 if data entity @s " +
        path + wait + " run effect give @s minecraft:" + effect.id + " " + (effect.seconds ?? 1) + " " + (effect.level - 1) + " true",
    };
  }));
  return { give, loops, hat, name, summary, error: "" };
}
