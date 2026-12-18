<script setup lang="ts">
import { computed, ref } from "vue";
import OpCommand from "./OpCommand.vue";

// 数组下标对应 pld:mission/<种族>/main/mainN，名称来自资源包 pl.adv.*_mainN.title。
const races = [
  {
    name: "神族", id: "shen",
    stages: ["舒灵的推荐函", "冷漠的神族长老", "资源中心负责人的介绍", "丹塔负责人的解说",
      "神族长老的委托", "人皇的顾虑", "圣山的异常状况", "封闭的圣山？", "无法控制的圣兽们",
      "前往蓬莱", "进入圣山", "真相？"],
  },
  {
    name: "妖族", id: "yao",
    stages: ["小花的推荐函", "妖族据点-叶灵谷", "铁匠铺掌柜的招待", "炼丹铺掌柜的招待",
      "图书馆导览", "大长老的求救信息", "华夭的协助", "被囚禁的大长老", "森林中的祭坛",
      "试探结界", "结界逐渐消失？", "振兴妖族", "圣山结界", "进入圣山", "真相？"],
  },
  {
    name: "仙族", id: "xian",
    stages: ["小飞的推荐函", "与仙族盟主会面", "仙器铺掌柜的招待", "灵丹铺掌柜的招待",
      "人界的动荡", "羽罗的报告", "森林中的异变", "衰退的龙之力", "未知的圣兽行踪",
      "祝福之地", "圣山的异常", "进入圣山", "真相？"],
  },
  {
    name: "战神族", id: "zhan",
    stages: ["飞虎的推荐函", "族长的关心", "战备补给", "丹药管理员", "族长的叮嘱",
      "蚀日的报告", "龙鳞之森的异常", "青龙试炼", "四兽依旧不知所踪", "收集祝福之力",
      "前往蓬莱", "四圣兽沉睡之处", "进入圣山", "真相？"],
  },
  {
    name: "人族", id: "ren",
    stages: ["小仁的推荐函", "新手上路", "铁匠铺掌柜的招待", "炼丹铺掌柜的招待",
      "村长担忧的事情", "李公公的委托", "镇长的不满", "青龙分魂", "收集祝福之力",
      "圣兽的去向", "沉睡的圣兽们", "进入圣山", "真相？"],
  },
];

const race = ref(4);
const stage = ref("main0");
const target = computed(() => `pld:mission/${races[race.value].id}/main/${stage.value}`);
</script>

<template>
  <div class="mission-picker">
    <div class="choices">
      <label>种族
        <select v-model="race" @change="stage = 'main0'">
          <option v-for="(item, i) in races" :key="item.id" :value="i">{{ item.name }}</option>
        </select>
      </label>
      <label>目标进度
        <select v-model="stage">
          <option v-for="(name, i) in races[race].stages" :key="i" :value="'main' + i">
            main{{ i }} · {{ name }}
          </option>
          <option value="finished">finished · 主线通关</option>
        </select>
      </label>
    </div>
    <dl aria-live="polite">
      <dt>检查是否已完成</dt>
      <dd><OpCommand :command="`/execute if entity @s[advancements={${target}=true}]`" /></dd>
      <dt>只补这一个节点</dt>
      <dd><OpCommand :command="`/advancement grant @s only ${target}`" /></dd>
      <dt>补齐从开头到这个节点的全部进度</dt>
      <dd><OpCommand :command="`/advancement grant @s until ${target}`" /></dd>
    </dl>
  </div>
</template>

<style scoped>
.mission-picker {
  padding: 1rem;
  background: var(--vp-c-bg-alt);
  border-radius: 0.5rem;
}
.choices, label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.choices { gap: 1rem; }
select {
  max-width: 100%;
  padding: 0.35rem;
  border: 1px solid var(--vp-c-border);
  border-radius: 0.3rem;
  color: var(--vp-c-text);
  background: var(--vp-c-bg);
  font: inherit;
}
dt { margin-top: 1rem; font-weight: 600; }
dd { margin: 0.25rem 0 0; }
dl { margin: 0; }
</style>
