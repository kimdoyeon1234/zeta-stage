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
    fields: [["name", "이름"], ["epithet", "수식어 (선택, 예: 북부의 겨울)"], ["image", "사진 (선택)", "image"], ["desc", "한두 줄 설명 (선택)", "area"],
      ["rumor", "남들이 하는 말 (선택)"], ["info", "정보 (한 줄에 하나, 라벨: 값)", "area"], ["secret", "숨긴 이야기 (선택, 독자가 눌러야 보여요)", "area"]],
    md: (b, t) => [
      `### ${ZSC.studio.mark(t)}${b.name}${b.epithet ? " — " + b.epithet : ""}`,
      ZSC.studio.imageMd(b.image, b.name),
      b.desc || "",
      b.rumor ? `> "${String(b.rumor).replace(/^["“]|["”]$/g, "")}"` : "",
      ZSC.studio.lines(ZSC.studio.pairs(b.info).map(([k, v]) => `◇ ${ZSC.studio.labelText(k, t)} ┊ ${v}`)),
      b.secret ? ZSC.studio.lines(["🔒 **숨긴 이야기**", ...ZSC.studio.splitLines(b.secret)]) : "",
    ],
  },
  hook: {
    name: "첫 장면 (훅)",
    // 실제 소개글들이 맨 앞에 두는 짧은 줄 몇 개와 결정적인 대사 한 줄
    fields: [["lines", "짧은 줄 3~6개 (한 줄에 하나)", "area"], ["quote", "대사 한 줄 (선택)"]],
    md: (b) => [ZSC.studio.lines(ZSC.studio.splitLines(b.lines)), b.quote ? `**"${String(b.quote).replace(/^["“]|["”]$/g, "")}"**` : ""],
  },
  rules: {
    name: "세계 규칙",
    fields: [["title", "소제목 (예: 제국 혼인법, 관리 규정)"], ["items", "규칙 (한 줄에 하나)", "area"]],
    md: (b, t) => [`## ${ZSC.studio.mark(t)}${b.title || "세계 규칙"}`, ZSC.studio.splitLines(b.items).map((x) => `* ${x}`).join("\n")],
  },
  ranks: {
    name: "서열 · 등급",
    fields: [["title", "이름 (예: 서열, 등급)"], ["items", "높은 것부터 한 줄에 하나 (라벨: 설명도 돼요)", "area"], ["mine", "강조할 칸 (예: 대공, S)"]],
    md: (b) => {
      const items = ZSC.studio.splitLines(b.items).map((x) => (ZSC.studio.isMine(x.split(/[:：]/)[0].trim(), b.mine) ? `**${x}**` : x));
      return [`:: ${b.title || "서열"} :: ${items.join(" > ")}`];
    },
  },
  secret: {
    name: "기밀 (눌러서 보기)",
    fields: [["title", "제목 (예: 관리국 메모 · 기밀)"], ["text", "숨겨 둘 내용", "area"]],
    md: (b) => [ZSC.studio.lines([`🔒 **${b.title || "기밀"}**`, ...ZSC.studio.splitLines(b.text)])],
  },
  question: {
    name: "떡밥 질문",
    fields: [["text", "풀리지 않은 질문 한 줄"]],
    md: (b) => [b.text ? `❓ ${b.text}` : ""],
  },
  timetable: {
    name: "시간표",
    fields: [["title", "제목 (예: 겹치는 수업)"], ["rows", "한 줄에 하나: 요일 시간 수업 · 메모 (예: 화 10:30 마케팅원론 · 같은 조)", "area"]],
    md: (b) => [`📅 **${b.title || "시간표"}**`, ZSC.studio.splitLines(b.rows).map((x) => `- ${x}`).join("\n")],
  },
  timeline: {
    name: "타임라인",
    fields: [["title", "제목 (예: 그날 밤)"], ["rows", "한 줄에 하나: 시간 일어난 일 (예: 23:40 편의점에서 맥주 계산)", "area"]],
    md: (b) => [`🕰 **${b.title || "타임라인"}**`, ZSC.studio.splitLines(b.rows).map((x) => `- ${x}`).join("\n")],
  },
  chat: {
    name: "메신저 대화",
    fields: [["title", "대화방 이름 (예: # 마케팅2팀)"], ["rows", "한 줄에 하나: 시간 이름: 메시지 (예: 09:02 팀장 권도하: 신입 옵니다)", "area"]],
    md: (b) => [ZSC.studio.lines([`💬 **${b.title || "대화"}**`, ...ZSC.studio.splitLines(b.rows)])],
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
    name: "사진",
    // 내 컴퓨터의 사진을 올리거나 이미지 주소를 붙여 넣는다.
    // 올린 사진은 미리보기와 디자인에서 바로 보이고, 제타 마크다운에는 인터넷 주소(https)인 사진만 들어간다.
    fields: [["url", "사진", "image"], ["caption", "설명 (선택)"]],
    md: (b) => [ZSC.studio.imageMd(b.url, b.caption)],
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

  // 인터넷 주소인 사진만 마크다운에 넣는다. 내 컴퓨터에서 올린 사진(data:)은 제타 글자 수를 넘기므로 넣지 않는다.
  imageMd(url, alt) { return /^https?:\/\//.test(url || "") ? `![${String(alt || "").replace(/[\[\]]/g, "")}](${url})` : ""; },
  isLocalImage(url) { return /^data:image\//.test(url || ""); },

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
    const images = (md.match(/!\[[^\]]*\]\([^)]+\)/g) || []).length
      + (blocks || []).filter((b) => ZSC.studio.isLocalImage(b.type === "image" ? b.url : b.image)).length;
    if (chars > ZSC.studio.LIMITS.chars) warnings.push(`글자 수가 ${chars.toLocaleString()}자예요. 제타 소개글은 1만 자까지예요.`);
    if (images > ZSC.studio.LIMITS.images) warnings.push(`이미지가 ${images}장이에요. 제타 소개글은 5장까지예요.`);
    if (/^\s*\|.*\|\s*$/m.test(md) && /^\s*\|?\s*:?-{3,}/m.test(md)) warnings.push("표 문법은 제타에서 지원되는지 확인되지 않았어요. 그대로 보일 수 있어요.");
    if (/<[a-z][^>]*>/i.test(md)) warnings.push("HTML 태그는 제타 소개글에서 글자 그대로 보여요.");
    const local = (blocks || []).filter((b) => ZSC.studio.isLocalImage(b.type === "image" ? b.url : b.image)).length;
    if (local) warnings.push(`내 컴퓨터에서 올린 사진 ${local}장은 디자인에만 보여요. 일반 독자에게도 보이려면 소개글에 넣을 때 제타 이미지로 함께 올려요.`);
    return { chars, images, warnings };
  },
});
