import type { SimulatedSpotResult, UpgradeActionStep, UpgradeBillItem } from "./materialPlannerEngine.ts";

type Stock = Record<string, number>;
export type RouteStrategy = "fast" | "safe" | "compact";
export const tokens = Array.from({ length: 5 }, (_, i) => "instance" + (i + 1) + "_collection");
export const cores = ["helmet", "chestplate", "leggings", "boots"].map(slot => "core_iron_armor_" + slot).concat("core_iron_weapon");
const coins: Stock = { copper: 1, gold: 10, silver: 100 };
const elements = ["metal", "wood", "water", "fire", "earth"];
export interface ExchangeStep {
  npc: string;
  url: string;
  detail: string;
}
const exchangePages: Record<string, string> = {
  古董收购员: "middle.html#npc-tong14", 庙公: "east.html#npc-teren",
  温泉客栈: "south.html#npc-tezhan", 王员外: "south.html#npc-te20",
  叶灵谷竹简管理员: "yao.html#npc-tong20", 皇城竹简管理员: "middle.html#npc-tong20",
  篆元真人: "south.html#npc-texian", 墓园的白骨精: "north.html#npc-teyao",
  破庙: "north.html#npc-te16", 雨竹: "north.html#npc-te17", 陈大夫: "west.html#npc-teshen",
  元素精炼师: "middle.html#npc-tong8", 钱庄: "middle.html#npc-rentong7", 药童: "penglai.html#npc-tong2c",
};
export function exchangeStep(npc: string, detail: string, src = ""): ExchangeStep {
  const i = tokens.indexOf(src);
  const page = i < 0 ? exchangePages[npc] :
    ["east", "south", "west", "west", "penglai"][i] + ".html#npc-trader_instance" + (i + 1);
  const url = page ? "/npcs/" + page : "/guide/advanced/enchanting.html";
  return { npc, url, detail };
}
type Recipe = [source: string, cost: number, output: number, npc: string];
const tokenTrades = (cost: number, output = 1): Recipe[] =>
  tokens.map(id => [id, cost, output, "对应副本旅行收藏家"]);
const recipes: Record<string, Recipe[]> = {
  acore3: [["old_lock", 1, 1, "古董收购员"], ["teren", 30, 1, "庙公"]],
  wcore3: [["teren", 60, 1, "庙公"]],
  acore4: [["tezhan", 20, 1, "温泉客栈"], ["te1", 20, 1, "王员外"]],
  wcore4: [["tezhan", 40, 1, "温泉客栈"], ["te1", 40, 1, "王员外"]],
  acore5: tokenTrades(2),
  wcore5: tokenTrades(4),
  enchant_stonepart: [["enchanted_book", 2, 3, "叶灵谷竹简管理员"], ["enchanted_book", 1, 1, "皇城竹简管理员"],
    ...tokenTrades(1, 8), ["enchant_stone_t3_any", 1, 16, "锻造台敲碎"]],
  yy1: [["medicinal_liquor", 2, 1, "古董收购员"], ["teren", 30, 2, "庙公"]],
  yy2: [["texian", 20, 3, "篆元真人"], ["teyao", 20, 3, "墓园的白骨精"], ["medicinal_liquor", 20, 1, "古董收购员"], ...tokenTrades(1, 4)],
  yy3: [["te2", 20, 2, "破庙"], ...tokenTrades(2)],
  yy40: [["teshen", 20, 4, "陈大夫"]],
  yy41: [["teshen", 20, 4, "陈大夫"]],
};
for (const id of elements) recipes[id] = [["r" + id, 1, 5, "元素精炼师"]];
export const exchangeInputs = [...new Set(Object.values(recipes).flat().map(r => r[0])), "te3", ...Object.keys(coins)];
const EPS = 1e-7;

// 速率表展示单项长期均值。整单规划另按整组交易，不能将同一组原料换给多个目标。
export function effectiveRate(res: SimulatedSpotResult, id: string) {
  const qty = (key: string) => (res.drops.find(d => d.itemId === key)?.perHourRate ?? 0) / 60;
  if (coins[id]) return res.drops.reduce((n, d) =>
    n + d.perHourRate / 60 * (coins[d.itemId] || (d.meta.category === "junk" ? d.meta.sellCopper : 0)), 0) / coins[id];
  let rate = qty(id);
  const seen = new Set<string>();
  for (const [source, cost, out] of recipes[id] ?? []) {
    if (seen.has(source)) continue;
    seen.add(source);
    rate += (qty(source) + (source === "te2" ? qty("te3") * 8 : 0)) * out / cost;
  }
  return rate;
}

export function runsForOne(probability: number, confidence: number) {
  if (probability >= 1) return 1;
  if (probability <= 0 || confidence <= 0 || confidence >= 1) return null;
  return Math.ceil(Math.log1p(-confidence) / Math.log1p(-probability));
}

function addDrops(pool: Stock, spot: SimulatedSpotResult, mins: number) {
  for (const d of spot.drops) {
    const n = d.perHourRate * mins / 60;
    if (d.meta.category === "junk") pool.copper += n * d.meta.sellCopper;
    else if (coins[d.itemId]) pool.copper += n * coins[d.itemId];
    else pool[d.itemId] = (pool[d.itemId] ?? 0) + n;
  }
}

// 以实物为先，保留同种信物的锻造需求后才兑换。不同副本的零散信物不能拼单。
function spend(pool: Stock, row: UpgradeBillItem, need: number, name: (id: string) => string, notes?: ExchangeStep[]) {
  const id = row.itemId;
  const unit = coins[id] || 1;
  const key = coins[id] ? "copper" : id;
  const direct = Math.min(need, Math.floor(((pool[key] || 0) + EPS) / unit));
  pool[key] = (pool[key] || 0) - direct * unit;
  let left = need - direct;
  for (const [src, cost, output, npc] of recipes[id] ?? []) {
    if (!left) break;
    if (src === "te2" && pool.te3 >= 1) {
      const count = Math.min(Math.floor(pool.te3), Math.max(0, Math.ceil((Math.ceil(left / output) * cost - (pool.te2 || 0)) / 8)));
      pool.te3 -= count;
      pool.te2 = (pool.te2 || 0) + count * 8;
      if (count) notes?.push(exchangeStep("雨竹", name("te3") + " ×" + count + " 换 " + name("te2") + " ×" + count * 8));
    }
    const times = Math.min(Math.ceil(left / output), Math.floor(((pool[src] || 0) + EPS) / cost));
    if (times <= 0) continue;
    pool[src] -= times * cost;
    notes?.push(exchangeStep(npc, name(src) + " ×" + times * cost + " → " + row.meta.name + " ×" + times * output, src));
    left = Math.max(0, left - times * output);
  }
  return left;
}

export function planRoutes(
  bill: UpgradeBillItem[], inventory: Stock, spots: SimulatedSpotResult[], strategy: RouteStrategy,
  name: (id: string) => string,
) {
  const available = spots.filter(s => s.safety !== "locked");
  const pool: Stock = { ...inventory, copper: 0 };
  const steps: UpgradeActionStep[] = [];
  const trades: ExchangeStep[] = [];
  const groups = new Map<SimulatedSpotResult, { minutes: number; runs: number; items: Map<string, number> }>();
  const firstSpot = (id: string) => available.find(s => s.spot.dungeonConfig?.firstClearCoreId === id);
  const priority = (row: UpgradeBillItem) => row.firstClear ? 0 : cores.includes(row.itemId) ? 1 :
    tokens.includes(row.itemId) ? 2 : coins[row.itemId] ? 5 : recipes[row.itemId]?.some(r => tokens.includes(r[0])) ? 3 : 4;
  const ordered = [...bill].sort((a, b) => priority(a) - priority(b));
  // 同面额先用，剩余货币只折算一次。直接目标优先于所有可选的兑换。
  for (const row of bill) pool[row.itemId] = Math.max(0, row.owned - row.required);
  pool.copper = Object.entries(coins).reduce((n, [id, unit]) =>
    n + Math.max(0, (inventory[id] || 0) - (bill.find(b => b.itemId === id)?.required || 0)) * unit, 0);
  for (const row of ordered) {
    if (!row.deficit) continue;
    const left = spend(pool, row, row.deficit, name, trades);
    row.exchangeCredit = row.deficit - left;
    if (row.exchangeCredit && coins[row.itemId]) trades.push(exchangeStep("钱庄", "换取 " + row.meta.name + " ×" + row.exchangeCredit));
    row.deficit = left;
    if (!left) row.status = "exchange";
  }
  const remaining = new Map(ordered.map(row => [row, row.deficit]));
  const rateCache = new Map(ordered.map(row => [row, available.map(s => effectiveRate(s, row.itemId))]));
  const bestRates = new Map(ordered.map(row => [row, Math.max(0, ...rateCache.get(row)!)]));
  function schedule(spot: SimulatedSpotResult, minutes: number, first?: UpgradeBillItem) {
    const group = groups.get(spot) ?? { minutes: 0, runs: 0, items: new Map<string, number>() };
    group.minutes += minutes;
    if (spot.runMinutes) group.runs += Math.round(minutes / spot.runMinutes);
    groups.set(spot, group);
    addDrops(pool, spot, minutes);
    if (first) pool[first.itemId] = (pool[first.itemId] || 0) + 1;
    for (const row of ordered) {
      const need = remaining.get(row)!;
      if (!need) continue;
      // 先记录伴生的直接掉落，兑换在对应目标轮到时统一处理。
      const key = coins[row.itemId] ? "copper" : row.itemId;
      const unit = coins[row.itemId] || 1;
      const used = Math.min(need, Math.floor(((pool[key] || 0) + EPS) / unit));
      if (!used) continue;
      pool[key] -= used * unit;
      remaining.set(row, need - used);
      const label = row.meta.name + (row === first ? "（含首通）" : "");
      group.items.set(label, (group.items.get(label) || 0) + used);
      if (!row.recommendedSpotId) {
        row.recommendedSpotId = spot.spot.id;
        row.recommendedSpotName = spot.spot.shortName;
      }
    }
    return group;
  }

  for (const row of ordered) {
    const first = row.firstClear ? firstSpot(row.itemId) : undefined;
    if (first?.runMinutes && remaining.get(row)) {
      schedule(first, first.runMinutes, row);
      row.estimatedMinutes = Math.ceil(first.runMinutes);
      row.status = "first";
    }
  }
  for (const row of ordered) {
    if (!row.deficit) continue;
    const before = remaining.get(row)!;
    const need = spend(pool, row, before, name, trades);
    remaining.set(row, need);
    if (!need) {
      if (row.status !== "first") row.status = "along";
      if (!row.recommendedSpotName) row.recommendedSpotName = "随路线兑换";
      continue;
    }
    let best: { spot: SimulatedSpotResult; minutes: number; score: number } | undefined;
    for (const [i, spot] of available.entries()) {
      const rate = rateCache.get(row)![i];
      if (rate <= 0) continue;
      const unit = spot.runMinutes || 1;
      const covers = (count: number) => {
        const trial = { ...pool };
        addDrops(trial, spot, count * unit);
        return spend(trial, row, need, name) === 0;
      };
      let lo = 0, hi = Math.max(1, Math.ceil(need / rate / unit));
      while (hi < 1e9 && !covers(hi)) hi *= 2;
      if (!covers(hi)) continue;
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (covers(mid)) hi = mid;
        else lo = mid;
      }
      const minutes = hi * unit;
      // 只给其他目标的直接掉落计入节时，避免把同份信物重复计分。
      let saved = 0;
      for (const other of ordered) {
        const fastest = bestRates.get(other)!;
        if (other === row || !remaining.get(other) || !fastest || coins[other.itemId]) continue;
        const direct = spot.drops.find(d => d.itemId === other.itemId)?.perHourRate || 0;
        saved += Math.min(remaining.get(other)!, direct * minutes / 60) / fastest;
      }
      const risk = strategy === "safe" ? (spot.safety === "hard" ? 8 : spot.safety === "optimal" ? 1.35 : 1) : 1;
      const travel = strategy === "compact" && !groups.has(spot) ? 15 : 0;
      const score = (minutes - Math.min(minutes * 0.6, saved)) * risk + travel;
      if (!best || score < best.score) best = { spot, minutes, score };
    }
    if (!best) {
      const locked = spots.find(s => s.safety === "locked" &&
        (s.spot.dungeonConfig?.firstClearCoreId === row.itemId ||
          s.spot.dungeonConfig?.guaranteedRewards.some(r => r.itemId === row.itemId)));
      row.status = locked ? "locked" : "unknown";
      row.recommendedSpotName = locked ? locked.spot.shortName + " · " + locked.safetyLabel :
        cores.includes(row.itemId) ? "请检查首通与金宝箱设置" : "未找到可用来源";
      row.recommendedSpotId = "";
      continue;
    }
    const { spot, minutes } = best;
    const previousMinutes = groups.get(spot)?.minutes || 0;
    const group = schedule(spot, minutes);
    const toTrade = remaining.get(row)!;
    if (toTrade) {
      const rest = spend(pool, row, toTrade, name, trades);
      remaining.set(row, rest);
      if (rest) throw new Error("兑换原料不足 " + row.itemId);
      group.items.set("收集原料换取" + row.meta.name, toTrade);
    }
    row.status = "farm";
    row.estimatedMinutes += Math.ceil(group.minutes) - Math.ceil(previousMinutes);
    row.recommendedSpotId = spot.spot.id;
    row.recommendedSpotName = spot.spot.shortName;
  }
  let totalEstimatedMinutes = 0;
  for (const [spot, group] of groups) {
    const cfg = spot.spot.dungeonConfig;
    const keys = cfg && spot.chestsEnabled ? [
      ["铜", cfg.copperChests], ["银", cfg.silverChests], ["金", cfg.goldChestLootId ? 1 : 0],
    ].filter(([, n]) => n).map(([key, n]) => key + "钥匙 ×" + Number(n) * group.runs) : [];
    const mins = Math.ceil(group.minutes);
    totalEstimatedMinutes += mins;
    steps.push({ step: steps.length + 1, title: spot.spot.shortName + (group.runs ? " · " + group.runs + " 趟" : ""),
      detail: [...Array.from(group.items, ([label, count]) => label + " ×" + count), ...keys].join("、"),
      spotId: spot.spot.id, spotOrNpcUrl: spot.spot.mapUrl,
      estimatedMinutes: mins });
  }
  return { steps, totalEstimatedMinutes, trades };
}
