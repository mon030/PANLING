<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from "vue";
import { useAdvancedTips } from "../preferences.js";
import McTexture from "./McTexture.vue";
import { choices, directions, EXIT, iconPath, replay, roomName, rooms, suggest, type Move } from "./heartRoute.js";

const advancedTips = useAdvancedTips();
const storageKey = "panling:heart-route:v1";
const tracker = ref<HTMLElement>();
const moves = ref<Move[]>([]);
const wall = ref<number | null>(null);
const panel = ref<"play" | "locate" | "reset">("play");
const notice = ref("");
const state = computed(() => replay(moves.value));
const current = computed(() => state.value.current);
const room = computed(() => rooms[current.value]);
const board = computed(() => state.value.board);
const path = computed(() => suggest(board.value, current.value));
const first = computed(() => path.value[0]);
const pressed = computed(() => moves.value.filter(m => m.wall !== null).length);
const discovered = computed(() => board.value.flat().filter(to => to !== null).length);
const targets = computed(() => wall.value === null ? [] : choices(board.value, current.value, wall.value));
const last = computed(() => moves.value.at(-1));

function describe(move: Move) {
  return move.wall === null ? "定位到" + roomName(move.to)
    : roomName(move.from) + " · " + rooms[move.from].walls[move.wall] + " → " + roomName(move.to);
}

function wallNote(i: number) {
  const known = board.value[current.value][i];
  if (known !== null) return "→ " + roomName(known);
  const options = choices(board.value, current.value, i);
  return options.length === 1 ? "推定 → " + roomName(options[0]) : "未试";
}

onMounted(() => {
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (!saved) return;
    const history = JSON.parse(saved);
    replay(history);
    moves.value = history;
  } catch {
    notice.value = "未能恢复记录，可从当前房间重新记录。";
  }
});

function switchPanel(next: typeof panel.value) {
  panel.value = next;
  wall.value = null;
  nextTick(() => {
    const el = tracker.value;
    if (el && el.getBoundingClientRect().top < 100) el.scrollIntoView({ block: "start" });
  });
}

function update(history: Move[]) {
  moves.value = history;
  switchPanel("play");
  try {
    if (history.length) sessionStorage.setItem(storageKey, JSON.stringify(history));
    else sessionStorage.removeItem(storageKey);
    notice.value = "";
  } catch {
    notice.value = "浏览器未能保存记录，刷新后可能丢失本轮进度。";
  }
}

function arrive(to: number) {
  if (panel.value === "locate" ? !rooms[to] || to === current.value : !targets.value.includes(to)) return;
  update([...moves.value, { from: current.value, wall: wall.value, to }]);
}

function confirmKnown() {
  const step = first.value;
  if (step.source !== "实测" || step.to === null) return;
  update([...moves.value, { from: step.from, wall: step.wall, to: step.to }]);
}
</script>

<template>
  <section ref="tracker" class="heart-route" aria-label="心之关路线记录">
    <div class="heading">
      <div>
        <strong>{{ roomName(current) }}</strong>
        <small v-if="room">{{ room.clue }} · {{ room.position }}（X，Z）<code v-if="advancedTips"> · room{{ current }}</code></small>
      </div>
      <span>已按 {{ pressed }} 次 · 已知 {{ discovered }} 个去向</span>
    </div>

    <div v-if="panel === 'reset'" class="prompt">
      <b>清空本轮记录，回到元素房？</b>
      <p>只有从大厅重新入场才需要清空。被传回元素房时，保留本轮记录。</p>
      <div class="actions">
        <button type="button" @click="switchPanel('play')">取消</button>
        <button class="primary" type="button" @click="update([])">确认新一轮</button>
      </div>
    </div>
    <template v-else-if="panel === 'locate'">
      <p>选择当前房间。保留已知路线，这一步不算按键。</p>
      <div class="locations">
        <button v-for="(target, id) in rooms" :key="id" type="button" :disabled="id === current" @click="arrive(id)">
          {{ target.name }}<small>{{ target.clue }}</small>
        </button>
      </div>
      <button class="cancel" type="button" @click="switchPanel('play')">取消定位</button>
    </template>
    <template v-else>
      <div v-if="!room" class="prompt" role="status">
        <b>心之关已通过</b>
        <p>自动返回选关大厅。本轮已记录 {{ pressed }} 次按键。</p>
      </div>
      <template v-else>
        <div v-if="wall !== null" class="prompt" role="status">
          <div class="advice">
            <span>已选择</span>
            <b>{{ directions[wall] }}墙 · {{ room.walls[wall] }}</b>
            <b v-if="targets.length === 1">→ {{ roomName(targets[0]) }}</b>
          </div>
          <p>{{ targets.length === 1 ? '核对去向后，在下方确认。' : '请在下方选择实际到达的房间。' }}再点一次图案可取消。</p>
        </div>
        <div v-else class="prompt" aria-live="polite" aria-atomic="true">
          <div class="advice">
            <span>{{ first.source === '试路' ? '建议试按' : first.source === '推定' ? '排除推定' : '已知路线' }}</span>
            <b>{{ directions[first.wall] }}墙 · {{ room.walls[first.wall] }}</b>
            <b v-if="first.to !== null">→ {{ roomName(first.to) }}</b>
          </div>
          <p v-if="path.length > 1" class="steps">
            <span v-for="step in path.slice(1)" :key="step.from">
              {{ step.to === null ? '试按' : step.source === '推定' ? '推定' : '再按' }}「{{ rooms[step.from].walls[step.wall] }}」{{ step.to === null ? '' : ' → ' + roomName(step.to) }}
            </span>
          </p>
          <p v-else-if="first.source === '试路'">
            {{ current === 0 ? '先选任一图案，记下它通往哪间房。' : '目标是' + roomName(room.groups[0][0]) + '。未试的按钮都可能通往目标。' }}
          </p>
          <p v-else-if="first.source === '推定'">其他三个去向已确定，只剩这一个按钮。</p>
          <button v-if="first.source === '实测' && first.to !== null" type="button" class="primary shortcut" @click="confirmKnown">
            已按{{ room.walls[first.wall] }}，到达{{ roomName(first.to) }}
          </button>
        </div>
        <div class="label">1　选择实际按下的图案</div>
        <div class="grid" role="group" aria-label="按下的图案">
          <button v-for="(item, i) in room.walls" :key="i" type="button" :aria-pressed="wall === i"
            :class="{ suggested: wall === null && first.wall === i }" @click="wall = wall === i ? null : i">
            <span class="direction">{{ directions[i] }}墙</span>
            <McTexture v-if="room.icons[i]" :src="iconPath(room.icons[i])" alt="" no-view data-no-view />
            <b>{{ item }}</b>
            <small>{{ wallNote(i) }}</small>
            <code v-if="advancedTips" class="scb-key">test_room{{ current }}_{{ i }}</code>
          </button>
        </div>
        <div class="label">2　选择到达的房间<span v-if="wall !== null"> · {{ room.walls[wall] }}</span></div>
        <p v-if="wall === null" class="hint">选好图案后，这里会列出可能的去向。</p>
        <div v-else class="grid destinations" role="group" aria-label="到达的房间">
          <button v-for="id in targets" :key="id" type="button" :class="{ primary: targets.length === 1 }" @click="arrive(id)">
            <b>{{ targets.length === 1 ? '确认' : '' }}{{ roomName(id) }}</b>
            <small>{{ id === EXIT ? '返回选关大厅' : rooms[id].clue }}</small>
          </button>
        </div>
        <small v-if="wall !== null">去向不符时，核对当前房间和图案。漏记可调整位置，记错可撤销。</small>
      </template>
      <div class="actions">
        <button v-if="room" type="button" @click="switchPanel('locate')">调整位置</button>
        <button type="button" :disabled="!moves.length" @click="update(moves.slice(0, -1))">撤销上一步</button>
        <button type="button" :disabled="!moves.length" @click="switchPanel('reset')">新一轮</button>
      </div>
      <details v-if="last">
        <summary>本轮记录 · {{ describe(last) }}</summary>
        <ol reversed>
          <li v-for="(move, i) in [...moves].reverse()" :key="moves.length - i">{{ describe(move) }}</li>
        </ol>
      </details>
    </template>
    <small class="storage" role="status">{{ notice || "记录仅保存在当前标签页，刷新可继续。从大厅重新入场后点「新一轮」。" }}</small>
  </section>
</template>

<style scoped lang="scss">
.heart-route {
  --ink: var(--vp-c-text);
  --edge: var(--vp-c-border);
  --accent: #09694f;
  --wash: color-mix(in srgb, var(--accent) 9%, var(--vp-c-bg));
  --muted: color-mix(in srgb, var(--ink) 76%, var(--vp-c-bg));
  margin: 1rem 0;
  padding: clamp(.8rem, 3vw, 1.25rem);
  border: 1px solid var(--edge);
  border-radius: 14px;
  color: var(--ink);
  font-size: .94rem;
  line-height: 1.55;
  container-type: inline-size;
  scroll-margin-top: 7rem;
  .shortcut { margin-top: .55rem; padding-inline: .85rem; }

  html[data-theme="dark"] & { --accent: #7be2be; }

  p { margin: .35rem 0 0; }
  small, .hint { display: block; color: var(--muted); font-size: .83rem; }
  button {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: .18rem;
    min-height: 2.55rem;
    padding: .5rem;
    border: 1px solid var(--edge);
    border-radius: 9px;
    background: var(--vp-c-bg);
    color: inherit;
    font: inherit;
    line-height: 1.35;
    cursor: pointer;
    &:disabled { opacity: .5; cursor: default; }
    &:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
    &:where(:enabled:hover), &.suggested { border-color: var(--accent); background: var(--wash); }
    &[aria-pressed="true"], &.primary {
      background: #09694f;
      border-color: #09694f;
      color: white;
      small, .direction { color: inherit; }
    }
    img { width: 1.65rem; height: 1.65rem; image-rendering: pixelated; }
  }
  .heading, .advice, .actions, .steps {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: .45rem;
  }
  .heading {
    justify-content: space-between;
    margin-bottom: .8rem;
    strong { font-size: 1.24rem; }
    span { font-size: .82rem; color: var(--muted); }
  }
  .prompt {
    padding: .7rem .85rem;
    border-radius: 9px;
    background: var(--wash);
    b { color: var(--accent); font-size: 1rem; }
    p { font-size: .87rem; }
  }
  .advice span {
    color: white;
    background: #09694f;
    padding: .12rem .45rem;
    font-size: .78rem;
    border-radius: 5px;
  }
  .label { margin: .95rem 0 .45rem; font-weight: 600; }
  .direction { color: var(--muted); font-size: .78rem; }
  .scb-key { font-size: .72rem; opacity: .82; }
  .grid, .locations {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: .45rem;
  }
  .destinations, .locations { margin-block: .6rem; }
  .destinations button:only-child { grid-column: 1 / -1; }
  .locations { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .actions {
    margin-top: 1rem;
    button { padding-inline: .75rem; font-size: .86rem; }
    button:last-child { margin-left: auto; }
  }
  details {
    margin: .8rem 0 0;
    padding: .6rem 0 0;
    border-top: 1px solid var(--edge);
    font-size: .87rem;
    summary { cursor: pointer; }
    ol { max-height: 14rem; overflow-y: auto; padding-left: 2.5rem; }
  }
  .storage { margin-top: .75rem; }
  @container (max-width: 34rem) {
    .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .grid button { padding: .45rem .2rem; font-size: .87rem; }
    .actions { gap: .25rem; }
    .actions button { flex: 1 0 auto; padding-inline: .32rem; font-size: .8rem; }
    .locations button { padding: .4rem .15rem; }
  }
}
</style>
