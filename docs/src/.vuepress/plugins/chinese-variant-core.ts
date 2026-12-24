import type { ZhTwOverrides } from "../data/zhTwOverrides.ts";

export type LanguagePreference = "auto" | "zh-CN" | "zh-TW";
export type ResolvedChineseVariant = "zh-CN" | "zh-TW";

const HAN_RE = /[\u3400-\u9fff\uf900-\ufaff]/;
const HANS_LOCALE_RE = /^zh(?:-[a-z0-9]+)*-hans(?:-|$)/;
const TRADITIONAL_LOCALE_RE = /^zh(?:-[a-z0-9]+)*-(?:hant|tw|hk|mo)(?:-|$)/;

/**
 * 根据浏览器首选语言列表判断偏好的中文简繁变体：
 * - 按优先级取第一个中文语言标签；
 * - 明确指定 Hans 时判定为简体（zh-CN）；
 * - 含 Hant / TW / HK / MO 子标签判定为繁体（zh-TW）；
 * - 其余中文（zh、zh-CN、zh-SG 等）或无中文标签时回退为简体（zh-CN）。
 */
export function detectBrowserChineseVariant(
  languages?: readonly string[],
): ResolvedChineseVariant {
  const list =
    languages ??
    (typeof navigator !== "undefined"
      ? (navigator.languages?.length ? navigator.languages : [navigator.language])
      : []);

  for (const raw of list) {
    if (!raw) continue;
    const tag = raw.trim().toLowerCase().replaceAll("_", "-");
    if (tag === "zh" || tag.startsWith("zh-")) {
      if (HANS_LOCALE_RE.test(tag)) return "zh-CN";
      return TRADITIONAL_LOCALE_RE.test(tag) ? "zh-TW" : "zh-CN";
    }
  }
  return "zh-CN";
}

export function resolveLanguagePreference(
  preference: LanguagePreference,
  languages?: readonly string[],
): ResolvedChineseVariant {
  if (preference === "zh-TW" || preference === "zh-CN") return preference;
  return detectBrowserChineseVariant(languages);
}

interface TrieNode {
  children: Map<string, TrieNode>;
  value?: string;
}

function buildPhraseTrie(phrases: readonly (readonly [string, string])[]): TrieNode | null {
  if (!phrases.length) return null;
  const root: TrieNode = { children: new Map() };
  let count = 0;
  for (const [source, target] of phrases) {
    if (!source || source === target) continue;
    let node = root;
    for (const ch of source) {
      let next = node.children.get(ch);
      if (!next) {
        next = { children: new Map() };
        node.children.set(ch, next);
      }
      node = next;
    }
    node.value = target;
    count++;
  }
  return count > 0 ? root : null;
}

/**
 * 组合「数据包繁体优先词典」与「基础本地简繁转换器」：
 * 1. 无汉字时直接原样返回，避免不必要的扫描。
 * 2. 去掉首尾空白后若命中 `overrides.exact`，保留首尾空白直接返回数据包繁体原文。
 * 3. 若配置了 `overrides.phrases`，使用最长前缀匹配优先应用数据包繁体，仅对未命中片段调用 `baseConvert`。
 * 4. 其余文本直接调用 `baseConvert`。
 */
export function createTextConverter(
  baseConvert: (text: string) => string,
  overrides: ZhTwOverrides = { exact: {}, phrases: [] },
): (text: string) => string {
  const exactMap = overrides.exact ?? {};
  const hasExact = Object.keys(exactMap).length > 0;
  const trie = buildPhraseTrie(overrides.phrases ?? []);

  return (text: string): string => {
    if (!text || !HAN_RE.test(text)) return text;

    if (hasExact) {
      const trimmed = text.trim();
      if (trimmed && Object.prototype.hasOwnProperty.call(exactMap, trimmed)) {
        const leading = text.slice(0, text.indexOf(trimmed));
        const trailing = text.slice(leading.length + trimmed.length);
        return leading + exactMap[trimmed] + trailing;
      }
    }

    if (!trie) return baseConvert(text);

    // 按码点切分以兼容代理对（扩展区汉字 / Emoji）。
    const chars = Array.from(text);
    const parts: string[] = [];
    let plainStart = 0;
    let i = 0;

    while (i < chars.length) {
      let node: TrieNode | undefined = trie;
      let matchEnd = -1;
      let matchValue: string | undefined;

      for (let j = i; j < chars.length; j++) {
        node = node.children.get(chars[j]);
        if (!node) break;
        if (node.value !== undefined) {
          matchEnd = j + 1;
          matchValue = node.value;
        }
      }

      if (matchEnd !== -1 && matchValue !== undefined) {
        if (i > plainStart) {
          parts.push(baseConvert(chars.slice(plainStart, i).join("")));
        }
        parts.push(matchValue);
        i = matchEnd;
        plainStart = i;
      } else {
        i++;
      }
    }

    if (plainStart < chars.length) {
      parts.push(baseConvert(chars.slice(plainStart).join("")));
    }

    return parts.join("");
  };
}
