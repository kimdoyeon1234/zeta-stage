// [대화 장면] 작가용 장면 설정 화면
// 캐릭터마다 표정 이미지를, 장소마다 배경 이미지를 등록한다.
// 표정 이미지는 올리는 순간 이미지 분할 모델(MediaPipe Selfie Segmenter)로 사람만 남기고 배경을 지운다.
// 모델과 실행 파일은 확장 안(vendor/mediapipe)에 들어 있어서 이미지가 밖으로 나가지 않는다.
import { ImageSegmenter } from "../../vendor/mediapipe/vision_bundle.mjs";

const $ = (sel) => document.querySelector(sel);
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MAX_SIDE = 900; // 저장 공간을 아끼려고 긴 변을 이 크기로 줄인다

let current = null; // 지금 고친 캐릭터의 팩
let segmenter = null;

const msg = (text, isError) => { $("#msg").textContent = text || ""; $("#msg").classList.toggle("err", !!isError); };

// ---------------------------------------------------------------- 저장
async function allPacks() {
  const all = await chrome.storage.local.get(null);
  return Object.entries(all).filter(([k]) => k.startsWith("scenepack:")).map(([, v]) => v).sort((a, b) => a.name.localeCompare(b.name));
}
async function savePack(pack) {
  pack.updatedAt = Date.now();
  await chrome.storage.local.set({ [scenePackKey(sceneCharId(pack.name))]: pack });
}

// ---------------------------------------------------------------- 이미지 처리
function pickFile() {
  return new Promise((resolve) => {
    const input = $("#file");
    input.value = "";
    input.onchange = () => resolve(input.files[0] || null);
    input.click();
  });
}

async function fileToBitmap(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1) return bitmap;
  const canvas = new OffscreenCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return createImageBitmap(canvas);
}

async function toDataUrl(canvas, type, quality) {
  const blob = await canvas.convertToBlob({ type, quality });
  return new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(blob); });
}

async function getSegmenter() {
  if (segmenter) return segmenter;
  const fileset = {
    wasmLoaderPath: chrome.runtime.getURL("vendor/mediapipe/wasm/vision_wasm_internal.js"),
    wasmBinaryPath: chrome.runtime.getURL("vendor/mediapipe/wasm/vision_wasm_internal.wasm"),
  };
  segmenter = await ImageSegmenter.createFromOptions(fileset, {
    baseOptions: { modelAssetPath: chrome.runtime.getURL("vendor/mediapipe/selfie_segmenter.tflite"), delegate: "CPU" },
    runningMode: "IMAGE",
    outputConfidenceMasks: true,
    outputCategoryMask: false,
  });
  return segmenter;
}

// 사람(캐릭터) 레이어만 남긴다. 모델이 준 "사람일 확률"을 투명도로 쓰고, 경계는 부드럽게 한다.
// 남은 부분만 잘라 내서, 대화창에서 캐릭터가 칸에 꽉 차게 한다.
async function cutOut(bitmap) {
  const result = (await getSegmenter()).segment(bitmap);
  const mask = result.confidenceMasks[0];
  const w = mask.width, h = mask.height;
  const conf = mask.getAsFloat32Array();
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, w, h);
  const pixels = ctx.getImageData(0, 0, w, h);
  let minX = w, minY = h, maxX = 0, maxY = 0, kept = 0;
  for (let i = 0; i < w * h; i++) {
    const a = Math.max(0, Math.min(1, (conf[i] - 0.35) / 0.3));
    pixels.data[i * 4 + 3] = Math.round(a * 255);
    if (a > 0.15) {
      kept++;
      const x = i % w, y = (i / w) | 0;
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  result.close();
  // 사람이 거의 안 잡히면 실패로 보고 원본을 그대로 쓰게 한다.
  if (kept < w * h * 0.05) return null;
  ctx.putImageData(pixels, 0, 0);
  const pad = Math.round(Math.max(w, h) * 0.02);
  const x0 = Math.max(0, minX - pad), y0 = Math.max(0, minY - pad);
  const cw = Math.min(w, maxX + pad) - x0, ch = Math.min(h, maxY + pad) - y0;
  const out = new OffscreenCanvas(cw, ch);
  out.getContext("2d").drawImage(canvas, x0, y0, cw, ch, 0, 0, cw, ch);
  return toDataUrl(out, "image/png");
}

async function bitmapToJpeg(bitmap) {
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  canvas.getContext("2d").drawImage(bitmap, 0, 0);
  return toDataUrl(canvas, "image/jpeg", 0.88);
}

// ---------------------------------------------------------------- 화면 그리기
async function renderCharacters(selectName) {
  const packs = await allPacks();
  const select = $("#charSelect");
  select.innerHTML = packs.length
    ? packs.map((p) => `<option value="${esc(p.name)}">${esc(p.name)} · 표정 ${Object.keys(p.emotions || {}).length} · 장소 ${Object.keys(p.places || {}).length}</option>`).join("")
    : `<option value="">아직 등록한 캐릭터가 없어요</option>`;
  const name = selectName || (current && current.name) || (packs[0] && packs[0].name);
  current = packs.find((p) => p.name === name) || null;
  if (current) select.value = current.name;
  $("#editor").hidden = !current;
  $("#removeChar").hidden = !current;
  if (current) renderEditor();
}

function renderEditor() {
  const filled = Object.keys(current.emotions).length;
  $("#emoCount").textContent = `${filled} / ${Object.keys(SCENE_EMOTIONS).length}칸`;
  $("#emotions").innerHTML = Object.entries(SCENE_EMOTIONS).map(([key, label]) => {
    const item = current.emotions[key];
    return `<div class="slot ${item ? "filled" : ""}" data-emotion="${key}">
      <div class="pic" data-act="upload">${item ? `<img src="${item.cut ? item.image : item.original}" alt="">` : "+ 이미지"}</div>
      <div class="meta"><b>${esc(label)}</b></div>
      ${item ? `<div class="tools">
        <button class="btn small ghost" data-act="toggle">${item.cut ? "원본 그대로" : "배경 떼기"}</button>
        <button class="btn small ghost" data-act="remove">지우기</button></div>` : ""}
    </div>`;
  }).join("");
  $("#places").innerHTML = Object.entries(current.places).map(([key, place]) => `
    <div class="slot filled" data-place="${esc(key)}">
      <div class="pic"><img src="${place.image}" alt=""></div>
      <div class="meta"><b>${esc(place.label)}</b><button class="btn small ghost" data-act="remove-place">지우기</button></div>
    </div>`).join("") || `<p class="hint">아직 등록한 장소가 없어요. 장소가 없으면 제타 프로필 사진을 흐리게 깔아 배경으로 써요.</p>`;
  const keep = [$("#pvEmotion").value, $("#pvPlace").value];
  $("#pvEmotion").innerHTML = Object.keys(current.emotions).map((k) => `<option value="${k}">${SCENE_EMOTIONS[k]}</option>`).join("") || `<option value="">표정 없음</option>`;
  $("#pvPlace").innerHTML = `<option value="">장소 없음</option>` + Object.entries(current.places).map(([k, p]) => `<option value="${esc(k)}">${esc(p.label)}</option>`).join("");
  if (current.emotions[keep[0]]) $("#pvEmotion").value = keep[0];
  if (current.places[keep[1]]) $("#pvPlace").value = keep[1];
  renderPreview();
}

// 대화창과 같은 규칙으로 겹친다: 배경은 꽉 채우고, 캐릭터는 아래에 붙여 칸 안에 들어오게.
async function renderPreview() {
  const canvas = $("#pvCanvas");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.fillStyle = "#1e1e20";
  ctx.fillRect(0, 0, W, H);
  $("#pvName").textContent = current ? current.name : "";
  const emotion = current && current.emotions[$("#pvEmotion").value];
  const place = current && current.places[$("#pvPlace").value];
  const load = async (src) => createImageBitmap(await (await fetch(src)).blob());
  if (place) {
    const bg = await load(place.image);
    const s = Math.max(W / bg.width, H / bg.height);
    ctx.drawImage(bg, (W - bg.width * s) / 2, (H - bg.height * s) / 2, bg.width * s, bg.height * s);
  }
  if (emotion) {
    const person = await load(emotion.cut ? emotion.image : emotion.original);
    const s = emotion.cut ? Math.min(W / person.width, H / person.height) : Math.max(W / person.width, H / person.height);
    ctx.drawImage(person, (W - person.width * s) / 2, H - person.height * s, person.width * s, person.height * s);
  }
  $("#pvFace").src = canvas.toDataURL("image/jpeg", 0.85);
}

// ---------------------------------------------------------------- 동작
async function uploadEmotion(key) {
  const file = await pickFile();
  if (!file) return;
  const slot = document.querySelector(`[data-emotion="${key}"] .pic`);
  slot.classList.add("busy");
  slot.textContent = "배경 떼는 중…";
  try {
    const bitmap = await fileToBitmap(file);
    const original = await bitmapToJpeg(bitmap);
    const cut = await cutOut(bitmap);
    current.emotions[key] = { image: cut || original, original, cut: !!cut };
    await savePack(current);
    msg(cut ? `${SCENE_EMOTIONS[key]} 표정의 배경을 뗐어요.` : `${SCENE_EMOTIONS[key]} 표정에서 사람을 찾지 못해 원본 그대로 저장했어요.`);
  } catch (error) {
    msg("이미지를 처리하지 못했어요: " + error.message, true);
  }
  renderCharacters(current.name);
}

$("#emotions").addEventListener("click", async (event) => {
  const slot = event.target.closest("[data-emotion]");
  const act = event.target.closest("[data-act]") && event.target.closest("[data-act]").dataset.act;
  if (!slot || !act) return;
  const key = slot.dataset.emotion;
  if (act === "upload") return uploadEmotion(key);
  const item = current.emotions[key];
  if (act === "remove") delete current.emotions[key];
  if (act === "toggle") {
    if (item.cut) { item.cut = false; }
    else {
      const cut = await cutOut(await createImageBitmap(await (await fetch(item.original)).blob()));
      if (!cut) return msg("사람을 찾지 못했어요. 원본 그대로 쓸게요.", true);
      item.image = cut;
      item.cut = true;
    }
  }
  await savePack(current);
  renderCharacters(current.name);
});

$("#addPlace").addEventListener("click", async () => {
  const label = $("#placeLabel").value.trim();
  if (!label) return msg("장소 이름을 먼저 적어 주세요.", true);
  const file = await pickFile();
  if (!file) return;
  const key = "p" + Date.now().toString(36);
  current.places[key] = { label, image: await bitmapToJpeg(await fileToBitmap(file)) };
  await savePack(current);
  $("#placeLabel").value = "";
  msg(`"${label}" 배경을 등록했어요.`);
  renderCharacters(current.name);
});

$("#places").addEventListener("click", async (event) => {
  const slot = event.target.closest("[data-place]");
  if (!slot || !event.target.closest('[data-act="remove-place"]')) return;
  delete current.places[slot.dataset.place];
  await savePack(current);
  renderCharacters(current.name);
});

$("#addChar").addEventListener("click", async () => {
  const name = $("#charName").value.trim();
  if (!name) return msg("캐릭터 이름을 적어 주세요.", true);
  const packs = await allPacks();
  if (!packs.some((p) => p.name === name)) await savePack({ name, emotions: {}, places: {} });
  $("#charName").value = "";
  msg(`${name}을(를) 추가했어요. 표정 칸을 눌러 이미지를 올려 주세요.`);
  renderCharacters(name);
});

$("#removeChar").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  if (button.dataset.confirm !== "yes") { button.dataset.confirm = "yes"; button.textContent = "한 번 더 누르면 지워요"; return; }
  delete button.dataset.confirm;
  button.textContent = "이 캐릭터 지우기";
  await chrome.storage.local.remove(scenePackKey(sceneCharId(current.name)));
  msg(`${current.name}의 장면을 지웠어요.`);
  current = null;
  renderCharacters();
});

$("#charSelect").addEventListener("change", (event) => renderCharacters(event.target.value));
$("#pvEmotion").addEventListener("change", renderPreview);
$("#pvPlace").addEventListener("change", renderPreview);

// 장면 팩 파일: 캐릭터 여러 명을 한 파일에 담는다.
$("#exportPack").addEventListener("click", async () => {
  const packs = await allPacks();
  if (!packs.length) return msg("내보낼 캐릭터가 없어요.", true);
  const blob = new Blob([JSON.stringify({ format: "zeta-stage-scene-pack", version: 1, characters: packs })], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `장면팩-${packs.map((p) => p.name).join("-").slice(0, 40)}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
  msg(`캐릭터 ${packs.length}명의 장면 팩을 내보냈어요.`);
});

$("#importPack").addEventListener("click", () => { $("#packFile").value = ""; $("#packFile").click(); });
$("#packFile").addEventListener("change", async () => {
  const file = $("#packFile").files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.format !== "zeta-stage-scene-pack" || !Array.isArray(data.characters)) throw new Error("장면 팩 파일이 아니에요.");
    // 이미지는 data URL만 받는다. (외부 주소를 불러오지 않게)
    const isImage = (src) => typeof src === "string" && /^data:image\/(png|jpeg|webp);base64,/.test(src);
    let count = 0;
    for (const pack of data.characters) {
      if (!pack || !pack.name) continue;
      const emotions = {}, places = {};
      for (const [k, v] of Object.entries(pack.emotions || {})) if (SCENE_EMOTIONS[k] && v && isImage(v.image) && isImage(v.original)) emotions[k] = { image: v.image, original: v.original, cut: !!v.cut };
      for (const [k, v] of Object.entries(pack.places || {})) if (v && v.label && isImage(v.image)) places[k] = { label: String(v.label).slice(0, 30), image: v.image };
      await savePack({ name: String(pack.name).slice(0, 40), emotions, places });
      count++;
    }
    msg(`캐릭터 ${count}명의 장면을 가져왔어요.`);
    renderCharacters(data.characters[0] && data.characters[0].name);
  } catch (error) {
    msg("가져오지 못했어요: " + error.message, true);
  }
});

renderCharacters();
