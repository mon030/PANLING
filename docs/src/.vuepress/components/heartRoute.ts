// 房间编号与 test/zhan/heart/rooms 一致。墙面按北、东、南、西顺时针排列。
export const EXIT = 9;
export const directions = ["北", "东", "南", "西"];
const early = [1, 2, 3, 4];
const middle = [5, 6];

interface Room {
  name: string;
  clue: string;
  position: string;
  walls: string[];
  icons: string[];
  // 四组各取一个去向，再打乱分配给四面墙。
  groups: number[][];
}

const fixed = (...destinations: number[]) => destinations.map(id => [id]);
export const rooms: Room[] = [
  { name: "元素房", clue: "四角有火焰", position: "2882，−216",
    walls: ["木元素", "火元素", "金元素", "水元素"],
    icons: ["bone", "blaze_rod", "emerald", "string"], groups: fixed(...early) },
  { name: "挂画房", clue: "地狱砖墙角", position: "2868，−216",
    walls: ["北墙挂画", "东墙挂画", "南墙挂画", "西墙挂画"],
    icons: ["painting/aztec2", "painting/wasteland", "painting/bomb", "painting/plant"], groups: fixed(5, 2, 3, 4) },
  { name: "证明房", clue: "青金石矿石", position: "2854，−216",
    walls: ["人族证明", "神族证明", "仙族证明", "妖族证明"],
    icons: ["cocoa_beans", "green_dye", "lapis_lazuli", "purple_dye"], groups: fixed(5, 1, 3, 4) },
  { name: "钥匙房", clue: "蓝色立柱", position: "2854，−230",
    walls: ["金钥匙", "银钥匙", "铜钥匙", "熔铸材料"],
    icons: ["/assets/panling/items/derived/yellow_dye.webp", "/assets/panling/items/derived/light_blue_dye.webp", "magenta_dye", "nether_wart"], groups: fixed(6, 1, 2, 4) },
  { name: "葫芦房", clue: "灰色玻璃", position: "2854，−244",
    walls: ["红葫芦", "黑葫芦", "木葫芦", "金葫芦"],
    icons: [], groups: fixed(6, 1, 2, 3) },
  { name: "钱币房", clue: "煤矿石柱", position: "2868，−244",
    walls: ["熔铸材料", "铜钱", "金元宝", "银票"],
    icons: ["nether_wart", "gold_nugget", "gold_ingot", "iron_ingot"], groups: fixed(7, 0, 3, 4) },
  { name: "食物房", clue: "木板柱", position: "2882，−244",
    walls: ["囍饼", "包子", "万春羹／佛跳墙", "猪排"],
    icons: ["pumpkin_pie", "bread", "mushroom_stew", "cooked_porkchop"], groups: fixed(7, 0, 1, 2) },
  { name: "树木房", clue: "四角有树叶", position: "2882，−230",
    walls: ["松", "柏", "柳", "榕"],
    icons: ["block/spruce_sapling", "block/birch_sapling", "block/jungle_sapling", "block/oak_sapling"], groups: fixed(8, 0, 5, 6) },
  { name: "花草房", clue: "四角有红花", position: "2868，−230",
    walls: ["梅", "兰", "菊", "竹"],
    icons: ["block/oxeye_daisy", "block/lilac_top", "block/blue_orchid", "block/sugar_cane"], groups: [[EXIT], [0], early, middle] },
];

export function iconPath(icon: string) {
  if (icon.startsWith("/")) return icon;
  return "/assets/panling/minecraft/textures/" + (icon.includes("/") ? icon : "item/" + icon) + ".png";
}

export function roomName(id: number) {
  return id === EXIT ? "通关" : rooms[id].name;
}

export interface Move {
  from: number;
  wall: number | null; // 手动定位不产生传送关系
  to: number;
}
export type Board = (number | null)[][];
export const emptyBoard = (): Board => rooms.map(room => room.walls.map(() => null));

export function choices(board: Board, from: number, wall: number): number[] {
  const row = board[from];
  if (row[wall] !== null) return [row[wall]];
  return rooms[from].groups.filter(group => !group.some(to => row.includes(to))).flat();
}

// 记录只存操作，撤销和刷新都从头重放，以免残留已撤销的推断。
export function replay(moves: Move[]) {
  const board = emptyBoard();
  let current = 0;
  if (!Array.isArray(moves)) throw new Error("记录格式错误");
  for (const { from, wall, to } of moves) {
    if (current === EXIT || from !== current || !Number.isInteger(to))
      throw new Error("记录与当前位置不符");
    if (wall === null) {
      if (!rooms[to] || to === current) throw new Error("请选择其他房间");
    } else {
      if (!Number.isInteger(wall) || wall < 0 || wall >= 4 || !choices(board, from, wall).includes(to))
        throw new Error("这个去向与本轮记录不符");
      board[from][wall] = to;
    }
    current = to;
  }
  return { board, current };
}

export interface Step {
  from: number;
  wall: number;
  to: number | null;
  source: "实测" | "推定" | "试路";
}

// 先沿确定的有向边广度优先搜索。能到出口时取最短路径，否则前往
// 离出口层数最近、仍有新按钮可试的房间。同层优先少走，方向用于打破平局。
const stage = [0, 1, 1, 1, 1, 2, 2, 3, 4];
export function suggest(board: Board, current: number): Step[] {
  if (current === EXIT) return [];
  const queue: { from: number; path: Step[] }[] = [{ from: current, path: [] }];
  const seen = new Set([current]);
  let best: Step[] = [];
  let bestStage = -1;
  for (const { from, path } of queue) {
    for (let wall = 0; wall < 4; wall++) {
      const targets = choices(board, from, wall);
      if (targets.length > 1) {
        if (stage[from] > bestStage) {
          bestStage = stage[from];
          best = [...path, { from, wall, to: null, source: "试路" }];
        }
        continue;
      }
      const to = targets[0];
      if (seen.has(to)) continue;
      const step: Step = { from, wall, to, source: board[from][wall] === null ? "推定" : "实测" };
      const next = [...path, step];
      if (to === EXIT) return next;
      seen.add(to);
      queue.push({ from: to, path: next });
    }
  }
  return best;
}
