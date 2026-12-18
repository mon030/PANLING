import { useAdvancedTips } from "../preferences.js";

// 自动生成的掉落和交易数据中，未关联图鉴的原版物品会回退到英文标识。
const vanilla: Record<string, string> = {
  cooked_mutton: "熟羊肉",
  black_wool: "黑色羊毛",
  white_wool: "白色羊毛",
};

export function useItemName() {
  const advanced = useAdvancedTips();
  return (name: string) => {
    const label = vanilla[name];
    return label ? label + (advanced.value ? `（${name}）` : "") : name;
  };
}
