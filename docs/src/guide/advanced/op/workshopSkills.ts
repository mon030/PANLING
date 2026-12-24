import { JOBS, WEAPON_ITEMS, type WeaponItemDef } from "../../../.vuepress/data/equipments.ts";

import { cleanEffects, describeEffects, effectCommands, effectDefaults, instant, numeric } from "./workshopEffects.ts";
import { armorPath, registerArmor } from "./workshopArmor.ts";
export const arrowSkill = (id: string) => id === "bow1" || id === "bow2";
// 这些入口以玩家为执行者，不会在 5ticks_player 因换了武器 ID 被清掉。
// 檀香、狙击架势必须由原版射手接口在箭实体上执行。
const portable = ["sword1", "sword2", "sword3", "sword5", "axe3", "bow1", "bow2"];
export const skillPool = WEAPON_ITEMS.filter(w => portable.includes(w.id));

export function abilityDefaults(armor = false) {
  return {
    skills: [] as string[], trigger: armor ? "worn" : "linked", cooldown: 20,
    ...effectDefaults(),
  };
}
type Ability = ReturnType<typeof abilityDefaults>;

export function abilityOptions(raw: string, weapon: WeaponItemDef | undefined, selected: number[]) {
  const limit = raw.match(/\blimit:([0-3])\b/)?.[1];
  const jobs = raw.includes("act:0") && limit !== undefined;
  const ranged = /is_(?:cross)?bow:1b/.test(raw);
  const armor = !weapon;
  const enabled = armor || ranged || raw.startsWith("/give @s minecraft:carrot_on_a_stick{");
  const archerOnly = !selected.length ? limit === "1" : selected.length === 1 && selected[0] === 1;
  const canHit = !!weapon && ["sword", "axe"].includes(weapon.weaponKind) &&
    (selected.length ? selected.length === 1 && selected[0] === 0 : limit === "0");
  const pool = enabled && !armor ? skillPool.filter(w => w.id !== weapon?.id &&
    (!arrowSkill(w.id) || (ranged && archerOnly))) : [];
  return { jobs, limit: Number(limit), enabled, armor, ranged, archerOnly, canHit, pool };
}

type Options = ReturnType<typeof abilityOptions>;
export function triggerLabel(a: Ability, ranged: boolean) {
  if (a.trigger === "worn") return "穿戴时持续生效";
  if (a.trigger === "low") return `生命降至 ${a.health}%`;
  return a.trigger === "hit" ? "战士近战命中" : a.trigger === "hurt" ? "受到伤害"
    : a.trigger === "double" ? "双击潜行" : ranged ? "潜行射箭" : "潜行右键";
}
export const hasAction = (a: Ability) => !!(a.skills.length || a.effects.length || a.particle || a.sound);
export const hasPulse = (a: Ability) => !!(a.particle || a.sound || a.effects.some(e => instant(e.id)));
export function timingLabel(a: Ability) {
  if (a.trigger !== "worn") return `冷却 ${a.cooldown} 秒`;
  return hasPulse(a) ? `每 ${a.cooldown} 秒释放一次` : "持续";
}
export const skillChoices = (o: Options, trigger: string) =>
  o.pool.filter(w => trigger === "linked" || !arrowSkill(w.id));

export function syncAbility(a: Ability, o: Options) {
  if (o.armor) {
    if (!["worn", "hurt", "low"].includes(a.trigger)) a.trigger = "worn";
    if (a.trigger === "low" && a.health === 100) a.health = 35;
  }
  if ((a.trigger === "hit" && !o.canHit) || (a.trigger === "linked" && o.ranged && !o.archerOnly)) {
    a.trigger = "double";
  }
  a.skills = skillChoices(o, a.trigger).filter(w => a.skills.includes(w.id)).map(w => w.id);
}

function cleanAbility(input: Ability, options: Options) {
  const a = abilityDefaults(options.armor);
  const triggers = options.armor ? ["worn", "low", "hurt"] : ["double", "hit", "hurt"];
  if (triggers.includes(input.trigger)) a.trigger = input.trigger;
  if (Array.isArray(input.skills)) a.skills = input.skills;
  a.cooldown = numeric(input.cooldown, 1, 300, 20);
  Object.assign(a, cleanEffects(input));
  syncAbility(a, options);
  if (a.trigger === "worn") Object.assign(a, { health: 100, chance: 100, nearby: 0 });
  return a;
}

export function cleanAbilities(raw: string, weapon: WeaponItemDef | undefined, input: {
  jobs?: number[]; abilities?: Ability[]; ability?: Ability & { jobs?: number[] };
}) {
  // 旧版把职业和唯一的一组联动都存在 ability 中。迁移后职业只由装备持有。
  const source = input.jobs ?? input.ability?.jobs;
  const jobs = abilityOptions(raw, weapon, []).jobs && Array.isArray(source)
    ? [0, 1, 2].filter(n => source.includes(n)) : [];
  const options = abilityOptions(raw, weapon, jobs);
  const list = Array.isArray(input.abilities) ? input.abilities : [input.ability];
  const abilities = options.enabled ? list.flatMap(a =>
    a && typeof a === "object" && !Array.isArray(a) ? [cleanAbility(a, options)] : []) : [];
  if (!abilities.length) abilities.push(cleanAbility(abilityDefaults(), options));
  return { jobs, abilities };
}

// 为同一包内不同技能配置生成稳定标识，排序、数量和名称不影响现有装备。
function shortId(text: string) {
  let n = 2166136261;
  for (let i = 0; i < text.length; i++) n = Math.imul(n ^ text.charCodeAt(i), 16777619);
  return (n >>> 0).toString(36);
}

export function bindAbility(raw: string, slot: string, weapon: WeaponItemDef | undefined,
  jobs: number[], abilities: Ability[], ns: string, itemId: string) {
  const o = abilityOptions(raw, weapon, jobs);
  const allowed = jobs.length ? jobs : o.limit === 3 ? [0, 1, 2] : Number.isFinite(o.limit) ? [o.limit] : [];
  const multi = allowed.length === 2;
  const changed = jobs.length > 0;
  const active = abilities.filter(hasAction);
  const combo = active.length > 0;
  const melee = !!weapon && ["sword", "axe"].includes(weapon.weaponKind);
  const runtime = combo || multi || (melee && changed && (allowed.includes(2) || allowed.length === 3));
  let command = raw;
  if (changed) {
    // 原版只认识一个 limit。双职业先绑定到其中一职，运行包按实际穿戴者切换。
    const label = allowed.length === 3 ? "不限职业" : "可用职业 · " + allowed.map(n => JOBS[n].name).join(" / ");
    command = command.replace(/\blimit:\d/, "limit:" + (allowed.length === 3 ? 3 : allowed[0]))
      .replace(/\{"translate":"pl\.lore\.limit[0-3]"\}/, () => JSON.stringify({ text: label, color: "gold", italic: false }));
  }
  const lines: string[] = [];
  const casts = active.map((a, index) => {
    const names: string[] = [];
    const title = a.name || (active.length > 1 ? "技能 " + (index + 1) : "联动");
    const timing = a.trigger === "worn" && !hasPulse(a) ? "" : " · " + timingLabel(a);
    lines.push(`${title} · ${triggerLabel(a, o.ranged)}${timing}`);
    const custom = describeEffects(a, a.trigger === "worn");
    if (custom.conditions) lines.push(custom.conditions);
    for (const w of skillPool.filter(w => a.skills.includes(w.id))) {
      names.push(w.skillName.replace(/[\[\]]/g, ""));
      lines.push(w.skillName + " " + w.name);
    }
    if (custom.lines.length) {
      names.push(custom.title);
      lines.push(...custom.lines);
    }
    return { ability: a, title: a.name || names.join(" + ") };
  });
  const level = Number(command.match(/\blimit_lvl:(\d+)/)?.[1] ?? 0);
  const signature = active.length > 1 ? { jobs, active } :
    singleSignature(jobs, active[0] ?? (o.armor ? abilityDefaults() : abilities[0]));
  const key = shortId(JSON.stringify([slot, o.armor && combo ? itemId : weapon?.id, signature, allowed, level]));
  if (runtime && ns) command = command.replace(/\} 1$/, `,plw:{pack:"${ns}",key:"${key}"}} 1`);
  return { command, lines, casts, changed, allowed, runtime, key, multi, melee, combo, level, slot, ...o };
}

function singleSignature(jobs: number[], a: Ability) {
  // 单效果旧方案继续使用原序列化顺序，更新 ZIP 后仍能识别已发放的装备。
  const first = a.effects[0];
  const legacy = a.effects.length <= 1 && first?.id !== "damage" && first?.id !== "instant_health" &&
    a.health === 100 && a.chance === 100 && !a.nearby && !a.particle && !a.sound;
  return legacy ? {
    jobs, skills: a.skills, trigger: a.trigger, cooldown: a.cooldown,
    effect: first?.id ?? "", name: a.name, duration: first?.duration ?? 5,
    strength: first?.strength ?? 1, radius: first?.radius ?? 5,
  } : { jobs, ...a };
}
type Binding = ReturnType<typeof bindAbility>;

// 将函数追加至数据包已公开的标签，保留原函数与其他工坊包。
export function skillFiles(ns: string, bindings: Binding[]) {
  const files: Record<string, string> = {};
  const unique = new Map(bindings.filter(b => b.runtime).map(b => [b.key, b]));
  if (!unique.size) return files;
  const root = `data/${ns}`;
  const fn = (id: string, lines: string[]) => {
    if (lines.length) files[`${root}/functions/${id}.mcfunction`] = lines.join("\n") + "\n";
  };
  const hook = (domain: string, tag: string, id: string, lines: string[]) => {
    if (!lines.length) return;
    fn(id, lines);
    files[`data/${domain}/tags/functions/${tag}.json`] = JSON.stringify({ replace: false, values: [ns + ":" + id] });
  };
  const suffix = shortId(ns);
  const tap = "pwt" + suffix;
  const tick: string[] = [];
  const right: string[] = [];
  const shoot: string[] = [];
  const double: string[] = [];
  const hit: string[] = [];
  const hurt: string[] = [];
  const armorTick: string[] = [];
  const afterHurt: string[] = [];
  const load: string[] = [];
  const mixed = new Set<number>();
  for (const b of unique.values()) {
    const marker = `plw:{pack:"${ns}",key:"${b.key}"}`;
    const match = `SelectedItem.tag{${marker}}`;
    if (b.multi) {
      const positions: [string, string][] = b.slot === "weapon"
        ? [["weapon.mainhand", "SelectedItem.tag"], ["weapon.offhand", "Inventory[{Slot:-106b}].tag"]]
        : [[`armor.${b.slot}`, armorPath(b.slot)]];
      for (const job of b.allowed) {
        mixed.add(job);
        for (const [pos, path] of positions) {
          tick.push(`execute as @a[scores={job=${job}}] if data entity @s ${path}{${marker},act:0} unless data entity @s ${path}{limit:${job}} run item modify entity @s ${pos} ${ns}:job/${job}`);
        }
      }
    }
    // limit:3 不会命中原 right_click/check 的战士分支。只在原职业恢复原生入口。
    if (b.melee && b.changed) {
      if (b.allowed.includes(0)) right.push(`execute if score @s job matches 0 if data entity @s SelectedItem.tag{${marker},act:1} run scoreboard players set @s right_click_run 6`);
      if (b.allowed.includes(2)) right.push(`execute if score @s job matches 2 if data entity @s ${match} run scoreboard players set @s right_click_run 71`);
    }
    if (b.armor && b.combo) {
      registerArmor(b, marker, { ns, fn, load, tick, armorTick, hurt, afterHurt, files, shortId });
      continue;
    }
    const pending: (() => void)[] = [];
    b.casts.forEach(({ ability: a, title }, index) => {
      const sharedEvent = b.casts.some((other, i) => i !== index && other.ability.trigger === a.trigger);
      register(b, match, a, title, index, sharedEvent, pending);
    });
    // 同事件先检查所有条件，再按编辑顺序施放，避免前一技能回血或清怪改变后续判定。
    pending.forEach(emit => emit());
  }

  function register(b: Binding, match: string, a: Ability, title: string, index: number,
    sharedEvent: boolean, pending: (() => void)[]) {
    const id = "combo/" + b.key + (index ? "_" + (index + 1) : "");
    const cd = "pwcd" + shortId(ns + ":" + id);
    load.push(`scoreboard objectives add ${cd} dummy`);
    tick.push(`scoreboard players remove @a[scores={${cd}=1..}] ${cd} 1`);
    const cast = `${ns}:${id}`;
    const arrow = a.trigger === "linked" && b.ranged;
    const who = arrow ? "@p[tag=shooter]" : "@s";
    const start = cast + (arrow ? "_arrow" : "");
    const conditions = ["at " + who];
    if (a.nearby) conditions.push(`if entity @e[tag=monster,distance=..${a.nearby},limit=1]`);
    if (a.chance < 100) {
      files[`${root}/predicates/chance_${a.chance}.json`] = JSON.stringify({
        condition: "minecraft:random_chance", chance: a.chance / 100,
      });
      conditions.push(`if predicate ${ns}:chance_${a.chance}`);
    }
    // 同一事件的所有效果共用一次判定。箭技开始前先检查射手，随后恢复箭的位置。
    const events = a.trigger === "hit" ? hit : a.trigger === "hurt" ? hurt :
      a.trigger === "double" ? double : arrow ? shoot : right;
    const run = sharedEvent ? `run scoreboard players set ${who} ${cd} -1` : `at @s run function ${start}`;
    if (sharedEvent) {
      pending.push(() => events.push(`execute if score ${who} ${cd} matches -1 at @s run function ${start}`));
    }
    if (a.health < 100) {
      fn(id + "_check", [
        `execute store result score #hp ${cd} run data get entity ${who} Health 100`,
        `execute store result score #threshold ${cd} run attribute ${who} minecraft:generic.max_health get ${a.health}`,
        `execute if score #hp ${cd} <= #threshold ${cd} ${run}`,
      ]);
    }
    const dispatch = conditions.join(" ") + " " + (a.health < 100 ? `run function ${cast}_check` : run);
    const gate = (who: string, job: number) => {
      const checks = [`if score ${who} job matches ${job}`, `unless score ${who} inpvp matches 1`,
        `unless score ${who} ${cd} matches 1..`, `if data entity ${who} ${match}`];
      if (b.level) checks.push(`if score ${who} level matches ${b.level}..`);
      // 炼丹师没有普通武器激活格，只能借用附加技能。
      if (b.jobs && job !== 2) checks.push(`if data entity ${who} SelectedItem.tag{act:1}`);
      return checks.join(" ");
    };
    if (a.trigger === "hit") {
      hit.push(`execute ${gate("@s", 0)} at @s if entity @e[tag=warrior_tag,tag=monster,distance=..5,limit=1] unless score attack_multiplier int matches 0 ${dispatch}`);
    } else if (a.trigger === "hurt" || a.trigger === "double") {
      for (const job of b.allowed) events.push(`execute ${gate("@s", job)} ${dispatch}`);
    } else if (arrow) {
      // the_arrow 的 @s 是箭，@p[tag=shooter] 是原数据包在当前同步调用中标记的射手。
      shoot.push(`execute if score ${who} sneak_check matches 1.. ${gate(who, 1)} ${dispatch}`);
      const arrowLines = a.skills.filter(arrowSkill).map(s => `function pld:system/archer_damage/weapon_skill/${s}/main`);
      fn(id + "_arrow", [
        ...isolateNative(arrowLines, who, cd),
        `execute as ${who} at @s run function ${cast}`,
      ]);
    } else {
      for (const job of b.allowed) right.push(`execute if score @s sneak_check matches 1.. ${gate("@s", job)} ${dispatch}`);
    }
    const native = a.skills.filter(s => !arrowSkill(s)).map(s => `function pld:system/warrior_attack/weapon_skills/${s}/main`);
    // 先写入冷却，避免范围伤害产生的新事件再次触发本包。
    const lines = [`scoreboard players set @s ${cd} ${a.cooldown * 20}`,
      ...isolateNative(native, "@s", cd), ...effectCommands(a)];
    lines.push(`title @s actionbar ${JSON.stringify({ text: "联动 · " + title, color: "aqua" })}`);
    fn(id, lines);
  }
  for (const job of mixed) {
    files[`${root}/item_modifiers/job/${job}.json`] = JSON.stringify({ function: "minecraft:set_nbt", tag: `{limit:${job}}` });
  }
  if (double.length) {
    load.push(`scoreboard objectives add ${tap} dummy`);
    files[`${root}/predicates/sneaking.json`] = JSON.stringify({
      condition: "minecraft:entity_properties", entity: "this", predicate: { flags: { is_sneaking: true } },
    });
    tick.push(`scoreboard players remove @a[scores={${tap}=1..}] ${tap} 1`,
      `execute as @a at @s if data entity @s SelectedItem.tag.plw{pack:"${ns}"} run function ${ns}:input`);
    // 第一次按下为 -1，松开后有 8 刻窗口，第二次按下变为 -2 防止长按连发。
    const down = `predicate ${ns}:sneaking`;
    fn("input", [
      `execute if ${down} if score @s ${tap} matches 1.. run function ${ns}:double`,
      `execute if ${down} if score @s ${tap} matches 1.. run scoreboard players set @s ${tap} -2`,
      `execute if ${down} unless score @s ${tap} matches ..-1 run scoreboard players set @s ${tap} -1`,
      `execute unless ${down} if score @s ${tap} matches -1 run scoreboard players set @s ${tap} 8`,
      `execute unless ${down} if score @s ${tap} matches -2 run scoreboard players set @s ${tap} 0`,
    ]);
    fn("double", double);
  }
  if (armorTick.length) {
    fn("armor", armorTick);
    tick.push(`execute as @a at @s run function ${ns}:armor`);
  }
  hook("minecraft", "load", "load", load);
  hook("minecraft", "tick", "tick", tick);
  hook("pld", "right_click/check", "right", right);
  hook("pld", "archer/the_arrow", "shoot", shoot);
  hook("pld", "warrior/when_hurt_entity", "hit", hit);
  if (hurt.length) {
    files[`${root}/advancements/hurt.json`] = JSON.stringify({
      criteria: { hurt: { trigger: "minecraft:entity_hurt_player", conditions: { damage: { blocked: false } } } },
      rewards: { function: ns + ":hurt" },
    });
    fn("hurt", [...hurt, ...afterHurt, `advancement revoke @s only ${ns}:hurt`]);
  }
  return files;
}

// 原技能会写入共用的冷却与套装触发标记。附加技只使用本包冷却，原技能仍走原分支一次。
function isolateNative(calls: string[], who: string, objective: string) {
  if (!calls.length) return [];
  const scores = ["weapon_skill_cool_5ticks", "skill_success"];
  return [
    ...scores.flatMap((score, i) => [
      `scoreboard players set #saved${i} ${objective} ${i ? 0 : -1}`,
      `execute if score ${who} ${score} matches -2147483648.. run scoreboard players operation #saved${i} ${objective} = ${who} ${score}`,
    ]),
    ...calls,
    ...scores.map((score, i) => `scoreboard players operation ${who} ${score} = #saved${i} ${objective}`),
  ];
}
