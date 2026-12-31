import type { NpcTradeDef, TradeItemDef, VillagerTradesData } from "../data/villagerTrades.js";

// 同一地区的商家可能分布在不同城镇，按 NPC 区分地图入口。
const markets: Record<string, string> = {
  "middle/food1": "ImperialCity:南门市集",
  "middle/food2": "ImperialCity:南门市集",
  "middle/food3": "ImperialCity:南门市集",
  "middle/food4": "ImperialCity:南门市集",
  "middle/tong21a": "ImperialCity:六十岚茶楼 / 益茶轩",
  "middle/tong21a_2": "ImperialCity:六十岚茶楼 / 益茶轩",
  "middle/tong21b": "ImperialCity:九道茶坊",
  "middle/tong21b_2": "ImperialCity:九道茶坊",
  "ren/tong6": "ren:杂货铺",
  "xian/tong6": "xian:杂货铺",
  "yao/tong6": "yao:杂货铺",
  "zhan/zhantong6": "zhan:补给室",
  "shen/tong6": "shen:杂货铺",
  "east/tong6": "east:龙须镇",
  "south/foodsouth": "south:沙漠客栈",
  "south/tong6": "south:绿洲小镇",
  "west/travelling_trader": "west:废弃的金矿小镇",
  "penglai/tong6": "Penglai:蓬莱客栈",
  "qiansi/tong6": "south:千丝谷/千丝谷商铺",
};

interface Offer {
  key: string;
  food: TradeItemDef & { u: string };
  hunger: number;
  saturation: number;
  currency: "copper" | "gold";
  price: number;
  copper: number;
  quantity: number;
  score: number;
  npc: NpcTradeDef;
  market: string;
}

export function exchangeRates(trades: VillagerTradesData) {
  const bank = trades.npcs.find(n => n.id === "middle/rentong7");
  function rate(from: string, to: string) {
    const deal = bank?.recipes.find(([buy, count, second, , sell]) =>
      count === 1 && second < 0 && trades.items[buy].id === from && trades.items[sell].id === to);
    if (!deal) throw new Error(`钱庄缺少兑换交易：${from} → ${to}`);
    return deal[5];
  }
  const gold = rate("gold", "copper");
  const silver = rate("silver", "gold");
  return { gold, silver, copperPerNote: gold * silver };
}

export function purchase(offer: Offer, budget: number) {
  const count = Math.floor(budget / offer.copper) * offer.quantity;
  return {
    count, left: budget % offer.copper,
    hunger: count * offer.hunger,
    saturation: Math.round(count * offer.saturation * 10) / 10,
  };
}

export function foodOffers(trades: VillagerTradesData, pages: Record<string, string>) {
  const rates = exchangeRates(trades);
  const nutrition = new Map<string, { hunger: number; saturation: number }>();
  for (const [path, page] of Object.entries(pages)) {
    const stats = page.match(/<McFoodStats\b[^>]*>/)?.[0];
    if (!stats) continue;
    const hunger = Number(stats.match(/:hunger="([\d.]+)"/)?.[1]);
    const saturation = Number(stats.match(/:saturation="([\d.]+)"/)?.[1] ?? 0);
    if (!Number.isFinite(hunger + saturation)) throw new Error(`食物属性有误：${path}`);
    nutrition.set(path.slice(path.indexOf("/items/food/")).replace(/\.md$/, ".html"), { hunger, saturation });
  }
  const offers: Offer[] = [];
  for (const npc of trades.npcs) {
    for (const [buy, price, second, , sell, quantity] of npc.recipes) {
      const currency = trades.items[buy].id;
      const food = trades.items[sell];
      if (second >= 0 || !food.u?.startsWith("/items/food/")) continue;
      if (currency !== "copper" && currency !== "gold") continue;
      const stats = nutrition.get(food.u);
      if (!stats || !markets[npc.id]) throw new Error(`缺少食物属性或购买地点：${npc.id} / ${food.n}`);
      const copper = currency === "gold" ? rates.gold * price : price;
      // 单份恢复量精确到十分位，先按整数合计，避免并列名次受浮点误差影响。
      const tenths = Math.round((stats.hunger + stats.saturation) * 10);
      offers.push({
        key: [sell, currency, price, quantity].join("-"),
        food: { ...food, u: food.u }, ...stats, currency, price, copper, quantity, npc, market: markets[npc.id],
        score: tenths * quantity / (10 * copper),
      });
    }
  }
  return offers.sort((a, b) => b.score - a.score);
}

export function rankFood(offers: Offer[], region: string, currency: "all" | Offer["currency"]) {
  const groups = new Map<string, { offer: Offer; sellers: Offer[]; rank: number }>();
  let previous: number | undefined;
  let rank = 0;
  for (const offer of offers) {
    if (region && offer.npc.region !== region) continue;
    if (currency !== "all" && offer.currency !== currency) continue;
    const existing = groups.get(offer.key);
    if (existing) {
      existing.sellers.push(offer);
      continue;
    }
    if (offer.score !== previous) rank = groups.size + 1;
    previous = offer.score;
    groups.set(offer.key, { offer, sellers: [offer], rank });
  }
  return [...groups.values()];
}

// 只比较筛选后的整批报价，沿用排行的每枚铜钱综合恢复量。
export function recommendFood(rows: ReturnType<typeof rankFood>, budget: number) {
  const best = rows.find(({ offer }) => offer.copper <= budget);
  const gaps = rows
    .filter(row => !best || row.rank < best.rank)
    .map(({ offer }) => ({ offer, missing: offer.copper - budget }));
  return {
    best: best ? { ...best.offer, plan: purchase(best.offer, budget) } : null,
    gaps,
  };
}
