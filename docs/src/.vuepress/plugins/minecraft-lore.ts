import type { PluginObject } from "vuepress";

const formats: Readonly<Record<string, string>> = {
  l: "bold",
  m: "strikethrough",
  n: "underline",
  o: "italic",
};

// Only allow fixed link props in books. Treat other markup as literal text.
function renderStoryText(text: string, escapeHtml: (text: string) => string): string {
  const literal = (value: string) => value.includes("{{")
    ? `<span v-pre>${escapeHtml(value)}</span>`
    : escapeHtml(value);
  const links = /<(McMapLink loc-id|McGuideLink npc|McGuideLink item|McGuideLink mob)="([^"<>\n]+)">([^<>\n]+)<\/(McMapLink|McGuideLink)>/g;
  let output = "";
  let offset = 0;
  for (const match of text.matchAll(links)) {
    if (!match[1].startsWith(match[4] + " ")) continue;
    output += literal(text.slice(offset, match.index));
    output += `<${match[1]}="${escapeHtml(match[2])}" label="${escapeHtml(match[3])}" />`;
    offset = match.index + match[0].length;
  }
  return output + literal(text.slice(offset));
}

function renderLine(line: string, escapeHtml: (text: string) => string): string {
  let color = "";
  const styles = new Set<string>();
  let output = "";
  let offset = 0;

  const renderText = (text: string): string => {
    if (!text) return "";

    const classes = [...styles].map((style) => `minecraft-lore--${style}`);
    if (color) classes.unshift(`minecraft-lore--color-${color}`);

    return classes.length
      ? `<span class="${classes.join(" ")}">${escapeHtml(text)}</span>`
      : escapeHtml(text);
  };

  for (const match of line.matchAll(/§([0-9a-fk-or])/gi)) {
    output += renderText(line.slice(offset, match.index));
    offset = match.index + match[0].length;
    const code = match[1].toLowerCase();

    if (code === "r" || /^[0-9a-f]$/.test(code)) {
      color = code === "r" || code === "0" || code === "f" ? "" : code;
      styles.clear();
    } else if (formats[code]) {
      styles.add(formats[code]);
    }
    // §k scrambles letters in the game. Keep the original text legible here.
  }

  return output + renderText(line.slice(offset));
}

export default {
  name: "panling-minecraft-lore",
  extendsMarkdown(md) {
    const renderFence = md.renderer.rules.fence!;

    md.renderer.rules.fence = (tokens, index, options, env, renderer) => {
      const token = tokens[index];
      const info = token.info.trim();
      const page = /^story-page(?: (\d+))?$/.exec(info);
      if (!page && info !== "minecraft-lore") {
        return renderFence(tokens, index, options, env, renderer);
      }

      const lines = token.content.replace(/\n$/, "").split("\n");
      const renderText = page
        ? (text: string) => renderStoryText(text, md.utils.escapeHtml)
        : md.utils.escapeHtml;
      const content = lines.map((line) => renderLine(line, renderText));
      if (page) {
        const marker = page[1] ? `<div class="pl-book-number">第 ${page[1]} 页</div>` : "";
        const body = content.join("\n").split(/\n{2,}/)
          .map((part) => `<p>${part.replaceAll("\n", "<br>")}</p>`).join("");
        return `<div class="pl-book-page">${marker}${body}</div>\n`;
      }
      return `<div v-pre class="minecraft-lore">${content.join("<br>")}</div>\n`;
    };
  },
} satisfies PluginObject;
