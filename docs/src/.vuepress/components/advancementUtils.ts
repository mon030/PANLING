export type AdvancementFrame = "task" | "goal" | "challenge";

export interface RaceInfo {
  id: string;
  name: string;
  tabId: string;
  badge: string;
  color: string;
  exploreId: string;
}

export interface AdvancementTab {
  id: string;
  rootId: string;
  race: string | null;
  title: string;
  description: string;
  background: string;
  icon: string;
  glint: boolean;
}

export interface AdvancementNode {
  id: string;
  tabId: string;
  parent: string | null;
  title: string;
  description: string;
  frame: AdvancementFrame;
  hidden: boolean;
  showToast: boolean;
  announceToChat: boolean;
  icon: string;
  iconItem: string;
  glint: boolean;
  points: number;
  extraReward: string;
  requirement: string;
  criteriaSummary: string;
  custom?: boolean;
}

export interface IconCatalogItem {
  src: string;
  label: string;
  item: string;
}

export interface AdvancementDataset {
  races: RaceInfo[];
  tabs: AdvancementTab[];
  nodes: AdvancementNode[];
  iconCatalog: IconCatalogItem[];
}

export interface McTextRun {
  text: string;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
}

export const MC_COLORS: Record<string, string> = {
  "0": "#000000",
  "1": "#0000aa",
  "2": "#00aa00",
  "3": "#00aaaa",
  "4": "#aa0000",
  "5": "#aa00aa",
  "6": "#ffaa00",
  "7": "#aaaaaa",
  "8": "#555555",
  "9": "#5555ff",
  a: "#55ff55",
  b: "#55ffff",
  c: "#ff5555",
  d: "#ff55ff",
  e: "#ffff55",
  f: "#ffffff",
};

export const MC_COLOR_BUTTONS: Array<{ code: string; name: string; hex: string }> = [
  { code: "§f", name: "白色", hex: "#ffffff" },
  { code: "§e", name: "黄色", hex: "#ffff55" },
  { code: "§6", name: "金色", hex: "#ffaa00" },
  { code: "§a", name: "亮绿", hex: "#55ff55" },
  { code: "§b", name: "天蓝", hex: "#55ffff" },
  { code: "§9", name: "蓝色", hex: "#5555ff" },
  { code: "§d", name: "粉紫", hex: "#ff55ff" },
  { code: "§5", name: "深紫", hex: "#aa00aa" },
  { code: "§c", name: "亮红", hex: "#ff5555" },
  { code: "§7", name: "灰色", hex: "#aaaaaa" },
  { code: "§l", name: "粗体", hex: "#d4d4d8" },
  { code: "§r", name: "重置", hex: "#94a3b8" },
];

export function stripMcText(input: unknown): string {
  const str = typeof input === "string" ? input : input == null ? "" : String(input);
  return str.replace(/§./g, "");
}

export function parseMcText(input: unknown, defaultColor = "#ffffff"): McTextRun[][] {
  const str = typeof input === "string" ? input : input == null ? "" : String(input);
  const lines = str.split("\n");
  let color = defaultColor;
  let bold = false;
  let italic = false;
  let underline = false;
  let strikethrough = false;

  return lines.map((line) => {
    const runs: McTextRun[] = [];
    let buffer = "";

    const flush = () => {
      if (buffer) {
        runs.push({ text: buffer, color, bold, italic, underline, strikethrough });
        buffer = "";
      }
    };

    for (let i = 0; i < line.length; i++) {
      if (line[i] === "§" && i + 1 < line.length) {
        const code = line[i + 1].toLowerCase();
        if (MC_COLORS[code]) {
          flush();
          color = MC_COLORS[code];
          bold = false;
          italic = false;
          underline = false;
          strikethrough = false;
          i++;
          continue;
        }
        if (code === "l") {
          flush();
          bold = true;
          i++;
          continue;
        }
        if (code === "o") {
          flush();
          italic = true;
          i++;
          continue;
        }
        if (code === "n") {
          flush();
          underline = true;
          i++;
          continue;
        }
        if (code === "m") {
          flush();
          strikethrough = true;
          i++;
          continue;
        }
        if (code === "r") {
          flush();
          color = defaultColor;
          bold = false;
          italic = false;
          underline = false;
          strikethrough = false;
          i++;
          continue;
        }
        if (code === "k") {
          i++;
          continue;
        }
      }
      buffer += line[i];
    }
    flush();
    return runs;
  });
}

export interface LayoutNode {
  node: AdvancementNode;
  depth: number;
  row: number;
  x: number;
  y: number;
}

export interface LayoutEdge {
  id: string;
  parentId: string;
  childId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  midX: number;
}

export interface TreeLayoutResult {
  nodes: LayoutNode[];
  edges: LayoutEdge[];
  width: number;
  height: number;
  byId: Record<string, LayoutNode>;
}

// Minecraft Java Edition uses 26x26 frames at 1x with 28px grid spacing.
// We render at 2x crisp pixel scale (52x52 frames, 32x32 icons) for comfortable web viewing.
export const NODE_SIZE = 52;
export const GRID_X = 76;
export const GRID_Y = 66;
export const PAD_X = 48;
export const PAD_Y = 48;

interface InternalTree {
  node: AdvancementNode;
  children: InternalTree[];
  depth: number;
  y: number;
  mod: number;
}

/**
 * Compact hierarchical left-to-right tree layout modeled after Minecraft's AdvancementTreeNode.
 * Guarantees zero node overlap and crisp right-angle parent-child branches.
 */
export function layoutAdvancementTree(
  tabNodes: AdvancementNode[],
  rootId: string,
): TreeLayoutResult {
  const map = new Map<string, AdvancementNode>();
  for (const n of tabNodes) map.set(n.id, n);

  const childrenMap = new Map<string, AdvancementNode[]>();
  const roots: AdvancementNode[] = [];

  for (const n of tabNodes) {
    if (n.parent && map.has(n.parent) && n.id !== rootId) {
      const list = childrenMap.get(n.parent) ?? [];
      list.push(n);
      childrenMap.set(n.parent, list);
    } else if (n.id === rootId) {
      roots.unshift(n);
    } else {
      roots.push(n);
    }
  }

  const visited = new Set<string>();
  const build = (n: AdvancementNode, depth: number): InternalTree => {
    visited.add(n.id);
    const kids = (childrenMap.get(n.id) ?? []).filter((c) => !visited.has(c.id));
    return {
      node: n,
      depth,
      y: 0,
      mod: 0,
      children: kids.map((c) => build(c, depth + 1)),
    };
  };

  const trees = roots.filter((r) => !visited.has(r.id)).map((r) => build(r, 0));

  // Contour-based Reingold-Tilford style vertical packing
  const getContours = (
    t: InternalTree,
    modSum: number,
    top: Map<number, number>,
    bottom: Map<number, number>,
  ) => {
    const absY = t.y + modSum;
    const prevTop = top.get(t.depth);
    if (prevTop === undefined || absY < prevTop) top.set(t.depth, absY);
    const prevBot = bottom.get(t.depth);
    if (prevBot === undefined || absY > prevBot) bottom.set(t.depth, absY);
    for (const c of t.children) {
      getContours(c, modSum + t.mod, top, bottom);
    }
  };

  const firstWalk = (t: InternalTree) => {
    if (t.children.length === 0) {
      t.y = 0;
      t.mod = 0;
      return;
    }

    for (const c of t.children) firstWalk(c);

    // Pack sibling subtrees sequentially using depth contours
    const placedBottom = new Map<number, number>();
    const placedTop = new Map<number, number>();
    t.children[0].y = 0;
    getContours(t.children[0], 0, placedTop, placedBottom);

    for (let i = 1; i < t.children.length; i++) {
      const child = t.children[i];
      const childTop = new Map<number, number>();
      const childBottom = new Map<number, number>();
      getContours(child, 0, childTop, childBottom);

      let shift = 1;
      for (const [d, cTop] of childTop.entries()) {
        const pBot = placedBottom.get(d);
        if (pBot !== undefined) {
          const needed = pBot + 1 - cTop;
          if (needed > shift) shift = needed;
        }
      }
      // Also ensure direct sibling is at least 1 row below previous sibling
      const prevSiblingY = t.children[i - 1].y;
      if (child.y + shift < prevSiblingY + 1) {
        shift = prevSiblingY + 1 - child.y;
      }

      child.y += shift;
      child.mod += shift;
      getContours(child, 0, placedTop, placedBottom);
    }

    const firstY = t.children[0].y;
    const lastY = t.children[t.children.length - 1].y;
    const mid = (firstY + lastY) / 2;
    t.y = mid;
    t.mod = 0;
  };

  const layoutNodes: LayoutNode[] = [];
  let forestOffsetY = 0;

  const secondWalk = (t: InternalTree, modSum: number) => {
    const row = t.y + modSum + forestOffsetY;
    layoutNodes.push({
      node: t.node,
      depth: t.depth,
      row,
      x: 0,
      y: 0,
    });
    for (const c of t.children) {
      secondWalk(c, modSum + t.mod);
    }
  };

  for (const tree of trees) {
    firstWalk(tree);
    const startIdx = layoutNodes.length;
    secondWalk(tree, 0);
    let minR = Infinity;
    let maxR = -Infinity;
    for (let i = startIdx; i < layoutNodes.length; i++) {
      if (layoutNodes[i].row < minR) minR = layoutNodes[i].row;
      if (layoutNodes[i].row > maxR) maxR = layoutNodes[i].row;
    }
    if (minR < forestOffsetY && isFinite(minR)) {
      const delta = forestOffsetY - minR;
      for (let i = startIdx; i < layoutNodes.length; i++) {
        layoutNodes[i].row += delta;
      }
      maxR += delta;
    }
    forestOffsetY = (isFinite(maxR) ? maxR : forestOffsetY) + 1.5;
  }

  let minRow = Infinity;
  let maxRow = 0;
  let maxDepth = 0;
  for (const ln of layoutNodes) {
    if (ln.row < minRow) minRow = ln.row;
    if (ln.row > maxRow) maxRow = ln.row;
    if (ln.depth > maxDepth) maxDepth = ln.depth;
  }
  if (!isFinite(minRow)) minRow = 0;

  const byId: Record<string, LayoutNode> = {};
  for (const ln of layoutNodes) {
    ln.row -= minRow;
    ln.x = PAD_X + ln.depth * GRID_X;
    ln.y = PAD_Y + ln.row * GRID_Y;
    byId[ln.node.id] = ln;
  }

  const edges: LayoutEdge[] = [];
  for (const ln of layoutNodes) {
    const pId = ln.node.parent;
    if (pId && byId[pId]) {
      const p = byId[pId];
      const x1 = p.x + NODE_SIZE / 2;
      const y1 = p.y + NODE_SIZE / 2;
      const x2 = ln.x + NODE_SIZE / 2;
      const y2 = ln.y + NODE_SIZE / 2;
      edges.push({
        id: `${pId}->${ln.node.id}`,
        parentId: pId,
        childId: ln.node.id,
        x1,
        y1,
        x2,
        y2,
        midX: x1 + (x2 - x1) * 0.5,
      });
    }
  }

  const width = Math.max(480, PAD_X * 2 + maxDepth * GRID_X + NODE_SIZE + 40);
  const height = Math.max(320, PAD_Y * 2 + (maxRow - minRow) * GRID_Y + NODE_SIZE + 40);

  return { nodes: layoutNodes, edges, width, height, byId };
}

export interface ToastConfig {
  frame: AdvancementFrame;
  header: string;
  headerColor: string;
  title: string;
  icon: string;
  scale: number;
  autoWidth: boolean;
}

export const FRAME_DEFAULTS: Record<AdvancementFrame, { label: string; header: string; headerColor: string }> = {
  task: { label: "任务 (Task)", header: "已达成进度！", headerColor: "#ffff00" },
  goal: { label: "目标 (Goal)", header: "已达成目标！", headerColor: "#ffff00" },
  challenge: { label: "挑战 (Challenge)", header: "已完成挑战！", headerColor: "#ff55ff" },
};

/**
 * Renders a crisp pixel-accurate Minecraft Java Edition advancement toast notification onto a Canvas.
 */
export function renderToastToCanvas(
  canvas: HTMLCanvasElement,
  cfg: ToastConfig,
  iconImg: HTMLImageElement | null,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const s = Math.max(1, Math.min(4, Math.round(cfg.scale || 2)));
  const logicalH = 32;
  const fontFamily = '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Minecraft", monospace';
  const fontSizePx = 8 * s;

  // Measure text to support auto-width mode
  ctx.font = `bold ${fontSizePx}px ${fontFamily}`;
  const headerRuns = parseMcText(cfg.header, cfg.headerColor)[0] ?? [];
  const titleRuns = parseMcText(cfg.title, "#ffffff")[0] ?? [];

  const measureRuns = (runs: McTextRun[]) => {
    let w = 0;
    for (const run of runs) {
      ctx.font = `${run.italic ? "italic " : ""}${run.bold ? "bold " : ""}${fontSizePx}px ${fontFamily}`;
      w += ctx.measureText(run.text).width;
    }
    return w;
  };

  const maxTextLogicalW = Math.ceil(Math.max(measureRuns(headerRuns), measureRuns(titleRuns)) / s);
  const logicalW = cfg.autoWidth ? Math.max(160, Math.min(340, 30 + maxTextLogicalW + 10)) : 160;

  canvas.width = logicalW * s;
  canvas.height = logicalH * s;
  ctx.imageSmoothingEnabled = false;

  const fillLogical = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(x * s, y * s, w * s, h * s);
  };

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Authentic Minecraft advancement toast 9-slice frame (160x32 logical pixels)
  // Outer black border (rounded 1px corners)
  fillLogical(2, 0, logicalW - 4, 1, "#000000");
  fillLogical(2, logicalH - 1, logicalW - 4, 1, "#000000");
  fillLogical(0, 2, 1, logicalH - 4, "#000000");
  fillLogical(logicalW - 1, 2, 1, logicalH - 4, "#000000");
  fillLogical(1, 1, 1, 1, "#000000");
  fillLogical(logicalW - 2, 1, 1, 1, "#000000");
  fillLogical(1, logicalH - 2, 1, 1, "#000000");
  fillLogical(logicalW - 2, logicalH - 2, 1, 1, "#000000");

  // Main dark interior fill
  fillLogical(2, 1, logicalW - 4, logicalH - 2, "#212121");
  fillLogical(1, 2, logicalW - 2, logicalH - 4, "#212121");

  // Inner subtle bevel border (#555555)
  fillLogical(3, 1, logicalW - 6, 1, "#555555");
  fillLogical(3, logicalH - 2, logicalW - 6, 1, "#555555");
  fillLogical(1, 3, 1, logicalH - 6, "#555555");
  fillLogical(logicalW - 2, 3, 1, logicalH - 6, "#555555");
  fillLogical(2, 2, 1, 1, "#555555");
  fillLogical(logicalW - 3, 2, 1, 1, "#555555");
  fillLogical(2, logicalH - 3, 1, 1, "#555555");
  fillLogical(logicalW - 3, logicalH - 3, 1, 1, "#555555");

  // Subtle dark inner border (#191919)
  fillLogical(3, 2, logicalW - 6, 1, "#191919");
  fillLogical(3, logicalH - 3, logicalW - 6, 1, "#191919");
  fillLogical(2, 3, 1, logicalH - 6, "#191919");
  fillLogical(logicalW - 3, 3, 1, logicalH - 6, "#191919");

  // Draw item icon at (8, 8) -> 16x16 logical px
  if (iconImg && iconImg.complete && iconImg.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(iconImg, 8 * s, 8 * s, 16 * s, 16 * s);
  } else {
    fillLogical(9, 9, 14, 14, "#3a3a3a");
  }

  // Draw clipped text area
  ctx.save();
  ctx.beginPath();
  ctx.rect(29 * s, 3 * s, (logicalW - 34) * s, (logicalH - 6) * s);
  ctx.clip();

  const drawRuns = (runs: McTextRun[], startX: number, baselineY: number) => {
    let curX = startX * s;
    const py = baselineY * s;
    ctx.textBaseline = "top";
    for (const run of runs) {
      ctx.font = `${run.italic ? "italic " : ""}${run.bold ? "bold " : ""}${fontSizePx}px ${fontFamily}`;
      // Minecraft drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
      ctx.fillText(run.text, curX + s, py + s);
      ctx.fillStyle = run.color;
      ctx.fillText(run.text, curX, py);
      const w = ctx.measureText(run.text).width;
      if (run.underline) {
        ctx.fillRect(curX, py + fontSizePx + Math.max(1, s * 0.4), w, Math.max(1, s * 0.6));
      }
      if (run.strikethrough) {
        ctx.fillRect(curX, py + fontSizePx * 0.5, w, Math.max(1, s * 0.6));
      }
      curX += w;
    }
  };

  drawRuns(headerRuns, 30, 6);
  drawRuns(titleRuns, 30, 17);
  ctx.restore();
}
