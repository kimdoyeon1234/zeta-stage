// [Creator Studio] 블록 정의와 마크다운 변환
// 소개글은 "블록 목록 + 디자인 토큰" 하나의 상태로 관리하고, 마크다운은 그 결과물로만 만든다.
// (블록이 원본, 마크다운은 출력: 양방향 변환에서 생기는 내용 깨짐을 막기 위해)

window.ZSC = window.ZSC || {};
ZSC.studio = ZSC.studio || {};

ZSC.studio.LIMITS = { chars: 10000, images: 5 };

// 디자인 토큰: 작가들이 소개글에서 손으로 반복하던 꾸밈 요소를 선택지로 만든 것
ZSC.studio.TOKENS = {
  titleMark: { label: "제목 기호", options: ["✦", "◆", "❖", "☾", "♱", ""] },
  divider: { label: "구분선", options: ["━━━━━━━━━━", "─── ✦ ───", "·  ·  ·  ·  ·", "***"] },
  emphasis: { label: "이름 강조", options: [["bold", "굵게"], ["bracket", "「괄호」"], ["plain", "그대로"]] },
  label: { label: "라벨 언어", options: [["ko", "한국어"], ["en", "영어"], ["both", "영어 · 한국어"]] },
};

ZSC.studio.defaultTokens = () => ({ titleMark: "✦", divider: "━━━━━━━━━━", emphasis: "bold", label: "ko" });

// 인물 카드 라벨의 영어 표기. 없는 라벨은 그대로 쓴다.
ZSC.studio.LABEL_EN = {
  "나이": "AGE", "키": "HEIGHT", "성별": "GENDER", "직업": "JOB", "소속": "BELONG", "외모": "LOOK",
  "성격": "PERSONALITY", "말투": "TONE", "좋아하는 것": "LIKE", "싫어하는 것": "DISLIKE",
  "특징": "TRAIT", "능력": "ABILITY", "신체": "PHYSIQUE", "관계": "RELATION",
};

// 블록 종류. fields는 편집 화면에 보일 입력칸, md는 마크다운 변환 함수.
ZSC.studio.BLOCKS = {
  title: {
    name: "제목",
    fields: [["text", "작품 제목"], ["sub", "부제 (선택)"]],
    md: (b, t) => [`# ${ZSC.studio.wrapMark(b.text, t)}`, b.sub ? `*${b.sub}*` : ""],
  },
  tagline: {
    name: "한 줄 소개",
    fields: [["text", "한 줄 소개", "area"]],
    md: (b) => [ZSC.studio.quote(b.text)],
  },
  tags: {
    name: "해시태그",
    fields: [["text", "#태그 #태그 처럼 띄어 써요"]],
    md: (b) => [ZSC.studio.parseTags(b.text).map((t) => "#" + t).join(" ")],
  },
  heading: {
    name: "소제목",
    fields: [["text", "소제목"]],
    md: (b, t) => [`## ${ZSC.studio.mark(t)}${b.text}`],
  },
  character: {
    name: "인물 카드",
    fields: [["name", "이름"], ["desc", "한두 줄 설명 (선택)", "area"], ["info", "정보 (한 줄에 하나, 라벨: 값)", "area"]],
    md: (b, t) => [
      `### ${ZSC.studio.mark(t)}${b.name}`,
      b.desc || "",
      ZSC.studio.lines(ZSC.studio.pairs(b.info).map(([k, v]) => `◇ ${ZSC.studio.labelText(k, t)} ┊ ${v}`)),
    ],
  },
  relation: {
    name: "관계",
    fields: [["rows", "한 줄에 하나, 이름 - 관계 - 이름", "area"]],
    md: (b, t) => [ZSC.studio.lines(ZSC.studio.splitLines(b.rows).map((line) => {
      const parts = line.split(/\s+-\s+/);
      if (parts.length < 3) return line;
      return `${ZSC.studio.name(parts[0], t)} ━ ${parts.slice(1, -1).join(" - ")} ━ ${ZSC.studio.name(parts[parts.length - 1], t)}`;
    }))],
  },
  text: {
    name: "글 (세계관·배경 등)",
    fields: [["title", "소제목 (선택)"], ["text", "내용", "area"]],
    md: (b, t) => [b.title ? `## ${ZSC.studio.mark(t)}${b.title}` : "", b.text || ""],
  },
  start: {
    name: "시작 상황",
    fields: [["text", "첫 장면", "area"]],
    md: (b, t) => [`## ${ZSC.studio.mark(t)}시작 상황`, ZSC.studio.quote(b.text)],
  },
  notice: {
    name: "주의사항",
    fields: [["items", "한 줄에 하나", "area"]],
    md: (b, t) => [`## ${ZSC.studio.mark(t)}주의사항`, ZSC.studio.splitLines(b.items).map((x) => `- ${x}`).join("\n")],
  },
  divider: {
    name: "구분선",
    fields: [],
    md: (b, t) => [t.divider],
  },
  image: {
    name: "이미지",
    // 제타는 소개글 이미지를 본문과 따로 업로드해 저장한다. 여기서는 위치만 표시하고, 주소를 적은 경우에만 마크다운으로 넣는다.
    fields: [["url", "이미지 주소 (비우면 넣은 뒤 제타의 이미지 추가로 올려 주세요)"]],
    md: (b) => [b.url ? `![](${b.url})` : ""],
  },
  free: {
    name: "자유 마크다운",
    fields: [["text", "마크다운을 그대로 적어요", "area"]],
    md: (b) => [b.text || ""],
  },
};

Object.assign(ZSC.studio, {
  mark(t) { return t.titleMark ? t.titleMark + " " : ""; },
  wrapMark(text, t) { return t.titleMark ? `${t.titleMark} ${text} ${t.titleMark}` : text; },
  name(text, t) {
    if (t.emphasis === "bold") return `**${text}**`;
    if (t.emphasis === "bracket") return `「${text}」`;
    return text;
  },
  labelText(key, t) {
    const en = ZSC.studio.LABEL_EN[key] || key.toUpperCase();
    if (t.label === "en") return en;
    if (t.label === "both") return en === key ? key : `${en} · ${key}`;
    return key;
  },
  splitLines(text) { return String(text || "").split("\n").map((x) => x.trim()).filter(Boolean); },
  // 줄마다 끝에 공백 두 칸을 붙여, 마크다운에서 줄바꿈이 합쳐지지 않게 한다.
  lines(list) { return list.join("  \n"); },
  quote(text) { return ZSC.studio.splitLines(text).map((x) => `> ${x}`).join("\n>\n"); },
  pairs(text) {
    return ZSC.studio.splitLines(text).map((line) => {
      const i = line.search(/[:：]/);
      return i < 0 ? [line, ""] : [line.slice(0, i).trim(), line.slice(i + 1).trim()];
    });
  },

  newBlock(type, data) { return Object.assign({ id: Math.random().toString(36).slice(2, 9), type }, data || {}); },

  // 블록 + 토큰 → 제타 소개글 마크다운
  serialize(blocks, tokens) {
    const t = Object.assign(ZSC.studio.defaultTokens(), tokens);
    return blocks
      .map((b) => {
        const def = ZSC.studio.BLOCKS[b.type];
        return def ? def.md(b, t).filter((part) => part && part.trim()).join("\n\n") : "";
      })
      .filter(Boolean)
      .join("\n\n");
  },

  // 제타 제한(1만 자, 이미지 5장)과 제타에서 확인되지 않은 문법을 검사한다.
  check(md, blocks) {
    const warnings = [];
    const chars = md.length;
    const images = (md.match(/!\[[^\]]*\]\([^)]+\)/g) || []).length;
    if (chars > ZSC.studio.LIMITS.chars) warnings.push(`글자 수가 ${chars.toLocaleString()}자예요. 제타 소개글은 1만 자까지예요.`);
    if (images > ZSC.studio.LIMITS.images) warnings.push(`이미지가 ${images}장이에요. 제타 소개글은 5장까지예요.`);
    if (/^\s*\|.*\|\s*$/m.test(md) && /^\s*\|?\s*:?-{3,}/m.test(md)) warnings.push("표 문법은 제타에서 지원되는지 확인되지 않았어요. 그대로 보일 수 있어요.");
    if (/<[a-z][^>]*>/i.test(md)) warnings.push("HTML 태그는 제타 소개글에서 글자 그대로 보여요.");
    const emptyImages = (blocks || []).filter((b) => b.type === "image" && !b.url).length;
    if (emptyImages) warnings.push(`주소가 빈 이미지 자리 ${emptyImages}개는 넣은 뒤 제타 편집기에서 직접 추가해 주세요.`);
    return { chars, images, warnings };
  },
});
