---
title: "祝福-女娲守护"
index: true
order: 9
icon: solar:shield-star-bold-duotone
editLink: false
category:
  - 道具图鉴
  - 功能道具图鉴
  - 副本与试炼道具
itemIds:
  - ren_test_bless
---

![祝福-女娲守护](/assets/panling/panling/textures/item/ren_test.png)

## 基本信息

- **所属试炼**：[女娲试炼](../../../mobs/trials.md)（人族禁地）
- **获取方式**：首次完整通过女娲试炼全部五关（金、木、水、火、土）并结算后解锁「女娲守护」试炼祝福，可在随身菜单书中切换激活该祝福并随时领取祝福结晶（同一时间仅可激活一种试炼祝福）。
- **技能与增益**：
  - **主动【谷息】**：主手或副手持握时右键使用，获得 5 秒 **饱和 III**（瞬间回满饱食度与饱和度），冷却时间 5 分钟。
  - **被动【适应力】**：激活女娲守护且种族庇佑生效期间，非人族玩家常驻 **抗性提升 I**；自身已为人族（自带抗性庇佑）的玩家则转为常驻 **生命提升 III**（+12 点最大生命值）。

<div class="pl-advanced">

右键胡萝卜钓竿基底的 `panling:ren_test_bless` 调用 `pld:system/test_bless/ren/main`，赋予 5 秒 `saturation` 等级 2，并将三种试炼祝福共用的 `bless_cool` 设为 `1500`（每 4 刻减 1，合 5 分钟；战役 `inpvp=1` 期间暂停）。被动由 `test_bless_act=4` 与 `raceeffect=1` 共同控制。

</div>

## 描述

~~~minecraft-lore
§6【谷息】§b使用后回复大量饱食度，5分钟冷却时间
§6【适应力】§b持有祝福者抵抗性提升
§7§o人祖女娲祝福的结晶
§7§o握在手里可以感受到安抚和宁静
~~~
