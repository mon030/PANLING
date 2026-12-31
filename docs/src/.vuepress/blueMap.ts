export const mapViews = {
  perspective: "透视",
  flat: "正交俯视",
  free: "自由飞行",
};
export type MapView = keyof typeof mapViews;

export function firstMapCoords(coords: string): string[] | undefined {
  // 多个地点按攻略中的顺序取第一处。
  const parts = coords.split("/", 1)[0].trim().split(/\s+/);
  if (parts.length !== 3 || !parts.every(part => /^-?\d+(?:\.\d+)?$/.test(part) && Number.isFinite(Number(part)))) return;
  return parts;
}

export function blueMapUrl(coords: string, view: MapView): string | undefined {
  const parts = firstMapCoords(coords);
  if (!parts) return;
  const [x, y, z] = parts.map(Number);
  // 自由飞行使用相机位置，另外两种模式使用视线中心。
  const height = view === "free" ? y + 2 : y;
  const camera = {
    perspective: "120:0:0.5:0:0:perspective",
    flat: "120:0:0:0:1:flat",
    free: "0:0:1.57:0:0:free",
  };
  return `https://map.panling.link/#world:${x}:${height}:${z}:${camera[view]}`;
}
