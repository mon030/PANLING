---
title: 种族好感度与风评
description: 五族初始好感度、皇城凤花楼查询与友好证明兑换、领地守卫驱逐与种族放逐阈值、任务与战役好感增减明细及五族货币获取途径。
index: true
order: 8
icon: solar:hand-shake-bold-duotone
category:
  - 进阶指南
  - 游戏指南
---

盘灵古域将玩家在人族、仙族、妖族、神族、战神族五个种族中的声望分别记录为独立的点数，游戏内对话与告示牌中也称为「友好度」或「风评」。各族好感度会影响领地通行、死亡复活落点、[种族庇佑](../basic/races.md)与[试炼祝福](./blessing/README.md)的生效、[阵营战役](./campaign/README.md)报名资格以及[五族隐藏真相任务](./race/README.md#truth)的开启。

## 初始好感度与转世重置 {#initial}

初次选择种族时，按所选种族设定对五族的初始好感度。敌对阵营的初始数值为负数。

| 所选种族 | 人族 | 仙族 | 妖族 | 神族 | 战神族 |
| --- | --- | --- | --- | --- | --- |
| 人族 | +15 | +10 | -20 | -2 | -9 |
| 仙族 | +15 | +15 | -25 | +5 | -5 |
| 妖族 | -20 | -20 | +20 | -2 | +15 |
| 神族 | +15 | +10 | -5 | +10 | -15 |
| 战神族 | -1 | -5 | +15 | -15 | +20 |

在本族出生地「神秘的祭坛」投入重生石投胎转世并重新选择种族时，原有的五族好感度不会保留，将直接重置为新选种族的初始数值（再次选择同一种族同样会重置）。由于[五族专属支线](./race/README.md#side)的完成记录不会随转世清零，转世后无法重复领取已完成支线的好感奖励，需改用[友好证明](#proofs)、尚未完成的支线或战役补足。

<div class="pl-advanced">

::: info 五族友好度计分板与选族赋值

五族友好度依次保存在 `racefriend0`（神族）、`racefriend1`（妖族）、`racefriend2`（仙族）、`racefriend3`（战神族）、`racefriend4`（人族），类型均为 `dummy`，无硬性上下限。选族踏板触发 `pld:selections/race/select0`～`select4` 时直接用 `scoreboard players set` 覆写五项数值；转世流程 `pld:system/rechoose/rechoose_agree2` 将玩家送回选族起点 `1315 76 42`，再次踩下选族踏板时即覆盖旧值。

:::

</div>

## 风评查询与档位 {#query}

前往皇城西北的<McMapLink loc-id="ImperialCity:风花楼">凤花楼</McMapLink>（地图标记亦作「风花楼」），走入正门后自动传入地下大厅。大厅内可向<McGuideLink npc="middle/te27">凤娘</McGuideLink>用 1 枚<McGuideLink item="/items/function/npc_bubble.html">NPC 对话泡泡</McGuideLink>换取[《凤花楼服务介绍》](/stories/other/feng.md)。

面向大厅墙边的盆栽，左侧为<McMapLink loc-id="ImperialCity:风花楼/种族友好度查询">种族友好度查询</McMapLink>漏斗，右侧挂有「请一个一个慢慢投入」告示牌的为<McMapLink loc-id="ImperialCity:风花楼/种族友好度兑换">种族友好度兑换</McMapLink>漏斗。

![凤花楼盆栽前的两处漏斗，左侧查询风评，右侧投入友好证明](https://i.111666.best/image/x8vOvWPt1kaQdqBu6VbX0A.jpeg)

向左侧查询漏斗投入 **1 枚<McGuideLink item="/items/function/currency/gold.html">金元宝</McGuideLink>**，聊天栏会依次显示在五个种族中的风评评语与精确点数。漏斗每次触发后都会清空内部全部物品，**单次只投 1 枚金元宝**，成组投入不会退还多余数量；多人同行时依次靠近查询。

| 好感度范围 | 点数颜色 | 凤娘评语（按神、妖、仙、战神、人族依次输出） |
| --- | --- | --- |
| `≥ 20` | 绿色 | `你在<种族>中的风评相当好呢,大家都对你赞誉有加.` |
| `10 ～ 19` | 绿色 | `你在<种族>中的风评还不错,大家都挺喜欢你的.` |
| `0 ～ 9` | 白色 | `你在<种族>中并无特别的评价,不好也不坏.` |
| `-9 ～ -1` | 白色 | `你在<种族>中的风评不太理想,有传闻说居民不太喜欢你噢.` |
| `-19 ～ -10` | 红色 | `你在<种族>中的风评相当的差,甚至有人想找你算账呢.` |
| `≤ -20` | 红色 | `欸这位客官,您究竟做了什么事让<种族>发了通缉令想要你的项上人头呢？` |

## 好感度阈值与影响 {#thresholds}

| 判定对象 | 好感度条件 | 机制影响 |
| --- | --- | --- |
| 目标领地所属种族 | `≤ -10` | 经传送点进入该族领地时遭守卫拦截，获得 10 秒缓慢 Ⅵ，10 秒未退回出口即被射杀 |
| 当前所属种族 | `≤ 0` | 遭原生种族放逐：奈何桥复活无法返回本族领地（改传皇城重生点），失去种族庇佑与试炼祝福 |
| 当前所属种族 | `≥ 1` | 奈何桥复活可正常返回本族领地，维持本族天生庇佑与已激活的试炼祝福被动效果 |
| 战役发起方种族 | `≥ 0` | 达到 10 级后可进入进攻方内室发起或报名[阵营战役](./campaign/README.md)（防守方无此限制） |
| 任一 / 全部种族 | `≥ 30` | 解锁成就「绝赞！」（任一族达 30）与「五族之友」（五族均达 30） |
| 当前所属种族 | `≥ 50` | 满足[五族隐藏真相任务](./race/README.md#requirements)的默认好感度要求（另需本族主线通关与 300 资历点） |

### 领地守卫驱逐与射杀（≤ -10） {#guard}

从大陆各地的种族入口传送进入对应领地时，系统会校验玩家对该领地种族的好感度：

- <McMapLink loc-id="ImperialCity:种族村庄传送点">皇城种族村庄传送点</McMapLink>：分别通往人族领地、蜀山（仙族）与昆仑（神族）
- 龙鳞之森<McMapLink loc-id="east:妖族传送点">妖族传送点</McMapLink>：通往叶灵谷（妖族）
- 虎爪山脉<McMapLink loc-id="west:战神族传送门">战神族传送门</McMapLink>：通往战神驻地（战神族）

若对该族的好感度 **不高于 `-10`**，传送落地时立即触发守卫警告与结界：外族玩家收到「`我们不欢迎你,请速速离开,否则格杀勿论.`」，本族玩家收到「`叛徒！今天就让我替天行道,用你的血祭奠那些牺牲的弟兄们！`」，并提示「`布置在传送点周围的结界让你寸步难行.`」。角色同时获得持续 10 秒的**缓慢 Ⅵ**，并进入 **10 秒击杀倒计时**。

在 10 秒内退回身后的领地出口传送点返回大陆，可解除倒计时；超时未离开出口则直接死亡，提示「`你被训练有素的守卫乱箭射死了.`」。

::: warning 跨族隐藏任务的通行准备
- **战神族**[「神族四兽的恐怖」](./race/zhan.md#truth)需进入昆仑与<McGuideLink npc="shen/zh2">九幽</McGuideLink>接头。战神族初始神族好感度为 `-15`，出发前需先换取至少 **2 枚<McGuideLink item="/items/task/proof/yh0.html">神族的友好证明</McGuideLink>** 在凤花楼投入，将神族好感度升至 `-5`（`≥ -9`）后再进昆仑。
- **神族**[「妖族究竟从何而来？」](./race/shen.md#truth)需进入叶灵谷找<McGuideLink npc="yao/yaomain5">图书馆管理员</McGuideLink>。神族初始妖族好感度为 `-5`，若此前参加战役扣至 `-10` 或更低，也需先补回 `-9` 以上。
- **人族**[「始终不曾出现的神」](./race/ren.md#truth)需前往蜀山找<McGuideLink npc="xian/xianmain2">仙族盟主</McGuideLink>（初始仙族好感度 `+10`，未扣减时可直接通行）。
:::

### 原生种族放逐与庇佑刷新（≤ 0 与 ≥ 1） {#exile}

当对**当前所属种族**的好感度降至 `0` 或更低时，在<McMapLink loc-id="other:奈何桥">奈何桥</McMapLink>[复活](../basic/recovery.md#种族风评对复活的影响)会触发放逐判定：

- 不使用重生石直接复活、使用重生石选「返回种族村庄」，或尚未记忆野外重生平台时选「返回记忆的位置」，均不再传回本族重生点，统一改传至<McMapLink loc-id="ImperialCity:皇城重生点">皇城重生点</McMapLink>。
- 聊天栏提示「`你被你的原生种族给放逐了,在风评改善以前,你无法回到自己的出生地,也无法获得种族庇佑`」。
- 本族的[天生庇佑](../basic/races.md)（神族生命提升 Ⅲ、妖族速度 Ⅰ、仙族跳跃提升 Ⅱ、战神族防火 Ⅰ、人族抗性提升 Ⅰ）与已激活的[三大试炼祝福](./blessing/README.md)被动效果同时停用。

在凤花楼投入本族友好证明把好感度补回 **`1` 点及以上**后，庇佑状态不会在原地立即重开。需经**奈何桥复活一次**（如饮用<McGuideLink item="/items/function/potion/killpotion.html">鹤顶丹</McGuideLink>），或**完成、离开一次[三大试炼](./blessing/README.md)**，才会重新检定并恢复种族庇佑与试炼祝福。

<div class="pl-advanced">

::: info 领地击杀倒计时、`raceeffect` 刷新时机与动态门槛

- **领地驱逐**：`pld:system/race_tp/race0`～`race4` 对目标种族 `racefriend* ≤ -10` 的玩家赋予 `slowness 10 5` 并将 `racefriend_tick` 设为 `50`。`pld:ticks/player/tick3` 每 4 个游戏刻调用 `race_tp/tick` 使其减 1（50 × 4 刻 = 10 秒），归零时执行 `race_tp/kill`（`kill @s`）；踏入出口执行 `race0_out`～`race4_out` 会将 `racefriend_tick` 设为 `-1`，中途死亡也会由 `player_death` 重置该计分项。
- **庇佑标记 `raceeffect`**：`pld:ticks/player/1s` 每秒仅按 `raceeffect=1` 维持五族庇佑与 `test_bless_act` 试炼祝福，不直接按刻读取 `racefriend*`。按本族 `racefriend* ≤ 0` 置 `0`、`≥ 1` 置 `1` 的检定仅在奈何桥复活函数（`pld:system/relife/middle`、`relifeall`）及三大试炼结算或离开函数（`pld:test/raceeffect_check`）中执行。此外，战役进场会将 `raceeffect` 暂置为 `-1`，踩保管室出口踏板结算时若本族 `racefriend* ≥ -9` 会将其设回 `1`（`≤ -10` 则保持 `-1`），下次在奈何桥复活或进出试炼时仍按 `≥ 1` 重新判定。
- **战役与真相门槛**：战役进攻方内室入口 `pld:pvp/{1,2,3}/pre/sign/player_check_atk` 校验发起族 `racefriend* matches 0..` 与 `level=10..`；五族真相任务首站 `check_criteria` 则读取 `#system` 在 `race_fd_need_shen`、`race_fd_need_yao`、`race_fd_need_xian`、`race_fd_need_zhan`、`race_fd_need_ren` 上的分值（`pld:system/truth/load` 默认均设为 `50`），服主调整过该计分项时以服内数值为准。

:::

</div>

## 好感度增减途径 {#changes}

### 凤花楼投入友好证明（可重复） {#redeem}

向凤花楼右侧的<McMapLink loc-id="ImperialCity:风花楼/种族友好度兑换">种族友好度兑换</McMapLink>漏斗投入友好证明，每枚使对应种族的好感度 **`+5`**，聊天栏出现「`经过凤娘的转达,你在<种族>的评价提升了.`」。

**每次仅投入 1 枚**：兑换漏斗检出证明后会一并清空上下两格容器，等聊天栏出现评价提升提示后再投下一枚。一次丢入多枚只会增加 5 点并消耗整组证明。多人同行时依次靠近操作。

### 支线任务与终章剧情（单次结算） {#quests}

| 任务或事件 | 参与条件 | 好感度变化 |
| --- | --- | --- |
| [送小兔子回家](./race/ren.md#side) | 人族，在树洞内未杀兔并正常交还笼子 | 人族 +14、妖族 +10 |
| [得了相思病的织女](./race/xian.md#side) | 仙族 | 仙族 +14、妖族 +10 |
| [神木妖精的愿望](./race/yao.md#side) | 妖族 | 妖族 +14、人族 +10 |
| [下落不明的爱人](./race/shen.md#side) | 神族（需集齐四圣兽祝福前往蓬莱岛） | 神族 +14、战神族 +10 |
| [离家出走的小少爷](./race/zhan.md#side) | 战神族 | 战神族 +14、人族 +10 |
| [永生之法的秘密](/stories/sidestory/yuzhu.md#te32) | 不限种族 | 仙族 +10 |
| [真盘古决战](./instances/final_battle.md)终章剧情 | 终章剧情结算时在线的所有玩家 | 五族各 +20 |

「永生之法的秘密」在蓬莱岛向<McGuideLink npc="penglai/te32">梓决</McGuideLink>用 1 枚 NPC 对话泡泡换取<McGuideLink item="/items/task/story.html#te32">致雨竹的信</McGuideLink>，送往玄水湖泊<McMapLink loc-id="north:破庙">破庙</McMapLink>投入庙内漏斗（`-321 115 -424`）进入里间领奖，完成后另得 1 张银票、2 点护甲与「迟来的歉疚」成就（10 资历点）。

### 阵营战役结算（可重复，含扣减） {#campaigns}

参加[阵营战役](./campaign/README.md)并在比赛结束后踩下保管室出口的压力板领奖时，会按本场所属阵营与胜负结算好感度。胜方的增加与扣减幅度均为败方的两倍；人数不足取消或未踩出口压力板领奖不会改变好感度。

| 战役 | 参战阵营 | 报名条件 | 败方好感度变化 | 胜方好感度变化 |
| --- | --- | --- | --- | --- |
| [逆天计划](./campaign/rebellion.md) | 进攻方（战神族潜行者） | 10 级，战神族 ≥ 0 | 战神族 +2、神族 -2、人族 -2 | 战神族 +4、神族 -4、人族 -4 |
| [逆天计划](./campaign/rebellion.md) | 防守方（神人联军护镖队） | 无限制 | 神族 +1、人族 +1、战神族 -4 | 神族 +2、人族 +2、战神族 -8 |
| [斩妖除魔](./campaign/demons.md) | 进攻方（人族佣兵团） | 10 级，人族 ≥ 0 | 人族 +2、妖族 -4 | 人族 +4、妖族 -8 |
| [斩妖除魔](./campaign/demons.md) | 防守方（妖族守卫队） | 无限制 | 妖族 +2、人族 -4 | 妖族 +4、人族 -8 |
| [进攻镇妖塔](./campaign/tower.md) | 进攻方（妖族游击队） | 10 级，妖族 ≥ 0 | 妖族 +2、仙族 -4 | 妖族 +4、仙族 -8 |
| [进攻镇妖塔](./campaign/tower.md) | 防守方（仙族守备队） | 无限制 | 仙族 +2、妖族 -4 | 仙族 +4、妖族 -8 |

现行版本中，挑战[镇妖塔正塔](./instances/instance3.md)与[镇妖塔反塔](./instances/instance3_0.md)均**不会**扣减任何种族的好感度。

<div class="pl-advanced">

::: info 凤花楼双层漏斗清理与已停用的镇妖塔扣好感指令

- **凤花楼漏斗**：`51 6 24` 与 `51 6 21` 的命令方块未设 `auto:1b`，由检测底部漏斗（`Y=6`）的红石比较器信号激活，对 `53 7 24`、`53 7 21` 半径 `5` 格内最近玩家（`@p`）执行 `pld:system/racefriend/query`（校验 `tag.id:"panling:gold_ingot"`）和 `levelup`（按 `panling:yh0`～`yh4` 依次用 `execute if block` 判断，同种证明单次只触发一次 `+5`）。两函数末尾均无条件执行 `data merge block ... {Items:[]}` 同时清空底部 `Y=6` 与表层 `Y=7` 两层漏斗——既避免错投杂物堵塞漏斗，也导致一次丢入多枚物品时表层尚未漏下的剩余物品被一并清除。
- **镇妖塔废案**：`pld:instances/instance3/`（`start_from_2`、`start_level6`、`next_floor`、`top_floor`）与 `instance3_0/`（`-1_success`～`-3_success`、`-4/begin/init`）中留有扣除 `racefriend1`、`racefriend3`、`racefriend2` 的指令及语言键 `pl.info.instance3.reduce_friend1`、`top_friend`、`reduce_friend2`，在数据包中均已用 `#` 注释停用。

:::

</div>

## 友好证明与种族货币获取 {#proofs}

五种友好证明均按 **1 枚对应种族货币换 1 枚友好证明** 的比例兑换。每一种证明除各族领地内的补给管理人外，在盘灵大陆野外也各有一位不限好感度的兑换 NPC；当对某族好感度 `≤ -10` 无法进入其领地时，可直接前往野外站点筹集货币并兑换证明。

*注：友好证明与[菜单书补领](../basic/recovery.md#proof)的「种族证明」用途不同，后者用于接取主线、支线与真相对话书，不能投入凤花楼。*

| 友好证明 | 所需货币 | 领地内兑换处 | 大陆野外兑换处（低好感可用） |
| --- | --- | --- | --- |
| <McGuideLink item="/items/task/proof/yh4.html">人族的友好证明</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money4.html">银元</McGuideLink> | <McMapLink loc-id="ren:补给品领取处">人族补给品领取处</McMapLink> · <McGuideLink npc="ren/supply4">补给品管理人-简方</McGuideLink> | 龙鳞之森<McMapLink loc-id="east:山神庙">山神庙</McMapLink> · <McGuideLink npc="east/teren">山神庙的庙公</McGuideLink> |
| <McGuideLink item="/items/task/proof/yh2.html">仙族的友好证明</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money2.html">飞仙璧</McGuideLink> | 蜀山<McMapLink loc-id="xian:凌霄阁-贡品领取处">凌霄阁</McMapLink> · <McGuideLink npc="xian/supply2">凌霄阁阁主-罗元上仙</McGuideLink> | 焱砂大漠<McMapLink loc-id="south:大石碑">大石碑</McMapLink> · <McGuideLink npc="south/texian">篆元真人</McGuideLink> |
| <McGuideLink item="/items/task/proof/yh1.html">妖族的友好证明</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money1.html">灵木枝</McGuideLink> | <McMapLink loc-id="yao:补给品领取处">叶灵谷补给品领取处</McMapLink> · <McGuideLink npc="yao/supply1">补给品管理人-胡离</McGuideLink> | 玄水湖泊<McMapLink loc-id="north:枯木林-乱葬岗(墓园)">墓园</McMapLink> · <McGuideLink npc="north/teyao">墓园的白骨精</McGuideLink> |
| <McGuideLink item="/items/task/proof/yh0.html">神族的友好证明</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money0.html">神性</McGuideLink> | 昆仑<McMapLink loc-id="shen:贡品领取处">贡品领取处</McMapLink> · <McGuideLink npc="shen/supply0">供品管理人-霍贾</McGuideLink> | 虎爪山脉<McMapLink loc-id="west:陈大夫的草药寨">草药寨</McMapLink> · <McGuideLink npc="west/teshen">陈大夫</McGuideLink> |
| <McGuideLink item="/items/task/proof/yh3.html">战神族的友好证明</McGuideLink> | 1 <McGuideLink item="/items/function/currency/money3.html">战神令</McGuideLink> | <McMapLink loc-id="zhan:补给品领取处">战神族补给品领取处</McMapLink> · <McGuideLink npc="zhan/supply3">补给品管理人-何声量</McGuideLink> | 焱砂大漠<McMapLink loc-id="south:温泉客栈">温泉客栈</McMapLink> · <McGuideLink npc="south/tezhan">温泉客栈的大老板</McGuideLink> |

### 五族货币来源 {#currencies}

1. **本族定时补给邮件**　角色每累计在线 **2 小时**，系统自动通过天道邮件（在末影箱菜单查收）寄送 1 枚当前所属种族的货币。本族对应阵营在[战役](./campaign/README.md#友好度与村庄补给)中获胜或因对方缺人判胜后，4 小时加成期内每封邮件提升为 **2 枚**。补给邮件不校验好感度，被放逐期间照常发放。
2. **大陆野外委托兑换**　不限种族与好感度，刷取周围怪物掉落的委托物品即可向对应 NPC 换取种族货币：
   - **银元**：在龙鳞之森山神庙交 60 个<McGuideLink item="/items/task/teren.html">被抢走的山神庙贡品</McGuideLink>找<McGuideLink npc="east/teren">山神庙的庙公</McGuideLink>兑换；或在焱砂大漠<McMapLink loc-id="south:马贼窝">马贼窝</McMapLink>收集 20 个<McGuideLink item="/items/task/te1.html">王员外被抢走的货物</McGuideLink>找<McGuideLink npc="south/te20">被抢劫的富商-王员外</McGuideLink>兑换（王员外仅兑换银元，不售卖人族的友好证明）。
   - **飞仙璧**：在焱砂大漠大石碑交 20 个<McGuideLink item="/items/task/texian.html">上仙被抢走的文献</McGuideLink>找<McGuideLink npc="south/texian">篆元真人</McGuideLink>兑换（[《上仙的烦恼》](/stories/sidestory/errands.md#texian)书中写作直接奖励友好证明，实际交易需先换飞仙璧，再换仙族的友好证明）。
   - **灵木枝**：在玄水湖泊墓园交 20 个<McGuideLink item="/items/task/teyao.html">怨气的结晶</McGuideLink>找<McGuideLink npc="north/teyao">墓园的白骨精</McGuideLink>兑换。
   - **神性**：在虎爪山脉草药寨交 20 个<McGuideLink item="/items/task/teshen.html">陈大夫需要的草药束</McGuideLink>找<McGuideLink npc="west/teshen">陈大夫</McGuideLink>兑换。
   - **战神令**：在焱砂大漠温泉客栈交 20 个<McGuideLink item="/items/task/tezhan.html">温泉客栈需要的补给品</McGuideLink>找<McGuideLink npc="south/tezhan">温泉客栈的大老板</McGuideLink>兑换。
3. **元素兑换券与药材兑换**　在好感度允许进入对应领地（`≥ -9`）的前提下，五族领地的杂物收购员（人族<McGuideLink npc="ren/tong5">杂货铺杂物收购员</McGuideLink>、仙族<McGuideLink npc="xian/tong5">杂货铺杂物收购员</McGuideLink>、妖族<McGuideLink npc="yao/tong5">杂货铺杂物收购员</McGuideLink>、神族<McGuideLink npc="shen/tong5">杂货铺杂物收购员</McGuideLink>、战神族<McGuideLink npc="zhan/zhantong5">补给室杂物回收员</McGuideLink>）均支持用 **12 张<McGuideLink item="/items/function/ticket/element_tick.html">元素兑换券</McGuideLink>** 换取 1 枚该族货币。叶灵谷的<McGuideLink npc="yao/yaotong4">丹药铺小二</McGuideLink>另可用 **5 个<McGuideLink item="/items/common/yy/yy40.html">人参</McGuideLink>** 或 **5 个<McGuideLink item="/items/common/yy/yy41.html">灵芝</McGuideLink>** 换取 1 根灵木枝。
4. **重复通关三大试炼**　解锁对应[试炼祝福](./blessing/README.md)后，再次完成[女娲试炼](./blessing/ren.md)、[盘古试炼](./blessing/shen.md)或[蚩尤试炼](./blessing/zhan.md)，每次结算分别获得 **1 枚银元**、**1 枚神性**或 **1 枚战神令**（及 2 份对应种族食物）。
5. **领地内跨族货币 2:1 互换**　五族领地的补给管理人支持以 **2 枚外族货币换取 1 枚本族货币**，各族拒收敌对种族的货币：

| 兑换目标 | 办理 NPC | 可接受的外族货币（每项 2 枚换 1 枚） | 不接受的外族货币 |
| --- | --- | --- | --- |
| 1 枚银元 | <McGuideLink npc="ren/supply4">补给品管理人-简方</McGuideLink> | 神性、飞仙璧、战神令 | 灵木枝 |
| 1 枚飞仙璧 | <McGuideLink npc="xian/supply2">凌霄阁阁主-罗元上仙</McGuideLink> | 神性、战神令、银元 | 灵木枝 |
| 1 根灵木枝 | <McGuideLink npc="yao/supply1">补给品管理人-胡离</McGuideLink> | 神性、战神令 | 银元、飞仙璧 |
| 1 枚神性 | <McGuideLink npc="shen/supply0">供品管理人-霍贾</McGuideLink> | 灵木枝、飞仙璧、银元 | 战神令 |
| 1 枚战神令 | <McGuideLink npc="zhan/supply3">补给品管理人-何声量</McGuideLink> | 灵木枝、飞仙璧、银元 | 神性 |

<div class="pl-advanced">

::: info 定时补给邮件与战役加成计分板

个人补给倒计时 `supply5ticks` 在入世时设为 `36000`，由 `pld:ticks/player/tick1` 每 4 刻减 1（正常 20 TPS 下合 2 小时），归零时调用 `pld:system/supply/send_mail` 按当前 `race` 写入天道邮件并重置为 `36000`（旧版现场领取函数 `pld:system/supply/supply0`～`supply4` 已不再由定时流程等待）。

战役结算获胜或因对方人数不足判胜时，会将对应种族的 `#system supply_add_<race>` 设为 `1`，并把 `#system supply_tick_<race>` 设为 `72000`（由 `pld:pvp/5ticks` 每 4 刻减 1，合 4 小时）；加成生效期间改调 `mails/*/plus` 每次寄出 2 枚种族货币。

:::

</div>

## 相关成就与资历点 {#advancements}

下列四项成就归属「其他」进度分支，合计提供 **45 点[资历](/other/achievement.md)**。其中两项按背包内取得的友好证明解锁，两项按实时好感度解锁；达成后再投胎转世重置好感度，已解锁的成就与资历点不会收回。

| 成就名称 | 达成条件 | 资历点 |
| --- | --- | --- |
| 友好的证明 | 获得任一种族的友好证明 | +5 |
| 齐全！友好的证明 | 曾获得过全部五个种族的友好证明（可分次取得） | +10 |
| 绝赞！ | 任一种族好感度达到 30 点 | +10 |
| 五族之友 | 五个种族的好感度同时达到 30 点 | +20 |

<div class="pl-advanced">

::: info 进度节点与管理员调试参考

- `pld:other/friends` 与 `pld:other/friends_all` 通过 `inventory_changed` 监听物品 `tag.id` 为 `panling:yh0`～`panling:yh4`；`pld:other/friends_30` 与 `pld:other/friends_30_all` 由 `pld:ticks/player/1s` 每秒检测 `racefriend0`～`racefriend4` 是否均满足 `30..`。
- 单人或服务器调试需要直接查询、修改友好度或重算种族庇佑标记时，可参考[管理员指令与工具书](./op/README.md#修改种族)及[种族职业工具书](./op/race-job.md#种族与友好度)。

:::

</div>
