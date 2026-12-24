import * as catalog from "../../../.vuepress/data/equipments.ts";
import items from "../../../.vuepress/data/itemCommands.json" with { type: "json" };
import stacks from "../../../.vuepress/data/equipmentCommands.json" with { type: "json" };
import translations from "../../../.vuepress/data/equipmentText.json" with { type: "json" };
import {
  customizeEquipment, defaultSettings, equipmentOptions, type EquipmentData,
} from "../../../.vuepress/components/equipmentCommand.ts";
import type { ArmorItemDef, ArmorSlot, WeaponItemDef } from "../../../.vuepress/data/equipments.ts";
import { extras, extraOptions, cleanExtras, applyExtras } from "./workshopExtras.ts";
import { abilityDefaults, abilityOptions, bindAbility, cleanAbilities, skillFiles } from "./workshopSkills.ts";

const data: EquipmentData = { catalog, stacks };
const records: Record<string, { command: string; source: string; model?: number }[]> = items;
const language: Record<string, string> = translations;
export const slots = [{ id: "weapon", label: "武器" }, ...catalog.ARMOR_SLOTS] as const;
export type Slot = "weapon" | ArmorSlot;
export type Item = WeaponItemDef | ArmorItemDef;
export const choices: Item[] = [...catalog.WEAPON_ITEMS, ...catalog.ARMOR_ITEMS];
export const slotOf = (item: Item): Slot => "slot" in item ? item.slot : "weapon";
export const getItem = (id: string) => choices.find(i => i.id === id);
const slotNames = { head: "helmet", chest: "chestplate", legs: "leggings", feet: "boots" };

// 图鉴按职业分开的二阶胸、腿、脚在命令表中共用一个键，按实际 limit 选堆栈。
export function baseStack(item: Item) {
  if ("element" in item && item.element && item.category === "set") {
    const job = catalog.JOBS.findIndex(j => j.id === item.job);
    const element = ["metal", "wood", "water", "fire", "earth"].indexOf(item.element);
    const role = item.tier === 2 && item.slot !== "head" ? "" : job;
    const key = slotNames[item.slot] + item.tier + role + "." + element;
    return records[key]?.find(row => row.command.includes("limit:" + job + ","));
  }
  return records[item.id]?.[0];
}

export function blank(id = "") {
  const item = getItem(id);
  return { ...defaultSettings(), id, skin: "", dye: "", name: "", color: "#ffcf66", lore: "", stat: "",
    extra: extras(), jobs: [] as number[], abilities: [abilityDefaults(!!item && slotOf(item) !== "weapon")] };
}
export type Piece = ReturnType<typeof blank>;
export function entry(slot: Slot, piece = blank()) {
  return { slot, piece, count: 1, included: true, worn: true };
}
export type Entry = ReturnType<typeof entry>;
export function newPlan() {
  return {
    free: false, title: "", functionName: "kit",
    entries: [entry("weapon", blank("axe3"))],
  };
}
export type Plan = ReturnType<typeof newPlan>;

// 清单独立于角色试穿位。更换试穿对象不会移除同类物品或改变导出勾选。
export function wear(plan: Plan, chosen: Entry) {
  for (const row of plan.entries) if (row.slot === chosen.slot) row.worn = row === chosen;
}

export function quantityCommand(command: string, count: number) {
  if (!Number.isInteger(count) || count < 1 || count > 64) return "";
  return command.replace(/ 1$/, " " + count);
}

function packItems(plan: Plan) {
  const ns = namespace(plan.functionName);
  return plan.entries.flatMap(row => {
    if (!row.included || !row.piece.id) return [];
    const result = build(row.piece, row.slot, plan.free, ns);
    const command = result && quantityCommand(result.command, row.count);
    if (!result || !command) throw Error("无效装备或数量");
    return [{ command: command.slice(1), binding: result.binding }];
  });
}

export function exportCommands(plan: Plan) {
  return packItems(plan).map(i => i.command);
}

export function namespace(name: string) {
  return typeof name === "string" && /^[a-z0-9_-]{1,48}$/.test(name) ? "panlingwiki_workshop_" + name : "";
}

export async function makePack(plan: Plan) {
  const ns = namespace(plan.functionName);
  const items = packItems(plan);
  const commands = items.map(i => i.command);
  if (!ns || !commands.length) throw Error("请确认函数名称和勾选的装备");
  const { zipSync, strToU8 } = await import("fflate");
  const files = skillFiles(ns, items.map(i => i.binding));
  const description = "盘灵古域 · " + (plan.title || plan.functionName);
  const zip = zipSync({
    ...Object.fromEntries(Object.entries(files).map(([path, text]) => [path, strToU8(text)])),
    "pack.mcmeta": strToU8(JSON.stringify({ pack: { pack_format: 15, description } })),
    ["data/" + ns + "/functions/give.mcfunction"]: strToU8(commands.join("\n") + "\n"),
  });
  return { zip, file: ns + ".zip", command: "/function " + ns + ":give" };
}

// 同一 UUID、set 指令或同一种原版附魔会覆盖彼此。加法型词条允许叠加。
const exclusive = [[1, 2, 3], [4, 5], [6, 7, 8], [9, 10, 11], [29, 30], [31, 32], [33, 34]];
export function conflicts(a: number, b: number) {
  return a === b || exclusive.some(group => group.includes(a) && group.includes(b));
}

function skinGroup(w: WeaponItemDef) {
  return ["sword", "axe", "furnace"].includes(w.weaponKind) ? "carrot" : w.weaponKind;
}

const attack = /(\bPLattributes:\{base:\{atk_pt:)[\d.]+/;
const armor = /(\battribute_to_enable:\[[^\]]*?Slot:"\w+",UUID:\[I;[\d,]+\],Operation:0,AttributeName:"(?:minecraft:)?generic\.armor",Amount:)[\d.]+/;
const statLine = /("pl\.attribute\.(?:weapon_attack0|bow_power|element_power|armor)"\},\{"text":")[\d.]+/;
export function configure(piece: Piece, free: boolean) {
  const item = getItem(piece.id);
  const stack = item && baseStack(item);
  if (!item || !stack || !stack.command.startsWith("/give @s minecraft:")) return;
  const options = equipmentOptions(item.id, stack, piece, data, free);
  const { weapon, variant } = options;
  const raw = variant.command;
  // 两条激活路径均读取 enhance_lvl 和前四个 enhanceN_id。扩展锻位时补齐真实 Lore 占位。
  if (free && weapon && options.traits.length) {
    const pool = catalog.WEAPON_ENHANCES.filter(t =>
      weapon.job !== "all" && t.jobs.includes(weapon.job) &&
      (!t.weaponKinds || t.weaponKinds.includes(weapon.weaponKind)) &&
      (t.id !== 38 || weapon.weaponKind === "bow"));
    options.traits = Array.from({ length: 4 }, () => pool);
    // 用原始堆栈的上限定位最后一个占位，不改变游戏中的锻造上限。
    const max = Number(raw.match(/enhance_lvl_max:(\d)/)?.[1]);
    const last = quote({ translate: "pl.lore.unlock_tag" + max });
    const added = Array.from({ length: Math.min(4, piece.traits.length) - max },
      (_, i) => "," + quote({ translate: "pl.lore.unlock_tag" + (max + i + 1) })).join("");
    options.variant = { ...variant, command: raw.replace(last, last + added) };
  }
  if (free && /\btype:2\b/.test(raw) && /\bslot:[0-3]\b/.test(raw) && raw.includes("pl.lore.armor_enhance")) {
    options.prefixes = catalog.LEGEND_PREFIXES;
  }
  const legacyBow = weapon?.weaponKind === "bow" && !raw.includes("is_bow:1b");
  const skins = free && weapon && !legacyBow && variant.model != null
    ? catalog.WEAPON_ITEMS.filter(w => w.id !== item.id && skinGroup(w) === skinGroup(weapon) &&
      (data.stacks.forged[w.id] ?? baseStack(w))?.model != null)
    : [];
  const field = weapon ? attack : armor;
  const original = free && statLine.test(raw) ? raw.match(field)?.[0].split(":").at(-1) : undefined;
  const controls = extraOptions(raw, piece.extra, piece.enchant);
  const abilities = abilityOptions(raw, weapon, piece.jobs);
  const tint = free && controls.leather ? "#" + Number(raw.match(/display:\{color:(\d+)/)?.[1] ?? 0xa06540)
    .toString(16).padStart(6, "0") : "";
  return { ...options, item, skins, tint, controls, abilities, original, field, legacyBow, locked: raw.includes("_locked") };
}

function cleanText(value: unknown, limit: number) {
  return typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").slice(0, limit).trim() : "";
}

// 只接受方案中的标量和图鉴 ID。导入、切换模式及最终生成都通过相同的约束。
export function normalize(input: Piece, slot: Slot, free: boolean): Piece {
  const item = getItem(input?.id);
  if (!item || slotOf(item) !== slot) return blank();
  const p = blank(item.id);
  p.forged = input.forged !== false;
  p.awake = [1, 2, 3].includes(input.awake) ? input.awake : 0;
  const o = configure(p, free);
  if (!o) return blank();
  if (!o.stages) p.awake = 0;
  if (o.prefixes.some(t => t.id === input.prefix)) p.prefix = input.prefix;
  if (o.skins.some(w => w.id === input.skin)) p.skin = input.skin;
  if (o.enchants.some(e => e.number === input.enchant)) p.enchant = input.enchant;
  if (free) {
    Object.assign(p, cleanAbilities(o.variant.command, o.weapon, input));
    p.extra = cleanExtras(o.variant.command, input.extra, p.enchant);
    if ((p.extra.material || o.controls.material) === "leather" &&
      typeof input.dye === "string" && /^#[0-9a-f]{6}$/i.test(input.dye)) p.dye = input.dye;
  }
  if (Number.isInteger(input.level)) p.level = Math.max(1, Math.min(input.level, o.maxLevel));
  for (const [i, pool] of o.traits.entries()) {
    const id = input.traits?.[i];
    if (!pool.some(t => t.id === id) || p.traits.some(n => conflicts(n, id))) break;
    p.traits.push(id);
  }
  p.name = cleanText(input.name, 40);
  if (typeof input.color === "string" && /^#[0-9a-f]{6}$/i.test(input.color)) p.color = input.color;
  if (typeof input.lore === "string") p.lore = input.lore.split("\n").slice(0, 4)
    .map(line => cleanText(line, 60)).filter(Boolean).join("\n");
  if (o.original && typeof input.stat === "string" && /^\d{1,3}(?:\.\d)?$/.test(input.stat)) {
    p.stat = String(Number(input.stat));
  }
  return p;
}

export function readPlan(text: string): Plan {
  const parsed = JSON.parse(text);
  if (typeof parsed?.free !== "boolean") throw Error("方案格式错误");
  const result = newPlan();
  result.free = parsed.free;
  result.title = cleanText(parsed.title, 40);
  if (typeof parsed.functionName === "string") result.functionName = parsed.functionName.slice(0, 48);
  // 兼容旧版只包含五个试穿位的方案码和本地草稿。
  const rows = parsed.entries ?? (parsed.pieces && slots.flatMap(({ id }) => {
    const piece = parsed.pieces[id];
    if (typeof piece?.id !== "string") throw Error("缺少部位");
    return piece.id ? [entry(id, piece)] : [];
  }));
  if (!Array.isArray(rows)) throw Error("缺少清单");
  result.entries = [];
  const worn = new Set<Slot>();
  for (const row of rows) {
    const slot = slots.find(s => s.id === row?.slot)?.id;
    if (!slot || typeof row.piece?.id !== "string") throw Error("缺少部位");
    const piece = normalize(row.piece, slot, result.free);
    if (row.piece.id !== piece.id) throw Error("未识别的装备");
    if (!Number.isInteger(row.count) || row.count < 1 || row.count > 64) throw Error("数量无效");
    const show = row.worn === true && !worn.has(slot);
    if (show) worn.add(slot);
    result.entries.push({ slot, piece, count: row.count, worn: show, included: row.included !== false });
  }
  if (!result.entries.length) result.entries.push(entry("weapon"));
  return result;
}

// JSON 文本再经过 SNBT 单引号转义。使用回调替换以原样保留 $&、$' 等名称。
function quote(value: unknown) {
  return "'" + JSON.stringify(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
}

export function build(input: Piece, slot: Slot, free: boolean, ns = namespace("kit")) {
  const p = normalize(input, slot, free);
  const o = configure(p, free);
  if (!o) return;
  let command = customizeEquipment(o, p, data);
  const skin = o.skins.find(w => w.id === p.skin);
  if (skin) {
    const model = (data.stacks.forged[skin.id] ?? baseStack(skin))?.model;
    if (model != null) command = command.replace(/CustomModelData:\d+/, "CustomModelData:" + model);
  }
  if (p.stat) {
    command = command.replace(o.field, (_, start) => start + p.stat)
      .replace(statLine, (_, start) => start + p.stat);
  }
  // 套装说明的行数和键名随五行与职业变化，直接取同阶、同职业、同部位成品。
  if (p.extra.set && "slot" in o.item && p.extra.set !== o.controls.set) {
    const element = ["metal", "wood", "water", "fire", "earth"][Number(p.extra.set)];
    const source = catalog.ARMOR_ITEMS.find(i => i.slot === slot && i.tier === o.item.tier &&
      i.job === o.item.job && i.element === element && i.category === "set");
    const block = /'\{"translate":"pl\.item\.lore\.armorskill\.[^"]+"\}'(?:,'\{"translate":"pl\.item\.lore\.armorskill\.[^"]+"\}')*/;
    const donor = source && baseStack(source)?.command;
    const lore = donor?.match(block)?.[0];
    if (lore && donor?.includes("set_bonus_id:" + p.extra.set) && block.test(command)) {
      command = command.replace(block, lore).replace(/\bset_bonus_id:\d/, "set_bonus_id:" + p.extra.set);
    }
  }
  const applied = applyExtras(command, slot, p.extra);
  const binding = bindAbility(applied.command, slot, o.weapon, p.jobs, p.abilities, ns, p.id);
  command = binding.command;
  if (p.dye) {
    const color = parseInt(p.dye.slice(1), 16);
    command = command.replace(/display:\{(?:color:\d+,)?/, "display:{color:" + color + ",");
  }
  if (p.name || p.extra.quality || p.extra.bold) {
    command = command.replace(/Name:'([^']+)'/, (_, original) => {
      const name = { text: (p.extra.quality ? "【" + p.extra.quality + "】" : "") + (p.name || o.item.name),
        italic: false, color: p.color, bold: p.extra.bold };
      const parts = JSON.parse(original);
      if (!Array.isArray(parts)) return "Name:" + quote(name);
      const index = o.prefixes.some(t => t.id === p.prefix) ? 1 : 0;
      parts[index] = name;
      return "Name:" + quote(parts);
    });
  }
  if (p.lore || applied.lines.length || binding.lines.length) {
    const lines = p.lore ? p.lore.split("\n").map(text => quote({ text, color: p.extra.accent || "gray", italic: false })) : [];
    lines.push(...applied.lines.map(text => quote({ text, color: "aqua", italic: false })));
    lines.push(...binding.lines.map(text => quote({ text, color: "gold", italic: false })));
    command = command.replace("Lore:[", () => "Lore:[" + lines.join(",") + ",");
  }
  return { ...o, command, skin, piece: p, binding };
}

type Component = string | { translate?: string; text?: string; color?: string; bold?: boolean } | Component[];
function render(part: Component): string {
  if (Array.isArray(part)) return part.map(render).join("");
  if (typeof part === "string") return part;
  if (part.translate) return (language[part.translate] ?? "").replaceAll("%s", "");
  const colors: Record<string, string> = { aqua: "b", green: "a", gold: "6", gray: "7", red: "c", light_purple: "d", white: "f" };
  const code = part.color && colors[part.color];
  return (code ? "§" + code : "") + (part.bold ? "§l" : "") + (part.text ?? "");
}

export function preview(command: string) {
  const display = command.match(/Name:('(?:\\.|[^'\\])*'),Lore:\[((?:'(?:\\.|[^'\\])*',?)*)\]/);
  if (!display) return [];
  const lines = [display[1], ...display[2].match(/'(?:\\.|[^'\\])*'/g) ?? []];
  return lines.map(line => render(JSON.parse(line.slice(1, -1).replace(/\\(['\\])/g, "$1"))));
}
