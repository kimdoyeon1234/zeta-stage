// [Creator Studio] 미리보기 렌더러
// 제타 소개글에서 확인된 문법(제목, 굵게, 기울임, 취소선, 코드, 인용, 구분선, 목록, 이미지)만 그린다.
// 확인되지 않은 문법은 일부러 그리지 않아, 미리보기에서 되는데 제타에서 깨지는 일을 줄인다.

ZSC.studio.renderMarkdown = (md) => {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const inline = (s) => esc(s)
    .replace(/!\[([^\]]*)\]\((https:\/\/[^)\s]+)\)/g, '<img alt="$1" src="$2">')
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/~~([^~]+)~~/g, "<del>$1</del>")
    .replace(/ {2}$/gm, "")
    .replace(/\n/g, "<br>");

  const html = [];
  const blocks = String(md || "").replace(/\r/g, "").split(/\n{2,}/);
  for (const raw of blocks) {
    const block = raw.replace(/^\n+|\n+$/g, "");
    if (!block.trim()) continue;
    const heading = block.match(/^(#{1,3})\s+(.*)$/);
    if (heading && !block.includes("\n")) {
      html.push(`<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`);
    } else if (/^(\*\s*){3,}$|^(-\s*){3,}$/.test(block.trim())) {
      html.push("<hr>");
    } else if (block.split("\n").every((l) => /^>/.test(l))) {
      html.push(`<blockquote>${inline(block.split("\n").map((l) => l.replace(/^>\s?/, "")).join("\n"))}</blockquote>`);
    } else if (block.split("\n").every((l) => /^\s*[-*]\s+/.test(l))) {
      html.push(`<ul>${block.split("\n").map((l) => `<li>${inline(l.replace(/^\s*[-*]\s+/, ""))}</li>`).join("")}</ul>`);
    } else if (block.split("\n").every((l) => /^\s*\d+\.\s+/.test(l))) {
      html.push(`<ol>${block.split("\n").map((l) => `<li>${inline(l.replace(/^\s*\d+\.\s+/, ""))}</li>`).join("")}</ol>`);
    } else {
      html.push(`<p>${inline(block)}</p>`);
    }
  }
  return html.join("");
};
