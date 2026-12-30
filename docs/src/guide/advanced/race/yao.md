---
title: 妖族专属支线
description: 向龙鳞之森的神木妖精换取红色缎带，到绿洲小镇找荻野。圣山通关后从叶灵谷丹药铺追查内丹的来历。
index: true
order: 3
icon: solar:leaf-bold-duotone
category:
  - 进阶指南
  - 游戏指南
  - 种族专属支线
---

| 任务 | 接取条件 | 主要奖励 |
| --- | --- | --- |
| [神木妖精的愿望](#side) | 妖族 | 银票 1 张、生命上限 +2、移动速度 +5% |
| [丹药与妖族内丹的必然性？](#truth) | 本族主线通关，资历点 300、本族好感 50 | 生命上限 +2 |

## 神木妖精的愿望 {#side}

从<McMapLink loc-id="east:青龙祭坛">青龙祭坛</McMapLink>往东走，到<McMapLink loc-id="east:神木妖精">神木</McMapLink><McQuickCommand command="633 54 384" label="坐标" icon-only />北面。树干上绕着一圈红缎带，<McGuideLink npc="east/ye1">神木妖精</McGuideLink>站在缎带下方的树根上。用 1 枚<McGuideLink item="/items/task/proof/zm1.html">妖族证明</McGuideLink>换取<McGuideLink item="/items/task/story.html#ye">红色的缎带</McGuideLink>。另花 1 枚证明可换剧情书[《神木妖精的愿望》](/stories/yao/tree.md#ye1)。

![龙鳞之森中缠着红缎带的神木，妖精站在伸向草地的树根上](https://i.111666.best/image/VaqjXLKmaYuMpssWrWLMux.jpeg)

### 绿洲小镇的杂货铺

到焱砂大漠的<McMapLink loc-id="south:绿洲小镇">绿洲小镇</McMapLink>，往东南找挂蓝底「货」字牌的摊位。沿木阶走到<McGuideLink npc="south/tong6">杂货铺掌柜</McGuideLink>身旁，面向摊位内侧，在「将物品交给杂货铺掌柜」牌子下的<McMapLink loc-id="south:绿洲小镇" name="漏斗" coords="9 48 827">漏斗</McMapLink><McQuickCommand command="9 48 827" label="坐标" icon-only />投入缎带。

![绿洲小镇东南的杂货铺，木棚前挂着蓝底货字牌](https://i.111666.best/image/Uh1BtV5N7hed0o1C1vnIE1.jpeg)

传入里间后，可用 1 枚<McGuideLink item="/items/function/npc_bubble.html">NPC 对话泡泡</McGuideLink>向<McGuideLink npc="south/ye2">杂货铺老板荻野</McGuideLink>换取[《最重要的人》](/stories/yao/tree.md#ye2)。转身按「和荻野交谈完毕之后由此离开」旁的石按钮，传回镇上即完成任务，无需再回神木。

获得 1 张<McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink>，生命上限 +2、移动速度 +5%，妖族好感 +14、人族好感 +10。首次取得「最重要的人」成就，资历点 +20。

<div class="pl-advanced">

::: info 杂货铺漏斗与结算判定

漏斗 `9 47 827` 首格检出 `panling:ye` 时，`pld:system/ex_yao/check` 将 `9 48 827` 半径 `5` 格内未完成的妖族玩家（`race=1`）传入里间 `5 35 823` 并清空漏斗。按下离房按钮执行 `pld:system/ex_yao/reward`，将 `ex_yao` 设为 `1`，发放银票并增加 `racefriend1 +14`、`racefriend4 +10`。

:::

</div>

## 丹药与妖族内丹的必然性？ {#truth}

达到[真相任务开启条件](./README.md#requirements)后，在叶灵谷、皇城和蓬莱岛依次换取 5 本对话书。每本需要 1 枚妖族证明，靠近相应 NPC 打开书，点击交谈。

到叶灵谷的<McMapLink loc-id="yao:丹药铺">丹药铺</McMapLink><McQuickCommand command="2656 89 895" label="坐标" icon-only />。沿木桥走到蓝底「丹」字牌前，进树干里的铺子找<McGuideLink npc="yao/yaomain4">炼丹铺掌柜</McGuideLink>。

![叶灵谷丹药铺，入口在两侧藤蔓之间](https://i.111666.best/image/ZuHubRS2b5MYLOkz7ig70R.jpeg)

1. 到<McMapLink loc-id="ImperialCity:丹药铺">皇城丹药铺</McMapLink>找<McGuideLink npc="middle/yh2">药童</McGuideLink>，再进<McMapLink loc-id="ImperialCity:江山社稷">皇宫</McMapLink>找<McGuideLink npc="middle/renmain5">大内总管李公公</McGuideLink>。
2. [乘船上蓬莱岛](../../basic/penglai.md)，向<McMapLink loc-id="Penglai:太上君府">太上君府</McMapLink>门前任一投入口交 1 条<McGuideLink item="/items/common/fish/salmon.html">生鲑鱼</McGuideLink>或<McGuideLink item="/items/food/food0.html">琼浆鲑鱼</McGuideLink>。找<McGuideLink npc="penglai/tong1a">太上老君</McGuideLink>交谈，打开更新后的书领取<McGuideLink item="/items/task/story.html#yao_hide_key">太上老君书房的钥匙</McGuideLink>。
3. 面向府内两处入口，将钥匙投入左侧的<McMapLink loc-id="Penglai:太上君府" name="书房投入口" coords="333 33 -715">书房投入口</McMapLink><McQuickCommand command="333 33 -715" label="坐标" icon-only />。右侧红圈通往试炼之池。
4. 进书房后，再向<McGuideLink npc="penglai/yh5">书房里的太上老君</McGuideLink>换书交谈。等书本更新，按按钮离开，获得「真相：妖」、20 资历点和 2 点生命上限。

<div class="pl-scene-pair">

![太上君府门前，两侧均可投入鲑鱼](https://i.111666.best/image/PICXcs98I3R1BeImNOV7Un.jpeg)

![府内左侧为书房，右侧红圈通往试炼之池](https://i.111666.best/image/jbcRhAhUw6ACeCB15prDYI.jpeg)

</div>

<div class="pl-advanced">

::: info 妖族真相阶段与交谈坐标

`trigger_yao_hide` 取值 `1`～`5` 依次校验玩家位于叶灵谷炼丹铺掌柜（`2656 89 895`）、皇城药童（`253 49 26`）、李公公（`172 66 -158`）、府内太上老君（`339 33 -716`）、书房太上老君（`336 16 -716`）半径 `5` 格内，将 `process_yao_hide` 依次推进至 `2`、`4`、`6`、`8`、`10`。`process_yao_hide=8` 时启用 `trigger_yao_hide_item=1` 领取 `panling:yao_hide_key`；漏斗 `333 32 -715` 检出钥匙后，将半径 `4` 格内满足 `race=1, process_yao_hide ≥ 8` 且未完成的最近玩家传入书房。

:::

</div>

[神木妖精的愿望原文](/stories/yao/tree.md) · [妖族真相剧情](/stories/yao/hidden.md) · [五族任务一览](./README.md)
