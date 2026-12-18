---
title: 触发器总览
description: 盘灵古域 1.20.1 数据包（v1.1.0）全部 15 项 trigger 触发器的启用条件、有效取值与指令速查。
icon: mdi:lightning-bolt-outline
editLink: false
category:
  - 进阶指南
  - 游戏指南
---

<script setup>
import OpCommand from "./OpCommand.vue"
</script>

本页整理自梦回盘灵 **Minecraft Java 版 1.20.1** 数据包（`pld` 命名空间，版本 `1.1.0`），收录数据包中全部 **15** 项 `trigger` 类型计分板（触发器）。所有触发器均同时收录于[计分板总览](./scoreboard.md)。

::: info 什么是 trigger 触发器？
在 Minecraft 中，`trigger` 是一种允许**非 OP 玩家**通过 `/trigger <触发器ID> set <值>`（或点击成书、聊天栏按钮）主动修改自身分数的计分板准则。数据包先通过 `scoreboard players enable` 开放权限，再在循环函数中检测对应数值、执行功能并重置触发器。

若管理员需要在未满足前置启用条件时手动测试，可先执行 `/scoreboard players enable @s <触发器ID>`，再执行 `/trigger` 指令。
:::

## 全部触发器总览（15 项）

定义位置均省略前缀 `pld/functions/`。

| 触发器 ID | 显示名 / 用途 | 启用时机 | 有效取值 | 定义位置 |
| --- | --- | --- | --- | --- |
| [`menu`](#menu-功能菜单书) | 功能菜单书操作 | 常驻自动启用 | `1`、`2`、`3`、`6`~`14` | `system/menubook/menuload.mcfunction:1` |
| [`SlotSet`](#slotset-武器激活槽位) | 设置武器激活位 | 常驻自动启用 | `-1`、`1`~`9` | `equipment_lock/load.mcfunction:120` |
| [`test_bless`](#test-bless-试炼祝福切换) | 玩家试炼祝福选择 | 常驻自动启用 | `10`、`13`、`14` | `system/test_bless/load.mcfunction:1` |
| [`begin`](#begin-地图初始化启动) | 启动地图初始化加载 | 初始化提示界面启用 | `1` | `beta/betaload.mcfunction:27` |
| [`rechoose_trigger`](#rechoose-trigger-重选种族确认) | 重选种族（转世）确认 | 触发重选流程时按种族启用 | `1` | `system/rechoose/load.mcfunction:1` |
| [`trigger_shen_hide`](#五族真相任务触发器-10-项) | 神族真相任务对话触发器 | 真相系统常驻启用 | `1`~`4` | `system/truth/load.mcfunction:1` |
| [`trigger_yao_hide`](#五族真相任务触发器-10-项) | 妖族真相任务对话触发器 | 真相系统常驻启用 | `1`~`5` | `system/truth/load.mcfunction:2` |
| [`trigger_xian_hide`](#五族真相任务触发器-10-项) | 仙族真相任务对话触发器 | 真相系统常驻启用 | `1`~`5` | `system/truth/load.mcfunction:3` |
| [`trigger_zhan_hide`](#五族真相任务触发器-10-项) | 战神族真相任务对话触发器 | 真相系统常驻启用 | `1`~`4` | `system/truth/load.mcfunction:4` |
| [`trigger_ren_hide`](#五族真相任务触发器-10-项) | 人族真相任务对话触发器 | 真相系统常驻启用 | `1`~`4` | `system/truth/load.mcfunction:5` |
| [`trigger_shen_hide_item`](#五族真相任务物品补领) | 神族真相任务物品触发器 | `process_shen_hide = 6` | `1` | `system/truth/load.mcfunction:7` |
| [`trigger_yao_hide_item`](#五族真相任务物品补领) | 妖族真相任务物品触发器 | `process_yao_hide = 8` | `1` | `system/truth/load.mcfunction:8` |
| [`trigger_xian_hide_item`](#五族真相任务物品补领) | 仙族真相任务物品触发器 | `process_xian_hide = 2` 或 `8` | `1`、`2` | `system/truth/load.mcfunction:9` |
| [`trigger_zhan_hide_item`](#五族真相任务物品补领) | 战神族真相任务物品触发器 | `process_zhan_hide = 6` | `1` | `system/truth/load.mcfunction:10` |
| [`trigger_ren_hide_item`](#五族真相任务物品补领) | 人族真相任务物品触发器 | `process_ren_hide = 6` | `1` | `system/truth/load.mcfunction:11` |

---

## `menu` · 功能菜单书 {#menu-功能菜单书}

由 `system/menubook/menutick.mcfunction` 每刻监听并在执行后自动 `reset` 与重新 `enable`。对应游戏内《菜单》（作者：天道）中的各项按钮，无 OP 权限的玩家也可直接输入对应 `/trigger` 指令。

| 取值 | 对应功能 | 限制 / 说明 | 快捷指令 |
| --- | --- | --- | --- |
| `1` | 领取种族证明 & 泡泡 | 按当前种族发放对应种族证明与 NPC 对话泡泡（`plgetzm`） | <OpCommand command="/trigger menu set 1" /> |
| `2` | 开启 / 关闭自动补充箭支 | 仅弓箭手（`job = 1`）生效，切换 `arrowpack_auto` | <OpCommand command="/trigger menu set 2" /> |
| `3` | 找回神器（消耗十银票） | 检测 `gotten_*` 补领遗失的六阶传说装备（现行菜单书页面中已注释隐藏，但指令仍可用） | <OpCommand command="/trigger menu set 3" /> |
| `6` | 领取试炼祝福道具 | 按当前已激活的试炼祝福（`test_bless_act`）发放对应试炼道具 | <OpCommand command="/trigger menu set 6" /> |
| `7` | 补领新芽之羽 | 需完成对应前置任务才可补领 | <OpCommand command="/trigger menu set 7" /> |
| `8` | 补领重华晶 | 需完成对应前置任务才可补领 | <OpCommand command="/trigger menu set 8" /> |
| `9` | 查询当前数据包版本 | 在聊天栏输出数据包版本号 | <OpCommand command="/trigger menu set 9" /> |
| `10` | 查询当前资源包版本 | 在聊天栏输出资源包版本号 | <OpCommand command="/trigger menu set 10" /> |
| `11` | 查询当前资历点数 | 在聊天栏输出 `achievement_point` 数值 | <OpCommand command="/trigger menu set 11" /> |
| `12` | 更新菜单书 | 清除旧版《菜单》并按当前解锁状态重新发放最新菜单书 | <OpCommand command="/trigger menu set 12" /> |
| `13` | 展示主手物品 | 将主手物品名称与 Lore（含成书）发送到聊天栏（`show_item/main`） | <OpCommand command="/trigger menu set 13" /> |
| `14` | 展示副手物品 | 将副手物品名称与 Lore（含成书）发送到聊天栏（`show_item/off`） | <OpCommand command="/trigger menu set 14" /> |

> 取值 `4` 与 `5` 在菜单书中分别对应「设置武器激活位」和「切换试炼祝福」的标题行，实际按钮分别调用下方的 `SlotSet` 与 `test_bless`。

---

## `SlotSet` · 武器激活槽位 {#slotset-武器激活槽位}

由 `equipment_lock/tick.mcfunction` 常驻启用并监听，用于修改玩家绑定武器的 `WeaponSlot` 计分板。

- **战士（`job = 0`）**：允许设为 `1`~`9`（主手快捷栏第 1 至 9 格），设为 `-1` 会提示「这是该职业不允许使用的槽位」。
- **弓箭手（`job = 1`）**：允许设为 `1`~`9` 或 `-1`（副手）。
- **炼丹师（`job = 2`）**：无武器激活位限制，触发任意有效值均提示「炼丹师没有激活位限制」。

| 取值 | 目标槽位 | 快捷指令 |
| --- | --- | --- |
| `1` ~ `9` | 快捷栏第 1 ~ 9 格（示例为第 1 格） | <OpCommand command="/trigger SlotSet set 1" /> |
| `-1` | 副手（仅弓箭手可用） | <OpCommand command="/trigger SlotSet set -1" /> |

---

## `test_bless` · 试炼祝福切换 {#test-bless-试炼祝福切换}

由 `system/test_bless/5ticks_player.mcfunction` 每 5 tick 启用并检测，执行后自动重置为 `-1`。需先通过对应种族试炼（`*_test_all = 1`）且不在切换冷却（`blessSwitch_cool`）内，切换成功时会自动发放对应试炼道具。

| 取值 | 试炼祝福 | 所需前置计分板 | 快捷指令 |
| --- | --- | --- | --- |
| `10` | 盘古（神族试炼祝福） | `shen_test_all = 1` | <OpCommand command="/trigger test_bless set 10" /> |
| `13` | 蚩尤（战神试炼祝福） | `zhan_test_all = 1` | <OpCommand command="/trigger test_bless set 13" /> |
| `14` | 女娲（人族试炼祝福） | `ren_test_all = 1` | <OpCommand command="/trigger test_bless set 14" /> |

---

## `begin` · 地图初始化启动 {#begin-地图初始化启动}

由 `beta/loadinfo.mcfunction` 在新存档首次加载提示中为所有玩家启用，点击聊天栏提示按钮或执行下方指令后，触发 `pld:beta/loadmain` 开始区块加载与地图初始化，并将 `begin` 重置为 `0`。

<OpCommand command="/trigger begin set 1" />

---

## `rechoose_trigger` · 重选种族确认 {#rechoose-trigger-重选种族确认}

玩家在游戏内触发重选种族流程（`system/rechoose/rechoose0~4`）时，数据包会先为对应种族的玩家启用 `rechoose_trigger`，再发送确认对话按钮。执行下方指令即确认转世流程并重置触发器。

<OpCommand command="/trigger rechoose_trigger set 1" />

::: warning 注意
正常触发重选种族流程会重置原有种族状态并**清零功勋值（`honor`）**。若仅需临时测试切换种族，建议使用[修改种族](./README.md#修改种族)中的 `/scoreboard` 指令。
:::

---

## 五族真相任务触发器（10 项） {#五族真相任务触发器-10-项}

五族隐藏真相任务各配有 1 个**对话触发器**和 1 个**任务物品补领触发器**，均定义于 `system/truth/load.mcfunction`，由 `system/truth/ticks/<种族>/` 下的 `tick` 与 `5ticks` 函数驱动。

### 五族真相任务对话触发器

由玩家在真相剧情书或 NPC 对话中点击选项触发，用于推进对应阶段（`1`~`4` 或 `1`~`5`）的进度校验函数 `check_process`，执行后自动清零。

| 触发器 ID | 所属种族 | 有效取值 | 额外判定条件 | 示例指令 |
| --- | --- | --- | --- | --- |
| `trigger_shen_hide` | 神族 | `1`、`2`、`3`、`4` | 需 `race = 0` | <OpCommand command="/trigger trigger_shen_hide set 1" /> |
| `trigger_yao_hide` | 妖族 | `1`、`2`、`3`、`4`、`5` | 无额外种族选择器 | <OpCommand command="/trigger trigger_yao_hide set 1" /> |
| `trigger_xian_hide` | 仙族 | `1`、`2`、`3`、`4`、`5` | 无额外种族选择器 | <OpCommand command="/trigger trigger_xian_hide set 1" /> |
| `trigger_zhan_hide` | 战神族 | `1`、`2`、`3`、`4` | 无额外种族选择器 | <OpCommand command="/trigger trigger_zhan_hide set 1" /> |
| `trigger_ren_hide` | 人族 | `1`、`2`、`3`、`4` | 无额外种族选择器 | <OpCommand command="/trigger trigger_ren_hide set 1" /> |

### 五族真相任务物品补领 {#五族真相任务物品补领}

当玩家推进到指定真相阶段后，数据包会自动启用对应物品触发器，供玩家在任务书内点击补领遗失的关键道具（先清除背包中同名旧物品，再重新发放 1 件并清零触发器）。

| 触发器 ID | 启用条件（真相进度） | 取值 | 补领物品 | 快捷指令 |
| --- | --- | --- | --- | --- |
| `trigger_shen_hide_item` | `process_shen_hide = 6`（需 `race = 0`） | `1` | 胡椒粉（`panling:shen_hide_key`） | <OpCommand command="/trigger trigger_shen_hide_item set 1" /> |
| `trigger_yao_hide_item` | `process_yao_hide = 8` | `1` | 太上老君书房的钥匙（`panling:yao_hide_key`） | <OpCommand command="/trigger trigger_yao_hide_item set 1" /> |
| `trigger_xian_hide_item` | `process_xian_hide = 2` | `1` | 未鉴定的设计蓝图（`panling:xian_hide_item1`） | <OpCommand command="/trigger trigger_xian_hide_item set 1" /> |
| `trigger_xian_hide_item` | `process_xian_hide = 8` | `2` | 四圣兽计划的秘卷（`panling:xian_hide_key`） | <OpCommand command="/trigger trigger_xian_hide_item set 2" /> |
| `trigger_zhan_hide_item` | `process_zhan_hide = 6` | `1` | 谷主忘尘家的钥匙（`panling:zhan_hide_key`） | <OpCommand command="/trigger trigger_zhan_hide_item set 1" /> |
| `trigger_ren_hide_item` | `process_ren_hide = 6` | `1` | 密室的钥匙（`panling:ren_hide_key`） | <OpCommand command="/trigger trigger_ren_hide_item set 1" /> |
