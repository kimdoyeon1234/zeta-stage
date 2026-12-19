// [P0] AI 캐릭터 설정 구조화
// 작가가 쓴 공개 소개글(마크다운, 특수문자 꾸밈 포함)에서 세계관과 캐릭터 정보를 뽑아
// 이름·키·나이·성격·취향·관계 같은 칸으로 정리한다. 오프닝, 등신대, 프로필 화면이 모두 이 데이터를 쓴다.
// background.js에서 importScripts로 불러온다.

const PROFILE_SYSTEM_PROMPT = `당신은 AI 스토리 플랫폼 "제타"의 작품 소개글에서 설정을 뽑아 정리하는 편집자입니다.

규칙:
- 소개글에 적힌 내용만 씁니다. 적혀 있지 않은 값은 지어내지 말고 빈 문자열(""), 0, 빈 배열([])로 둡니다.
- 작가의 표현을 최대한 살립니다. 문장을 새로 쓰지 말고, 길면 핵심만 짧게 줄입니다.
- 키는 cm 단위 정수로 바꿉니다 (예: "168cm" → 168, "180 정도" → 180). 없으면 0입니다.
- 성격·좋아하는 것·싫어하는 것은 2~6글자 정도의 짧은 태그로 나눕니다.
- 등장인물은 소개글에 이름이 나온 인물만 넣고, 주요 인물부터 순서대로 씁니다. 유저(플레이어) 자신은 넣지 않습니다.
- 모든 값은 한국어로 씁니다.`;

// 응답 JSON 모양. Claude는 structured outputs로 이 모양을 반드시 지킨다.
const PROFILE_SCHEMA = {
  type: "object",
  properties: {
    world: {
      type: "object",
      properties: {
        genre: { type: "string", description: "장르 (예: 캠퍼스 로맨스, 판타지 아카데미)" },
        mood: { type: "string", description: "분위기를 나타내는 짧은 말 (예: 차갑고 잔잔한 겨울)" },
        setting: { type: "string", description: "시대·장소 (예: 현대 서울, 울림대학교)" },
        summary: { type: "string", description: "세계관·줄거리 요약 2~3문장" },
        season: { type: "string", description: "계절이나 날씨가 드러나면 적음 (봄/여름/가을/겨울/비/눈 중 하나, 없으면 빈 문자열)" },
      },
      required: ["genre", "mood", "setting", "summary", "season"],
      additionalProperties: false,
    },
    characters: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          epithet: { type: "string", description: "이름 앞에 붙일 짧은 수식어 (예: 북부의 겨울, 몽글랩 대표). 설정에서 드러나는 말로 2~10글자. 없으면 빈 문자열" },
          one_line: { type: "string", description: "이 인물을 처음 보는 독자에게 보여 줄 한두 줄 소개. 작가의 표현을 살린다" },
          secret: { type: "string", description: "설정에 숨겨진 과거·비밀로 적힌 내용이 있으면 1~2문장. 없으면 빈 문자열" },
          age: { type: "string", description: "예: 20세, 고3. 모르면 빈 문자열" },
          gender: { type: "string" },
          height_cm: { type: "integer", description: "키(cm). 모르면 0" },
          affiliation: { type: "string", description: "소속·직업 (예: 울림대학교 경영학과 1학년)" },
          appearance: { type: "string", description: "외모 요약 1~2문장" },
          personality: { type: "array", items: { type: "string" }, description: "성격 태그" },
          personality_detail: { type: "string", description: "성격 설명 1~2문장" },
          likes: { type: "array", items: { type: "string" } },
          dislikes: { type: "array", items: { type: "string" } },
          speech_style: { type: "string", description: "말투 (예: 반말, 짧고 냉정한 존댓말)" },
          sample_line: { type: "string", description: "소개글에 있는 대표 대사 하나. 없으면 빈 문자열" },
          relations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                target: { type: "string", description: "상대 이름 (유저면 '유저')" },
                relation: { type: "string", description: "관계 (예: 소꿉친구, 라이벌)" },
              },
              required: ["target", "relation"],
              additionalProperties: false,
            },
          },
        },
        required: ["name", "epithet", "one_line", "secret", "age", "gender", "height_cm", "affiliation", "appearance", "personality",
          "personality_detail", "likes", "dislikes", "speech_style", "sample_line", "relations"],
        additionalProperties: false,
      },
    },
  },
  required: ["world", "characters"],
  additionalProperties: false,
};

function buildProfilePrompt({ title, intro, characters }) {
  return [
    `# 작품 제목\n${title}`,
    `# 소개\n${intro || "(없음)"}`,
    `# 캐릭터 설명\n${characters || "(없음)"}`,
    "위 글에서 세계관과 등장인물 정보를 정리해 JSON으로만 답하세요.",
  ].join("\n\n");
}

// AI 응답을 믿지 않고 모양을 한 번 더 맞춘다. (Gemini는 모양을 강제하지 않으므로 특히 필요)
function normalizeProfile(raw) {
  const str = (v) => (typeof v === "string" ? v.trim() : "");
  const list = (v) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
  const world = raw && typeof raw.world === "object" && raw.world ? raw.world : {};
  const characters = raw && Array.isArray(raw.characters) ? raw.characters : [];
  return {
    world: {
      genre: str(world.genre),
      mood: str(world.mood),
      setting: str(world.setting),
      summary: str(world.summary),
      season: str(world.season),
    },
    characters: characters
      .filter((c) => c && str(c.name))
      .map((c) => ({
        name: str(c.name),
        epithet: str(c.epithet),
        one_line: str(c.one_line),
        secret: str(c.secret),
        age: str(c.age),
        gender: str(c.gender),
        height_cm: Number.isFinite(Number(c.height_cm)) ? Math.round(Number(c.height_cm)) : 0,
        affiliation: str(c.affiliation),
        appearance: str(c.appearance),
        personality: list(c.personality),
        personality_detail: str(c.personality_detail),
        likes: list(c.likes),
        dislikes: list(c.dislikes),
        speech_style: str(c.speech_style),
        sample_line: str(c.sample_line),
        relations: Array.isArray(c.relations)
          ? c.relations
              .filter((r) => r && str(r.target) && str(r.relation))
              .map((r) => ({ target: str(r.target), relation: str(r.relation) }))
          : [],
      })),
  };
}

// 응답 글에서 JSON만 꺼낸다. 코드 블록(```json)으로 감싸져 와도 처리한다.
function parseProfileJson(text) {
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = (match ? match[1] : text).trim();
  try {
    return JSON.parse(body);
  } catch {
    throw new Error("AI가 정리한 결과를 읽지 못했어요. 다시 시도해 주세요.");
  }
}

async function extractProfile(payload) {
  const settings = await loadSettings();
  const text = await callAI(settings, {
    system: PROFILE_SYSTEM_PROMPT,
    prompt: buildProfilePrompt(payload),
    schema: PROFILE_SCHEMA,
  });
  const profile = normalizeProfile(parseProfileJson(text));
  if (!profile.characters.length) {
    throw new Error("소개글에서 캐릭터를 찾지 못했어요. 캐릭터 설명이 있는 작품에서 다시 시도해 주세요.");
  }
  return profile;
}
