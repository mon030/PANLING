---
title: 老战士的旧盾
description: 战士如何准备岩烤肉和银票，在千丝谷找到邵斌，换取旧盾并解锁「固若金汤」。
index: true
order: 1
icon: solar:shield-minimalistic-bold-duotone
editLink: false
category:
  - 进阶指南
  - 游戏指南
---

<McGuideLink item="/equipments/armor/shield.html">老战士的旧盾</McGuideLink>是一面镶着红色玉石的重盾，只有**战士**能举起。前往千丝谷前，备好 **5 份岩烤肉和 1 张银票**。

## 旧盾兑换 {#在哪里换盾}

[茶馆情报](../../stories/other/tea/tea2.md)中提到的「世外桃源」指的是焱砂大漠的<McMapLink loc-id="south:千丝谷">千丝谷</McMapLink>。过吊桥后，到桥下的<McMapLink loc-id="south:千丝谷/老战士">老战士隐居处</McMapLink>找到<McGuideLink npc="qiansi/chat9">邵斌</McGuideLink>，交付岩烤肉和银票换取旧盾。

![千丝谷吊桥下，戴面具、系红腰带的邵斌站在石阶旁的木栏前](https://i.111666.best/image/Rh6DqaBjdn48CpXA70kwt1.jpeg)

| 所需物品 | 在哪里准备 |
| --- | --- |
| 5 份<McGuideLink item="/items/food/food3.html">岩烤肉</McGuideLink> | 战神族的<McGuideLink npc="zhan/zhantong6">补给室管理员</McGuideLink>每份收 2 枚<McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink>。也可以在皇城找<McGuideLink npc="middle/tong21a_2">茶楼小二</McGuideLink>，每份收 1 个<McGuideLink item="/items/function/currency/gold.html">金元宝</McGuideLink>。 |
| 1 张<McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink> | 在皇城找<McGuideLink npc="middle/rentong7">钱庄掌柜</McGuideLink>，用 10 个金元宝兑换。 |

在皇城备齐两样物品共需 **15 个金元宝**。交给邵斌的岩烤肉不能用普通牛排代替。

## 举盾与格挡 {#拿到旧盾后}

旧盾放在副手，按住右键举盾，抵挡**正面的物理伤害**。怪物从侧后方靠近时，转身面向它。部分攻击即使从正面打来，也能破盾。

旧盾不消耗耐久。弓箭手和炼丹师无法举盾，使用时会看到「这面盾太重了,举不起来」。

战士首次获得旧盾时，会解锁成就 **「固若金汤」**，获得 **10 点资历**。

<div class="pl-advanced">

::: info 职业锁定的基底替换机制

旧盾通过每秒执行的 `pld:system/shield_1s_player` 动态切换原版基底物品来限制职业：邵斌售出及非战士持有的未激活形态实为棕色染料基底（`minecraft:brown_dye{id:"panling:shield",acts:0}`），无法按右键举盾。战士（`job=0`）持有 `acts:0` 形态时，系统自动将其替换为带 `Unbreakable:1b` 的原版盾牌基底（`minecraft:shield{id:"panling:shield",acts:1}`）；弓箭手或炼丹师（`job ≥ 1`）拿到 `acts:1` 盾牌时则会立即被换回 `acts:0` 并收到举不起来的提示。

:::

</div>
