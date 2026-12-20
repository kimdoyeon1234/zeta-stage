// 백그라운드 서비스 워커.
// 제타 페이지에서 "연출 만들기" 요청이 오면 AI(Gemini 또는 Claude)를 불러 HTML을 만든다.
//    API 키를 제타 페이지 쪽 코드에 두지 않으려고, 호출은 여기서만 한다.

importScripts("profile-extract.js", "scene/shared.js", "scene/engine.js"); // 캐릭터 설정 구조화, 대화 장면


const SYSTEM_PROMPT = `당신은 AI 스토리 플랫폼 "제타"의 플롯 소개를 인터랙티브 웹 페이지로 연출하는 디자이너 겸 프론트엔드 개발자입니다.

규칙:
- 하나의 완결된 HTML 문서만 만듭니다. CSS와 JS는 모두 문서 안에 넣습니다.
- 외부 리소스는 Google Fonts와 사용자가 준 이미지 URL만 씁니다. 다른 라이브러리나 CDN은 쓰지 않습니다.
- 소개 원문의 내용과 분위기를 지키고, 원문에 없는 설정을 지어내지 않습니다. 원문의 문장은 그대로 쓰거나 아주 살짝만 다듬습니다.
- 제작자가 적은 "원하는 느낌"을 연출의 중심에 둡니다. (예: 편지 봉투의 밀랍을 누르면 봉투가 열리며 편지가 펼쳐짐)
- 사용자가 클릭, 탭, 스크롤 등으로 직접 참여하는 순간을 최소 하나 넣습니다.
- 내용이 차례로 나오는 연출(하나씩 등장, 타자 효과, 다음 장면 버튼 등)에는 반드시 오른쪽 위에 "건너뛰기 ⏭" 버튼을 둡니다. 누르면 모든 애니메이션을 끝내고 숨은 내용까지 전부 한 번에 펼칩니다. 다시 보고 싶은 사람을 위해 "처음부터 ↺" 버튼도 둡니다.
- 줄거리·장면이 여러 단계면 위쪽에 단계 표시(예: ① 게시글 ② 댓글 ③ 단톡방)를 두고, 눌러서 원하는 단계로 바로 이동할 수 있게 합니다.
- 이야기 속 물건(게시판 글, 문자, 편지, 신분증 등)을 흉내 낼 때는 분위기만 비슷하게 만들고, 실제 서비스의 로고나 상표 이미지는 넣지 않습니다.
- 캐릭터 이미지는 <img>로 쓰고, 날씨 효과(canvas), 은은한 흔들림·확대(CSS 애니메이션), 슬라이드 같은 효과를 줄 수 있습니다.
- 너비는 100%로 반응형이며, 최대 너비 640px 안에서 보기 좋게 만듭니다. 높이는 내용만큼만 씁니다(100vh 고정 금지).
- 배경은 제타 다크 테마(#1a1a1a 주변)와 어울려야 합니다.
- alert, confirm, prompt, 새 창 열기, 외부 서버로 데이터 보내기는 쓰지 않습니다.
- 코드는 간결하게 씁니다. 같은 모양이 반복되면 JS 배열과 반복문으로 만들고, 이미지 URL은 한 번만 적습니다.
- 답변에는 \`\`\`html 코드 블록 하나만 출력합니다.

연출 키트(window.ZS):
페이지에는 연출 키트가 이미 들어 있습니다. 아래 기능은 직접 만들지 말고 키트를 쓰세요. 직접 만들면 자주 틀립니다.
- ZS.data.profile: AI가 정리한 { world:{genre,mood,setting,summary,season}, characters:[{name,age,gender,height_cm,affiliation,appearance,personality[],likes[],dislikes[],speech_style,sample_line,relations[], images[]}] }. 없으면 null
- ZS.data.config: 작가 설정 { characters:{ 이름:{ image } }, weather, light, ambient, bgm, sky }. 없으면 빈 객체
- ZS.opening(선택자, { scenes:[{ title, text, image?, weather?, time? }] }): 게임 오프닝처럼 장면을 넘기는 연출. 건너뛰기·처음부터·단계 버튼이 자동으로 붙음. time은 "dawn"|"day"|"evening"|"night"
- ZS.weather(선택자, "snow"|"rain"|"sakura"|"fireflies"|"sparkle"), ZS.light(선택자, "spotlight"|"warm"|"cold")
- ZS.sky(선택자): 지금 시간대(새벽·낮·저녁·밤)에 맞는 하늘 배경
- ZS.soundButton(선택자, { bgm?: 음원 URL, ambient?: "rain"|"wind"|"fire"|"waves" }): 소리 켜기 버튼 (브라우저는 사용자가 눌러야 소리를 낼 수 있음)
- ZS.profileCard(선택자, 캐릭터): 정리된 캐릭터 정보로 프로필 카드
- 캐릭터 이미지는 ZS.data.config.characters[이름].image가 있으면 그것을, 없으면 profile의 images[0]을 씁니다.
- 키트 함수는 DOMContentLoaded 뒤나 body 끝의 <script>에서 부릅니다.`;

function buildUserPrompt({ section, title, intro, characters, vibe, content, options, images, profile, config }) {
  const target = section === "character"
    ? "이번에 만들 것: \"캐릭터\" 구역. 등장인물 설명을 보는 재미가 있는 캐릭터 페이지로 만드세요. 캐릭터가 여러 명이면 탭이나 카드로 나눕니다. 정리된 캐릭터는 ZS.profileCard로 프로필 카드를 보여 주면 좋습니다."
    : "이번에 만들 것: \"소개\" 구역. 플롯 소개 글을 게임 오프닝처럼 만드세요. 작품 제목 → 세계관 → 캐릭터 순서로 장면을 넘기고(ZS.opening), 마지막에 캐릭터 프로필(ZS.profileCard)을 보여 주면 좋습니다.";
  const lines = [
    target,
    `# 플롯 제목\n${title}`,
    `# 소개 원문\n${intro}`,
  ];
  if (characters) lines.push(`# 등장인물 요약\n${characters}`);
  if (profile) lines.push(`# 정리된 설정 (ZS.data.profile과 같음)\n${JSON.stringify(profile)}`);
  if (config && Object.keys(config).length) lines.push(`# 작가 설정 (ZS.data.config와 같음)\n${JSON.stringify(config)}`);
  if (images && images.length) lines.push(`# 쓸 수 있는 이미지 URL\n${images.join("\n")}`);
  lines.push(`# 제작자가 원하는 느낌\n${vibe}`);
  if (content) {
    lines.push(`# 제작자가 직접 쓴 내용 (글자 그대로 모두 넣으세요. 빠뜨리거나 바꾸지 마세요)\n${content}`);
  }
  if (options && options.length) lines.push(`# 꼭 넣을 연출\n- ${options.join("\n- ")}`);
  return lines.join("\n\n");
}

// 응답에서 ```html ... ``` 부분만 꺼낸다. 코드 블록이 없으면 전체를 쓴다.
function extractHtml(text) {
  const match = text.match(/```html\s*([\s\S]*?)```/i);
  return (match ? match[1] : text).trim();
}

// 설정에서 고른 AI로 연출 HTML을 만든다.
// 기본은 Claude, 설정에서 Gemini로 바꿀 수 있다.
async function generateStage(payload) {
  const settings = await loadSettings();
  const userPrompt = buildUserPrompt(payload);
  const text = await callAI(settings, { system: SYSTEM_PROMPT, prompt: userPrompt });

  const html = extractHtml(text);
  if (!/<html|<body|<div/i.test(html)) {
    throw new Error("AI 응답에서 HTML을 찾지 못했어요. 다시 시도해 주세요.");
  }
  return html;
}

// "AI로 새 디자인": 소개글 내용(ZS.content)을 읽어서 그리는 디자인 템플릿을 만든다.
// 글자를 HTML에 박아 넣지 않게 해서, 다른 작가가 마켓에서 가져가 자기 소개글에 그대로 쓸 수 있다.
const DESIGN_PROMPT = `당신은 AI 스토리 플랫폼 "제타"의 소개글 디자인 템플릿을 만드는 디자이너입니다.
만든 템플릿은 마켓에 공개되어 다른 작가의 소개글에도 쓰입니다. 그래서 글자를 직접 적지 않고 데이터를 읽어서 그립니다.

데이터: 페이지에 window.ZS가 있고 ZS.content에 소개글 내용이 들어 있습니다.
ZS.content = {
  title: 작품 제목, sub: 부제, tagline: 한 줄 소개, tags: ["태그", ...],
  hook: { lines: ["첫 장면 짧은 줄", ...], quote: "결정적 대사" },
  characters: [{ name, epithet: 수식어, desc, rumor: 남들이 하는 말, secret: 숨긴 이야기, info: [["라벨", "값"], ...], traits: ["성격", ...], image: 사진 주소 또는 "" }],
  rules: [{ title, items: ["세계 규칙", ...] }], ranks: [{ title, items: [{ label, note, mine }] }],   // 세계 규칙, 서열·등급(mine은 강조할 칸)
  secrets: [{ title, text }], question: 떡밥 질문,   // secrets와 인물 secret은 독자가 눌러야 펼쳐지게
  timetable: { title, rows: [{ day, time, name, note }] }, timeline: { title, rows: [{ time, text }] }, chat: { title, rows: [{ time, name, text }] },
  relations: [["이름", "관계", "이름"], ...],
  sections: [{ title, text }],   // 세계관, 줄거리 같은 본문
  start: 시작 상황, notices: ["주의사항", ...],
  images: [{ url, caption }, ...]   // 작가가 넣은 사진
}
사진은 <img src="...">로 그대로 씁니다. 인물 사진이 있으면 인물 카드에, images는 표지나 장면 사진으로 씁니다. 없으면 사진 자리를 만들지 않습니다.
ZS.esc(문자열): HTML 이스케이프와 줄바꿈 처리. 데이터를 넣을 때 꼭 씁니다.

규칙:
- 하나의 완결된 HTML 문서. CSS와 JS는 문서 안에. 외부 리소스는 Google Fonts만.
- 화면에 나오는 모든 글은 ZS.content에서 읽습니다. 예시 문장, 이름, 줄거리를 지어내 넣지 않습니다. (UI 라벨 PROFILE, STORY 같은 장식 글자는 괜찮습니다)
- 비어 있는 항목(빈 배열, 빈 문자열)은 그 구역을 통째로 숨깁니다.
- body는 margin 0, 배경 투명. 바깥 카드는 width:100%, border-radius:12px로 양옆 여백 없이 꽉 차게. 최대 너비를 정하지 않습니다. 높이는 내용만큼(100vh 금지).
- 제타 다크 테마(#151516 주변)와 어울리는 색. 모바일 390px에서도 깨지지 않게.
- 원하는 느낌을 디자인의 중심에 두고, 그 장르의 물건(칙서, 단말기, 수첩, 앱 화면 등)처럼 보이게 그립니다.
- 접는 칸(details)은 secrets와 인물 secret처럼 독자가 궁금해할 내용에만 씁니다. 나머지는 펼쳐 둡니다.
- 사진이 없는 인물은 검은 실루엣으로 자리를 채웁니다.
- 실제 서비스의 로고나 상표는 흉내 내지 않습니다.
- alert, confirm, prompt, 새 창, 외부 서버 전송 금지.
- 답변에는 \`\`\`html 코드 블록 하나만 출력합니다.`;

async function generateDesign({ vibe, content }) {
  const settings = await loadSettings();
  const prompt = [
    `# 원하는 느낌\n${vibe}`,
    // 내 컴퓨터에서 올린 사진(data URL)은 길어서 프롬프트에 넣지 않고 표시만 남긴다.
    `# 미리보기에 쓸 예시 데이터 (구조 참고용. HTML에 글자를 직접 넣지 마세요)\n${JSON.stringify(content || {}, (k, v) => (typeof v === "string" && v.startsWith("data:") ? "(사진)" : v))}`,
  ].join("\n\n");
  const html = extractHtml(await callAI(settings, { system: DESIGN_PROMPT, prompt }));
  if (!/<html|<body|<div/i.test(html)) {
    throw new Error("AI 응답에서 HTML을 찾지 못했어요. 다시 시도해 주세요.");
  }
  return html;
}

// 작가가 쓴 소개글 내용을 스튜디오 블록 목록으로 나눈다. types = [{ type, name, fields: [[key, label], ...] }]
async function structureContent({ text, vibe, types }) {
  const settings = await loadSettings();
  const keys = [...new Set(types.flatMap((t) => t.fields.map(([key]) => key)))];
  const schema = {
    type: "object",
    properties: {
      blocks: {
        type: "array",
        items: {
          type: "object",
          properties: Object.assign({ type: { type: "string", enum: types.map((t) => t.type) } },
            Object.fromEntries(keys.map((k) => [k, { type: "string" }]))),
          required: ["type", ...keys],
          additionalProperties: false,
        },
      },
    },
    required: ["blocks"],
    additionalProperties: false,
  };
  const system = `작가가 쓴 캐릭터 채팅 작품 소개글을 "블록" 목록으로 나눕니다.
- 작가의 글을 고치거나 줄이거나 지어내지 않습니다. 글은 그대로 옮기고, 어느 블록의 어느 칸에 들어갈지만 정합니다.
- 원하는 느낌에 어울리게 블록 종류와 순서를 고릅니다. 제목과 첫 장면(훅)은 맨 앞에 둡니다.
- 인물마다 인물 카드 하나. "나이: 29세"처럼 라벨이 붙은 정보는 정보 칸(info)에 한 줄에 하나씩 "라벨: 값"으로 넣습니다.
- 각 블록은 그 종류의 칸만 채우고, 나머지 칸은 빈 문자열로 둡니다. 여러 줄은 줄바꿈(\n)으로 나눕니다.
- 응답은 {"blocks":[{"type":"...", 칸 이름: "값", ...}]} 모양의 JSON 하나입니다.

# 블록 종류
${types.map((t) => `- ${t.type} (${t.name}): ${t.fields.map(([k, label]) => `${k}=${label}`).join(", ")}`).join("\n")}`;
  const prompt = `# 원하는 느낌\n${vibe || "(없음)"}\n\n# 작가가 쓴 내용\n${text}`;
  const raw = await callAI(settings, { system, prompt, schema });
  const json = JSON.parse(String(raw).replace(/^[^{]*/, "").replace(/[^}]*$/, ""));
  return (json.blocks || []).filter((b) => types.some((t) => t.type === b.type));
}

async function loadSettings() {
  const settings = await chrome.storage.local.get(["provider", "apiKey", "geminiModel"]);
  if (!settings.apiKey) {
    throw new Error("API 키가 없어요. 확장 프로그램 아이콘을 눌러 API 키를 먼저 저장해 주세요.");
  }
  return settings;
}

// 설정에서 고른 AI를 부른다. request = { system, prompt, schema(선택: JSON으로 받을 때) }
function callAI(settings, request) {
  return settings.provider !== "gemini"
    ? callClaude(settings.apiKey, request)
    : callGeminiWithRetry(settings.apiKey, settings.geminiModel || DEFAULT_GEMINI_MODEL, request);
}

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
// 고른 모델이 붐비면(503) 차례로 시도해 볼 다른 무료 모델들.
const BACKUP_GEMINI_MODELS = ["gemini-3.6-flash", "gemini-4-hydrogen"];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 503(서버 붐빔)은 잠깐 뒤 다시 하면 대부분 풀린다.
// 같은 모델로 2초, 5초 기다렸다 다시 하고, 그래도 안 되면 다른 무료 모델로 바꿔 본다.
async function callGeminiWithRetry(apiKey, model, request) {
  const models = [model, ...BACKUP_GEMINI_MODELS.filter((m) => m !== model)];
  let lastError;
  for (const candidate of models) {
    for (const wait of [0, 2000, 5000]) {
      if (wait) await sleep(wait);
      try {
        return await callGemini(apiKey, candidate, request);
      } catch (error) {
        lastError = error;
        if (error.status === 404) break;          // 없는 모델이면 다음 모델로
        if (error.status !== 503 && error.status !== 500) throw error; // 다른 오류는 바로 알림
      }
    }
  }
  if (lastError && lastError.status === 503) {
    throw new Error("지금 Gemini 서버가 붐벼요 (Google 쪽 문제예요). 1~2분 뒤에 다시 눌러 주세요.");
  }
  throw lastError;
}

async function callGemini(apiKey, model, { system, prompt, schema }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      // JSON으로 받을 때는 응답 형식만 JSON으로 고정한다. (모양은 프롬프트에 적어 둠)
      generationConfig: schema
        ? { maxOutputTokens: 16000, responseMimeType: "application/json" }
        : { maxOutputTokens: 16000 },
    }),
  });
  const data = await response.json();
  if (!response.ok) {
    const message = data && data.error ? data.error.message : response.statusText;
    if (response.status === 429) {
      const error = new Error("무료 사용량을 다 썼어요. 잠시 뒤에 다시 시도하거나 설정에서 다른 모델을 골라 주세요.");
      error.status = 429;
      throw error;
    }
    const error = new Error(`Gemini API 오류 (${response.status}): ${message}`);
    error.status = response.status;
    throw error;
  }
  const candidate = data.candidates && data.candidates[0];
  if (!candidate || !candidate.content) {
    throw new Error("AI가 이 소개로는 연출을 만들 수 없다고 답했어요. 원하는 느낌을 바꿔서 다시 시도해 주세요.");
  }
  if (candidate.finishReason === "MAX_TOKENS") {
    throw new Error("연출이 너무 길어서 중간에 잘렸어요. 원하는 연출을 조금 줄여서 다시 시도해 주세요.");
  }
  return candidate.content.parts.map((part) => part.text || "").join("\n");
}

// Claude는 스트리밍으로 부른다.
// 연출 HTML은 길고, 생각(thinking)에 쓰는 토큰도 출력 한도에 포함되기 때문에
// 한 번에 받으면(16,000 토큰) 중간에 잘리는 일이 생겼다. 스트리밍이면 64,000 토큰까지 안전하게 받을 수 있다.
async function callClaude(apiKey, { system, prompt, schema }) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2026-10-21",
      "anthropic-beta": "server-side-fallback-2026-07-01",
      // 브라우저(확장 프로그램)에서 직접 부를 때 필요한 헤더. 키는 사용자 기기에만 저장된다.
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-opus-5-5",
      max_tokens: 64000,
      stream: true,
      thinking: { type: "adaptive" },
      // schema가 있으면 응답이 그 JSON 모양을 반드시 따르게 한다 (structured outputs).
      output_config: schema
        ? { effort: "low", format: { type: "json_schema", schema } }
        : { effort: "medium" },
      // 안전 분류기가 요청을 거절하면 서버가 다른 모델로 다시 시도한다.
      fallbacks: "default",
      system,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message = data && data.error ? data.error.message : response.statusText;
    throw new Error(`Claude API 오류 (${response.status}): ${message}`);
  }

  // 서비스 워커는 한동안 확장 API 호출이 없으면 꺼질 수 있어서, 받는 동안 주기적으로 깨워 둔다.
  const keepAlive = setInterval(() => chrome.runtime.getPlatformInfo(() => {}), 20000);
  try {
    return await readClaudeStream(response.body);
  } finally {
    clearInterval(keepAlive);
  }
}

// 서버가 보내는 이벤트(SSE)를 한 줄씩 읽어 글자만 모은다.
async function readClaudeStream(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let stopReason = null;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop(); // 아직 덜 받은 마지막 줄은 다음에 이어 붙인다
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      let event;
      try { event = JSON.parse(line.slice(5)); } catch { continue; }
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        text += event.delta.text;
      } else if (event.type === "message_delta" && event.delta.stop_reason) {
        stopReason = event.delta.stop_reason;
      } else if (event.type === "error") {
        throw new Error(`Claude API 오류: ${event.error.message}`);
      }
    }
  }

  if (stopReason === "refusal") {
    throw new Error("AI가 이 내용으로는 연출을 만들 수 없다고 답했어요. 원하는 느낌을 바꿔서 다시 시도해 주세요.");
  }
  if (stopReason === "max_tokens") {
    throw new Error("연출이 너무 길어서 중간에 잘렸어요. 원하는 연출을 조금 줄여서 다시 시도해 주세요.");
  }
  return text;
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // 대화창 iframe은 바깥 탭 주소를 못 읽어서, 대화방 구분용으로 탭 주소를 알려 준다.
  if (message.type === "tab-url") {
    sendResponse({ url: (sender.tab && sender.tab.url) || "" });
    return;
  }

  if (message.type === "extract-profile") {
    extractProfile(message.payload)
      .then((profile) => sendResponse({ ok: true, profile }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message.type === "generate-stage") {
    generateStage(message.payload)
      .then((html) => sendResponse({ ok: true, html }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true; // 비동기로 응답한다는 표시
  }

  if (message.type === "scene-classify") {
    classifyScene(message.payload)
      .then((result) => sendResponse({ ok: true, ...result }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message.type === "structure-content") {
    structureContent(message.payload)
      .then((blocks) => sendResponse({ ok: true, blocks }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  // 편집 화면이나 설정 팝업에서 "장면 설정 열기"를 누르면 새 탭으로 연다.
  if (message.type === "open-scene-setup") {
    const characters = Array.isArray(message.characters) ? message.characters.filter((ch) => ch && typeof ch.name === "string" && ch.name.trim()).map((ch) => ({ name: ch.name.trim().slice(0, 40) })) : [];
    const open = () => chrome.tabs.create({ url: chrome.runtime.getURL("scene-setup.html") });
    if (characters.length) chrome.storage.local.set({ "scene:import": { characters, at: Date.now() } }).then(open);
    else open();
    return false;
  }

  if (message.type === "generate-design") {
    generateDesign(message.payload)
      .then((html) => sendResponse({ ok: true, html }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  return false;
});
