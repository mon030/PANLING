import type { ArmorItemDef, ArmorSlot, JobId, WeaponItemDef } from "../data/equipments.js";

export const QUICK_SETS = [
  { id: "t6_metal", label: "六阶·金（白虎）" },
  { id: "t6_wood", label: "六阶·木（青龙）" },
  { id: "t6_water", label: "六阶·水（玄武）" },
  { id: "t6_fire", label: "六阶·火（朱雀）" },
  { id: "t6_earth", label: "六阶·土（麒麟）" },
  { id: "legend_atk", label: "六阶·传说神器(进攻)" },
  { id: "t5_metal", label: "五阶·金（白虎）" },
  { id: "t4_metal", label: "四阶·金（星宿）" },
  { id: "t3_metal", label: "三阶·金（五行）" },
  { id: "t2_metal", label: "二阶·飞金" },
  { id: "t1", label: "一阶·初心者" },
  { id: "clear", label: "清空装备" },
] as const;

export type QuickSetId = (typeof QUICK_SETS)[number]["id"];

const SLOTS: readonly ArmorSlot[] = ["head", "chest", "legs", "feet"];

export function defaultWeaponForJob(j: JobId): string {
  if (j === "warrior") return "sword6";
  if (j === "archer") return "bow6";
  return "furnace6";
}

export function defaultWeaponEnchantForJob(j: JobId): "blade" | "bow" | "alchemy" {
  if (j === "warrior") return "blade";
  if (j === "archer") return "bow";
  return "alchemy";
}

export function clampEnchantLvl(itemMax: number, cur: 1 | 2 | 3): 1 | 2 | 3 {
  if (itemMax <= 1) return 1;
  if (itemMax === 2) return cur > 2 ? 2 : cur;
  return cur;
}

/**
 * Expected 4-slot armor IDs for a non-clear preset under `job`.
 */
export function getPresetArmorItemIds(
  presetId: string,
  job: JobId,
): Record<ArmorSlot, string> | null {
  if (presetId === "clear") {
    return { head: "", chest: "", legs: "", feet: "" };
  }
  if (presetId === "t1") {
    return {
      head: "helmet1",
      chest: "chestplate1",
      legs: "leggings1",
      feet: "boots1",
    };
  }
  if (presetId === "legend_atk") {
    return {
      head: "helmet62",
      chest: "chestplate62",
      legs: "leggings62",
      feet: "boots61",
    };
  }
  const m = presetId.match(/^t([2-6])_([a-z]+)$/);
  if (m) {
    const tier = Number(m[1]);
    const el = m[2];
    return {
      head: `t${tier}_${el}_${job}_head`,
      chest: `t${tier}_${el}_${job}_chest`,
      legs: `t${tier}_${el}_${job}_legs`,
      feet: `t${tier}_${el}_${job}_feet`,
    };
  }
  return null;
}

/**
 * Reverse-matches actual equipped armor & weapon against QUICK_SETS for the active job.
 * Any missing slot or mixed-tier/element piece reliably resolves to `"custom"`.
 */
export function matchEquipmentPreset(
  armorIds: Record<ArmorSlot, string>,
  weaponId: string,
  job: JobId,
): QuickSetId | "custom" {
  const allArmorEmpty = SLOTS.every((s) => !armorIds[s]);
  if (allArmorEmpty) {
    return weaponId === "" ? "clear" : "custom";
  }

  for (const preset of QUICK_SETS) {
    if (preset.id === "clear") continue;
    const expected = getPresetArmorItemIds(preset.id, job);
    if (!expected) continue;
    if (SLOTS.every((s) => armorIds[s] === expected[s])) {
      return preset.id;
    }
  }
  return "custom";
}

/**
 * Remaps equipped armor and weapon item IDs when switching jobs:
 * - Complete or partial tier 2-6 elemental set pieces map to the equivalent piece of `newJob`.
 * - Empty slots (`""`) remain empty (`""`) — never auto-filled on empty/custom builds.
 * - Universal (`job === "all"`) items remain equipped as-is.
 * - Job-specific non-set items incompatible with `newJob` are unequipped (`""`), while
 *   non-empty incompatible job weapons remap to `defaultWeaponForJob(newJob)`.
 */
export function remapLoadoutForJob(
  armorIds: Record<ArmorSlot, string>,
  weaponId: string,
  newJob: JobId,
  armorById: Map<string, ArmorItemDef>,
  weaponById: Map<string, WeaponItemDef>,
): { armorIds: Record<ArmorSlot, string>; weaponId: string } {
  const nextArmor: Record<ArmorSlot, string> = { ...armorIds };
  for (const slot of SLOTS) {
    const curId = armorIds[slot];
    if (!curId) {
      nextArmor[slot] = "";
      continue;
    }
    const cur = armorById.get(curId);
    if (!cur) {
      nextArmor[slot] = "";
      continue;
    }
    if (cur.job !== "all" && cur.job !== newJob) {
      if (cur.category === "set" && cur.element) {
        const mapped = `t${cur.tier}_${cur.element}_${newJob}_${slot}`;
        nextArmor[slot] = armorById.has(mapped) ? mapped : "";
      } else {
        nextArmor[slot] = "";
      }
    }
  }

  let nextWeapon = weaponId;
  if (weaponId) {
    const curW = weaponById.get(weaponId);
    if (!curW || (curW.job !== "all" && curW.job !== newJob)) {
      nextWeapon = defaultWeaponForJob(newJob);
    }
  }

  return { armorIds: nextArmor, weaponId: nextWeapon };
}
