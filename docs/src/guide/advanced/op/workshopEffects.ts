export const effects = [
  ["damage", "范围伤害"], ["slowness", "群体减速"], ["instant_health", "瞬间治疗"],
  ["weakness", "群体虚弱"], ["glowing", "标记怪物"], ["regeneration", "生命恢复"],
  ["resistance", "抗性提升"], ["speed", "速度"], ["strength", "力量"],
  ["jump_boost", "跳跃提升"], ["absorption", "伤害吸收"], ["fire_resistance", "防火"],
];
export const particles = [
  ["snowflake", "雪花"], ["flame", "火焰"], ["electric_spark", "电火花"], ["heart", "爱心"],
  ["happy_villager", "绿星"], ["cloud", "云雾"], ["totem_of_undying", "不死图腾"], ["end_rod", "星光"],
];
export const sounds = [
  ["block.amethyst_block.chime", "紫水晶鸣响"], ["entity.player.attack.sweep", "横扫"],
  ["item.firecharge.use", "火焰弹"], ["entity.generic.explode", "爆炸"],
  ["block.glass.break", "碎冰"], ["entity.player.levelup", "升级"], ["entity.experience_orb.pickup", "经验球"],
];
export const hostile = (id: string) => ["damage", "slowness", "weakness", "glowing"].includes(id);
export const instant = (id: string) => id === "damage" || id === "instant_health";
export const maxEffects = 16;
export const newEffect = (id = "damage") => ({ id, strength: 1, duration: 5, radius: 5, damage: 8 });
type Effect = ReturnType<typeof newEffect>;

export function effectDefaults() {
  return {
    effects: [] as Effect[], name: "", chance: 100, health: 100, nearby: 0,
    particle: "", shape: "burst", spread: 3, sound: "", volume: 80, pitch: 100, audible: false,
  };
}
type Settings = ReturnType<typeof effectDefaults>;
type Legacy = { effect?: string; duration?: number; strength?: number; radius?: number };
export const numeric = (n: unknown, min: number, max: number, fallback: number) =>
  typeof n === "number" && Number.isInteger(n) && n >= min && n <= max ? n : fallback;

export function cleanEffects(input: Settings & Legacy) {
  const a = effectDefaults();
  const rows = Array.isArray(input.effects) && input.effects.length ? input.effects
    : input.effect ? [{ ...input, id: input.effect, damage: 8 }] : [];
  for (const e of rows.slice(0, maxEffects)) {
    if (!effects.some(([id]) => id === e?.id)) continue;
    a.effects.push({
      id: e.id, strength: numeric(e.strength, 1, 5, 1), duration: numeric(e.duration, 1, 60, 5),
      radius: numeric(e.radius, 1, 16, 5), damage: numeric(e.damage, 1, 100, 8),
    });
  }
  if (typeof input.name === "string") a.name = input.name.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 18);
  a.health = numeric(input.health, 1, 100, 100);
  a.nearby = numeric(input.nearby, 0, 16, 0);
  a.chance = numeric(input.chance, 1, 100, 100);
  if (particles.some(([id]) => id === input.particle)) a.particle = input.particle;
  a.shape = input.shape === "ring" ? "ring" : "burst";
  a.spread = numeric(input.spread, 1, 16, 3);
  if (sounds.some(([id]) => id === input.sound)) a.sound = input.sound;
  a.pitch = numeric(input.pitch, 50, 200, 100);
  a.volume = numeric(input.volume, 10, 100, 80);
  a.audible = input.audible === true;
  return a;
}

const label = (list: string[][], id: string) => list.find(row => row[0] === id)![1];

export function describeEffects(a: Settings, continuous = false) {
  const conditions = [
    a.health < 100 && `生命 ≤ ${a.health}%`,
    a.nearby && `${a.nearby} 格内有怪物`,
    a.chance < 100 && `概率 ${a.chance}%`,
  ].filter(Boolean).join(" · ");
  const names = a.effects.map(e => label(effects, e.id));
  const title = a.name || (names.length > 1 ? names.join(" + ") : names[0]) || "光效";
  const lines = a.effects.map(e => {
    const target = hostile(e.id) ? e.radius + " 格内怪物" : "自身";
    const power = e.id === "damage" ? e.damage + " 点" : e.strength + " 级";
    return `${target} · ${label(effects, e.id)} ${power}` +
      (instant(e.id) ? "" : continuous ? " · 穿戴期间" : ` · ${e.duration} 秒`);
  });
  if (a.particle) lines.push(`粒子 · ${label(particles, a.particle)} · ${a.shape === "ring" ? "环形" : "扩散"} ${a.spread} 格`);
  if (a.sound) lines.push(`音效 · ${label(sounds, a.sound)} · ${a.audible ? "附近玩家" : "仅自己"}`);
  return { conditions, title, lines };
}

export function effectCommands(a: Settings) {
  const lines: string[] = [];
  for (const e of a.effects) {
    const target = hostile(e.id) ? `@e[tag=monster,distance=..${e.radius}]` : "@s";
    if (e.id === "damage") {
      // 同巨锤撼地 action.mcfunction。盘灵伤害入口接收两位定点数，内部结算护甲、保护和抗性。
      lines.push(`scoreboard players set #temp entity_hurt_temp ${e.damage * 100}`,
        "tag @s add if_death_count",
        `execute as ${target} run function pld:pre/damage/public_damage_entity`,
        "tag @s remove if_death_count");
    } else {
      lines.push(`effect give ${target} minecraft:${e.id} ${instant(e.id) ? 1 : e.duration} ${e.strength - 1} true`);
    }
  }
  if (a.particle) {
    const cmd = `particle minecraft:${a.particle}`;
    if (a.shape === "ring") {
      for (let i = 0; i < 24; i++) {
        const angle = Math.PI * i / 12;
        const x = (a.spread * Math.cos(angle)).toFixed(3);
        const z = (a.spread * Math.sin(angle)).toFixed(3);
        lines.push(`${cmd} ~${x} ~0.35 ~${z} 0.08 0.12 0.08 0.01 2 normal @a[distance=..32]`);
      }
    } else {
      const delta = (a.spread / 3).toFixed(3);
      lines.push(`${cmd} ~ ~1 ~ ${delta} 0.4 ${delta} 0.05 48 normal @a[distance=..32]`);
    }
  }
  if (a.sound) {
    const target = a.audible ? "@a[distance=..16]" : "@s";
    lines.push(`playsound minecraft:${a.sound} player ${target} ~ ~ ~ ${a.volume / 100} ${a.pitch / 100}`);
  }
  return lines;
}
