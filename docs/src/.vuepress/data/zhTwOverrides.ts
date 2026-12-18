/**
 * 数据包繁体中文优先词典。
 *
 * - `exact`: 整段/整条文本精确匹配，命中时直接采用数据包中的繁体原文（不经 OpenCC 二次改写）。
 * - `phrases`: 词组/专有名词优先映射，按最长匹配优先替换为数据包繁体，其余未命中片段走 OpenCC 转换。
 *
 * 当前仓库 `assets/*\/lang/zh_tw.json` 与 `zh_cn.json` 内容一致（均为简体），故默认留空。
 * 后续若放入真正的繁体资源包，运行 `python docs/scripts/generate-zh-tw-dict.py [--assets <目录>]`
 * 即可自动生成并刷新本文件。
 */
export interface ZhTwOverrides {
  exact: Record<string, string>;
  phrases: readonly (readonly [string, string])[];
}

export const ZH_TW_OVERRIDES: ZhTwOverrides = {
  exact: {},
  phrases: [],
};
