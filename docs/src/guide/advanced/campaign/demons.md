---
title: 斩妖除魔
description: 人族佣兵与妖族守卫争夺 11 棵树屋，附南北路线、伐木判定、装备强化与道具刷新位置。
index: true
order: 2
icon: ph:sword-duotone
editLink: false
category:
  - 进阶指南
  - 游戏指南
  - 战役
---

<script setup>
import CampaignStart from "./CampaignStart.vue";
</script>

人族佣兵团要在 15 分钟内伐倒妖族居住的 11 棵妖树。守卫队只需保住其中一棵。佣兵团按伐倒的棵数获得功勋，守卫队按守住森林的时间获得功勋。

## 战役准备

| 项目 | 说明 |
| --- | --- |
| 开战条件 | 双方各至少 3 人。进攻方须达到 10 级，人族友好度不低于 0 |
| 建议配置 | 10 级起，4 对 4。佣兵可分为两组，每组一人站板、一人掩护 |
| 装备与补给 | 场内配发武器、防具及食物。无需准备特定阶级装备、消耗品或支线道具 |
| 时间 | [报名准备](./README.md#参与战役) 15 分钟，伐木限时 15 分钟 |

<div class="pl-advanced">

::: details OP 单人测试 · 跳过等待和人数限制

<CampaignStart :battle="2" />

:::

</div>

**佣兵团**到<McMapLink loc-id="ren:「斩妖除魔」战役发起点" coords="1662 181 187">人族领地的岗楼</McMapLink><McQuickCommand command="1662 181 187" label="坐标" />，在<McGuideLink npc="ren/pvp2_atk">佣兵团长-柳伯</McGuideLink>身旁按木柱上的按钮，进内室逐人报名。任务原文见[进攻方指南](/stories/battles/demons.md#pvp2_atk)。

![岗楼内柳伯与木柱下方的按钮](https://i.111666.best/image/kdxCIOpB6WAPhZSJhw0jKD.jpeg)

**守卫队**在准备期到<McMapLink loc-id="east:「斩妖除魔」战役 防守方参与点" coords="404 50 80">龙鳞之森的妖族传送点</McMapLink><McQuickCommand command="404 50 80" label="坐标" />，找<McGuideLink npc="east/pvp2_def">斥候-夜枭</McGuideLink>，按「妖」字标记旁的按钮。任务原文见[防守方指南](/stories/battles/demons.md#pvp2_def)。

![夜枭右侧，树下告示牌旁的防守报名点](https://i.111666.best/image/fGWb7lDfKb2gkIOB1wc4qJ.jpeg)

## 战场布局

佣兵从<McMapLink name="南侧城墙" region="斩妖除魔" coords="1872 111 -1747" to="/maps/" />出发，守卫从<McMapLink name="北侧林地" region="斩妖除魔" coords="1872 113 -1870" to="/maps/" />迎击。下图**左为南、右为北**，小溪将战场分成两半。认准树根有红圈的粗树，其他树木不计入目标。

![斩妖除魔全景，左侧为佣兵城墙，右侧为守卫林地，中间为小溪](https://i.111666.best/image/PhEY0pQdc5mbMrX8tGf477.jpeg)

| 区域 | 棵数 | 位置 |
| --- | --- | --- |
| 南岸西侧 | 2 | <McMapLink name="西南树" region="斩妖除魔" coords="1857 105 -1780" to="/maps/" /><span class="pl-advanced">（`#1`）</span>、<McMapLink name="西墙边" region="斩妖除魔" coords="1849 105 -1797" to="/maps/" /><span class="pl-advanced">（`#2`）</span> |
| 南岸中部 | 1 | <McMapLink name="城墙正前方" region="斩妖除魔" coords="1871 105 -1790" to="/maps/" /><span class="pl-advanced">（`#3`）</span> |
| 南岸东侧 | 2 | <McMapLink name="东南树" region="斩妖除魔" coords="1890 105 -1784" to="/maps/" /><span class="pl-advanced">（`#5`）</span>、<McMapLink name="东侧溪边" region="斩妖除魔" coords="1885 105 -1803" to="/maps/" /><span class="pl-advanced">（`#4`）</span> |
| 溪畔 | 1 | <McMapLink name="溪流中段" region="斩妖除魔" coords="1866 105 -1809" to="/maps/" /><span class="pl-advanced">（`#6`）</span> |
| 北岸西侧 | 2 | <McMapLink name="西侧近溪" region="斩妖除魔" coords="1855 105 -1824" to="/maps/" /><span class="pl-advanced">（`#7`）</span>、<McMapLink name="西北树" region="斩妖除魔" coords="1859 105 -1840" to="/maps/" /><span class="pl-advanced">（`#11`）</span> |
| 北岸东侧 | 3 | <McMapLink name="东侧近溪" region="斩妖除魔" coords="1883 105 -1817" to="/maps/" /><span class="pl-advanced">（`#8`）</span>、<McMapLink name="东墙边" region="斩妖除魔" coords="1894 105 -1820" to="/maps/" /><span class="pl-advanced">（`#9`）</span>、<McMapLink name="东北树" region="斩妖除魔" coords="1878 105 -1829" to="/maps/" /><span class="pl-advanced">（`#10`）</span> |

从北侧守卫出生点向南看，远处城墙就是佣兵的来路。守卫可沿溪观察两翼，看到佣兵渡河再回援北岸。

![站在守卫一侧望向林间小溪与对面的城墙](https://i.111666.best/image/m5QPJQJyPNQgbCpmP2gmYB.jpeg)

## 伐倒妖树

1. 靠近树根，选一块红圈内的石质压力板站稳。手中的破魔斧用来对敌，伐树只需踩板。
2. 连续压住 **20 秒**。同一棵树有多块板，多人同时站板不会加速。只要所有板同时松开，整棵树的进度就会归零。
3. 树屋消失、地面露出树桩后再转移。已经伐倒的树在本场内不会重新长出。

<div class="pl-advanced">

::: info 伐木红石火把与计数判定

`#system pvp2_kill_tree` 记录已伐倒的总棵数，位置表中的 `#1`～`#11` 分别对应单棵连续计时 `pvp2_kill_tree1`～`pvp2_kill_tree11`。

每棵树正下方 `Y=102` 处设有一支红石墙上火把，树根任一压力板被踩下时火把熄灭。`pld:pvp/2/ing/tick` 仅检测红石火把的 `lit=false` 状态（不区分进攻方、防守方或掉落物以外的实体）：熄灭期间每刻加 1，所有压力板松开令火把重新点亮时立即归零；恰好达到 `400` 刻（20 秒）时调用 `kill_tree/1`～`11` 清除树屋，并由 `kill_tree/add_count` 增加总棵数。

:::

</div>

![妖树根部一圈石质压力板，任选一处持续站立](https://i.111666.best/image/JAHO5vyZYtY6v9ld1w2GLX.jpeg)

![伐倒后的四格树桩，周围红圈已消失](https://i.111666.best/image/Xd5eoiYPDz18km9ZyvOj75.jpeg)

### 佣兵分路

从城墙下到草地，两组分别沿东西两侧向北推进。靠树的人背靠树干，减少被击退的距离。掩护者站在红圈外，优先拦截持短剑靠近的守卫。若需换人，接替者先踩住另一块板，原先的人再离开。

清掉南岸两侧后，回看城墙正前方和溪边各一棵。渡溪后先处理近溪的树，再沿两侧墙向北找。只剩最后一棵时，由一人留在树下，其余人拦住从北侧重生的守卫。

### 守卫打断伐木

守卫应先把站板者击出红圈，再处理外围的佣兵。绕到树侧面横向射击，避免把人推向树干或相邻的压力板。守卫自己踩上板也会延续伐木进度。击退佣兵后立刻退到圈外，让所有压力板都松开。

后期可留下两人看守靠近己方出生点的树，另外两人在溪边和林间游走。剩余时间不足 20 秒时，只要打断最后一棵树的伐木进度，佣兵就来不及重来。

## 装备与祝福

在己方营地打开背包，按[强化点数与悬赏](./README.md#强化点数与悬赏)选购。阵亡后等 15 秒，趁重生前重新分配点数。

| 项目 | 佣兵团 | 守卫队 |
| --- | --- | --- |
| 常驻效果 | 抗性提升 I、虚弱 I | 速度 I、跳跃提升 II |
| 祝福 | 消除虚弱 | 获得生命恢复 II |
| 防具强化 | 头加弹射物保护 I，胸、腿护甲 +1 并加保护 I，靴子加 50% 抗击退 | 头加弹射物保护 I，胸、腿护甲 +1 并加保护 I，靴子加 20% 移速 |
| 近战强化 | 破魔斧伤害由 8 升至 10，增加火焰附加 I | 守护短剑伤害由 5 升至 7，增加击退 I |
| 弓强化 | 破魔弓自带火矢、无限，强化后增加力量 I、冲击 I | 自然守护者自带无限、冲击 I，强化后为力量 I、冲击 II，保留无限 |

佣兵首次入场配发一颗冲锋丸，重生后也可花 1 点换购，服用后获得 10 秒速度 III、力量 I 和跳跃提升 II。适合在渡溪突进或冲破最后一棵树的防线前使用。近战掩护者可先花 4 点解除虚弱，站板队员优先强化靴子提升抗击退；守卫若要远程打断伐木，可先强化弓。

<div class="pl-advanced">

::: info 配发装备与强化数值明细

- **防具面板**：双方初始均为四件染色皮甲（每件 `2` 护甲，合计 `8` 护甲，胸甲与护腿自带弹射物保护 I，四件均带绑定诅咒）。每花 2 点强化单件：头盔新增弹射物保护 I（护甲仍为 `2`）；胸甲、护腿护甲升至 `3` 并新增保护 I；佣兵靴子新增 `+0.5`（50%）抗击退（`Operation:0`）；守卫靴子新增 `+20%` 移动速度（`Operation:1`）。
- **近战面板**：佣兵破魔斧（金斧基底）为 `8` 攻击伤害、`1.0` 攻击速度（`-3.0`），强化后升至 `10` 攻击伤害并附火焰附加 I；守卫守护短剑（铁斧基底）为 `5` 攻击伤害、`1.6` 攻击速度（`-2.4`），强化后升至 `7` 攻击伤害并附击退 I。
- **冲锋丸发放**：首次通过保管室 `in_area` 时免费给 1 瓶 `panling:pvp2_atk_pill`（200 刻速度 III、力量 I、跳跃提升 II）；每条命还可在购买区花 1 点换购 1 瓶（由 `pvp2_atkpotion=1` 限制单命一次）。

:::

</div>

## 林间道具

开战约 1 分钟后，四座白色十字台中随机一处出现道具。两队都能拾取，入包立即生效。**从拾取时起再等 3 分钟**才会出现下一件。

从城墙到守卫营地依次可找<McMapLink name="南侧台" region="斩妖除魔" coords="1866 107 -1768" to="/maps/" />、<McMapLink name="南岸东台" region="斩妖除魔" coords="1883 107 -1792" to="/maps/" />、<McMapLink name="北岸西台" region="斩妖除魔" coords="1866 107 -1830" to="/maps/" />和<McMapLink name="北侧台" region="斩妖除魔" coords="1887 107 -1844" to="/maps/" />。

![白色十字中央凸起的方柱是随机道具出现处](https://i.111666.best/image/a75XvrrVWTQMdrI9zlFRQD.jpeg)

| 道具 | 概率 | 场内效果 |
| --- | --- | --- |
| 地缚咒 | 1/3 | 敌方缓慢 II，持续 15 秒 |
| 烟雾弹 | 1/3 | 敌方失明 10 秒 |
| 凤凰尾羽 | 1/3 | 己方生命恢复 III，持续 10 秒 |

烟雾弹和凤凰尾羽的公告都写着使用了凤凰尾羽。查看实际状态图标，敌方失明期间可换位接替站板，己方不会因此回血。

<div class="pl-advanced">

::: info 道具刷新计时与公告共用

`#system pvp2_spitem_tick` 开战时设为 `1200`（60 秒），按游戏刻递减。减至 `0` 时由 `pld:pvp/2/ing/sp_item/roll_pos` 与 `roll_item` 依次从战利品表 `pld:pvp/pvp2/item_pos` 和 `pld:pvp/pvp2/item` 抽取刷新台与道具，下一刻变为 `-1` 并停止刷新，直至任一玩家拾取触发 `sp_item/use/1`、`2` 或 `3` 才重设为 `3600`（180 秒）。

烟雾弹（`panling:pvp2_sp_item2`）执行 `use/2` 赋予敌队失明，凤凰尾羽（`panling:pvp2_sp_item3`）执行 `use/3` 赋予本队生命恢复 III，但两个函数共用了 `pl.info.pvp2.atk_use_item3` 与 `def_use_item3` 公告文本。

:::

</div>

## 战役结算

第 11 棵树倒下时佣兵团立即获胜。时间耗尽仍有树屋，守卫队获胜。击杀人数不影响树屋计数。

| 阵营 | [基础功勋](./README.md#功勋值)以外每人另得 | 参战友好度变化 |
| --- | --- | --- |
| 佣兵团 | 每棵树 20 点 | 人族 +2，妖族 −4 |
| 守卫队 | 每守满 1 分钟 15 点 | 妖族 +2，人族 −4 |

胜方另加 50 点功勋，表中友好度增减翻倍。佣兵团胜利增加人族的<McGuideLink item="/items/function/currency/money4.html">银元</McGuideLink>补给，守卫队胜利增加妖族的<McGuideLink item="/items/function/currency/money1.html">灵木枝</McGuideLink>补给。回到保管室后按[战役结算](./README.md#战役结算)领取。
