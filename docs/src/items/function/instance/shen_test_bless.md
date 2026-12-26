---
title: "祝福-盘古命脉"
index: true
order: 10
icon: solar:heart-shine-bold-duotone
editLink: false
category:
  - 道具图鉴
  - 功能道具图鉴
  - 副本与试炼道具
itemIds:
  - shen_test_bless
  - shen_test_bless0
---

| 祝福-盘古命脉\[启\] | 祝福-盘古命脉\[熄\] |
| :---: | :---: |
| ![祝福-盘古命脉[启]](/assets/panling/minecraft/textures/item/totem_of_undying.png) | ![祝福-盘古命脉[熄]](/assets/panling/panling/textures/item/shen_test.png) |

## 基本信息

- **所属试炼**：[盘古试炼](../../../mobs/trials.md)（神族领地）
- **获取方式**：首次完整通过盘古试炼全部五关（山川、日月、林、星辰、海）并结算后解锁「盘古命脉」试炼祝福，可在随身菜单书中切换激活该祝福并随时领取祝福结晶（同一时间仅可激活一种试炼祝福）。
- **技能与增益**：
  - **主动【命脉续接】**：未处于冷却时发放为 `祝福-盘古命脉[启]`（不死图腾基底），主手或副手持握时可抵挡一次致死伤害；触发免死后进入 **8 分钟** 冷却并自动替换为 `祝福-盘古命脉[熄]`，待冷却结束时自动恢复为 `[启]` 形态。
  - **被动【生机】**：激活盘古命脉且种族庇佑生效期间，非神族玩家常驻 **生命提升 III**（+12 点最大生命值）；自身已为神族（自带生命提升庇佑）的玩家则转为常驻 **抗性提升 I**。

<div class="pl-advanced">

`[启]` 为不死图腾基底（`panling:shen_test_bless`），触发原版图腾免死进度 `pld:system/test_bless/shen` 后将共用冷却 `bless_cool` 设为 `2400`（每 4 刻减 1，合 8 分钟），同时清除背包内剩余 `[启]` 并替换为胡萝卜钓竿基底的 `[熄]`（`CustomModelData:10`）；冷却归零且 `test_bless_act=0` 时自动换回 `[启]`。

</div>

## 描述

### 祝福-盘古命脉\[启\] / \[熄\]

~~~minecraft-lore
§a【命脉续接】§b手持时，避免一次死亡，8分钟冷却时间
§a【生机】§b持有祝福者生命力提升
§7§o神祖盘古祝福的结晶
§7§o握在手里可以感受到生命和活力
~~~
