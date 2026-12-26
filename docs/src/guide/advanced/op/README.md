---
title: OP 与作弊指令
description: 修改自己的种族和职业，获取铜钱、金元宝、银票和功勋值，按种族与成就名称补齐任务进度。
index: true
icon: mdi:console
editLink: false
category:
  - 进阶指南
  - 游戏指南
---

<script setup>
import OpCommand from "./OpCommand.vue"
import MissionPicker from "./MissionPicker.vue"
</script>

适用于安装梦回盘灵扩展包的 **Minecraft Java 版 1.20.1**。单人游戏需开启作弊，服务器需有相应的 OP 权限。请在游戏聊天栏逐条执行，`@s` 指你自己。如需查阅数据包内全部 820 项计分板或 15 项触发器，见[计分板总览](./scoreboard.md)与[触发器总览](./trigger.md)。

::: warning 修改前先备份存档
建议先在存档副本中测试。修改种族或职业前，记下原来的编号。补发成就可能触发奖励，撤销成就也不会自动收回已发放的奖励。
:::

## 自定义物品与道具

在[自定义物品与道具](./custom-item.md)中选取梦回盘灵的物品或方块外观，编辑名称、描述和持有效果。可指定主副手、防具栏或随身背包，不需要额外的数据包。打开「查看全部贴图」还能查阅原始贴图与对应物品。

## 自定义武器装备

进入[自定义武器装备工坊](./custom-equipment.md)，挑选原型，混搭强化词条、附灵和七星词缀。自由模式支持职业多选、多技能联动和自定义效果。可在浏览器保存多件装备清单，自定义函数名并批量导出数据包。

## 管理员工具书

将 <a href="/downloads/panling-op-1.20.1.zip" download>管理员工具书数据包（ZIP）</a> 放入世界的 `datapacks` 文件夹，执行 `/reload`，再用下方指令领取【图书馆】。打开目录，点击书名即可领取对应工具书。更新数据包后请重新领取目录。

<OpCommand command="/function plop:library" />

| 书名 | 功能 | 原作者 |
| --- | --- | --- |
| [盘灵古域 - 种族职业](./race-job.md) | 切换种族、提高五族友好度、领取三个职业的一至五阶套装 | 小坤 |
| [盘灵古域 - 皇城导览用书](./imperial-city.md) | 传送至皇城景点、五族抵达点、功能房间和 NPC 所在地 | 小坤 |
| [大地图的书](./world-map.md) | 按地区查找 282 个传送点、领取招牌地图、保护画与展示框、播放音乐 | MRP |
| [效果书](./effects.md) | 切换游戏模式、开关药水效果与种族祝福、领取丹药图鉴中的 37 种药水 | MRP |

## 修改种族

先用 `/scoreboard players get @s race` 查看当前种族，再选一行执行。要改回原种族，执行原编号对应的指令。

| [种族](../../basic/races.md) | 修改指令 | 本族友好度计分板 |
| --- | --- | --- |
| 神族 | <OpCommand command="/scoreboard players set @s race 0" /> | `racefriend0` |
| 妖族 | <OpCommand command="/scoreboard players set @s race 1" /> | `racefriend1` |
| 仙族 | <OpCommand command="/scoreboard players set @s race 2" /> | `racefriend2` |
| 战神族 | <OpCommand command="/scoreboard players set @s race 3" /> | `racefriend3` |
| 人族 | <OpCommand command="/scoreboard players set @s race 4" /> | `racefriend4` |

直接改 `race` 只会切换种族编号。原有的友好度、种族证明和任务进度不会随之切换，旧种族的效果也可能残留。需要完整转世时请使用游戏内的重选流程，注意该流程会清零功勋值。

如果切换后没有获得庇佑，先检查新种族的友好度。以人族为例，先查询，若结果小于 1 或没有记录，再补到 1。最后重新检查庇佑。其他种族请替换前两条中的 `racefriend4`。

| 操作 | 指令 |
| --- | --- |
| 查询人族友好度 | <OpCommand command="/scoreboard players get @s racefriend4" /> |
| 仅在不足时补到 1 | <OpCommand command="/execute unless score @s racefriend4 matches 1.. run scoreboard players set @s racefriend4 1" /> |
| 按当前种族重新判定庇佑 | <OpCommand command="/function pld:test/raceeffect_check" /> |

## 修改职业

用 `/scoreboard players get @s job` 查询当前职业。建议先卸下职业专属装备，切换后再换上新职业可用的装备。改编号不会补发初始道具。

| [职业](../../basic/jobs.md) | 修改指令 |
| --- | --- |
| 战士 | <OpCommand command="/scoreboard players set @s job 0" /> |
| 弓箭手 | <OpCommand command="/scoreboard players set @s job 1" /> |
| 炼丹师 | <OpCommand command="/scoreboard players set @s job 2" /> |

## 获取货币和功勋值

前三条指令每次发放 1 件带有盘灵物品标识的货币，可用于 NPC 交易。功勋值直接记入角色的 `honor` 计分板。

| 用途 | 指令 |
| --- | --- |
| <McGuideLink item="/items/function/currency/copper.html">铜钱</McGuideLink> | <OpCommand command="/loot give @s loot pld:items/copper_cash" /> |
| <McGuideLink item="/items/function/currency/gold.html">金元宝</McGuideLink> | <OpCommand command="/loot give @s loot pld:items/gold_ingot" /> |
| <McGuideLink item="/items/function/currency/silver.html">银票</McGuideLink> | <OpCommand command="/loot give @s loot pld:items/silver_ticket" /> |
| 查询<McGuideLink item="/items/function/currency/honor.html">功勋值</McGuideLink> | <OpCommand command="/scoreboard players get @s honor" /> |
| 增加 100 点功勋值 | <OpCommand command="/scoreboard players add @s honor 100" /> |

### 批量获取货币

以下指令每次发放 64 件。修改末尾的数量即可，保留花括号中的物品数据。

**铜钱**

```text
/give @s minecraft:gold_nugget{display:{Name:'{"translate":"pl.item.name.copper"}'},id:"panling:copper_cash"} 64
```

**金元宝**

```text
/give @s minecraft:gold_ingot{display:{Name:'{"translate":"pl.item.name.gold"}'},id:"panling:gold_ingot"} 64
```

**银票**

```text
/give @s minecraft:iron_ingot{display:{Name:'{"translate":"pl.item.name.silver"}'},id:"panling:silver_ticket"} 64
```

## 按成就解锁主线

按默认键 **L** 打开进度界面，找到本族主线里缺失的成就。数据包根据 `pld:mission` 下的成就判断主线进度，修改 `main_mission0` 等计分板不会推进主线引导。

### 补到指定任务

选择游戏中的种族和目标成就，先检查是否已完成。若只漏了一项，用 `only`。若要从头补到选中节点，用 `until`，它会同时授予该节点和全部前置成就。详见 [Minecraft Wiki 的 advancement 指令说明](https://minecraft.wiki/w/Commands/advancement)。

<MissionPicker />

例如，人族玩家想从「圣兽的去向」开始继续游戏，可以选择人族的 **main8 · 收集祝福之力**，补齐到这一项，保留下一项未完成。

::: tip 成就已亮，任务仍无法继续
授予成就不会自动补发 NPC 交易所需的任务物品，也不会替你完成四圣兽试炼。若引导没有出现，请检查当前种族、任务物品及试炼条件。传送石的主线门槛也因种族而异，见下表。
:::

### 直接补齐某族主线

只执行对应种族的一行。`finished` 对应「暂告段落」，在最后一个编号节点「真相？」之后。授予它会触发该族的主线通关成就，停止该族的主线粒子引导。

| 种族 | 传送石门槛 | 补齐至主线通关 |
| --- | --- | --- |
| 神族 | `main8` | <OpCommand command="/advancement grant @s until pld:mission/shen/main/finished" /> |
| 妖族 | `main10` | <OpCommand command="/advancement grant @s until pld:mission/yao/main/finished" /> |
| 仙族 | `main8` | <OpCommand command="/advancement grant @s until pld:mission/xian/main/finished" /> |
| 战神族 | `main9` | <OpCommand command="/advancement grant @s until pld:mission/zhan/main/finished" /> |
| 人族 | `main8` | <OpCommand command="/advancement grant @s until pld:mission/ren/main/finished" /> |

## 补发专属支线与隐藏成就

下列指令只补发选中的成就及其自带奖励。**补发成就不会自动解锁[种族任务增益](../../basic/races.md)**，支线属性与「背负真相」由任务结算时另外记录。

要亲自体验隐藏剧情，需要先完成本族主线，默认还需至少 **300 点资历**和 **50 点本族友好度**。用 `/scoreboard players get @s achievement_point` 查询资历，友好度可按本页种族表查询。

::: tabs#OpAchievements

@tab 神族

**专属支线「噩梦的结束」**

<OpCommand command="/advancement grant @s only pld:exploration/side_shen" />

**隐藏成就「真相：神」**

<OpCommand command="/advancement grant @s only pld:truth/truth0" />

@tab 妖族

**专属支线「最重要的人」**

<OpCommand command="/advancement grant @s only pld:exploration/side_yao" />

**隐藏成就「真相：妖」**

<OpCommand command="/advancement grant @s only pld:truth/truth1" />

@tab 仙族

**专属支线「牵线搭桥」**

<OpCommand command="/advancement grant @s only pld:exploration/side_xian" />

**隐藏成就「真相：仙」**

<OpCommand command="/advancement grant @s only pld:truth/truth2" />

@tab 战神族

**专属支线「父子重逢」**

<OpCommand command="/advancement grant @s only pld:exploration/side_zhan" />

**隐藏成就「真相：战神」**

<OpCommand command="/advancement grant @s only pld:truth/truth3" />

@tab 人族

**专属支线「兔子仙境」**

<OpCommand command="/advancement grant @s only pld:exploration/side_ren" />

**隐藏成就「真相：人」**

<OpCommand command="/advancement grant @s only pld:truth/truth4" />

:::
