import { defineAsyncComponent } from "vue";
import { defineClientConfig } from "vuepress/client";
import McFoodStats from "./components/McFoodStats.vue";
import McItemTips from "./components/McItemTips.vue";
import McNpcCoords from "./components/McNpcCoords.vue";
import McNpcTips from "./components/McNpcTips.vue";
import McQuickCommand from "./components/McQuickCommand.vue";
import McTexture from "./components/McTexture.vue";
import PwaUpdate from "./components/PwaUpdate.vue";
import McAdvancementToasts from "./components/McAdvancementToasts.vue";
import { setupPreferences } from "./preferences.js";
import { setupPwa, visit } from "./pwa/client.js";

/**
 * 全局组件注册。
 * 除 McFoodStats 和高级提示入口外，其余组件及其关联的大型数据索引（forgeRecipes / equipments /
 * villagerTrades / lootTables / mapLocations 等）全部通过 defineAsyncComponent 按需拆包，
 * 避免所有页面首屏都加载 1 MB 以上的主包。VuePress SSR 会在构建期解析异步组件，不影响静态 HTML 输出。
 */
export default defineClientConfig({
  rootComponents: [PwaUpdate, McAdvancementToasts],
  enhance({ app, router }) {
    if (typeof window !== "undefined") {
      setupPreferences();
      setupPwa();
      router.afterEach((to, _from, failure) => {
        if (!failure) visit(to.path);
      });
    }
    app.component("McFoodStats", McFoodStats);
    app.component("McItemTips", McItemTips);
    app.component("McNpcCoords", McNpcCoords);
    app.component("McNpcTips", McNpcTips);
    app.component("McQuickCommand", McQuickCommand);
    app.component("McTexture", McTexture);

    app.component("McAdvancementViewer", defineAsyncComponent(() => import("./components/McAdvancementViewer.vue")));
    app.component("McAlchemyRecipe", defineAsyncComponent(() => import("./components/McAlchemyRecipe.vue")));
    app.component("McArmorViewer", defineAsyncComponent(() => import("./components/McArmorViewer.vue")));
    app.component("McEquipmentCalc", defineAsyncComponent(() => import("./components/McEquipmentCalc.vue")));
    app.component("McFireworkViewer", defineAsyncComponent(() => import("./components/McFireworkViewer.vue")));
    app.component("McFoodRanking", defineAsyncComponent(() => import("./components/McFoodRanking.vue")));
    app.component("McForgeRecipe", defineAsyncComponent(() => import("./components/McForgeRecipe.vue")));
    app.component("McItemDrops", defineAsyncComponent(() => import("./components/McItemDrops.vue")));
    app.component("McItemTrades", defineAsyncComponent(() => import("./components/McItemTrades.vue")));
    app.component("McLootTable", defineAsyncComponent(() => import("./components/McLootTable.vue")));
    app.component("McMapLink", defineAsyncComponent(() => import("./components/McMapLink.vue")));
    app.component("McMapButtons", defineAsyncComponent(() => import("./components/McMapButtons.vue")));
    app.component("McMaterialPlanner", defineAsyncComponent(() => import("./components/McMaterialPlanner.vue")));
    app.component("McGuideLink", defineAsyncComponent(() => import("./components/McGuideLink.vue")));
    app.component("McGuideRoute", defineAsyncComponent(() => import("./components/McGuideRoute.vue")));
    app.component("McHeartRoute", defineAsyncComponent(() => import("./components/McHeartRoute.vue")));
    app.component("McMobCard", defineAsyncComponent(() => import("./components/McMobCard.vue")));
    app.component("McModelViewer", defineAsyncComponent(() => import("./components/McModelViewer.vue")));
    app.component("McNpcTrades", defineAsyncComponent(() => import("./components/McNpcTrades.vue")));
    app.component("McPotionEffects", defineAsyncComponent(() => import("./components/McPotionEffects.vue")));
    app.component("McStoryTrades", defineAsyncComponent(() => import("./components/McStoryTrades.vue")));
  },
});
