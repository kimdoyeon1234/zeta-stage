// [Creator Studio] 장르별 기본 템플릿
// 템플릿은 "어떤 블록을 어떤 순서로"와 "기본 꾸밈(토큰)"만 정한다. 실행 코드가 없는 순수 데이터라 공유해도 안전하다.
// 장르마다 독자가 먼저 알고 싶은 정보가 달라 블록 구성을 다르게 했다.

ZSC.studio.TEMPLATES = [
  {
    id: "romance",
    name: "로맨스",
    hint: "관계와 첫 장면이 먼저 보이게",
    tokens: { titleMark: "❖", divider: "─── ✦ ───", emphasis: "bold", label: "ko" },
    blocks: [
      ["title", { text: "작품 제목", sub: "당신만 기억하는 그 밤의 약속" }],
      ["tagline", { text: "십 년 만에 돌아온 소꿉친구가, 이번엔 나를 모른 척한다." }],
      ["divider"],
      ["heading", { text: "등장인물" }],
      ["character", { name: "차서윤", desc: "말수는 적지만 약속은 꼭 지키는 사람.", info: "나이: 27\n직업: 건축가\n성격: 무뚝뚝함, 다정함을 숨김\n좋아하는 것: 비 오는 날의 창가" }],
      ["relation", { rows: "차서윤 - 소꿉친구 - 나" }],
      ["divider"],
      ["start", { text: "비가 쏟아지던 퇴근길, 같은 우산 아래로 그가 들어왔다." }],
      ["notice", { items: "느린 전개를 좋아하는 분께 추천해요" }],
    ],
  },
  {
    id: "fantasy",
    name: "판타지",
    hint: "세계관 설명을 인물보다 앞에",
    tokens: { titleMark: "♱", divider: "━━━━━━━━━━", emphasis: "bracket", label: "both" },
    blocks: [
      ["title", { text: "작품 제목", sub: "검과 마법의 대륙, 에르시아" }],
      ["tagline", { text: "멸망한 왕국의 마지막 기사가, 적국의 성녀를 호위하게 되었다." }],
      ["text", { title: "세계관", text: "다섯 왕국이 마력석을 두고 다투는 대륙. 백 년 전 대마법사의 저주 이후, 마법은 피를 대가로만 쓸 수 있다." }],
      ["divider"],
      ["heading", { text: "등장인물" }],
      ["character", { name: "레온", desc: "", info: "나이: 24\n소속: 몰락한 아르덴 왕국 기사단\n능력: 마력을 끊어내는 검술\n성격: 냉정함, 맹세에 집착함" }],
      ["relation", { rows: "레온 - 호위 대상 - 성녀 세라" }],
      ["divider"],
      ["start", { text: "국경의 눈보라 속, 성녀의 마차가 습격당했다." }],
    ],
  },
  {
    id: "school",
    name: "학원",
    hint: "인물 소개를 가볍고 빠르게",
    tokens: { titleMark: "✦", divider: "·  ·  ·  ·  ·", emphasis: "bold", label: "ko" },
    blocks: [
      ["title", { text: "작품 제목", sub: "" }],
      ["tagline", { text: "전학 첫날, 학생회장이 내 비밀을 알고 있었다." }],
      ["heading", { text: "등장인물" }],
      ["character", { name: "한유진", desc: "전교 1등, 학생회장, 그리고 고양이 사진 수집가.", info: "학년: 2학년 3반\n키: 168cm\n성격: 도도함, 의외로 허당" }],
      ["character", { name: "강도윤", desc: "", info: "학년: 2학년 3반\n특징: 늘 지각, 농구부 에이스" }],
      ["relation", { rows: "한유진 - 앙숙 - 강도윤" }],
      ["divider"],
      ["start", { text: "교무실 앞에서 학생회장과 정면으로 부딪쳤다." }],
    ],
  },
  {
    id: "mystery",
    name: "추리",
    hint: "사건 개요와 단서 규칙을 먼저",
    tokens: { titleMark: "◆", divider: "━━━━━━━━━━", emphasis: "bracket", label: "en" },
    blocks: [
      ["title", { text: "작품 제목", sub: "case file no.07" }],
      ["text", { title: "사건 개요", text: "폭설로 고립된 산장. 아침이 되자 주인이 서재에서 숨진 채 발견되었다. 용의자는 투숙객 네 명." }],
      ["divider"],
      ["heading", { text: "용의자" }],
      ["character", { name: "윤재희", desc: "", info: "나이: 31\n직업: 변호사\n특징: 사건 전날 밤 주인과 다툼" }],
      ["divider"],
      ["notice", { items: "범인은 처음부터 등장인물 중에 있어요\n단서는 대화로 물어봐야 나와요" }],
      ["start", { text: "당신은 산장에 마지막으로 도착한 탐정이다." }],
    ],
  },
];

ZSC.studio.fromTemplate = (template) => ({
  tokens: Object.assign(ZSC.studio.defaultTokens(), template.tokens),
  blocks: template.blocks.map(([type, data]) => ZSC.studio.newBlock(type, data)),
});
