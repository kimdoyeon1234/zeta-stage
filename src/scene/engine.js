// [대화 장면] 백그라운드 쪽: 캐릭터 대사를 읽고 표정과 장소를 고른다.
// 그림은 새로 만들지 않는다. 작가가 장면 설정 화면에서 등록한 표정·배경(장면 팩) 중에서만 고른다.
// 그래서 독자는 이미지 생성 키가 필요 없고, 작가가 의도한 그림체 그대로 나온다.
// background.js에서 importScripts로 불러온다. (scene/shared.js 다음)

const SCENE_SYSTEM_PROMPT = `당신은 캐릭터 채팅의 장면 연출 담당입니다. 캐릭터의 최근 대사(지문 포함)를 읽고, 지금 화면에 보여 줄 캐릭터의 표정과 장소를 고릅니다.

규칙:
- emotion은 주어진 표정 목록의 key 중 하나만 씁니다. 지문(*...*, 괄호 안 묘사)에 표정·눈물·시선이 적혀 있으면 그것을 가장 우선합니다. 딱 맞는 표정이 없으면 가장 가까운 것을 고릅니다.
- place는 주어진 장소 목록의 key 중 하나입니다. 대사에서 장소를 알 수 없거나 목록에 맞는 곳이 없으면 "same"을 씁니다 (이전 장소 유지).
- 확신이 없으면 confidence를 낮게 줍니다. 0.5 미만이면 화면을 바꾸지 않습니다.`;

// 캐릭터마다 지금 장소와 표정을 기억한다: scenestate:{캐릭터 id} = { emotion, place }
const sceneStateKey = (charId) => "scenestate:" + charId;

async function classifyScene({ name, message }) {
  const charId = sceneCharId(name);
  const pack = (await chrome.storage.local.get(scenePackKey(charId)))[scenePackKey(charId)];
  const emotions = pack ? Object.keys(pack.emotions || {}).filter((k) => SCENE_EMOTIONS[k]) : [];
  if (!emotions.length) return { skipped: true }; // 작가가 등록한 표정이 없으면 아무것도 하지 않는다
  const places = Object.entries(pack.places || {});
  const state = (await chrome.storage.local.get(sceneStateKey(charId)))[sceneStateKey(charId)] || { emotion: emotions[0], place: "" };

  const schema = {
    type: "object",
    properties: {
      emotion: { type: "string", enum: emotions },
      place: { type: "string", enum: [...places.map(([key]) => key), "same"] },
      confidence: { type: "number" },
    },
    required: ["emotion", "place", "confidence"],
    additionalProperties: false,
  };
  const prompt = [
    `# 캐릭터\n${name}`,
    `# 표정 목록 (key: 뜻)\n${emotions.map((k) => `- ${k}: ${SCENE_EMOTIONS[k]}`).join("\n")}`,
    `# 장소 목록 (key: 이름)\n${places.map(([key, p]) => `- ${key}: ${p.label}`).join("\n") || "(없음)"}`,
    `# 지금 장소\n${state.place && pack.places[state.place] ? pack.places[state.place].label : "(모름)"}`,
    `# 캐릭터의 최근 대사\n${String(message).slice(-1500)}`,
  ].join("\n\n");

  const settings = await loadSettings();
  const raw = parseProfileJson(await callAI(settings, { system: SCENE_SYSTEM_PROMPT, prompt, schema }));
  if (Number(raw.confidence) >= 0.5) {
    if (emotions.includes(raw.emotion)) state.emotion = raw.emotion;
    if (raw.place !== "same" && pack.places[raw.place]) state.place = raw.place;
    await chrome.storage.local.set({ [sceneStateKey(charId)]: state });
  }
  return {
    emotion: state.emotion,
    place: state.place && pack.places[state.place] ? state.place : "",
    label: [SCENE_EMOTIONS[state.emotion], state.place && pack.places[state.place] ? pack.places[state.place].label : ""].filter(Boolean).join(" · "),
  };
}
