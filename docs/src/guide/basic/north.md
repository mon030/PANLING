---
title: 深入玄水湖泊
icon: solar:snowflake-bold-duotone
index: true
category:
  - 基础教程
  - 游戏指南
prev: ./birdtest
next: ./turtletest
---

## 水族村庄

从皇城往西北走，前往玄水湖泊的<McMapLink loc-id="north:水族村庄">水族村庄</McMapLink>。进村后跟着[北部主线](/stories/sidestory/north.md)帮祭司准备洄游祭的供品。

1. 找<McGuideLink npc="north/northmain1">水族族长-水渊</McGuideLink>，用一枚<McGuideLink item="/items/function/npc_bubble.html">NPC对话泡泡</McGuideLink>换取[《住在湖底的民族》](/stories/sidestory/north.md#水族族长-水渊)。
2. 往西北走，把书交给<McGuideLink npc="north/northmain2">水族祭司-洛禾</McGuideLink>，换取[《洄游祭的准备工作》](/stories/sidestory/north.md#水族祭司-洛禾1)。
3. 交给洛禾**《洄游祭的准备工作》和 10 条生鱼**，换取[《玄武的认可》](/stories/sidestory/north.md#水族祭司-洛禾2)。

洛禾收的「一般鱼」是<McGuideLink item="/items/common/fish/fish.html">生鱼</McGuideLink>。没带钓竿就回到族长附近，往南上到村庄上层。<McGuideLink npc="north/northtong">顾小汉</McGuideLink>出售<McGuideLink item="/equipments/fishingrod/fishing_rod0.html">顾小汉的旧钓竿</McGuideLink>，每根 20 <McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink>。

## 五行祭台

拿到《玄武的认可》后，还要在洛禾附近的五座祭台上供奉元素。打开每座祭台的漏斗，把对应的**普通元素恰好 10 个放在正中间的第三格**。放在第一格、分成两叠或多放都不能通过。

在焱砂大漠用土元素换过药的，先补足 10 个再来。手里只剩精炼土元素时，到皇城铁匠铺找<McGuideLink npc="middle/tong8">元素精炼师</McGuideLink>，用 2 个<McGuideLink item="/items/common/element/refined/rearth.html">精炼土元素</McGuideLink>换回 10 个普通土元素。

![五行祭台](https://i.111666.best/image/SLvbfm6jsvuQFBjq3rkw1k.jpeg)

| 供品 | 投放位置 |
| --- | --- |
| <McGuideLink item="/items/common/element/normal/metal.html">金元素</McGuideLink> × 10 | <McMapLink loc-id="north:水族村庄" name="金祭台漏斗" coords="-341 18 -694">金祭台漏斗</McMapLink> |
| <McGuideLink item="/items/common/element/normal/wood.html">木元素</McGuideLink> × 10 | <McMapLink loc-id="north:水族村庄" name="木祭台漏斗" coords="-343 18 -696">木祭台漏斗</McMapLink> |
| <McGuideLink item="/items/common/element/normal/water.html">水元素</McGuideLink> × 10 | <McMapLink loc-id="north:水族村庄" name="水祭台漏斗" coords="-342 18 -698">水祭台漏斗</McMapLink> |
| <McGuideLink item="/items/common/element/normal/fire.html">火元素</McGuideLink> × 10 | <McMapLink loc-id="north:水族村庄" name="火祭台漏斗" coords="-340 18 -699">火祭台漏斗</McMapLink> |
| <McGuideLink item="/items/common/element/normal/earth.html">土元素</McGuideLink> × 10 | <McMapLink loc-id="north:水族村庄" name="土祭台漏斗" coords="-338 18 -697">土祭台漏斗</McMapLink> |

面朝北，金祭台在左后方。从金祭台顺时针走，依次是木、水、火、土。放齐后，到<McMapLink loc-id="north:水族村庄" name="五座祭台中间" coords="-340 19 -696">五座祭台中间</McMapLink>确认供奉。看到「你向玄武神供奉了祭品,获得了进入祭坛和神庙的许可」，再从村庄东侧的出口前往[玄武祭坛](./turtletest.md)。

**组队时轮流供奉。** 每次只给一人许可，成功后五座祭台的供品都会清空。确认前取出多余物品，让还没拿到许可的队友单独站到中央。

<div class="pl-advanced">

::: info 漏斗槽位判定

`pld:system/altars/turtle/turtlecheck` 直接用 `hopper{Items:[{Slot:2b,Count:10b,...}]}` 校验五座漏斗的中间格（`Slot:2b`）是否恰有 10 个对应普通元素；放在其他格位、数量不等于 10 或混入其他物品均不匹配。五座同时通过后清空全部漏斗，并将该玩家的 `turtle_incheck` 设为 `1`。

:::

</div>
