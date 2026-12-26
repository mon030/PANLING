---
title: "祝福-战神之力"
index: true
order: 11
icon: mdi:sword-cross
editLink: false
category:
  - 道具图鉴
  - 功能道具图鉴
  - 副本与试炼道具
itemIds:
  - zhan_test_bless
---

![祝福-战神之力](/assets/panling/panling/textures/item/zhan_test.png)

## 基本信息

- **所属试炼**：[蚩尤试炼](../../../mobs/trials.md)（战神隐居地）
- **获取方式**：首次完整通过蚩尤试炼全部五关（心、力、体、技、速）并结算后解锁「战神之力」试炼祝福，可在随身菜单书中切换激活该祝福并随时领取祝福结晶（同一时间仅可激活一种试炼祝福）。
- **技能与增益**：
  - **主动【嗜血心眼】**：主手或副手持握结晶（另一手使用已激活武器或炼丹炉）时，近战物理攻击命中目标触发 **瞬间治疗 I**（回复 4 点生命值，冷却 **4 秒**）；远程物理攻击命中目标同样触发 **瞬间治疗 I**（冷却 **8 秒**）。
  - **被动【战神律动】**：激活战神之力且种族庇佑生效期间，常驻 **力量 I**。

<div class="pl-advanced">

近战（`pld:system/test_bless/zhan0`）与投射物命中（`zhan1`）分别检查一手持 `panling:zhan_test_bless`、另一手武器带 `act:1, type:1`（近战额外兼容炼丹师持 `CustomModelData:1, type:1` 初始丹炉，远程无此兼容分支）。触发给予 `instant_health 1 0`（4 点生命），并将共用冷却 `bless_cool` 设为 `20`（近战 4 秒）或 `40`（远程 8 秒）。

</div>

## 描述

~~~minecraft-lore
§c【嗜血心眼】§b手持时，近战/远程物理攻击击中目标后回血，冷却时间4秒/8秒
§c【战神律动】§b持有祝福者物理伤害提升
§7§o战神蚩尤祝福的结晶
§7§o握在手里可以感受到暴动和力量
~~~
