<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { VILLAGER_TRADES as trades } from "../data/villagerTrades.js";
import { MAP_LOCATIONS } from "../data/mapLocations.js";
import { exchangeRates, foodOffers, purchase, rankFood, recommendFood } from "./foodRanking.js";
import McGuideLink from "./McGuideLink.vue";
import McMapLink from "./McMapLink.vue";
import McTexture from "./McTexture.vue";

const pages = import.meta.glob<string>("../../items/food/**/*.md", {
  query: "?raw", import: "default", eager: true,
});
const offers = foodOffers(trades, pages);
const regions = [...new Set(offers.map(o => o.npc.region))]
  .sort((a, b) => trades.regions[a].order - trades.regions[b].order);
const region = ref("");
const filters = [
  { id: "copper", name: "仅铜钱" },
  { id: "all", name: "全部报价" },
  { id: "gold", name: "仅金元宝" },
] as const;
const currency = ref<(typeof filters)[number]["id"]>("copper");
const rankings = computed(() => ({
  copper: rankFood(offers, region.value, "copper"),
  all: rankFood(offers, region.value, "all"),
  gold: rankFood(offers, region.value, "gold"),
}));
const firstGold = computed(() => rankings.value.all.find(row => row.offer.currency === "gold"));
const rates = exchangeRates(trades);
const budgetUnits = {
  copper: { name: "铜钱", unit: "枚", copper: 1 },
  gold: { name: "金元宝", unit: "个", copper: rates.gold },
  silver: { name: "银票", unit: "张", copper: rates.copperPerNote },
};
const useBudget = ref(false);
const budgetCurrency = ref<keyof typeof budgetUnits>("copper");
const amount = ref<number | "">(6);
const budget = computed(() => typeof amount.value === "number" && Number.isInteger(amount.value)
  && amount.value > 0 && amount.value <= 9999 ? amount.value * budgetUnits[budgetCurrency.value].copper : 0);
const ranked = computed(() => rankings.value[currency.value]);
const recommendation = computed(() => useBudget.value && budget.value && ranked.value.length
  ? recommendFood(ranked.value, budget.value) : null);
const best = computed(() => recommendation.value?.best);
const rows = computed(() => ranked.value.map(row => ({
  ...row,
  purchase: useBudget.value && budget.value ? purchase(row.offer, budget.value) : null,
})));
const limit = 8;
const showAll = ref(false);
const expanded = ref(new Set<string>());
watch([region, currency], () => {
  showAll.value = false;
  expanded.value.clear();
});
function toggle(key: string) {
  if (expanded.value.has(key)) expanded.value.delete(key);
  else expanded.value.add(key);
}
function place(market: string, area: string) {
  const name = MAP_LOCATIONS[market].n;
  const regionName = trades.regions[area].name.split("（")[0];
  return name.includes(regionName) ? name : `${regionName} · ${name}`;
}
</script>

<template>
  <div class="food-ranking">
    <div class="toolbar">
      <label class="region">
        <span>购买地区</span>
        <select v-model="region">
          <option value="">全部地区</option>
          <option v-for="id in regions" :key="id" :value="id">{{ trades.regions[id].name }}</option>
        </select>
      </label>
      <div class="currencies" role="group" aria-label="报价币种">
        <button v-for="filter in filters" :key="filter.id" type="button"
          :aria-pressed="currency === filter.id" @click="currency = filter.id">
          {{ filter.name }} <span>{{ rankings[filter.id].length }}</span>
        </button>
      </div>
      <label class="option">
        <input v-model="useBudget" type="checkbox">
        预算计算
      </label>
    </div>
    <div v-if="useBudget" class="budget">
      <div class="conversion">
        <label>币种
          <select v-model="budgetCurrency" aria-label="预算币种">
            <option v-for="(item, key) in budgetUnits" :key="key" :value="key">{{ item.name }}</option>
          </select>
        </label>
        <label>数量
          <input v-model.number="amount" type="number" aria-label="预算数量" inputmode="numeric"
            min="1" max="9999" step="1" :aria-invalid="!budget">
          {{ budgetUnits[budgetCurrency].unit }}
        </label>
        <span v-if="!budget" role="alert">请输入 1 至 9999 的整数</span>
        <strong v-else-if="budgetCurrency !== 'copper'" aria-live="polite">
          <template v-if="budgetCurrency === 'silver'">可兑 {{ budget / rates.gold }} 个金元宝，</template>折合 {{ budget }} 枚铜钱
        </strong>
      </div>
      <div v-if="recommendation" class="recommendation" aria-live="polite">
        <template v-if="best">
          <div class="choice">
            <span>预算内性价比最高</span>
            <RouterLink :to="best.food.u">
              <McTexture :src="best.food.i" alt="" no-view />
              {{ best.food.n }} × {{ best.plan.count }}
            </RouterLink>
            <span>每枚铜钱恢复 {{ Number(best.score.toFixed(2)) }}</span>
          </div>
          <div class="seller">
            <McMapLink :loc-id="best.market" :coords="best.npc.coords" :region="trades.regions[best.npc.region].name">
              {{ place(best.market, best.npc.region) }}
            </McMapLink>
            <McGuideLink :npc="best.npc.id">{{ best.npc.name }}</McGuideLink>
          </div>
          <div>花费 {{ best.plan.count / best.quantity * best.price }} {{ best.currency === "gold" ? "个金元宝" : "枚铜钱" }}，剩余 {{ best.plan.left }} 枚铜钱。再加 {{ best.copper - best.plan.left }} 枚铜钱可多买 {{ best.quantity }} 份。</div>
        </template>
        <strong v-else>当前预算买不到一整批食物</strong>
        <div v-if="recommendation.gaps.length" class="gaps">
          <strong v-if="best">性价比更高的报价</strong>
          <div v-for="{ offer, missing } in recommendation.gaps" :key="offer.key">
            <RouterLink :to="offer.food.u">{{ offer.food.n }} × {{ offer.quantity }}</RouterLink>
            <span>还差 <b>{{ missing }}</b> 枚铜钱</span>
          </div>
        </div>
      </div>
      <div>按每枚铜钱的综合恢复量推荐，整批购买一种食物。可找皇城<McGuideLink npc="middle/rentong7">钱庄掌柜</McGuideLink>换钱。</div>
    </div>
    <div v-if="currency !== 'copper'" class="rate" role="status">
      <template v-if="firstGold">
        <McTexture src="/assets/panling/minecraft/textures/item/gold_ingot.png" alt="" no-view />
        <template v-if="currency === 'all'">金元宝报价中，{{ firstGold.offer.food.n }}排名最高，综合排名第 {{ firstGold.rank }}。</template>
        1 个金元宝折合 {{ rates.gold }} 枚铜钱。
      </template>
      <template v-else>本地区没有金元宝报价。<button type="button" @click="region = 'middle'">查看皇城报价</button></template>
    </div>
    <table v-if="rows.length" aria-label="食物性价比排行">
      <thead>
        <tr>
          <th scope="col">食物与价格</th>
          <th scope="col" aria-sort="descending">每枚恢复量 ↓</th>
          <th scope="col">饱食度</th>
          <th scope="col">饱和度</th>
          <th scope="col">购买地点与 NPC</th>
        </tr>
      </thead>
      <tbody v-for="({ offer, rank, sellers, purchase: plan }, index) in rows" v-show="showAll || index < limit" :key="offer.key">
        <tr class="entry">
          <th scope="row" class="food">
            <div class="product">
              <span class="rank" :data-rank="rank">{{ rank }}</span>
              <RouterLink :to="offer.food.u" class="food-name">
                <McTexture :src="offer.food.i" alt="" no-view />
                <span>{{ offer.food.n }}</span>
                <span class="price">{{ offer.price }} {{ offer.currency === "gold" ? "金元宝" : "铜钱" }} / {{ offer.quantity }} 份</span>
                <span v-if="offer.currency === 'gold'" class="equivalent">折合 {{ offer.copper }} 铜钱</span>
              </RouterLink>
            </div>
          </th>
          <td class="score">
            <span class="narrow">每枚恢复量</span>
            <strong>{{ Number(offer.score.toFixed(2)) }}</strong>
            <div class="track" aria-hidden="true"><div :style="{ width: 100 * offer.score / rows[0].offer.score + '%' }" /></div>
          </td>
          <td class="hunger"><span class="narrow">饱食度 </span>{{ offer.hunger }}</td>
          <td class="saturation"><span class="narrow">饱和度 </span>{{ offer.saturation }}</td>
          <td class="shops">
            <div v-for="seller in (expanded.has(offer.key) ? sellers : [offer])" :key="seller.npc.id" class="seller">
              <McMapLink :loc-id="seller.market" :coords="seller.npc.coords" :region="trades.regions[seller.npc.region].name">
                {{ place(seller.market, seller.npc.region) }}
              </McMapLink>
              <McGuideLink :npc="seller.npc.id">{{ seller.npc.name }}</McGuideLink>
            </div>
            <button v-if="sellers.length > 1" type="button" :aria-expanded="expanded.has(offer.key)"
              @click="toggle(offer.key)">{{ expanded.has(offer.key) ? "收起同价商家" : `另有 ${sellers.length - 1} 位同价商家` }}</button>
          </td>
        </tr>
        <tr v-if="plan" class="estimate">
          <td colspan="5">
            <div v-if="plan.count" class="totals">
              <strong>可买 {{ plan.count }} 份<span v-if="plan.left">，余 {{ plan.left }} 铜钱</span></strong>
              <span>总饱食度 <b>{{ plan.hunger }}</b></span>
              <span>总饱和度 <b>{{ plan.saturation }}</b></span>
            </div>
            <div v-else class="totals">还差 {{ offer.copper - budget }} 枚铜钱可买 1 批（{{ offer.quantity }} 份）</div>
          </td>
        </tr>
      </tbody>
    </table>
    <button v-if="rows.length > limit" type="button" class="more" :aria-expanded="showAll" @click="showAll = !showAll">
      {{ showAll ? "收起排行" : `查看全部 ${rows.length} 项` }}
    </button>
    <details class="rules">
      <summary>排行计算方式</summary>
      <p>每枚铜钱的综合恢复量 =（单份饱食度 + 单份饱和度）× 购买数量 ÷ 总价（铜钱）。</p>
      <p>同一食物按价格和数量分别排名，恢复量相同则并列。不计食物附加效果、战役限定补给和非货币兑换。</p>
    </details>
  </div>
</template>

<style scoped lang="scss">
.food-ranking {
  --line: var(--vp-c-border, #dedfe3);
  --muted: color-mix(in srgb, var(--vp-c-text) 76%, var(--vp-c-bg));
  --accent: #b23d26;
  --fill: #e96947;
  --soft: color-mix(in srgb, var(--fill) 8%, var(--vp-c-bg));
  --panel: var(--vp-c-bg-alt, #f5f5f6);
  container-type: inline-size;
  font-variant-numeric: tabular-nums;
  line-height: 1.5;
  font-size: .9rem;
  :is(button, select, input, summary, a):focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
  }
}
:root[data-theme="dark"] .food-ranking { --accent: #ffa28b; --fill: #fa876c; }
.toolbar, label, .conversion, .product, .totals, .seller {
  display: flex;
  align-items: center;
  gap: .5rem;
}
.toolbar, .conversion, .totals, .seller { flex-wrap: wrap; }
.toolbar {
  gap: .5rem .75rem;
  padding-block: .25rem .85rem;
  .option { margin-inline-start: auto; }
}
.currencies {
  display: flex;
  background: var(--panel);
  padding: .18rem;
  border-radius: .6rem;
  button {
    flex: auto;
    padding: .38rem .6rem;
    border: none;
    background: transparent;
    white-space: nowrap;
    color: var(--muted);
    span { font-size: .8rem; }
    &:hover { color: var(--accent); }
    &[aria-pressed="true"] {
      background: var(--vp-c-bg);
      color: var(--accent);
      font-weight: 650;
      box-shadow: 0 1px 4px #0002;
    }
  }
}
button, input, select {
  font: inherit;
  color: inherit;
  background: var(--vp-c-bg);
  border: 1px solid var(--line);
  border-radius: .5rem;
  margin: 0;
}
button, input[type="checkbox"], select, .option, summary { cursor: pointer; }
select, .option, input[type="number"] {
  padding: 0 .65rem;
  box-sizing: border-box;
  min-height: 2.35rem;
  &:hover { border-color: var(--accent); }
}
.option {
  gap: .4rem;
  border-radius: .5rem;
  border: 1px solid var(--line);
  &:has(:checked) { background: var(--soft); border-color: var(--fill); color: var(--accent); }
  input { accent-color: var(--accent); width: 1rem; height: 1rem; }
}
.budget, .rate, .rules {
  color: var(--muted);
  font-size: .84rem;
}
.budget {
  background: var(--panel);
  padding: .8rem 1rem;
  border-radius: .6rem;
  margin-bottom: .8rem;
}
.conversion {
  margin-bottom: .45rem;
  gap: .5rem 1rem;
  color: var(--vp-c-text);
  select, input { font-size: 1rem; }
  input { width: 5.3rem; }
  [role="alert"] { color: var(--accent); }
}
.recommendation {
  background: var(--vp-c-bg);
  border-radius: .5rem;
  padding: .7rem .85rem;
  margin: .65rem 0;
  display: grid;
  gap: .4rem;
  color: var(--vp-c-text);
  .choice, .choice a, .seller, .gaps div {
    display: flex;
    align-items: center;
    flex-flow: row wrap;
    gap: .25rem .7rem;
  }
  .choice span:first-child {
    color: var(--accent);
    background: var(--soft);
    border-radius: .3rem;
    padding: .16rem .4rem;
    font-weight: 600;
  }
  .choice a { font-size: 1.05rem; font-weight: 650; gap: .4rem; }
  .choice img { width: 1.6rem; height: 1.6rem; margin: 0; image-rendering: pixelated; }
  .choice span:last-child { color: var(--muted); }
  .gaps {
    border-top: 1px dashed var(--line);
    padding-top: .5rem;
    div { justify-content: space-between; margin-top: .25rem; }
    b { color: var(--accent); }
  }
}
.rate {
  margin-bottom: .7rem;
  img { width: 1.15rem; height: 1.15rem; margin: 0 .25rem 0 0; vertical-align: middle; image-rendering: pixelated; }
  button { padding: .35rem .55rem; color: var(--accent); }
}
.food-ranking table {
  display: table;
  table-layout: fixed;
  width: 100%;
  overflow: visible;
  border-spacing: 0;
  border-collapse: separate;
  margin: 0;
  font-size: inherit;
  :is(th, td, tr) { border: 0; background: transparent; }
  th, td {
    padding: .8rem .35rem;
    text-align: center;
    vertical-align: middle;
    white-space: normal;
    box-sizing: border-box;
  }
  th:first-child, th:last-child, .shops { text-align: start; }
  thead th {
    padding-block: .65rem;
    color: var(--muted);
    font-weight: 600;
    font-size: .84rem;
    background: var(--panel);
    &:first-child { padding-inline-start: .9rem; border-radius: .55rem 0 0 .55rem; width: 30%; }
    &:nth-child(2) { color: var(--accent); width: 17%; }
    &:nth-child(3), &:nth-child(4) { width: 11%; }
    &:last-child { border-radius: 0 .55rem .55rem 0; }
  }
  tbody tr:last-child > * { border-bottom: 1px solid var(--line); }
  tbody:hover { background: color-mix(in srgb, var(--panel) 60%, transparent); }
  .estimate td { padding: 0 .35rem .7rem; }
}
.product { gap: .75rem; }
.rank {
  display: grid;
  place-items: center;
  font-size: .85rem;
  font-weight: 650;
  color: var(--muted);
  flex: 0 0 1.6rem;
  height: 1.6rem;
  border-radius: 50%;
  &[data-rank="1"] { color: #784706; background: #ffe19a; }
  &[data-rank="2"] { color: #425269; background: #e1e8f1; }
  &[data-rank="3"] { color: #85421c; background: #f7d4bc; }
}
.product .food-name {
  display: grid;
  grid-template-columns: 2.25rem 1fr;
  align-items: center;
  gap: .12rem .65rem;
  color: var(--vp-c-text);
  font-weight: 650;
  font-size: 1rem;
  line-height: 1.4;
  text-decoration: none;
  &:hover { color: var(--accent); }
  img {
    width: 100%;
    margin: 0;
    aspect-ratio: 1;
    object-fit: contain;
    image-rendering: pixelated;
    grid-row: 1 / 3;
  }
}
.price { color: var(--muted); font-size: .82rem; font-weight: 400; }
.equivalent { grid-column: 2; color: var(--accent); font-weight: 500; font-size: .8rem; }
.score strong { color: var(--accent); font-size: 1.12rem; font-weight: 700; }
.track {
  width: 4.5rem;
  margin: .22rem auto 0;
  background: var(--panel);
  &, div { height: .28rem; border-radius: .2rem; }
  div { background: var(--fill); }
}
.seller {
  align-items: flex-start;
  flex-direction: column;
  gap: .16rem;
  :deep(.mc-map-link__anchor) { font-style: normal; text-decoration: none; }
  :deep(.mc-map-link__anchor:hover) { text-decoration: underline; }
  & + & { border-top: 1px dashed var(--line); margin-top: .5rem; padding-top: .5rem; }
}
.shops button, .more {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: .55rem;
  &::after {
    content: "";
    width: .38rem;
    height: .38rem;
    border: solid currentColor;
    border-width: 0 1.5px 1.5px 0;
    transform: translateY(-.1rem) rotate(45deg);
  }
  &[aria-expanded="true"]::after { transform: translateY(.1rem) rotate(225deg); }
}
.shops button {
  padding: .28rem .55rem;
  margin-top: .3rem;
  color: var(--muted);
  font-size: .8rem;
  background: var(--panel);
  border: none;
  &:hover { color: var(--accent); }
}
.totals {
  background: var(--soft);
  border-radius: .45rem;
  padding: .54rem .85rem;
  gap: .3rem 1.25rem;
  font-size: .84rem;
  text-align: start;
  strong { color: var(--accent); margin-inline-end: auto; }
  b { white-space: nowrap; }
}
.more {
  min-height: 2.55rem;
  width: 100%;
  margin-top: .8rem;
  color: var(--accent);
  font-weight: 600;
  &:hover { background: var(--soft); border-color: var(--accent); }
}
.rules {
  margin-top: .65rem;
  summary { padding-block: .4rem; }
  p { margin: .3rem 0; line-height: 1.7; }
}
.narrow { display: none; }
@container (max-width: 42rem) {
  .food-ranking table {
    &, tbody, .estimate, .estimate td { display: block; }
    thead { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
    tbody {
      border: 1px solid var(--line);
      border-radius: .75rem;
      padding: .85rem;
      & + tbody { margin-top: .6rem; }
    }
    .entry {
      display: grid;
      grid-template-columns: auto 1fr auto;
      grid-template-areas: "food food score" "hunger saturation score" "shops shops shops";
      align-items: center;
      gap: .35rem .9rem;
    }
    tbody tr:last-child > *, .estimate td { padding: 0; border: none; }
    td, th { padding: 0; text-align: start; }
    .score { text-align: end; }
    .shops { padding-top: .25rem; font-size: .84rem; }
  }
  .food { grid-area: food; }
  .product { gap: .45rem; }
  .product .food-name { grid-template-columns: 1.95rem 1fr; gap: .12rem .5rem; }
  .score { grid-area: score; }
  .shops { grid-area: shops; }
  .hunger { grid-area: hunger; }
  .saturation { grid-area: saturation; }
  .track { margin-inline-end: 0; width: 3.9rem; }
  .narrow { display: inline; color: var(--muted); font-size: .8rem; }
  .score .narrow { display: block; }
  .seller { flex-direction: row; gap: .3rem .75rem; }
  .totals { margin-top: .6rem; gap: .15rem .8rem; padding: .5rem; }
  .totals strong { flex-basis: 100%; }
}
@container (max-width: 46rem) {
  .toolbar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: .55rem;
    .option { grid-column: 2; grid-row: 1; }
    .currencies { grid-row: 2; grid-column: 1 / -1; }
    .currencies button { padding: .5rem .1rem; }
  }
  .region { grid-row: 1; grid-column: 1; }
  .region select { min-width: 0; width: 100%; font-size: 1rem; }
  .region span { position: absolute; clip-path: inset(50%); }
}
@container (max-width: 23rem) {
  .budget { padding: .7rem; }
  .conversion, .conversion label { gap: .4rem; }
  .conversion :is(select, input) { padding-inline: .35rem; }
}
@container (max-width: 21rem) {
  .food-ranking table .entry { gap: .4rem; }
  .product .food-name { grid-template-columns: 1fr; }
  .food-name img { display: none; }
  .equivalent { grid-column: 1; }
  .currencies button { font-size: .8rem; white-space: normal; }
  .option { padding-inline: .15rem; }
}
</style>
