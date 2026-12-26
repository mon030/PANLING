---
title: 计分板总览
description: 盘灵古域 1.20.1 数据包（v1.1.0）全部 820 项计分板的准则、中文说明与定义位置速查。
icon: mdi:clipboard-list-outline
editLink: false
category:
  - 进阶指南
  - 游戏指南
---

<script setup>
import OpCommand from "./OpCommand.vue"
</script>

本页整理自梦回盘灵 **Minecraft Java 版 1.20.1** 数据包（`pld` 命名空间，版本 `1.1.0`），完整收录数据包中全部 **820** 项计分板：

- **815 项已定义计分板**：在各模块 `load` 函数中通过 `scoreboard objectives add` 创建（其中 3 项在两处重复定义，44 项在当前版本未被其他函数或谓词引用）。
- **5 项仅引用计分板**：在部分函数中被读写或清零，但未在数据包内执行 `add` 创建。

::: warning 调试与修改须知
修改任何玩家或 `#system` 计分板前请先备份存档。系统内部计分板（尤其是装备锁、伤害管线、副本与 PVP 机制计时器）由数据包按刻（tick）自动覆盖或驱动，随意修改可能导致装备无法解锁、副本卡死或属性异常。
:::

## 常用计分板指令

单人游戏需开启作弊，服务器需拥有 OP 权限。将 `<计分板ID>` 替换为下方表格中的名称，`@s` 可替换为目标玩家名或假玩家名（如 `#system`）。

| 操作 | 指令模板 |
| --- | --- |
| 查询数值 | <OpCommand command="/scoreboard players get @s <计分板ID>" /> |
| 设定数值 | <OpCommand command="/scoreboard players set @s <计分板ID> <数值>" /> |
| 增加数值 | <OpCommand command="/scoreboard players add @s <计分板ID> <数值>" /> |
| 清除记录 | <OpCommand command="/scoreboard players reset @s <计分板ID>" /> |
| 启用 trigger | <OpCommand command="/scoreboard players enable @s <计分板ID>" /> |

## 高频玩家计分板速查

以下为管理员日常排查或调试最常涉及的玩家计分板。需要直接修改种族、职业、功勋或补齐主线成就时，也可直接使用[OP 与作弊指令](./README.md)中的现成指令。

| 计分板 ID | 准则 | 用途与常见取值 |
| --- | --- | --- |
| `race` | `dummy` | 种族编号：`0` 神族、`1` 妖族、`2` 仙族、`3` 战神族、`4` 人族 |
| `job` | `dummy` | 职业编号：`0` 战士、`1` 弓箭手、`2` 炼丹师 |
| `racefriend0` ~ `racefriend4` | `dummy` | 五族友好度（依次对应神、妖、仙、战神、人族；本族庇佑需 `≥ 1`，真相剧情默认需 `≥ 50`） |
| `raceeffect` | `dummy` | 种族庇佑生效标记（修改种族或友好度后可执行 `/function pld:test/raceeffect_check` 重新判定） |
| `honor` | `dummy` | <McGuideLink item="/items/function/currency/honor.html">功勋值</McGuideLink>（PVP 战役与兑换用计分板货币，重选种族会清零） |
| `achievement_point` | `dummy` | 资历 / 成就点（开启隐藏真相剧情默认需 `≥ 300`） |
| `dragon` / `bird` / `tiger` / `turtle` | `dummy` | 青龙 / 朱雀 / 白虎 / 玄武四圣兽试炼通过标记（`1` 为通过） |
| `test_bless` | `dummy` | 试炼祝福状态标记 |
| `ex_shen` / `ex_yao` / `ex_xian` / `ex_zhan` / `ex_ren` | `dummy` | 五族专属支线任务标记 |
| `gotten_helmet61` ~ `gotten_furnace6` | `dummy` | 15 件六阶传说装备的历史获取标记（用于菜单书补领检测） |
| `WeaponSlot` / `SlotSet` | `dummy` / `trigger` | 武器锁定绑定的快捷栏槽位（`-1` 为不锁定）及玩家切换触发器 |
| `menu` / `rechoose_trigger` / `begin` | `trigger` | 功能菜单书、重选种族确认与地图初始化触发器（全部 15 项触发器取值详解见[触发器总览](./trigger.md)） |

::: tip 关于主线/支线/真相进度计分板
`main_mission0~4`、`side_mission0~4`、`truth_mission0~4` 虽在 `beta/loadscb.mcfunction` 中定义，但在当前版本中**均未被引用**。主线与分支引导实际由 `pld:mission` 命名空间下的进度（成就）判定，请参考[按成就解锁主线](./README.md#按成就解锁主线)。
:::

## 全量计分板索引

以下按数据包功能模块列出全部 **820** 项计分板，点击对应分组即可展开完整表格。定义位置路径均省略前缀 `pld/functions/`；可通过浏览器页内搜索（`Ctrl + F`）快速定位（展开对应分组后即可匹配）。


### 基础常量、全局状态与玩家档案（131 项）

核心玩家属性、种族/职业/友好度/功勋、主支线进度标记、传说装备获取记录、BGM 计时以及地图初始化状态。


::: details 核心玩家数据与全局常变量（`beta/loadscb.mcfunction`）（118 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `int` | `dummy` | 全局整数常量池与临时整型寄存（如 `2`、`4`、`5`、`10`、`20`、`100`、`#version`、`#newest_version` 等假玩家） | `beta/loadscb.mcfunction:2` |
| `float1` | `dummy` | 1位小数 | `beta/loadscb.mcfunction:9` |
| `float2` | `dummy` | 2位小数 | `beta/loadscb.mcfunction:10` |
| `float4` | `dummy` | 4位小数（当前版本未引用） | `beta/loadscb.mcfunction:11` |
| `temp` | `dummy` | 全局通用临时计算变量 1 | `beta/loadscb.mcfunction:13` |
| `temp2` | `dummy` | 全局通用临时计算变量 2 | `beta/loadscb.mcfunction:14` |
| `temp3` | `dummy` | 全局通用临时计算变量 3 | `beta/loadscb.mcfunction:15` |
| `temp4` | `dummy` | 全局通用临时计算变量 4 | `beta/loadscb.mcfunction:16` |
| `level` | `level` | 玩家当前经验等级（原版 `level` 准则，供装备等级检查与面板显示） | `beta/loadscb.mcfunction:19` |
| `hp` | `health` | 生命值 | `beta/loadscb.mcfunction:20` |
| `player_uuid0` | `dummy` | 玩家uuid第一位 | `beta/loadscb.mcfunction:23` |
| `player_uuid1` | `dummy` | 玩家uuid第二位 | `beta/loadscb.mcfunction:24` |
| `player_uuid2` | `dummy` | 玩家uuid第三位 | `beta/loadscb.mcfunction:25` |
| `player_uuid3` | `dummy` | 玩家uuid第四位 | `beta/loadscb.mcfunction:26` |
| `player_uid` | `dummy` | 玩家uid-系统分配 | `beta/loadscb.mcfunction:28` |
| `player_online` | `minecraft.custom:minecraft.leave_game` | 玩家退出次数 | `beta/loadscb.mcfunction:30` |
| `player_death` | `deathCount` | 玩家死亡统计 | `beta/loadscb.mcfunction:32` |
| `spwanpoint` | `dummy` | 玩家记录点 | `beta/loadscb.mcfunction:33` |
| `race` | `dummy` | 种族 | `beta/loadscb.mcfunction:35` |
| `racefriend0` | `dummy` | 神族友好度 | `beta/loadscb.mcfunction:36` |
| `racefriend1` | `dummy` | 妖族友好度 | `beta/loadscb.mcfunction:37` |
| `racefriend2` | `dummy` | 仙族友好度 | `beta/loadscb.mcfunction:38` |
| `racefriend3` | `dummy` | 战神族友好度 | `beta/loadscb.mcfunction:39` |
| `racefriend4` | `dummy` | 人族友好度 | `beta/loadscb.mcfunction:40` |
| `supply5ticks` | `dummy` | 补给倒计时5ticks | `beta/loadscb.mcfunction:42` |
| `job` | `dummy` | 职业 | `beta/loadscb.mcfunction:44` |
| `ld_count` | `dummy` | 炼丹漏斗内物品数量 | `beta/loadscb.mcfunction:45` |
| `ldsuccess` | `dummy` | 炼丹成功 | `beta/loadscb.mcfunction:46` |
| `achievement_point` | `dummy` | 成就点-资历 | `beta/loadscb.mcfunction:49` |
| `main_mission0` | `dummy` | 神族主线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:51` |
| `main_mission1` | `dummy` | 妖族主线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:52` |
| `main_mission2` | `dummy` | 仙族主线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:53` |
| `main_mission3` | `dummy` | 战神族主线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:54` |
| `main_mission4` | `dummy` | 人族主线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:55` |
| `side_mission0` | `dummy` | 神族支线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:56` |
| `side_mission1` | `dummy` | 妖族支线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:57` |
| `side_mission2` | `dummy` | 仙族支线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:58` |
| `side_mission3` | `dummy` | 战神族支线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:59` |
| `side_mission4` | `dummy` | 人族支线任务进度（当前版本未引用） | `beta/loadscb.mcfunction:60` |
| `truth_mission0` | `dummy` | 神族真相任务进度（当前版本未引用） | `beta/loadscb.mcfunction:61` |
| `truth_mission1` | `dummy` | 妖族真相任务进度（当前版本未引用） | `beta/loadscb.mcfunction:62` |
| `truth_mission2` | `dummy` | 仙族真相任务进度（当前版本未引用） | `beta/loadscb.mcfunction:63` |
| `truth_mission3` | `dummy` | 战神族真相任务进度（当前版本未引用） | `beta/loadscb.mcfunction:64` |
| `truth_mission4` | `dummy` | 人族真相任务进度（当前版本未引用） | `beta/loadscb.mcfunction:65` |
| `raceeffect` | `dummy` | 种族庇佑标记 | `beta/loadscb.mcfunction:67` |
| `in_test_check` | `dummy` | 判据-是否在试炼内 | `beta/loadscb.mcfunction:69` |
| `dragon` | `dummy` | 青龙试炼通过 | `beta/loadscb.mcfunction:71` |
| `bird` | `dummy` | 朱雀试炼通过 | `beta/loadscb.mcfunction:72` |
| `tiger` | `dummy` | 白虎试炼通过 | `beta/loadscb.mcfunction:73` |
| `turtle` | `dummy` | 玄武试炼通过 | `beta/loadscb.mcfunction:74` |
| `dragon_check` | `dummy` | 是否进青龙祭坛 | `beta/loadscb.mcfunction:76` |
| `bird_check` | `dummy` | 是否进朱雀祭坛 | `beta/loadscb.mcfunction:77` |
| `tiger_check` | `dummy` | 是否进白虎祭坛 | `beta/loadscb.mcfunction:78` |
| `turtle_check` | `dummy` | 是否进玄武祭坛 | `beta/loadscb.mcfunction:79` |
| `birdtime` | `dummy` | 朱雀计时 | `beta/loadscb.mcfunction:82` |
| `bird_tickxs` | `dummy` | 朱雀倒计时显示 | `beta/loadscb.mcfunction:83` |
| `bird_kill` | `teamkill.dark_red` | 朱雀怪物击杀检测 | `beta/loadscb.mcfunction:84` |
| `turtle_incheck` | `dummy` | 玄武门票 | `beta/loadscb.mcfunction:86` |
| `dzsuccess` | `dummy` | 玩家锻造成功 | `beta/loadscb.mcfunction:90`<br>`system/dz/load.mcfunction:2` |
| `success` | `dummy` | 通用成功判据 | `beta/loadscb.mcfunction:93` |
| `honor` | `dummy` | 功勋点 | `beta/loadscb.mcfunction:95` |
| `ex_shen` | `dummy` | 神族支线标记 | `beta/loadscb.mcfunction:97` |
| `ex_ren` | `dummy` | 人族支线标记 | `beta/loadscb.mcfunction:99` |
| `re_kill_bunny` | `minecraft.killed:minecraft.rabbit` | sa兔子标记 | `beta/loadscb.mcfunction:100` |
| `ex_yao` | `dummy` | 妖族支线标记 | `beta/loadscb.mcfunction:102` |
| `ex_xian` | `dummy` | 仙族支线标记 | `beta/loadscb.mcfunction:104` |
| `ex_xiantick` | `dummy` | 仙族支线时间标记 | `beta/loadscb.mcfunction:105` |
| `ex_zhan` | `dummy` | 战神族支线标记 | `beta/loadscb.mcfunction:107` |
| `ex_zhan_battle` | `dummy` | 战神族支线标记-打架 | `beta/loadscb.mcfunction:108` |
| `ex_sword` | `dummy` | 剑意任务标记 | `beta/loadscb.mcfunction:110` |
| `ex_sword_earth` | `dummy` | 地之剑意标记 | `beta/loadscb.mcfunction:111` |
| `ex_sword_sky` | `dummy` | 天之剑意标记 | `beta/loadscb.mcfunction:112` |
| `ex_sword_ren` | `dummy` | 人之剑意标记 | `beta/loadscb.mcfunction:113` |
| `copper_chest` | `dummy` | 铜宝箱标记 | `beta/loadscb.mcfunction:115` |
| `silver_chest` | `dummy` | 银宝箱标记 | `beta/loadscb.mcfunction:116` |
| `gold_chest` | `dummy` | 金宝箱标记 | `beta/loadscb.mcfunction:117` |
| `gotten_helmet61` | `dummy` | 混天绫标记 | `beta/loadscb.mcfunction:119` |
| `gotten_helmet62` | `dummy` | 玄凤翎标记 | `beta/loadscb.mcfunction:120` |
| `gotten_helmet63` | `dummy` | 太虚灵盔标记 | `beta/loadscb.mcfunction:121` |
| `gotten_chest6` | `dummy` | 太初神甲标记 | `beta/loadscb.mcfunction:122` |
| `gotten_chest62` | `dummy` | 九黎战铠标记 | `beta/loadscb.mcfunction:123` |
| `gotten_chest63` | `dummy` | 玄金羽泪标记 | `beta/loadscb.mcfunction:124` |
| `gotten_leggings6` | `dummy` | 紫砂缠标记 | `beta/loadscb.mcfunction:125` |
| `gotten_leg62` | `dummy` | 甲兵释司标记 | `beta/loadscb.mcfunction:126` |
| `gotten_leg63` | `dummy` | 掠火焱翼标记 | `beta/loadscb.mcfunction:127` |
| `gotten_boots61` | `dummy` | 风火轮标记 | `beta/loadscb.mcfunction:128` |
| `gotten_boots62` | `dummy` | 韦驮天标记 | `beta/loadscb.mcfunction:129` |
| `gotten_boots63` | `dummy` | 九天玄羽标记 | `beta/loadscb.mcfunction:130` |
| `gotten_sword6` | `dummy` | 金箍棒标记 | `beta/loadscb.mcfunction:131` |
| `gotten_bow6` | `dummy` | 逐日标记 | `beta/loadscb.mcfunction:132` |
| `gotten_furnace6` | `dummy` | 混元神鼎标记 | `beta/loadscb.mcfunction:133` |
| `sneak_check` | `minecraft.custom:minecraft.sneak_time` | shift标记 | `beta/loadscb.mcfunction:135` |
| `right_click_check` | `minecraft.used:minecraft.carrot_on_a_stick` | 右键标记 | `beta/loadscb.mcfunction:136` |
| `right_click_run` | `minecraft.used:minecraft.carrot_on_a_stick` | 右键-最终激活条目 | `beta/loadscb.mcfunction:137` |
| `parkour_middle_in` | `dummy` | 环城跑酷-进入标记 | `beta/loadscb.mcfunction:142` |
| `parkour_middle_time` | `dummy` | 环城跑酷-时间记录 | `beta/loadscb.mcfunction:143` |
| `parkour_middle_20` | `dummy` | 环城跑酷-时间记录20 | `beta/loadscb.mcfunction:144` |
| `parkour_middle_skill` | `dummy` | 环城跑酷-技巧记录 | `beta/loadscb.mcfunction:145` |
| `parkour_middle_skill_check` | `dummy` | 环城跑酷-技巧检查 | `beta/loadscb.mcfunction:146` |
| `te17_check` | `dummy` | 提交晶铁标记 | `beta/loadscb.mcfunction:149` |
| `ex_te32` | `dummy` | 梓决任务标记 | `beta/loadscb.mcfunction:150` |
| `ex_sunday` | `dummy` | 辛齐天任务标记 | `beta/loadscb.mcfunction:151` |
| `ex_doctor` | `dummy` | 杀人医生标记 | `beta/loadscb.mcfunction:152` |
| `ex_murder` | `dummy` | 杀人客栈老板标记 | `beta/loadscb.mcfunction:153` |
| `attack_damage1_murder` | `dummy` | 杀人客栈支线-近战攻击增加 | `beta/loadscb.mcfunction:155` |
| `murder_zf_str` | `dummy` | 杀人客栈支线-阵法强度增加 | `beta/loadscb.mcfunction:156` |
| `archer_damage1_murder` | `dummy` | 杀人客栈支线-箭矢强度增加 | `beta/loadscb.mcfunction:157` |
| `exzhan_zf_str` | `dummy` | 战神支线阵法强度 | `beta/loadscb.mcfunction:159` |
| `archer_damage1_exzhan` | `dummy` | 战神支线箭矢强度 | `beta/loadscb.mcfunction:161` |
| `attack_damage1_exzhan` | `dummy` | 战神支线近战攻击 | `beta/loadscb.mcfunction:163` |
| `monster_health` | `dummy` | 怪物血量 | `beta/loadscb.mcfunction:165` |
| `monster_max_health` | `dummy` | 怪物最大血量 | `beta/loadscb.mcfunction:166` |
| `monster_count` | `dummy` | 怪物数量统计 | `beta/loadscb.mcfunction:169` |
| `monster_id` | `dummy` | 怪物id（当前版本未引用） | `beta/loadscb.mcfunction:172` |
| `tick_count` | `dummy` | 异步判据用变量 | `beta/loadscb.mcfunction:175` |
| `tick_operation` | `dummy` | 异步判据用变量-计算 | `beta/loadscb.mcfunction:176` |
| `loot_count` | `dummy` | 掉落数量（当前版本未引用） | `beta/loadscb.mcfunction:179` |
| `time_trigger` | `dummy` | 各地区 BGM 循环播放的 5 tick 倒计时触发器 | `beta/loadscb.mcfunction:182` |

:::


::: details 地图初始化、版本与杂项系统（13 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `begin` | `trigger` | 初始化加载界面触发器（`/trigger begin` 启动地图初始化） | `beta/betaload.mcfunction:27` |
| `alreadyload` | `dummy` | 地图初始化已加载区块计数（驱动 `pl:load` Boss 血条进度） | `beta/betaload.mcfunction:28` |
| `totalload` | `dummy` | 地图初始化总区块数量（`#system` 持有，如 747 / 682） | `beta/betaload.mcfunction:29` |
| `finish` | `dummy` | 加载完成标识 | `beta/versionload.mcfunction:2` |
| `test_cool` | `dummy` | 试炼重进冷却 | `load.mcfunction:56` |
| `count_jiang_tai_gong` | `dummy` | 千丝谷姜太公任务（`te33`）区域内目标村民数量统计 | `load.mcfunction:58` |
| `rechoose_trigger` | `trigger` | 转世/重选种族确认触发器（`/trigger rechoose_trigger`） | `system/rechoose/load.mcfunction:1` |
| `rabbit_existence_5ticks` | `dummy` | 兔子实体存活时长计数（每 5 tick 加 1，用于定时清理过多兔子） | `system/less_rabbits/load.mcfunction:2` |
| `rabbit_existence_5ticks_max` | `dummy` | 兔子清理上限时长阈值（`#system` 默认 900，即 225 秒） | `system/less_rabbits/load.mcfunction:5` |
| `house_sky_open` | `dummy` | 皇城天字号房门红石块开关状态（`1` 开 / `-1` 关） | `system/house/load.mcfunction:1` |
| `house_earth_open` | `dummy` | 皇城地字号房门红石块开关状态（`1` 开 / `-1` 关） | `system/house/load.mcfunction:2` |
| `tail_id` | `dummy` | 尾迹编号 | `system/tails/load.mcfunction:3` |
| `tail_id1_unlocked` | `dummy` | 尾迹1解锁标记 | `system/tails/load.mcfunction:4` |

:::


### 菜单、传送、锻造与生活系统（85 项）

个人属性箱子菜单、菜单书、传送点/回城、锻造台、箭袋、神速羽毛、食物增益与时装功勋附灵。


::: details 个人属性箱子菜单（`system/chest_menu`）（34 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `player_open_enderchest` | `minecraft.custom:minecraft.open_enderchest` | 检查玩家打开末影箱 | `system/chest_menu/load.mcfunction:1` |
| `player_open_enderchest_delay` | `dummy` | 玩家打开末影箱延迟 | `system/chest_menu/load.mcfunction:2` |
| `screen` | `dummy` | 末影箱菜单页面 | `system/chest_menu/load.mcfunction:3` |
| `screen_chest_page` | `dummy` | 末影箱储存页面页码 | `system/chest_menu/load.mcfunction:4` |
| `screen_mail_page` | `dummy` | 末影箱邮件页面页码 | `system/chest_menu/load.mcfunction:5` |
| `click` | `dummy` | 末影箱菜单点击检查 | `system/chest_menu/load.mcfunction:6` |
| `chests_enabled` | `dummy` | 末影箱菜单仓库解锁数量 | `system/chest_menu/load.mcfunction:7` |
| `player_last_rot0` | `dummy` | 箱子菜单界面检测用：玩家上一帧水平视角 `Rotation[0]` | `system/chest_menu/load.mcfunction:8` |
| `player_last_rot1` | `dummy` | 箱子菜单界面检测用：玩家上一帧俯仰视角 `Rotation[1]` | `system/chest_menu/load.mcfunction:9` |
| `player_mail_id` | `dummy` | 末影箱菜单-玩家已获取邮件id | `system/chest_menu/load.mcfunction:11` |
| `info_pos_weapon_skill` | `dummy` | 玩家武器技能信息显示位置 | `system/chest_menu/load.mcfunction:14` |
| `info_pos_armor_skill` | `dummy` | 玩家套装效果信息显示位置 | `system/chest_menu/load.mcfunction:16` |
| `info_pos_zf` | `dummy` | 玩家阵法信息显示位置 | `system/chest_menu/load.mcfunction:18` |
| `armor2` | `dummy` | 护甲-二位小数 | `system/chest_menu/load.mcfunction:20` |
| `armor_display_int_part` | `dummy` | 个人属性面板显示：护甲值整数部分 | `system/chest_menu/load.mcfunction:21` |
| `armor_display_fraction_part` | `dummy` | 个人属性面板显示：护甲值小数部分 | `system/chest_menu/load.mcfunction:22` |
| `armor_toughness2` | `dummy` | 护甲韧性-二位小数 | `system/chest_menu/load.mcfunction:23` |
| `armor_toughness_display_int_part` | `dummy` | 个人属性面板显示：盔甲韧性整数部分 | `system/chest_menu/load.mcfunction:24` |
| `armor_toughness_display_fraction_part` | `dummy` | 个人属性面板显示：盔甲韧性小数部分 | `system/chest_menu/load.mcfunction:25` |
| `knockback_resistance_percent` | `dummy` | 抗击退率-百分比 | `system/chest_menu/load.mcfunction:26` |
| `max_health2` | `dummy` | 最大生命-二位小数 | `system/chest_menu/load.mcfunction:27` |
| `max_health_display_int_part` | `dummy` | 个人属性面板显示：最大生命值整数部分 | `system/chest_menu/load.mcfunction:28` |
| `max_health_display_fraction_part` | `dummy` | 个人属性面板显示：最大生命值小数部分 | `system/chest_menu/load.mcfunction:29` |
| `movement_speed4` | `dummy` | 移动速度-四位小数 | `system/chest_menu/load.mcfunction:30` |
| `movement_speed_percent` | `dummy` | 移动速度-百分比 | `system/chest_menu/load.mcfunction:31` |
| `attack_damage_display2` | `dummy` | 近战攻击-二位小数 | `system/chest_menu/load.mcfunction:32` |
| `attack_damage_display_int_part` | `dummy` | 个人属性面板显示：近战攻击力整数部分 | `system/chest_menu/load.mcfunction:33` |
| `attack_damage_display_fraction_part` | `dummy` | 个人属性面板显示：近战攻击力小数部分 | `system/chest_menu/load.mcfunction:34` |
| `archer_damage_display_int_part` | `dummy` | 个人属性面板显示：箭矢强度整数部分 | `system/chest_menu/load.mcfunction:35` |
| `archer_damage_display_fraction_part` | `dummy` | 个人属性面板显示：箭矢强度小数部分 | `system/chest_menu/load.mcfunction:36` |
| `all_protection_percent` | `dummy` | 全伤害减免-百分比 | `system/chest_menu/load.mcfunction:38` |
| `arrow_protection_percent` | `dummy` | 弹射物伤害减免-百分比 | `system/chest_menu/load.mcfunction:39` |
| `fire_protection_percent` | `dummy` | 火焰伤害减免-百分比 | `system/chest_menu/load.mcfunction:40` |
| `magic_protection_percent` | `dummy` | 术法伤害减免-百分比 | `system/chest_menu/load.mcfunction:41` |

:::


::: details 菜单书与快捷功能（`system/menubook`）（8 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `menu` | `trigger` | 功能菜单书点击触发器（`/trigger menu`） | `system/menubook/menuload.mcfunction:1` |
| `legend_success` | `dummy` | 菜单书「补领遗失六阶传说装备」检测是否缺少对应装备的成功标记 | `system/menubook/menuload.mcfunction:2` |
| `yp_count` | `dummy` | 玩家银票数量 | `system/menubook/menuload.mcfunction:4` |
| `check_feather` | `dummy` | 玩家解锁羽毛领取 | `system/menubook/menuload.mcfunction:7` |
| `check_stone` | `dummy` | 玩家解锁重华晶领取 | `system/menubook/menuload.mcfunction:8` |
| `check_arrow_pack` | `dummy` | 玩家解锁箭袋 | `system/menubook/menuload.mcfunction:9` |
| `check_race_test` | `dummy` | 玩家解锁试炼祝福 | `system/menubook/menuload.mcfunction:10` |
| `check_l6` | `dummy` | 玩家解锁神器 | `system/menubook/menuload.mcfunction:11` |

:::


::: details 传送系统与种族回城（`system/tpsystem`、`system/race_tp`）（20 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `tp_east1` | `dummy` | 龙须镇传送标记 | `system/tpsystem/load.mcfunction:1` |
| `tp_east2` | `dummy` | 始皇陵传送标记 | `system/tpsystem/load.mcfunction:2` |
| `tp_east3` | `dummy` | 茶点摊传送标记 | `system/tpsystem/load.mcfunction:3` |
| `tp_west1` | `dummy` | 金矿小镇传送标记 | `system/tpsystem/load.mcfunction:5` |
| `tp_west2` | `dummy` | 山谷传送标记 | `system/tpsystem/load.mcfunction:6` |
| `tp_west3` | `dummy` | 镇妖塔传送标记 | `system/tpsystem/load.mcfunction:7` |
| `tp_north1` | `dummy` | 水族村庄传送标记 | `system/tpsystem/load.mcfunction:9` |
| `tp_north2` | `dummy` | 圣山传送标记 | `system/tpsystem/load.mcfunction:10` |
| `tp_north3` | `dummy` | 蓬莱传送标记 | `system/tpsystem/load.mcfunction:11` |
| `tp_south1` | `dummy` | 沙漠客栈传送标记 | `system/tpsystem/load.mcfunction:13` |
| `tp_south2` | `dummy` | 火魔巢穴传送标记 | `system/tpsystem/load.mcfunction:14` |
| `tp_south3` | `dummy` | 绿洲传送标记 | `system/tpsystem/load.mcfunction:15` |
| `mirror_in` | `dummy` | 重华镜进入方式标记 | `system/tpsystem/load.mcfunction:17` |
| `using_tpstone` | `minecraft.used:minecraft.warped_fungus_on_a_stick` | 重华晶使用标记 | `system/tpsystem/load.mcfunction:19` |
| `moving` | `custom:minecraft.walk_one_cm` | 移动检查 | `system/tpsystem/load.mcfunction:21` |
| `moving2` | `custom:minecraft.sprint_one_cm` | 移动检查2 | `system/tpsystem/load.mcfunction:22` |
| `moving3` | `custom:minecraft.crouch_one_cm` | 移动检查3 | `system/tpsystem/load.mcfunction:23` |
| `tp_tick` | `dummy` | 延时tp计时 | `system/tpsystem/load.mcfunction:25` |
| `tp_cool_tick` | `dummy` | tpcd | `system/tpsystem/load.mcfunction:26` |
| `racefriend_tick` | `dummy` | 低好感击杀倒计时 | `system/race_tp/load.mcfunction:1` |

:::


::: details 锻造、箭袋、羽毛、食物与功勋附灵（23 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `dzoutput` | `dummy` | 锻造输出 | `system/dz/load.mcfunction:1` |
| `dzrare` | `dummy` | 锻造-稀有度 | `system/dz/load.mcfunction:4` |
| `dzlimit` | `dummy` | 锻造-职业限制 | `system/dz/load.mcfunction:5` |
| `dzbranch` | `dummy` | 锻造-职业分支 | `system/dz/load.mcfunction:6` |
| `dzenhance_lvl` | `dummy` | 锻造-强化等级 | `system/dz/load.mcfunction:7` |
| `arrowcount` | `dummy` | 背包箭支计数 | `system/arrowpack/arrowpackload.mcfunction:1` |
| `arrowinpack` | `dummy` | 箭袋箭支计数 | `system/arrowpack/arrowpackload.mcfunction:2` |
| `arrowselected` | `dummy` | 选中箭支数目 | `system/arrowpack/arrowpackload.mcfunction:3` |
| `arrowsuccess` | `dummy` | 存箭成功 | `system/arrowpack/arrowpackload.mcfunction:4` |
| `arrowpack_auto` | `dummy` | 自动补充箭支标记 | `system/arrowpack/arrowpackload.mcfunction:6` |
| `feather_mainland` | `dummy` | 玩家大陆检查 | `system/feather/load.mcfunction:1` |
| `feather_lvl` | `dummy` | 生效玩家羽毛等级（当前版本未引用） | `system/feather/load.mcfunction:2` |
| `feather_id` | `dummy` | 生效玩家羽毛id（当前版本未引用） | `system/feather/load.mcfunction:3` |
| `attack_damage1_feather` | `dummy` | 羽毛被动-近战攻击 | `system/feather/load.mcfunction:4` |
| `archer_damage1_feather` | `dummy` | 羽毛被动-箭矢强度 | `system/feather/load.mcfunction:5` |
| `feather_zf_str` | `dummy` | 羽毛被动-阵法强度 | `system/feather/load.mcfunction:6` |
| `food_tick` | `dummy` | 食物增益剩余持续时间（每 5 tick 减 1，归零后移除食物属性加成） | `system/food/load.mcfunction:2` |
| `food_zf_str` | `dummy` | 食物阵法强度 | `system/food/load.mcfunction:4` |
| `archer_damage1_food` | `dummy` | 食物箭矢强度 | `system/food/load.mcfunction:6` |
| `attack_damage1_food` | `dummy` | 食物近战攻击 | `system/food/load.mcfunction:8` |
| `max_hp` | `dummy` | 玩家最大生命值 | `system/honor_enchants/load.mcfunction:1` |
| `hp_damage` | `dummy` | 血量提供额外进攻属性 | `system/honor_enchants/load.mcfunction:2` |
| `hp_precent` | `dummy` | 玩家生命值百分比 | `system/honor_enchants/load.mcfunction:3` |

:::


### 装备锁、附灵与套装加成（112 项）

防具与武器职业/等级限制检查、槽位绑定、防具/武器五行套装效果与武器技能冷却缩减。


::: details 装备锁与槽位/强化检测（`equipment_lock`）（79 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `armorlock_tick` | `dummy` | 防具检测计时 | `equipment_lock/load.mcfunction:1` |
| `armorlock_lock` | `dummy` | 防具锁定防重入/冷却标记 | `equipment_lock/load.mcfunction:3`<br>`system/archer_damage/load.mcfunction:11` |
| `armor_rare_head` | `dummy` | 头盔稀有度 | `equipment_lock/load.mcfunction:6` |
| `armor_rare_chest` | `dummy` | 胸甲稀有度 | `equipment_lock/load.mcfunction:7` |
| `armor_rare_legs` | `dummy` | 护腿稀有度 | `equipment_lock/load.mcfunction:8` |
| `armor_rare_feet` | `dummy` | 鞋子稀有度 | `equipment_lock/load.mcfunction:9` |
| `armor_set_bonus_id_head` | `dummy` | 头盔套装效果id | `equipment_lock/load.mcfunction:11` |
| `armor_set_bonus_id_chest` | `dummy` | 胸甲套装效果id | `equipment_lock/load.mcfunction:12` |
| `armor_set_bonus_id_legs` | `dummy` | 护腿套装效果id | `equipment_lock/load.mcfunction:13` |
| `armor_set_bonus_id_feet` | `dummy` | 鞋子套装效果id | `equipment_lock/load.mcfunction:14` |
| `armor6_awake_head` | `dummy` | 六阶头盔等级 | `equipment_lock/load.mcfunction:17` |
| `armor6_awake_chest` | `dummy` | 六阶胸甲等级 | `equipment_lock/load.mcfunction:18` |
| `armor6_awake_legs` | `dummy` | 六阶护腿等级 | `equipment_lock/load.mcfunction:19` |
| `armor6_awake_feet` | `dummy` | 六阶鞋子等级 | `equipment_lock/load.mcfunction:20` |
| `weapon6_awake` | `dummy` | 六阶武器等级 | `equipment_lock/load.mcfunction:21` |
| `equipment_atk_pt_base1` | `dummy` | 装备进攻属性+ | `equipment_lock/load.mcfunction:24` |
| `equipment_atk_pt_multiply_base` | `dummy` | 装备进攻属性+% | `equipment_lock/load.mcfunction:25` |
| `equipment_atk_pt_multiply` | `dummy` | 装备最终进攻属性+% | `equipment_lock/load.mcfunction:26` |
| `equipment_atk_pt_final_add1` | `dummy` | 装备最终进攻属性+ | `equipment_lock/load.mcfunction:27` |
| `equipment_atk_sp_base1` | `dummy` | 装备攻击速度+ | `equipment_lock/load.mcfunction:28` |
| `equipment_atk_sp_multiply_base` | `dummy` | 装备攻击速度+% | `equipment_lock/load.mcfunction:29` |
| `equipment_speed_pc_multiply_base` | `dummy` | 装备速度属性+% | `equipment_lock/load.mcfunction:32` |
| `equipment_speed_pc_multiply` | `dummy` | 装备最终速度属性+% | `equipment_lock/load.mcfunction:33` |
| `equipment_all_protection_multiply_base` | `dummy` | 装备全减伤属性+% | `equipment_lock/load.mcfunction:36` |
| `equipment_arrow_protection_multiply_base` | `dummy` | 装备弹射物减伤属性+% | `equipment_lock/load.mcfunction:37` |
| `equipment_fire_protection_multiply_base` | `dummy` | 装备火焰减伤属性+% | `equipment_lock/load.mcfunction:38` |
| `head_atk_pt_base1` | `dummy` | 装备-头进攻属性+ | `equipment_lock/load.mcfunction:41` |
| `head_atk_pt_multiply_base` | `dummy` | 装备-头进攻属性+% | `equipment_lock/load.mcfunction:42` |
| `head_atk_pt_multiply` | `dummy` | 装备-头最终进攻属性+% | `equipment_lock/load.mcfunction:43` |
| `head_atk_pt_final_add1` | `dummy` | 装备-头最终进攻属性+ | `equipment_lock/load.mcfunction:44` |
| `head_speed_pc_multiply_base` | `dummy` | 装备-头速度属性+% | `equipment_lock/load.mcfunction:47` |
| `head_speed_pc_multiply` | `dummy` | 装备-头最终速度属性+% | `equipment_lock/load.mcfunction:48` |
| `head_all_protection_multiply_base` | `dummy` | 装备-头全减伤属性+% | `equipment_lock/load.mcfunction:51` |
| `head_arrow_protection_multiply_base` | `dummy` | 装备-头弹射物减伤属性+% | `equipment_lock/load.mcfunction:52` |
| `head_fire_protection_multiply_base` | `dummy` | 装备-头火焰减伤属性+% | `equipment_lock/load.mcfunction:53` |
| `chest_atk_pt_base1` | `dummy` | 装备-胸进攻属性+ | `equipment_lock/load.mcfunction:57` |
| `chest_atk_pt_multiply_base` | `dummy` | 装备-胸进攻属性+% | `equipment_lock/load.mcfunction:58` |
| `chest_atk_pt_multiply` | `dummy` | 装备-胸最终进攻属性+% | `equipment_lock/load.mcfunction:59` |
| `chest_atk_pt_final_add1` | `dummy` | 装备-胸最终进攻属性+ | `equipment_lock/load.mcfunction:60` |
| `chest_speed_pc_multiply_base` | `dummy` | 装备-胸速度属性+% | `equipment_lock/load.mcfunction:63` |
| `chest_speed_pc_multiply` | `dummy` | 装备-胸最终速度属性+% | `equipment_lock/load.mcfunction:64` |
| `chest_all_protection_multiply_base` | `dummy` | 装备-胸全减伤属性+% | `equipment_lock/load.mcfunction:67` |
| `chest_arrow_protection_multiply_base` | `dummy` | 装备-胸弹射物减伤属性+% | `equipment_lock/load.mcfunction:68` |
| `chest_fire_protection_multiply_base` | `dummy` | 装备-胸火焰减伤属性+% | `equipment_lock/load.mcfunction:69` |
| `legs_atk_pt_base1` | `dummy` | 装备-腿进攻属性+ | `equipment_lock/load.mcfunction:72` |
| `legs_atk_pt_multiply_base` | `dummy` | 装备-腿进攻属性+% | `equipment_lock/load.mcfunction:73` |
| `legs_atk_pt_multiply` | `dummy` | 装备-腿最终进攻属性+% | `equipment_lock/load.mcfunction:74` |
| `legs_atk_pt_final_add1` | `dummy` | 装备-腿最终进攻属性+ | `equipment_lock/load.mcfunction:75` |
| `legs_speed_pc_multiply_base` | `dummy` | 装备-腿速度属性+% | `equipment_lock/load.mcfunction:78` |
| `legs_speed_pc_multiply` | `dummy` | 装备-腿最终速度属性+% | `equipment_lock/load.mcfunction:79` |
| `legs_all_protection_multiply_base` | `dummy` | 装备-腿全减伤属性+% | `equipment_lock/load.mcfunction:82` |
| `legs_arrow_protection_multiply_base` | `dummy` | 装备-腿弹射物减伤属性+% | `equipment_lock/load.mcfunction:83` |
| `legs_fire_protection_multiply_base` | `dummy` | 装备-腿火焰减伤属性+% | `equipment_lock/load.mcfunction:84` |
| `feet_atk_pt_base1` | `dummy` | 装备-脚进攻属性+ | `equipment_lock/load.mcfunction:87` |
| `feet_atk_pt_multiply_base` | `dummy` | 装备-脚进攻属性+% | `equipment_lock/load.mcfunction:88` |
| `feet_atk_pt_multiply` | `dummy` | 装备-脚最终进攻属性+% | `equipment_lock/load.mcfunction:89` |
| `feet_atk_pt_final_add1` | `dummy` | 装备-脚最终进攻属性+ | `equipment_lock/load.mcfunction:90` |
| `feet_speed_pc_multiply_base` | `dummy` | 装备-脚速度属性+% | `equipment_lock/load.mcfunction:93` |
| `feet_speed_pc_multiply` | `dummy` | 装备-脚最终速度属性+% | `equipment_lock/load.mcfunction:94` |
| `feet_all_protection_multiply_base` | `dummy` | 装备-脚全减伤属性+% | `equipment_lock/load.mcfunction:96` |
| `feet_arrow_protection_multiply_base` | `dummy` | 装备-脚弹射物减伤属性+% | `equipment_lock/load.mcfunction:97` |
| `feet_fire_protection_multiply_base` | `dummy` | 装备-脚火焰减伤属性+% | `equipment_lock/load.mcfunction:98` |
| `weapon_atk_pt_base1` | `dummy` | 装备-武器进攻属性+ | `equipment_lock/load.mcfunction:101` |
| `weapon_atk_pt_multiply_base` | `dummy` | 装备-武器进攻属性+% | `equipment_lock/load.mcfunction:102` |
| `weapon_atk_pt_multiply` | `dummy` | 装备-武器最终进攻属性+% | `equipment_lock/load.mcfunction:103` |
| `weapon_atk_pt_final_add1` | `dummy` | 装备-武器最终进攻属性+ | `equipment_lock/load.mcfunction:104` |
| `weapon_atk_sp_base1` | `dummy` | 装备-武器攻速属性+ | `equipment_lock/load.mcfunction:105` |
| `weapon_atk_sp_multiply_base` | `dummy` | 装备-武器攻速属性+% | `equipment_lock/load.mcfunction:106` |
| `weapon_speed_pc_multiply_base` | `dummy` | 装备-武器速度属性+% | `equipment_lock/load.mcfunction:109` |
| `weapon_speed_pc_multiply` | `dummy` | 装备-武器最终速度属性+% | `equipment_lock/load.mcfunction:110` |
| `weapon_piercing_lvl` | `dummy` | 武器提供箭矢穿透 | `equipment_lock/load.mcfunction:112` |
| `weapon_arrow_crit` | `dummy` | 武器提供箭矢暴击 | `equipment_lock/load.mcfunction:113` |
| `weaponlock_tick` | `dummy` | 武器检测计时 | `equipment_lock/load.mcfunction:115` |
| `weaponlock_lock` | `dummy` | 武器锁定防重入/冷却标记 | `equipment_lock/load.mcfunction:117`<br>`system/archer_damage/load.mcfunction:10` |
| `WeaponSlot` | `dummy` | 玩家当前绑定的主武器快捷栏槽位编号（`-1` 表示不锁定，弓箭手可用） | `equipment_lock/load.mcfunction:119` |
| `SlotSet` | `trigger` | 武器锁定槽位切换触发器（`/trigger SlotSet` 供玩家切换绑定槽位） | `equipment_lock/load.mcfunction:120` |
| `weapon_rare` | `dummy` | 玩家当前启用武器的阶位/稀有度（读取物品 NBT `rare`） | `equipment_lock/load.mcfunction:124` |
| `weapon_branch` | `dummy` | 玩家当前启用武器的职业分支编号（读取物品 NBT `branch`） | `equipment_lock/load.mcfunction:126` |
| `archer_weapon_1damage` | `dummy` | 弓箭手当前启用武器的基础箭矢强度（×10 存储） | `equipment_lock/load.mcfunction:131` |

:::


::: details 防具套装效果（`equipment_lock/.../set_bonus`）（31 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `armor_set_bonus_cool_4_tick` | `dummy` | 套装效果cd-4件套 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:4` |
| `armor_set_bonus_0_2_tick` | `dummy` | 套装效果-金-二件套-持续时间 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:7` |
| `armor_set_bonus_0_2` | `dummy` | 套装效果-金-二件套-单层强度加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:9` |
| `armor_set_bonus_0_4_tick` | `dummy` | 套装效果-金-四件套-效果持续时间 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:12` |
| `armor_set_bonus_0_4_1` | `dummy` | 套装效果-金-四件套-弓箭手基础强度增加-1位小数 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:14` |
| `armor_set_bonus_0_4_2` | `dummy` | 套装效果-金-四件套-炼丹师冷却缩减 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:17` |
| `armor_set_bonus_cool_1_2_tick` | `dummy` | 套装效果-木2件套-cd | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:21` |
| `armor_set_bonus_1_4_tick` | `dummy` | 套装效果-木-四件套-效果持续时间 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:23` |
| `armor_set_bonus_1_4_0` | `dummy` | 套装效果-木-四件套-战士近战攻击加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:25` |
| `armor_set_bonus_1_4_1` | `dummy` | 套装效果-木-四件套-弓箭手箭矢强度加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:28` |
| `armor_set_bonus_1_4_2` | `dummy` | 套装效果-木-四件套-炼丹师强度加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:31` |
| `armor_set_bonus_cool_2_2_tick` | `dummy` | 套装效果-水2件套-cd | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:35` |
| `armor_set_bonus_2_4_tick` | `dummy` | 套装效果-水-四件套-效果持续时间 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:37` |
| `armor_set_bonus_2_4_1_hp` | `dummy` | 套装效果-水-四件套-弓箭手血量百分比限制 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:39` |
| `armor_set_bonus_3_2_hp` | `dummy` | 套装效果-火-二件套-激活血量阈值 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:43` |
| `armor_set_bonus_3_2_0` | `dummy` | 套装效果-火-二件套-战士近战攻击加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:46` |
| `armor_set_bonus_3_2_1` | `dummy` | 套装效果-火-二件套-弓箭手箭矢强度加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:48` |
| `armor_set_bonus_3_2_2` | `dummy` | 套装效果-火-二件套-炼丹师阵法强度加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:50` |
| `armor_set_bonus_3_4_tick` | `dummy` | 套装效果-火-四件套-效果持续时间 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:54` |
| `armor_set_bonus_3_ring` | `dummy` | 套装效果-火-四件套-光环增幅率 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:56` |
| `armor_set_bonus_3_1_plvl` | `dummy` | 套装效果-火-四件套-弓箭手每层加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:59` |
| `armor_set_bonus_3_1_lvl` | `dummy` | 套装效果-火-四件套-弓箭手层上限 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:62` |
| `armor_set_bonus_3_1_walk` | `minecraft.custom:walk_one_cm` | 弓箭手累计移动距离-走 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:65` |
| `armor_set_bonus_3_1_sprint` | `custom:minecraft.sprint_one_cm` | 弓箭手累计移动距离-潜行 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:66` |
| `armor_set_bonus_3_1_crouch` | `custom:minecraft.crouch_one_cm` | 弓箭手累计移动距离-跑 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:67` |
| `armor_set_bonus_cool_4_2_tick` | `dummy` | 套装效果-土2件套-cd | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:70` |
| `armor_set_bonus_4_4_0` | `dummy` | 套装效果-土-四件套-战士近战攻击加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:72` |
| `armor_set_bonus_4_4_1` | `dummy` | 套装效果-土-四件套-弓箭手箭矢强度加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:75` |
| `armor_set_bonus_4_4_2` | `dummy` | 套装效果-土-四件套-炼丹师阵法强度加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:78` |
| `armor_set_bonus_0_4b` | `dummy` | 套装效果-金圣兽-强度加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:83` |
| `armor_set_bonus_3_4b` | `dummy` | 套装效果-火圣兽-强度加成 | `equipment_lock/equipment/armor/set_bonus/load.mcfunction:85` |

:::


::: details 武器技能冷却缩减（`system/weapon_skill_cool`）（2 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `weapon_skill_cool_reduce` | `dummy` | 玩家武器技能冷却缩减百分比 | `system/weapon_skill_cool/load.mcfunction:2` |
| `weapon_skill_cool_reduce_max` | `dummy` | 武器技能冷却缩减上限（`#system` 默认 50%） | `system/weapon_skill_cool/load.mcfunction:4` |

:::


### 战士战斗与通用伤害管线（61 项）

近战攻击力、自定义护甲/附魔/抗性减伤计算、横扫击退、各阶剑/斧武器技能、眩晕与仇恨系统。


::: details 战士近战、伤害管线与剑/斧武器技能（`system/warrior_attack`）（57 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `entity_hurttime10_count` | `dummy` | 统计此时hurttime为10的实体数量 | `system/warrior_attack/load.mcfunction:1` |
| `skill_success` | `dummy` | 武器技激活标记 | `system/warrior_attack/load.mcfunction:3` |
| `player_2atk` | `dummy` | 玩家当前近战攻击力（`generic.attack_damage` ×100） | `system/warrior_attack/load.mcfunction:6` |
| `attack_speed1` | `dummy` | 玩家近战攻速-一位小数 | `system/warrior_attack/load.mcfunction:8` |
| `attack_scool_down_tick` | `dummy` | 玩家近战冷却tick | `system/warrior_attack/load.mcfunction:9` |
| `attack_damage1` | `dummy` | 玩家近战攻击-一位小数 | `system/warrior_attack/load.mcfunction:13` |
| `attack_damage1_enchanted` | `dummy` | 附灵提供近战攻击-一位小数 | `system/warrior_attack/load.mcfunction:15` |
| `attack_damage_effect` | `dummy` | 力量效果提供的近战攻击 | `system/warrior_attack/load.mcfunction:17` |
| `attack_damage_effect_weak` | `dummy` | 虚弱效果提供的近战攻击 | `system/warrior_attack/load.mcfunction:18` |
| `entity_4max_health` | `dummy` | 受击实体最大生命值（×10000，供百分比灼烧等计算） | `system/warrior_attack/load.mcfunction:20` |
| `entity_4health` | `dummy` | 受击实体当前生命值（×10000，供自定义伤害扣血结算） | `system/warrior_attack/load.mcfunction:22` |
| `entity_2armor` | `dummy` | 受击实体当前护甲值（×100） | `system/warrior_attack/load.mcfunction:25` |
| `entity_2toughness` | `dummy` | 受击实体当前盔甲韧性（×100） | `system/warrior_attack/load.mcfunction:27` |
| `entity_enchant_protection` | `dummy` | 受击实体四件防具的保护附魔总等级 | `system/warrior_attack/load.mcfunction:29` |
| `entity_effect_resistance` | `dummy` | 受击实体抗性提升药水等级 | `system/warrior_attack/load.mcfunction:31` |
| `entity_hurt_temp` | `dummy` | 自定义伤害管线中的待减伤原始伤害中间值 | `system/warrior_attack/load.mcfunction:34` |
| `entity_hurt_final` | `dummy` | 自定义伤害管线经护甲、附魔与抗性减免后的最终伤害（×10000） | `system/warrior_attack/load.mcfunction:37` |
| `player_cause_1damage` | `custom:damage_dealt` | 玩家造成近战伤害统计（原版 `custom:damage_dealt` 准则） | `system/warrior_attack/load.mcfunction:40` |
| `player_cause_2damage` | `dummy` | 玩家本次近战/横扫结算的伤害值（×100） | `system/warrior_attack/load.mcfunction:42` |
| `sprinting` | `custom:minecraft.sprint_one_cm` | 疾跑检查 | `system/warrior_attack/load.mcfunction:44` |
| `player_xrot4` | `dummy` | 玩家俯仰角 `Rotation[1]`（×10000） | `system/warrior_attack/load.mcfunction:47` |
| `player_yrot4` | `dummy` | 玩家水平角 `Rotation[0]`（×10000） | `system/warrior_attack/load.mcfunction:48` |
| `player_yrot_4sin` | `dummy` | 玩家水平角正弦值预留量（×10000）（当前版本未引用） | `system/warrior_attack/load.mcfunction:49` |
| `player_yrot_-4sin` | `dummy` | 玩家水平角负正弦值预留量（×10000）（当前版本未引用） | `system/warrior_attack/load.mcfunction:50` |
| `player_yrot_4cos` | `dummy` | 玩家水平角余弦值预留量（×10000）（当前版本未引用） | `system/warrior_attack/load.mcfunction:51` |
| `player_yrot_-4cos` | `dummy` | 玩家水平角负余弦值预留量（×10000）（当前版本未引用） | `system/warrior_attack/load.mcfunction:52` |
| `konck_power1` | `dummy` | 战士横扫击退力度系数（`#system` 默认 4） | `system/warrior_attack/load.mcfunction:55` |
| `knock_motion_4x` | `dummy` | 横扫击退向量 X 分量（×10000） | `system/warrior_attack/load.mcfunction:58` |
| `knock_motion_4y` | `dummy` | 横扫击退向量 Y 分量预留（×10000）（当前版本未引用） | `system/warrior_attack/load.mcfunction:59` |
| `knock_motion_4z` | `dummy` | 横扫击退向量 Z 分量（×10000） | `system/warrior_attack/load.mcfunction:60` |
| `target_motion_4x` | `dummy` | 受击目标原有速度 X 分量（×10000） | `system/warrior_attack/load.mcfunction:62` |
| `target_motion_4y` | `dummy` | 受击目标原有速度 Y 分量预留（×10000）（当前版本未引用） | `system/warrior_attack/load.mcfunction:63` |
| `target_motion_4z` | `dummy` | 受击目标原有速度 Z 分量（×10000） | `system/warrior_attack/load.mcfunction:64` |
| `final_motion_4x` | `dummy` | 叠加击退后写回目标的最终速度 X 分量（×10000） | `system/warrior_attack/load.mcfunction:66` |
| `final_motion_4y` | `dummy` | 叠加击退后写回目标的最终速度 Y 分量预留（×10000）（当前版本未引用） | `system/warrior_attack/load.mcfunction:67` |
| `final_motion_4z` | `dummy` | 叠加击退后写回目标的最终速度 Z 分量（×10000） | `system/warrior_attack/load.mcfunction:68` |
| `sweep_cool` | `dummy` | 战士横扫触发冷却（单位：5 tick） | `system/warrior_attack/load.mcfunction:72` |
| `weapon_skill_cool_5ticks` | `dummy` | 玩家通用武器技能冷却（单位：5 tick） | `system/warrior_attack/load.mcfunction:76` |
| `weapon_skill_axe2_5ticks` | `dummy` | 二阶斧（开山刀）武器技能持续/冷却计时（单位：5 tick） | `system/warrior_attack/load.mcfunction:79` |
| `weapon_skill_axe4_5ticks` | `dummy` | 四阶斧（破空斧）武器技能持续/冷却计时（单位：5 tick） | `system/warrior_attack/load.mcfunction:82` |
| `blooded` | `dummy` | 目标是否处于四阶斧流血状态（`1` 表示流血中） | `system/warrior_attack/load.mcfunction:84` |
| `blood_uid` | `dummy` | 四阶斧流血效果关联的标记实体唯一 ID | `system/warrior_attack/load.mcfunction:86` |
| `weapon_skill_axe4_blooding_multiplier` | `dummy` | 四阶斧流血单跳伤害倍率（`#system` 默认 50%） | `system/warrior_attack/load.mcfunction:88` |
| `weapon_skill_axe4_blooding_next_5ticks` | `dummy` | 四阶斧流血伤害跳动间隔（`#system` 默认 10，即 2.5 秒） | `system/warrior_attack/load.mcfunction:91` |
| `weapon_skill_axe5_5ticks` | `dummy` | 五阶斧（三宝玉如意）武器技能持续/冷却计时（单位：5 tick） | `system/warrior_attack/load.mcfunction:95` |
| `weapon_skill_sword4_switch` | `dummy` | 四阶剑（太极剑）形态/技能切换状态 | `system/warrior_attack/load.mcfunction:99` |
| `weapon_skill_sword5_as_5ticks` | `dummy` | 五阶剑（昆仑飞仙剑）飞剑盔甲架存活倒计时（单位：5 tick） | `system/warrior_attack/load.mcfunction:102` |
| `weapon_skill_sword5_as_2damage` | `dummy` | 五阶剑飞剑盔甲架继承的攻击伤害值（×100） | `system/warrior_attack/load.mcfunction:104` |
| `weapon_skill_sword5_next_5ticks` | `dummy` | 五阶剑飞剑下次自动攻击间隔倒计时（单位：5 tick） | `system/warrior_attack/load.mcfunction:106` |
| `weapon_skill_sword6_main_5ticks` | `dummy` | 六阶传说武器「如意金箍棒」主动技能持续计时（单位：5 tick） | `system/warrior_attack/load.mcfunction:109` |
| `weapon_skill_sword6_main_cool_5ticks` | `dummy` | 「如意金箍棒」主动技能冷却计时（单位：5 tick） | `system/warrior_attack/load.mcfunction:111` |
| `weapon_skill_sword6_main_pursuit_cool_5ticks` | `dummy` | 「如意金箍棒」主动期间追击触发间隔冷却（单位：5 tick） | `system/warrior_attack/load.mcfunction:113` |
| `weapon_skill_sword6_positive_5ticks` | `dummy` | 「如意金箍棒」被动叠层持续计时（单位：5 tick） | `system/warrior_attack/load.mcfunction:116` |
| `weapon_skill_sword6_positive_cool_5ticks` | `dummy` | 「如意金箍棒」被动叠层触发冷却（单位：5 tick） | `system/warrior_attack/load.mcfunction:118` |
| `weapon_skill_sword6_lvl` | `dummy` | 「如意金箍棒」被动当前层数（0~3） | `system/warrior_attack/load.mcfunction:120` |
| `vertigo_5ticks` | `dummy` | 目标眩晕（`NoAI:1b`）剩余时间（单位：5 tick） | `system/warrior_attack/load.mcfunction:127` |
| `weapon_burn_tag` | `dummy` | 目标是否已处于三阶弓/斧灼烧状态标记（`1` 表示灼烧中） | `system/warrior_attack/load.mcfunction:130` |

:::


::: details 通用伤害、仇恨与西部 Boss 技能（4 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `damage` | `dummy` | 通用伤害记分板-2位小数 | `pre/damage/load.mcfunction:1` |
| `damage_tick` | `dummy` | 通用伤害最大血量恢复tick | `pre/damage/load.mcfunction:2` |
| `uid_to_threat` | `dummy` | 将要仇恨的玩家uid | `pre/threat/load.mcfunction:2` |
| `west_boss_skill_tick` | `dummy` | 西部 Boss（虎爪山脉）技能施放倒计时（单位：tick） | `monsters/west/boss_skill/load.mcfunction:2` |

:::


### 弓箭手箭矢与武器技能（40 项）

箭矢强度汇总、附灵/食物/羽毛/支线加成、箭矢清理，以及各阶弓/弩（含「逐日」）技能状态。


::: details 箭矢强度计算与清理（`system/archer_damage`）（17 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `archer_damage` | `dummy` | 弓箭手箭矢强度*10 | `system/archer_damage/load.mcfunction:2` |
| `archer_damage_should` | `dummy` | 弓箭手应当的箭矢强度*10 | `system/archer_damage/load.mcfunction:3` |
| `bow_used` | `minecraft.used:minecraft.bow` | 使用弓 | `system/archer_damage/load.mcfunction:4` |
| `archer_damage1_enchanted` | `dummy` | 玩家当前弓箭附灵箭矢强度 | `system/archer_damage/load.mcfunction:6` |
| `archer_damage_effect` | `dummy` | 力量效果提供的箭矢强度 | `system/archer_damage/load.mcfunction:7` |
| `archer_damage_effect_weak` | `dummy` | 力量效果提供的箭矢强度 | `system/archer_damage/load.mcfunction:8` |
| `archer_damage_middle` | `dummy` | 力量计算中间值 | `system/archer_damage/load.mcfunction:13` |
| `archer_damage_l6` | `dummy` | 箭矢强度增幅-神器 | `system/archer_damage/load.mcfunction:14` |
| `projectile_owner_uuid0` | `dummy` | 弹射物发射者uuid第一位 | `system/archer_damage/load.mcfunction:16` |
| `projectile_owner_uuid1` | `dummy` | 弹射物发射者uuid第二位 | `system/archer_damage/load.mcfunction:17` |
| `projectile_owner_uuid2` | `dummy` | 弹射物发射者uuid第三位 | `system/archer_damage/load.mcfunction:18` |
| `projectile_owner_uuid3` | `dummy` | 弹射物发射者uuid第四位 | `system/archer_damage/load.mcfunction:19` |
| `getted_owner_uuid` | `dummy` | 弹射物已获得owner的uuid记分板 | `system/archer_damage/load.mcfunction:21` |
| `getted_uuid` | `dummy` | 实体已获得自己的uuid记分板（当前版本未引用） | `system/archer_damage/load.mcfunction:22` |
| `marker_owner_uuid0` | `dummy` | 标记拥有者uuid第一位 | `system/archer_damage/load.mcfunction:24` |
| `projectile_uuid0` | `dummy` | 弹射物uuid第一位 | `system/archer_damage/load.mcfunction:25` |
| `arrow_lifetime` | `dummy` | 箭矢已存在时间 | `system/archer_damage/clear_arrow/load.mcfunction:2` |

:::


::: details 弓与弩武器技能（`system/archer_damage/weapon_skill`）（23 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `weapon_skill_crossbow2_5ticks` | `dummy` | 二阶弩（黑铁弩）技能增益剩余时间（单位：5 tick） | `system/archer_damage/weapon_skill/load.mcfunction:2` |
| `weapon_skill_crossbow2_damage` | `dummy` | 二阶弩技能增伤激活标记（`1` 时额外 +1.0 箭矢强度） | `system/archer_damage/weapon_skill/load.mcfunction:5` |
| `weapon_skill_crossbow4_5ticks` | `dummy` | 四阶弩（蛟龙弩）技能增益剩余时间（单位：5 tick） | `system/archer_damage/weapon_skill/load.mcfunction:9` |
| `weapon_skill_crossbow4_damage` | `dummy` | 四阶弩技能增伤激活标记 | `system/archer_damage/weapon_skill/load.mcfunction:11` |
| `weapon_skill_bow4_can_skill` | `dummy` | 四阶弓（重锤弓）技能可触发预留标记（当前版本未引用） | `system/archer_damage/weapon_skill/load.mcfunction:14` |
| `weapon_skill_bow4_multiplier` | `dummy` | 四阶弓追击伤害倍率（`#system` 默认 150%） | `system/archer_damage/weapon_skill/load.mcfunction:16` |
| `weapon_skill_crossbow5_5ticks` | `dummy` | 五阶弩（日月流星弩）技能持续时间（单位：5 tick） | `system/archer_damage/weapon_skill/load.mcfunction:20` |
| `weapon_skill_crossbow5_arrow_tick` | `dummy` | 五阶弩追踪星箭标记实体存活倒计时（单位：tick） | `system/archer_damage/weapon_skill/load.mcfunction:22` |
| `weapon_skill_crossbow5_arrow_target` | `dummy` | 五阶弩追踪星箭锁定的目标 `monster_uuid_0` | `system/archer_damage/weapon_skill/load.mcfunction:24` |
| `weapon_skill_crossbow5_arrow_owner_uid` | `dummy` | 五阶弩追踪星箭归属玩家的 `player_uid` | `system/archer_damage/weapon_skill/load.mcfunction:26` |
| `weapon_skill_crossbow5_arrow_1damage` | `dummy` | 五阶弩追踪星箭携带的伤害值 | `system/archer_damage/weapon_skill/load.mcfunction:28` |
| `weapon_skill_crossbow5_multiplier` | `dummy` | 五阶弩追踪星箭伤害倍率（`#system` 默认 30%） | `system/archer_damage/weapon_skill/load.mcfunction:30` |
| `weapon_skill_bow5_lvl` | `dummy` | 五阶弓（北斗灭神弓）星辰充能层数 | `system/archer_damage/weapon_skill/load.mcfunction:34` |
| `weapon_skill_bow5_5ticks` | `dummy` | 五阶弓充能获取/维持倒计时（单位：5 tick） | `system/archer_damage/weapon_skill/load.mcfunction:36` |
| `weapon_skill_bow5_multiplier` | `dummy` | 五阶弓追击伤害倍率（`#system` 默认 250%） | `system/archer_damage/weapon_skill/load.mcfunction:38` |
| `weapon_skill_bow6_5ticks` | `dummy` | 六阶传说武器「逐日」烈日状态持续时间（单位：5 tick） | `system/archer_damage/weapon_skill/load.mcfunction:44` |
| `weapon_skill_bow6_lvl` | `dummy` | 「逐日」烈日蓄能层数（上限 9 层） | `system/archer_damage/weapon_skill/load.mcfunction:46` |
| `weapon_skill_bow6_sun_2damage` | `dummy` | 「逐日」落日实体结算伤害值（×100） | `system/archer_damage/weapon_skill/load.mcfunction:48` |
| `weapon_skill_bow6_sun_multiplier_base` | `dummy` | 「逐日」落日基础倍率（`#system` 默认 210） | `system/archer_damage/weapon_skill/load.mcfunction:50` |
| `weapon_skill_bow6_sun_multiplier` | `dummy` | 「逐日」落日每层附加倍率（`#system` 默认 10） | `system/archer_damage/weapon_skill/load.mcfunction:53` |
| `weapon_skill_bow6_cool_5ticks` | `dummy` | 「逐日」落日技能冷却计时（单位：5 tick） | `system/archer_damage/weapon_skill/load.mcfunction:56` |
| `hit_player_uid` | `dummy` | 受箭矢命中怪物身上记录的攻击者 `player_uid` | `system/archer_damage/weapon_skill/load.mcfunction:60` |
| `monster_uuid_0` | `dummy` | 怪物实体 `UUID[0]`，供五阶弩星箭追踪锁定目标 | `system/archer_damage/weapon_skill/load.mcfunction:63` |

:::


### 炼丹师阵法与老君丹房试炼（43 项）

五行阵法冷却、阵法强度、炼丹炉持有判定、浓缩阵法持续效果与老君丹房元素试炼。


::: details 五行阵法主系统（`system/zf/zfload.mcfunction`）（34 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `kangdu` | `dummy` | 抗毒时间（当前版本未引用） | `system/zf/zfload.mcfunction:2` |
| `element_cannon` | `dummy` | 炼丹师是否已通过老君丹房元素试炼（`0` 未通过 / `1` 已通过） | `system/zf/zfload.mcfunction:5` |
| `zf_cool_metal` | `dummy` | 玩家金阵法冷却时间 | `system/zf/zfload.mcfunction:10` |
| `zf_cool_wood` | `dummy` | 玩家木阵法冷却时间 | `system/zf/zfload.mcfunction:11` |
| `zf_cool_water` | `dummy` | 玩家水阵法冷却时间 | `system/zf/zfload.mcfunction:12` |
| `zf_cool_fire` | `dummy` | 玩家火阵法冷却时间 | `system/zf/zfload.mcfunction:13` |
| `zf_cool_earth` | `dummy` | 玩家土阵法冷却时间 | `system/zf/zfload.mcfunction:14` |
| `zf_partice_metal` | `dummy` | 玩家金阵法粒子标记 | `system/zf/zfload.mcfunction:16` |
| `zf_partice_wood` | `dummy` | 玩家木阵法粒子标记 | `system/zf/zfload.mcfunction:17` |
| `zf_partice_water` | `dummy` | 玩家水阵法粒子标记 | `system/zf/zfload.mcfunction:18` |
| `zf_partice_fire` | `dummy` | 玩家火阵法粒子标记 | `system/zf/zfload.mcfunction:19` |
| `zf_partice_earth` | `dummy` | 玩家土阵法粒子标记 | `system/zf/zfload.mcfunction:20` |
| `zf_lvl` | `dummy` | 玩家阵法等级 | `system/zf/zfload.mcfunction:24` |
| `zf_hold_ldl` | `dummy` | 玩家持有炼丹炉种类 | `system/zf/zfload.mcfunction:27` |
| `zf_coolXS` | `dummy` | 玩家阵法冷却时间显示 | `system/zf/zfload.mcfunction:30` |
| `zjl` | `dummy` | 计算用中间量 | `system/zf/zfload.mcfunction:32` |
| `sfwj` | `dummy` | 释放玩家标记（当前版本未引用） | `system/zf/zfload.mcfunction:34` |
| `bbj` | `dummy` | 被标记（当前版本未引用） | `system/zf/zfload.mcfunction:36` |
| `zfsuccess` | `dummy` | 阵法成功 | `system/zf/zfload.mcfunction:38` |
| `monstertype` | `dummy` | 怪物种类（当前版本未引用） | `system/zf/zfload.mcfunction:40` |
| `mbxx` | `dummy` | 目标信息 | `system/zf/zfload.mcfunction:42` |
| `element_offhand` | `dummy` | 副手元素数量（当前版本未引用） | `system/zf/zfload.mcfunction:44` |
| `zf_str` | `dummy` | 阵法强度 | `system/zf/zfload.mcfunction:48` |
| `zf_str_middle` | `dummy` | 阵法强度计算中间量 | `system/zf/zfload.mcfunction:49` |
| `zf_cool_reduce` | `dummy` | 阵法冷却缩减 | `system/zf/zfload.mcfunction:50` |
| `equipment_consume_reduce_multiply_base` | `dummy` | 武器提供-阵法不消耗率 | `system/zf/zfload.mcfunction:54` |
| `zf_consume_reduce` | `dummy` | 阵法不消耗率 | `system/zf/zfload.mcfunction:55` |
| `zf_cool_middle` | `dummy` | 阵法冷却计算中间量 | `system/zf/zfload.mcfunction:60` |
| `zf_l6` | `dummy` | 阵法增幅量 | `system/zf/zfload.mcfunction:61` |
| `monster_resis` | `dummy` | 怪物状态：抗性提升 | `system/zf/zfload.mcfunction:64` |
| `damage_middle` | `dummy` | 伤害计算用中间量 | `system/zf/zfload.mcfunction:67` |
| `ldl6success` | `dummy` | 混元鼎特效-元素不消耗 | `system/zf/zfload.mcfunction:69` |
| `percent` | `dummy` | 阵法系统倍率常量表（存放各阵法百分比系数的假玩家分数） | `system/zf/zfload.mcfunction:72` |
| `loop` | `dummy` | 通用递归/粒子画圆循环计数器 | `system/zf/zfload.mcfunction:88` |

:::


::: details 浓缩土/木/火阵法与老君丹房试炼（9 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `zf_earth_str` | `dummy` | 浓缩土阵法标记实体继承的阵法强度 | `system/zf/shifang/main/refined/earth/load.mcfunction:4` |
| `zf_earth_wave_count` | `dummy` | 浓缩土阵法冲击波当前波次计数 | `system/zf/shifang/main/refined/earth/load.mcfunction:7` |
| `zf_wood_line_id` | `dummy` | 木2-苏生线id | `system/zf/shifang/main/refined/wood/load.mcfunction:1` |
| `zf_wood_line_tick` | `dummy` | 木2-苏生线剩余时间 | `system/zf/shifang/main/refined/wood/load.mcfunction:2` |
| `zf_fire_tick` | `dummy` | 火2-buff剩余时间 | `system/zf/shifang/main/refined/fire/load.mcfunction:2` |
| `element_time` | `dummy` | 老君丹房元素试炼倒计时（初始 1800） | `system/zftest/zftestload.mcfunction:2` |
| `element_move` | `minecraft.custom:minecraft.walk_one_cm` | 老君丹房元素试炼行走距离检测（`walk_one_cm`） | `system/zftest/zftestload.mcfunction:4` |
| `element_kill` | `minecraft.killed:minecraft.creeper` | 老君丹房元素试炼击杀苦力怕计数（`killed:creeper`） | `system/zftest/zftestload.mcfunction:6` |
| `element_chest` | `minecraft.custom:minecraft.open_chest` | 老君丹房元素试炼开启箱子计数（`open_chest`） | `system/zftest/zftestload.mcfunction:8` |

:::


### 真相剧情与种族试炼（110 项）

五族隐藏真相任务门槛与进度、战神族五试炼（心/力/体/技/速）、人族试炼、神族试炼、试炼祝福与装备试炼检查。


::: details 真相剧情系统（`system/truth`）（40 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `trigger_shen_hide` | `trigger` | 神族真相任务对话触发器 | `system/truth/load.mcfunction:1` |
| `trigger_yao_hide` | `trigger` | 妖族真相任务对话触发器 | `system/truth/load.mcfunction:2` |
| `trigger_xian_hide` | `trigger` | 仙族真相任务对话触发器 | `system/truth/load.mcfunction:3` |
| `trigger_zhan_hide` | `trigger` | 战神族真相任务对话触发器 | `system/truth/load.mcfunction:4` |
| `trigger_ren_hide` | `trigger` | 人族真相任务对话触发器 | `system/truth/load.mcfunction:5` |
| `trigger_shen_hide_item` | `trigger` | 神族真相任务物品触发器 | `system/truth/load.mcfunction:7` |
| `trigger_yao_hide_item` | `trigger` | 妖族真相任务物品触发器 | `system/truth/load.mcfunction:8` |
| `trigger_xian_hide_item` | `trigger` | 仙族真相任务物品触发器 | `system/truth/load.mcfunction:9` |
| `trigger_zhan_hide_item` | `trigger` | 战神族真相任务物品触发器 | `system/truth/load.mcfunction:10` |
| `trigger_ren_hide_item` | `trigger` | 人族真相任务物品触发器 | `system/truth/load.mcfunction:11` |
| `finish_shen_hide` | `dummy` | 神族真相任务完成标记 | `system/truth/load.mcfunction:14` |
| `finish_yao_hide` | `dummy` | 妖族真相任务完成标记 | `system/truth/load.mcfunction:15` |
| `finish_xian_hide` | `dummy` | 仙族真相任务完成标记 | `system/truth/load.mcfunction:16` |
| `finish_zhan_hide` | `dummy` | 战神族真相任务完成标记 | `system/truth/load.mcfunction:17` |
| `finish_ren_hide` | `dummy` | 人族真相任务完成标记 | `system/truth/load.mcfunction:18` |
| `process_shen_hide` | `dummy` | 神族真相任务进度 | `system/truth/load.mcfunction:21` |
| `process_yao_hide` | `dummy` | 妖族真相任务进度 | `system/truth/load.mcfunction:22` |
| `process_xian_hide` | `dummy` | 仙族真相任务进度 | `system/truth/load.mcfunction:23` |
| `process_zhan_hide` | `dummy` | 战神族真相任务进度 | `system/truth/load.mcfunction:24` |
| `process_ren_hide` | `dummy` | 人族真相任务进度 | `system/truth/load.mcfunction:25` |
| `conversation_shen_hide` | `dummy` | 神族真相任务对话进度 | `system/truth/load.mcfunction:27` |
| `conversation_yao_hide` | `dummy` | 妖族真相任务对话进度 | `system/truth/load.mcfunction:28` |
| `conversation_xian_hide` | `dummy` | 仙族真相任务对话进度 | `system/truth/load.mcfunction:29` |
| `conversation_zhan_hide` | `dummy` | 战神族真相任务对话进度 | `system/truth/load.mcfunction:30` |
| `conversation_ren_hide` | `dummy` | 人族真相任务对话进度 | `system/truth/load.mcfunction:31` |
| `tick_shen_hide` | `dummy` | 神族真相任务对话计时器 | `system/truth/load.mcfunction:33` |
| `tick_yao_hide` | `dummy` | 妖族真相任务对话计时器 | `system/truth/load.mcfunction:34` |
| `tick_xian_hide` | `dummy` | 仙族真相任务对话计时器 | `system/truth/load.mcfunction:35` |
| `tick_zhan_hide` | `dummy` | 战神族真相任务对话计时器 | `system/truth/load.mcfunction:36` |
| `tick_ren_hide` | `dummy` | 人族真相任务对话计时器 | `system/truth/load.mcfunction:37` |
| `ach_pt_need_shen` | `dummy` | 神族真相任务所需资历点数 | `system/truth/load.mcfunction:40` |
| `ach_pt_need_yao` | `dummy` | 妖族真相任务所需资历点数 | `system/truth/load.mcfunction:42` |
| `ach_pt_need_xian` | `dummy` | 仙族真相任务所需资历点数 | `system/truth/load.mcfunction:44` |
| `ach_pt_need_zhan` | `dummy` | 战神族真相任务所需资历点数 | `system/truth/load.mcfunction:46` |
| `ach_pt_need_ren` | `dummy` | 人族真相任务所需资历点数 | `system/truth/load.mcfunction:48` |
| `race_fd_need_shen` | `dummy` | 神族真相任务所需好感点数 | `system/truth/load.mcfunction:51` |
| `race_fd_need_yao` | `dummy` | 妖族真相任务所需好感点数 | `system/truth/load.mcfunction:53` |
| `race_fd_need_xian` | `dummy` | 仙族真相任务所需好感点数 | `system/truth/load.mcfunction:55` |
| `race_fd_need_zhan` | `dummy` | 战神族真相任务所需好感点数 | `system/truth/load.mcfunction:57` |
| `race_fd_need_ren` | `dummy` | 人族真相任务所需好感点数 | `system/truth/load.mcfunction:59` |

:::


::: details 战神族试炼（`test/zhan`）（47 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `zhan_test_heart` | `dummy` | 战神心试炼通过 | `test/zhan/load.mcfunction:1` |
| `zhan_test_power` | `dummy` | 战神力试炼通过 | `test/zhan/load.mcfunction:2` |
| `zhan_test_body` | `dummy` | 战神体试炼通过 | `test/zhan/load.mcfunction:3` |
| `zhan_test_skill` | `dummy` | 战神技试炼通过 | `test/zhan/load.mcfunction:4` |
| `zhan_test_speed` | `dummy` | 战神速试炼通过 | `test/zhan/load.mcfunction:5` |
| `zhan_test_all` | `dummy` | 战神试炼通过 | `test/zhan/load.mcfunction:6` |
| `test_bodycheck` | `teamkill.dark_red` | 蚩尤体试炼怪物击杀检测 | `test/zhan/load.mcfunction:8` |
| `test_bodytick` | `dummy` | 蚩尤体试炼倒计时 | `test/zhan/load.mcfunction:9` |
| `test_bodytickxs` | `dummy` | 蚩尤体试炼倒计时显示 | `test/zhan/load.mcfunction:10` |
| `test_radom0` | `dummy` | 蚩尤试炼随机位0 | `test/zhan/load.mcfunction:14` |
| `test_radom1` | `dummy` | 蚩尤试炼随机位1 | `test/zhan/load.mcfunction:15` |
| `test_room0_0` | `dummy` | 蚩尤试炼0房间0 | `test/zhan/load.mcfunction:17` |
| `test_room0_1` | `dummy` | 蚩尤试炼0房间1 | `test/zhan/load.mcfunction:18` |
| `test_room0_2` | `dummy` | 蚩尤试炼0房间2 | `test/zhan/load.mcfunction:19` |
| `test_room0_3` | `dummy` | 蚩尤试炼0房间3 | `test/zhan/load.mcfunction:20` |
| `test_room1_0` | `dummy` | 蚩尤试炼1房间0 | `test/zhan/load.mcfunction:22` |
| `test_room1_1` | `dummy` | 蚩尤试炼1房间1 | `test/zhan/load.mcfunction:23` |
| `test_room1_2` | `dummy` | 蚩尤试炼1房间2 | `test/zhan/load.mcfunction:24` |
| `test_room1_3` | `dummy` | 蚩尤试炼1房间3 | `test/zhan/load.mcfunction:25` |
| `test_room2_0` | `dummy` | 蚩尤试炼2房间0 | `test/zhan/load.mcfunction:27` |
| `test_room2_1` | `dummy` | 蚩尤试炼2房间1 | `test/zhan/load.mcfunction:28` |
| `test_room2_2` | `dummy` | 蚩尤试炼2房间2 | `test/zhan/load.mcfunction:29` |
| `test_room2_3` | `dummy` | 蚩尤试炼2房间3 | `test/zhan/load.mcfunction:30` |
| `test_room3_0` | `dummy` | 蚩尤试炼3房间0 | `test/zhan/load.mcfunction:32` |
| `test_room3_1` | `dummy` | 蚩尤试炼3房间1 | `test/zhan/load.mcfunction:33` |
| `test_room3_2` | `dummy` | 蚩尤试炼3房间2 | `test/zhan/load.mcfunction:34` |
| `test_room3_3` | `dummy` | 蚩尤试炼3房间3 | `test/zhan/load.mcfunction:35` |
| `test_room4_0` | `dummy` | 蚩尤试炼4房间0 | `test/zhan/load.mcfunction:37` |
| `test_room4_1` | `dummy` | 蚩尤试炼4房间1 | `test/zhan/load.mcfunction:38` |
| `test_room4_2` | `dummy` | 蚩尤试炼4房间2 | `test/zhan/load.mcfunction:39` |
| `test_room4_3` | `dummy` | 蚩尤试炼4房间3 | `test/zhan/load.mcfunction:40` |
| `test_room5_0` | `dummy` | 蚩尤试炼5房间0 | `test/zhan/load.mcfunction:42` |
| `test_room5_1` | `dummy` | 蚩尤试炼5房间1 | `test/zhan/load.mcfunction:43` |
| `test_room5_2` | `dummy` | 蚩尤试炼5房间2 | `test/zhan/load.mcfunction:44` |
| `test_room5_3` | `dummy` | 蚩尤试炼5房间3 | `test/zhan/load.mcfunction:45` |
| `test_room6_0` | `dummy` | 蚩尤试炼6房间0 | `test/zhan/load.mcfunction:47` |
| `test_room6_1` | `dummy` | 蚩尤试炼6房间1 | `test/zhan/load.mcfunction:48` |
| `test_room6_2` | `dummy` | 蚩尤试炼6房间2 | `test/zhan/load.mcfunction:49` |
| `test_room6_3` | `dummy` | 蚩尤试炼6房间3 | `test/zhan/load.mcfunction:50` |
| `test_room7_0` | `dummy` | 蚩尤试炼7房间0 | `test/zhan/load.mcfunction:52` |
| `test_room7_1` | `dummy` | 蚩尤试炼7房间1 | `test/zhan/load.mcfunction:53` |
| `test_room7_2` | `dummy` | 蚩尤试炼7房间2 | `test/zhan/load.mcfunction:54` |
| `test_room7_3` | `dummy` | 蚩尤试炼7房间3 | `test/zhan/load.mcfunction:55` |
| `test_room8_0` | `dummy` | 蚩尤试炼8房间0 | `test/zhan/load.mcfunction:57` |
| `test_room8_1` | `dummy` | 蚩尤试炼8房间1 | `test/zhan/load.mcfunction:58` |
| `test_room8_2` | `dummy` | 蚩尤试炼8房间2 | `test/zhan/load.mcfunction:59` |
| `test_room8_3` | `dummy` | 蚩尤试炼8房间3 | `test/zhan/load.mcfunction:60` |

:::


::: details 人族与神族试炼（`test/ren`、`test/shen`）（16 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `ren_test_metal` | `dummy` | 女娲金试炼通过 | `test/ren/load.mcfunction:1` |
| `ren_test_wood` | `dummy` | 女娲木试炼通过 | `test/ren/load.mcfunction:2` |
| `ren_test_water` | `dummy` | 女娲水试炼通过 | `test/ren/load.mcfunction:3` |
| `ren_test_fire` | `dummy` | 女娲火试炼通过 | `test/ren/load.mcfunction:4` |
| `ren_test_earth` | `dummy` | 女娲土试炼通过 | `test/ren/load.mcfunction:5` |
| `ren_test_all` | `dummy` | 女娲试炼通过 | `test/ren/load.mcfunction:6` |
| `test_firecheck` | `teamkill.dark_red` | 女娲火试炼怪物击杀检测 | `test/ren/load.mcfunction:9` |
| `test_firetick` | `dummy` | 女娲火试炼倒计时 | `test/ren/load.mcfunction:10` |
| `test_firetickxs` | `dummy` | 女娲火试炼倒计时显示 | `test/ren/load.mcfunction:11` |
| `test_effectlock` | `dummy` | 试炼状态锁 | `test/ren/load.mcfunction:15` |
| `shen_test_mont` | `dummy` | 盘古山川试炼通过 | `test/shen/load.mcfunction:1` |
| `shen_test_sun` | `dummy` | 盘古日月试炼通过 | `test/shen/load.mcfunction:2` |
| `shen_test_forest` | `dummy` | 盘古林试炼通过 | `test/shen/load.mcfunction:3` |
| `shen_test_star` | `dummy` | 盘古星辰试炼通过 | `test/shen/load.mcfunction:4` |
| `shen_test_sea` | `dummy` | 盘古海试炼通过 | `test/shen/load.mcfunction:5` |
| `shen_test_all` | `dummy` | 盘古试炼通过 | `test/shen/load.mcfunction:6` |

:::


::: details 试炼祝福与试炼背包检测（`system/test_bless`、`system/test_inv`）（7 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `test_bless` | `trigger` | 玩家试炼祝福选择 | `system/test_bless/load.mcfunction:1` |
| `test_bless_act` | `dummy` | 玩家激活试炼祝福标记 | `system/test_bless/load.mcfunction:2` |
| `bless_cool` | `dummy` | 祝福主动冷却 | `system/test_bless/load.mcfunction:4` |
| `blessSwitch_cool` | `dummy` | 祝福切换冷却 | `system/test_bless/load.mcfunction:5` |
| `inv_remain` | `dummy` | 背包剩余空间 | `system/test_inv/invload.mcfunction:2` |
| `inv_now` | `dummy` | 背包占有空间 | `system/test_inv/invload.mcfunction:4` |
| `inv_reduce` | `dummy` | 装备累减（当前版本未引用） | `system/test_inv/invload.mcfunction:6` |

:::


### 副本一至副本五（116 项）

始皇陵（副本一）、火焰魔（副本二）、镇妖塔正塔/反塔（副本三）、圣山（副本四）与八卦祭坛（副本五）的机关与 Boss 机制计分板。


::: details 副本一 · 始皇陵（`instances/instance1`）（12 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `instance1_tick` | `dummy` | 始皇陵计时标记 | `instances/instance1/load.mcfunction:1` |
| `instance1_stage` | `dummy` | 始皇陵棺椁阶段 | `instances/instance1/load.mcfunction:2` |
| `instance1_phase` | `dummy` | 始皇陵单次裂棺阶段标记 | `instances/instance1/load.mcfunction:3` |
| `instance1_color` | `dummy` | 始皇陵守护颜色 | `instances/instance1/load.mcfunction:4` |
| `kill_green` | `minecraft.killed:minecraft.skeleton` | 击杀骷髅标记 | `instances/instance1/load.mcfunction:5` |
| `kill_red` | `minecraft.killed:minecraft.husk` | 击杀兵马俑标记 | `instances/instance1/load.mcfunction:6` |
| `kill_white` | `minecraft.killed:minecraft.zombie` | 击杀僵尸标记 | `instances/instance1/load.mcfunction:7` |
| `instance1_failed` | `dummy` | 始皇陵阶段失败数量 | `instances/instance1/load.mcfunction:8` |
| `instance1_fail1` | `dummy` | 始皇陵1失败标记 | `instances/instance1/load.mcfunction:9` |
| `instance1_fail2` | `dummy` | 始皇陵2失败标记 | `instances/instance1/load.mcfunction:10` |
| `instance1_p1in` | `dummy` | 始皇陵1进入标记 | `instances/instance1/load.mcfunction:11` |
| `instance1_p2in` | `dummy` | 始皇陵2进入标记 | `instances/instance1/load.mcfunction:12` |

:::


::: details 副本二 · 火焰魔（`instances/instance2`）（10 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `instance2_hp` | `dummy` | 副本二（火焰魔）Boss 剩余阶段/血条数 | `instances/instance2/load.mcfunction:2` |
| `instance2_weak` | `dummy` | 副本二当前激活的弱点核心编号 | `instances/instance2/load.mcfunction:4` |
| `instance2_weak2` | `dummy` | 副本二副核心位置编号（1~3） | `instances/instance2/load.mcfunction:5` |
| `instance2_weak_c` | `dummy` | 副本二当前弱点核心是否已被击破的检测标记 | `instances/instance2/load.mcfunction:7` |
| `instance2_body` | `dummy` | 副本二本体核心击破提示状态标记（`0` 未击破 / `1` 已击破） | `instances/instance2/load.mcfunction:8` |
| `instance2_armor` | `dummy` | 副本二火焰魔护卫存活护盾状态（`1` 时核心获得抗性提升） | `instances/instance2/load.mcfunction:11` |
| `instance2_tick` | `dummy` | 副本二单阶段限时倒计时（初始 3600 tick） | `instances/instance2/load.mcfunction:15` |
| `instance2_partic` | `dummy` | 副本二通关爆炸演出粒子动画帧计数 | `instances/instance2/load.mcfunction:17` |
| `instance2_failed` | `dummy` | 副本二阶段失败累计次数（达到 8 次判定副本失败） | `instances/instance2/load.mcfunction:19` |
| `instance2_firelv` | `dummy` | 副本二火焰伤害等级（0~1 为瞬间伤害 I，2~3 为瞬间伤害 II） | `instances/instance2/load.mcfunction:21` |

:::


::: details 副本三 · 镇妖塔正塔（`instances/instance3`）（11 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `instance3_5f` | `dummy` | 镇妖塔是否通过第五层 | `instances/instance3/load.mcfunction:1` |
| `instance3_tick` | `dummy` | 镇妖塔计时 | `instances/instance3/load.mcfunction:3` |
| `instance3_floor` | `dummy` | 镇妖塔玩家所在层 | `instances/instance3/load.mcfunction:4` |
| `instance3_debuff` | `dummy` | 镇妖塔妖族玩家负面等级（当前版本未引用） | `instances/instance3/load.mcfunction:5` |
| `instance3_skill` | `dummy` | 镇妖塔大长老施法标记 | `instances/instance3/load.mcfunction:7` |
| `instance3_bosshp` | `dummy` | 镇妖塔大长老血量 | `instances/instance3/load.mcfunction:8` |
| `instance3_kill` | `teamkill.dark_red` | 镇妖塔怪物击杀检测 | `instances/instance3/load.mcfunction:10` |
| `instance3_tickxs` | `dummy` | 镇妖塔倒计时显示 | `instances/instance3/load.mcfunction:11` |
| `instance3_0c` | `dummy` | 阴勾玉数目 | `instances/instance3/load.mcfunction:13` |
| `instance3_1c` | `dummy` | 阴勾玉数目 | `instances/instance3/load.mcfunction:14` |
| `instance3_failed` | `dummy` | 副本三（镇妖塔）失败标记预留（当前版本未引用） | `instances/instance3/load.mcfunction:17` |

:::


::: details 副本三 · 镇妖塔反塔总控（`instances/instance3_0`）（25 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `in3_boss1_skillt` | `dummy` | 傀儡1技能cd | `instances/instance3_0/load.mcfunction:1` |
| `in3_boss2_skillt` | `dummy` | 傀儡2技能cd | `instances/instance3_0/load.mcfunction:2` |
| `in3_boss3_skillt` | `dummy` | 傀儡3技能cd | `instances/instance3_0/load.mcfunction:3` |
| `in3_-1f_clear_m` | `dummy` | 地下1层清理怪物标记 | `instances/instance3_0/load.mcfunction:6` |
| `in3_-1f_monsc` | `dummy` | 地下1层刷怪计数 | `instances/instance3_0/load.mcfunction:8` |
| `in3_-1f_sumt` | `dummy` | 地下1层刷怪计时 | `instances/instance3_0/load.mcfunction:9` |
| `in3_-1f_killc` | `dummy` | 地下1层击杀计数 | `instances/instance3_0/load.mcfunction:10` |
| `in3_-1f_phase` | `dummy` | 地下1层阶段标记 | `instances/instance3_0/load.mcfunction:11` |
| `in3_-1f_time` | `dummy` | 地下1层整关计时 | `instances/instance3_0/load.mcfunction:12` |
| `in3_-1f_tptime` | `dummy` | 地下1层传送计时（当前版本未引用） | `instances/instance3_0/load.mcfunction:13` |
| `in3_-2f_monsc` | `dummy` | 地下2层刷怪计数 | `instances/instance3_0/load.mcfunction:15` |
| `in3_-2f_sumt` | `dummy` | 地下2层刷怪计时 | `instances/instance3_0/load.mcfunction:16` |
| `in3_-2f_killc` | `dummy` | 地下2层击杀计数 | `instances/instance3_0/load.mcfunction:17` |
| `in3_-2f_phase` | `dummy` | 地下2层阶段标记 | `instances/instance3_0/load.mcfunction:18` |
| `in3_-2f_time` | `dummy` | 地下2层整关计时 | `instances/instance3_0/load.mcfunction:19` |
| `in3_-2f_tptime` | `dummy` | 地下2层传送计时（当前版本未引用） | `instances/instance3_0/load.mcfunction:20` |
| `in3_boss3_skillc` | `dummy` | 3层boss技能标记 | `instances/instance3_0/load.mcfunction:22` |
| `in3_-3f_anti_cool` | `dummy` | 地下3层破甲冷却 | `instances/instance3_0/load.mcfunction:23` |
| `in3_-3f_monsc` | `dummy` | 地下3层刷怪计数 | `instances/instance3_0/load.mcfunction:24` |
| `in3_-3f_sumt` | `dummy` | 地下3层刷怪计时 | `instances/instance3_0/load.mcfunction:25` |
| `in3_-3f_killc` | `dummy` | 地下3层击杀计数 | `instances/instance3_0/load.mcfunction:26` |
| `in3_-3f_phase` | `dummy` | 地下3层阶段标记 | `instances/instance3_0/load.mcfunction:27` |
| `in3_-3f_time` | `dummy` | 地下3层整关计时 | `instances/instance3_0/load.mcfunction:28` |
| `in3_-3f_tptime` | `dummy` | 地下3层传送计时（当前版本未引用） | `instances/instance3_0/load.mcfunction:29` |
| `in3_tc` | `dummy` | tellrawcheck | `instances/instance3_0/load.mcfunction:31` |

:::


::: details 副本三 · 反塔地下四层与 Boss 技能（`instances/instance3_0/floors/-4`）（25 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `in3_boss4_skillt` | `dummy` | 上仙技能cd | `instances/instance3_0/floors/-4/load.mcfunction:1` |
| `in3_add1_skillt` | `dummy` | 4层傀儡1技能cd | `instances/instance3_0/floors/-4/load.mcfunction:2` |
| `in3_add2_skillt` | `dummy` | 4层傀儡2技能cd | `instances/instance3_0/floors/-4/load.mcfunction:3` |
| `in3_add3_skillt` | `dummy` | 4层傀儡3技能cd | `instances/instance3_0/floors/-4/load.mcfunction:4` |
| `in3_add3_skillc` | `dummy` | 4层傀儡3技能标记 | `instances/instance3_0/floors/-4/load.mcfunction:5` |
| `in3_add3_anti_cool` | `dummy` | 4层傀儡3技能反制冷却 | `instances/instance3_0/floors/-4/load.mcfunction:6` |
| `in3_boss4_skillc` | `dummy` | 4层boss技能标记 | `instances/instance3_0/floors/-4/load.mcfunction:9` |
| `in3_-4f_begint` | `dummy` | 地下4层开始计时 | `instances/instance3_0/floors/-4/load.mcfunction:11` |
| `in3_-4f_monsc` | `dummy` | 地下4层刷怪计数（当前版本未引用） | `instances/instance3_0/floors/-4/load.mcfunction:13` |
| `in3_-4f_sumt` | `dummy` | 地下4层刷怪计时 | `instances/instance3_0/floors/-4/load.mcfunction:14` |
| `in3_-4f_phase` | `dummy` | 地下4层阶段标记 | `instances/instance3_0/floors/-4/load.mcfunction:15` |
| `in3_-4f_time` | `dummy` | 地下4层整关计时 | `instances/instance3_0/floors/-4/load.mcfunction:16` |
| `in3_-4f_tptime` | `dummy` | 地下4层传送计时（当前版本未引用） | `instances/instance3_0/floors/-4/load.mcfunction:18` |
| `in3_skill_ep_load` | `dummy` | 反塔boss技能读条-定轨阴阳 | `instances/instance3_0/floors/-4/skill/explode/load.mcfunction:10` |
| `in3_skill_ep2_load` | `dummy` | 反塔boss技能读条-定轨阴阳2 | `instances/instance3_0/floors/-4/skill/explode/load.mcfunction:11` |
| `in3_skill_ep_count` | `dummy` | 反塔boss技能-定轨阴阳-是否首次 | `instances/instance3_0/floors/-4/skill/explode/load.mcfunction:13` |
| `in3_skill_ep_mark` | `dummy` | 反塔boss技能-定轨阴阳-爆炸色标记 | `instances/instance3_0/floors/-4/skill/explode/load.mcfunction:14` |
| `in3_skill_dp_tick` | `dummy` | 反塔boss技能cd-处决 | `instances/instance3_0/floors/-4/skill/death_penalty/load.mcfunction:8` |
| `in3_skill_dp_load` | `dummy` | 反塔boss技能读条-处决 | `instances/instance3_0/floors/-4/skill/death_penalty/load.mcfunction:9` |
| `in3_skill_dp_mark` | `dummy` | 反塔boss技能标记-处决 | `instances/instance3_0/floors/-4/skill/death_penalty/load.mcfunction:10` |
| `in3_skill_ds_tick` | `dummy` | 反塔boss技能cd-无极双剑 | `instances/instance3_0/floors/-4/skill/double_sword/load.mcfunction:12` |
| `in3_skill_ds_load` | `dummy` | 反塔boss技能准备读条-无极双剑 | `instances/instance3_0/floors/-4/skill/double_sword/load.mcfunction:13` |
| `in3_skill_ds2_load` | `dummy` | 反塔boss技能结算读条-无极双剑 | `instances/instance3_0/floors/-4/skill/double_sword/load.mcfunction:14` |
| `in3_skill_dr_color` | `dummy` | 反塔boss技能-染色具体值 | `instances/instance3_0/floors/-4/skill/draw_color/load.mcfunction:2` |
| `in3_skill_dr_tick` | `dummy` | 反塔boss技能-染色持续时间 | `instances/instance3_0/floors/-4/skill/draw_color/load.mcfunction:3` |

:::


::: details 副本四 · 圣山（`instances/instance4`）（6 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `instance4_bosshp` | `dummy` | 副本四（圣山）Boss 剩余阶段/血量（初始 7） | `instances/instance4/load.mcfunction:2` |
| `instance4_bird` | `dummy` | 副本四阶段怪物（恶魂/远古守卫者）状态标记 | `instances/instance4/load.mcfunction:4` |
| `instance4_tick` | `dummy` | 副本四单阶段倒计时（初始 2400 tick） | `instances/instance4/load.mcfunction:6` |
| `instance4_tag` | `dummy` | 副本四阶段切换锁标记（`0` 进行中 / `1` 等待下一阶段） | `instances/instance4/load.mcfunction:8` |
| `instance4_mouth` | `dummy` | 副本四喂食山神交互状态（`1` 饥饿 / `0` 已饱） | `instances/instance4/load.mcfunction:18` |
| `instance4_food` | `dummy` | 副本四山神漏斗内是否放入有效食物的检测标记 | `instances/instance4/load.mcfunction:21` |

:::


::: details 副本五 · 八卦祭坛（`instances/instance5`）（27 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `instance5_intick` | `dummy` | 假盘古入场倒计时 | `instances/instance5/load.mcfunction:2` |
| `instance5_reset` | `dummy` | 假盘古缓冲阶段判定 | `instances/instance5/load.mcfunction:5` |
| `instance5_phase` | `dummy` | 假盘古阶段标记 | `instances/instance5/load.mcfunction:9` |
| `instance5_helptk` | `dummy` | 假盘古长老帮助标记 | `instances/instance5/load.mcfunction:11` |
| `instance5_bosshp` | `dummy` | 假盘古血量 | `instances/instance5/load.mcfunction:13` |
| `instance5_skillx` | `dummy` | 破阵数量 | `instances/instance5/load.mcfunction:15` |
| `instance5_relife` | `dummy` | 假盘古玩家复活次数 | `instances/instance5/load.mcfunction:17` |
| `instance5_light` | `dummy` | 震雷 | `instances/instance5/load.mcfunction:67` |
| `instance5_sky` | `dummy` | 乾天 | `instances/instance5/load.mcfunction:68` |
| `instance5_water` | `dummy` | 坎水 | `instances/instance5/load.mcfunction:69` |
| `instance5_mt` | `dummy` | 艮山 | `instances/instance5/load.mcfunction:70` |
| `instance5_fire` | `dummy` | 离火 | `instances/instance5/load.mcfunction:71` |
| `instance5_wind` | `dummy` | 巽风 | `instances/instance5/load.mcfunction:72` |
| `instance5_swamp` | `dummy` | 兑泽 | `instances/instance5/load.mcfunction:73` |
| `instance5_earth` | `dummy` | 坤地 | `instances/instance5/load.mcfunction:74` |
| `instance5_sppos1` | `dummy` | 沼泽标记1 | `instances/instance5/load.mcfunction:77` |
| `instance5_sppos2` | `dummy` | 沼泽标记2 | `instances/instance5/load.mcfunction:78` |
| `instance5_sppos3` | `dummy` | 沼泽标记3 | `instances/instance5/load.mcfunction:79` |
| `instance5_sppos4` | `dummy` | 沼泽标记4 | `instances/instance5/load.mcfunction:80` |
| `instance5_swampc` | `dummy` | 沼泽计数 | `instances/instance5/load.mcfunction:81` |
| `instance5_slimec` | `dummy` | 史莱姆数量 | `instances/instance5/load.mcfunction:82` |
| `instance5_slimes` | `dummy` | 史莱姆大小 | `instances/instance5/load.mcfunction:83` |
| `8` | `dummy` | 副本五（八卦祭坛）计算用常量（`#system` 赋值为 `8`） | `instances/instance5/load.mcfunction:84` |
| `instance5_skyt` | `dummy` | 乾天计时 | `instances/instance5/load.mcfunction:88` |
| `instance5_windt` | `dummy` | 巽风计时 | `instances/instance5/load.mcfunction:90` |
| `instance5_eartht` | `dummy` | 坤地计时 | `instances/instance5/load.mcfunction:92` |
| `instance5_relife_stone_count` | `dummy` | 重生石计数 | `instances/instance5/load.mcfunction:96` |

:::


### 终章 · 真盘古与 PVP 战役（117 项）

终章真盘古战斗流程、通关清理，以及三大 PVP 战役的报名、时间、据点、道具、击杀与功勋结算。


::: details 终章 · 真盘古（`instances/ture_pangu`）（31 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `tick_final_story` | `dummy` | 真盘前置剧情计时器 | `instances/ture_pangu/load.mcfunction:2` |
| `conversation_final_story` | `dummy` | 真盘前置剧情计数器 | `instances/ture_pangu/load.mcfunction:5` |
| `tick_end_story` | `dummy` | 真盘后置剧情计时器 | `instances/ture_pangu/load.mcfunction:8` |
| `conversation_end_story` | `dummy` | 真盘后置剧情计数器 | `instances/ture_pangu/load.mcfunction:11` |
| `after_final_story_clear_items` | `dummy` | 真盘后清理道具标记 | `instances/ture_pangu/load.mcfunction:13` |
| `buff_health_final_story` | `dummy` | 真盘buff记分板-生命 | `instances/ture_pangu/load.mcfunction:17` |
| `buff_jump_final_story` | `dummy` | 真盘buff记分板-跳跃 | `instances/ture_pangu/load.mcfunction:18` |
| `buff_speed_final_story` | `dummy` | 真盘buff记分板-速度 | `instances/ture_pangu/load.mcfunction:19` |
| `buff_resis_final_story` | `dummy` | 真盘buff记分板-抗性 | `instances/ture_pangu/load.mcfunction:20` |
| `in_final_battle` | `dummy` | 真盘-玩家进战状态 | `instances/ture_pangu/load.mcfunction:23` |
| `final_battle_stage` | `dummy` | 真盘-战场标记 | `instances/ture_pangu/load.mcfunction:26` |
| `final_battle_phase` | `dummy` | 真盘-小阵阶段 | `instances/ture_pangu/load.mcfunction:29` |
| `back_stone_tick` | `dummy` | 真盘-回音玉读条 | `instances/ture_pangu/load.mcfunction:33` |
| `block_count` | `dummy` | 真盘-玩家背包内阵法增幅块数量统计 | `instances/ture_pangu/load.mcfunction:36` |
| `block_placed_metal` | `dummy` | 真盘-阵法核心已放置数量-金 | `instances/ture_pangu/load.mcfunction:39` |
| `block_placed_wood` | `dummy` | 真盘-阵法核心已放置数量-木 | `instances/ture_pangu/load.mcfunction:40` |
| `block_placed_water` | `dummy` | 真盘-阵法核心已放置数量-水 | `instances/ture_pangu/load.mcfunction:41` |
| `block_placed_fire` | `dummy` | 真盘-阵法核心已放置数量-火 | `instances/ture_pangu/load.mcfunction:42` |
| `block_placed_earth` | `dummy` | 真盘-阵法核心已放置数量-土 | `instances/ture_pangu/load.mcfunction:43` |
| `block_placed_need` | `dummy` | 真盘-阵法核心需求放置数量 | `instances/ture_pangu/load.mcfunction:45` |
| `npc_metal` | `dummy` | 真盘-护送流程-金 | `instances/ture_pangu/load.mcfunction:49` |
| `npc_wood` | `dummy` | 真盘-护送流程-木 | `instances/ture_pangu/load.mcfunction:50` |
| `npc_water` | `dummy` | 真盘-护送流程-水 | `instances/ture_pangu/load.mcfunction:51` |
| `npc_fire` | `dummy` | 真盘-护送流程-火 | `instances/ture_pangu/load.mcfunction:52` |
| `npc_earth` | `dummy` | 真盘-护送流程-土 | `instances/ture_pangu/load.mcfunction:53` |
| `npc_health` | `dummy` | 真盘-npc当前生命值 | `instances/ture_pangu/load.mcfunction:56` |
| `npc_max_health` | `dummy` | 真盘-npc最大生命值 | `instances/ture_pangu/load.mcfunction:57` |
| `final_battle_random1` | `dummy` | 真盘-随机第一位 | `instances/ture_pangu/load.mcfunction:61` |
| `final_battle_random2` | `dummy` | 真盘-随机第二位 | `instances/ture_pangu/load.mcfunction:62` |
| `final_battle_random3` | `dummy` | 真盘-随机第三位 | `instances/ture_pangu/load.mcfunction:63` |
| `final_battle_stopbgm` | `dummy` | 真盘-关闭bgm标记 | `instances/ture_pangu/load.mcfunction:66` |

:::


::: details PVP 战役系统（`pvp/load.mcfunction`）（86 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `pvpevent` | `dummy` | 世界-pvp事件状态 | `pvp/load.mcfunction:3` |
| `pvpevent_tick` | `dummy` | 世界-pvp事件状态倒计时 | `pvp/load.mcfunction:4` |
| `pvpevent_all` | `dummy` | 世界-pvp事件状态计时-固定值 | `pvp/load.mcfunction:5` |
| `pvp1_delay` | `dummy` | 世界-pvp1事件冷却 | `pvp/load.mcfunction:11` |
| `pvp2_delay` | `dummy` | 世界-pvp2事件冷却 | `pvp/load.mcfunction:12` |
| `pvp3_delay` | `dummy` | 世界-pvp3事件冷却 | `pvp/load.mcfunction:13` |
| `pvp_delay_all` | `dummy` | 世界-pvp事件冷却-固定值 | `pvp/load.mcfunction:15` |
| `supply_add_shen` | `dummy` | 世界-神族补给变动标记 | `pvp/load.mcfunction:21` |
| `supply_add_yao` | `dummy` | 世界-妖族补给变动标记 | `pvp/load.mcfunction:22` |
| `supply_add_xian` | `dummy` | 世界-仙族补给变动标记 | `pvp/load.mcfunction:23` |
| `supply_add_zhan` | `dummy` | 世界-战神族补给变动标记 | `pvp/load.mcfunction:24` |
| `supply_add_ren` | `dummy` | 世界-人族补给变动标记 | `pvp/load.mcfunction:25` |
| `supply_tick_shen` | `dummy` | 世界-神族补给变动时间 | `pvp/load.mcfunction:27` |
| `supply_tick_yao` | `dummy` | 世界-妖族补给变动时间 | `pvp/load.mcfunction:28` |
| `supply_tick_xian` | `dummy` | 世界-仙族补给变动时间 | `pvp/load.mcfunction:29` |
| `supply_tick_zhan` | `dummy` | 世界-战神族补给变动时间 | `pvp/load.mcfunction:30` |
| `supply_tick_ren` | `dummy` | 世界-人族补给变动时间 | `pvp/load.mcfunction:31` |
| `supply_tick_all` | `dummy` | 世界-全体补给变动时间-固定值 | `pvp/load.mcfunction:33` |
| `pvp_atk_count` | `dummy` | 玩家进攻方队伍标记 | `pvp/load.mcfunction:39` |
| `pvp_def_count` | `dummy` | 玩家防守方队伍标记 | `pvp/load.mcfunction:40` |
| `pvp_pl_stat` | `dummy` | 玩家数量状态 | `pvp/load.mcfunction:42` |
| `operation_scb1` | `dummy` | 计算用1 | `pvp/load.mcfunction:43` |
| `operation_scb2` | `dummy` | 计算用2 | `pvp/load.mcfunction:44` |
| `pvp_team` | `dummy` | 玩家参与队伍标记 | `pvp/load.mcfunction:47` |
| `inpvp` | `dummy` | 标记-玩家在战役中 | `pvp/load.mcfunction:50` |
| `inpvp_area` | `dummy` | 标记-玩家进入战斗场地 | `pvp/load.mcfunction:52` |
| `inbuy_area` | `dummy` | 标记-玩家在属性购买区域内 | `pvp/load.mcfunction:54` |
| `pvp_relife_tick` | `dummy` | 玩家重生时间倒数 | `pvp/load.mcfunction:56` |
| `pvp_point` | `dummy` | 玩家战场点数 | `pvp/load.mcfunction:58` |
| `pvp_point_get` | `dummy` | 玩家本次获取战场点数次数 | `pvp/load.mcfunction:60` |
| `pvp_point_get_max` | `dummy` | 玩家本次获取战场点数次数上限 | `pvp/load.mcfunction:62` |
| `up_bow` | `dummy` | 标记-玩家当前已升级项目-远程武器 | `pvp/load.mcfunction:66` |
| `up_axe` | `dummy` | 标记-玩家当前已升级项目-近战武器 | `pvp/load.mcfunction:67` |
| `up_bless` | `dummy` | 标记-玩家当前已升级项目-祝福 | `pvp/load.mcfunction:68` |
| `up_head` | `dummy` | 标记-玩家当前已升级项目-头盔 | `pvp/load.mcfunction:69` |
| `up_chest` | `dummy` | 标记-玩家当前已升级项目-胸甲 | `pvp/load.mcfunction:70` |
| `up_legs` | `dummy` | 标记-玩家当前已升级项目-护腿 | `pvp/load.mcfunction:71` |
| `up_feet` | `dummy` | 标记-玩家当前已升级项目-靴子 | `pvp/load.mcfunction:72` |
| `pvp_killc_r` | `teamkill.green` | 玩家死亡前击杀数-红击杀绿 | `pvp/load.mcfunction:75` |
| `pvp_kill_r` | `teamkill.green` | 玩家击杀-红击杀绿 | `pvp/load.mcfunction:77` |
| `pvp_killc_g` | `teamkill.red` | 玩家死亡前击杀数-绿击杀红 | `pvp/load.mcfunction:80` |
| `pvp_kill_g` | `teamkill.red` | 玩家击杀-绿击杀红 | `pvp/load.mcfunction:82` |
| `pvp1_last_win` | `dummy` | pvp1上次胜利方 | `pvp/load.mcfunction:85` |
| `pvp1_delivered` | `dummy` | pvp1护送供品车数量 | `pvp/load.mcfunction:87` |
| `pvp1_fix_bridge1` | `dummy` | pvp1修复桥梁1 | `pvp/load.mcfunction:90` |
| `pvp1_fix_bridge2` | `dummy` | pvp1修复桥梁2 | `pvp/load.mcfunction:91` |
| `pvp1_fix_rail1` | `dummy` | pvp1修复铁轨1 | `pvp/load.mcfunction:92` |
| `pvp1_fix_rail2` | `dummy` | pvp1修复铁轨2 | `pvp/load.mcfunction:93` |
| `pvp1_water1` | `dummy` | pvp1水炮1（当前版本未引用） | `pvp/load.mcfunction:94` |
| `pvp1_water2` | `dummy` | pvp1水炮2（当前版本未引用） | `pvp/load.mcfunction:95` |
| `pvp1_deliveract` | `dummy` | pvp1供品送达动画 | `pvp/load.mcfunction:97` |
| `pvp1_tnt_cool` | `dummy` | pvp1炸弹冷却时间 | `pvp/load.mcfunction:99` |
| `pvp1_event_min` | `dummy` | pvp2战役时间-分钟 | `pvp/load.mcfunction:103` |
| `pvp1_middle` | `dummy` | 计算中间量 | `pvp/load.mcfunction:104` |
| `pvp2_atkpotion` | `dummy` | 标记-玩家已购买-冲锋丸 | `pvp/load.mcfunction:118` |
| `pvp2_last_win` | `dummy` | pvp2上次胜利方 | `pvp/load.mcfunction:121` |
| `pvp2_kill_tree` | `dummy` | pvp2砍树进度-计数 | `pvp/load.mcfunction:124` |
| `pvp2_kill_tree1` | `dummy` | pvp2砍树进度tick-1 | `pvp/load.mcfunction:126` |
| `pvp2_kill_tree2` | `dummy` | pvp2砍树进度tick-2 | `pvp/load.mcfunction:127` |
| `pvp2_kill_tree3` | `dummy` | pvp2砍树进度tick-3 | `pvp/load.mcfunction:128` |
| `pvp2_kill_tree4` | `dummy` | pvp2砍树进度tick-4 | `pvp/load.mcfunction:129` |
| `pvp2_kill_tree5` | `dummy` | pvp2砍树进度tick-5 | `pvp/load.mcfunction:130` |
| `pvp2_kill_tree6` | `dummy` | pvp2砍树进度tick-6 | `pvp/load.mcfunction:131` |
| `pvp2_kill_tree7` | `dummy` | pvp2砍树进度tick-7 | `pvp/load.mcfunction:132` |
| `pvp2_kill_tree8` | `dummy` | pvp2砍树进度tick-8 | `pvp/load.mcfunction:133` |
| `pvp2_kill_tree9` | `dummy` | pvp2砍树进度tick-9 | `pvp/load.mcfunction:134` |
| `pvp2_kill_tree10` | `dummy` | pvp2砍树进度tick-10 | `pvp/load.mcfunction:135` |
| `pvp2_kill_tree11` | `dummy` | pvp2砍树进度tick-11 | `pvp/load.mcfunction:136` |
| `pvp2_spitem_tick` | `dummy` | pvp2随机道具时间 | `pvp/load.mcfunction:139` |
| `pvp2_event_min` | `dummy` | pvp2战役时间-分钟 | `pvp/load.mcfunction:142` |
| `pvp2_middle` | `dummy` | 计算中间量 | `pvp/load.mcfunction:143` |
| `honor_middle` | `dummy` | 功勋计算中间量 | `pvp/load.mcfunction:144` |
| `honor_all` | `dummy` | 个人功勋结算 | `pvp/load.mcfunction:145` |
| `300` | `dummy` | PVP 战役计算用常量（显示名写为 `240`，`#system` 实际赋值为 `300`） | `pvp/load.mcfunction:147` |
| `pvp3_defpotion` | `dummy` | 标记-玩家已购买-坚甲丸 | `pvp/load.mcfunction:164` |
| `pvp3_event_min` | `dummy` | pvp3战役时间-分钟 | `pvp/load.mcfunction:167` |
| `pvp3_middle` | `dummy` | 计算中间量 | `pvp/load.mcfunction:168` |
| `pvp3_next_save` | `dummy` | pvp3族人逃脱进度-计时 | `pvp/load.mcfunction:170` |
| `pvp3_save_count` | `dummy` | pvp3族人逃脱进度-计数 | `pvp/load.mcfunction:171` |
| `pvp3_defense_reward` | `dummy` | pvp3防守奖励 | `pvp/load.mcfunction:173` |
| `pvp3_last_win` | `dummy` | pvp3上次胜利方 | `pvp/load.mcfunction:178` |
| `1200` | `dummy` | PVP 战役计算用常量（`#system` 赋值为 `1200`） | `pvp/load.mcfunction:207` |
| `pvp3_trans_tower` | `dummy` | pvp3镇妖塔反转标记 | `pvp/load.mcfunction:211` |
| `pvp3_trans_tick` | `dummy` | pvp3镇妖塔反转时间 | `pvp/load.mcfunction:212` |
| `pvp3_trans_cd` | `dummy` | pvp3镇妖塔反转总时间 | `pvp/load.mcfunction:214` |
| `pvp_win_count` | `dummy` | 战役胜利计数 | `pvp/load.mcfunction:222` |

:::


### 仅引用但未定义的计分板（5 项）

以下 5 项在数据包函数指令中被读写，但未通过 `scoreboard objectives add` 创建，通常为历史版本遗留、笔误或原版队伍统计项。


::: details 仅引用未定义项（5 项）

| 计分板 ID | 准则 | 说明 | 定义位置 |
| --- | --- | --- | --- |
| `instance2_fail` | — | 副本一阶段二中重置为 0（疑似旧版/笔误，火焰魔副本实际使用 `instance2_failed`） | —（仅引用） |
| `savepoint` | — | 重选种族结算时清零（旧版记录点遗留，现行记录点计分板为 `spwanpoint`） | —（仅引用） |
| `teamkill.green` | — | PVP 战役进攻方重置与结算时清零（原版击杀绿队统计，未在数据包内 add） | —（仅引用） |
| `teamkill.red` | — | PVP 战役防守方重置与结算时清零（原版击杀红队统计，未在数据包内 add） | —（仅引用） |
| `test_reward_act` | — | 进入盘古世界时初始化为 -1（试炼奖励激活标记遗留） | —（仅引用） |

:::
