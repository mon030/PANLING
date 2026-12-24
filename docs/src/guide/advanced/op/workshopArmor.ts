import { effectCommands, hostile, instant } from "./workshopEffects.ts";
import type { bindAbility } from "./workshopSkills.ts";

type Binding = ReturnType<typeof bindAbility>;
type Ability = Binding["casts"][number]["ability"];
type Output = {
  ns: string;
  fn: (id: string, lines: string[]) => void;
  shortId: (text: string) => string;
  files: Record<string, string>;
  load: string[];
  tick: string[];
  armorTick: string[];
  hurt: string[];
  afterHurt: string[];
};

const slots: Record<string, number> = { head: 103, chest: 102, legs: 101, feet: 100 };
export const armorPath = (slot: string) => `Inventory[{Slot:${slots[slot]}b}].tag`;

// 穿戴常驻效果与受伤、低血量触发的自身增益只短时续期。
// 不用 effect clear，避免误删药水、原数据包和其他防具提供的同类效果。
function lease(a: Ability, id: string, age: string, out: Output) {
  const worn = a.trigger === "worn";
  const statuses = a.effects.filter(e => !instant(e.id) && (worn || !hostile(e.id)));
  if (!statuses.length) return;
  const ticks = worn ? 60 : Math.max(...statuses.map(e => e.duration)) * 20;
  const refresh: string[] = [];
  const start = `${out.ns}:${id}_refresh`;
  out.load.push(`scoreboard objectives add ${age} dummy`);
  // 单独处理生命恢复。一级恢复每 50 刻才治疗一次，持续刷新 1 秒效果将永远无法治疗。
  for (const e of statuses) {
    const target = hostile(e.id) ? `@e[tag=monster,distance=..${e.radius}]` : "@s";
    const give = (seconds: number) => `effect give ${target} minecraft:${e.id} ${seconds} ${e.strength - 1} true`;
    if (e.id === "regeneration") {
      const seconds = worn ? 3 : e.duration;
      for (let t = 0; t < seconds; t += 3) {
        refresh.push(`execute if score @s ${age} matches ${t * 20} run ${give(Math.min(3, seconds - t))}`);
      }
    } else {
      refresh.push(worn ? give(1) : `execute if score @s ${age} matches ..${e.duration * 20 - 20} run ${give(1)}`);
    }
  }
  out.fn(id + "_refresh", refresh);
  const update = [
    `scoreboard players operation #elapsed ${age} = @s ${age}`,
    `scoreboard players operation #elapsed ${age} %= #interval ${age}`,
    `execute if score #elapsed ${age} matches 0 run function ${start}`,
    `scoreboard players add @s ${age} 1`,
    `execute if score @s ${age} matches ${ticks}.. run scoreboard players set @s ${age} ${worn ? 0 : -1}`,
  ];
  out.load.push(`scoreboard players set #interval ${age} 10`);
  out.fn(id + "_update", update);
  return {
    cancel: `execute if score @s ${age} matches 0.. run scoreboard players reset @s ${age}`,
    tick: [
      ...(worn ? [`execute unless score @s ${age} matches 0.. run scoreboard players set @s ${age} 0`] : []),
      `execute if score @s ${age} matches 0.. run function ${out.ns}:${id}_update`,
    ],
    activate: [`scoreboard players set @s ${age} 0`, `function ${out.ns}:${id}_update`],
  };
}

export function registerArmor(b: Binding, marker: string, out: Output) {
  const { ns, fn, load, tick, armorTick, hurt, afterHurt, files, shortId } = out;
  const path = armorPath(b.slot);
  const match = `if data entity @s ${path}{${marker}${b.jobs ? ",act:1" : ""}}`;
  const checks = [match, "unless score @s inpvp matches 1", "unless entity @s[gamemode=spectator]"];
  if (b.level) checks.push(`if score @s level matches ${b.level}..`);
  if (b.jobs) {
    checks.push("if score @s job matches 0..2");
    for (const job of [0, 1, 2]) {
      if (!b.allowed.includes(job)) checks.push(`unless score @s job matches ${job}`);
    }
  }
  const gate = checks.join(" ");
  const monitor: string[] = [];
  const release: string[] = [];
  const pending: string[] = [];
  const base = "armor/" + b.key;
  const active = "pwar" + shortId(ns + ":" + base);
  for (const [index, { ability: a, title }] of b.casts.entries()) {
    const id = "combo/" + b.key + (index ? "_" + (index + 1) : "");
    const cast = ns + ":" + id;
    const suffix = shortId(cast);
    const cd = "pwcd" + suffix;
    const worn = a.trigger === "worn";
    const status = lease(a, id, "pwfx" + suffix, out);
    if (status) {
      monitor.push(...status.tick);
      release.push(status.cancel);
    }
    // 瞬时效果与声光按技能间隔触发。受伤、低血量对怪物施加的状态只命中施放时的目标。
    const actions = effectCommands({ ...a, effects: a.effects.filter(e => instant(e.id) || (!worn && hostile(e.id))) });
    if (worn && !actions.length) continue;
    load.push(`scoreboard objectives add ${cd} dummy`);
    tick.push(`scoreboard players remove @a[scores={${cd}=1..}] ${cd} 1`);
    const lines = [`scoreboard players set @s ${cd} ${a.cooldown * 20}`, ...actions];
    if (!worn) {
      if (status) lines.push(`scoreboard players set @s ${active} 1`, ...status.activate);
      lines.push(`title @s actionbar ${JSON.stringify({ text: title, color: "aqua" })}`);
    }
    fn(id, lines);
    if (worn) {
      pending.push(`execute unless score @s ${cd} matches 1.. run function ${cast}`);
      continue;
    }
    const conditions = [`unless score @s ${cd} matches 1..`];
    if (a.nearby) conditions.push(`if entity @e[tag=monster,distance=..${a.nearby},limit=1]`);
    if (a.chance < 100) {
      files[`data/${ns}/predicates/chance_${a.chance}.json`] = JSON.stringify({
        condition: "minecraft:random_chance", chance: a.chance / 100,
      });
      conditions.push(`if predicate ${ns}:chance_${a.chance}`);
    }
    const hp = [
      `execute store result score #hp ${cd} run data get entity @s Health 100`,
      `execute store result score #threshold ${cd} run attribute @s minecraft:generic.max_health get ${a.health}`,
    ];
    const ready = `run scoreboard players set @s ${cd} -1`;
    const fire = `execute if score @s ${cd} matches -1 ${gate} at @s run function ${cast}`;
    if (a.trigger === "low") {
      // 只在进入低血量区间时尝试一次，不能把一次概率判定变成每刻重掷。
      const latch = "pwlo" + suffix;
      load.push(`scoreboard objectives add ${latch} dummy`);
      monitor.push(...hp,
        `execute if score #hp ${cd} > #threshold ${cd} run scoreboard players set @s ${latch} 0`,
        `execute if score #hp ${cd} <= #threshold ${cd} unless score @s ${latch} matches 1 ${conditions.join(" ")} ${ready}`,
        `execute if score #hp ${cd} <= #threshold ${cd} run scoreboard players set @s ${latch} 1`);
      release.push(`execute if score @s ${latch} matches 0.. run scoreboard players reset @s ${latch}`);
      pending.push(fire);
    } else {
      if (a.health < 100) {
        fn(id + "_check", [...hp, `execute if score #hp ${cd} <= #threshold ${cd} ${ready}`]);
      }
      hurt.push(`execute ${gate} at @s ${conditions.join(" ")} ${a.health < 100 ? "run function " + cast + "_check" : ready}`);
      afterHurt.push(fire);
    }
  }
  if (!monitor.length && !pending.length) return;
  fn(base, [...monitor, ...pending]);
  if (!release.length) {
    armorTick.push(`execute ${gate} run function ${ns}:${base}`);
    return;
  }
  // 每件装备只检查一次穿戴资格。卸下、失活、进入 PVP 时清掉续期状态，冷却仍倒计时。
  load.push(`scoreboard objectives add ${active} dummy`);
  fn(base + "_release", [...release, `scoreboard players reset @s ${active}`]);
  armorTick.push(
    `execute if score @s ${active} matches 1 run scoreboard players set @s ${active} 0`,
    `execute ${gate} run scoreboard players set @s ${active} 1`,
    `execute if score @s ${active} matches 1 run function ${ns}:${base}`,
    `execute if score @s ${active} matches 0 run function ${ns}:${base}_release`);
}
