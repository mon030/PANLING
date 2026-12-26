---
title: 盘灵古域 - 种族职业
description: 小坤的管理员工具书，适用于 Minecraft Java 版 1.20.1。点击书页切换种族、提高友好度或领取职业套装。
author: 小坤
icon: mdi:book-open-page-variant
editLink: false
category:
  - 进阶指南
  - 管理员工具书
---

<script setup>
import OpCommand from "./OpCommand.vue"
</script>

这本书适用于安装了梦回盘灵扩展包的 **Minecraft Java 版 1.20.1**。书中的 22 个按钮直接调用数据包函数，所有操作只对点击者生效。无需搭建命令方块或加载旧地图的红石机关。

## 安装与领书

1. 备份存档，下载 <a href="/downloads/panling-op-1.20.1.zip" download>盘灵古域管理员工具书数据包（ZIP）</a>。
2. 将 ZIP 原样放进该世界的 `datapacks` 文件夹，保留原有的盘灵数据包。进入游戏后执行 `/reload`。
3. 用有权执行 `/function` 的玩家账号，在聊天栏执行以下任一指令。单人游戏需开启作弊。

| 领取内容 | 指令 |
| --- | --- |
| 种族职业 | <OpCommand command="/function plop:race_job" /> |
| [图书馆](./README.md#管理员工具书) | <OpCommand command="/function plop:library" /> |

打开书，点击蓝色或紫色的选项。点「取得【图书馆】」会得到管理员工具书目录，在目录中点击「种族职业」可以补领本书。持有书本不会授予执行指令的权限。

## 种族与友好度

- **各种族高友好** 将五族友好度分别补到 50 点，已达到或超过 50 点的数值保持不变。达到条件后可能触发友好度成就。
- **神族、仙族、人族、妖族、战神族** 切换当前种族并重新检查庇佑。原有友好度、种族证明和任务进度保持不变。切换前可先用 `/scoreboard players get @s race` 记下[原种族编号](./README.md#修改种族)。

## 职业套装

点击职业下方的阶级，领取四件防具和表中列出的武器。**领取套装不会修改职业、等级或身上的装备**。请预留 5 至 6 个空位，背包装不下的物品会掉在脚边。穿戴和使用仍受原职业与等级限制。

| 阶级 | 防具 | 战士 | 弓箭手 | 炼丹师 |
| --- | --- | --- | --- | --- |
| 一阶 | <McGuideLink item="/equipments/armor/tier1/chuxinzhe.html">初心者</McGuideLink> | 桃木剑 | 藤木弓 | 防身短匕 |
| 二阶 | <McGuideLink item="/equipments/armor/tier2/feijin.html">飞金</McGuideLink> | 青铜剑、开山刀 | 青铜弓、黑铁弩 | 防身短匕 |
| 三阶 | <McGuideLink item="/equipments/armor/tier3/metal.html">金系</McGuideLink> | 巨铜战锤、赤铜剑 | 焰铁弓、红翎弩 | 炼丹炉 |
| 四阶 | <McGuideLink item="/equipments/armor/tier4/metal.html">金系</McGuideLink> | 太极剑、破空斧 | 重锤弓、蛟龙弩 | 锁魂炉 |
| 五阶 | <McGuideLink item="/equipments/armor/tier5/metal.html">白虎</McGuideLink> | 昆仑飞仙剑、三宝玉如意 | 北斗灭神弓、日月流星弩 | 七煞鼎 |

原书只列出职业与阶级。本版从二阶起选用对应职业的金系防具，战士和弓箭手各发两种分支武器。新版丹炉从三阶开始，一、二阶炼丹师配发全职业通用的<McGuideLink item="/equipments/weapon/dagger.html">防身短匕</McGuideLink>。
