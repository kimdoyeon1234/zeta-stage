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

// 안내 문구는 방금 누른 곳 가까이에 띄운다. (캐릭터 카드 / 장소 카드)
const msg = (text, isError, where = "#msg") => {
  ["#msg", "#placeMsg"].forEach((sel) => { if (sel !== where) $(sel).textContent = ""; });
  $(where).textContent = text || ""; $(where).classList.toggle("err", !!isError);
};

// ---------------------------------------------------------------- 저장
async function allPacks() {
  const all = await chrome.storage.local.get(null);
  return Object.entries(all).filter(([k]) => k.startsWith("scenepack:")).map(([, v]) => v).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0) || a.name.localeCompare(b.name));
}
// 장소 배경은 모든 캐릭터가 같이 쓴다. (캐릭터마다 하나씩 넣지 않게)
const PLACES_KEY = "scene:places";
let places = {};
async function loadPlaces() {
  const { [PLACES_KEY]: stored } = await chrome.storage.local.get(PLACES_KEY);
  if (stored) { places = stored; return; }
  // 예전처럼 캐릭터마다 넣어 둔 장소가 있으면 모아서 공통 장소로 만든다.
  places = {};
  (await allPacks()).forEach((p) => Object.assign(places, p.places || {}));
  await savePlaces();
}
async function savePlaces() {
  const update = { [PLACES_KEY]: places };
  (await allPacks()).forEach((p) => { p.places = places; update[scenePackKey(sceneCharId(p.name))] = p; });
  await chrome.storage.local.set(update);
  saved();
}
// 바뀐 내용은 바로 저장된다. 머리글에 저장됐다는 표시만 잠깐 보여 준다.
let savedTimer = null;
function saved() {
  const el = $("#saved");
  el.textContent = "저장됨";
  el.classList.add("on");
  clearTimeout(savedTimer);
  savedTimer = setTimeout(() => el.classList.remove("on"), 1600);
}

async function savePack(pack) {
  pack.places = places;
  pack.updatedAt = Date.now();
  if (!pack.createdAt) pack.createdAt = pack.updatedAt + (savePack.n = (savePack.n || 0) + 1);
  await chrome.storage.local.set({ [scenePackKey(sceneCharId(pack.name))]: pack });
  saved();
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
    // 원래 투명한 곳은 계속 투명하게 둔다. (투명한 곳의 색은 검정이라, 다시 보이게 하면 가장자리가 검게 번진다)
    const a = Math.min(pixels.data[i * 4 + 3] / 255, Math.max(0, Math.min(1, (conf[i] - 0.35) / 0.3)));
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

// 이미 배경을 뗀(투명한) 이미지인지 본다. 그런 이미지는 다시 떼지 않고 그대로 쓴다.
function transparency(bitmap) {
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0);
  const data = ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
  let clear = 0;
  for (let i = 3; i < data.length; i += 16) if (data[i] < 250) clear++;
  return clear / (data.length / 16) > 0.02;
}

// 투명한 부분을 잘라 내고 PNG로 만든다.
async function trimPng(bitmap) {
  const w = bitmap.width, h = bitmap.height;
  const canvas = new OffscreenCanvas(w, h);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (data[(y * w + x) * 4 + 3] > 8) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  if (maxX < 0) return toDataUrl(canvas, "image/png");
  const out = new OffscreenCanvas(maxX - minX + 1, maxY - minY + 1);
  out.getContext("2d").drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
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
  const name = selectName || (current && current.name) || (packs[0] && packs[0].name);
  current = packs.find((p) => p.name === name) || null;
  $("#charTabs").innerHTML = packs.length
    ? packs.map((p) => {
      const emo = Object.keys(p.emotions || {}).length;
      return `<button type="button" role="tab" class="chip ${current && p.name === current.name ? "on" : ""}" data-name="${esc(p.name)}" aria-selected="${current && p.name === current.name}">
        <span class="nm">${esc(p.name)}</span><small>표정 ${emo}</small></button>`;
    }).join("")
    : `<p class="chip empty">아직 캐릭터가 없어요. 아래에 이름을 적어 추가해 주세요.</p>`;
  $("#editor").hidden = !current;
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
        ${item.ready ? "" : `<button class="btn small ghost" data-act="toggle">${item.cut ? "원본 그대로" : "배경 떼기"}</button>`}
        <button class="btn small ghost" data-act="remove">지우기</button></div>` : ""}
    </div>`;
  }).join("");
  current.places = places;
  $("#places").innerHTML = Object.entries(places).map(([key, place]) => `
    <div class="slot filled" data-place="${esc(key)}">
      <div class="pic"><img src="${place.image}" alt=""></div>
      <div class="meta"><b>${esc(place.label)}</b><button class="btn small ghost" data-act="remove-place">지우기</button></div>
    </div>`).join("") || `<p class="hint">아직 등록한 장소가 없어요. 장소가 없으면 제타 프로필 사진을 흐리게 깔아 배경으로 써요.</p>`;
  const keep = [$("#pvEmotion").value, $("#pvPlace").value];
  $("#pvEmotion").innerHTML = Object.keys(current.emotions).map((k) => `<option value="${k}">${SCENE_EMOTIONS[k]}</option>`).join("") || `<option value="">표정 없음</option>`;
  $("#pvPlace").innerHTML = `<option value="">장소 없음</option>` + Object.entries(current.places).map(([k, p]) => `<option value="${esc(k)}">${esc(p.label)}</option>`).join("");
  if (current.emotions[keep[0]]) $("#pvEmotion").value = keep[0];
  if (current.places[keep[1]]) $("#pvPlace").value = keep[1];
  dropdowns.forEach((d) => d.refresh());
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
    if (transparency(bitmap)) {
      // 이미 배경을 뗀 이미지: 그대로 쓴다.
      const png = await trimPng(bitmap);
      current.emotions[key] = { image: png, original: png, cut: true, ready: true };
      await savePack(current);
      msg("");
    } else {
      const original = await bitmapToJpeg(bitmap);
      const cut = await cutOut(bitmap);
      current.emotions[key] = { image: cut || original, original, cut: !!cut };
      await savePack(current);
      msg(cut ? "" : `${SCENE_EMOTIONS[key]} 표정에서 사람을 찾지 못해 원본 그대로 넣었어요.`, !cut);
    }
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
  places = Object.assign({}, places, { [key]: { label, image: await bitmapToJpeg(await fileToBitmap(file)) } });
  await savePlaces();
  $("#placeLabel").value = "";
  $("#addPlace").setAttribute("aria-disabled", "true");
  msg("", false, "#placeMsg");
  renderCharacters(current.name);
});

$("#places").addEventListener("click", async (event) => {
  const slot = event.target.closest("[data-place]");
  if (!slot || !event.target.closest('[data-act="remove-place"]')) return;
  places = Object.assign({}, places);
  delete places[slot.dataset.place];
  await savePlaces();
  renderCharacters(current.name);
});

$("#addChar").addEventListener("click", async () => {
  const name = $("#charName").value.trim();
  if (!name) return msg("캐릭터 이름을 적어 주세요.", true);
  const packs = await allPacks();
  if (!packs.some((p) => p.name === name)) await savePack({ name, emotions: {} });
  $("#charName").value = "";
  $("#addChar").setAttribute("aria-disabled", "true");
  msg("");
  renderCharacters(name);
});

$("#removeChar").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  if (button.dataset.confirm !== "yes") { button.dataset.confirm = "yes"; button.textContent = "한 번 더 누르면 지워요"; return; }
  delete button.dataset.confirm;
  button.textContent = "이 캐릭터 지우기";
  await chrome.storage.local.remove(scenePackKey(sceneCharId(current.name)));
  msg("");
  current = null;
  renderCharacters();
});

$("#charTabs").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-name]");
  if (chip) renderCharacters(chip.dataset.name);
});
$("#pvEmotion").addEventListener("change", renderPreview);
$("#pvPlace").addEventListener("change", renderPreview);

// 버튼은 입력이 있어야 켜진다. 꺼진(회색) 버튼을 누르면 무엇이 필요한지 알려 준다.
// disabled 대신 aria-disabled를 써야 누른 것을 알 수 있다.
function bindJoin(inputSel, buttonSel, need, where) {
  const input = $(inputSel), button = $(buttonSel);
  const sync = () => button.setAttribute("aria-disabled", String(!input.value.trim()));
  input.addEventListener("input", sync);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") button.click(); });
  button.addEventListener("click", (e) => {
    if (button.getAttribute("aria-disabled") !== "true") return;
    e.stopImmediatePropagation();
    msg(need, true, where);
    input.focus();
  }, true);
  sync();
}
bindJoin("#charName", "#addChar", "캐릭터 이름을 먼저 적어 주세요.");
bindJoin("#placeLabel", "#addPlace", "장소 이름을 먼저 적어 주세요. 예) 강의실, 카페", "#placeMsg");

// 편집 화면에서 "장면 설정"으로 열었으면, 그 작품의 캐릭터를 미리 만들어 두고 첫 캐릭터로 시작한다.
async function importFromPlot() {
  const { "scene:import": data } = await chrome.storage.local.get("scene:import");
  if (!data || !Array.isArray(data.characters)) return null;
  const packs = await allPacks();
  const added = [];
  for (const ch of data.characters) {
    if (!ch.name || packs.some((p) => p.name === ch.name)) continue;
    await savePack({ name: ch.name, emotions: {} });
    added.push(ch.name);
  }
  await chrome.storage.local.remove("scene:import"); // 다 만든 뒤에 지워야 중간에 닫혀도 다음에 다시 만든다
  return data.characters[0] && data.characters[0].name;
}

// 드롭다운: 기본 select 목록은 모양을 바꿀 수 없어서, 버튼과 이어지는 목록을 직접 그린다. 값은 숨긴 select에 둔다.
function makeDropdown(select) {
  const box = document.createElement("div");
  box.className = "dd";
  box.innerHTML = `<button type="button" class="dd-btn" aria-haspopup="listbox"><span></span></button><ul class="dd-list" role="listbox" hidden></ul>`;
  select.hidden = true;
  select.after(box);
  const btn = box.querySelector(".dd-btn"), list = box.querySelector(".dd-list");
  const close = () => { list.hidden = true; box.classList.remove("open"); };
  const refresh = () => {
    const opts = [...select.options];
    btn.querySelector("span").textContent = select.selectedOptions[0] ? select.selectedOptions[0].textContent : "";
    list.innerHTML = opts.map((o) => `<li role="option" data-v="${esc(o.value)}" class="${o.value === select.value ? "on" : ""}">${esc(o.textContent)}</li>`).join("");
  };
  btn.addEventListener("click", () => { const open = list.hidden; document.querySelectorAll(".dd.open").forEach((d) => d.dd.close()); if (open) { list.hidden = false; box.classList.add("open"); } });
  list.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    select.value = li.dataset.v;
    close(); refresh();
    select.dispatchEvent(new Event("change"));
  });
  document.addEventListener("click", (e) => { if (!box.contains(e.target)) close(); });
  box.dd = { refresh, close };
  refresh();
  return box.dd;
}
const dropdowns = [makeDropdown($("#pvEmotion")), makeDropdown($("#pvPlace"))];

$("#done").addEventListener("click", () => window.close());

loadPlaces().then(importFromPlot).then((first) => renderCharacters(first || undefined));
