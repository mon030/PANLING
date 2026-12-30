<script setup lang="ts">
import { computed, ref } from "vue";

const props = defineProps<{ battle?: 1 | 2 | 3 }>();
const battles = [
  { id: 1, name: "逆天计划", preparing: 1, defender: 2 },
  { id: 2, name: "斩妖除魔", preparing: 3, defender: 4 },
  { id: 3, name: "进攻镇妖塔", preparing: 5, defender: 6 },
];
const selected = ref(1);
const current = computed(() => battles[(props.battle ?? selected.value) - 1]);
const idle = "/execute unless score #system pvpevent matches 1.. run";
const resetArea = "/execute unless score #system pvpevent matches 1.. unless score @s inpvp matches 1 unless score @s pvp_team matches 1.. if score @s inpvp_area matches 1 run scoreboard players set @s inpvp_area 0";
const steps = computed(() => {
  const { id, preparing, defender } = current.value;
  const ready = `/execute if score #system pvpevent matches ${preparing} run`;
  return [
    { title: "发起战役，加入进攻方", command: `${idle} function pld:pvp/${id}/pre/initiate` },
    { title: "改为防守方（可选）", command: `${ready} scoreboard players set @s pvp_team ${defender}` },
    { title: "跳过倒计时和人数检查，立即开战", command: `${ready} function pld:pvp/${id}/pre/start` },
  ];
});
const field = computed(() => `${idle} function pld:pvp/${current.value.id}/pre/start`);
</script>

<template>
  <div class="campaign-start">
    <p>仅限测试存档。先寄存随身物品，再由 OP 在主世界的聊天栏逐条执行。开战会传送本场已报名的玩家并重设重生点，结算仍会触发冷却和村庄补给。</p>
    <div v-if="!battle" class="choices" role="group" aria-label="选择测试战役">
      <button v-for="item in battles" :key="item.id" type="button"
        :aria-pressed="selected === item.id" @click="selected = item.id">{{ item.name }}</button>
    </div>
    <p v-if="current.id === 3"><strong>封塔影响</strong>　游击队获胜会关闭普通镇妖塔副本的选层传送 2 小时。</p>
    <p>测试「{{ current.name }}」进攻方时执行第 1、3 步，防守方执行全部三步。若已报名本场且仍在准备期，直接执行第 3 步。</p>
    <ol>
      <li v-for="step in steps" :key="step.command">
        <strong>{{ step.title }}</strong>
        <div class="command">
          <code>{{ step.command }}</code>
          <McQuickCommand :command="step.command" label="指令" icon-only />
        </div>
      </li>
    </ol>
    <p>第 1 步仅在全服空闲时生效，绕过入口和冷却检查。第 3 步直接调用 <code>pre/start</code>，进场前仍须清空随身物品。单独把 <code>pvpevent_tick</code> 设为 0 仍会触发 <code>pre/start_check</code> 的人数检查。</p>
    <details>
      <summary>只启动场地，不报名参战</summary>
      <p>确认全服空闲且无人报名后，单独执行下方指令。未报名的 OP 不会被传送，可自行前往战场观察。</p>
      <div class="command">
        <code>{{ field }}</code>
        <McQuickCommand :key="field" :command="field" label="指令" icon-only />
      </div>
    </details>
    <details v-if="current.id !== 1">
      <summary>重复测试时，保管室提前出现强化图标</summary>
      <p>开战前用 <code>/scoreboard players get @s inpvp_area</code> 检查自身状态。若上次测试残留 <code>1</code>，入队后 <code>up_check</code> 可能提前填入强化图标，导致背包无法通过净空检查。</p>
      <p>仅在上场已结算、本人未报名且全服空闲时，用下方指令清除自己的残留标记，再从第 1 步开始。</p>
      <div class="command">
        <code>{{ resetArea }}</code>
        <McQuickCommand :command="resetArea" label="指令" icon-only />
      </div>
    </details>
  </div>
</template>

<style scoped>
.choices, .command {
  display: flex;
  align-items: center;
  gap: .5rem;
  flex-wrap: wrap;
}
.choices button {
  border: 1px solid var(--vp-c-accent);
  border-radius: .4rem;
  background: transparent;
  color: var(--vp-c-accent);
  padding: .3rem .65rem;
  cursor: pointer;
  font: inherit;
}
.choices button[aria-pressed="true"] {
  background: var(--vp-c-accent);
  color: var(--vp-c-accent-text, white);
}
.command { margin-block: .35rem .8rem; }
.command code {
  flex: 1 1 10rem;
  min-width: 0;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: all;
}
summary { cursor: pointer; }
details + details { margin-top: .7rem; }
</style>
