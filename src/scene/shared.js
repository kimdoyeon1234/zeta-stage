// [대화 장면] 백그라운드, 대화창, 장면 설정 화면이 같이 쓰는 것.
// 서비스 워커에서는 importScripts로, 페이지에서는 <script>나 content script로 불러온다.

// 표정 목록. 작가는 이 중 쓰고 싶은 칸만 채우고, AI는 채워진 표정 중에서만 고른다.
const SCENE_EMOTIONS = {
  neutral: "기본",
  smile: "미소",
  laugh: "웃음",
  shy: "부끄러움",
  sad: "슬픔",
  tears: "눈물",
  angry: "화남",
  surprised: "놀람",
  cold: "차가움",
  serious: "진지함",
};

// 장면 팩: scenepack:{캐릭터 id} = {
//   name, updatedAt,
//   emotions: { 표정키: { image(배경을 뗀 PNG), original(올린 원본), cut(배경을 뗐는지) } },
//   places:   { 장소키: { label, image } }
// }
// 캐릭터 id는 대화창에 나오는 이름을 encodeURIComponent 한 것.
const sceneCharId = (name) => encodeURIComponent(String(name || "").trim());
const scenePackKey = (charId) => "scenepack:" + charId;
