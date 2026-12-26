---
title: "息壤"
index: true
order: 4
icon: solar:earth-bold-duotone
editLink: false
category:
  - 道具图鉴
  - 功能道具图鉴
  - 副本与试炼道具
itemIds:
  - instance5_dirt
---

![息壤](/assets/panling/minecraft/textures/item/slime_ball.png)

## 基本信息

- **产出副本**：[圣山](../../../mobs/instance5.md)（第一阶段八卦阵 · 兑泽阵眼）
- **获取方式**：兑泽阵眼激活期间，击杀场地内不断生长与分裂的<McGuideLink mob="instance5/boss_49_slime">幼年沼精</McGuideLink>、<McGuideLink mob="instance5/swamp_adult_slime">成年沼精</McGuideLink>、<McGuideLink mob="instance5/boss_44_slime">巨大沼精</McGuideLink>（及其分裂体）均 100% 掉落 1 枚息壤。
- **机制用途**：
  - 兑泽阵眼开启时，场地内会生成 4 片踏入即赋予中毒 II 的灵魂沙毒沼，分布在<McMapLink loc-id="Penglai:圣山内部/假盘古战斗" name="兑泽漏斗·玄武柱南侧" coords="3087 127 -1794">玄武柱南侧</McMapLink>、<McMapLink loc-id="Penglai:圣山内部/假盘古战斗" name="兑泽漏斗·青龙柱旁" coords="3146 127 -1857">青龙柱旁</McMapLink>、<McMapLink loc-id="Penglai:圣山内部/假盘古战斗" name="兑泽漏斗·盘古正前方" coords="3173 127 -1834">盘古正前方</McMapLink>和<McMapLink loc-id="Penglai:圣山内部/假盘古战斗" name="兑泽漏斗·朱雀柱旁" coords="3145 127 -1816">朱雀柱旁</McMapLink>。
  - 向每处漏斗投入 **16 枚息壤**（4 处合计 **64 枚**）即可将该片毒沼还原为草方块并关闭对应刷怪点；4 处毒沼全部填平后即可破除兑泽阵眼。击破本轮盘古内核后，系统会自动清空玩家背包中剩余的息壤。

<div class="pl-advanced">

::: info 漏斗满仓判定
`pld:instances/instance5/swamp/start_up` 在 4 处漏斗的首格（`Slot:0b`）各预置 48 枚 `panling:instance5_dirt`，其余 4 格由不可堆叠物品占位；投入 16 枚补满 64 枚即触发比较器满仓信号还原毒沼。
:::

</div>

## 描述

~~~minecraft-lore
§7§o从沼精上取回的神土
§7§o寄宿着「生息」，是称「息壤」
~~~

## 掉落来源

<McItemDrops :item-ids="['instance5_dirt']" />
