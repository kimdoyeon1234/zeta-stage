// [대화 장면] 백그라운드 쪽: 캐릭터 대사를 읽고 표정과 장소를 고른다.
// 그림은 새로 만들지 않는다. 작가가 장면 설정 화면에서 등록한 표정·배경(장면 팩) 중에서만 고른다.
// AI를 부르지 않고 대사 속 낱말로 고르므로 API 키도 요금도 필요 없다.
// background.js에서 importScripts로 불러온다. (scene/shared.js 다음)

// 캐릭터마다 지금 장소와 표정을 기억한다: scenestate:{캐릭터 id} = { emotion, place }
const sceneStateKey = (charId) => "scenestate:" + charId;

// 표정·장소 고르기: 마지막 대사 몇 줄에서 표정과 장소를 나타내는 낱말을 찾는다.
const SCENE_WORDS = {
  tears: /눈물|울먹|울었|울고|흐느|훌쩍/,
  sad: /슬프|슬픈|시무룩|풀이 죽|한숨|씁쓸/,
  angry: /화가|화를|짜증|노려|언성|버럭|이를 악/,
  surprised: /놀라|놀란|깜짝|눈이 커|흠칫|당황/,
  shy: /부끄|빨개|붉어|붉었|붉히|수줍|쑥스|귀끝|귀가 붉/,
  laugh: /웃음을 터|크게 웃|깔깔|킥킥|폭소|소리 내어 웃/,
  smile: /미소|웃었|웃으며|웃는|입꼬리가 올라|싱긋|빙긋/,
  cold: /차갑|싸늘|냉랭|무표정|외면/,
  serious: /진지|단호|굳은 얼굴|심각/,
};
function guessScene(message, emotions, places) {
  const text = String(message).split("\n").slice(-4).join(" ");
  const emotion = Object.keys(SCENE_WORDS).find((k) => emotions.includes(k) && SCENE_WORDS[k].test(text))
    || (emotions.includes("smile") && SCENE_WORDS.laugh.test(text) ? "smile" : "")
    || (emotions.includes("laugh") && SCENE_WORDS.smile.test(text) ? "laugh" : "")
    || (emotions.includes("neutral") ? "neutral" : emotions[0]);
  // 장소는 작가가 붙인 이름(예: 노을 진 옥상)의 낱말이 대사에 나오면 그곳으로 옮긴다.
  const hit = places.find(([, p]) => String(p.label || "").split(/\s+/).filter((w) => w.length >= 2).some((w) => text.includes(w)));
  return { emotion, place: hit ? hit[0] : "same", confidence: 0.8 };
}

async function classifyScene({ name, message }) {
  const charId = sceneCharId(name);
  const pack = (await chrome.storage.local.get(scenePackKey(charId)))[scenePackKey(charId)];
  const emotions = pack ? Object.keys(pack.emotions || {}).filter((k) => SCENE_EMOTIONS[k]) : [];
  if (!emotions.length) return { skipped: true }; // 작가가 등록한 표정이 없으면 아무것도 하지 않는다
  const places = Object.entries(pack.places || {});
  const state = (await chrome.storage.local.get(sceneStateKey(charId)))[sceneStateKey(charId)] || { emotion: emotions[0], place: "" };

  // AI를 부르지 않고 대사 속 낱말로 고른다. 대화할 때마다 API 요금이 들지 않게.
  const raw = guessScene(message, emotions, places);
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
